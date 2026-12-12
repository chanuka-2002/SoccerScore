/** Small cancellable scheduler used by the search input and fake-timer unit tests. */
export function createDebouncedSearch(
  onValue: (value: string) => void,
  delayMs = 400,
): { update: (value: string) => void; dispose: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let disposed = false;

  const dispose = () => {
    disposed = true;
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };

  return {
    update(value) {
      if (disposed) return;
      if (timer !== null) clearTimeout(timer);
      timer = null;
      if (!value) {
        onValue('');
        return;
      }
      timer = setTimeout(() => {
        timer = null;
        if (!disposed) onValue(value);
      }, delayMs);
    },
    dispose,
  };
}
