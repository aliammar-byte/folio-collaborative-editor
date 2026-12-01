import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, shares } from "@/db/schema";
import { isDemoUser } from "@/lib/demo-users";
import { apiError, readDemoUser } from "@/lib/documents";

const schema = z.object({ documentId: z.string().min(1), userId: z.string().refine(isDemoUser) });

export async function POST(request: Request) {
  const ownerId = readDemoUser(request);
  if (!ownerId) return Response.json({ error: "Choose a valid demo user." }, { status: 401 });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return Response.json({ error: "Select a valid teammate." }, { status: 400 });
  if (parsed.data.userId === ownerId) return Response.json({ error: "You already own this document." }, { status: 400 });
  try {
    const db = getDb();
    const [document] = await db.select({ ownerId: documents.ownerId }).from(documents).where(eq(documents.id, parsed.data.documentId)).limit(1);
    if (!document || document.ownerId !== ownerId) return Response.json({ error: "Only the owner can share this document." }, { status: 403 });
    await db.insert(shares).values(parsed.data).onConflictDoNothing();
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
