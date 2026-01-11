/**
 * Password hashing utility using Web Crypto API
 */

/**
 * Hash a password using SHA-256 algorithm
 * @param password - Plain text password to hash
 * @returns Promise resolving to hex string representation of hash
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    // Convert password to Uint8Array
    const encoder = new TextEncoder();
    const data = encoder.encode(password);

    // Hash using SHA-256
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);

    // Convert ArrayBuffer to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

    return hashHex;
  } catch (error) {
    console.error('Error hashing password:', error);
    throw new Error('Failed to hash password');
  }
}

