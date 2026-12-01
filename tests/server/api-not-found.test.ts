import * as h3 from "h3";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import apiNotFound from "../../server/api/[...]";

// Même routage qu'en vrai : une route précise, l'adresse /api/ inconnue,
// et tout à la fin le rendu des pages (coûteux, à ne jamais lancer ici).
const renderPage = vi.fn(() => "<html>");
let server: Server;
let base: string;

beforeAll(async () => {
  const router = h3.createRouter({ preemptive: true });
  router.get("/api/photos/:page", h3.defineEventHandler(() => "photos"));
  router.use("/api/**", apiNotFound);
  router.use("/**", h3.defineEventHandler(renderPage));
  const app = h3.createApp();
  app.use(router);
  server = createServer(h3.toNodeListener(app)).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
});

describe("adresse /api/ inconnue", () => {
  it.each([
    ["GET", "/api/chat"],
    ["POST", "/api/chat"],
    ["GET", "/api/photos/mariages/inconnu"],
    ["POST", "/api/photos/mariages"],
  ])("%s %s : 404 sans rendu de page", async (method, path) => {
    const res = await fetch(base + path, {
      method,
      headers: { accept: "text/html" },
    });
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toContain("application/json");
    expect(renderPage).not.toHaveBeenCalled();
  });

  it("laisse passer les vraies routes", async () => {
    const res = await fetch(`${base}/api/photos/mariages`);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("photos");
  });
});
