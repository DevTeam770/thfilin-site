const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');
const { getOpenSlots } = require('../services/slotEngine');

const router = express.Router();

// Public: request form uses this to render bookable slots.
router.get('/open-slots', (req, res) => {
  const { date, zone } = req.query;
  if (!date) return res.status(400).json({ error: 'יש לציין תאריך' });
  res.json(getOpenSlots(date, zone || null));
});

router.get('/:shaliachId', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const { date } = req.query;
  const shaliachId = req.params.shaliachId;
  if (req.user.role === 'shaliach' && String(req.user.id) !== String(shaliachId)) {
    return res.status(403).json({ error: 'ניתן לצפות רק בלוח הזמנים שלך' });
  }
  const windows = date
    ? db
        .prepare('SELECT * FROM availability_slots WHERE shaliach_id = ? AND date = ? ORDER BY start_time')
        .all(shaliachId, date)
    : db
        .prepare('SELECT * FROM availability_slots WHERE shaliach_id = ? ORDER BY date, start_time')
        .all(shaliachId);
  res.json(windows);
});

router.post('/', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const { date, startTime, endTime, shaliachId } = req.body;
  if (!date || !startTime || !endTime) {
    return res.status(400).json({ error: 'יש למלא תאריך, שעת התחלה ושעת סיום' });
  }
  const targetShaliachId = req.user.role === 'super' && shaliachId ? shaliachId : req.user.id;

  const result = db
    .prepare(
      `INSERT INTO availability_slots (shaliach_id, date, start_time, end_time) VALUES (?, ?, ?, ?)`
    )
    .run(targetShaliachId, date, startTime, endTime);

  res.status(201).json(db.prepare('SELECT * FROM availability_slots WHERE id = ?').get(result.lastInsertRowid));
});

router.delete('/:id', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const slot = db.prepare('SELECT * FROM availability_slots WHERE id = ?').get(req.params.id);
  if (!slot) return res.status(404).json({ error: 'החלון לא נמצא' });
  if (req.user.role === 'shaliach' && slot.shaliach_id !== req.user.id) {
    return res.status(403).json({ error: 'ניתן למחוק רק חלונות זמן שלך' });
  }
  db.prepare('DELETE FROM availability_slots WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
