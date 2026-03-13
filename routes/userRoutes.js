const express = require('express');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const User = require('../models/User');
const authenticateToken = require('../middleware/auth.js');

// Helper to validate password
const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?\":{}|<>]/.test(password);
  
  if (password.length < minLength) return 'Password must be at least 8 characters long';
  if (!hasUpperCase) return 'Password must contain at least one uppercase letter';
  if (!hasLowerCase) return 'Password must contain at least one lowercase letter';
  if (!hasNumber) return 'Password must contain at least one number';
  if (!hasSpecial) return 'Password must contain at least one special character';
  
  return null;
};

// REGISTER - POST /register
router.post('/register', async (req, res) => {
  try {
    const { username, password, email, fullName, avatarUrl } = req.body;
    
    if (validatePassword(password)) {
      return res.status(400).json({ message: validatePassword(password) });
    }
    
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    
    const user = new User({
      username,
      password,
      email,
      fullName,
      avatarUrl
    });
    
    const savedUser = await user.save();
    res.status(201).json({ message: 'User registered successfully', user: savedUser });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// LOGIN - POST /login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }
    
    const user = await User.findOne({ username, deletedAt: null });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    if (!user.status) {
      return res.status(403).json({ message: 'Account disabled' });
    }
    
    const privateKey = fs.readFileSync(path.join(__dirname, '../keys/private.pem'), 'utf8');
    const token = jwt.sign({ id: user._id }, privateKey, { algorithm: 'RS256', expiresIn: '1h' });
    
    user.loginCount += 1;
    await user.save();
    
    res.json({ 
      message: 'Login successful', 
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ME - GET /me (protected)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('role');
    if (!user || user.deletedAt) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CHANGE PASSWORD - PATCH /changepassword (protected)
router.patch('/changepassword', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user || user.deletedAt) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const validOld = await user.comparePassword(oldPassword);
    if (!validOld) {
      return res.status(400).json({ message: 'Old password incorrect' });
    }
    
    const validationError = validatePassword(newPassword);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }
    
    if (oldPassword === newPassword) {
      return res.status(400).json({ message: 'New password must be different from old' });
    }
    
    user.password = newPassword;
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE - Create new user (admin)
router.post('/', async (req, res) => {
  try {
    const { username, password, email, fullName, avatarUrl, status, role, loginCount } = req.body;
    
    const user = new User({
      username,
      password,
      email,
      fullName,
      avatarUrl,
      status,
      role,
      loginCount
    });
    
    const savedUser = await user.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// READ - Get all users (excluding soft deleted)
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ deletedAt: null }).populate('role');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// READ - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, deletedAt: null }).populate('role');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE - Update user by ID
router.put('/:id', async (req, res) => {
  try {
    const { fullName, avatarUrl, status, role, loginCount } = req.body;
    
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, deletedAt: null },
      { fullName, avatarUrl, status, role, loginCount },
      { new: true, runValidators: true }
    ).populate('role');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE (Soft Delete) - Soft delete user by ID
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, deletedAt: null });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await user.softDelete();
    res.json({ message: 'User soft deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /enable - Enable user (set status to true)
router.post('/enable', async (req, res) => {
  try {
    const { email, username } = req.body;
    
    if (!email || !username) {
      return res.status(400).json({ message: 'Email and username are required' });
    }
    
    const user = await User.findOne({ email, username, deletedAt: null });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found with provided email and username' });
    }
    
    user.status = true;
    await user.save();
    
    res.json({ message: 'User enabled successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /disable - Disable user (set status to false)
router.post('/disable', async (req, res) => {
  try {
    const { email, username } = req.body;
    
    if (!email || !username) {
      return res.status(400).json({ message: 'Email and username are required' });
    }
    
    const user = await User.findOne({ email, username, deletedAt: null });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found with provided email and username' });
    }
    
    user.status = false;
    await user.save();
    
    res.json({ message: 'User disabled successfully', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
