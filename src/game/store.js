// Petit état observable, branché sur React avec useSyncExternalStore.
export function createStore(initial) {
    let state = initial;
    const listeners = new Set();
    const eventListeners = new Set();

    return {
        get: () => state,
        set(patch) {
            state = { ...state, ...patch };
            listeners.forEach((listener) => listener());
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        emit: (type, data) =>
            eventListeners.forEach((listener) => listener(type, data)),
        onEvent(listener) {
            eventListeners.add(listener);
            return () => eventListeners.delete(listener);
        },
    };
}
