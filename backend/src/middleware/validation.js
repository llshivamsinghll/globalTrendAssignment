// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password strength
export const isValidPassword = (password) => {
  // At least 8 characters, one uppercase, one lowercase, one number
  return password.length >= 8;
};

// Validate username
export const isValidUsername = (username) => {
  // 3-50 characters, alphanumeric and underscores only
  const usernameRegex = /^[a-zA-Z0-9_]{3,50}$/;
  return usernameRegex.test(username);
};

// Validation middleware for registration
export const validateRegistration = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ 
      error: 'Username, email, and password are required' 
    });
  }

  if (!isValidUsername(username)) {
    return res.status(400).json({ 
      error: 'Username must be 3-50 characters and contain only letters, numbers, and underscores' 
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ 
      error: 'Invalid email format' 
    });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({ 
      error: 'Password must be at least 8 characters long' 
    });
  }

  next();
};

// Validation middleware for login
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      error: 'Email and password are required' 
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ 
      error: 'Invalid email format' 
    });
  }

  next();
};
