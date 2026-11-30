/**
 * Cron routes run on the production database, on every deployment (demo
 * included). Without a configured CRON_SECRET they must refuse everyone.
 * Only the database and the emails are replaced, to prove they stay untouched.
 */
import { readdirSync } from "fs";
import { join } from "path";
import * as h3 from "h3";
import type { H3Event } from "h3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { from, sendFollowupReminders } = vi.hoisted(() => ({
  from: vi.fn(),
  sendFollowupReminders: vi.fn(),
}));

vi.mock("~/server/utils/supabase", () => ({ getSupabase: () => ({ from }) }));
vi.mock("~/server/utils/followup-reminders", () => ({
  sendFollowupReminders,
}));

// Auto-imported by Nitro, absent from Vitest.
vi.stubGlobal("defineEventHandler", h3.defineEventHandler);
vi.stubGlobal("getRequestHeader", h3.getRequestHeader);
vi.stubGlobal("createError", h3.createError);

const CRON_DIR = "server/api/cron";
const routes = readdirSync(join(process.cwd(), CRON_DIR)).map((file) =>
  file.replace(/\.ts$/, ""),
);

async function call(route: string, authorization?: string) {
  const { default: handler } = await import(
    `../../server/api/cron/${route}.ts`
  );
  const event = {
    node: { req: { headers: authorization ? { authorization } : {} } },
  } as unknown as H3Event;
  return handler(event);
}

/** Supabase query whose every filter returns itself. */
function emptyQuery() {
  const result = { data: [], count: 0, error: null };
  const query: Record<string, unknown> = {
    then: (resolve: (value: unknown) => unknown) => resolve(result),
  };
  for (const method of ["select", "update", "eq", "not", "lt"]) {
    query[method] = () => query;
  }
  return query;
}

describe("cron routes", () => {
  beforeEach(() => {
    from.mockReset().mockImplementation(emptyQuery);
    sendFollowupReminders
      .mockReset()
      .mockResolvedValue({ sent: 0, skipped: null });
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("are found", () => {
    expect(routes.length).toBeGreaterThan(0);
  });

  describe.each(routes)("%s", (route) => {
    async function expectRefused(authorization?: string) {
      await expect(call(route, authorization)).rejects.toMatchObject({
        statusCode: 401,
      });
      expect(from).not.toHaveBeenCalled();
      expect(sendFollowupReminders).not.toHaveBeenCalled();
    }

    it("refuses an anonymous call when no secret is configured", async () => {
      vi.stubEnv("CRON_SECRET", "");
      await expectRefused();
    });

    it("refuses an empty bearer when no secret is configured", async () => {
      vi.stubEnv("CRON_SECRET", "");
      await expectRefused("Bearer ");
    });

    it("refuses 'undefined' when the variable is missing", async () => {
      vi.stubEnv("CRON_SECRET", undefined);
      await expectRefused("Bearer undefined");
    });

    it("refuses an anonymous call when a secret is configured", async () => {
      vi.stubEnv("CRON_SECRET", "test-secret");
      await expectRefused();
    });

    it("refuses a wrong secret", async () => {
      vi.stubEnv("CRON_SECRET", "test-secret");
      await expectRefused("Bearer wrong-secret");
    });

    it("runs with the right secret", async () => {
      vi.stubEnv("CRON_SECRET", "test-secret");
      await expect(call(route, "Bearer test-secret")).resolves.toMatchObject({
        success: true,
      });
      expect(from).toHaveBeenCalled();
    });
  });
});
