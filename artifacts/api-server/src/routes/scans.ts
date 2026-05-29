import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, scansTable, detectionConfigsTable } from "@workspace/db";
import {
  CreateScanBody,
  GetScanParams,
  DeleteScanParams,
  AnalyzeScanParams,
  ListScansQueryParams,
} from "@workspace/api-zod";
import { countProfiles } from "../lib/gemini";

const router: IRouter = Router();

router.get("/scans", async (req, res): Promise<void> => {
  const query = ListScansQueryParams.safeParse(req.query);
  const limit = query.success ? (query.data.limit ?? 20) : 20;
  const offset = query.success ? (query.data.offset ?? 0) : 0;
  const status = query.success ? query.data.status : undefined;

  let dbQuery = db.select().from(scansTable).orderBy(desc(scansTable.createdAt)).limit(limit).offset(offset);

  if (status) {
    const scans = await db
      .select()
      .from(scansTable)
      .where(eq(scansTable.status, status))
      .orderBy(desc(scansTable.createdAt))
      .limit(limit)
      .offset(offset);
    res.json(scans);
    return;
  }

  const scans = await dbQuery;
  res.json(scans);
});

router.post("/scans", async (req, res): Promise<void> => {
  const parsed = CreateScanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [scan] = await db
    .insert(scansTable)
    .values({
      imageBase64: parsed.data.imageBase64,
      imageUrl: parsed.data.imageUrl,
      profileType: parsed.data.profileType,
      notes: parsed.data.notes,
      configId: parsed.data.configId,
      status: "pending",
    })
    .returning();

  res.status(201).json(scan);
});

router.get("/scans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetScanParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [scan] = await db.select().from(scansTable).where(eq(scansTable.id, params.data.id));
  if (!scan) {
    res.status(404).json({ error: "Scan not found" });
    return;
  }

  res.json(scan);
});

router.delete("/scans/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteScanParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [scan] = await db.delete(scansTable).where(eq(scansTable.id, params.data.id)).returning();
  if (!scan) {
    res.status(404).json({ error: "Scan not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/scans/:id/analyze", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AnalyzeScanParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [scan] = await db.select().from(scansTable).where(eq(scansTable.id, params.data.id));
  if (!scan) {
    res.status(404).json({ error: "Scan not found" });
    return;
  }

  if (!scan.imageBase64) {
    res.status(400).json({ error: "Scan has no image to analyse" });
    return;
  }

  // Mark as processing
  await db.update(scansTable).set({ status: "processing" }).where(eq(scansTable.id, scan.id));

  try {
    // Fetch config if attached
    let config = null;
    if (scan.configId) {
      const [cfg] = await db
        .select()
        .from(detectionConfigsTable)
        .where(eq(detectionConfigsTable.id, scan.configId));
      config = cfg;
    }

    const result = await countProfiles(scan.imageBase64, {
      profileType: scan.profileType ?? config?.profileType ?? undefined,
      sensitivity: config?.sensitivity ?? 0.7,
      extraPrompt: config?.extraPrompt ?? undefined,
    });

    const [updated] = await db
      .update(scansTable)
      .set({
        status: "completed",
        profileCount: result.profileCount,
        confidence: result.confidence,
        profileType: result.profileType,
        aiAnalysis: result.analysis,
      })
      .where(eq(scansTable.id, scan.id))
      .returning();

    res.json(updated);
  } catch (err) {
    req.log.error({ err }, "AI analysis failed");
    const [updated] = await db
      .update(scansTable)
      .set({ status: "failed" })
      .where(eq(scansTable.id, scan.id))
      .returning();
    res.json(updated);
  }
});

export default router;
