{% if dkcutter.useSentry and dkcutter.useNetlify -%}
// Netlify Functions can't preload it with `--import`, so Sentry is initialized here.
// It must be the first import.
import "../instrument.server.mjs";
{% endif -%}
{% if dkcutter.useSentry -%}
import {
  handleTunnelRequestIfMatched,
  wrapFetchWithSentry,
} from "@sentry/tanstackstart-react";
{% endif -%}
{% if dkcutter.useSentry -%}
import handler, {
  type ServerEntry,
  createServerEntry,
} from "@tanstack/react-start/server-entry";
{%- else -%}
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
{%- endif %}
{%- if dkcutter.useParaglideJs %}
import { paraglideMiddleware } from "./paraglide/server.js";
{%- endif %}

{%- if dkcutter.useSentry %}

declare global {
  interface ImportMetaEnv {
    readonly VITE_SENTRY_DSN?: string;
  }
}

// Inlined by Vite at build time, so it's available on every deploy target.
const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
{%- endif %}

// eslint-disable-next-line import/no-default-export
{%- if dkcutter.useSentry %}
export default createServerEntry(
  wrapFetchWithSentry({
    {{ "async " if dkcutter.useEslintWithType }}fetch(request, opts?: Parameters<ServerEntry["fetch"]>[1]) {
      // Forward the events the browser sends through the tunnel (`tunnel: true`) to Sentry.
      const tunnelResponse = sentryDsn
        ? handleTunnelRequestIfMatched(request, { allowedDsns: [sentryDsn] })
        : undefined;
      if (tunnelResponse) return tunnelResponse;

{%- if dkcutter.useParaglideJs %}
      const resolve = {{ "async " if dkcutter.useEslintWithType }}() => handler.fetch(request, opts);
      return paraglideMiddleware(request, resolve);
{%- else %}
      return handler.fetch(request, opts);
{%- endif %}
    },
  }),
);
{%- elif dkcutter.useParaglideJs %}
export default createServerEntry({
  {{ "async " if dkcutter.useEslintWithType }}fetch(request, opts) {
    const resolve = {{ "async " if dkcutter.useEslintWithType }}() => handler.fetch(request, opts);
    return paraglideMiddleware(request, resolve);
  },
});
{%- endif %}
