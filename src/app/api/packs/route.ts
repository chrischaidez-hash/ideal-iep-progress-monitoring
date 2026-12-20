import { entitledPackIds } from "@/lib/entitlements";
import { listPacks, packSummary } from "@/lib/packs";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { listAssignments, listAttempts, latestByProbe } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const url = new URL(request.url);
  const domain = url.searchParams.get("domain") ?? "";
  const grade = url.searchParams.get("grade") ?? "";
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const studentId = url.searchParams.get("studentId") ?? "";
  const category = url.searchParams.get("category") ?? "";

  const allowed = await entitledPackIds(viewer);
  const packs = (await listPacks(owner)).filter((pack) => allowed === "all" || allowed.has(pack.packId));
  const filtered = packs.filter((pack) => {
    if (category && (pack.category ?? "iep") !== category) return false;
    if (domain && pack.domainGroup !== domain && pack.domain !== domain) return false;
    if (grade && pack.gradeBand !== grade) return false;
    if (!query) return true;
    const hay = `${pack.packId} ${pack.shortTitle} ${pack.skillTarget} ${pack.domain} ${pack.gradeBand} ${pack.keywords} ${pack.deidentifiedGoal} ${pack.tptId ?? ""}`.toLowerCase();
    return hay.includes(query);
  });

  let completion: Record<string, number[]> = {};
  if (studentId) {
    const assignments = await listAssignments(owner, studentId);
    const attempts = await listAttempts(owner);
    completion = Object.fromEntries(
      assignments.map((assignment) => {
        const done = latestByProbe(attempts.filter((attempt) => attempt.assignment_id === assignment.id)).map(
          (attempt) => attempt.probe_number,
        );
        return [assignment.pack_id, done];
      }),
    );
  }

  return json({
    packs: filtered.map((pack) => ({
      ...packSummary(pack),
      completedProbes: completion[pack.packId] ?? [],
    })),
    domains: [...new Set(packs.map((pack) => pack.domainGroup))],
    grades: [...new Set(packs.map((pack) => pack.gradeBand))].sort(),
    wave2: [],
    totalPacks: packs.length,
    totalProbes: packs.reduce((sum, pack) => sum + pack.probes.length, 0),
    role: viewer.role,
  });
}
