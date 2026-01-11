import { Box, Button, Typography, CircularProgress, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useEntries } from '../hooks/useEntries';
import { EntryList } from '../components/entries/EntryList';

/**
 * EntriesPage displays all journal entries
 * Protected route - requires authentication
 */
export function EntriesPage() {
  const { entries, isLoading, error, refreshEntries } = useEntries();
  const navigate = useNavigate();

  const handleNewEntry = () => {
    navigate('/entry/new');
  };

  const handleEntryClick = (id: string) => {
    navigate(`/entry/${id}`);
  };

  const handleEdit = (id: string) => {
    navigate(`/entry/${id}/edit`);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => refreshEntries()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          All Entries
        </Typography>
        <Button variant="contained" onClick={handleNewEntry}>
          New Entry
        </Button>
      </Box>

      <EntryList entries={entries} onEntryClick={handleEntryClick} onEdit={handleEdit} />
    </Box>
  );
}

