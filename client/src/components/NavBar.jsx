import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isPushSupported, getExistingSubscription, subscribeToPush } from '../push/registerPush';

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifPrompt, setShowNotifPrompt] = useState(false);

  useEffect(() => {
    if (!user || !isPushSupported()) return;
    if (Notification.permission === 'denied') return;
    getExistingSubscription().then((sub) => setShowNotifPrompt(!sub));
  }, [user]);

  async function handleEnableNotifications() {
    try {
      await subscribeToPush();
      setShowNotifPrompt(false);
    } catch {
      // user declined or unsupported; silently keep prompt hidden for this session
      setShowNotifPrompt(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      {showNotifPrompt && (
        <div className="notif-banner">
          <span>הפעל התראות כדי לקבל עדכונים על קריאות חדשות ותזכורות</span>
          <button className="btn btn-primary" onClick={handleEnableNotifications}>
            הפעלת התראות
          </button>
          <button className="btn btn-outline" onClick={() => setShowNotifPrompt(false)}>
            לא כרגע
          </button>
        </div>
      )}
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <img src="/assets/placeholders/logo.svg" alt="תניח לי" width="36" height="36" />
          <span>תניח לי</span>
        </Link>

        <nav className="navbar-links">
          <Link to="/updates">מתעדכן</Link>
          <Link to="/prizes">פרסים והגרלות</Link>
          {user && <Link to="/me">אזור אישי</Link>}
          {user && ['shaliach', 'super'].includes(user.role) && <Link to="/stats">נתונים</Link>}
          {user && ['shaliach', 'super'].includes(user.role) && <Link to="/availability">שעות זמינות</Link>}
          {user && user.role === 'super' && <Link to="/admin/users">ניהול משתמשים</Link>}
        </nav>

        <div className="navbar-actions">
          {user ? (
            <>
              <span className="navbar-username">שלום, {user.fullName}</span>
              <button className="btn btn-outline" onClick={handleLogout}>
                יציאה
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-outline" to="/login">
                כניסה
              </Link>
              <Link className="btn btn-primary" to="/register">
                הרשמה
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
