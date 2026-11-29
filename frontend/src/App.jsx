import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout    from './components/Layout';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books     from './pages/Books';
import Members   from './pages/Members';
import Categories from './pages/Categories';
import Issues    from './pages/Issues';
import Overdue   from './pages/Overdue';

// Redirect unknown URLs to /login when unauthenticated, or / when logged in.
// Previously this always redirected to "/" which triggered a second redirect
// to /login for unauthenticated users — two hops instead of one.
function CatchAll() {
  const { user } = useAuth();
  return <Navigate to={user ? '/' : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a2e',
              color: '#e2e8f0',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
            },
            success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index            element={<Dashboard />} />
            <Route path="books"     element={<Books />} />
            <Route path="members"   element={<Members />} />
            <Route path="categories" element={<Categories />} />
            <Route path="issues"    element={<Issues />} />
            <Route path="overdue"   element={<Overdue />} />
          </Route>
          <Route path="*" element={<CatchAll />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
