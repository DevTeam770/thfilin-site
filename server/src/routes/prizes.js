const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const posts = db.prepare('SELECT * FROM prizes_posts ORDER BY created_at DESC').all();
  res.json(posts);
});

router.post('/', requireAuth, requireRole('super'), (req, res) => {
  const { title, description, imageUrl } = req.body;
  if (!title) return res.status(400).json({ error: 'יש למלא כותרת' });
  const result = db
    .prepare('INSERT INTO prizes_posts (title, description, image_url, author_id) VALUES (?, ?, ?, ?)')
    .run(title, description || null, imageUrl || null, req.user.id);
  res.status(201).json(db.prepare('SELECT * FROM prizes_posts WHERE id = ?').get(result.lastInsertRowid));
});

router.patch('/:id', requireAuth, requireRole('super'), (req, res) => {
  const post = db.prepare('SELECT * FROM prizes_posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'הפריט לא נמצא' });
  const { title, description, imageUrl } = req.body;
  db.prepare('UPDATE prizes_posts SET title = ?, description = ?, image_url = ? WHERE id = ?').run(
    title ?? post.title,
    description ?? post.description,
    imageUrl ?? post.image_url,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM prizes_posts WHERE id = ?').get(req.params.id));
});

router.delete('/:id', requireAuth, requireRole('super'), (req, res) => {
  db.prepare('DELETE FROM prizes_posts WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
