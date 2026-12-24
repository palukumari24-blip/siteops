import { z } from 'zod';
import * as siteService from '../services/site.service.js';

const idSchema = z.coerce.number().int().positive().max(2147483647);
const siteSchema = z.object({
  code: z.string().trim().min(1).max(20),
  name: z.string().trim().min(1).max(100),
  region: z.string().trim().min(1).max(50),
});
const updateSchema = siteSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Nothing to update');

export async function list(req, res) {
  res.json({ sites: await siteService.listSites() });
}

export async function create(req, res) {
  const site = await siteService.createSite(siteSchema.parse(req.body));
  res.status(201).json({ site });
}

export async function update(req, res) {
  const id = idSchema.parse(req.params.id);
  const site = await siteService.updateSite(id, updateSchema.parse(req.body));
  if (!site) return res.status(404).json({ error: 'Site not found' });
  res.json({ site });
}