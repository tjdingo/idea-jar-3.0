type DebugPayload = {
  runId: string;
  hypothesisId: string;
  location: string;
  message: string;
  data?: Record<string, unknown>;
};

export function debugLog(payload: DebugPayload) {
  fetch("http://127.0.0.1:7243/ingest/23b29246-417d-46b9-9a53-a8f3259455d1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      timestamp: Date.now(),
    }),
  }).catch(() => {});
}
