import { z } from 'zod';
import * as ticketService from '../services/ticket.service.js';

const id = z.coerce.number().int().positive().max(2147483647);
const priority = z.enum(['critical', 'high', 'medium', 'low']);

const listSchema = z.object({
  status: z.enum(['open', 'assigned', 'in_progress', 'resolved', 'closed']).optional(),
  priority: priority.optional(),
  site: id.optional(),
  engineer: id.optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const createSchema = z.object({
  siteId: id,
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(1).max(2000),
  priority,
});

export async function list(req, res) {
  const filters = listSchema.parse(req.query);
  res.json(await ticketService.listTickets(filters, req.user));
}

export async function detail(req, res) {
  const ticket = await ticketService.findTicket(id.parse(req.params.id));
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  if (req.user.role === 'engineer' && ticket.assignee_id !== req.user.id) {
    return res.status(403).json({ error: 'Not allowed' });
  }
  const extra = await ticketService.getHistoryAndComments(ticket.id);
  res.json({ ticket, ...extra });
}

export async function create(req, res) {
  const data = createSchema.parse(req.body);
  const ticket = await ticketService.createTicket(data, req.user.id);
  res.status(201).json({ ticket });
}