import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-me';

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = (userId: string, isAdmin: boolean): string => {
  return jwt.sign({ userId, isAdmin }, JWT_SECRET, { expiresIn: '7d' });
};

export const verifyToken = (token: string): { userId: string; isAdmin: boolean } => {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; isAdmin: boolean };
  } catch (error) {
    throw new Error('Invalid token');
  }
};
