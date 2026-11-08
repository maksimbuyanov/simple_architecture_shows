import { describe, expect, it, vi } from 'vitest';

import { ListenerSyncExternalStorage } from './ListenerSyncExternalStorage.service';

class TestStore extends ListenerSyncExternalStorage {}

describe('ListenerSyncExternalStorage', () => {
  it('вызывает подписчиков при emitChange', () => {
    const store = new TestStore();
    const listener = vi.fn();
    store.subscribe(listener);

    store.emitChange();
    store.emitChange();

    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('возвращаемая функция отписки убирает подписчика', () => {
    const store = new TestStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.emitChange();

    expect(listener).not.toHaveBeenCalled();
  });

  it('вызывает onAddFirstSubscriber только на первом подписчике', () => {
    const store = new TestStore();
    const onFirst = vi.spyOn(store, 'onAddFirstSubscriber');

    store.subscribe(vi.fn());
    store.subscribe(vi.fn());

    expect(onFirst).toHaveBeenCalledTimes(1);
  });

  it('вызывает onDeleteLastSubscriber только когда ушёл последний подписчик', () => {
    const store = new TestStore();
    const onLast = vi.spyOn(store, 'onDeleteLastSubscriber');

    const off1 = store.subscribe(vi.fn());
    const off2 = store.subscribe(vi.fn());

    off1();
    expect(onLast).not.toHaveBeenCalled();

    off2();
    expect(onLast).toHaveBeenCalledTimes(1);
  });

  it('emitChange устойчив к отписке подписчика во время рассылки', () => {
    const store = new TestStore();
    const other = vi.fn();
    const off2 = store.subscribe(() => {});
    // первый подписчик отписывает себя и другого во время emit
    let selfOff: () => void;
    selfOff = store.subscribe(() => {
      selfOff();
      off2();
    });
    store.subscribe(other);

    expect(() => store.emitChange()).not.toThrow();
    expect(other).toHaveBeenCalledTimes(1);
  });
});
