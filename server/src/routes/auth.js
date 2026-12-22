import express from 'express';
import bcrypt from 'bcryptjs';
import { store } from '../utils/store.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

router.post('/register', async (req, res) => {
  try {
    const { role = 'customer', name, identifier, password } = req.body;
    if (!name || !identifier || !password) {
      return res.status(400).json({ error: 'Name, mobile/email, and password are required' });
    }
    if (!['customer', 'client', 'oem', 'provider'].includes(role)) {
      return res.status(400).json({ error: 'Invalid registration role' });
    }

    const existing = await store.findUserByIdentifier(identifier, role);
    if (existing) {
      return res.status(409).json({ error: 'Account already exists for this portal' });
    }

    const isEmail = identifier.includes('@');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      role,
      name: name.trim(),
      email: isEmail ? identifier.trim().toLowerCase() : '',
      mobile: isEmail ? '' : identifier.trim(),
      passwordHash,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { role, identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Mobile/email and password are required' });
    }

    const user = await store.findUserByIdentifier(identifier, role);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/demo-login', async (req, res) => {
  try {
    const { role = 'customer' } = req.body;
    const user = await store.findDemoUser(role);
    if (!user) {
      return res.status(404).json({ error: 'Demo account not found' });
    }
    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await store.findUserById(req.user.sub);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const updated = await store.updateUserProfile(req.user.sub, req.body);
    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
