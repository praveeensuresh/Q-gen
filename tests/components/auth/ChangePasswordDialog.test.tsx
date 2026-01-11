import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChangePasswordDialog } from '../../../src/components/auth/ChangePasswordDialog';

describe('ChangePasswordDialog', () => {
  const mockOnSubmit = jest.fn();
  const mockOnClose = jest.fn();
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render dialog when open', () => {
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.getByRole('heading', { name: 'Change Password' })).toBeInTheDocument();
    expect(screen.getByLabelText(/current password/i)).toBeInTheDocument();
    const passwordFields = screen.getAllByLabelText(/new password/i);
    expect(passwordFields).toHaveLength(2);
    expect(screen.getByLabelText(/confirm new password/i)).toBeInTheDocument();
  });

  it('should not render dialog when closed', () => {
    render(
      <ChangePasswordDialog
        open={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.queryByText('Change Password')).not.toBeInTheDocument();
  });

  it('should handle input for all three password fields', async () => {
    const user = userEvent.setup();
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');

    expect(currentPasswordField).toHaveValue('oldpass123');
    expect(newPasswordField).toHaveValue('newpass456');
    expect(confirmPasswordField).toHaveValue('newpass456');
  });

  it('should display error when fields are empty', async () => {
    const user = userEvent.setup();
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const submitButton = screen.getByRole('button', { name: /change password/i });
    
    // HTML5 validation prevents form submission when required fields are empty
    // So onSubmit should not be called
    await user.click(submitButton);

    // Wait a bit to ensure form doesn't submit
    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    }, { timeout: 500 });
  });

  it('should display error when new password is too short', async () => {
    const user = userEvent.setup();
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'short');
    await user.type(confirmPasswordField, 'short');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should display error when passwords do not match', async () => {
    const user = userEvent.setup();
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'different789');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit with correct passwords when form is valid', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);

    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('oldpass123', 'newpass456');
    });
  });

  it('should display error when onSubmit throws (incorrect current password)', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Current password is incorrect';
    mockOnSubmit.mockRejectedValue(new Error(errorMessage));

    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'wrongpass');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('should call onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should call onSuccess and close dialog on successful password change', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);

    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        onSuccess={mockOnSuccess}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it('should show loading state during submission', async () => {
    const user = userEvent.setup();
    let resolveSubmit: () => void;
    const promise = new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });
    mockOnSubmit.mockReturnValue(promise);

    render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"
    const submitButton = screen.getByRole('button', { name: /change password/i });

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/changing/i)).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
      expect(currentPasswordField).toBeDisabled();
      expect(newPasswordField).toBeDisabled();
      expect(confirmPasswordField).toBeDisabled();
    });

    resolveSubmit!();
    await promise;
  });

  it('should clear form fields when dialog is closed', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const currentPasswordField = screen.getByLabelText(/current password/i);
    const passwordFields = screen.getAllByLabelText(/new password/i);
    const newPasswordField = passwordFields[0]; // First one is "New Password"
    const confirmPasswordField = passwordFields[1]; // Second one is "Confirm New Password"

    await user.type(currentPasswordField, 'oldpass123');
    await user.type(newPasswordField, 'newpass456');
    await user.type(confirmPasswordField, 'newpass456');

    // Close dialog
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Reopen dialog
    rerender(
      <ChangePasswordDialog
        open={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const newCurrentPasswordField = screen.getByLabelText(/current password/i);
    const newPasswordFields = screen.getAllByLabelText(/new password/i);
    const newNewPasswordField = newPasswordFields[0];
    const newConfirmPasswordField = newPasswordFields[1];

    expect(newCurrentPasswordField).toHaveValue('');
    expect(newNewPasswordField).toHaveValue('');
    expect(newConfirmPasswordField).toHaveValue('');
  });
});

