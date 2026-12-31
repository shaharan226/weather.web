import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getCityWeather } from "../controllers/weather.controller";

const router = Router();

router.get("/:id", requireAuth, getCityWeather);

export default router;