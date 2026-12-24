import { Navigate, Route, Routes } from 'react-router';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import TicketList from './pages/TicketList.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import NewTicket from './pages/NewTicket.jsx';
import Sites from './pages/Sites.jsx';
import Users from './pages/Users.jsx';

export default function App() {
  const { user, loading, isStaff } = useAuth();
  if (loading) return <p className="p-4">Loading…</p>;
  if (!user) return <Login />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/tickets" element={<TicketList />} />
        <Route path="/tickets/:id" element={<TicketDetail />} />
        {isStaff && <Route path="/tickets/new" element={<NewTicket />} />}
        {isStaff && <Route path="/sites" element={<Sites />} />}
        {user.role === 'admin' && <Route path="/users" element={<Users />} />}
        <Route path="*" element={<Navigate to="/tickets" replace />} />
      </Route>
    </Routes>
  );
}