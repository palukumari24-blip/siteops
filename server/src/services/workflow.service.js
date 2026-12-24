import { pool } from '../db/pool.js';

// current status -> allowed next status -> who may do it
const TRANSITIONS = {
  assigned: { in_progress: 'engineer' },
  in_progress: { resolved: 'engineer' },
  resolved: { closed: 'staff', in_progress: 'staff' },
};

const httpError = (status, message) => Object.assign(new Error(message), { status });

async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function lockTicket(client, id) {
  const { rows } = await client.query('SELECT * FROM tickets WHERE id = $1 FOR UPDATE', [id]);
  if (!rows[0]) throw httpError(404, 'Ticket not found');
  return rows[0];
}

function addHistory(client, ticketId, userId, field, oldValue, newValue, note) {
  return client.query(
    `INSERT INTO ticket_history (ticket_id, changed_by, field, old_value, new_value, note)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [ticketId, userId, field, oldValue, newValue, note]
  );
}

export function changeStatus(id, { status, note }, user) {
  return withTransaction(async (client) => {
    const ticket = await lockTicket(client, id);
    const isEngineer = user.role === 'engineer';

    if (isEngineer && ticket.assignee_id !== user.id) throw httpError(403, 'Not allowed');

    const actor = TRANSITIONS[ticket.status]?.[status];
    if (!actor) throw httpError(409, `Cannot move from ${ticket.status} to ${status}`);
    if ((actor === 'engineer') !== isEngineer) throw httpError(403, 'Not allowed');

    const reopening = ticket.status === 'resolved' && status === 'in_progress';
    if ((status === 'resolved' || reopening) && !note) {
      throw httpError(400, reopening ? 'Reason is required' : 'Resolution note is required');
    }

    const { rows } = await client.query(
      `UPDATE tickets SET
         status = $2::text,
         resolved_at = CASE $2::text WHEN 'resolved' THEN now()
                       WHEN 'in_progress' THEN NULL ELSE resolved_at END,
         resolution_note = CASE $2::text WHEN 'resolved' THEN $3::text
                           WHEN 'in_progress' THEN NULL ELSE resolution_note END
       WHERE id = $1 RETURNING *`,
      [id, status, note ?? null]
    );
    await addHistory(client, id, user.id, 'status', ticket.status, status, note ?? null);
    return rows[0];
  });
}

export function assignTicket(id, engineerId, user) {
  return withTransaction(async (client) => {
    const ticket = await lockTicket(client, id);
    if (['resolved', 'closed'].includes(ticket.status)) {
      throw httpError(409, `Cannot assign a ${ticket.status} ticket`);
    }
    if (ticket.assignee_id === engineerId) throw httpError(400, 'Already assigned to this engineer');

    const engineer = await client.query(
      "SELECT 1 FROM users WHERE id = $1 AND role = 'engineer'",
      [engineerId]
    );
    if (!engineer.rowCount) throw httpError(400, 'Engineer not found');

    const status = ticket.status === 'open' ? 'assigned' : ticket.status;
    const { rows } = await client.query(
      'UPDATE tickets SET assignee_id = $2, status = $3 WHERE id = $1 RETURNING *',
      [id, engineerId, status]
    );
    await addHistory(client, id, user.id, 'assignee_id', ticket.assignee_id, engineerId, null);
    if (status !== ticket.status) {
      await addHistory(client, id, user.id, 'status', ticket.status, status, null);
    }
    return rows[0];
  });
}