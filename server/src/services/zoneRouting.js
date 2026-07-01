const db = require('../db/connection');

// Picks which shluchim should be notified about a request in `zone`.
// Falls back to broadcasting to all shluchim if none are assigned to that zone.
function shluchimForZone(zone) {
  if (zone) {
    const matched = db
      .prepare("SELECT * FROM users WHERE role = 'shaliach' AND zone = ?")
      .all(zone);
    if (matched.length > 0) return matched;
  }
  return db.prepare("SELECT * FROM users WHERE role = 'shaliach'").all();
}

module.exports = { shluchimForZone };
