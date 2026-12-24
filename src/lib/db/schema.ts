import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { ProjectStatus } from "@/lib/projectOptions";
import type { MediaType } from "@/types";

// Works and experiments are deliberately two separate tables with the same
// shape: each has its own list, admin section and public pages, and the two
// can grow different fields later without touching each other.
const projectColumns = () => ({
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  status: text("status").$type<ProjectStatus>().notNull().default("published"),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  // Optional case-study sections shown under the description on work pages:
  // how the work was approached, what was made, what changed for the client.
  strategy: text("strategy").notNull().default(""),
  result: text("result").notNull().default(""),
  impact: text("impact").notNull().default(""),
  year: text("year").notNull().default(""),
  projectType: text("project_type").notNull().default(""),
  url: text("url").notNull().default(""),
  role: text("role").notNull().default(""),
  // Optional: set when someone else designed / built part of the project.
  designer: text("designer").notNull().default(""),
  developer: text("developer").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  imageAlt: text("image_alt").notNull().default(""),
  gallery: jsonb("gallery").$type<MediaType[]>().notNull().default([]),
  horizontal: boolean("horizontal").notNull().default(false),
  sortOrder: integer("sort_order").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Taking the name as a plain string keeps both tables the same TypeScript
// type, so one collection implementation serves either without a cast.
const projectTable = (name: string) => pgTable(name, projectColumns());

export const projects = projectTable("projects");
export const experiments = projectTable("experiments");

export interface AboutContent {
  paragraphs: string[];
  portrait: MediaType;
}

export interface SiteLinks {
  linkedin: string;
  instagram: string;
  behance: string;
  email: string;
}

export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey(),
  content: jsonb("content").notNull().$type<AboutContent | SiteLinks>(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// One row, raised by database triggers on every change to the tables above
// (see migration 0012), so an edit made straight in the database counts as
// much as one made in the admin. Open pages watch it to know when to update.
export const contentVersion = pgTable("content_version", {
  id: integer("id").primaryKey().default(1),
  version: bigint("version", { mode: "number" }).notNull().default(1),
});
