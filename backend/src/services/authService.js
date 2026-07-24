import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Registers a new user in the system.
 * @param {Object} userData - The user registration payload.
 */
export const registerUser = async (userData) => {
  const { name, email, password, role, bio, profileImage } = userData;

  // 1. Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('Email is already registered');
  }

  // 2. Hash password using bcrypt
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  // 3. Create user in Prisma
  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: role || 'CANDIDATE', // Defaults to CANDIDATE if not provided
      bio: bio || '',
      profileImage: profileImage || null, // Optional field
    },
  });

  // 4. Return success (excluding sensitive data like password)
  return {
    success: true,
    message: 'User registered successfully',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
  };
};
