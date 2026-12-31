import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { addCity, listCities, updateCity, deleteCity } from "../controllers/cities.controller";

const router = Router();

router.use(requireAuth);
router.get("/", listCities);
router.post("/", addCity);
router.put("/:id", updateCity);
router.delete("/:id", deleteCity);

export default router;