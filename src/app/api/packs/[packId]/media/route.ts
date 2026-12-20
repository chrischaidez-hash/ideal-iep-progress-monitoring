import { getPack } from "@/lib/packs";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { getSkillVideo, saveSkillVideo } from "@/lib/store";
import { safeVideoUrl } from "@/lib/skills";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ packId: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { packId } = await context.params;
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Skill not found." }, 404);
  return json({ packId, videoUrl: await getSkillVideo(owner, packId) });
}

export async function PUT(request: Request, context: { params: Promise<{ packId: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { packId } = await context.params;
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Skill not found." }, 404);
  const body = (await request.json().catch(() => null)) as { videoUrl?: string } | null;
  const raw = typeof body?.videoUrl === "string" ? body.videoUrl.trim() : "";
  const videoUrl = raw ? safeVideoUrl(raw) : "";
  if (raw && !videoUrl) return badRequest("Enter a full http or https video link.");
  await saveSkillVideo(owner, packId, videoUrl);
  return json({ packId, videoUrl });
}
