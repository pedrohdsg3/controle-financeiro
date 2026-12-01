import type { Dataset } from './types';

/**
 * Junta duas pessoas: tudo que era de `fromId` passa a ser de `toId` e `fromId` some.
 * Puro: devolve um novo Dataset (a tela grava o resultado).
 */
export function mergePeople(data: Dataset, fromId: string, toId: string): { data: Dataset; moved: number } {
  if (fromId === toId) return { data, moved: 0 };
  let moved = 0;
  const fix = <T extends { usedBy?: string; split?: { restPersonId: string; myShare: number } }>(x: T): T => {
    const usedBy = x.usedBy === fromId ? toId : x.usedBy;
    const split = x.split?.restPersonId === fromId ? { ...x.split, restPersonId: toId } : x.split;
    if (usedBy === x.usedBy && split === x.split) return x;
    moved++;
    return { ...x, usedBy, split };
  };
  const swap = <T extends { personId: string }>(x: T): T => {
    if (x.personId !== fromId) return x;
    moved++;
    return { ...x, personId: toId };
  };
  const next: Dataset = {
    ...data,
    people: data.people.filter((p) => p.id !== fromId),
    transactions: data.transactions.map(fix),
    installments: data.installments.map(fix),
    recurring: data.recurring.map(fix),
    settlements: data.settlements.map(swap),
    receipts: data.receipts.map(swap),
  };
  return { data: next, moved };
}
