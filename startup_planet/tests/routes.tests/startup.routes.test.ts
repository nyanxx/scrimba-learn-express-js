import { describe, expect, it } from '@jest/globals';
import request from "supertest";
import app from "../../src/app";

describe("Startup Queries GET /api", () => {
    it("Should get the 'GreenGrid Energy' object.", async () => {
        const res = await request(app).get("/api?industry=renewable%20energy&country=germany&has_mvp=true")
        expect(res.status).toBe(200)
        expect(res.body).toEqual({ query: { industry: "renewable energy", country: "germany", has_mvp: "true" } });
    })

    it("Should not get any object", async () => {
        const res = await request(app).get("/api?industry=renewable%20energy&country=germany&has_mvp=false")
        expect(res.status).toBe(200)
        expect(res.body).toEqual({ query: { industry: "renewable energy", country: "germany", has_mvp: "false" } });
    })

    it("Should get for objects with IDs 3, 22, 26, 29", async () => {
        const res = await request(app).get("/api?continent=asia&is_seeking_funding=true&has_mvp=true")
        expect(res.status).toBe(200)
        expect(res.body).toEqual({ query: { continent: "asia", is_seeking_funding: "true", has_mvp: "true" } });
    })
})
