import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roomsApi } from '../api/rooms';
import { availabilityApi } from '../api/availability';
import { requestsApi } from '../api/requests';

const SLOT_MINUTES = 4;

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export default function NewRequestPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    location: user?.location || '',
    phone: user?.phone || '',
    zone: user?.zone || '',
    roomId: '',
    requestedDate: todayStr(),
    slotStart: '',
  });
  const [participants, setParticipants] = useState([]);
  const [participantInput, setParticipantInput] = useState('');
  const [isSpecialRequest, setIsSpecialRequest] = useState(false);
  const [specialTime, setSpecialTime] = useState('');

  const [rooms, setRooms] = useState([]);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    roomsApi.list().then(setRooms).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.requestedDate) return;
    availabilityApi
      .openSlots(form.requestedDate, form.zone)
      .then((data) => {
        setSlots(data);
        setForm((f) => (data.some((s) => s.start === f.slotStart) ? f : { ...f, slotStart: '' }));
      })
      .catch(() => setSlots([]));
  }, [form.requestedDate, form.zone]);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  function addParticipant() {
    if (!participantInput.trim()) return;
    setParticipants([...participants, participantInput.trim()]);
    setParticipantInput('');
  }

  function removeParticipant(index) {
    setParticipants(participants.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const slotStart = isSpecialRequest ? specialTime : form.slotStart;
    if (!slotStart) {
      setError('יש לבחור שעה');
      return;
    }
    const [h, m] = slotStart.split(':').map(Number);
    const endMinutes = h * 60 + m + SLOT_MINUTES;
    const slotEnd = `${String(Math.floor(endMinutes / 60) % 24).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

    setLoading(true);
    try {
      await requestsApi.create({
        fullName: form.fullName,
        location: form.location,
        phone: form.phone,
        zone: form.zone,
        roomId: form.roomId || null,
        requestedDate: form.requestedDate,
        slotStart,
        slotEnd,
        isSpecialRequest,
        participants,
      });
      setSuccess(true);
      setParticipants([]);
      setTimeout(() => navigate('/me'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page container" style={{ maxWidth: 560 }}>
      <h1 className="page-title">פתיחת קריאה להנחת תפילין</h1>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">הקריאה נשלחה בהצלחה! שליח יאשר בקרוב.</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>שם מלא</label>
            <input value={form.fullName} onChange={update('fullName')} required />
          </div>
          <div className="field">
            <label>מיקום</label>
            <input value={form.location} onChange={update('location')} />
          </div>
          <div className="field">
            <label>טלפון זמין</label>
            <input value={form.phone} onChange={update('phone')} required placeholder="050-1234567" />
          </div>
          <div className="field">
            <label>אזור</label>
            <input value={form.zone} onChange={update('zone')} placeholder="לדוגמה: צפון" />
          </div>
          <div className="field">
            <label>חדר</label>
            <select value={form.roomId} onChange={update('roomId')}>
              <option value="">בחר חדר (לא חובה)</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>תאריך</label>
            <input type="date" value={form.requestedDate} onChange={update('requestedDate')} required />
          </div>

          {!isSpecialRequest && (
            <div className="field">
              <label>שעה פנויה</label>
              <select value={form.slotStart} onChange={update('slotStart')} required={!isSpecialRequest}>
                <option value="">בחר שעה</option>
                {slots.map((s) => (
                  <option key={s.start} value={s.start}>
                    {s.start}
                  </option>
                ))}
              </select>
              {slots.length === 0 && (
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  אין שעות פנויות בתאריך/אזור זה כרגע.
                </span>
              )}
            </div>
          )}

          <div className="field">
            <label style={{ flexDirection: 'row', display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                style={{ width: 'auto' }}
                checked={isSpecialRequest}
                onChange={(e) => setIsSpecialRequest(e.target.checked)}
              />
              בקשה מיוחדת לשעה אחרת (טעונה אישור שליח)
            </label>
            {isSpecialRequest && (
              <input type="time" value={specialTime} onChange={(e) => setSpecialTime(e.target.value)} required />
            )}
          </div>

          <div className="field">
            <label>הוספת אנשים נוספים</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={participantInput}
                onChange={(e) => setParticipantInput(e.target.value)}
                placeholder="שם מלא"
              />
              <button type="button" className="btn btn-outline" onClick={addParticipant}>
                הוסף
              </button>
            </div>
            {participants.length > 0 && (
              <ul style={{ marginTop: 8 }}>
                {participants.map((p, i) => (
                  <li key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                    {p}
                    <button type="button" className="btn btn-outline" style={{ padding: '2px 10px' }} onClick={() => removeParticipant(i)}>
                      הסר
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'שולח...' : 'שלח בקשת קריאה'}
          </button>
        </form>
      </div>
    </div>
  );
}
