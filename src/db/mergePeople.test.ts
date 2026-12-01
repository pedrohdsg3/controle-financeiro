import { describe, expect, it } from 'vitest';
import { emptyDataset, ME, type Dataset } from './types';
import { summarizeMonth } from '../engine/engine';
import { mergePeople } from './mergePeople';

const base = (): Dataset => ({
  ...emptyDataset(),
  cards: [{ id: 'c', name: 'C', color: '#000', order: 0 }],
  categories: [{ id: 'k', name: 'Compras', icon: '', color: '', order: 0 }],
  people: [{ id: 'a', name: 'Fulana', order: 0 }, { id: 'b', name: 'Mãe', order: 1 }, { id: 'x', name: 'Outra', order: 2 }],
  transactions: [
    { id: 't1', kind: 'card', date: '2026-11-01', month: '2026-11', cardId: 'c', description: 'A', categoryId: 'k', amount: 1000, usedBy: 'a', createdAt: 0 },
    { id: 't2', kind: 'card', date: '2026-11-01', month: '2026-11', cardId: 'c', description: 'B', categoryId: 'k', amount: 3000, usedBy: ME, split: { myShare: 1000, restPersonId: 'a' }, createdAt: 0 },
    { id: 't3', kind: 'card', date: '2026-11-01', month: '2026-11', cardId: 'c', description: 'C', categoryId: 'k', amount: 500, usedBy: 'b', createdAt: 0 },
    { id: 't4', kind: 'card', date: '2026-11-01', month: '2026-11', cardId: 'c', description: 'D', categoryId: 'k', amount: 700, usedBy: 'x', createdAt: 0 },
  ],
  installments: [{ id: 'i', description: 'P', cardId: 'c', categoryId: 'k', usedBy: 'a', total: 2000, count: 2, startMonth: '2026-11', createdAt: 0 }],
  recurring: [{ id: 'r', description: 'R', type: 'Assinatura', payMethod: 'Cartão', cardId: 'c', categoryId: 'k', amount: 400, dueDay: 5, startMonth: '2026-01', skipMonths: [], split: { myShare: 0, restPersonId: 'a' }, createdAt: 0 }],
  settlements: [{ id: 's', month: '2026-11', personId: 'a', direction: 'paysMe', amount: 100, createdAt: 0 }],
  receipts: [{ id: 'rc', personId: 'a', month: '2026-11', cardId: 'c', amount: 200, date: '2026-11-05', createdAt: 0 }],
});

describe('juntar pessoas', () => {
  it('passa tudo para a pessoa escolhida e soma os totais', () => {
    const d = base();
    const before = summarizeMonth(d, '2026-11');
    const tot = (s: typeof before, id: string) => s.people.find((p) => p.personId === id)?.net ?? 0;
    const r = mergePeople(d, 'a', 'b');
    const after = summarizeMonth(r.data, '2026-11');
    expect(r.data.people.map((p) => p.id)).toEqual(['b', 'x']);
    expect(r.moved).toBe(6);
    expect(tot(after, 'b')).toBe(tot(before, 'a') + tot(before, 'b'));
    expect(tot(after, 'x')).toBe(tot(before, 'x'));
    expect(after.totalBills).toBe(before.totalBills);
    expect(r.data.settlements[0].personId).toBe('b');
    expect(r.data.receipts[0].personId).toBe('b');
    expect(JSON.stringify(r.data)).not.toContain('"a"');
    expect(d.people).toHaveLength(3); // não mexe no original
  });
  it('mesma pessoa não muda nada', () => {
    const d = base();
    expect(mergePeople(d, 'a', 'a').data).toBe(d);
  });
});
