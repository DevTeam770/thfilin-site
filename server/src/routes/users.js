const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    filename: (req, file, cb) => {
      cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    },
  }),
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
    createdAt: user.created_at,
  };
}

router.get('/', requireAuth, requireRole('super', 'shaliach'), (req, res) => {
  const { role } = req.query;
  if (req.user.role === 'shaliach' && role !== 'shaliach') {
    return res.status(403).json({ error: 'אין לך הרשאה לפעולה זו' });
  }
  const users = role
    ? db.prepare('SELECT * FROM users WHERE role = ?').all(role)
    : db.prepare('SELECT * FROM users').all();
  res.json(users.map(toPublicUser));
});

router.post('/', requireAuth, requireRole('super'), (req, res) => {
  const { username, password, fullName, location, phone, role, zone } = req.body;
  if (!username || !password || !fullName || !role) {
    return res.status(400).json({ error: 'יש למלא שם משתמש, סיסמה, שם מלא ותפקיד' });
  }
  if (!['shaliach', 'user'].includes(role)) {
    return res.status(400).json({ error: 'תפקיד לא תקין' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(409).json({ error: 'שם המשתמש כבר קיים' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (username, password_hash, full_name, location, phone, role, zone)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      username,
      passwordHash,
      fullName,
      location || null,
      phone || null,
      role,
      role === 'shaliach' ? zone || null : null
    );

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(toPublicUser(user));
});

router.patch('/:id', requireAuth, requireRole('super'), (req, res) => {
  const { fullName, location, phone, zone, role } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'המשתמש לא נמצא' });

  db.prepare(
    `UPDATE users SET full_name = ?, location = ?, phone = ?, zone = ?, role = ? WHERE id = ?`
  ).run(
    fullName ?? user.full_name,
    location ?? user.location,
    phone ?? user.phone,
    zone ?? user.zone,
    role ?? user.role,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  res.json(toPublicUser(updated));
});

router.delete('/:id', requireAuth, requireRole('super'), (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

router.patch('/me/photo', requireAuth, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'לא הועלה קובץ' });
  const photoUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE users SET photo_url = ? WHERE id = ?').run(photoUrl, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json(toPublicUser(updated));
});

module.exports = router;
