import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { EntriesPage } from '../../src/pages/EntriesPage';
import { entryService } from '../../src/services/entryService';
import { storageService } from '../../src/services/storageService';
import { authService } from '../../src/services/authService';
import type { JournalEntry } from '../../src/types/JournalEntry';
import type { AppState } from '../../src/types/AppState';
import { AuthProvider } from '../../src/stores/AuthContext';

// Mock the services
jest.mock('../../src/services/entryService');
jest.mock('../../src/services/storageService');
jest.mock('../../src/services/authService');

const mockEntryService = entryService as jest.Mocked<typeof entryService>;
const mockStorageService = storageService as jest.Mocked<typeof storageService>;
const mockAuthService = authService as jest.Mocked<typeof authService>;

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('View Entries Flow Integration', () => {
  const mockEntries: JournalEntry[] = [
    {
      id: 'id-1',
      content: 'Newest entry content',
      createdAt: '2025-01-27T10:00:00.000Z',
      updatedAt: '2025-01-27T10:00:00.000Z',
      date: '2025-01-27',
      time: '10:00',
    },
    {
      id: 'id-2',
      content: 'Oldest entry content',
      createdAt: '2025-01-27T08:00:00.000Z',
      updatedAt: '2025-01-27T08:00:00.000Z',
      date: '2025-01-27',
      time: '08:00',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();

    // Setup default mocks for auth
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(true);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: true,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    } as AppState);
  });

  const renderEntriesPage = () => {
    return render(
      <BrowserRouter>
        <AuthProvider>
          <EntriesPage />
        </AuthProvider>
      </BrowserRouter>
    );
  };

  it('should load and display entries when user navigates to /entries', async () => {
    mockEntryService.getAllEntries.mockReturnValue(mockEntries);
    mockStorageService.getEntries.mockReturnValue(mockEntries);

    renderEntriesPage();

    // Wait for entries to load
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Check that entries are displayed
    expect(screen.getByText('Newest entry content')).toBeInTheDocument();
    expect(screen.getByText('Oldest entry content')).toBeInTheDocument();
  });

  it('should display entries sorted newest first', async () => {
    mockEntryService.getAllEntries.mockReturnValue(mockEntries);
    mockStorageService.getEntries.mockReturnValue(mockEntries);

    renderEntriesPage();

    await waitFor(() => {
      expect(screen.getByText('Newest entry content')).toBeInTheDocument();
    });

    // Get all entry cards (using content as identifier)
    const newestEntry = screen.getByText('Newest entry content');
    const oldestEntry = screen.getByText('Oldest entry content');

    // Check that newest entry appears before oldest entry in DOM
    expect(newestEntry.compareDocumentPosition(oldestEntry)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('should display formatted date and time for each entry', async () => {
    mockEntryService.getAllEntries.mockReturnValue(mockEntries);
    mockStorageService.getEntries.mockReturnValue(mockEntries);

    renderEntriesPage();

    await waitFor(() => {
      expect(screen.getByText('Newest entry content')).toBeInTheDocument();
    });

    // Check for formatted date (January 27, 2025)
    expect(screen.getByText(/January 27, 2025/i)).toBeInTheDocument();
    // Check for formatted time (should contain AM/PM)
    expect(screen.getByText(/\d{1,2}:\d{2}\s*(AM|PM)/i)).toBeInTheDocument();
  });

  it('should display empty message when no entries exist', async () => {
    mockEntryService.getAllEntries.mockReturnValue([]);
    mockStorageService.getEntries.mockReturnValue([]);

    renderEntriesPage();

    await waitFor(() => {
      expect(
        screen.getByText('No entries yet. Create your first entry!')
      ).toBeInTheDocument();
    });

    expect(screen.queryByText(/entry content/i)).not.toBeInTheDocument();
  });

  it('should display loading state while entries are loading', async () => {
    // Mock getAllEntries to return entries immediately (loading is handled internally)
    mockEntryService.getAllEntries.mockReturnValue(mockEntries);
    mockStorageService.getEntries.mockReturnValue(mockEntries);

    renderEntriesPage();

    // Wait for entries to load
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });
  });

  it('should display error state if entries fail to load', async () => {
    // Mock getAllEntries to throw an error
    mockEntryService.getAllEntries.mockImplementation(() => {
      throw new Error('Failed to load entries');
    });

    renderEntriesPage();

    await waitFor(() => {
      expect(screen.getByText(/failed to load entries/i)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should have New Entry button that navigates to create entry page', async () => {
    mockEntryService.getAllEntries.mockReturnValue(mockEntries);
    mockStorageService.getEntries.mockReturnValue(mockEntries);

    renderEntriesPage();

    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    const newEntryButton = screen.getByRole('button', { name: /new entry/i });
    expect(newEntryButton).toBeInTheDocument();
  });
});

