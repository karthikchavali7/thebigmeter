import { getShortages } from '@/lib/live';

// Checked every three minutes, but only states whose stored answer is missing or old are read again.
export const revalidate = 180;
export const maxDuration = 300;

export async function GET() {
  // Too slow to wait for during a build: the first visits after a deployment fill it in.
  if (process.env.NEXT_PHASE === 'phase-production-build') return Response.json({ at: null, states: {} });
  return Response.json(await getShortages());
}
