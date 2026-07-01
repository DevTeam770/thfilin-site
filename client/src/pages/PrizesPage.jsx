import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { prizesApi } from '../api/prizes';

export default function PrizesPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', imageUrl: '' });
  const [error, setError] = useState('');

  function refresh() {
    prizesApi.list().then(setPosts).catch((err) => setError(err.message));
  }

  useEffect(refresh, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await prizesApi.create(form);
      setForm({ title: '', description: '', imageUrl: '' });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    await prizesApi.remove(id);
    refresh();
  }

  return (
    <div className="page container">
      <h1 className="page-title">פרסים והגרלות</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {user?.role === 'super' && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3>פרסום פריט חדש</h3>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>כותרת</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="field">
              <label>תיאור</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="field">
              <label>קישור לתמונה (לא חובה)</label>
              <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">פרסם</button>
          </form>
        </div>
      )}

      {posts.length === 0 && <div className="empty-state">אין כרגע פרסים או הגרלות פעילות.</div>}
      <div className="grid grid-2">
        {posts.map((p) => (
          <div key={p.id} className="card">
            {p.image_url && <img src={p.image_url} alt={p.title} style={{ width: '100%', borderRadius: 8, marginBottom: 10 }} />}
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            {user?.role === 'super' && (
              <button className="btn btn-outline" onClick={() => remove(p.id)}>מחק</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
