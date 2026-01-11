import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntryList } from '../../../src/components/entries/EntryList';
import type { JournalEntry } from '../../../src/types/JournalEntry';

// Mock EntryCard component
jest.mock('../../../src/components/entries/EntryCard', () => ({
  EntryCard: ({ entry, onClick }: { entry: JournalEntry; onClick?: (id: string) => void }) => (
    <div data-testid={`entry-card-${entry.id}`} onClick={() => onClick?.(entry.id)}>
      {entry.content}
    </div>
  ),
}));

describe('EntryList', () => {
  const mockEntries: JournalEntry[] = [
    {
      id: 'id-1',
      content: 'Newest entry',
      createdAt: '2025-01-27T10:00:00.000Z',
      updatedAt: '2025-01-27T10:00:00.000Z',
      date: '2025-01-27',
      time: '10:00',
    },
    {
      id: 'id-2',
      content: 'Oldest entry',
      createdAt: '2025-01-27T08:00:00.000Z',
      updatedAt: '2025-01-27T08:00:00.000Z',
      date: '2025-01-27',
      time: '08:00',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render EntryCard for each entry', () => {
    render(<EntryList entries={mockEntries} />);

    expect(screen.getByTestId('entry-card-id-1')).toBeInTheDocument();
    expect(screen.getByTestId('entry-card-id-2')).toBeInTheDocument();
    expect(screen.getByText('Newest entry')).toBeInTheDocument();
    expect(screen.getByText('Oldest entry')).toBeInTheDocument();
  });

  it('should display empty message when no entries', () => {
    render(<EntryList entries={[]} />);

    expect(screen.getByText('No entries yet. Create your first entry!')).toBeInTheDocument();
    expect(screen.queryByTestId(/entry-card-/)).not.toBeInTheDocument();
  });

  it('should handle empty array', () => {
    render(<EntryList entries={[]} />);

    expect(screen.getByText('No entries yet. Create your first entry!')).toBeInTheDocument();
  });

  it('should display entries in correct order (assumes sorted input)', () => {
    render(<EntryList entries={mockEntries} />);

    const cards = screen.getAllByTestId(/entry-card-/);
    expect(cards).toHaveLength(2);
    // First entry should be newest (id-1)
    expect(cards[0]).toHaveAttribute('data-testid', 'entry-card-id-1');
    expect(cards[1]).toHaveAttribute('data-testid', 'entry-card-id-2');
  });

  it('should call onEntryClick when entry is clicked', async () => {
    const user = userEvent.setup();
    const mockOnEntryClick = jest.fn();

    render(<EntryList entries={mockEntries} onEntryClick={mockOnEntryClick} />);

    const firstCard = screen.getByTestId('entry-card-id-1');
    await user.click(firstCard);

    expect(mockOnEntryClick).toHaveBeenCalledWith('id-1');
  });

  it('should handle single entry correctly', () => {
    const singleEntry: JournalEntry[] = [mockEntries[0]];

    render(<EntryList entries={singleEntry} />);

    expect(screen.getByTestId('entry-card-id-1')).toBeInTheDocument();
    expect(screen.getByText('Newest entry')).toBeInTheDocument();
    expect(screen.queryByText('No entries yet')).not.toBeInTheDocument();
  });

  it('should handle multiple entries correctly', () => {
    const multipleEntries: JournalEntry[] = [
      ...mockEntries,
      {
        id: 'id-3',
        content: 'Middle entry',
        createdAt: '2025-01-27T09:00:00.000Z',
        updatedAt: '2025-01-27T09:00:00.000Z',
        date: '2025-01-27',
        time: '09:00',
      },
    ];

    render(<EntryList entries={multipleEntries} />);

    expect(screen.getByTestId('entry-card-id-1')).toBeInTheDocument();
    expect(screen.getByTestId('entry-card-id-2')).toBeInTheDocument();
    expect(screen.getByTestId('entry-card-id-3')).toBeInTheDocument();
    expect(screen.getAllByTestId(/entry-card-/)).toHaveLength(3);
  });
});

