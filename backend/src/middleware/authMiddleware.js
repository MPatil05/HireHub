import jwt from 'jsonwebtoken';

/**
 * Middleware to verify the short-lived JWT Access Token.
 */
export const verifyToken = (req, res, next) => {
  // 1. Get token from the Authorization header (Format: Bearer <token>)
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Verify token validity and signature
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 3. Attach user payload (id, role) to the request object
    req.user = decoded;
    
    // Move to the next controller function
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired access token.',
    });
  }
};

/**
 * Optional Middleware to restrict access based on User Roles (e.g., ADMIN, RECRUITER)
 */
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. You do not have permission.',
      });
    }
    next();
  };
};
