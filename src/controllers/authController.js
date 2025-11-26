const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { registerSchema, loginSchema } = require('../utils/validators');

const register = async (req, res, next) => {
  try {
    // Validate input
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation Error', 
        details: error.details.map(d => d.message) 
      });
    }

    const { username, email, password, phone, gender } = value;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      if (existingUser.username === username) {
        return res.status(409).json({ error: 'Username already exists' });
      }
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
      phone,
      gender
    });

    await user.save();

    // Update last login
    await user.updateLastLogin();

    // Generate JWT token
    const token = generateToken({ 
      userId: user._id,
      username: user.username,
      email: user.email 
    });

    console.log(`✅ New user registered: ${email}`);

    res.status(201).json({
      userId: user._id,
      username: user.username,
      email: user.email,
      token
    });

  } catch (error) {
    console.error('Registration error:', error.message);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    // Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation Error', 
        details: error.details.map(d => d.message) 
      });
    }

    const { email, password } = value;

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate JWT token
    const token = generateToken({ 
      userId: user._id,
      username: user.username,
      email: user.email 
    });

    console.log(`✅ User logged in: ${email}`);

    res.status(200).json({
      userId: user._id,
      username: user.username,
      email: user.email,
      token
    });

  } catch (error) {
    console.error('Login error:', error.message);
    next(error);
  }
};

module.exports = {
  register,
  login
};