import { registerUser, loginUser, refreshAccessToken, logoutUser } from '../services/authService.js';
import { registerSchema, loginSchema } from '../validators/authValidations.js';
import { verifyToken } from '../middleware/authMiddleware.js';

export const register = async (req, res) => {
  try {
    // 1. Read request body and validate using Zod
    // .parse() throws an error instantly if validation fails
    const validatedData = registerSchema.parse(req.body);

    // 2. Call service with safely validated data
    const result = await registerUser(validatedData);

    // 3. Return JSON response
    return res.status(201).json(result);

  } catch (error) {
    // 4. Catch errors and return proper status codes
    
    // Handle Zod validation errors specifically
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        // Formats the error into a clean field-by-field array
        errors: error.errors.map(err => ({
          field: err.path[0],
          message: err.message
        }))
      });
    }

    // Handle service layer email conflict error
    if (error.message === 'Email is already registered') {
      return res.status(409).json({ 
        success: false, 
        message: error.message 
      });
    }

    // Fallback for unexpected server errors
    console.error('Registration Controller Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'An internal server error occurred.' 
    });
  }
};



export const login = async (req, res) => {
  try {
    // 1. Read request body and validate using Zod
    // .parse() throws an error instantly if validation fails
    const validatedData = loginSchema.parse(req.body);

    // 2. Call service with safely validated data
    const { accessToken, refreshToken, user } = await loginUser(validatedData);

    // Send the refresh token in a highly secure HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true, // Prevents XSS scripts from stealing it
      secure: process.env.NODE_ENV === 'production', // Only HTTPS in production
      sameSite: 'strict', // Protects against CSRF attacks
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days matching the token lifetime
    });

    // Return the user and access token cleanly in JSON
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      accessToken,
      user,
    });

  } catch (error) {
    // 4. Catch errors and return proper status codes
    
    // Handle Zod validation errors specifically
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        // Formats the error into a clean field-by-field array
        errors: error.errors.map(err => ({
          field: err.path[0],
          message: err.message
        }))
      });
    }

    // Handle service layer login errors
    if (error.message === 'This Email is not registered, please register and login') {
      return res.status(404).json({ 
        success: false, 
        message: error.message 
      });
    }

    if (error.message === 'Invalid password') {
      return res.status(401).json({ 
        success: false, 
        message: error.message 
      });
    }

    // Fallback for unexpected server errors
    console.error('Login Controller Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'An internal server error occurred.' 
    });
  }
};


// Route Controller called automatically when frontend access token expires
export const refresh = async (req, res) => {
  try {
    // Read the token sent automatically by the browser inside cookies
    const token = req.cookies.refreshToken;

    const { accessToken } = await refreshAccessToken(token);

    return res.status(200).json({
      success: true,
      accessToken,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Unauthorized refresh attempt',
    });
  }
};


export const logout = async (req, res) => {
  try {
    // 1. Read the token from cookies
    const token = req.cookies.refreshToken;

    // 2. Remove it from the database
    await logoutUser(token);

    // 3. Clear the cookie from the browser
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    // 4. Send success response
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout Controller Error:', error);
    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred during logout.',
    });
  }
};