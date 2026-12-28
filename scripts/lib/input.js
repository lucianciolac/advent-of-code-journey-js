import { CliError } from './cli.js';

const SESSION_HINT = 'Check AOC_SESSION in your .env, the cookie may be invalid or expired.';

// AoC answers an invalid session cookie with a 500.
const HINTS = {
  400: SESSION_HINT,
  404: 'This puzzle does not exist or is not unlocked yet.',
  500: SESSION_HINT,
};

export async function downloadInput(url, session, userAgent) {
  try {
    const response = await fetch(url, {
      headers: { Cookie: `session=${session}`, 'User-Agent': userAgent },
      signal: AbortSignal.timeout(30_000),
    });
    const body = await response.text();
    if (response.ok) return body;
    throw new Error(`HTTP ${response.status}\n${HINTS[response.status] ?? 'Try again later.'}`);
  } catch (error) {
    throw new CliError(`Could not download the input: ${error.cause?.code ?? error.message}`);
  }
}
