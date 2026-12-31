
import request from "supertest";
import { expect, afterAll, describe, it } from "@jest/globals";
import app from "../src/app";
import prisma from "../src/prisma";

const email = `weather_${Date.now()}@example.com`;
const password = "abc12345";
const agent = request.agent(app);

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe("Weather API", () => {
  it("blocks access without login", async () => {
    const res = await request(app).get("/api/weather/1");
    expect(res.status).toBe(401);
  });

  it("rejects invalid city ID", async () => {
    const res = await request(app).get("/api/weather/abc");
    expect(res.status).toBe(401);
  });

  it("returns 404 for a city not saved by the logged-in user", async () => {
    await agent.post("/api/auth/register").send({ email, password });
    await agent.post("/api/auth/login").send({ email, password });

    const res = await agent.get("/api/weather/99999999");
    expect(res.status).toBe(404);
  });
});
