import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { verifyLogin } from '../services/user.service.js';

const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(1).max(72),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await verifyLogin(email, password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
  res.cookie('token', token, { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 });
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie('token', cookieOptions);
  res.json({ message: 'Logged out' });
}

export function me(req, res) {
  res.json({ user: req.user });
}