import { postCloseTicket, type Ticket } from './api';
import { canClose, type CloseDenial } from './close';

export type CloseOutcome =
  | { type: 'closed'; ticket: Ticket }
  | { type: 'denied'; reason: CloseDenial }
  | { type: 'versionConflict' };

/**
 * Queue and future card both call this. It uses canClose, then the REST
 * adapter. A version conflict is a message — the row must stay visible.
 */
export async function closeTicket(
  ticket: Ticket,
  comment: string,
): Promise<CloseOutcome> {
  const check = canClose({
    status: ticket.status,
    client: ticket.client,
    comment,
  });

  if (!check.ok) {
    return { type: 'denied', reason: check.reason };
  }

  const result = await postCloseTicket(ticket.id, comment, ticket.version);
  if (result.type === 'versionConflict') {
    return { type: 'versionConflict' };
  }

  return { type: 'closed', ticket: result.ticket };
}
