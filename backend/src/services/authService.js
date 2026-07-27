import bcrypt from 'bcrypt';
import prisma from "../config/prisma.js";
import jwt from 'jsonwebtoken';


// Helper to generate an Access Token
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role }, 
    process.env.JWT_SECRET, 
    { expiresIn: '15m' } // Short lived
  );
};

// Helper to generate a Refresh Token
const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id }, 
    process.env.JWT_REFRESH_SECRET, 
    { expiresIn: '7d' } // Long lived
  );
};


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



/**
 * Login API
 */
export const loginUser = async (userCreds) => {
  const { email, password } = userCreds;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (!existingUser) {
    throw new Error('This Email is not registered, please register and login');
  }

  const isPasswordValid = await bcrypt.compare(password, existingUser.password);

  if (!isPasswordValid) {
    throw new Error('Invalid password');
  }

  const accessToken = generateAccessToken(existingUser);
  const refreshToken = generateRefreshToken(existingUser);

  // Store refresh token in the database with a 7-day expiration date
  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: existingUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), 
    },
  });

  return {
    accessToken,
    refreshToken, // Returned so controller can attach it to a cookie
    user: { id: existingUser.id, name: existingUser.name, email: existingUser.email, role: existingUser.role },
  };
};


// Service to refresh an expired Access Token
export const refreshAccessToken = async (token) => {
  if (!token) throw new Error('Refresh token missing');

  // Check if token exists in our database blacklist/whitelist tracking table
  const dbToken = await prisma.refreshToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!dbToken || dbToken.expiresAt < new Date()) {
    if (dbToken) await prisma.refreshToken.delete({ where: { token } }); // Clean up expired
    throw new Error('Invalid or expired refresh token');
  }

  // Verify JWT structural validity and signature
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    
    // Generate fresh new short-lived access token
    const newAccessToken = generateAccessToken(dbToken.user);
    return { accessToken: newAccessToken };
  } catch (err) {
    throw new Error('Invalid or expired refresh token');
  }
};


export const logoutUser = async (token) => {
  if (!token) return; // If no token, nothing to delete in DB

  try {
    // Delete the token record if it exists
    await prisma.refreshToken.deleteMany({
      where: { token },
    });
  } catch (error) {
    // Fail silently or log it; we still want the controller to clear the cookie
    console.error('Database logout cleanup failed:', error);
  }
};