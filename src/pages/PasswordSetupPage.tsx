import { useNavigate } from 'react-router-dom';
import { PasswordSetupForm } from '../components/auth/PasswordSetupForm';
import { authService } from '../services/authService';

export const PasswordSetupPage = () => {
  const navigate = useNavigate();

  const handleSubmit = async (password: string) => {
    await authService.setPassword(password);
    // Redirect to main app after successful setup
    navigate('/');
  };

  const handleError = (error: string) => {
    console.error('Password setup error:', error);
  };

  return (
    <PasswordSetupForm onSubmit={handleSubmit} onError={handleError} />
  );
};

