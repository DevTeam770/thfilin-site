const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const posts = db.prepare('SELECT * FROM updates_posts ORDER BY created_at DESC').all();
  res.json(posts);
});

router.post('/', requireAuth, requireRole('super'), (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'יש למלא כותרת ותוכן' });
  const result = db
    .prepare('INSERT INTO updates_posts (title, body, author_id) VALUES (?, ?, ?)')
    .run(title, body, req.user.id);
  res.status(201).json(db.prepare('SELECT * FROM updates_posts WHERE id = ?').get(result.lastInsertRowid));
});

router.patch('/:id', requireAuth, requireRole('super'), (req, res) => {
  const post = db.prepare('SELECT * FROM updates_posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'הפריט לא נמצא' });
  const { title, body } = req.body;
  db.prepare('UPDATE updates_posts SET title = ?, body = ? WHERE id = ?').run(
    title ?? post.title,
    body ?? post.body,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM updates_posts WHERE id = ?').get(req.params.id));
});

router.delete('/:id', requireAuth, requireRole('super'), (req, res) => {
  db.prepare('DELETE FROM updates_posts WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
