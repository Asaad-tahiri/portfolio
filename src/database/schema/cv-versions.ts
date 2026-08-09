import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { portfolios } from "./portfolios";

export const cvVersions = pgTable("cv_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id")
    .notNull()
    .references(() => portfolios.id, { onDelete: "cascade" }),
  fileUrl: text("file_url").notNull(),
  contentHash: text("content_hash").notNull(),
  locale: text("locale").notNull().default("fr"),
  status: text("status").notNull().default("generated"),
  generatedAt: timestamp("generated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
