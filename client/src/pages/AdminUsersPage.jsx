import { useEffect, useState } from 'react';
import { usersApi } from '../api/users';
import { roomsApi } from '../api/rooms';

export default function AdminUsersPage() {
  return (
    <div className="page container">
      <h1 className="page-title">ניהול משתמשים</h1>
      <UsersSection />
      <RoomsSection />
    </div>
  );
}

function UsersSection() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    location: '',
    phone: '',
    role: 'user',
    zone: '',
  });
  const [error, setError] = useState('');

  function refresh() {
    usersApi.list().then(setUsers).catch((err) => setError(err.message));
  }

  useEffect(refresh, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await usersApi.create(form);
      setForm({ username: '', password: '', fullName: '', location: '', phone: '', role: 'user', zone: '' });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    await usersApi.remove(id);
    refresh();
  }

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <h2>יצירת משתמש חדש</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="field">
            <label>שם מלא</label>
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          </div>
          <div className="field">
            <label>שם משתמש</label>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
          </div>
          <div className="field">
            <label>סיסמה</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div className="field">
            <label>תפקיד</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="user">משתמש רגיל</option>
              <option value="shaliach">שליח</option>
            </select>
          </div>
          <div className="field">
            <label>מיקום</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="field">
            <label>טלפון</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          {form.role === 'shaliach' && (
            <div className="field">
              <label>אזור אחריות</label>
              <input value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} />
            </div>
          )}
        </div>
        <button className="btn btn-primary" type="submit">יצירת משתמש</button>
      </form>

      <h2 style={{ marginTop: 28 }}>משתמשים קיימים</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'right' }}>
            <th>שם</th>
            <th>שם משתמש</th>
            <th>תפקיד</th>
            <th>אזור</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={{ borderTop: '1px solid var(--color-border)' }}>
              <td>{u.fullName}</td>
              <td>{u.username}</td>
              <td>{u.role}</td>
              <td>{u.zone || '-'}</td>
              <td>
                {u.role !== 'super' && (
                  <button className="btn btn-outline" onClick={() => remove(u.id)}>מחק</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RoomsSection() {
  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  function refresh() {
    roomsApi.list().then(setRooms).catch((err) => setError(err.message));
  }

  useEffect(refresh, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await roomsApi.create({ name });
      setName('');
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    await roomsApi.remove(id);
    refresh();
  }

  return (
    <div className="card">
      <h2>ניהול חדרים</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="שם חדר" required style={{ flex: 1 }} />
        <button className="btn btn-primary" type="submit">הוסף חדר</button>
      </form>
      <ul style={{ marginTop: 16 }}>
        {rooms.map((r) => (
          <li key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            {r.name}
            <button className="btn btn-outline" onClick={() => remove(r.id)}>מחק</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
