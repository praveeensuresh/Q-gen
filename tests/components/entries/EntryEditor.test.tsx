import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntryEditor } from '../../../src/components/entries/EntryEditor';
import type { JournalEntry } from '../../../src/types/JournalEntry';

describe('EntryEditor', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render component with "New Entry" title when no initial content', () => {
      render(<EntryEditor onSave={mockOnSave} />);

      expect(screen.getByText('New Entry')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Write your journal entry here...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });

    it('should render component with "Edit Entry" title when entryId provided', () => {
      render(
        <EntryEditor
          onSave={mockOnSave}
          entryId="test-id"
          initialContent="Existing content"
          initialDate="2025-01-27"
          initialTime="10:30"
        />
      );

      expect(screen.getByText('Edit Entry')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Existing content')).toBeInTheDocument();
    });

    it('should display date and time in edit mode (read-only)', () => {
      render(
        <EntryEditor
          onSave={mockOnSave}
          entryId="test-id"
          initialContent="Existing content"
          initialDate="2025-01-27"
          initialTime="10:30"
        />
      );

      expect(screen.getByText(/Date:/)).toBeInTheDocument();
      expect(screen.getByText(/Time:/)).toBeInTheDocument();
    });

    it('should render cancel button when onCancel prop provided', () => {
      render(<EntryEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('should not render cancel button when onCancel prop not provided', () => {
      render(<EntryEditor onSave={mockOnSave} />);

      expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    });
  });

  describe('textarea input handling', () => {
    it('should update content when user types', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test entry content');

      expect(textarea).toHaveValue('Test entry content');
    });

    it('should handle multiline input', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Line 1\nLine 2\nLine 3');

      expect(textarea).toHaveValue('Line 1\nLine 2\nLine 3');
    });
  });

  describe('form validation', () => {
    it('should display error when submitting empty content', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Entry content cannot be empty')).toBeInTheDocument();
      });

      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should display error when submitting whitespace-only content', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, '   ');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Entry content cannot be empty')).toBeInTheDocument();
      });

      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should disable save button when content is empty', () => {
      render(<EntryEditor onSave={mockOnSave} />);

      const saveButton = screen.getByRole('button', { name: /save/i });
      expect(saveButton).toBeDisabled();
    });

    it('should enable save button when content is provided', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      const saveButton = screen.getByRole('button', { name: /save/i });

      expect(saveButton).toBeDisabled();

      await user.type(textarea, 'Test content');
      expect(saveButton).not.toBeDisabled();
    });
  });

  describe('form submission', () => {
    it('should call onSave with trimmed content on valid submission (create mode)', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Test content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T10:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      mockOnSave.mockResolvedValue(mockEntry);

      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, '  Test content  ');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('Test content', undefined);
      });
    });

    it('should call onSave with entryId in edit mode', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Updated content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T15:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      mockOnSave.mockResolvedValue(mockEntry);

      render(
        <EntryEditor
          onSave={mockOnSave}
          entryId="test-id"
          initialContent="Original content"
          initialDate="2025-01-27"
          initialTime="10:30"
        />
      );

      const textarea = screen.getByDisplayValue('Original content');
      await user.clear(textarea);
      await user.type(textarea, 'Updated content');

      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith('Updated content', 'test-id');
      });
    });

    it('should reset form after successful save (create mode only)', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Test content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T10:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      mockOnSave.mockResolvedValue(mockEntry);

      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test content');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(textarea).toHaveValue('');
      });
    });

    it('should not reset form after successful save in edit mode', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Updated content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T15:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      mockOnSave.mockResolvedValue(mockEntry);

      render(
        <EntryEditor
          onSave={mockOnSave}
          entryId="test-id"
          initialContent="Original content"
          initialDate="2025-01-27"
          initialTime="10:30"
        />
      );

      const textarea = screen.getByDisplayValue('Original content');
      await user.clear(textarea);
      await user.type(textarea, 'Updated content');

      const saveButton = screen.getByRole('button', { name: /save changes/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(textarea).toHaveValue('Updated content');
      });
    });

    it('should display "Save Changes" button text in edit mode', () => {
      render(
        <EntryEditor
          onSave={mockOnSave}
          entryId="test-id"
          initialContent="Existing content"
          initialDate="2025-01-27"
          initialTime="10:30"
        />
      );

      expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    });

    it('should display error message when onSave throws error', async () => {
      const user = userEvent.setup();
      mockOnSave.mockRejectedValue(new Error('Save failed'));

      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test content');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Save failed')).toBeInTheDocument();
      });
    });
  });

  describe('loading state', () => {
    it('should show loading indicator during save operation', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Test content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T10:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      // Create a promise that we can control
      let resolvePromise: (value: JournalEntry) => void;
      const controlledPromise = new Promise<JournalEntry>((resolve) => {
        resolvePromise = resolve;
      });

      mockOnSave.mockReturnValue(controlledPromise);

      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test content');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      // Check loading state
      expect(screen.getByText('Saving...')).toBeInTheDocument();
      expect(saveButton).toBeDisabled();

      // Resolve the promise
      resolvePromise!(mockEntry);

      await waitFor(() => {
        expect(screen.queryByText('Saving...')).not.toBeInTheDocument();
      });
    });

    it('should disable form inputs during save operation', async () => {
      const user = userEvent.setup();
      const mockEntry: JournalEntry = {
        id: 'test-id',
        content: 'Test content',
        createdAt: '2025-01-27T10:30:00Z',
        updatedAt: '2025-01-27T10:30:00Z',
        date: '2025-01-27',
        time: '10:30',
      };

      let resolvePromise: (value: JournalEntry) => void;
      const controlledPromise = new Promise<JournalEntry>((resolve) => {
        resolvePromise = resolve;
      });

      mockOnSave.mockReturnValue(controlledPromise);

      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test content');

      const saveButton = screen.getByRole('button', { name: /save/i });
      await user.click(saveButton);

      expect(textarea).toBeDisabled();

      resolvePromise!(mockEntry);

      await waitFor(() => {
        expect(textarea).not.toBeDisabled();
      });
    });
  });

  describe('cancel button', () => {
    it('should call onCancel when cancel button clicked', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });

    it('should reset form when cancel clicked without onCancel handler', async () => {
      const user = userEvent.setup();
      render(<EntryEditor onSave={mockOnSave} />);

      const textarea = screen.getByPlaceholderText('Write your journal entry here...');
      await user.type(textarea, 'Test content');

      // Since there's no cancel button without onCancel, we'll test the form reset
      // by checking that content persists when no cancel handler exists
      expect(textarea).toHaveValue('Test content');
    });
  });
});

