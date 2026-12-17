import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AuthProvider from './context/AuthProvider';
import DataProvider from './context/DataProvider';
import { useAuth } from './context/auth';
import Layout from './components/Layout';
import Login from './pages/Login';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const BudgetManager = lazy(() => import('./pages/BudgetManager'));
const TaskTracker = lazy(() => import('./pages/TaskTracker'));
const GuestList = lazy(() => import('./pages/GuestList'));
const Seserahan = lazy(() => import('./pages/Seserahan'));
const Mahar = lazy(() => import('./pages/Mahar'));
const ContactInfo = lazy(() => import('./pages/ContactInfo'));
const Nabung = lazy(() => import('./pages/Nabung'));

const Loading = () => <p className="p-8 text-center text-gray-500">Memuat…</p>;

function PrivateArea() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <DataProvider key={user.id}>
      <Layout>
        <Suspense fallback={<Loading />}><Outlet /></Suspense>
      </Layout>
    </DataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateArea />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/budget" element={<BudgetManager />} />
            <Route path="/tasks" element={<TaskTracker />} />
            <Route path="/guests" element={<GuestList />} />
            <Route path="/seserahan" element={<Seserahan />} />
            <Route path="/mahar" element={<Mahar />} />
            <Route path="/contacts" element={<ContactInfo />} />
            <Route path="/nabung" element={<Nabung />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
