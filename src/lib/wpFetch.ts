/**
 * WordPress fetch for server rendering. It throws when WordPress fails, so a page
 * that already exists keeps being served instead of being replaced by "Not Found"
 * or an empty list. An answer of "no such item" (200 with []) is not a failure.
 */
export async function wpFetch(url: string): Promise<Response> {
  let failure: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    try {
      // The signal also opts out of React's request memoization, so a retry really asks again.
      const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(15000) });
      if (res.ok) return res;
      failure = new Error(`WordPress answered ${res.status} for ${url}`);
    } catch (error) {
      failure = error;
    }
  }
  console.error(failure);
  throw failure;
}
