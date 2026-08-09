import { db } from "@/database/client";
import { contactMessages } from "@/database/schema";
import { desc, eq, sql } from "drizzle-orm";

export type ContactMessageFilter = "all" | "unread" | "read" | "archived";

export async function getContactMessages(filter: ContactMessageFilter = "all") {
  const query = db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt));

  if (filter !== "all") {
    return query.where(eq(contactMessages.status, filter));
  }

  return query;
}

export async function getContactMessageById(id: string) {
  const result = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, id))
    .limit(1);

  return result[0] ?? null;
}

export async function getUnreadCount() {
  const result = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(contactMessages)
    .where(eq(contactMessages.status, "unread"));

  return result[0]?.count ?? 0;
}
