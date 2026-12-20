import { getIdentity, requireIdentity, type VerifiedIdentity } from "../../cursor/identity";
import { buyerOwnerKey, readBuyerSession, rejectCrossSite } from "./auth";
import { canAccessPack } from "./entitlements";
import { getPack } from "./packs";
import type { Pack } from "./types";

export type Viewer = {
  role: "owner" | "buyer";
  owner: string;
  name: string;
  simulated: boolean;
  team: boolean;
  buyerId?: string;
};

export async function requireViewer(request: Request): Promise<Viewer | Response> {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;

  const buyer = await readBuyerSession(request);
  if (buyer) {
    return {
      role: "buyer",
      owner: buyerOwnerKey(buyer.id),
      name: buyer.email,
      simulated: false,
      team: false,
      buyerId: buyer.id,
    };
  }

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  return ownerViewer(identity);
}

export async function optionalViewer(request: Request): Promise<Viewer | null> {
  const buyer = await readBuyerSession(request);
  if (buyer) {
    return {
      role: "buyer",
      owner: buyerOwnerKey(buyer.id),
      name: buyer.email,
      simulated: false,
      team: false,
      buyerId: buyer.id,
    };
  }
  const identity = await getIdentity(request);
  if (!identity.verified) return null;
  return ownerViewer(identity);
}

export function ownerKey(viewer: Viewer): string {
  return viewer.owner;
}

export function viewerLabel(viewer: Viewer): string {
  return viewer.name || (viewer.role === "owner" ? "Signed-in teacher" : "Buyer");
}

export async function requireOwner(request: Request): Promise<Viewer | Response> {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  if (viewer.role !== "owner") return json({ error: "Owner access required." }, 403);
  return viewer;
}

export async function requirePack(viewer: Viewer, owner: string, packId: string): Promise<Pack | Response> {
  const allowed = await canAccessPack(viewer, packId);
  if (!allowed) return json({ error: "This Teachers Pay Teachers item is not on your account." }, 403);
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Pack not found." }, 404);
  return pack;
}

export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store", ...(headers ?? {}) },
  });
}

export function badRequest(message: string): Response {
  return json({ error: message }, 400);
}

function ownerViewer(identity: VerifiedIdentity): Viewer {
  const stage = identity.stage === "preview" ? "preview" : "production";
  const owner =
    identity.appVisibility === "team" ? `${stage}:team:${identity.teamId}` : `${stage}:user:${identity.sub}`;
  const name = identity.kind === "key" ? identity.name || "Team service" : identity.name || "Signed-in teacher";
  return {
    role: "owner",
    owner,
    name,
    simulated: identity.simulated,
    team: identity.appVisibility === "team",
  };
}
