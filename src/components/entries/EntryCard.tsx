import { Card, CardContent, Typography, Box, IconButton } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import type { JournalEntry } from '../../types/JournalEntry';
import { formatDateForDisplay, formatTimeForDisplay } from '../../utils/dateUtils';

interface EntryCardProps {
  entry: JournalEntry;
  onClick?: (id: string) => void;
  onEdit?: (id: string) => void;
}

/**
 * EntryCard component displays a single journal entry
 * Shows entry content, formatted date, and formatted time
 */
export function EntryCard({ entry, onClick, onEdit }: EntryCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick(entry.id);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering onClick when clicking edit
    if (onEdit) {
      onEdit(entry.id);
    }
  };

  const formattedDate = formatDateForDisplay(entry.date);
  const formattedTime = formatTimeForDisplay(entry.time);

  return (
    <Card
      sx={{
        mb: 2,
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 3 } : {},
      }}
      onClick={handleClick}
    >
      <CardContent>
        {/* Entry ID - hidden visually but available for navigation/editing */}
        <Box component="span" sx={{ display: 'none' }} aria-hidden="true">
          {entry.id}
        </Box>

        {/* Entry content */}
        <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
          {entry.content}
        </Typography>

        {/* Date, time, and edit button */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {formattedDate && (
              <Typography variant="body2" color="text.secondary">
                {formattedDate}
              </Typography>
            )}
            {formattedTime && (
              <Typography variant="body2" color="text.secondary">
                {formattedTime}
              </Typography>
            )}
          </Box>
          {onEdit && (
            <IconButton
              size="small"
              onClick={handleEditClick}
              aria-label="Edit entry"
              sx={{ ml: 'auto' }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

