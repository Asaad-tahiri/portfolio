import { db } from "@/database/client";
import { contactMessages, portfolios } from "@/database/schema";
import { eq } from "drizzle-orm";

export async function createContactMessage(data: {
  portfolioId: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  ipAddress?: string;
}) {
  const result = await db
    .insert(contactMessages)
    .values({
      ...data,
      status: "unread",
    })
    .returning({ id: contactMessages.id });

  return result[0];
}

export async function getDefaultPortfolioId() {
  const result = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .limit(1);

  return result[0]?.id ?? null;
}
