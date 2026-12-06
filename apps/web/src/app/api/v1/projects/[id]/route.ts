import { getProject } from '@/lib/projects';
import { failure, json } from '@/lib/http';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try { const { project } = await getProject((await params).id); return json({ project }); }
  catch (error) { return failure(error); }
}
