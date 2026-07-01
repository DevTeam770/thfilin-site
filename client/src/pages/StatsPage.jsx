import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { statsApi } from '../api/stats';
import { usersApi } from '../api/users';
import MotivationalBanner from '../components/MotivationalBanner';

const QUOTES = ['כל הנחה מקרבת את הגאולה', 'יעס על העולם!', 'אשריכם, שליחי המלך'];

export default function StatsPage() {
  const [range, setRange] = useState('day');
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    usersApi.list('shaliach').then(setUsers).catch(() => {});
  }, []);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    statsApi
      .summary(range, today)
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, [range]);

  const chartData = summary
    ? summary.byShaliach.map((s) => ({
        name: users.find((u) => u.id === s.id)?.fullName || `שליח #${s.id}`,
        count: s.count,
      }))
    : [];

  return (
    <div className="page container">
      <h1 className="page-title">נתונים</h1>
      <MotivationalBanner quotes={QUOTES} />
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {['day', 'week', 'month'].map((r) => (
          <button
            key={r}
            className={`btn ${range === r ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setRange(r)}
          >
            {r === 'day' ? 'יומי' : r === 'week' ? 'שבועי' : 'חודשי'}
          </button>
        ))}
      </div>

      {summary && (
        <>
          <div className="grid grid-2">
            <div className="card">
              <div className="stat-number">{summary.totalHelped}</div>
              <div style={{ color: 'var(--color-text-muted)' }}>אנשים שהניחו תפילין</div>
            </div>
            <div className="card">
              {summary.leadingShaliach ? (
                <>
                  <div className="stat-number">{summary.leadingShaliach.count}</div>
                  <div style={{ color: 'var(--color-text-muted)' }}>
                    השליח המוביל: {summary.leadingShaliach.fullName}
                  </div>
                </>
              ) : (
                <div className="empty-state">אין עדיין נתונים לתקופה זו</div>
              )}
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="card" style={{ marginTop: 20, height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#d4a94c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
