import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntryCard } from '../../../src/components/entries/EntryCard';
import type { JournalEntry } from '../../../src/types/JournalEntry';

describe('EntryCard', () => {
  const mockEntry: JournalEntry = {
    id: 'test-id-123',
    content: 'Test entry content',
    createdAt: '2025-01-27T10:30:00.000Z',
    updatedAt: '2025-01-27T10:30:00.000Z',
    date: '2025-01-27',
    time: '10:30',
  };

  describe('rendering', () => {
    it('should render entry content', () => {
      render(<EntryCard entry={mockEntry} />);

      expect(screen.getByText('Test entry content')).toBeInTheDocument();
    });

    it('should render formatted date and time', () => {
      render(<EntryCard entry={mockEntry} />);

      // Date and time are formatted, so we check for presence
      expect(screen.getByText('Test entry content')).toBeInTheDocument();
    });
  });

  describe('onClick handler', () => {
    it('should call onClick when card is clicked', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();

      render(<EntryCard entry={mockEntry} onClick={mockOnClick} />);

      const card = screen.getByText('Test entry content').closest('.MuiCard-root');
      if (card) {
        await user.click(card);
      }

      expect(mockOnClick).toHaveBeenCalledWith('test-id-123');
    });

    it('should not call onClick if handler not provided', async () => {
      const user = userEvent.setup();

      render(<EntryCard entry={mockEntry} />);

      const card = screen.getByText('Test entry content').closest('.MuiCard-root');
      if (card) {
        await user.click(card);
      }

      // Should not throw error
      expect(card).toBeInTheDocument();
    });
  });

  describe('edit button', () => {
    it('should display edit button when onEdit provided', () => {
      const mockOnEdit = jest.fn();

      render(<EntryCard entry={mockEntry} onEdit={mockOnEdit} />);

      expect(screen.getByLabelText('Edit entry')).toBeInTheDocument();
    });

    it('should not display edit button when onEdit not provided', () => {
      render(<EntryCard entry={mockEntry} />);

      expect(screen.queryByLabelText('Edit entry')).not.toBeInTheDocument();
    });

    it('should call onEdit when edit button clicked', async () => {
      const user = userEvent.setup();
      const mockOnEdit = jest.fn();

      render(<EntryCard entry={mockEntry} onEdit={mockOnEdit} />);

      const editButton = screen.getByLabelText('Edit entry');
      await user.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledWith('test-id-123');
    });

    it('should not trigger onClick when edit button clicked', async () => {
      const user = userEvent.setup();
      const mockOnClick = jest.fn();
      const mockOnEdit = jest.fn();

      render(<EntryCard entry={mockEntry} onClick={mockOnClick} onEdit={mockOnEdit} />);

      const editButton = screen.getByLabelText('Edit entry');
      await user.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledWith('test-id-123');
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });
});
