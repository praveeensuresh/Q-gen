/**
 * Authentication data stored in localStorage
 */
export interface AuthData {
  /** SHA-256 hash of password (hex string) */
  passwordHash: string;
  /** ISO 8601 datetime when password was set */
  createdAt: string;
  /** ISO 8601 datetime when password was last changed */
  updatedAt: string;
}

