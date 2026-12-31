import { getStates } from '@/lib/live';

export const revalidate = 100;
export const maxDuration = 60;

const BUILDING = process.env.NEXT_PHASE === 'phase-production-build';

export async function GET() {
  try {
    return Response.json(await getStates());
  } catch (e) {
    if (!BUILDING) throw e;
    return Response.json({ at: null, states: {} });
  }
}
