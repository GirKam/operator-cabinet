import { describe, expect, test } from 'vitest';
import { canCreate } from './create';

describe('canCreate', () => {
  test('клиент и тема заполнены — можно создать', () => {
    expect(canCreate({ client: 'Запад', title: 'Не печатает этикетку' })).toEqual({
      ok: true,
    });
  });

  test('пустой клиент — нельзя', () => {
    expect(canCreate({ client: '   ', title: 'Тема' })).toEqual({
      ok: false,
      reason: 'clientRequired',
    });
  });

  test('пустая тема — нельзя', () => {
    expect(canCreate({ client: 'Север', title: '' })).toEqual({
      ok: false,
      reason: 'titleRequired',
    });
  });
});
