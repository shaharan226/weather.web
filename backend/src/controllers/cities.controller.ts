import { Response, NextFunction } from "express";
import { z } from "zod";
import prisma from "../prisma";
import { AuthRequest } from "../middleware/auth.middleware";

const citySchema = z.object({
  name: z.string().min(1),
  country: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

const updateSchema = z.object({ name: z.string().min(1) });

export async function addCity(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const parsed = citySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid city data" });
    }
    const userId = req.userId as number;
    const { latitude, longitude } = parsed.data;

    const existing = await prisma.savedCity.findFirst({
      where: { userId, latitude, longitude },
    });
    if (existing) {
      return res.status(409).json({ error: "City already saved" });
    }

    const city = await prisma.savedCity.create({ data: { ...parsed.data, userId } });
    res.status(201).json(city);
  } catch (err) {
    next(err);
  }
}

export async function listCities(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const cities = await prisma.savedCity.findMany({
      where: { userId: req.userId as number },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(cities);
  } catch (err) {
    next(err);
  }
}

export async function updateCity(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const parsed = updateSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      return res.status(400).json({ error: "Invalid request" });
    }
    const result = await prisma.savedCity.updateMany({
      where: { id, userId: req.userId as number },
      data: { name: parsed.data.name },
    });
    if (result.count === 0) {
      return res.status(404).json({ error: "City not found" });
    }
    res.status(200).json({ message: "Updated" });
  } catch (err) {
    next(err);
  }
}

export async function deleteCity(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }
    const result = await prisma.savedCity.deleteMany({
      where: { id, userId: req.userId as number },
    });
    if (result.count === 0) {
      return res.status(404).json({ error: "City not found" });
    }
    res.status(200).json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
}