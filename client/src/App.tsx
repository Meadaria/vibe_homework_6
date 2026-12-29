import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createItem, fetchItems } from './api';
import type { PackingItem } from './types';

const MAX_NAME_LENGTH = 80;

const LOAD_ERROR_MESSAGE =
  'Не удалось загрузить список. Проверьте, что сервер запущен, и попробуйте ещё раз.';
const SAVE_ERROR_MESSAGE =
  'Не удалось добавить вещь. Попробуйте ещё раз.';

export function App() {
  const [items, setItems] = useState<PackingItem[]>([]);
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setLoadError(null);

    async function loadItems() {
      try {
        const loadedItems = await fetchItems(controller.signal);

        if (!controller.signal.aborted) {
          setItems(loadedItems);
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoadError(LOAD_ERROR_MESSAGE);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadItems();

    return () => controller.abort();
  }, [reloadKey]);

  const isListReady = !isLoading && loadError === null;
  const isFormDisabled = !isListReady || isSubmitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!isListReady || submittingRef.current) {
      return;
    }

    const trimmedName = name.trim();

    if (!trimmedName) {
      setSubmitError('Введите название вещи.');
      return;
    }

    if (trimmedName.length > MAX_NAME_LENGTH) {
      setSubmitError('Название не должно быть длиннее 80 символов.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const createdItem = await createItem(trimmedName);
      setItems((currentItems) => [...currentItems, createdItem]);
      setName('');
    } catch {
      setSubmitError(SAVE_ERROR_MESSAGE);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page">
      <header className="page__header">
        <p className="eyebrow">Поездка</p>
        <h1>Список вещей</h1>
        <p className="lead">
          Соберите всё, что нельзя забыть. Список хранится на сервере и
          сохраняется при обновлении страницы.
        </p>
      </header>

      <div className="stack">
        <section className="card" aria-labelledby="add-item-title">
          <h2 id="add-item-title">Добавить вещь</h2>

          <form className="add-form" onSubmit={handleSubmit} noValidate>
            <label className="field-label" htmlFor="item-name">
              Что взять в поездку?
            </label>

            <div className="form-row">
              <input
                id="item-name"
                className="text-input"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (submitError !== null) {
                    setSubmitError(null);
                  }
                }}
                maxLength={MAX_NAME_LENGTH}
                placeholder="Например, паспорт"
                autoComplete="off"
                disabled={isFormDisabled}
                aria-describedby={
                  submitError ? 'item-name-hint item-name-error' : 'item-name-hint'
                }
              />
              <button
                className="button button--primary"
                type="submit"
                disabled={isFormDisabled}
              >
                {isSubmitting ? 'Добавляем…' : 'Добавить'}
              </button>
            </div>

            <div className="form-meta">
              <span id="item-name-hint" className="hint">
                Не более 80 символов
              </span>
              {submitError && (
                <span id="item-name-error" className="form-error" role="alert">
                  {submitError}
                </span>
              )}
            </div>
          </form>
        </section>

        <section className="card" aria-labelledby="trip-items-title">
          <div className="list-heading">
            <h2 id="trip-items-title">В дорогу</h2>
            {isListReady && (
              <span className="count">Вещей: {items.length}</span>
            )}
          </div>

          {isLoading && (
            <p className="loading-state" role="status">
              <span className="spinner" aria-hidden="true" />
              Загружаем список…
            </p>
          )}

          {!isLoading && loadError && (
            <div className="error-panel" role="alert">
              <p>{loadError}</p>
              <button
                className="button button--secondary"
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
              >
                Повторить
              </button>
            </div>
          )}

          {!isLoading && !loadError && items.length === 0 && (
            <div className="empty-state">
              <p className="empty-state__title">Пока ничего нет</p>
              <p>Добавьте первую вещь — например, паспорт или зарядку.</p>
            </div>
          )}

          {!isLoading && !loadError && items.length > 0 && (
            <ul className="items-list">
              {items.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="page__note">
        Записи хранятся в памяти сервера и сбрасываются при его перезапуске.
      </p>
    </main>
  );
}
