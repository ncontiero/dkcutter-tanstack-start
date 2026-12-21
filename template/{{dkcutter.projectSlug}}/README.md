# {{ dkcutter.projectName }}

{{ dkcutter.description }}

[![license mit](https://img.shields.io/badge/licence-MIT-7c3aed)](/LICENSE)
[![Built with dkcutter-tanstack-start](https://img.shields.io/badge/built%20with-DKCutter%20TanStack%20Start-7c3aed.svg)](https://github.com/ncontiero/dkcutter-tanstack-start)

## ✨ Features

- **TanStack Start & Router**: Full-stack React framework with type-safe routing.
{%- if dkcutter.useReactCompiler %}
- **React Compiler**: Optimized component rendering automatically out-of-the-box (Experimental).
{%- endif %}
{%- if dkcutter.useServerComponents %}
- **React Server Components**: Experimental RSC functionality enabled for optimized server-side rendering.
{%- endif %}
{%- if dkcutter.useReactHookForm %}
- **Form Validation**: Type-safe and performant forms via React Hook Form and Zod.
{%- elif dkcutter.useTanstackForm %}
- **Form Validation**: Type-safe forms via TanStack Form and Zod, with reusable fields through `useAppForm` (`src/hooks/form.ts`).
{%- endif %}
{%- if dkcutter.useParaglideJs %}
- **Internationalization**: Fully type-safe i18n via Paraglide JS, with English and Portuguese (`messages/`) and a language switcher in the header.
{%- endif %}
{%- if dkcutter.useSentry %}
- **Monitoring**: Application monitoring and error tracking via Sentry.
{%- endif %}
{%- if dkcutter.useShadcn %}
- **Styling**: Tailwind CSS configured with beautifully designed Shadcn UI components.
{%- else %}
- **Styling**: Pre-configured with Tailwind CSS for rapid UI development.
{%- endif %}
{%- if dkcutter.useTailwindTypography %}
- **Typography**: Beautiful typographic defaults for HTML using the Tailwind CSS Typography plugin.
{%- endif %}
{%- if dkcutter.authProvider != "none" %}
- **Authentication**: Pre-configured with {{ "Better Auth, including sign-in and sign-up pages (`/sign-in`, `/sign-up`)" if dkcutter.authProvider == "betterAuth" else "Clerk, with its sign-in and user buttons in the header" }}.
{%- endif %}
{%- if dkcutter.usePrisma %}
- **Database ORM**: Prisma configured for type-safe database access, with a seed script (`prisma/seed.ts`, run with `{{ dkcutter.pkgManager }} run db:seed`).
{%- elif dkcutter.useDrizzle %}
- **Database ORM**: Drizzle configured for type-safe database access (`src/lib/db/`), with a seed script (`src/lib/db/seed.ts`, run with `{{ dkcutter.pkgManager }} run db:seed`).
{%- endif %}
{%- if dkcutter.useDatabase %}
{%- if dkcutter.useDockerCompose %}
- **Local Database**: Docker Compose configured for an easy local database setup.
{%- endif %}
{%- endif %}
{%- if dkcutter.useTriggerDev %}
- **Background Jobs**: Integrated with Trigger.dev for serverless background tasks.
{%- endif %}
{%- if dkcutter.useTanstackQuery %}
- **Data Fetching**: Powerful asynchronous state management via TanStack Query.
{%- endif %}
{%- if dkcutter.useUnpic %}
- **Optimized Images**: High-performance, framework-agnostic image component via Unpic.
{%- endif %}

## 🚀 Getting Started

To run this application locally:

```bash
{{ dkcutter.pkgManager }} install
{{ dkcutter.pkgManager }} run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🏗️ Building For Production

To build this application for production:

```bash
{{ dkcutter.pkgManager }} run build
```

## 🗺️ Routing

This project uses [TanStack Router](https://tanstack.com/router) with file-based routing. Routes are managed as files in `src/routes`.

### Adding A Route

To add a new route to your application just add a new file in the `./src/routes` directory.

TanStack will automatically generate the content of the route file for you.

Now that you have two routes you can use a `Link` component to navigate between them.

### Adding Links

To use SPA (Single Page Application) navigation you will need to import the `Link` component from `@tanstack/react-router`.

```tsx
import { Link } from "@tanstack/react-router";
```

Then anywhere in your JSX you can use it like so:

```tsx
<Link to="/about">About</Link>
```

This will create a link that will navigate to the `/about` route.

More information on the `Link` component can be found in the [Link documentation](https://tanstack.com/router/latest/docs/framework/react/api/router/linkComponent).

### Using A Layout

In the File Based Routing setup the layout is located in `src/routes/__root.tsx`. Anything you add to the root route will appear in all the routes. The route content will appear in the JSX where you render `{children}` in the `shellComponent`.

Here is an example layout that includes a header:

```tsx
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "My App" },
    ],
  }),
  shellComponent: ({ children }) => (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <header>
          <nav>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
          </nav>
        </header>
        {children}
        <Scripts />
      </body>
    </html>
  ),
});
```

More information on layouts can be found in the [Layouts documentation](https://tanstack.com/router/latest/docs/framework/react/guide/routing-concepts#layouts).

## ⚡ Server Functions

TanStack Start provides server functions that allow you to write server-side code that seamlessly integrates with your client components.

```tsx
import { createServerFn } from "@tanstack/react-start";

const getServerTime = createServerFn({
  method: "GET",
}).handler(() => {
  return new Date().toISOString();
});

// Use in a component
export function MyComponent() {
  const [time, setTime] = useState("");

  useEffect(() => {
    getServerTime().then(setTime).catch(console.error);
  }, []);

  return <div>Server time: {time}</div>;
}
```

## 📡 API Routes

You can create API routes by using the `server` property in your route definitions:

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { json } from "@tanstack/react-start";

export const Route = createFileRoute("/api/hello")({
  server: {
    handlers: {
      GET: () => json({ message: "Hello, World!" }),
    },
  },
});
```

## 🔄 Data Fetching

There are multiple ways to fetch data in your application. You can use TanStack Query to fetch data from a server. But you can also use the `loader` functionality built into TanStack Router to load the data for a route before it's rendered.

For example:

```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/people")({
  loader: async () => {
    const response = await fetch("https://swapi.dev/api/people");
    return response.json();
  },
  component: PeopleComponent,
});

function PeopleComponent() {
  const data = Route.useLoaderData();
  return (
    <ul>
      {data.results.map((person) => (
        <li key={person.name}>{person.name}</li>
      ))}
    </ul>
  );
}
```

Loaders simplify your data fetching logic dramatically. Check out more information in the [Loader documentation](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading#loader-parameters).

{%- if dkcutter.deployHost == "cloudflare" %}

## 🚀 Deploy to Cloudflare Workers

This project uses the Cloudflare Vite plugin (configured in `vite.config.ts`) and `wrangler.jsonc`:

1. Install Wrangler: `{{ dkcutter.pkgManager }} install -g wrangler`
2. Authenticate: `wrangler login`
3. Deploy: `wrangler deploy`

For production env vars, run `wrangler secret put MY_VAR` for each secret listed in `.env`. Public (non-secret) vars go in `wrangler.jsonc` under `vars`.

KV, D1, R2, and Durable Object bindings are configured in `wrangler.jsonc` — see <https://developers.cloudflare.com/workers/wrangler/configuration/>.
{%- elif dkcutter.deployHost == "netlify" %}

## 🚀 Deploy to Netlify

This project ships with `netlify.toml` configured for a Netlify site:

1. Push this repo to GitHub
2. Visit <https://app.netlify.com/start> and import the repo
3. Netlify auto-detects the build (`vite build` → `dist/client`)
4. Open **Site settings → Environment variables** and add anything from `.env` that needs a real value in production
5. Trigger the first deploy

Server functions and API routes run on Netlify Functions. For lower-latency request handling, see Netlify Edge Functions: <https://docs.netlify.com/edge-functions/overview>.
{%- elif dkcutter.deployHost == "nitro" %}

## 🚀 Deploy with Nitro

This project uses Nitro as a generic server adapter, so it can run on any Node-compatible host.

```bash
{{ dkcutter.pkgManager }} run build
{{ 'bun run' if dkcutter.useBunRuntime else 'node' }}{{ ' --import ./.output/server/instrument.server.mjs' if dkcutter.useSentry }} .output/server/index.mjs
```

The build output is a self-contained {{ 'Bun' if dkcutter.useBunRuntime else 'Node' }} server. To deploy, push the `.output/` directory to your host (Render, Fly.io, your own VPS, etc.) and run the server command above.
{%- if dkcutter.useSentry %}

> [!IMPORTANT]
> Sentry is the exception: `instrument.server.mjs` is preloaded with `--import` from outside the bundle, so it imports `@sentry/tanstackstart-react` from `node_modules`, which `.output/` doesn't include. Without it, the server fails to start with `Cannot find package '@sentry/tanstackstart-react'`. Ship `package.json` and the lockfile with `.output/` and install the production dependencies next to them on your host:
>
> ```bash
> {{ {'npm': 'npm ci --omit=dev --ignore-scripts', 'pnpm': 'pnpm install --prod --ignore-scripts', 'yarn': 'YARN_ENABLE_SCRIPTS=false yarn workspaces focus --production', 'bun': 'bun install --production --ignore-scripts'}[dkcutter.pkgManager] }}
> ```
>
> Skipping the install scripts is required: `postinstall` runs build-time tools (route and type generation) that are dev dependencies.
{%- endif %}

For host-specific presets (Vercel, Netlify, Cloudflare, AWS Lambda, etc.) and tuning, see <https://nitro.build/deploy>.
{%- elif dkcutter.deployHost == "vercel" %}

## 🚀 Deploy to Vercel

This project is configured to deploy to Vercel out-of-the-box:

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Visit <https://vercel.com/new> and import your repository.
3. Vercel will automatically detect the framework and configure the build settings (`{{ dkcutter.pkgManager }} run build`).
4. Add any required environment variables from your `.env` to the project settings on Vercel.
5. Deploy!

Server functions and API routes will automatically be deployed as Vercel Serverless Functions.
{%- endif %}

## 🤖 Coding Agents

`AGENTS.md` (imported by `CLAUDE.md`) guides coding agents in this project. The TanStack libraries also ship [Agent Skills](https://agentskills.io) in their npm packages. To let agents load them with [TanStack Intent](https://tanstack.com/intent/latest), run this once in an interactive terminal:

```bash
{{ {'npm': 'npx', 'pnpm': 'pnpm dlx', 'yarn': 'yarn dlx', 'bun': 'bunx'}[dkcutter.pkgManager] }} @tanstack/intent@latest install
```

It asks which packages may provide skills, saves the choice in `package.json` and adds the loading instructions to `AGENTS.md`.

## 📚 Learn More

You can learn more about all of the offerings from TanStack in the [TanStack documentation](https://tanstack.com).

For TanStack Start specific documentation, visit [TanStack Start](https://tanstack.com/start).
