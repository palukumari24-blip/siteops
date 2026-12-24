import { useAuth } from '../context/AuthContext.jsx';
import { ErrorText, formValues, useAction } from '../components/shared.jsx';

export default function Login() {
  const { login } = useAuth();
  const { run, error, busy } = useAction();

  const submit = (e) => {
    e.preventDefault();
    const values = formValues(e.currentTarget);
    run(() => login(values));
  };

  return (
    <form onSubmit={submit} className="card mx-auto mt-20 max-w-sm space-y-3">
      <h1 className="text-xl font-bold">SiteOps login</h1>
      <input className="input" name="email" type="email" placeholder="Email" required />
      <input className="input" name="password" type="password" placeholder="Password" required />
      <ErrorText>{error}</ErrorText>
      <button className="btn w-full" disabled={busy}>Log in</button>
    </form>
  );
}