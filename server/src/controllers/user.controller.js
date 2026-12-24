import { z } from 'zod';
import * as userService from '../services/user.service.js';

const createSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email().toLowerCase(),
  password: z.string().min(8).max(72),
  role: z.enum(['admin', 'manager', 'engineer']),
});

export async function list(req, res) {
  res.json({ users: await userService.listUsers() });
}

export async function create(req, res) {
  const data = createSchema.parse(req.body);
  res.status(201).json({ user: await userService.createUser(data) });
}

export async function engineers(req, res) {
  res.json({ engineers: await userService.listEngineers() });
}