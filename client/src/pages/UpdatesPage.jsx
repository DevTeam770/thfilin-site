import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updatesApi } from '../api/updates';

export default function UpdatesPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', body: '' });
  const [error, setError] = useState('');

  function refresh() {
    updatesApi.list().then(setPosts).catch((err) => setError(err.message));
  }

  useEffect(refresh, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await updatesApi.create(form);
      setForm({ title: '', body: '' });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    await updatesApi.remove(id);
    refresh();
  }

  return (
    <div className="page container">
      <h1 className="page-title">מתעדכן</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {user?.role === 'super' && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3>פרסום עדכון חדש</h3>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>כותרת</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="field">
              <label>תוכן</label>
              <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} required />
            </div>
            <button className="btn btn-primary" type="submit">פרסם</button>
          </form>
        </div>
      )}

      {posts.length === 0 && <div className="empty-state">אין כרגע עדכונים.</div>}
      <div className="grid grid-2">
        {posts.map((p) => (
          <div key={p.id} className="card">
            <h3>{p.title}</h3>
            <p>{p.body}</p>
            {user?.role === 'super' && (
              <button className="btn btn-outline" onClick={() => remove(p.id)}>מחק</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
