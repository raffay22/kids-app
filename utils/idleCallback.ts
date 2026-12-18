/**
 * Schedule non-critical background work when the main thread is idle.
 * Falls back cleanly to `setTimeout` on Safari / browsers without `requestIdleCallback`.
 */
export function scheduleIdleTask(
  task: () => void,
  timeoutMs = 1500,
  fallbackDelayMs = 800,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const win = window as Window & {
    requestIdleCallback?: (
      cb: IdleRequestCallback,
      opts?: IdleRequestOptions,
    ) => number;
    cancelIdleCallback?: (handle: number) => void;
  };

  if (typeof win.requestIdleCallback === "function") {
    const id = win.requestIdleCallback(() => task(), { timeout: timeoutMs });
    return () => {
      win.cancelIdleCallback?.(id);
    };
  }

  const timer = window.setTimeout(task, fallbackDelayMs);
  return () => {
    window.clearTimeout(timer);
  };
}
