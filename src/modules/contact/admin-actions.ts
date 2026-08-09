'use server';

import { db } from "@/database/client";
import { contactMessages } from "@/database/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function markAsRead(formData: FormData) {
  const id = formData.get("id") as string;

  await db
    .update(contactMessages)
    .set({ status: "read", updatedAt: new Date() })
    .where(eq(contactMessages.id, id));

  revalidatePath("/admin/messages");
  return { success: true };
}

export async function archiveMessage(formData: FormData) {
  const id = formData.get("id") as string;

  await db
    .update(contactMessages)
    .set({ status: "archived", updatedAt: new Date() })
    .where(eq(contactMessages.id, id));

  revalidatePath("/admin/messages");
  return { success: true };
}

export async function deleteMessage(formData: FormData) {
  const id = formData.get("id") as string;

  await db
    .delete(contactMessages)
    .where(eq(contactMessages.id, id));

  revalidatePath("/admin/messages");
  return { success: true };
}

export async function markAllAsRead(_formData: FormData) {
  await db
    .update(contactMessages)
    .set({ status: "read", updatedAt: new Date() })
    .where(eq(contactMessages.status, "unread"));

  revalidatePath("/admin/messages");
  return { success: true };
}
