import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';

export async function requireAuth(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
  } catch {
    return res.status(401).json({ error: 'Not logged in' });
  }

  // Read from the DB so role changes apply immediately
  const { rows } = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = $1',
    [payload.sub]
  );
  if (!rows[0]) return res.status(401).json({ error: 'Not logged in' });

  req.user = rows[0];
  next();
}

export const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: 'Not allowed' });