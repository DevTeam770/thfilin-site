import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NewRequestPage from './pages/NewRequestPage';
import PersonalAreaPage from './pages/PersonalAreaPage';
import StatsPage from './pages/StatsPage';
import AvailabilityPage from './pages/AvailabilityPage';
import PrizesPage from './pages/PrizesPage';
import UpdatesPage from './pages/UpdatesPage';
import AdminUsersPage from './pages/AdminUsersPage';

function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/request/new"
          element={
            <ProtectedRoute>
              <NewRequestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/me"
          element={
            <ProtectedRoute>
              <PersonalAreaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stats"
          element={
            <ProtectedRoute roles={['shaliach', 'super']}>
              <StatsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/availability"
          element={
            <ProtectedRoute roles={['shaliach', 'super']}>
              <AvailabilityPage />
            </ProtectedRoute>
          }
        />
        <Route path="/prizes" element={<PrizesPage />} />
        <Route path="/updates" element={<UpdatesPage />} />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['super']}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
