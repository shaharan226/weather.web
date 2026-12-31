import request from "supertest";
import app from "../src/app";
import prisma from "../src/prisma";

const email = `jest_${Date.now()}@example.com`;
const password = "abc12345";
const agent = request.agent(app);

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

describe("Health", () => {
  it("returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("Auth", () => {
  it("rejects invalid register input", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "bad", password: "1" });
    expect(res.status).toBe(400);
  });

  it("registers a user", async () => {
    const res = await request(app).post("/api/auth/register").send({ email, password });
    expect(res.status).toBe(201);
    expect(res.body.email).toBe(email);
  });

  it("rejects duplicate email", async () => {
    const res = await request(app).post("/api/auth/register").send({ email, password });
    expect(res.status).toBe(409);
  });

  it("rejects wrong password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email, password: "wrongpass" });
    expect(res.status).toBe(401);
  });

  it("logs in and sets cookie", async () => {
    const res = await agent.post("/api/auth/login").send({ email, password });
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeDefined();
  });
});

describe("Cities (protected)", () => {
  it("blocks access without login", async () => {
    const res = await request(app).get("/api/cities");
    expect(res.status).toBe(401);
  });

  it("adds, lists and deletes a city", async () => {
    const add = await agent
      .post("/api/cities")
      .send({ name: "Pune", country: "India", latitude: 18.52, longitude: 73.85 });
    expect(add.status).toBe(201);

    const dup = await agent
      .post("/api/cities")
      .send({ name: "Pune", country: "India", latitude: 18.52, longitude: 73.85 });
    expect(dup.status).toBe(409);

    const list = await agent.get("/api/cities");
    expect(list.status).toBe(200);
    expect(list.body.length).toBe(1);

    const del = await agent.delete(`/api/cities/${add.body.id}`);
    expect(del.status).toBe(200);
  });

  it("rejects invalid city data", async () => {
    const res = await agent.post("/api/cities").send({ name: "", latitude: 999, longitude: 0 });
    expect(res.status).toBe(400);
  });
});