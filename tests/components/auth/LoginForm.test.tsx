import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '../../../src/components/auth/LoginForm';

describe('LoginForm', () => {
  const mockOnSubmit = jest.fn();
  const mockOnError = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render form fields', () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });

  it('should handle password input', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/password/i);
    await user.type(passwordField, 'testpassword123');

    expect(passwordField).toHaveValue('testpassword123');
  });

  it('should display error when password is empty', async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    const submitButton = screen.getByRole('button', { name: /login/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/please enter your password/i)).toBeInTheDocument();
    });

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit with correct password', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(true);

    render(<LoginForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'correctpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith('correctpassword');
    });
  });

  it('should display error message for incorrect password', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(false);

    render(<LoginForm onSubmit={mockOnSubmit} onError={mockOnError} />);

    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'wrongpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/incorrect password/i)).toBeInTheDocument();
    });

    expect(mockOnError).toHaveBeenCalledWith('Incorrect password');
  });

  it('should display error when onSubmit throws', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Failed to verify password';
    mockOnSubmit.mockRejectedValue(new Error(errorMessage));

    render(<LoginForm onSubmit={mockOnSubmit} onError={mockOnError} />);

    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'testpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    expect(mockOnError).toHaveBeenCalledWith(errorMessage);
  });

  it('should show loading state during submission', async () => {
    const user = userEvent.setup();
    let resolveSubmit: (value: boolean) => void;
    const promise = new Promise<boolean>((resolve) => {
      resolveSubmit = resolve;
    });
    mockOnSubmit.mockReturnValue(promise);

    render(<LoginForm onSubmit={mockOnSubmit} />);

    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'testpassword');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/verifying/i)).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
      expect(passwordField).toBeDisabled();
    });

    resolveSubmit!(true);
    await promise;
  });

  it('should use external isLoading prop when provided', () => {
    render(<LoginForm onSubmit={mockOnSubmit} isLoading={true} />);

    const submitButton = screen.getByRole('button', { name: /verifying/i });
    const passwordField = screen.getByLabelText(/password/i);

    expect(submitButton).toBeDisabled();
    expect(passwordField).toBeDisabled();
  });
});

