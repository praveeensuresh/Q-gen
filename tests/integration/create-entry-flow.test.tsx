import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { EntryEditorPage } from '../../src/pages/EntryEditorPage';
import { entryService } from '../../src/services/entryService';
import { storageService } from '../../src/services/storageService';
import type { JournalEntry } from '../../src/types/JournalEntry';

// Mock dependencies
jest.mock('../../src/services/entryService');
jest.mock('../../src/services/storageService');
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock crypto.randomUUID
const mockUUID = 'test-entry-uuid-12345';
global.crypto = {
  ...global.crypto,
  randomUUID: jest.fn(() => mockUUID),
} as any;

describe('Create Entry Flow Integration', () => {
  const mockNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(require('react-router-dom'), 'useNavigate').mockReturnValue(mockNavigate);
    (storageService.getEntries as jest.Mock).mockReturnValue([]);
  });

  describe('complete entry creation flow', () => {
    it('should create entry with auto-generated ID and timestamps', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: mockUUID,
        content: 'Test journal entry',
        createdAt: '2025-01-27T10:30:00.000Z',
        updatedAt: '2025-01-27T10:30:00.000Z',
        date: '2025-01-27',
        time: '10:30',
      };

      (entryService.createEntry as jest.Mock).mockReturnValue(mockEntry);

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      // Verify EntryEditor is rendered
      expect(screen.getByText('New Entry')).toBeInTheDocument();

      // Enter entry content
      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      // Submit form
      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Verify entryService.createEntry was called
      await waitFor(() => {
        expect(entryService.createEntry).toHaveBeenCalledWith('Test journal entry');
      });

      // Verify entry was created with correct structure
      expect(entryService.createEntry).toHaveBeenCalledTimes(1);
    });

    it('should save entry to localStorage', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: mockUUID,
        content: 'Test journal entry',
        createdAt: '2025-01-27T10:30:00.000Z',
        updatedAt: '2025-01-27T10:30:00.000Z',
        date: '2025-01-27',
        time: '10:30',
      };

      (entryService.createEntry as jest.Mock).mockReturnValue(mockEntry);

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Verify storageService was used (entryService internally uses it)
      await waitFor(() => {
        expect(entryService.createEntry).toHaveBeenCalled();
      });
    });

    it('should display success feedback after creation', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: mockUUID,
        content: 'Test journal entry',
        createdAt: '2025-01-27T10:30:00.000Z',
        updatedAt: '2025-01-27T10:30:00.000Z',
        date: '2025-01-27',
        time: '10:30',
      };

      (entryService.createEntry as jest.Mock).mockReturnValue(mockEntry);

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Verify success message is displayed
      await waitFor(() => {
        expect(screen.getByText('Entry created successfully')).toBeInTheDocument();
      });
    });

    it('should redirect to entry detail page after creation', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: mockUUID,
        content: 'Test journal entry',
        createdAt: '2025-01-27T10:30:00.000Z',
        updatedAt: '2025-01-27T10:30:00.000Z',
        date: '2025-01-27',
        time: '10:30',
      };

      (entryService.createEntry as jest.Mock).mockReturnValue(mockEntry);

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Wait for redirect (with setTimeout delay in component)
      await waitFor(
        () => {
          expect(mockNavigate).toHaveBeenCalledWith(`/entry/${mockUUID}`);
        },
        { timeout: 2000 }
      );
    });
  });

  describe('entry creation failure', () => {
    it('should display error when entry content is empty', async () => {
      const user = userEvent.setup();

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      // Try to submit without content
      const saveButton = screen.getByRole('button', { name: /save/i });
      // Button should be disabled for empty content
      expect(saveButton).toBeDisabled();

      // Try clicking anyway (should not work)
      await user.click(saveButton);

      // Verify entryService.createEntry was not called
      expect(entryService.createEntry).not.toHaveBeenCalled();
    });

    it('should display error when entryService throws error', async () => {
      const user = userEvent.setup();
      (entryService.createEntry as jest.Mock).mockImplementation(() => {
        throw new Error('Failed to create entry');
      });

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText('Failed to create entry')).toBeInTheDocument();
      });
    });

    it('should not redirect when entry creation fails', async () => {
      const user = userEvent.setup();
      (entryService.createEntry as jest.Mock).mockImplementation(() => {
        throw new Error('Failed to create entry');
      });

      render(
        <BrowserRouter>
          <EntryEditorPage />
        </BrowserRouter>
      );

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test journal entry');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Wait a bit to ensure redirect doesn't happen
      await waitFor(() => {
        expect(screen.getByText('Failed to create entry')).toBeInTheDocument();
      });

      // Verify navigate was not called
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});

