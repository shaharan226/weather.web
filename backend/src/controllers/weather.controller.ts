import { Response, NextFunction } from "express";
import prisma from "../prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export async function getCityWeather(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid id" });
    }

    const city = await prisma.savedCity.findFirst({
      where: { id, userId: req.userId as number },
    });
    if (!city) {
      return res.status(404).json({ error: "City not found" });
    }

    const { latitude, longitude } = city;
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` +
      `&timezone=auto&forecast_days=5`;
    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}` +
      `&current=us_aqi,pm10,pm2_5&timezone=auto`;

    const [weatherRes, airRes] = await Promise.all([fetch(weatherUrl), fetch(airUrl)]);
    if (!weatherRes.ok || !airRes.ok) {
      return res.status(502).json({ error: "Weather service unavailable" });
    }

    const weather = await weatherRes.json();
    const air = await airRes.json();

    res.status(200).json({
      city: { id: city.id, name: city.name, country: city.country },
      weather: { current: weather.current, daily: weather.daily },
      airQuality: air.current,
    });
  } catch (err) {
    next(err);
  }
}