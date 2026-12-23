import assert from "node:assert/strict";
import test from "node:test";
import { fetchAtsJson } from "./ats-http.ts";

const url = "https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true";

test("identifies network block pages even when returned with HTTP 200", async (t) => {
  for (const status of [503, 200]) {
    t.mock.method(globalThis, "fetch", async () =>
      new Response(
        "<html><title>Website Access Blocked &mdash; UWM</title></html>",
        { status, headers: { "content-type": "text/html; charset=UTF-8" } },
      ),
    );

    await assert.rejects(fetchAtsJson(url, "Greenhouse", "Stripe"), {
      message: `Greenhouse request for Stripe blocked by the network access policy (HTTP ${status}). Ask your network administrator to approve access to boards-api.greenhouse.io.`,
    });
    t.mock.restoreAll();
  }
});

test("preserves HTTP errors for actual provider failures", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("Service Unavailable", { status: 503 }),
  );

  await assert.rejects(fetchAtsJson(url, "Greenhouse", "Stripe"), {
    message: "Greenhouse HTTP 503 for Stripe",
  });
});

test("rejects unexpected HTML rather than attempting to parse it as JSON", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("<html>Sign in</html>", {
      headers: { "content-type": "text/html" },
    }),
  );

  await assert.rejects(fetchAtsJson(url, "Greenhouse", "Stripe"), {
    message:
      "Greenhouse returned HTML instead of JSON for Stripe; check network access to boards-api.greenhouse.io.",
  });
});

test("returns successful JSON feeds unchanged, including empty feeds", async (t) => {
  for (const payload of [{ jobs: [{ id: 123, title: "Engineer" }] }, []]) {
    t.mock.method(globalThis, "fetch", async () => Response.json(payload));
    assert.deepEqual(await fetchAtsJson(url, "Greenhouse", "Stripe"), payload);
    t.mock.restoreAll();
  }
});
