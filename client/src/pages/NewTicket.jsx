import { useNavigate } from 'react-router';
import { api } from '../api/index.js';
import { ErrorText, State, formValues, useAction, useFetch } from '../components/shared.jsx';

export default function NewTicket() {
  const navigate = useNavigate();
  const sites = useFetch('sites', api.sites);
  const { run, error, busy } = useAction();

  if (!sites.data?.sites.length) {
    return <State {...sites} empty={sites.data?.sites.length === 0} />;
  }

  const submit = (e) => {
    e.preventDefault();
    const values = formValues(e.currentTarget);
    run(async () => {
      const { ticket } = await api.createTicket(values);
      navigate(`/tickets/${ticket.id}`);
    });
  };

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h1 className="text-xl font-bold">New ticket</h1>
      <select className="input" name="siteId" aria-label="Site">
        {sites.data.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <input className="input" name="title" placeholder="Title" minLength={3} required />
      <textarea className="input" name="description" placeholder="Description" required />
      <select className="input" name="priority" aria-label="Priority" defaultValue="medium">
        {['critical', 'high', 'medium', 'low'].map((p) => <option key={p}>{p}</option>)}
      </select>
      <ErrorText>{error}</ErrorText>
      <button className="btn" disabled={busy}>Create</button>
    </form>
  );
}