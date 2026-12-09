/**
 * Guards against stale async responses. Each caller takes a token before an
 * await and checks it afterwards; only the most recent request may apply its
 * result.
 */
export function useStaleRequest() {
  let sequence = 0;

  function begin() {
    sequence += 1;
    return sequence;
  }

  function isStale(token) {
    return token !== sequence;
  }

  return { begin, isStale };
}