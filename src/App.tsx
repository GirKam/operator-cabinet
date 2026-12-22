import { useMemo, useState, type FormEvent } from 'react';
import { listTickets, VERSION_CONFLICT_TICKET_ID, type Ticket } from './api';
import type { CloseDenial } from './close';
import { closeTicket } from './closeScenario';
import type { CreateDenial } from './create';
import { createTicket } from './createScenario';
import { splitQueue } from './queue';

const denialText: Record<CloseDenial, string> = {
  alreadyClosed: 'Заявку уже закрыли. Повторно закрыть нельзя.',
  commentRequired: 'Для клиента «Север» нужен непустой комментарий.',
};

const createDenialText: Record<CreateDenial, string> = {
  clientRequired: 'Укажите клиента.',
  titleRequired: 'Укажите тему заявки.',
};

const conflictText =
  'Конфликт версии: заявку уже изменил коллега. Строка остаётся в очереди.';

type RowNote = { kind: 'error' | 'info'; text: string };
type View = 'queue' | 'closed';

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>(() => listTickets());
  const [comments, setComments] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, RowNote | undefined>>({});
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [view, setView] = useState<View>('queue');
  const [selectedClosedId, setSelectedClosedId] = useState<string | null>(null);
  const [newClient, setNewClient] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [createNote, setCreateNote] = useState<RowNote | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const { open, closed } = useMemo(() => splitQueue(tickets), [tickets]);
  const selectedClosed = closed.find((ticket) => ticket.id === selectedClosedId);

  async function onCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateNote(null);
    setBanner(null);
    setCreating(true);

    const outcome = await createTicket(newClient, newTitle);

    if (outcome.type === 'denied') {
      setCreateNote({ kind: 'error', text: createDenialText[outcome.reason] });
      setCreating(false);
      return;
    }

    setTickets(listTickets());
    setNewClient('');
    setNewTitle('');
    setView('queue');
    setBanner(`Заявка ${outcome.ticket.id} создана и добавлена в очередь.`);
    setCreating(false);
  }

  async function onClose(ticket: Ticket) {
    const comment = comments[ticket.id] ?? '';
    setNotes((current) => ({ ...current, [ticket.id]: undefined }));
    setBanner(null);
    setPendingId(ticket.id);

    const outcome = await closeTicket(ticket, comment);

    if (outcome.type === 'denied') {
      setNotes((current) => ({
        ...current,
        [ticket.id]: { kind: 'error', text: denialText[outcome.reason] },
      }));
      setPendingId(null);
      return;
    }

    if (outcome.type === 'versionConflict') {
      setNotes((current) => ({
        ...current,
        [ticket.id]: { kind: 'error', text: conflictText },
      }));
      setPendingId(null);
      return;
    }

    setTickets(listTickets());
    setBanner(
      `Заявка ${outcome.ticket.id} закрыта и перенесена в список закрытых.`,
    );
    setPendingId(null);
  }

  return (
    <div className="page">
      <header className="header">
        <p className="eyebrow">Служба поддержки · учебный кабинет</p>
        <h1>Очередь заявок</h1>
        <p className="lede">
          Оператор создаёт заявку, видит очередь и закрывает её. Правило допуска
          одно: <code>canClose</code>. Закрытые заявки уходят в отдельный список.
          Сервер на учебных данных иногда отвечает конфликтом версии.
        </p>
      </header>

      <p className="sample-banner" role="note">
        Учебные (вымышленные) данные, не рабочая очередь. Клиент «Север»
        требует комментарий. Заявка {VERSION_CONFLICT_TICKET_ID} имитирует
        отказ REST из‑за конфликта версии.
      </p>

      <form className="create-form" onSubmit={(event) => void onCreate(event)}>
        <h2>Новая заявка</h2>
        <div className="create-fields">
          <label>
            Клиент
            <input
              type="text"
              value={newClient}
              disabled={creating}
              placeholder="Например, Запад"
              onChange={(event) => setNewClient(event.target.value)}
            />
          </label>
          <label>
            Тема
            <input
              type="text"
              value={newTitle}
              disabled={creating}
              placeholder="Кратко, что случилось"
              onChange={(event) => setNewTitle(event.target.value)}
            />
          </label>
          <button type="submit" disabled={creating || pendingId !== null}>
            {creating ? 'Создаём…' : 'Создать'}
          </button>
        </div>
        {createNote ? (
          <p className={`note note-${createNote.kind}`}>{createNote.text}</p>
        ) : null}
      </form>

      {banner ? (
        <p className="banner" role="status">
          {banner}
        </p>
      ) : null}

      <div className="tabs" role="tablist" aria-label="Списки заявок">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'queue'}
          className={view === 'queue' ? 'tab tab-active' : 'tab'}
          onClick={() => setView('queue')}
        >
          Очередь ({open.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'closed'}
          className={view === 'closed' ? 'tab tab-active' : 'tab'}
          onClick={() => setView('closed')}
        >
          Закрытые ({closed.length})
        </button>
      </div>

      {view === 'queue' ? (
        <>
          <p className="meta">Открытых в очереди: {open.length}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Клиент</th>
                  <th>Тема</th>
                  <th>Статус</th>
                  <th>Комментарий</th>
                  <th>Действие</th>
                </tr>
              </thead>
              <tbody>
                {open.length === 0 ? (
                  <tr>
                    <td colSpan={6}>Открытых заявок нет.</td>
                  </tr>
                ) : (
                  open.map((ticket) => {
                    const note = notes[ticket.id];
                    const busy = pendingId === ticket.id;

                    return (
                      <tr key={ticket.id}>
                        <td>
                          <code>{ticket.id}</code>
                        </td>
                        <td>{ticket.client}</td>
                        <td>{ticket.title}</td>
                        <td>Открыта</td>
                        <td>
                          <label
                            className="sr-only"
                            htmlFor={`comment-${ticket.id}`}
                          >
                            Комментарий к {ticket.id}
                          </label>
                          <input
                            id={`comment-${ticket.id}`}
                            type="text"
                            value={comments[ticket.id] ?? ''}
                            disabled={busy}
                            placeholder={
                              ticket.client === 'Север'
                                ? 'Нужен текст'
                                : 'Необязательно'
                            }
                            onChange={(event) => {
                              const value = event.target.value;
                              setComments((current) => ({
                                ...current,
                                [ticket.id]: value,
                              }));
                            }}
                          />
                          {note ? (
                            <p className={`note note-${note.kind}`}>
                              {note.text}
                            </p>
                          ) : null}
                        </td>
                        <td>
                          <button
                            type="button"
                            disabled={busy || pendingId !== null || creating}
                            onClick={() => {
                              void onClose(ticket);
                            }}
                          >
                            {busy ? 'Закрываем…' : 'Закрыть'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <p className="meta">Закрытых заявок: {closed.length}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Клиент</th>
                  <th>Тема</th>
                  <th>Статус</th>
                  <th>Действие</th>
                </tr>
              </thead>
              <tbody>
                {closed.length === 0 ? (
                  <tr>
                    <td colSpan={5}>Закрытых заявок нет.</td>
                  </tr>
                ) : (
                  closed.map((ticket) => (
                    <tr key={ticket.id}>
                      <td>
                        <code>{ticket.id}</code>
                      </td>
                      <td>{ticket.client}</td>
                      <td>{ticket.title}</td>
                      <td>Закрыта</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => setSelectedClosedId(ticket.id)}
                        >
                          Открыть
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {selectedClosed ? (
            <section className="ticket-card" aria-live="polite">
              <h2>
                Заявка <code>{selectedClosed.id}</code>
              </h2>
              <dl>
                <div>
                  <dt>Клиент</dt>
                  <dd>{selectedClosed.client}</dd>
                </div>
                <div>
                  <dt>Тема</dt>
                  <dd>{selectedClosed.title}</dd>
                </div>
                <div>
                  <dt>Статус</dt>
                  <dd>Закрыта</dd>
                </div>
                <div>
                  <dt>Комментарий при закрытии</dt>
                  <dd>
                    {selectedClosed.closeComment === ''
                      ? 'Комментарий не указан.'
                      : selectedClosed.closeComment}
                  </dd>
                </div>
              </dl>
              <button type="button" onClick={() => setSelectedClosedId(null)}>
                Скрыть карточку
              </button>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
