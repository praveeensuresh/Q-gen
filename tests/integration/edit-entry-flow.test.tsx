import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import { authService } from '../../src/services/authService';
import { storageService } from '../../src/services/storageService';
import { entryService } from '../../src/services/entryService';
import type { AuthData } from '../../src/types/AuthData';
import type { AppState } from '../../src/types/AppState';
import type { JournalEntry } from '../../src/types/JournalEntry';

// Mock the services
jest.mock('../../src/services/authService');
jest.mock('../../src/services/storageService');
jest.mock('../../src/services/entryService');

const mockAuthService = authService as jest.Mocked<typeof authService>;
const mockStorageService = storageService as jest.Mocked<typeof storageService>;
const mockEntryService = entryService as jest.Mocked<typeof entryService>;

describe('Edit Entry Flow Integration', () => {
  const mockEntry: JournalEntry = {
    id: 'test-entry-id',
    content: 'Original entry content',
    createdAt: '2025-01-27T10:30:00.000Z',
    updatedAt: '2025-01-27T10:30:00.000Z',
    date: '2025-01-27',
    time: '10:30',
  };

  const mockUpdatedEntry: JournalEntry = {
    id: 'test-entry-id',
    content: 'Updated entry content',
    createdAt: '2025-01-27T10:30:00.000Z',
    updatedAt: '2025-01-27T15:30:00.000Z',
    date: '2025-01-27',
    time: '10:30',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Set up authenticated state
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(true);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: true,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });
    mockStorageService.getAuthData.mockReturnValue({
      passwordHash: 'storedHash123',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    });
  });

  it('should complete edit entry flow', async () => {
    const user = userEvent.setup();

    // Mock entries list
    mockEntryService.getAllEntries.mockReturnValue([mockEntry]);
    mockEntryService.getEntryById.mockReturnValue(mockEntry);
    mockEntryService.updateEntry.mockReturnValue(mockUpdatedEntry);
    mockStorageService.getEntries.mockReturnValue([mockEntry]);

    render(<App />);

    // Wait for entries page to load
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Verify entry is displayed
    expect(screen.getByText('Original entry content')).toBeInTheDocument();

    // Click edit button on entry card
    const editButton = screen.getByLabelText('Edit entry');
    await user.click(editButton);

    // Wait for edit page to load
    await waitFor(() => {
      expect(screen.getByText('Edit Entry')).toBeInTheDocument();
    });

    // Verify entry content is pre-filled
    const textarea = screen.getByDisplayValue('Original entry content');
    expect(textarea).toBeInTheDocument();

    // Verify date and time are displayed
    expect(screen.getByText(/Date:/)).toBeInTheDocument();
    expect(screen.getByText(/Time:/)).toBeInTheDocument();

    // Modify content
    await user.clear(textarea);
    await user.type(textarea, 'Updated entry content');

    // Save changes
    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);

    // Verify updateEntry was called
    await waitFor(() => {
      expect(mockEntryService.updateEntry).toHaveBeenCalledWith(
        'test-entry-id',
        'Updated entry content'
      );
    });

    // Verify success message
    await waitFor(() => {
      expect(screen.getByText('Entry updated successfully')).toBeInTheDocument();
    });
  });

  it('should handle edit cancellation', async () => {
    const user = userEvent.setup();

    mockEntryService.getAllEntries.mockReturnValue([mockEntry]);
    mockEntryService.getEntryById.mockReturnValue(mockEntry);
    mockStorageService.getEntries.mockReturnValue([mockEntry]);

    render(<App />);

    // Navigate to entries page
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Click edit button
    const editButton = screen.getByLabelText('Edit entry');
    await user.click(editButton);

    // Wait for edit page
    await waitFor(() => {
      expect(screen.getByText('Edit Entry')).toBeInTheDocument();
    });

    // Modify content
    const textarea = screen.getByDisplayValue('Original entry content');
    await user.clear(textarea);
    await user.type(textarea, 'Modified but not saved');

    // Click cancel
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Should navigate back to entry detail
    await waitFor(() => {
      expect(screen.getByText('Original entry content')).toBeInTheDocument();
    });

    // Verify updateEntry was not called
    expect(mockEntryService.updateEntry).not.toHaveBeenCalled();
  });

  it('should validate empty content on edit', async () => {
    const user = userEvent.setup();

    mockEntryService.getAllEntries.mockReturnValue([mockEntry]);
    mockEntryService.getEntryById.mockReturnValue(mockEntry);
    mockStorageService.getEntries.mockReturnValue([mockEntry]);

    render(<App />);

    // Navigate to entries page
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Click edit button
    const editButton = screen.getByLabelText('Edit entry');
    await user.click(editButton);

    // Wait for edit page
    await waitFor(() => {
      expect(screen.getByText('Edit Entry')).toBeInTheDocument();
    });

    // Clear content
    const textarea = screen.getByDisplayValue('Original entry content');
    await user.clear(textarea);

    // Try to save
    const saveButton = screen.getByRole('button', { name: /save changes/i });
    expect(saveButton).toBeDisabled();

    // Verify updateEntry was not called
    expect(mockEntryService.updateEntry).not.toHaveBeenCalled();
  });

  it('should preserve entry fields on update', async () => {
    const user = userEvent.setup();

    mockEntryService.getAllEntries.mockReturnValue([mockEntry]);
    mockEntryService.getEntryById.mockReturnValue(mockEntry);
    mockEntryService.updateEntry.mockReturnValue(mockUpdatedEntry);
    mockStorageService.getEntries.mockReturnValue([mockEntry]);

    render(<App />);

    // Navigate to entries page
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Click edit button
    const editButton = screen.getByLabelText('Edit entry');
    await user.click(editButton);

    // Wait for edit page
    await waitFor(() => {
      expect(screen.getByText('Edit Entry')).toBeInTheDocument();
    });

    // Modify and save
    const textarea = screen.getByDisplayValue('Original entry content');
    await user.clear(textarea);
    await user.type(textarea, 'Updated entry content');

    const saveButton = screen.getByRole('button', { name: /save changes/i });
    await user.click(saveButton);

    // Verify updateEntry preserved fields
    await waitFor(() => {
      expect(mockEntryService.updateEntry).toHaveBeenCalled();
    });

    const updatedEntry = mockEntryService.updateEntry.mock.results[0].value;
    expect(updatedEntry.id).toBe('test-entry-id');
    expect(updatedEntry.createdAt).toBe('2025-01-27T10:30:00.000Z');
    expect(updatedEntry.date).toBe('2025-01-27');
    expect(updatedEntry.time).toBe('10:30');
    expect(updatedEntry.updatedAt).not.toBe('2025-01-27T10:30:00.000Z'); // Should be updated
  });

  it('should handle entry not found error', async () => {
    const user = userEvent.setup();

    mockEntryService.getAllEntries.mockReturnValue([mockEntry]);
    mockEntryService.getEntryById.mockReturnValue(null); // Entry not found
    mockStorageService.getEntries.mockReturnValue([mockEntry]);

    render(<App />);

    // Navigate to entries page
    await waitFor(() => {
      expect(screen.getByText('All Entries')).toBeInTheDocument();
    });

    // Click edit button
    const editButton = screen.getByLabelText('Edit entry');
    await user.click(editButton);

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText('Entry not found')).toBeInTheDocument();
    });
  });
});

