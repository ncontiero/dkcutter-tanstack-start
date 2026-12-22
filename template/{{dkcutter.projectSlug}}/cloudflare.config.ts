{%- set hasSecrets = dkcutter.useDatabase or dkcutter.useSentry or dkcutter.authProvider != "none" -%}
import { {% if hasSecrets %}bindings, {% endif %}defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "{{ dkcutter.projectSlug|replace('@', '')|replace('_', '-') }}",
    compatibilityDate: "2026-12-16",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "{{ './src/worker.ts' if dkcutter.useSentry else ('./src/server.ts' if dkcutter.useParaglideJs else '@tanstack/react-start/server-entry') }}",
{%- if hasSecrets %}
    // The `server` variables of `src/env.ts`. The Worker only receives the ones declared here.
    env: {
{%- if dkcutter.useDatabase %}
      DATABASE_URL: bindings.secret(),
{%- endif %}
{%- if dkcutter.useSentry %}
      SENTRY_AUTH_TOKEN: bindings.secret(),
{%- endif %}
{%- if dkcutter.authProvider == "clerk" %}
      CLERK_SECRET_KEY: bindings.secret(),
{%- elif dkcutter.authProvider == "betterAuth" %}
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.secret(),
{%- endif %}
    },
{%- endif %}
  },
});
