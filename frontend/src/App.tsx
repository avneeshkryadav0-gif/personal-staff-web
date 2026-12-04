import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Permissions from './pages/Permissions';
import Memory from './pages/Memory';
import Settings from './pages/Settings';
import Activity from './pages/Activity';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import { isSupabaseConfigured, supabase } from './lib/supabase';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="flex-1 flex h-screen overflow-hidden"
      >
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/activity" element={<Activity />} />
          <Route path="/permissions" element={<Permissions />} />
          <Route path="/memory" element={<Memory />} />
          <Route path="/settings" element={<Settings />} />
          <Route
            path="/inbox"
            element={
              <Dashboard
                categoryFilter="Email"
                pageTitle="Inbox Monitor"
                pageSubtitle="Triaged email threads and draft responses awaiting sign-off"
              />
            }
          />
          <Route
            path="/finances"
            element={
              <Dashboard
                categoryFilter="Finance"
                pageTitle="Finances"
                pageSubtitle="Bill negotiations, recurring charges, and co-pay approvals"
              />
            }
          />
          <Route
            path="/travel"
            element={
              <Dashboard
                categoryFilter="Travel"
                pageTitle="Travel"
                pageSubtitle="Flight disruption claims, vouchers, and itinerary updates"
              />
            }
          />
          <Route
            path="/calendar"
            element={
              <Dashboard
                categoryFilter="Calendar"
                pageTitle="Calendar"
                pageSubtitle="Preference-aware scheduling and appointment confirmations"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('chief_auth') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setIsAuthenticated(true);
        try {
          localStorage.setItem('chief_auth', 'true');
        } catch {
          // Ignore storage errors
        }
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const authed = Boolean(session);
      setIsAuthenticated(authed);
      try {
        if (authed) {
          localStorage.setItem('chief_auth', 'true');
        } else {
          localStorage.removeItem('chief_auth');
        }
      } catch {
        // Ignore storage errors
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogin = (_email?: string) => {
    try {
      localStorage.setItem('chief_auth', 'true');
    } catch {
      // Ignore storage errors
    }
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('chief_auth');
    } catch {
      // Ignore storage errors
    }
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <div className="flex h-screen bg-[#F8F9FA] text-[#171717]">
                <Sidebar onLogout={handleLogout} />
                <AnimatedRoutes />
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}