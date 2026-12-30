// The viewer's IP behind CloudFront. CloudFront APPENDS the address it saw
// to any x-forwarded-for the client sent, so only the LAST hop is
// trustworthy — keying a rate limit on the first one lets a client mint a
// fresh identity per request.
export function clientIpFrom(xForwardedFor: string | null | undefined): string {
  const last = xForwardedFor?.split(',').pop()?.trim();
  return last || 'unknown';
}
