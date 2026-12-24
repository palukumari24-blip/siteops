import { pool } from '../db/pool.js';

export async function listSites() {
  const { rows } = await pool.query('SELECT * FROM sites ORDER BY code');
  return rows;
}

export async function createSite({ code, name, region }) {
  const { rows } = await pool.query(
    'INSERT INTO sites (code, name, region) VALUES ($1,$2,$3) RETURNING *',
    [code, name, region]
  );
  return rows[0];
}

export async function updateSite(id, { code, name, region }) {
  const { rows } = await pool.query(
    `UPDATE sites SET code = COALESCE($2, code),
       name = COALESCE($3, name), region = COALESCE($4, region)
     WHERE id = $1 RETURNING *`,
    [id, code, name, region]
  );
  return rows[0];
}