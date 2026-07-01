import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { availabilityApi } from '../api/availability';
import { usersApi } from '../api/users';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function AvailabilityPage() {
  const { user } = useAuth();
  const [shluchim, setShluchim] = useState([]);
  const [shaliachId, setShaliachId] = useState(user.role === 'shaliach' ? user.id : '');
  const [date, setDate] = useState(todayStr());
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('19:00');
  const [windows, setWindows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.role === 'super') {
      usersApi.list('shaliach').then(setShluchim).catch(() => {});
    }
  }, [user.role]);

  async function refresh() {
    if (!shaliachId) return;
    try {
      const data = await availabilityApi.mine(shaliachId, date);
      setWindows(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refresh();
  }, [shaliachId, date]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await availabilityApi.create({ date, startTime, endTime, shaliachId: shaliachId || undefined });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    await availabilityApi.remove(id);
    refresh();
  }

  return (
    <div className="page container" style={{ maxWidth: 560 }}>
      <h1 className="page-title">שעות זמינות</h1>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        {user.role === 'super' && (
          <div className="field">
            <label>שליח</label>
            <select value={shaliachId} onChange={(e) => setShaliachId(e.target.value)}>
              <option value="">בחר שליח</option>
              {shluchim.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>תאריך</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>משעה</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>עד שעה</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={!shaliachId} style={{ width: '100%' }}>
            הוספת חלון זמינות
          </button>
        </form>

        <h3 style={{ marginTop: 24 }}>חלונות זמינות לתאריך {date}</h3>
        {windows.length === 0 && <div className="empty-state">אין חלונות זמינות מוגדרים.</div>}
        {windows.map((w) => (
          <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
            <span>{w.start_time} - {w.end_time}</span>
            <button className="btn btn-outline" onClick={() => remove(w.id)}>מחק</button>
          </div>
        ))}
      </div>
    </div>
  );
}
