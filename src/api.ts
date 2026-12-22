export type Ticket = {
  id: string;
  client: string;
  title: string;
  status: 'open' | 'closed';
  version: number;
  closeComment: string;
};

export type CloseApiResult =
  | { type: 'ok'; ticket: Ticket }
  | { type: 'versionConflict' };

/** Fake REST: this ticket always answers with a version conflict. */
export const VERSION_CONFLICT_TICKET_ID = 't-104';

const SAMPLE_TICKETS: Ticket[] = [
  {
    id: 't-101',
    client: 'Запад',
    title: 'Не печатает этикетку',
    status: 'open',
    version: 1,
    closeComment: '',
  },
  {
    id: 't-102',
    client: 'Север',
    title: 'Сбой сканера на складе',
    status: 'open',
    version: 1,
    closeComment: '',
  },
  {
    id: 't-103',
    client: 'Юг',
    title: 'Вопрос по накладной',
    status: 'closed',
    version: 2,
    closeComment: '',
  },
  {
    id: 't-104',
    client: 'Запад',
    title: 'Повторная печать накладной',
    status: 'open',
    version: 1,
    closeComment: '',
  },
];

let tickets: Ticket[] = SAMPLE_TICKETS.map((ticket) => ({ ...ticket }));

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function nextTicketId(): string {
  const max = tickets.reduce((current, ticket) => {
    const value = Number(ticket.id.replace(/^t-/, ''));
    return Number.isFinite(value) ? Math.max(current, value) : current;
  }, 100);

  return `t-${max + 1}`;
}

export function resetTickets(): void {
  tickets = SAMPLE_TICKETS.map((ticket) => ({ ...ticket }));
}

export function listTickets(): Ticket[] {
  return tickets.map((ticket) => ({ ...ticket }));
}

export async function postCreateTicket(
  client: string,
  title: string,
): Promise<Ticket> {
  await delay(180);

  const ticket: Ticket = {
    id: nextTicketId(),
    client,
    title,
    status: 'open',
    version: 1,
    closeComment: '',
  };

  tickets = [...tickets, ticket];
  return { ...ticket };
}

export async function postCloseTicket(
  id: string,
  comment: string,
  version: number,
): Promise<CloseApiResult> {
  await delay(180);

  if (id === VERSION_CONFLICT_TICKET_ID) {
    return { type: 'versionConflict' };
  }

  const ticket = tickets.find((item) => item.id === id);
  if (!ticket || ticket.version !== version || ticket.status === 'closed') {
    return { type: 'versionConflict' };
  }

  ticket.status = 'closed';
  ticket.version += 1;
  ticket.closeComment = comment.trim();
  return { type: 'ok', ticket: { ...ticket } };
}
