import { Router, type IRouter } from "express";
import healthRouter from "./health";
import scansRouter from "./scans";
import configsRouter from "./configs";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(scansRouter);
router.use(configsRouter);
router.use(statsRouter);

export default router;
