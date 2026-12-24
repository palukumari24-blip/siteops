import bcrypt from 'bcrypt';
import { pool } from '../db/pool.js';

const dummyHash = bcrypt.hashSync('dummy-password', 12);

export async function verifyLogin(email, password) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  // Always compare, so response time doesn't reveal which emails exist
  const ok = await bcrypt.compare(password, user?.password_hash ?? dummyHash);
  if (!user || !ok) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

export async function listUsers() {
  const { rows } = await pool.query(
    'SELECT id, name, email, role, created_at FROM users ORDER BY id'
  );
  return rows;
}

export async function listEngineers() {
  const { rows } = await pool.query(
    "SELECT id, name FROM users WHERE role = 'engineer' ORDER BY name"
  );
  return rows;
}

export async function createUser({ name, email, password, role }) {
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1,$2,$3,$4) RETURNING id, name, email, role`,
    [name, email, hash, role]
  );
  return rows[0];
}