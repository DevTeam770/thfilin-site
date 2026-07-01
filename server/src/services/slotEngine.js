const db = require('../db/connection');

const SLOT_MINUTES = 4;

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function relevantShluchim(zone) {
  if (zone) {
    const matched = db
      .prepare("SELECT id FROM users WHERE role = 'shaliach' AND zone = ?")
      .all(zone);
    if (matched.length > 0) return matched.map((r) => r.id);
  }
  return db.prepare("SELECT id FROM users WHERE role = 'shaliach'").all().map((r) => r.id);
}

// Returns [{ start, end }] 4-minute slots available on `date`, considering
// how many shluchim (relevant to `zone`) are free at each slot vs. already booked.
function getOpenSlots(date, zone) {
  const shaliachIds = relevantShluchim(zone);
  if (shaliachIds.length === 0) return [];

  const placeholders = shaliachIds.map(() => '?').join(',');
  const windows = db
    .prepare(
      `SELECT shaliach_id, start_time, end_time FROM availability_slots
       WHERE date = ? AND shaliach_id IN (${placeholders})`
    )
    .all(date, ...shaliachIds);

  // capacity[slotStartMinutes] = set of shaliach ids free at that slot
  const capacity = new Map();
  for (const w of windows) {
    const start = timeToMinutes(w.start_time);
    const end = timeToMinutes(w.end_time);
    for (let t = start; t + SLOT_MINUTES <= end; t += SLOT_MINUTES) {
      if (!capacity.has(t)) capacity.set(t, new Set());
      capacity.get(t).add(w.shaliach_id);
    }
  }

  if (capacity.size === 0) return [];

  const booked = db
    .prepare(
      `SELECT slot_start, COUNT(*) as cnt FROM (
         SELECT slot_start FROM requests
         WHERE requested_date = ? AND zone IS ? AND status != 'cancelled'
         UNION ALL
         SELECT rp.slot_start FROM request_participants rp
         JOIN requests r ON r.id = rp.request_id
         WHERE r.requested_date = ? AND r.zone IS ? AND r.status != 'cancelled'
       ) GROUP BY slot_start`
    )
    .all(date, zone || null, date, zone || null);

  const bookedCount = new Map(booked.map((b) => [b.slot_start, b.cnt]));

  const openSlots = [];
  const sortedTimes = [...capacity.keys()].sort((a, b) => a - b);
  for (const t of sortedTimes) {
    const startStr = minutesToTime(t);
    const freeCapacity = capacity.get(t).size - (bookedCount.get(startStr) || 0);
    if (freeCapacity > 0) {
      openSlots.push({ start: startStr, end: minutesToTime(t + SLOT_MINUTES) });
    }
  }
  return openSlots;
}

// Given the primary slot's end time and a list of additional participant names,
// assigns each the next sequential 4-minute slot after the previous one.
function computeParticipantSlots(primarySlotEnd, participantNames) {
  let cursor = timeToMinutes(primarySlotEnd);
  return participantNames.map((fullName, index) => {
    const start = cursor;
    const end = start + SLOT_MINUTES;
    cursor = end;
    return {
      fullName,
      slotStart: minutesToTime(start),
      slotEnd: minutesToTime(end),
      sortOrder: index + 1,
    };
  });
}

module.exports = {
  SLOT_MINUTES,
  timeToMinutes,
  minutesToTime,
  relevantShluchim,
  getOpenSlots,
  computeParticipantSlots,
};
