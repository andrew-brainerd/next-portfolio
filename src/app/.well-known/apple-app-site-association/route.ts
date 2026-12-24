import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

// Lets a scanned Brain Trust join code open the iOS app when it's installed (brain-trust spec TH-07).
const APP_ID = 'V6J999TY63.dev.brainerd.braintrust';

export const GET = (): Response =>
  NextResponse.json({
    applinks: { details: [{ appIDs: [APP_ID], components: [{ '/': '/brain-trust/play/*' }] }] }
  });
