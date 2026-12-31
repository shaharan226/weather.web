import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import citiesRoutes from "./routes/cities.routes";
import weatherRoutes from "./routes/weather.routes";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {

  res.status(200).json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/cities", citiesRoutes);
app.use("/api/weather", weatherRoutes);

// error middleware: har error ko 500 mein badalta hai
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;