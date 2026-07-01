const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function rangeStartDate(range, date) {
  const d = new Date(date);
  if (range === 'day') return date;
  if (range === 'week') {
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    return d.toISOString().slice(0, 10);
  }
  if (range === 'month') {
    return `${date.slice(0, 7)}-01`;
  }
  return date;
}

function totalHelpedForRequest(request) {
  const participantCount = db
    .prepare('SELECT COUNT(*) as cnt FROM request_participants WHERE request_id = ?')
    .get(request.id).cnt;
  return 1 + participantCount;
}

router.get('/summary', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const range = req.query.range || 'day';
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const start = rangeStartDate(range, date);
  const end = range === 'month' ? date.slice(0, 7) + '-31' : date;

  const doneRequests = db
    .prepare(
      `SELECT * FROM requests WHERE status = 'done' AND requested_date >= ? AND requested_date <= ?`
    )
    .all(start, end);

  const totalHelped = doneRequests.reduce((sum, r) => sum + totalHelpedForRequest(r), 0);

  const byShaliach = new Map();
  for (const r of doneRequests) {
    if (!r.assigned_shaliach_id) continue;
    const count = totalHelpedForRequest(r);
    byShaliach.set(r.assigned_shaliach_id, (byShaliach.get(r.assigned_shaliach_id) || 0) + count);
  }

  let leadingShaliach = null;
  let leadingCount = 0;
  for (const [shaliachId, count] of byShaliach.entries()) {
    if (count > leadingCount) {
      leadingCount = count;
      leadingShaliach = shaliachId;
    }
  }

  let leadingShaliachName = null;
  if (leadingShaliach) {
    const user = db.prepare('SELECT full_name FROM users WHERE id = ?').get(leadingShaliach);
    leadingShaliachName = user ? user.full_name : null;
  }

  res.json({
    range,
    date,
    totalRequests: doneRequests.length,
    totalHelped,
    leadingShaliach: leadingShaliach ? { id: leadingShaliach, fullName: leadingShaliachName, count: leadingCount } : null,
    byShaliach: [...byShaliach.entries()].map(([id, count]) => ({ id, count })),
  });
});

router.get('/me', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const doneRequests = db
    .prepare(`SELECT * FROM requests WHERE status = 'done' AND assigned_shaliach_id = ?`)
    .all(req.user.id);
  const totalHelped = doneRequests.reduce((sum, r) => sum + totalHelpedForRequest(r), 0);
  res.json({ totalRequestsCompleted: doneRequests.length, totalHelped });
});

router.get('/me/history', requireAuth, (req, res) => {
  const requests = db
    .prepare(`SELECT * FROM requests WHERE requester_user_id = ? AND status = 'done' ORDER BY requested_date DESC`)
    .all(req.user.id);
  res.json({
    totalCount: requests.length,
    dates: requests.map((r) => r.requested_date),
  });
});

module.exports = router;
