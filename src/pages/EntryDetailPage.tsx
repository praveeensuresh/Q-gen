import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Alert, CircularProgress } from '@mui/material';
import { useState, useEffect } from 'react';
import { entryService } from '../services/entryService';
import type { JournalEntry } from '../types/JournalEntry';
import { formatDateForDisplay, formatTimeForDisplay } from '../utils/dateUtils';

/**
 * Page for viewing a single journal entry detail
 */
export const EntryDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadEntry = () => {
      if (!id) {
        setError('Entry ID is required');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const loadedEntry = entryService.getEntryById(id);

        if (!loadedEntry) {
          setError('Entry not found');
        } else {
          setEntry(loadedEntry);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load entry';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadEntry();
  }, [id]);

  const handleEdit = () => {
    if (id) {
      navigate(`/entry/${id}/edit`);
    }
  };

  const handleBack = () => {
    navigate('/entries');
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !entry) {
    return (
      <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Entry not found'}
        </Alert>
        <Button variant="outlined" onClick={handleBack}>
          Back to Entries
        </Button>
      </Box>
    );
  }

  const formattedDate = formatDateForDisplay(entry.date);
  const formattedTime = formatTimeForDisplay(entry.time);

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <Button variant="outlined" onClick={handleBack}>
          Back
        </Button>
        <Button variant="contained" onClick={handleEdit}>
          Edit
        </Button>
      </Box>

      <Box sx={{ mb: 2 }}>
        {formattedDate && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
            {formattedDate}
          </Typography>
        )}
        {formattedTime && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {formattedTime}
          </Typography>
        )}
      </Box>

      <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
        {entry.content}
      </Typography>
    </Box>
  );
};

