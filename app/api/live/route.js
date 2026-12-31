import { getNation } from '@/lib/live';

// Stored once and shared by everyone, however many people are watching. When a refresh fails, the last
// good reading keeps being served, and its timestamp shows its age.
export const revalidate = 45;
export const maxDuration = 30;

const BUILDING = process.env.NEXT_PHASE === 'phase-production-build';

export async function GET() {
  try {
    return Response.json(await getNation());
  } catch (e) {
    if (!BUILDING) throw e;
    return Response.json({ at: null });
  }
}
