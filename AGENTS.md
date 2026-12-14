# AGENTS.md — familie-ba-sak-frontend

Frontend and backend-for-frontend (BFF) for barnetrygd (child benefit) case handling.
React 19 + TypeScript + Vite frontend, Express BFF (`src/backend`), pnpm, deployed on Nais (GCP).
Owned by team-baks (`teamfamilie` namespace). Only outbound API dependency: `familie-ba-sak`.

## Commands

```bash
# Setup
nvm use                                                                              # Node 26
npm install -g corepack                                                              # Corepack is no longer bundled with Node
corepack enable                                                                      # activates pnpm version from packageManager
pnpm install

# Run locally (needs naisdevice + `nais login -y` for secrets)
pnpm start:dev                                                                       # = start:lokalt-mot-preprod, http://localhost:8000
pnpm start:lokal                                                                     # local frontend + local backend
pnpm start:hybrid                                                                    # local frontend + local backend against preprod

# Validate before finishing a task
pnpm validate                                                                        # typecheck + biome check
pnpm typecheck                                                                       # tsc --noEmit on src/backend, src/frontend and playwright
pnpm test                                                                            # test:backend + test:frontend (vitest)
pnpm test:frontend                                                                   # vitest -c src/frontend/vitest.config.ts --run
pnpm exec vitest --config src/frontend/vitest.config.ts --run path/to/file.test.tsx  # single file
pnpm exec playwright install chromium                                                # one-time: download browser for Playwright
pnpm test:playwright                                                                 # Playwright UI tests (builds frontend, mocked API)
pnpm test:playwright:ui                                                              # Playwright in interactive UI mode
pnpm check:fix                                                                       # biome lint + format fix

# Build
pnpm build                                                                           # = build:prod
```

Note: the backend has zero test files (`passWithNoTests: true` in `src/backend/vitest.config.ts`).

## Project Structure

```text
src/backend/                       # Express BFF, 7 source files
  server.ts                        # Entrypoint (port 8000), mounts proxy/router/error middleware
  router.ts                        # /version, /error, /logg-feil, SPA catch-all with ensureAuthenticated
  proxy.ts                         # doProxy() -> PROXY_URL, attachToken() (OBO token), doRedirectProxy()
  config.ts                        # appConfig, sessionConfig (Redis/Valkey), oboConfig, redirectRecords
  env.ts                           # envVar(), erLokal()/erPreprod()/erProd()
  konfigurerApp.ts                 # Loads .env / .secrets.env / .env.${ENV} via @dotenvx/dotenvx — import first
  metrikker.ts                     # Prometheus counters
  tsconfig.json, vitest.config.ts  # Build/test config, not application code

src/frontend/
  api/                             # One exported async function per file, all calls go through apiClient
  context/                         # App-level React Context providers (Auth, Http, Modal, Toggles, ...)
  hooks/                           # ~1 react-query hook per api/ file, plus small UI hooks (useToggle, useModal)
  komponenter/                     # Shared/reusable components, grouped by concern
  sider/                           # Feature pages by domain (Fagsak/Behandling/..., Oppgavebenk, ...)
  typer/                           # Domain types/enums, one file per domain (hand-written, no codegen/OpenAPI client)
  utils/                           # Pure helper functions (formatter, validators, dato/)
  testutils/                       # testrender.tsx (custom render + providers), renderX.tsx (shared render helpers), mocks/ (msw), testdata/ (lagX() factories)
  ikoner/                          # SVG icon components
  public/                          # Static assets (favicon)
  App.tsx                          # QueryClient + context providers + RouterProvider
  queryClient.ts                   # App QueryClient instance + registrerQueryClientLyttere (cache listeners)

playwright/                        # Playwright UI tests, run against `vite preview` with mocked API (config in playwright.config.ts)
  fixtures.ts                      # `test`/`expect` with the auto `apiMock` fixture — import from here, not @playwright/test
  apiMock.ts                       # page.route() -> msw getResponse() with handlers from testutils/mocks/handlers
  behandlingsmock.ts               # lagBehandlingsmock(): stateful behandling + fagsak mock that moves through steg
  behandlingsdata.ts               # Shared testdata for behandlingsflyt (personer, vilkår, vedtaksperioder, beslutter)
  kontrollsider.ts                 # kontrollerAlleSider() for beslutter in totrinnskontroll
  tester/                          # *.spec.ts test files
```

Path aliases (use these in new code): `@api/*`, `@context/*`, `@hooks/*`, `@ikoner/*`, `@komponenter/*`,
`@public/*`, `@sider/*`, `@testutils/*`, `@typer/*`, `@utils/*`.

## Code Style

- **Language**: Norwegian for identifiers, filenames, comments, commit messages, and PR text (æøå is fine).
  Technical keywords and framework APIs stay in English (`fun`, `class`, `useQuery`, etc.).
- **Formatting**: Biome — 4-space indent, 120 char width, single quotes, `es5` trailing commas,
  `arrowParentheses: asNeeded`. Enforced via `pnpm check` / `pnpm validate`, and auto-fixed on save
  (`.vscode/settings.json` sets Biome as the default formatter with `source.fixAll.biome`).
- **React imports**: never `import React from 'react'` or `React.*` member access — use named imports only.
  Never use `React.FC` / `React.FunctionComponent` / `React.VFC` — annotate props on the function parameter.
  This is a convention, not an enforced lint rule — 0 occurrences today, keep it that way.
- **Types**: `import type { ... }` is required for type-only imports (`verbatimModuleSyntax`).
- **Import order**: organized automatically by Biome's `organizeImports` assist action — no manual
  import-order rules to follow, just don't fight the auto-fix.
- **Path aliases**: prefer the aliases listed above over long relative (`../../..`) imports.
- **Exports**: named exports (`export function Komponent(...)`), not default exports.
- **Dependencies**: `save-exact=true` in `.npmrc` — pin exact versions, no `^` ranges.
- **Minimal diffs**: change only what the task requires. Do not reformat or refactor unrelated code.

## Branded IDs

- Use `BehandlingId` from `@typer/behandling` and `FagsakId` from `@typer/fagsak`, not plain `number`,
  wherever those IDs are represented (including API functions, hooks, props, and tests).
- Create IDs from numbers with `BehandlingId.fra(...)` / `FagsakId.fra(...)` rather than type assertions.
  These factories validate that the value is a positive safe integer.
- Prefer `useBehandlingId` / `useFagsakId` inside their respective contexts. Otherwise, use
  `useBehandlingIdParam` / `useFagsakIdParam` rather than parsing route parameters manually.
- Branding provides compile-time protection, not runtime validation of API responses. Type annotations
  and generic API return types do not validate incoming IDs.
- Consider the same branding for other domain IDs to prevent mixing unrelated IDs. Reuse `Brand` and
  `lagBrandedIdFactory` from `@typer/brand` for positive numeric IDs.

## Preferred vs Legacy

This codebase is mid-migration away from several older patterns. Use the "Preferred" column for new code;
the "Legacy" column exists in older files and is being phased out — do not extend it further.

| Area          | Preferred                                   | Legacy — do not use in new code                         |
|----------------|----------------------------------------------|-----------------------------------------------------------|
| Styling        | Aksel primitives (`Box`, `HStack`, `VStack`) + `*.module.css` | `styled-components`                          |
| Forms          | `react-hook-form`                             | `@navikt/familie-skjema`, `@navikt/familie-form-elements` |
| Server state   | `@tanstack/react-query`                       | `@navikt/familie-http` (`useHttp`), `Ressurs` from `@navikt/familie-typer` |
| API errors     | `apiClient` (`@api/client/apiClient`), throws `ApiFeil` | `api/error/apiError.ts`                       |

## Patterns

- **API layer** (`src/frontend/api/`): one exported async function per file, filename = function name.
  All requests go through the singleton `apiClient`, e.g.:
  ```ts
  return apiClient.put<OppdaterBehandlingstemaPayload, IBehandling>({
      data: payload,
      url: `/familie-ba-sak/api/behandlinger/${behandlingId}/behandlingstema`,
  });
  ```
- **Hooks** (`src/frontend/hooks/`): one hook per api file — `useHentX` wraps `useQuery`, `useOpprettX` /
  `useOppdaterX` / `useSlettX` wrap `useMutation`. Query keys are defined in the single `queryKeys` factory
  in `hooks/keys/queryKeys.ts` (e.g. `queryKeys.behandling(behandlingId)`).
  Mutation keys are defined in the single `mutationKeys` factory in `hooks/keys/mutationKeys.ts`;
  use the same factory in mutation hooks and their pending/error consumers.
  Mark queries/mutations that should trigger the global spinner with `meta: { [MetaKey.VIS_SYSTEMET_LASTER]: true }`.
  When the behandling in the cache is updated (any `setQueryData`, or a refetch — not the first fetch),
  `registrerQueryClientLyttere` (`src/frontend/queryClient.ts`) automatically invalidates queries that depend on it
  (the fagsak, `historikkinnslag`, `personerMedUgyldigEtterbetalingsperiode`, `utbetalingsperioder`). Add new dependencies there.
  When a request returns an updated behandling, call
  `queryClient.setQueryData(queryKeys.behandling(oppdatertBehandling), oppdatertBehandling)` — `BehandlingContext`
  reads the behandling from the query cache (`queryKeys.behandling` accepts a behandling or a behandlingId).
- **Ressurs envelope**: backend responses are wrapped in a `Ressurs` envelope
  (`SUKSESS | FEILET | IKKE_TILGANG | FUNKSJONELL_FEIL`), locally typed in `api/client/apiClient.ts` — error
  statuses can arrive with HTTP 200. `apiClient` unwraps this via `pakkUtRessursResponse()` and throws
  `ApiFeil` (with `fraAxiosError` / `fraRessurs` / `fraFeilmelding` factories) — don't bypass it.
- **Forms with react-hook-form**: a dedicated `useXSkjema` hook owns `useForm`, alongside `enum XFeltnavn`
  for field names, an `XFormValues` interface, an `xSkjemaStandardverdier()` function for defaults, and a
  separate `transformerSkjemaData.ts` to map form values to the API payload. Not every existing form follows
  this fully (some use `useXForm` naming, or inline defaults) — treat it as the target shape for new or
  touched forms rather than an established universal rule.
- **Obfuscated data**: some data toggled via feature flag can be masked for demo/opplæring purposes — see
  `useSkalObfuskereData` and the `select` option in hooks like `useHentGjeldendeUtbetalingsperioder` / `useHentPerson`.

## Testing

### Structure

- Name test files `*.test.ts` / `*.test.tsx` and co-locate them with the source file. Do not add new `test/` subfolders.
- `@testutils` may only be imported from `*.test.ts(x)`, `src/frontend/testutils/`, `src/frontend/vitest.setup.ts`
  and `playwright/` (Biome `noRestrictedImports`, see `biome.jsonc`). Shared test helpers, variables and render
  wrappers (e.g. `renderX.tsx`) therefore belong in `src/frontend/testutils/`, not next to the feature.

### Rendering

- Use `render` from `@testutils/testrender`. It wraps the UI in `TestProviders` (app context providers, a fresh
  `QueryClient` with `retry: 0`, `MemoryRouter`, all feature toggles on) and returns `{ user, screen, ...rtlRender }`.
- For hooks, use `renderHook(..., { wrapper: TestProviders })`.
- When a test needs extra providers or props, define a plain `Wrapper` component and pass it as `{ wrapper: Wrapper }`.
  Do not nest providers inline in each test or write factory functions that build components.
- Routes and feature toggles are set through `TestProviders` props, so render it inside the `Wrapper`
  (see `komponenter/Saklinje/Meny/Fagsakmeny.test.tsx`):
  - ``initialEntries={[{ pathname: `/fagsak/${fagsak.id}/...` }]}`` sets the start URL. Add `<Routes>`/`<Route path=...>`
    when the component reads route params (`useParams`, `useFagsakIdParam`, ...).
  - `featureToggles` defaults to `skruPåAlleToggles()` (all on). To test the off path, pass
    `{ ...skruPåAlleToggles(), [FeatureToggle.X]: false }`.
  - For components, use `TestProviders` instead of a bare `MemoryRouter`, so the other app providers are included.
    A bare `MemoryRouter` is fine for hooks that only read the route (e.g. `useFagsakIdParam.test.tsx`).

### Choosing mocks

- Choose the smallest test setup that verifies the behavior. Both `vi.mock` and msw are supported;
  neither is a legacy pattern.
- Mock a hook or function for focused tests of rendering or local logic when fetching and cache behavior
  are outside the test's scope. Mocking `@hooks/useHentX`, `@api/*` or `apiClient` is appropriate when that
  dependency is not what the test verifies.
- Use msw when verifying HTTP integration, such as request payloads, response/error handling, fetching
  transitions, or mutation-driven cache updates. Keep the relevant API functions, hooks and cache real.
- Do not mock the layer whose behavior the test is meant to verify. For example, mocking a hook's loading
  state can test a spinner's rendering, but does not test the actual fetching lifecycle.
- Keep working tests as they are unless changing the mocking approach solves a concrete problem.
  Touching a test does not require migrating it to msw.
- `vi.mock` is also useful for code that is hard to run in jsdom, such as `@utils/blob` (file download).

### HTTP mocking with msw

- Unhandled requests fail the test (`server.listen({ onUnhandledFrame: 'error' })` in `src/frontend/vitest.setup.ts`).
  Handlers are reset after each test.
- Default handlers live in `testutils/mocks/handlers/`, one file per concept (e.g. `behandlingHandlers.ts`).
  Register new files in `handlers.ts`.
- Override per test with `server.use(...)` (`server` from `@testutils/mocks/node`).

### React Query cache

- When testing fetching or mutation-driven cache updates, let the real hooks make requests intercepted by msw.
  For tests that only need already-loaded data, seeding the cache is fine.
- Create your own client with `lagQueryClient()` from `@testutils/queryClient` and pass it as
  `<TestProviders queryClient={queryClient}>` when the test needs to:
  - seed data the component expects to be loaded already, without a request (e.g.
    `queryClient.setQueryData(queryKeys.historikkinnslag(behandling.behandlingId), [])`).
  - check cache side effects after a mutation, e.g. `queryClient.getQueryData(queryKeys.behandling(...))` or
    `queryClient.getQueryState(queryKeys.historikkinnslag(...))?.isInvalidated`.
- Use `lagQueryClient()` for component and hook tests. It registers `registrerQueryClientLyttere`, so
  invalidation of queries that depend on the behandling runs just as in the app. Use a bare `QueryClient` only
  when testing the listener itself or isolating query and mutation keys from app behavior.
- By default, the test client does not evict inactive queries or mutations.
- Always build keys with `queryKeys`, never as hand-written arrays.

### Test data

- Build data with the `lagX()` factories in `testutils/testdata/` (e.g. `lagBehandling({ ... })`).
- Read IDs from the created objects (`behandling.behandlingId`, `behandling.fagsakId`, `fagsak.id`). Use `FAGSAK_ID` /
  `BEHANDLING_ID` only when the test does not create the corresponding data with factories.
- Tests that depend on today's date (deadlines, ages, "this month" etc.) must fix the date, otherwise they break over
  time. Use `vi.setSystemTime(new Date('2025-01-15'))` in `beforeEach`, or in the individual test if only some tests
  need a fixed date or they need different dates. `vitest.setup.ts` calls `vi.useRealTimers()` after each test, so the
  test files should not do it themselves. Without `vi.useFakeTimers()` this mocks only `Date`, so `user-event` and msw
  are unaffected.
- Use fixed dates in test data (`'2025-01-15'`), not dates computed from `new Date()`.
- The date-fns locale is set to `nb` before each test in `vitest.setup.ts`, as in the app. Tests that need
  another locale set it with `setDefaultOptions` in `beforeEach` or in the test, not in `beforeAll`.

### Style

- Norwegian names: `describe('<navn>')` / `test('skal ...')`.
- Arrange-act-assert, with the three blocks separated by blank lines. Keep Act small and focused on one behavior.
- Query by role or accessible name (`getByRole('button', { name: '...' })`). Do not use `data-testid` / `getByTestId`.
- Interact via `await user.click(...)` / `await user.type(...)`, not `fireEvent`.

### Async

- Data from react-query and msw arrives asynchronously. Wait for it with `await screen.findBy*(...)` before asserting.
  Use `getBy*` only for content that is already rendered, and `queryBy*` only to assert that something is absent.
- Use `await waitFor(() => expect(...))` for things that are not visible in the DOM, such as a hook's
  `result.current.isSuccess`. Keep one assertion in the callback, and no side effects.
- Do not wrap `render` or `user.*` calls in `act`. They already handle it. Use `act` only when calling state updaters
  directly on `renderHook` results (e.g. `act(() => result.current.setPage(3))`).

### Playwright (UI tests)

- Files: `playwright/tester/*.spec.ts`. Import `test`/`expect` from `../fixtures`, not from `@playwright/test`.
- The frontend is built with `--mode playwright` and served by `vite preview` on port 8100 — no BFF, no auth.
- API calls (`/familie-ba-sak/**`, `/user/**`, `/version`, `/logg`, `/redirect/**`) are answered by the same msw
  handlers as vitest (`testutils/mocks/handlers/`). Unmocked API calls fail the test; other external requests are
  blocked (except Aksel fonts). Override per test with `apiMock.use(http.get(...))`, like `server.use()` in vitest.
- Inspect request payloads with `page.waitForRequest(...)`, and reuse `lagX()` factories from `testutils/testdata/`.
- msw matches against the URL-encoded path, so handler paths containing æøå must be wrapped in `encodeURI(...)`.
  Path parameter names must be ASCII (`:vilkaarId`, not `:vilkårId`).
- Tests that go through behandlingssteg use `lagBehandlingsmock(lagBehandlingPåSteg(...))`: steg POSTs update the
  mocked behandling (and the fagsak it belongs to), and `hent()` exposes the current state for assertions.
  The behandling must be part of the mocked fagsak, otherwise the app redirects to the saksoversikt.
- Beslutter is decided by AD groups in `/user/profile`, not the `rolle` field — use `innloggetSomBeslutter`.
  Beslutter fetches the behandling with `PUT /behandlinger/:id/oppdatert-valutakurs`, which the mock also handles.

## CI & Deploy

- Pull requests run a reusable pnpm workflow from `navikt/familie-baks-gha-workflows@main`
  (`pull-request-pnpm.yaml`, Node 26) — the actual build/test steps live in that external repo, not here.
  A separate `playwright` job in `pull_request.yaml` runs `pnpm test:playwright` (Chromium) and uploads the
  HTML report as the `playwright-rapport` artifact.
- Pushing to `main` runs two independent chains **in parallel**, with no manual gate or approval step:
  build+deploy to dev-gcp (`.nais/app-dev.yaml`) and build+deploy to prod-gcp (`.nais/app-prod.yaml`).
  A `varsle-slack` job notifies on failure of either chain.
- Manual workflows: `manual-deploy-dev`, `manual-deploy-prod` (audited via Slack), and
  `manual-deploy-with-image` (deploy a specific pre-built image tag to dev or prod).
- `scan-vulnerabilities` runs weekly (Monday) and on push to `main`, writing SARIF results to GitHub Security.

## Environment & Secrets

- `.env` files are layered per environment (`.env`, `.env.lokal`, `.env.hybrid`, `.env.lokalt-mot-preprod`,
  `.env.preprod`, `.env.prod`), loaded by `@dotenvx/dotenvx` in `konfigurerApp.ts`:
  `dotenvx.config({ path: ['.env', '.secrets.env', \`.env.${ENV}\`] })`.
- Backend reads `process.env.X`; frontend would read `import.meta.env.VITE_X` (the `VITE_` prefix is required
  to expose a value to the frontend) — in practice no `VITE_*` variables exist today; the only
  `import.meta.env` usage is `MODE` in `utils/miljø.ts`.
- Local secrets are fetched into `.secrets.env` via `pnpm miljøvariabler` (runs
  `hent-og-lagre-miljøvariabler.sh`, requires `nais login -y`, cached for 1 hour). `.secrets.env` must never
  be committed.

## Boundaries

### ✅ Always

- Run `pnpm validate` (and relevant tests) after making changes
- Follow the "Preferred" patterns above for new or touched code
- Follow existing conventions in the specific file/folder you're editing
- Keep this file in sync when a change affects the information described here

### ⚠️ Ask First

- Adding new dependencies
- Changing authentication/proxy/session logic in `src/backend`
- Changing Nais manifests (`.nais/*.yaml`) or environment/secret configuration

### 🚫 Never

- Commit secrets, tokens, or `.secrets.env`
- Log fødselsnummer or other personal data
- Commit or push changes, or push to `main`, unless explicitly asked

## Keeping This File Current

Update this file in the same change whenever something it describes changes: new top-level folders under
`src/frontend`, a CI/deploy workflow change, a newly completed migration (e.g. `styled-components` fully
removed), or a new established pattern for API/hooks/forms.

Exact dependency versions are intentionally omitted — they change frequently via Dependabot and are easy to
look up directly in `package.json`.
</content>
