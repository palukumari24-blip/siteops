import { NavLink, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout, isStaff } = useAuth();

  return (
    <>
      <nav className="flex flex-wrap items-center gap-4 border-b bg-white p-4">
        <strong>SiteOps</strong>
        <NavLink to="/tickets">Tickets</NavLink>
        {isStaff && <NavLink to="/sites">Sites</NavLink>}
        {user.role === 'admin' && <NavLink to="/users">Users</NavLink>}
        <span className="ml-auto text-sm">{user.name} ({user.role})</span>
        <button onClick={logout} className="text-blue-700">Log out</button>
      </nav>
      <main className="mx-auto max-w-3xl space-y-4 p-4">
        <Outlet />
      </main>
    </>
  );
}