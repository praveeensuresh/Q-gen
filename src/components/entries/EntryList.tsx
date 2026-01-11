import { Box, Typography } from '@mui/material';
import type { JournalEntry } from '../../types/JournalEntry';
import { EntryCard } from './EntryCard';

interface EntryListProps {
  entries: JournalEntry[];
  onEntryClick?: (id: string) => void;
  onEdit?: (id: string) => void;
}

/**
 * EntryList component displays a list of journal entries
 * Shows EntryCard for each entry or empty state message
 */
export function EntryList({ entries, onEntryClick, onEdit }: EntryListProps) {
  if (entries.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No entries yet. Create your first entry!
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} onClick={onEntryClick} onEdit={onEdit} />
      ))}
    </Box>
  );
}

