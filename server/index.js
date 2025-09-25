// server/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const db = require('./db'); // ensure this exports a pg.Pool instance
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const auth = require('./middleware/auth');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Basic safety check
if (!process.env.JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET is not set. Set JWT_SECRET in production!');
}

app.use(express.json());

// CORS: allow only FRONTEND_URL in production, else allow all for dev
const frontendOrigin = process.env.FRONTEND_URL || '';
if (process.env.NODE_ENV === 'production' && frontendOrigin) {
  app.use(cors({ origin: frontendOrigin }));
} else {
  app.use(cors());
}

// Simple request logger (helpful during deploy debugging)
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

// --- HEALTH ---
app.get('/api/health', (req, res) => res.json({ ok: true }));

// --- AUTHENTICATION ROUTES ---

// Register
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) return res.status(400).json({ msg: 'Email and password required' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = await db.query(
      "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id",
      [email, hashedPassword]
    );
    const token = jwt.sign({ user: { id: newUser.rows[0].id } }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password) return res.status(400).json({ msg: 'Email and password required' });

    const user = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    if (user.rows.length === 0) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.rows[0].password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const token = jwt.sign({ user: { id: user.rows[0].id } }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// --- URL ROUTES ---

// Create a new short URL (Protected)
app.post('/api/url', auth, async (req, res) => {
  const { original_url } = req.body;
  if (!original_url) return res.status(400).json({ msg: 'original_url required' });

  const short_code = nanoid(7);
  try {
    await db.query(
      "INSERT INTO urls (original_url, short_code, user_id) VALUES ($1, $2, $3)",
      [original_url, short_code, req.user.id]
    );

    // prefer BASE_URL env in prod, else use request host/protocol
    const base = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    res.json({
      original_url,
      short_url: `${base}/${short_code}`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json("Server error");
  }
});

// Get user's URL history
app.get('/api/urls/history', auth, async (req, res) => {
  try {
    const userUrls = await db.query(
      "SELECT original_url, short_code, clicks, created_at FROM urls WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(userUrls.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Redirect route (must remain last so /api and /auth are matched first)
app.get('/:shortCode', async (req, res) => {
  const { shortCode } = req.params;
  try {
    await db.query("UPDATE urls SET clicks = clicks + 1 WHERE short_code = $1", [shortCode]);
    const result = await db.query("SELECT original_url FROM urls WHERE short_code = $1", [shortCode]);
    if (result.rows.length > 0) {
      return res.redirect(result.rows[0].original_url);
    } else {
      return res.status(404).json("URL not found");
    }
  } catch (err) {
    console.error(err);
    res.status(500).json("Server error");
  }
});

// --- Serve React in production if build exists ---
const buildPath = path.join(__dirname, '..', 'client', 'build');
const fs = require('fs');
if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));
  // serve index.html for all non-API routes (SPA fallback)
  app.get('*', (req, res) => {
    // If route starts with /api or /auth, skip and let above handlers handle it
    if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/auth')) {
      return res.status(404).json({ msg: 'Not found' });
    }
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
