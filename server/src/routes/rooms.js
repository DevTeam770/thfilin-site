const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const rooms = db.prepare('SELECT * FROM rooms ORDER BY name').all();
  res.json(rooms);
});

router.post('/', requireAuth, requireRole('super'), (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'יש להזין שם חדר' });
  const existing = db.prepare('SELECT id FROM rooms WHERE name = ?').get(name);
  if (existing) return res.status(409).json({ error: 'חדר בשם זה כבר קיים' });
  const result = db.prepare('INSERT INTO rooms (name) VALUES (?)').run(name);
  res.status(201).json(db.prepare('SELECT * FROM rooms WHERE id = ?').get(result.lastInsertRowid));
});

router.patch('/:id', requireAuth, requireRole('super'), (req, res) => {
  const { name } = req.body;
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id);
  if (!room) return res.status(404).json({ error: 'החדר לא נמצא' });
  db.prepare('UPDATE rooms SET name = ? WHERE id = ?').run(name ?? room.name, req.params.id);
  res.json(db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id));
});

router.delete('/:id', requireAuth, requireRole('super'), (req, res) => {
  db.prepare('DELETE FROM rooms WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
