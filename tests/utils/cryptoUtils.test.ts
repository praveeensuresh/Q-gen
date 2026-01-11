import { hashPassword } from '../../src/utils/cryptoUtils';

describe('cryptoUtils', () => {
  describe('hashPassword', () => {
    it('should hash a password and return a hex string', async () => {
      const password = 'testPassword123';
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(64); // SHA-256 produces 64-character hex string
      expect(/^[0-9a-f]+$/.test(hash)).toBe(true); // Should be hex string
    });

    it('should produce consistent hashes for the same password', async () => {
      const password = 'testPassword123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different passwords', async () => {
      const hash1 = await hashPassword('password1');
      const hash2 = await hashPassword('password2');

      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty string', async () => {
      const hash = await hashPassword('');
      expect(hash).toBeDefined();
      expect(hash.length).toBe(64);
    });

    it('should handle special characters', async () => {
      const password = 'p@ssw0rd!#$%';
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash.length).toBe(64);
    });
  });
});

