import type { PackingItem } from './types';

const ITEMS_URL = '/api/items';

function isPackingItem(value: unknown): value is PackingItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.name === 'string';
}

export async function fetchItems(signal?: AbortSignal): Promise<PackingItem[]> {
  const response = await fetch(ITEMS_URL, {
    signal,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Не удалось загрузить список (код ${response.status}).`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every(isPackingItem)) {
    throw new Error('Сервер вернул список в неверном формате.');
  }

  return data;
}

export async function createItem(name: string): Promise<PackingItem> {
  const response = await fetch(ITEMS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error(`Не удалось добавить вещь (код ${response.status}).`);
  }

  const data: unknown = await response.json();

  if (!isPackingItem(data)) {
    throw new Error('Сервер вернул запись в неверном формате.');
  }

  return data;
}
