/**
 * Retry wrapper for Optimizely Graph reads.
 *
 * The SDK parses a successful Graph response with `response.json()`. When the connection drops
 * mid-body (seen locally as WSL network blips, "ERR_NETWORK_CHANGED"), that throws
 * "SyntaxError: Unexpected end of JSON input" and the whole page render fails with a 500. Network
 * resets, 429 and 5xx answers are just as transient. These are retried a couple of times with a
 * short backoff; anything else (a real GraphQL error, a 401) is thrown straight away.
 */
const TRANSIENT_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

function isTransient(err: unknown): boolean {
  if (err instanceof SyntaxError) return true; // truncated JSON body
  const e = err as { name?: string; message?: string; status?: number; cause?: { code?: string } } | null;
  if (e?.status && TRANSIENT_STATUS.has(e.status)) return true;
  const text = `${e?.message ?? ''} ${e?.cause?.code ?? ''}`;
  return /fetch failed|terminated|socket|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|UND_ERR|network/i.test(text);
}

export async function withGraphRetry<T>(fn: () => Promise<T>, label = 'graph', attempts = 3): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      if (!isTransient(err) || i === attempts - 1) throw err;
      console.warn(`[${label}] transient Graph failure, retrying (${i + 1}/${attempts - 1}): ${err instanceof Error ? err.message : err}`);
      await new Promise((r) => setTimeout(r, 300 * (i + 1)));
    }
  }
  throw last;
}
