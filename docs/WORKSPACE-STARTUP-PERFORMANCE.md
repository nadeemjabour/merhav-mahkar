# Workspace startup performance

The live sign-in form was ready in 10.15 seconds during the Chromium baseline. It was ready in 0.63 seconds with the skip control. The first HTML response arrived within 0.21–0.36 seconds in three direct requests. The default flow played a six-second film before revealing the form and then started a second background video. [Public sign-in](https://merhav-mahkar-wine.vercel.app/)

The authenticated startup consists of the workspace document and `/api/state`. In the baseline adapter test, both requests checked the signed-in user and workspace role. The server read the full workspace document three times. The generated workspace HTML was about 2 MB before compression. [Vercel adapter](../api/workspace.mts) · [Supabase storage adapter](../server/supabase-bucket.mts)

## Changes and acceptance

- Show the sign-in form as soon as its page arrives. Use the existing still background. Open the film only on request and return focus to its opener when it closes. The default sign-in page should make zero video requests.
- Check for a workspace record using metadata on the authenticated homepage. Read the complete record once for `/api/state` and pass that request's snapshot into the worker's initial read. Additional reads during a retry must obtain a fresh version. Keep the session and membership checks, missing-workspace response and saved data filters in the startup tests.
- Compare an identical synthetic workspace before and after the change. Record browser timings and storage calls. Verify Hebrew, Arabic and English on desktop and a narrow viewport, both themes and keyboard exit from the optional film.

## Local comparison

| Measure | Main baseline `65f52bc` | Startup branch |
| --- | --- | --- |
| Sign-in form ready | 10.06 s | 0.17 s |
| Video requests on sign-in | 2 | 0 |
| Full state reads during the initial page and data requests | 3 | 1 |
| Signed-in dashboard visible, median of three launches | 1.73 s | 1.40 s |

Both builds ran on the same Linux Chromium browser against a local Vercel adapter using a fixed-latency storage fixture with about 530 kB of synthetic state. The results apply to the local comparison. The signed-in document remained about 2 MB before compression. The sign-in form and keyboard access to the film were checked with Hebrew, Arabic and English in light and dark at desktop and mobile widths. Type checking and all 157 tests passed on Linux with Node 24 and with Node 22.17.0 in a CRLF-converting checkout.

Automatic Vercel deployments are disabled for `codex/workspace-startup-performance` during review.

## Next performance pass

Measure the signed-in dashboard with an approved account after rollout. Profile the bundle and move report and statistics code to the screens that use it. Cache static assets by version and keep workspace responses private. Verify report and export behavior and the retained local runtime before integrating that change.
