import { pilot } from '../service';

// Forward only the guest payload. Never send Scholar cookies or account tokens.
export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return Response.json({error:'Expected JSON.'}, {status:415});
  }
  const body = await request.text();
  if (body.length > 90000) return Response.json({error:'Submission too large.'}, {status:413});
  try {
    const result = await fetch(pilot + '/api', {
      method:'POST', headers:{'Content-Type':'application/json'}, body,
      cache:'no-store', redirect:'error', signal:AbortSignal.timeout(50000),
    });
    return Response.json(await result.json(),{status:result.status,headers:{'Cache-Control':'no-store'}});
  } catch {
    return Response.json({error:'Guest service unavailable. Try again shortly.'},{status:503});
  }
}
