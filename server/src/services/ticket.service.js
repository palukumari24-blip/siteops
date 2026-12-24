import { pool } from '../db/pool.js';
import { DEADLINE_HOURS } from '../config/deadlines.js';

const SELECT_TICKET = `
  SELECT t.*, s.code AS site_code, s.name AS site_name, u.name AS assignee_name,
         COALESCE(t.resolved_at, now()) > t.due_at AS is_overdue
  FROM tickets t
  JOIN sites s ON s.id = t.site_id
  LEFT JOIN users u ON u.id = t.assignee_id`;

export async function listTickets(filters, user) {
  const { status, priority, site, engineer, search, page, limit } = filters;
  const where = [];
  const values = [];
  const add = (condition, value) => {
    values.push(value);
    where.push(condition.replaceAll('?', `$${values.length}`));
  };

  // Engineers always see only their own tickets
  if (user.role === 'engineer') add('t.assignee_id = ?', user.id);
  else if (engineer) add('t.assignee_id = ?', engineer);

  if (status) add('t.status = ?', status);
  if (priority) add('t.priority = ?', priority);
  if (site) add('t.site_id = ?', site);
  if (search) {
    const term = search.replace(/[\\%_]/g, '\\$&');
    add('(t.title ILIKE ? OR t.description ILIKE ?)', `%${term}%`);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const count = await pool.query(
    `SELECT COUNT(*)::int AS total FROM tickets t ${clause}`,
    values
  );
  const { rows } = await pool.query(
    `${SELECT_TICKET} ${clause}
     ORDER BY t.created_at DESC, t.id DESC
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit]
  );

  return { tickets: rows, total: count.rows[0].total, page, limit };
}

export async function findTicket(id) {
  const { rows } = await pool.query(`${SELECT_TICKET} WHERE t.id = $1`, [id]);
  return rows[0];
}

export async function getHistoryAndComments(id) {
  const history = await pool.query(
    `SELECT h.*, u.name AS changed_by_name FROM ticket_history h
     JOIN users u ON u.id = h.changed_by
     WHERE h.ticket_id = $1 ORDER BY h.changed_at, h.id`,
    [id]
  );
  const comments = await pool.query(
    `SELECT c.*, u.name AS user_name FROM comments c
     JOIN users u ON u.id = c.user_id
     WHERE c.ticket_id = $1 ORDER BY c.created_at, c.id`,
    [id]
  );
  return { history: history.rows, comments: comments.rows };
}

export async function createTicket({ siteId, title, description, priority }, userId) {
  const { rows } = await pool.query(
    `INSERT INTO tickets (site_id, title, description, priority, created_by, due_at)
     VALUES ($1,$2,$3,$4,$5, now() + make_interval(hours => $6::int))
     RETURNING *`,
    [siteId, title, description, priority, userId, DEADLINE_HOURS[priority]]
  );
  return rows[0];
}

export async function addComment(ticketId, userId, body) {
  const { rows } = await pool.query(
    'INSERT INTO comments (ticket_id, user_id, body) VALUES ($1,$2,$3) RETURNING *',
    [ticketId, userId, body]
  );
  return rows[0];
}