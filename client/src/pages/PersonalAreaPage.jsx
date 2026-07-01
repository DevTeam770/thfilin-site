import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { statsApi } from '../api/stats';
import { requestsApi } from '../api/requests';
import { usersApi } from '../api/users';
import MotivationalBanner from '../components/MotivationalBanner';
import MonthCalendar from '../components/MonthCalendar';

const USER_QUOTES = [
  'נתת יד להבאת הגאולה, אשריך',
  'אשרייך צדיק',
  'טיפ מאיתנו: אל תשכח להניח גם מחר',
];

const SHALIACH_QUOTES = [
  'השליח המהיר בתבל',
  'פספוס של וולט',
  'תן ביס, שמו עלייך עין',
  'חסיד של המלך, אוהבים אותך',
];

export default function PersonalAreaPage() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === 'shaliach' || user.role === 'super' ? <ShaliachArea /> : <RegularUserArea />;
}

function RegularUserArea() {
  const [history, setHistory] = useState({ totalCount: 0, dates: [] });

  useEffect(() => {
    statsApi.myHistory().then(setHistory).catch(() => {});
  }, []);

  return (
    <div className="page container" style={{ maxWidth: 640 }}>
      <h1 className="page-title">האזור האישי שלי</h1>
      <MotivationalBanner quotes={USER_QUOTES} />

      <div className="card">
        <div className="stat-number">{history.totalCount}</div>
        <div style={{ color: 'var(--color-text-muted)' }}>פעמים שהנחתי תפילין</div>
        <MonthCalendar markedDates={history.dates} />
      </div>
    </div>
  );
}

function ShaliachArea() {
  const { user, setUser } = useAuth();
  const [myStats, setMyStats] = useState({ totalRequestsCompleted: 0, totalHelped: 0 });
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  async function refresh() {
    try {
      const [stats, pendingList, approvedList] = await Promise.all([
        statsApi.me(),
        requestsApi.list('?status=pending'),
        requestsApi.list('?status=approved'),
      ]);
      setMyStats(stats);
      setPending(pendingList);
      setApproved(approvedList.filter((r) => r.assignedShaliachId === user.id));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function approve(id) {
    try {
      await requestsApi.approve(id);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function complete(id) {
    try {
      await requestsApi.complete(id);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const updated = await usersApi.uploadPhoto(file);
      setUser(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="page container" style={{ maxWidth: 720 }}>
      <h1 className="page-title">האזור האישי שלי</h1>
      <MotivationalBanner quotes={SHALIACH_QUOTES} />
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2">
        <div className="card" style={{ textAlign: 'center' }}>
          {user.photoUrl && (
            <img
              src={user.photoUrl}
              alt={user.fullName}
              style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', marginBottom: 12 }}
            />
          )}
          <div>
            <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
              {uploading ? 'מעלה...' : 'העלאת תמונה'}
              <input type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
        <div className="card">
          <div className="stat-number">{myStats.totalHelped}</div>
          <div style={{ color: 'var(--color-text-muted)' }}>
            אנשים שעזרתי להם ({myStats.totalRequestsCompleted} קריאות)
          </div>
        </div>
      </div>

      <h2 style={{ marginTop: 28 }}>קריאות ממתינות לאישור</h2>
      {pending.length === 0 && <div className="empty-state">אין כרגע קריאות ממתינות.</div>}
      <div className="grid grid-2">
        {pending.map((r) => (
          <RequestCard key={r.id} request={r} action={<button className="btn btn-primary" onClick={() => approve(r.id)}>אשר קריאה</button>} />
        ))}
      </div>

      <h2 style={{ marginTop: 28 }}>קריאות שאושרו על ידי (בדרך)</h2>
      {approved.length === 0 && <div className="empty-state">אין קריאות פתוחות כרגע.</div>}
      <div className="grid grid-2">
        {approved.map((r) => (
          <RequestCard key={r.id} request={r} action={<button className="btn btn-secondary" onClick={() => complete(r.id)}>סמן כבוצע</button>} />
        ))}
      </div>
    </div>
  );
}

function RequestCard({ request, action }) {
  return (
    <div className="card">
      <div style={{ fontWeight: 700 }}>{request.fullName}</div>
      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
        {request.location} {request.zone ? `· ${request.zone}` : ''}
      </div>
      <div style={{ margin: '6px 0' }}>
        📞 {request.phone} · 🕒 {request.slotStart} · {request.requestedDate}
      </div>
      {request.participants.length > 0 && (
        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          + {request.participants.map((p) => p.fullName).join(', ')}
        </div>
      )}
      {request.isSpecialRequest && <span className="badge badge-pending">בקשה מיוחדת</span>}
      <div style={{ marginTop: 12 }}>{action}</div>
    </div>
  );
}
