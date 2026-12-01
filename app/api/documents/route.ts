import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, revisions } from "@/db/schema";
import { canEditDocument } from "@/lib/document-permissions";
import { apiError, canAccess, listDocuments, readDemoUser } from "@/lib/documents";

const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().max(500_000).default("<p></p>"),
});

const updateSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  content: z.string().max(500_000),
});

export async function GET(request: Request) {
  const userId = readDemoUser(request);
  if (!userId) return Response.json({ error: "Choose a valid demo user." }, { status: 401 });
  try {
    return Response.json({ documents: await listDocuments(userId) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  const userId = readDemoUser(request);
  if (!userId) return Response.json({ error: "Choose a valid demo user." }, { status: 401 });
  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  try {
    const db = getDb();
    const id = crypto.randomUUID();
    const [document] = await db.insert(documents).values({ id, ownerId: userId, ...parsed.data }).returning();
    await db.insert(revisions).values({ documentId: id, authorId: userId, ...parsed.data });
    return Response.json({ document }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  const userId = readDemoUser(request);
  if (!userId) return Response.json({ error: "Choose a valid demo user." }, { status: 401 });
  const parsed = updateSchema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  try {
    const access = await canAccess(parsed.data.id, userId);
    if (!access) return Response.json({ error: "Document not found." }, { status: 404 });
    if (!canEditDocument(access.ownerId, userId)) {
      return Response.json({ error: "Only the owner can edit this document." }, { status: 403 });
    }
    const db = getDb();
    const [existing] = await db.select().from(documents).where(eq(documents.id, parsed.data.id)).limit(1);
    if (!existing) return Response.json({ error: "Document not found." }, { status: 404 });
    const changed = existing.title !== parsed.data.title || existing.content !== parsed.data.content;
    const updatedAt = new Date().toISOString();
    const [document] = await db
      .update(documents)
      .set({ title: parsed.data.title, content: parsed.data.content, updatedAt })
      .where(eq(documents.id, parsed.data.id))
      .returning();
    if (changed) await db.insert(revisions).values({ documentId: parsed.data.id, title: parsed.data.title, content: parsed.data.content, authorId: userId });
    return Response.json({ document });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: Request) {
  const userId = readDemoUser(request);
  if (!userId) return Response.json({ error: "Choose a valid demo user." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Document id is required." }, { status: 400 });
  try {
    const db = getDb();
    const result = await db.delete(documents).where(and(eq(documents.id, id), eq(documents.ownerId, userId))).returning({ id: documents.id });
    if (!result.length) return Response.json({ error: "Only the owner can delete this document." }, { status: 403 });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
