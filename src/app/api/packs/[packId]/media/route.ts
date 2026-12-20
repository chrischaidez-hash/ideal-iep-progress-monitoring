import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { getSkillVideo, saveSkillVideo } from "@/lib/store";
import { safeVideoUrl } from "@/lib/skills";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ packId: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { packId } = await context.params;
  const pack = await requirePack(viewer, owner, packId);
  if (pack instanceof Response) return pack;
  return json({ packId, videoUrl: await getSkillVideo(owner, packId) });
}

export async function PUT(request: Request, context: { params: Promise<{ packId: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { packId } = await context.params;
  const pack = await requirePack(viewer, owner, packId);
  if (pack instanceof Response) return pack;
  const body = (await request.json().catch(() => null)) as { videoUrl?: string } | null;
  const raw = typeof body?.videoUrl === "string" ? body.videoUrl.trim() : "";
  const videoUrl = raw ? safeVideoUrl(raw) : "";
  if (raw && !videoUrl) return badRequest("Enter a full http or https video link.");
  await saveSkillVideo(owner, packId, videoUrl);
  return json({ packId, videoUrl });
}
