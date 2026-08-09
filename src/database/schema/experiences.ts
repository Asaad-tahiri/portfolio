import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { portfolios } from "./portfolios";

export const experiences = pgTable("experiences", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id")
    .notNull()
    .references(() => portfolios.id, { onDelete: "cascade" }),
  company: text("company").notNull(),
  companyUrl: text("company_url"),
  companyLogo: text("company_logo"),
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const experienceTranslations = pgTable("experience_translations", {
  id: uuid("id").primaryKey().defaultRandom(),
  experienceId: uuid("experience_id")
    .notNull()
    .references(() => experiences.id, { onDelete: "cascade" }),
  locale: text("locale").notNull().default("fr"),
  role: text("role").notNull(),
  description: text("description"),
  achievements: text("achievements"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
