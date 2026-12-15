const chunkLoadMarkers = [
  'Failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'Importing a module script failed',
  'Loading chunk',
  'Loading CSS chunk',
  'Unable to preload CSS',
] as const;

export function isChunkLoadError(error: unknown): boolean {
  const message = readErrorMessage(error);
  return chunkLoadMarkers.some((marker) => message.includes(marker));
}

export function reloadPage(): void {
  window.location.reload();
}

function readErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return typeof error === 'string' ? error : '';
  }
  const cause = error.cause instanceof Error ? error.cause.message : '';
  return cause.length === 0 ? error.message : `${error.message} ${cause}`;
}
