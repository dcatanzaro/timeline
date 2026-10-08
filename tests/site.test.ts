import assert from "node:assert/strict";
import { test } from "node:test";
import { getSiteUrl } from "../lib/site";

test("SEO usa el origen configurado y nunca inventa un dominio", () => {
  const previousSite = process.env.SITE_URL;
  const previousVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  try {
    delete process.env.SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    assert.equal(getSiteUrl(), undefined);
    process.env.SITE_URL = "https://timeline.example.test/some-path";
    assert.equal(getSiteUrl()?.href, "https://timeline.example.test/");
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "production.example.test";
    assert.equal(getSiteUrl()?.hostname, "timeline.example.test");
    delete process.env.SITE_URL;
    assert.equal(getSiteUrl()?.href, "https://production.example.test/");
    process.env.SITE_URL = "file:///secret";
    assert.throws(() => getSiteUrl(), /HTTP/);
  } finally {
    if (previousSite === undefined) delete process.env.SITE_URL;
    else process.env.SITE_URL = previousSite;
    if (previousVercel === undefined) delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    else process.env.VERCEL_PROJECT_PRODUCTION_URL = previousVercel;
  }
});
