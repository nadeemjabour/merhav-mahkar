# Email password recovery

## For researchers

1. Select **Forgot password?** on the email sign-in page. Enter the address you registered with.
2. Open the newest reset email using the same device, browser and browser profile. If an email app opens links in its own browser, use the browser where you requested the link.
3. Enter the new password twice and save it. Sign in with the new password. Never send the link or password to another person.
4. If the link is unavailable, request a new one. Check the spam folder and allow time for delivery before retrying.

An account marked **Access pending** still needs workspace approval. Password recovery does not grant access to research or connected assistants. For Google-only sign-in, manage the password with Google.

## For maintainers

The HTTPS application origin must match `APP_URL`. In Supabase Auth, use the correct Site URL for that environment and allow its exact `/auth/reset-password` callback. Keep test domains and data separate from the live project. The site root and `/auth/confirmed` also handle the provider's fallback redirect. A domain redirect must preserve the query string.

[The recovery handler](../server/password-recovery.mts) binds the request to the email address and an HttpOnly browser cookie. It uses a one-time PKCE code, clears the callback URL, and requires an explicit password submission. It ends the temporary recovery session before returning to ordinary sign-in. It never assigns workspace access. [The sign-in page](../server/auth-page.mts) provides Hebrew, Arabic and English messages. The request page gives the same message for known and unknown email addresses.

Run `npm run typecheck`, `node scripts/compile.cjs` and `npm run verify`. The focused [recovery tests](../test-password-recovery.mts) use fictional accounts. Run the private workspace check with disposable PostgreSQL as described in [Private workspaces](PRIVATE-WORKSPACES.md#local-evidence).

## Isolated test build on 17 December 2026

The staged application used source `34e61b9`, based on `481728b`. The local suite passed 238 tests. Chromium and a disposable Supabase Auth 2.199.0 instance with local mail verified the original password was rejected after reset, the new password worked, and the account remained pending. Hosted checks verified the forms, redirect, missing inputs and anonymous access denial. A hosted mailbox owner still needs to test delivery and choose a password privately.

Vercel route discovery treated the TypeScript files and their generated JavaScript files in `api/` as conflicting routes. The isolated test build used the three generated handlers, generated server modules, runtime dependencies, built worker, public media and robots file. Its 44 input files matched the release manifest. Keep the TypeScript sources and generated files together in Git. For a future release, verify packaging separately before enabling any automated deployment. No database migration is needed for password recovery.
