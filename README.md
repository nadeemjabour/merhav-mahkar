# Merhav Mahkar — Research Workspace

https://merhav-mahkar-wine.vercel.app/

A Hebrew-first research workspace for managing research projects, chapters, tasks, files, research instruments, and statistical analyses.

## Included features

- Research projects, writing chapters, sources, files, tasks, backups, and archive workflows.
- CSV import, variable coding, composite measures, descriptive statistics, statistical tests, reliability analysis, and reports.
- Research instrument catalog and optional AI-assisted instrument matching by research variable.
- Word and spreadsheet exports.
- Cloudflare Worker backend with R2 storage and a research-task MCP endpoint.

## Documentation

- [Architecture, APIs, and workflow](ARCHITECTURE.md)
- [Research-task MCP integration](MCP_README.md)
- [Vercel deployment and Supabase sign-in](VERCEL.md)

## Source layout

- `app/` — browser interface, analysis modules, document generation, and local development server.
- `app/index.html` — HTML shell. `app/render-workspace.cjs` assembles its styles and browser modules, including the core, views, workflows, research planner, statistics, instrument registry and startup code.
- `worker.js` — hosted application routes and storage operations.
- `mcp-tasks.cjs` — research-task MCP interface.
- `vendor/` — bundled document and ZIP libraries.
- `build.cjs` — generates the hosted Worker bundle.
- `.openai/hosting.json` — existing Sites deployment configuration.

## Build

For a reproducible local engineering check, use Node 22.17 or later:

```sh
npm ci --ignore-scripts
npm run verify
```

[Waves 1–9](docs/milestones/M04.1/README.md) use `.cts` for CommonJS,
`.mts` for ES modules and `.ts` for classic browser scripts. Look up a
runtime path in the [conversion register](docs/milestones/M04.1/conversion.csv).
Edit the TypeScript source and run `npm run compile`. Commit both source and
generated output. The Worker source `worker.mts` emits the existing `worker.js`
fragment. The checked-in `scripts/compile.cjs` bootstraps a fresh checkout.
Keep the reference copies in `compat/` outside normal runtime and test discovery.
Builds require the locked development dependencies and reject stale outputs.

Verification checks strict TypeScript and historical contracts, JavaScript syntax, the build,
and existing Vercel/Worker/local tests. Tests use synthetic temporary storage under
`.preview-data/tests/`, sanitize cloud credentials and use an available loopback
port. No developer-specific dependency path or `CODEX_PACKAGES` setting is needed.
See [the M02 engineering scope and limitations](docs/M02-ENGINEERING.md).
The subsequent [preservation fixes and recovery limits](docs/PRESERVATION_FIXES.md)
cover restore consistency, complete scoped backups and study-reference validation.
The [M03 Aurora implementation and verification boundary](docs/M03-AURORA.md)
documents the shared theme system, completed local checks and review limits.

From the repository root, run:

```sh
node build.cjs
```

The output is written to `dist/server/index.js`. Hosted deployment requires the configured Sites project and its `BUCKET` R2 binding. The application relies on private Sites access enforcement; configure authentication before deploying the Worker independently.

The optional instrument-matching integration requires a server-side `OPENAI_API_KEY`. Never commit secret values. The local server and exports use the same committed DOCX/ZIP bundles as the Worker. The one-time `app/import-existing.cjs` helper still contains its original author-specific import path; it is outside the supported test/start flow and is not run by verification.

This repository contains application source. Research datasets, uploaded documents, runtime databases, and credentials are not included. Publishing the source repository does not change access to the hosted research workspace.

## Plan and milestones

The [full plan and delivery index](PLAN-START-HERE.md) links the approved scope, audit and implementation records. The [M04 sample project](docs/M04-RESEARCH-MANAGEMENT.md#open-the-sample-project) runs locally with fictional data.
