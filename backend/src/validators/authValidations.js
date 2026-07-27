import { z } from 'zod';

// Define the schema matching your requested validation rules
export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .min(3, { message: 'Name must be at least 3 characters long' }),
    
  email: z
    .string({ required_error: 'Email is required' })
    .email({ message: 'Invalid email format' }),
    
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, { message: 'Password must be at least 8 characters long' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' }),

  // Optional fields from your schema
  role: z.enum(['CANDIDATE', 'RECRUITER', 'ADMIN']).optional(),
  bio: z.string().optional(),
  profileImage: z.string().url({ message: 'Invalid image URL format' }).nullable().optional(),
});


export const loginSchema = z.object({

  email: z
    .string({ required_error: 'Email is required' })
    .email({ message: 'Invalid email format' }),
    
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, { message: 'Password must be at least 8 characters long' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' }),

});
