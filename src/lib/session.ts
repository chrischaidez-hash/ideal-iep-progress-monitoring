import { requireIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function requireViewer(request: Request): Promise<VerifiedIdentity | Response> {
  return requireIdentity(request);
}

export function ownerKey(identity: VerifiedIdentity): string {
  const stage = identity.stage === "preview" ? "preview" : "production";
  if (identity.appVisibility === "team") {
    return `${stage}:team:${identity.teamId}`;
  }
  return `${stage}:user:${identity.sub}`;
}

export function viewerLabel(identity: VerifiedIdentity): string {
  if (identity.kind === "key") return identity.name || "Team service";
  return identity.name || "Signed-in teacher";
}

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function badRequest(message: string): Response {
  return json({ error: message }, 400);
}
