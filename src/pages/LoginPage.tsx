import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../components/auth/LoginForm';
import { useAuth } from '../stores/AuthContext';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const handleSubmit = async (password: string): Promise<boolean> => {
    try {
      const success = await login(password);
      if (success) {
        // Redirect to main app after successful authentication
        navigate('/');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const handleError = (error: string) => {
    console.error('Login error:', error);
  };

  return (
    <LoginForm onSubmit={handleSubmit} onError={handleError} isLoading={isLoading} />
  );
};

