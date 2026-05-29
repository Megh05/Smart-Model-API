import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, detectionConfigsTable } from "@workspace/db";
import {
  CreateConfigBody,
  GetConfigParams,
  UpdateConfigParams,
  UpdateConfigBody,
  DeleteConfigParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/configs", async (_req, res): Promise<void> => {
  const configs = await db.select().from(detectionConfigsTable).orderBy(detectionConfigsTable.createdAt);
  res.json(configs);
});

router.post("/configs", async (req, res): Promise<void> => {
  const parsed = CreateConfigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // If setting as default, unset all others first
  if (parsed.data.isDefault) {
    await db.update(detectionConfigsTable).set({ isDefault: false });
  }

  const [config] = await db.insert(detectionConfigsTable).values(parsed.data).returning();
  res.status(201).json(config);
});

router.get("/configs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetConfigParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [config] = await db
    .select()
    .from(detectionConfigsTable)
    .where(eq(detectionConfigsTable.id, params.data.id));
  if (!config) {
    res.status(404).json({ error: "Config not found" });
    return;
  }

  res.json(config);
});

router.patch("/configs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateConfigParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateConfigBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.isDefault) {
    await db.update(detectionConfigsTable).set({ isDefault: false });
  }

  const [config] = await db
    .update(detectionConfigsTable)
    .set(parsed.data)
    .where(eq(detectionConfigsTable.id, params.data.id))
    .returning();

  if (!config) {
    res.status(404).json({ error: "Config not found" });
    return;
  }

  res.json(config);
});

router.delete("/configs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteConfigParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [config] = await db
    .delete(detectionConfigsTable)
    .where(eq(detectionConfigsTable.id, params.data.id))
    .returning();

  if (!config) {
    res.status(404).json({ error: "Config not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
