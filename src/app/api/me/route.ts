import { entitledPackIds } from "@/lib/entitlements";
import { json, optionalViewer, viewerLabel } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await optionalViewer(request);
  if (!viewer) return json({ authenticated: false, name: "", role: null, simulated: false, team: false, packIds: [] });
  const allowed = await entitledPackIds(viewer);
  return json({
    authenticated: true,
    name: viewerLabel(viewer),
    role: viewer.role,
    simulated: viewer.simulated,
    team: viewer.team,
    packIds: allowed === "all" ? "all" : [...allowed],
  });
}
