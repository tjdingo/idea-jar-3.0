export function logInfo(message: string, payload: Record<string, unknown>) {
  console.info(message, payload);
}

export function logError(message: string, payload: Record<string, unknown>) {
  console.error(message, payload);
}
