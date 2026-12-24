import { Link, useSearchParams } from 'react-router';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { State, label, useFetch } from '../components/shared.jsx';

const STATUSES = ['open', 'assigned', 'in_progress', 'resolved', 'closed'];
const PRIORITIES = ['critical', 'high', 'medium', 'low'];

export default function TicketList() {
  const { isStaff } = useAuth();
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const page = Number(params.get('page') || 1);

  const tickets = useFetch(query, () => api.tickets(query));
  const sites = useFetch('sites', api.sites);
  const engineers = useFetch('engineers', () =>
    isStaff ? api.engineers() : Promise.resolve({ engineers: [] }));

  const setFilter = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next);
  };

  const select = (name, title, options) => (
    <select className="input" aria-label={title} value={params.get(name) || ''}
      onChange={(e) => setFilter(name, e.target.value)}>
      <option value="">{title}: all</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  const total = tickets.data?.total ?? 0;
  const limit = tickets.data?.limit ?? 10;

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Tickets</h1>
        {isStaff && <Link className="btn" to="/tickets/new">New ticket</Link>}
      </div>

      <form className="flex gap-2" onSubmit={(e) => {
        e.preventDefault();
        setFilter('search', e.currentTarget.search.value.trim());
      }}>
        <input className="input" name="search" placeholder="Search"
          defaultValue={params.get('search') || ''} />
        <button className="btn">Search</button>
      </form>

      <div className="grid gap-2 sm:grid-cols-2">
        {select('status', 'Status', STATUSES.map((s) => [s, label(s)]))}
        {select('priority', 'Priority', PRIORITIES.map((p) => [p, p]))}
        {select('site', 'Site', (sites.data?.sites ?? []).map((s) => [s.id, s.name]))}
        {isStaff && select('engineer', 'Engineer',
          (engineers.data?.engineers ?? []).map((u) => [u.id, u.name]))}
      </div>

      <State {...tickets} empty={tickets.data?.tickets.length === 0} />
      {tickets.data?.tickets.map((t) => (
        <Link key={t.id} to={`/tickets/${t.id}`} className="card block">
          <p className="font-semibold">#{t.id} {t.title}</p>
          <p className="text-sm">{t.site_name} · {t.priority} · {label(t.status)}</p>
          {t.is_overdue && <span className="text-sm font-semibold text-red-700">Overdue</span>}
        </Link>
      ))}

      <div className="flex items-center justify-between">
        <button className="btn" disabled={page <= 1}
          onClick={() => setFilter('page', String(page - 1))}>Previous</button>
        <span>Page {page} of {Math.max(1, Math.ceil(total / limit))}</span>
        <button className="btn" disabled={page * limit >= total}
          onClick={() => setFilter('page', String(page + 1))}>Next</button>
      </div>
    </>
  );
}