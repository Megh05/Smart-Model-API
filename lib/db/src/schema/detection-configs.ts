import { pgTable, text, serial, timestamp, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const detectionConfigsTable = pgTable("detection_configs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  profileType: text("profile_type"),
  sensitivity: real("sensitivity").notNull().default(0.7),
  minConfidence: real("min_confidence").notNull().default(0.6),
  extraPrompt: text("extra_prompt"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDetectionConfigSchema = createInsertSchema(detectionConfigsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDetectionConfig = z.infer<typeof insertDetectionConfigSchema>;
export type DetectionConfig = typeof detectionConfigsTable.$inferSelect;
