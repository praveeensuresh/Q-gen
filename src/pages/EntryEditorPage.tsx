import { useNavigate } from 'react-router-dom';
import { Box, Snackbar, Alert } from '@mui/material';
import { useState } from 'react';
import { EntryEditor } from '../components/entries/EntryEditor';
import { useEntries } from '../hooks/useEntries';

/**
 * Page for creating new journal entries
 */
export const EntryEditorPage = () => {
  const navigate = useNavigate();
  const { createEntry } = useEntries();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSave = async (content: string, entryId?: string) => {
    // This page is only for creating entries, so entryId should not be provided
    if (entryId) {
      throw new Error('Cannot update entry on create page');
    }
    const entry = await createEntry(content);
    setSuccessMessage('Entry created successfully');
    // Redirect to entries page after a short delay
    setTimeout(() => {
      navigate('/entries');
    }, 1000);
    return entry;
  };

  const handleCloseSuccessMessage = () => {
    setSuccessMessage(null);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: 'auto' }}>
      <EntryEditor onSave={handleSave} />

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

