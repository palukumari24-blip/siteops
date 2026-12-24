import bcrypt from 'bcrypt';
import { pool } from './pool.js';

const users = [
  ['Asha Admin', 'admin@siteops.test', 'admin'],
  ['Manoj Manager', 'manager@siteops.test', 'manager'],
  ['Esha Engineer', 'engineer1@siteops.test', 'engineer'],
  ['Ravi Engineer', 'engineer2@siteops.test', 'engineer'],
];

const sites = [
  ['TWR-001', 'Hill View Tower', 'North'],
  ['TWR-002', 'Lake Road Tower', 'East'],
  ['TWR-003', 'Market Tower', 'West'],
];

const DEADLINE_HOURS = { critical: 4, high: 8, medium: 24, low: 72 };
const STEPS = ['open', 'assigned', 'in_progress', 'resolved'];

// [siteId, title, priority, status, assigneeId, ageInHours]
const tickets = [
  [1, 'Power backup failure', 'critical', 'open', null, 6],
  [2, 'Antenna alignment issue', 'high', 'assigned', 3, 2],
  [3, 'Cooling unit noise', 'medium', 'in_progress', 4, 30],
  [1, 'Fence gate broken', 'low', 'resolved', 3, 48],
];

const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query(
    'TRUNCATE comments, ticket_history, tickets, sites, users RESTART IDENTITY CASCADE'
  );

  const hash = await bcrypt.hash('Password123!', 12);
  for (const [name, email, role] of users) {
    await client.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,$4)',
      [name, email, hash, role]
    );
  }
  for (const site of sites) {
    await client.query('INSERT INTO sites (code, name, region) VALUES ($1,$2,$3)', site);
  }

  for (const [siteId, title, priority, status, assigneeId, age] of tickets) {
    const resolved = status === 'resolved';
    const { rows } = await client.query(
      `INSERT INTO tickets (site_id, title, description, priority, status, assignee_id,
         created_by, resolution_note, created_at, due_at, resolved_at)
       VALUES ($1, $2, $3, $4, $5, $6, 2, $7,
         now() - make_interval(hours => $8::int),
         now() - make_interval(hours => $8::int) + make_interval(hours => $9::int),
         CASE WHEN $10::boolean THEN now() END)
       RETURNING id`,
      [siteId, title, `${title} reported on site.`, priority, status, assigneeId,
       resolved ? 'Repaired and tested.' : null, age, DEADLINE_HOURS[priority], resolved]
    );

    for (let i = 1; i <= STEPS.indexOf(status); i++) {
      await client.query(
        `INSERT INTO ticket_history (ticket_id, changed_by, field, old_value, new_value)
         VALUES ($1, $2, 'status', $3, $4)`,
        [rows[0].id, i === 1 ? 2 : assigneeId, STEPS[i - 1], STEPS[i]]
      );
    }
  }

  await client.query('COMMIT');
  console.log('Seed complete');
} catch (err) {
  await client.query('ROLLBACK');
  console.error(err);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}