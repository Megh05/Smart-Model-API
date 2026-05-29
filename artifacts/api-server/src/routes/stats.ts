import { Router, type IRouter } from "express";
import { sql, desc } from "drizzle-orm";
import { db, scansTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/stats/summary", async (_req, res): Promise<void> => {
  const [summary] = await db
    .select({
      totalScans: sql<number>`count(*)::int`,
      completedScans: sql<number>`count(*) filter (where status = 'completed')::int`,
      failedScans: sql<number>`count(*) filter (where status = 'failed')::int`,
      totalProfilesCounted: sql<number>`coalesce(sum(profile_count) filter (where status = 'completed'), 0)::int`,
      avgConfidence: sql<number>`coalesce(avg(confidence) filter (where status = 'completed'), 0)::float`,
      todayScans: sql<number>`count(*) filter (where created_at >= current_date)::int`,
    })
    .from(scansTable);

  res.json({
    totalScans: summary?.totalScans ?? 0,
    completedScans: summary?.completedScans ?? 0,
    failedScans: summary?.failedScans ?? 0,
    totalProfilesCounted: summary?.totalProfilesCounted ?? 0,
    avgConfidence: summary?.avgConfidence ?? 0,
    todayScans: summary?.todayScans ?? 0,
  });
});

router.get("/stats/recent", async (_req, res): Promise<void> => {
  const scans = await db
    .select()
    .from(scansTable)
    .orderBy(desc(scansTable.createdAt))
    .limit(10);

  res.json(scans);
});

export default router;
