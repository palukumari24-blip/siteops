import { api } from '../api/index.js';
import { ErrorText, State, formValues, useAction, useFetch } from '../components/shared.jsx';

export default function Users() {
  const users = useFetch('users', api.users);
  const { run, error, busy } = useAction();

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = formValues(form);
    run(async () => {
      await api.createUser(values);
      form.reset();
      users.reload();
    });
  };

  return (
    <>
      <h1 className="text-xl font-bold">Users</h1>
      <form onSubmit={submit} className="card space-y-2">
        <input className="input" name="name" placeholder="Name" required />
        <input className="input" name="email" type="email" placeholder="Email" required />
        <input className="input" name="password" type="password" minLength={8}
          placeholder="Password" autoComplete="new-password" required />
        <select className="input" name="role" aria-label="Role" defaultValue="engineer">
          {['admin', 'manager', 'engineer'].map((r) => <option key={r}>{r}</option>)}
        </select>
        <ErrorText>{error}</ErrorText>
        <button className="btn" disabled={busy}>Add user</button>
      </form>

      <State {...users} empty={users.data?.users.length === 0} />
      {users.data?.users.map((u) => (
        <div key={u.id} className="card">{u.name} · {u.email} · {u.role}</div>
      ))}
    </>
  );
}