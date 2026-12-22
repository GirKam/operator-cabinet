import type { Ticket } from './api';

export type SplitQueue = {
  open: Ticket[];
  closed: Ticket[];
};

/** Open tickets stay in the working queue; closed ones go to a separate list. */
export function splitQueue(tickets: Ticket[]): SplitQueue {
  const open: Ticket[] = [];
  const closed: Ticket[] = [];

  for (const ticket of tickets) {
    if (ticket.status === 'closed') {
      closed.push(ticket);
    } else {
      open.push(ticket);
    }
  }

  return { open, closed };
}
