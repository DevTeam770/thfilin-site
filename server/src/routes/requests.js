const express = require('express');
const db = require('../db/connection');
const { requireAuth, requireRole } = require('../middleware/auth');
const { computeParticipantSlots, getOpenSlots } = require('../services/slotEngine');
const { shluchimForZone } = require('../services/zoneRouting');
const { sendToUser, sendToUsers } = require('../services/pushService');

const router = express.Router();

function serializeRequest(request) {
  const participants = db
    .prepare('SELECT * FROM request_participants WHERE request_id = ? ORDER BY sort_order')
    .all(request.id);
  return {
    id: request.id,
    requesterUserId: request.requester_user_id,
    fullName: request.full_name,
    location: request.location,
    phone: request.phone,
    zone: request.zone,
    roomId: request.room_id,
    requestedDate: request.requested_date,
    slotStart: request.slot_start,
    slotEnd: request.slot_end,
    isSpecialRequest: !!request.is_special_request,
    status: request.status,
    assignedShaliachId: request.assigned_shaliach_id,
    approvedAt: request.approved_at,
    completedAt: request.completed_at,
    createdAt: request.created_at,
    participants: participants.map((p) => ({
      id: p.id,
      fullName: p.full_name,
      slotStart: p.slot_start,
      slotEnd: p.slot_end,
      sortOrder: p.sort_order,
      done: !!p.done,
    })),
  };
}

router.post('/', requireAuth, async (req, res) => {
  const {
    fullName,
    location,
    phone,
    zone,
    roomId,
    requestedDate,
    slotStart,
    slotEnd,
    isSpecialRequest,
    participants,
  } = req.body;

  if (!fullName || !phone || !requestedDate || !slotStart || !slotEnd) {
    return res.status(400).json({ error: 'יש למלא שם, טלפון זמין, תאריך ושעת התחלה/סיום' });
  }

  if (!isSpecialRequest) {
    const openSlots = getOpenSlots(requestedDate, zone || null);
    const isOpen = openSlots.some((s) => s.start === slotStart);
    if (!isOpen) {
      return res.status(409).json({ error: 'השעה שנבחרה אינה פנויה יותר, נא לבחור שעה אחרת' });
    }
  }

  const participantNames = Array.isArray(participants) ? participants.filter(Boolean) : [];
  const participantSlots = computeParticipantSlots(slotEnd, participantNames);

  const insertRequest = db.prepare(
    `INSERT INTO requests
       (requester_user_id, full_name, location, phone, zone, room_id, requested_date, slot_start, slot_end, is_special_request)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertParticipant = db.prepare(
    `INSERT INTO request_participants (request_id, full_name, slot_start, slot_end, sort_order)
     VALUES (?, ?, ?, ?, ?)`
  );

  const requestId = db.transaction(() => {
    const result = insertRequest.run(
      req.user.id,
      fullName,
      location || null,
      phone,
      zone || null,
      roomId || null,
      requestedDate,
      slotStart,
      slotEnd,
      isSpecialRequest ? 1 : 0
    );
    for (const p of participantSlots) {
      insertParticipant.run(result.lastInsertRowid, p.fullName, p.slotStart, p.slotEnd, p.sortOrder);
    }
    return result.lastInsertRowid;
  })();

  const created = db.prepare('SELECT * FROM requests WHERE id = ?').get(requestId);

  const targets = shluchimForZone(zone || null);
  await sendToUsers(
    targets.map((s) => s.id),
    {
      title: 'קריאה חדשה להנחת תפילין',
      body: `${fullName} מבקש/ת הנחת תפילין ב-${slotStart}${zone ? ' (' + zone + ')' : ''}`,
    }
  );

  res.status(201).json(serializeRequest(created));
});

router.get('/', requireAuth, (req, res) => {
  const { status, assignedShaliachId, from, to } = req.query;
  let query = 'SELECT * FROM requests WHERE 1=1';
  const params = [];

  if (req.user.role === 'user') {
    query += ' AND requester_user_id = ?';
    params.push(req.user.id);
  }
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }
  if (assignedShaliachId) {
    query += ' AND assigned_shaliach_id = ?';
    params.push(assignedShaliachId);
  }
  if (from) {
    query += ' AND requested_date >= ?';
    params.push(from);
  }
  if (to) {
    query += ' AND requested_date <= ?';
    params.push(to);
  }

  query += ' ORDER BY requested_date DESC, slot_start DESC';
  let requests = db.prepare(query).all(...params);

  if (req.user.role === 'shaliach') {
    requests = requests.filter((r) => {
      if (r.assigned_shaliach_id === req.user.id) return true;
      if (r.status !== 'pending') return false;
      const targets = shluchimForZone(r.zone);
      return targets.some((s) => s.id === req.user.id);
    });
  }

  res.json(requests.map(serializeRequest));
});

router.get('/:id', requireAuth, (req, res) => {
  const request = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'הקריאה לא נמצאה' });
  res.json(serializeRequest(request));
});

router.patch('/:id/approve', requireAuth, requireRole('shaliach', 'super'), async (req, res) => {
  const request = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'הקריאה לא נמצאה' });
  if (request.status !== 'pending') {
    return res.status(409).json({ error: 'הקריאה כבר טופלה על ידי שליח אחר' });
  }

  db.prepare(
    `UPDATE requests SET status = 'approved', assigned_shaliach_id = ?, approved_at = datetime('now') WHERE id = ?`
  ).run(req.user.id, req.params.id);

  await sendToUser(request.requester_user_id, {
    title: 'שליח בדרך אליך',
    body: 'שליח מטעמנו בדרך אליך להנחת תפילין!',
  });

  const updated = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  res.json(serializeRequest(updated));
});

router.patch('/:id/complete', requireAuth, requireRole('shaliach', 'super'), (req, res) => {
  const request = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'הקריאה לא נמצאה' });
  if (request.assigned_shaliach_id !== req.user.id && req.user.role !== 'super') {
    return res.status(403).json({ error: 'ניתן לסמן כבוצע רק קריאה שהוקצתה לך' });
  }

  db.transaction(() => {
    db.prepare(`UPDATE requests SET status = 'done', completed_at = datetime('now') WHERE id = ?`).run(
      req.params.id
    );
    db.prepare('UPDATE request_participants SET done = 1 WHERE request_id = ?').run(req.params.id);
  })();

  const updated = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  res.json(serializeRequest(updated));
});

router.patch('/:id/cancel', requireAuth, (req, res) => {
  const request = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'הקריאה לא נמצאה' });
  const isOwner = request.requester_user_id === req.user.id;
  const isPrivileged = ['shaliach', 'super'].includes(req.user.role);
  if (!isOwner && !isPrivileged) {
    return res.status(403).json({ error: 'ניתן לבטל רק קריאה שפתחת בעצמך' });
  }

  db.prepare(`UPDATE requests SET status = 'cancelled' WHERE id = ?`).run(req.params.id);
  const updated = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  res.json(serializeRequest(updated));
});

module.exports = router;
