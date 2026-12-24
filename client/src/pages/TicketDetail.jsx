import { useState } from 'react';
import { useParams } from 'react-router';
import { api } from '../api/index.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ErrorText, State, label, useAction, useFetch } from '../components/shared.jsx';

export default function TicketDetail() {
  const { id } = useParams();
  const { user, isStaff } = useAuth();
  const detail = useFetch(id, () => api.ticket(id));
  const engineers = useFetch('engineers', () =>
    isStaff ? api.engineers() : Promise.resolve({ engineers: [] }));
  const { run, error, busy } = useAction();
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');

  if (!detail.data) return <State {...detail} />;
  const { ticket, history, comments } = detail.data;
  const { status } = ticket;
  const isMine = user.role === 'engineer' && ticket.assignee_id === user.id;

  const act = (action) => run(async () => {
    await action();
    setNote('');
    detail.reload();
  });
  const move = (next) => act(() => api.setStatus(id, { status: next, note: note || undefined }));
  const button = (text, next) => (
    <button className="btn" disabled={busy} onClick={() => move(next)}>{text}</button>
  );
  const needsNote = (isMine && status === 'in_progress') || (isStaff && status === 'resolved');

  return (
    <>
      <div className="card space-y-1">
        <h1 className="text-xl font-bold">#{ticket.id} {ticket.title}</h1>
        <p>{ticket.description}</p>
        <p className="text-sm">{ticket.site_name} · {ticket.priority} · {label(status)}</p>
        <p className="text-sm">Assignee: {ticket.assignee_name ?? 'None'}</p>
        <p className="text-sm">Due: {new Date(ticket.due_at).toLocaleString()}</p>
        {ticket.resolution_note && <p>Resolution: {ticket.resolution_note}</p>}
        {ticket.is_overdue && <p className="font-semibold text-red-700">Overdue</p>}
      </div>

      {isStaff && !['resolved', 'closed'].includes(status) && (
        <select className="input" aria-label="Assign engineer" disabled={busy}
          value={ticket.assignee_id ?? ''}
          onChange={(e) => act(() => api.assign(id, Number(e.target.value)))}>
          <option value="" disabled>Assign an engineer</option>
          {engineers.data?.engineers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      )}

      {needsNote && (
        <textarea className="input" value={note} onChange={(e) => setNote(e.target.value)}
          placeholder={isMine ? 'Resolution note' : 'Reason for reopening'} />
      )}
      <div className="flex gap-2">
        {isMine && status === 'assigned' && button('Start work', 'in_progress')}
        {isMine && status === 'in_progress' && button('Resolve', 'resolved')}
        {isStaff && status === 'resolved' && button('Close', 'closed')}
        {isStaff && status === 'resolved' && button('Reopen', 'in_progress')}
      </div>
      <ErrorText>{error}</ErrorText>

      <section className="card space-y-2">
        <h2 className="font-bold">Comments</h2>
        {comments.length === 0 && <p className="text-slate-500">No comments yet.</p>}
        {comments.map((c) => <p key={c.id}><strong>{c.user_name}:</strong> {c.body}</p>)}
        <textarea className="input" placeholder="Add a comment" value={comment}
          onChange={(e) => setComment(e.target.value)} />
        <button className="btn" disabled={busy || !comment.trim()}
          onClick={() => run(async () => {
            await api.comment(id, comment);
            setComment('');
            detail.reload();
          })}>Post</button>
      </section>

      <section className="card space-y-1 text-sm">
        <h2 className="font-bold">History</h2>
        {history.length === 0 && <p className="text-slate-500">No changes yet.</p>}
        {history.map((h) => (
          <p key={h.id}>
            {new Date(h.changed_at).toLocaleString()} · {h.changed_by_name} changed{' '}
            {h.field === 'status' ? 'status' : 'assignee ID'} from {h.old_value ?? 'none'} to{' '}
            {h.new_value}{h.note ? ` (${h.note})` : ''}
          </p>
        ))}
      </section>
    </>
  );
}