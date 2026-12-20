import bcrypt from 'bcrypt'; 
import jwt from 'jsonwebtoken';
import User from '../models/User.js'; 
import authenticate from '../middleware/auth.js';

//register
app.post('/api/register', async (req, res) => {
  try {
    const {name,email,password,monthlyBudget} = req.body || {};
    if (!name||!email||!password) {
      return res.status(400).json({ message: 'bad request' });
    }

    const normalisedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalisedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'already registered' });
    }

    const hashed = await bcrypt.hash(password, 12);
    const userData = { 
        name: name.trim(), 
        email: normalisedEmail, 
        password: hashed 
    };
    if (typeof monthlyBudget === 'number' && Number.isFinite(monthlyBudget) && monthlyBudget >= 0) {
      userData.monthlyBudget = monthlyBudget;
    }

    // creating the user 
    const user = await User.create(userData);
    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_ACCESS_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );

    return res.status(201).json({
      message: 'User created',
      token: accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        monthlyBudget: user.monthlyBudget,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'bad request' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const accessToken = jwt.sign(
      { userId: user._id },
      process.env.JWT_ACCESS_SECRET,
      { algorithm: 'HS256', expiresIn: '15m' }
    );

    return res.json({
      token: accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        monthlyBudget: user.monthlyBudget,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

//et details despite refresh
app.get('/api/auth/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'user not found' });
    }

    return res.status(200).json({
      message: 'ok',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        monthlyBudget: user.monthlyBudget,
      },
    });
  } catch (err) {
    console.error('Me error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

//update monthly budget
app.put('/api/auth/updateBudget', authenticate, async (req, res) => {
  try {
    const { monthlyBudget } = req.body || {};
    if (typeof monthlyBudget !== 'number' || !Number.isFinite(monthlyBudget) || monthlyBudget < 0) {
      return res.status(400).json({ message: 'bad request' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { monthlyBudget },
      { new: true, runValidators: true }
    );
    if (!updatedUser) {
      return res.status(404).json({ message: 'user not found' });
    }

    return res.status(200).json({
      message: 'budget has been updated',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        monthlyBudget: updatedUser.monthlyBudget,
      },
    });
  } catch (err) {
    console.error('Update budget error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
});