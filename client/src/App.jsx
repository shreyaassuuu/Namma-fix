import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './AuthContext';
import { Background, Navbar, Toaster } from './components';
import { homeFor } from './constants';
import Landing from './pages/Landing';
import { Login, Register } from './pages/Auth';
import Feed from './pages/Feed';
import Report from './pages/Report';
import IssueDetail from './pages/IssueDetail';
import Dashboard from './pages/Dashboard';
import Official from './pages/Official';
import Admin from './pages/Admin';
import Users from './pages/Users';

function Protected({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <Background />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/issue/:id" element={<IssueDetail />} />
          <Route path="/dashboard" element={<Protected roles={['citizen', 'admin']}><Dashboard /></Protected>} />
          <Route path="/report" element={<Protected roles={['citizen', 'admin']}><Report /></Protected>} />
          <Route path="/official" element={<Protected roles={['official', 'admin']}><Official /></Protected>} />
          <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
          <Route path="/users" element={<Protected roles={['admin']}><Users /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <div className="footer">NammaFix · Built for Namma Bengaluru · MERN Stack CIA3 Project</div>
      <Toaster />
    </>
  );
}