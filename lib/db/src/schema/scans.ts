import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scansTable = pgTable("scans", {
  id: serial("id").primaryKey(),
  imageUrl: text("image_url"),
  imageBase64: text("image_base64"),
  status: text("status").notNull().default("pending"),
  profileCount: integer("profile_count"),
  profileType: text("profile_type"),
  confidence: real("confidence"),
  notes: text("notes"),
  aiAnalysis: text("ai_analysis"),
  configId: integer("config_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertScanSchema = createInsertSchema(scansTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scansTable.$inferSelect;
