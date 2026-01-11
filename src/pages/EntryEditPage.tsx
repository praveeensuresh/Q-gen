import { useParams, useNavigate } from 'react-router-dom';
import { Box, Snackbar, Alert, CircularProgress } from '@mui/material';
import { useState, useEffect } from 'react';
import { entryService } from '../services/entryService';
import { EntryEditor } from '../components/entries/EntryEditor';
import { useEntries } from '../hooks/useEntries';
import type { JournalEntry } from '../types/JournalEntry';

/**
 * Page for editing an existing journal entry
 */
export const EntryEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { updateEntry } = useEntries();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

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

  const handleSave = async (content: string, entryId?: string) => {
    if (!entryId || !id || entryId !== id) {
      throw new Error('Entry ID mismatch');
    }

    try {
      setError(null);
      const updatedEntry = await updateEntry(id, content);
      setSuccessMessage('Entry updated successfully');
      // Redirect to entry detail page after a short delay
      setTimeout(() => {
        navigate(`/entry/${id}`);
      }, 1000);
      return updatedEntry;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to update entry';
      setError(errorMessage);
      throw err;
    }
  };

  const handleCancel = () => {
    if (id) {
      navigate(`/entry/${id}`);
    } else {
      navigate('/entries');
    }
  };

  const handleCloseSuccessMessage = () => {
    setSuccessMessage(null);
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error && !entry) {
    return (
      <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!entry) {
    return null;
  }

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <EntryEditor
        entryId={entry.id}
        initialContent={entry.content}
        initialDate={entry.date}
        initialTime={entry.time}
        onSave={handleSave}
        onCancel={handleCancel}
      />

      <Snackbar
        open={successMessage !== null}
        autoHideDuration={6000}
        onClose={handleCloseSuccessMessage}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSuccessMessage}
          severity="success"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

