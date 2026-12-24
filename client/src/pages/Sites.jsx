import { useState } from 'react';
import { api } from '../api/index.js';
import { ErrorText, State, formValues, useAction, useFetch } from '../components/shared.jsx';

export default function Sites() {
  const sites = useFetch('sites', api.sites);
  const [editing, setEditing] = useState(null);
  const { run, error, busy } = useAction();

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = formValues(form);
    run(async () => {
      if (editing) await api.updateSite(editing.id, values);
      else await api.createSite(values);
      form.reset();
      setEditing(null);
      sites.reload();
    });
  };

  return (
    <>
      <h1 className="text-xl font-bold">Sites</h1>
      <form key={editing?.id ?? 'new'} onSubmit={submit} className="card space-y-2">
        {['code', 'name', 'region'].map((field) => (
          <input key={field} className="input" name={field} placeholder={field}
            defaultValue={editing?.[field] ?? ''} required />
        ))}
        <ErrorText>{error}</ErrorText>
        <button className="btn" disabled={busy}>{editing ? 'Save' : 'Add site'}</button>
        {editing && (
          <button type="button" className="ml-3" onClick={() => setEditing(null)}>Cancel</button>
        )}
      </form>

      <State {...sites} empty={sites.data?.sites.length === 0} />
      {sites.data?.sites.map((s) => (
        <div key={s.id} className="card flex justify-between">
          <span>{s.code} · {s.name} · {s.region}</span>
          <button className="text-blue-700" onClick={() => setEditing(s)}>Edit</button>
        </div>
      ))}
    </>
  );
}