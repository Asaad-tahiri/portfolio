import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { portfolios } from "./portfolios";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id")
    .notNull()
    .references(() => portfolios.id, { onDelete: "cascade" }),
  photoUrl: text("photo_url"),
  email: text("email"),
  phone: text("phone"),
  location: text("location"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const profileTranslations = pgTable("profile_translations", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  locale: text("locale").notNull().default("fr"),
  fullName: text("full_name").notNull(),
  title: text("title").notNull(),
  bio: text("bio"),
  summary: text("summary"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
