import { Router } from "express";
import { projectController } from "../container";

const router = Router();

router.get("/", (_, res) => res.send("API is running"));
router.get("/build-feed", (_, res) => projectController.buildFeed(res));


export default router;
