import { handleGatewayRequest, type AppBinding } from "../../src/lib/cloudflare/gateway";
import type { PageManifest } from "../../src/lib/cloudflare/gatewayPages";
import { runScheduledHealth, WRITE_PROBE_CRON } from "../../src/lib/cloudflare/healthCron";
// Written by scripts/cf-static-page-cache.mjs, which `npm run cf:deploy` runs before deploying this Worker.
import manifest from "./pages.json";

interface Env {
  APP: AppBinding;
  APP_LOCALE_DECIDED: AppBinding;
  HEALTHCHECK_TOKEN?: string;
  GITHUB_STATUS_TOKEN?: string;
}

interface WaitUntil {
  waitUntil(promise: Promise<unknown>): void;
}

const gateway = {
  fetch(request: Request, env: Env, ctx: WaitUntil): Promise<Response> {
    const pages = { manifest: manifest as PageManifest, files: env.APP, cache: caches.default };
    return handleGatewayRequest(request, { app: env.APP, englishApp: env.APP_LOCALE_DECIDED, pages }, ctx);
  },

  // Production health: every 10 minutes, plus a daily run that also writes a probe row (docs/critical-features.md).
  scheduled(controller: { cron: string }, env: Env, ctx: WaitUntil): void {
    ctx.waitUntil(
      runScheduledHealth({
        app: env.APP,
        healthToken: env.HEALTHCHECK_TOKEN,
        githubToken: env.GITHUB_STATUS_TOKEN,
        repo: "bingcheng45/memory-chess",
        write: controller.cron === WRITE_PROBE_CRON,
      }).then((outcome) => {
        if (outcome.posted && outcome.state === "success") console.log(`production-health ${outcome.commit}: ${outcome.description}`);
        else console.error(`production-health: ${outcome.posted ? `${outcome.commit}: ${outcome.description}` : outcome.reason}`);
      }),
    );
  },
};

export default gateway;
