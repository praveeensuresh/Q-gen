/**
 * Application state stored in localStorage
 */
export interface AppState {
  /** Current authentication status */
  isAuthenticated: boolean;
  /** Whether password has been set */
  isInitialized: boolean;
  /** ISO 8601 datetime of last user activity */
  lastActivity: string;
}

