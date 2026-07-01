const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db/connection');
const { signToken, requireAuth, COOKIE_NAME } = require('../middleware/auth');

const router = express.Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: false,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post('/register', (req, res) => {
  const { username, password, fullName, location, phone } = req.body;
  if (!username || !password || !fullName) {
    return res.status(400).json({ error: 'יש למלא שם משתמש, סיסמה ושם מלא' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(409).json({ error: 'שם המשתמש כבר קיים' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (username, password_hash, full_name, location, phone, role)
       VALUES (?, ?, ?, ?, ?, 'user')`
    )
    .run(username, passwordHash, fullName, location || null, phone || null);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.status(201).json(toPublicUser(user));
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'יש למלא שם משתמש וסיסמה' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'שם משתמש או סיסמה שגויים' });
  }

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json(toPublicUser(user));
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'המשתמש לא נמצא' });
  }
  res.json(toPublicUser(user));
});

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    location: user.location,
    phone: user.phone,
    role: user.role,
    zone: user.zone,
    photoUrl: user.photo_url,
  };
}

module.exports = router;
