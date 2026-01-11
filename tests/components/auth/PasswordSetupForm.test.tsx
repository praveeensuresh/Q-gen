import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PasswordSetupForm } from '../../../src/components/auth/PasswordSetupForm';

describe('PasswordSetupForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnError = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form fields', () => {
    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /set password/i })).toBeInTheDocument();
  });

  it('should display error when passwords do not match', async () => {
    const user = userEvent.setup();
    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'password123');
    await user.type(confirmPasswordField, 'different123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should display error when password is too short', async () => {
    const user = userEvent.setup();
    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'short');
    await user.type(confirmPasswordField, 'short');
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/password must be at least 8 characters/i)
      ).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should display error when fields are empty', async () => {
    const user = userEvent.setup();
    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    const submitButton = screen.getByRole('button', { name: /set password/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/please fill in all fields/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit when form is valid', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);

    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'password123');
    await user.type(confirmPasswordField, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('password123');
    });
  });

  it('should display error when onSubmit throws', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Failed to set password';
    mockOnSubmit.mockRejectedValue(new Error(errorMessage));

    render(<PasswordSetupForm onSubmit={mockOnSubmit} onError={mockOnError} />);

    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'password123');
    await user.type(confirmPasswordField, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    expect(mockOnError).toHaveBeenCalledWith(errorMessage);
  });

  it('should disable form fields while loading', async () => {
    const user = userEvent.setup();
    let resolveSubmit: () => void;
    const promise = new Promise<void>((resolve) => {
      resolveSubmit = resolve;
    });
    mockOnSubmit.mockReturnValue(promise);

    render(<PasswordSetupForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'password123');
    await user.type(confirmPasswordField, 'password123');
    await user.click(submitButton);

    await waitFor(() => {
      expect(submitButton).toBeDisabled();
      expect(passwordField).toBeDisabled();
      expect(confirmPasswordField).toBeDisabled();
    });

    resolveSubmit!();
    await promise;
  });
});

