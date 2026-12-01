import { and, desc, eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, shares } from "@/db/schema";
import { isDemoUser, type DemoUserId } from "@/lib/demo-users";

export function readDemoUser(request: Request): DemoUserId | null {
  const userId = request.headers.get("x-demo-user");
  return isDemoUser(userId) ? userId : null;
}

export async function canAccess(documentId: string, userId: DemoUserId) {
  const db = getDb();
  const [row] = await db
    .select({ id: documents.id, ownerId: documents.ownerId })
    .from(documents)
    .leftJoin(shares, eq(shares.documentId, documents.id))
    .where(
      and(
        eq(documents.id, documentId),
        or(eq(documents.ownerId, userId), eq(shares.userId, userId)),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function listDocuments(userId: DemoUserId) {
  const db = getDb();
  return db
    .select({
      id: documents.id,
      title: documents.title,
      content: documents.content,
      ownerId: documents.ownerId,
      createdAt: documents.createdAt,
      updatedAt: documents.updatedAt,
    })
    .from(documents)
    .leftJoin(shares, eq(shares.documentId, documents.id))
    .where(or(eq(documents.ownerId, userId), eq(shares.userId, userId)))
    .groupBy(documents.id)
    .orderBy(desc(documents.updatedAt));
}

export function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  return Response.json({ error: message }, { status: 500 });
}
