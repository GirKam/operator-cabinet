import { postCreateTicket, type Ticket } from './api';
import { canCreate, type CreateDenial } from './create';

export type CreateOutcome =
  | { type: 'created'; ticket: Ticket }
  | { type: 'denied'; reason: CreateDenial };

/**
 * Queue uses this to create a ticket. It uses canCreate, then the REST adapter.
 */
export async function createTicket(
  client: string,
  title: string,
): Promise<CreateOutcome> {
  const check = canCreate({ client, title });

  if (!check.ok) {
    return { type: 'denied', reason: check.reason };
  }

  const ticket = await postCreateTicket(client.trim(), title.trim());
  return { type: 'created', ticket };
}
