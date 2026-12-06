import { getProject } from '@/lib/projects';
import { failure, json } from '@/lib/http';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { return json({ project: await getProject((await params).id) }); }
  catch (error) { return failure(error); }
}
