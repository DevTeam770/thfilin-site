import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    location: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page container" style={{ maxWidth: 460 }}>
      <h1 className="page-title">הרשמה</h1>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>שם מלא</label>
            <input value={form.fullName} onChange={update('fullName')} required />
          </div>
          <div className="field">
            <label>מיקום</label>
            <input value={form.location} onChange={update('location')} placeholder="לדוגמה: בניין ראשי, קומה 2" />
          </div>
          <div className="field">
            <label>טלפון זמין</label>
            <input value={form.phone} onChange={update('phone')} placeholder="050-1234567" />
          </div>
          <div className="field">
            <label>שם משתמש</label>
            <input value={form.username} onChange={update('username')} required />
          </div>
          <div className="field">
            <label>סיסמה</label>
            <input type="password" value={form.password} onChange={update('password')} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'נרשם...' : 'הרשמה'}
          </button>
        </form>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          כבר יש לך חשבון? <Link to="/login">כניסה</Link>
        </p>
      </div>
    </div>
  );
}
