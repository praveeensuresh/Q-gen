import { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import type { JournalEntry } from '../../types/JournalEntry';
import { formatDateForDisplay, formatTimeForDisplay } from '../../utils/dateUtils';

interface EntryEditorProps {
  /** Callback when entry is saved */
  onSave: (content: string, entryId?: string) => Promise<JournalEntry>;
  /** Optional callback when editing is cancelled */
  onCancel?: () => void;
  /** Optional entry ID (indicates edit mode) */
  entryId?: string;
  /** Optional initial content (for edit mode) */
  initialContent?: string;
  /** Optional initial date (for edit mode display) */
  initialDate?: string;
  /** Optional initial time (for edit mode display) */
  initialTime?: string;
}

/**
 * Entry Editor component for creating and editing journal entries
 */
export const EntryEditor = ({
  onSave,
  onCancel,
  entryId,
  initialContent = '',
  initialDate,
  initialTime,
}: EntryEditorProps) => {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const isEditMode = !!entryId;

  // Update content when initialContent changes (for edit mode)
  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
    }
  }, [initialContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate content is not empty
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setError('Entry content cannot be empty');
      return;
    }

    setIsLoading(true);
    try {
      // Call onSave with entryId if in edit mode
      await onSave(trimmedContent, entryId);
      // Reset form after successful save (only in create mode)
      if (!isEditMode) {
        setContent('');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to save entry';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      // Reset form if no cancel handler
      setContent('');
      setError(null);
    }
  };

  // Format date and time for display
  const formattedDate = initialDate ? formatDateForDisplay(initialDate) : '';
  const formattedTime = initialTime ? formatTimeForDisplay(initialTime) : '';

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
      <Typography variant="h6" gutterBottom>
        {isEditMode ? 'Edit Entry' : 'New Entry'}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Display date and time in edit mode (read-only) */}
      {isEditMode && (formattedDate || formattedTime) && (
        <Box sx={{ mb: 2 }}>
          {formattedDate && (
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              Date: {formattedDate}
            </Typography>
          )}
          {formattedTime && (
            <Typography variant="body2" color="text.secondary">
              Time: {formattedTime}
            </Typography>
          )}
        </Box>
      )}

      <TextField
        fullWidth
        multiline
        rows={10}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your journal entry here..."
        disabled={isLoading}
        error={!!error}
        required
        sx={{ mb: 2 }}
      />

      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        {onCancel && (
          <Button
            variant="outlined"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="contained"
          disabled={isLoading || !content.trim()}
          startIcon={isLoading ? <CircularProgress size={20} /> : null}
        >
          {isLoading ? 'Saving...' : isEditMode ? 'Save Changes' : 'Save'}
        </Button>
      </Box>
    </Box>
  );
};

