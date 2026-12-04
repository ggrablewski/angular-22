import { Router, json } from 'express';

import { Ticket } from './app/features/tickets/ticket';
import { tickets } from './ticket-mock-store';
import { Metrics } from './app/features/dashboard/metrics';

/**
 * A tiny in-memory REST API for the training (lives in the SSR Express server).
 * Real HTTP: every call is visible in DevTools → Network, including cancelled ones.
 * Data resets when the server restarts.
 */

/** Simulated network latency, long enough to watch loading states and request cancellation. */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const ticketApi = Router();
ticketApi.use(json());

// GET /api/tickets?q=pay   (q=boom simulates a server error, for the error-handling demo)
ticketApi.get('/tickets', async (req, res) => {
  const q = String(req.query['q'] ?? '')
    .trim()
    .toLowerCase();
  await delay(q ? 600 : 1000);
  if (q === 'boom') {
    res.status(500).json({ message: 'Search index is down' });
    return;
  }
  res.json(tickets.filter((t) => t.title.toLowerCase().includes(q)));
});

ticketApi.get('/tickets/title-check', async (req, res) => {
  await delay(500);

  const title = String(req.query['title'] ?? '').trim().toLowerCase();

  const duplicate = tickets.find(t => t.title.toLowerCase() === title);

  res.json({
    duplicateOf: duplicate
      ? {id: duplicate.id, title: duplicate.title}
      : null,
  });
});

ticketApi.get('/tickets/:id', async (req, res) => {
  await delay(300);
  const ticket = tickets.find((t) => t.id === Number(req.params.id));
  if (ticket) {
    res.json(ticket);
  } else {
    res.status(404).json({ message: `Ticket ${req.params.id} not found` });
  }
});

// PATCH /api/tickets/3  { "status": "done" } or { "assignee": "Anna Wiśniewska" }
ticketApi.patch('/tickets/:id', async (req, res) => {
  await delay(300);
  const ticket = tickets.find((t) => t.id === Number(req.params.id));
  if (!ticket) {
    res.status(404).json({ message: `Ticket ${req.params.id} not found` });
    return;
  }
  const { status, assignee } = req.body as Partial<Ticket>;
  Object.assign(ticket, status ? { status } : {}, assignee !== undefined ? { assignee } : {});
  res.json(ticket);
});

// POST /api/tickets  – server-side validation returns 422 with field errors.
ticketApi.post('/tickets', async (req, res) => {
  await delay(500);
  const { title, description, priority } = req.body as Pick<
    Ticket,
    'title' | 'description' | 'priority'
  >;
  if (/\btest\b/i.test(title)) {
    res.status(422).json({
      errors: [{ field: 'title', message: 'Test tickets are not allowed in production.' }],
    });
    return;
  }
  if (tickets.some(t => t.title === title)) {
    res.status(423).json({
      errors: [{ field: 'title', message: `Ticket ${title} already exists.` }],
    });
    return;
  }

  const ticket: Ticket = {
    id: Math.max(...tickets.map((t) => t.id)) + 1,
    title,
    description,
    priority,
    status: 'new',
  };
  tickets.push(ticket);
  res.status(201).json(ticket);
});

// metrics
ticketApi.get('/metrics', async (req, res) => {
  await delay(1000);
  res.json({
    tickets: tickets.length,
    new: tickets.filter(t => t.status === 'new').length,
    inprogress: tickets.filter(t => t.status === 'progress').length,
    closed: tickets.filter(t => t.status === 'done').length,
    high: tickets.filter(t => t.priority === 'high').length,
    medium: tickets.filter(t => t.priority === 'medium').length,
    low: tickets.filter(t => t.priority === 'low').length,
    unassigned: tickets.filter(t => !t.assignee).length
  } satisfies Metrics);
});
