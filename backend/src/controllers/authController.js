import { registerUser } from '../services/authService.js';
import { registerSchema } from '../validators/authValidations.js';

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
