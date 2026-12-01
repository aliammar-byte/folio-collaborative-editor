import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, revisions } from "@/db/schema";
import { canEditDocument } from "@/lib/document-permissions";
import { apiError, canAccess, readDemoUser } from "@/lib/documents";

export async function GET(request: Request) {
  const userId = readDemoUser(request);
  const documentId = new URL(request.url).searchParams.get("documentId");
  if (!userId || !documentId) return Response.json({ error: "Invalid request." }, { status: 400 });
  try {
    if (!(await canAccess(documentId, userId))) return Response.json({ error: "Document not found." }, { status: 404 });
    const rows = await getDb().select().from(revisions).where(eq(revisions.documentId, documentId)).orderBy(desc(revisions.id)).limit(20);
    return Response.json({ revisions: rows });
  } catch (error) {
    return apiError(error);
  }
}

const restoreSchema = z.object({ documentId: z.string().min(1), revisionId: z.number().int().positive() });

export async function POST(request: Request) {
  const userId = readDemoUser(request);
  const parsed = restoreSchema.safeParse(await request.json());
  if (!userId || !parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  try {
    const access = await canAccess(parsed.data.documentId, userId);
    if (!access) return Response.json({ error: "Document not found." }, { status: 404 });
    if (!canEditDocument(access.ownerId, userId)) {
      return Response.json({ error: "Only the owner can restore a version." }, { status: 403 });
    }
    const db = getDb();
    const [revision] = await db.select().from(revisions).where(eq(revisions.id, parsed.data.revisionId)).limit(1);
    if (!revision || revision.documentId !== parsed.data.documentId) return Response.json({ error: "Revision not found." }, { status: 404 });
    const updatedAt = new Date().toISOString();
    const [document] = await db.update(documents).set({ title: revision.title, content: revision.content, updatedAt }).where(eq(documents.id, parsed.data.documentId)).returning();
    await db.insert(revisions).values({ documentId: document.id, title: document.title, content: document.content, authorId: userId });
    return Response.json({ document });
  } catch (error) {
    return apiError(error);
  }
}
