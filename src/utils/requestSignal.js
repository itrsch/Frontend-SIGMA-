export function requestSignal(milliseconds, parent) {
  if (typeof AbortSignal.timeout === 'function' && (!parent || typeof AbortSignal.any === 'function')) {
    const timeout = AbortSignal.timeout(milliseconds);
    return parent ? AbortSignal.any([parent, timeout]) : timeout;
  }

  if (parent?.aborted) return parent;

  const controller = new AbortController();
  const forwardAbort = () => controller.abort(parent.reason);
  const timer = setTimeout(
    () => controller.abort(new DOMException('Request timed out', 'TimeoutError')),
    milliseconds,
  );

  parent?.addEventListener('abort', forwardAbort);
  controller.signal.addEventListener('abort', () => {
    clearTimeout(timer);
    parent?.removeEventListener('abort', forwardAbort);
  }, { once: true });

  return controller.signal;
}
