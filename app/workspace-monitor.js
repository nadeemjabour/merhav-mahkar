// Generated from app/workspace-monitor.ts by npm run compile.
// RT2 only stages a snapshot. Displayed state, editors and persistent storage stay untouched.
function startWorkspaceMonitor(baseline, currentRevision) {
    const valid = (value) => typeof value === 'string' && /^[\w-]{43}$/.test(value);
    if (!valid(baseline) || location.origin !== 'https://merhav-mahkar-nadeem-test.vercel.app')
        return;
    const account = () => document.querySelector('[data-private-workspace]')?.dataset.writingDraftScope;
    const scope = account();
    if (!valid(scope))
        return;
    const interval = 30_000;
    const lifetime = new AbortController();
    let pending;
    let floor = currentRevision();
    if (!Number.isSafeInteger(floor) || floor < 0)
        return;
    let timer;
    let active;
    let writes = 0;
    let failures = 0;
    let retryAfter = 0;
    let lastStart = -Infinity;
    function ready() {
        return !lifetime.signal.aborted && !writes && document.visibilityState === 'visible' && navigator.onLine;
    }
    function pause() {
        window.clearTimeout(timer);
        active?.abort();
    }
    function stop() {
        lifetime.abort();
        pending = undefined;
        pause();
    }
    function schedule(delay) {
        window.clearTimeout(timer);
        if (!ready() || active)
            return;
        timer = window.setTimeout(check, Math.ceil(Math.max(delay, retryAfter - performance.now())));
    }
    function wake() {
        if (!ready())
            return pause();
        // Collapse focus, online and visibility events from the same transition.
        schedule(Math.max(0, lastStart + 2_000 - performance.now()));
    }
    function holdWrite() {
        writes++;
        pending = undefined;
        pause();
        return () => {
            writes--;
            if (!writes)
                schedule(interval);
        };
    }
    async function check() {
        if (active || !ready())
            return;
        if (account() !== scope)
            return stop();
        const controller = new AbortController();
        active = controller;
        lastStart = performance.now();
        let timedOut = false;
        const deadline = window.setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, 15_000);
        function ensureCurrent() {
            if (account() !== scope)
                stop();
            controller.signal.throwIfAborted();
            if (!ready())
                throw Error('suspended');
        }
        async function read(url, headers) {
            // The private session wrapper attaches the account scope to both same-origin reads.
            const response = await fetch(url, {
                method: 'GET',
                credentials: 'same-origin',
                cache: 'no-store',
                redirect: 'error',
                headers,
                signal: controller.signal,
            });
            ensureCurrent();
            if ([401, 403, 404, 409].includes(response.status))
                stop();
            if (response.status === 429 || response.status === 503) {
                const seconds = Number(response.headers.get('Retry-After'));
                if (Number.isSafeInteger(seconds) && seconds > 0)
                    retryAfter = performance.now() + Math.min(seconds, 3600) * 1000;
            }
            if (!response.ok)
                throw Error('read failed');
            return response;
        }
        try {
            const probe = await read('/api/state-version');
            const version = (await probe.json())?.version;
            ensureCurrent();
            if (!valid(version))
                throw Error('invalid version');
            if (version !== pending?.version) {
                pending = undefined;
                if (version !== baseline) {
                    const response = await read('/api/state', { 'X-Research-If-Version': version });
                    if (response.headers.get('X-Research-State-Version') !== version)
                        throw Error('version changed');
                    const state = await response.json();
                    ensureCurrent();
                    // Equal revisions are legitimate. The storage version also tracks non-revision saves.
                    if (!Number.isSafeInteger(state?.rev) ||
                        state.rev < Math.max(floor, currentRevision()) ||
                        ![state.papers, state.chapters, state.tasks, state.files].every(Array.isArray))
                        throw Error('invalid or stale snapshot');
                    floor = state.rev;
                    pending = { version, state };
                }
            }
            failures = retryAfter = 0;
        }
        catch {
            if (timedOut || !controller.signal.aborted) {
                pending = undefined;
                // Never use a failed probe as a baseline or fall back to an unconditional read.
                const delays = [5_000, 15_000, 60_000, 300_000];
                retryAfter = Math.max(retryAfter, performance.now() + delays[Math.min(failures++, delays.length - 1)]);
            }
        }
        finally {
            window.clearTimeout(deadline);
            active = undefined;
            if (controller.signal.aborted && !timedOut)
                wake();
            else
                schedule(failures ? 0 : interval);
        }
    }
    const options = { signal: lifetime.signal };
    document.addEventListener('visibilitychange', wake, options);
    window.addEventListener('focus', wake, options);
    window.addEventListener('online', wake, options);
    window.addEventListener('offline', pause, options);
    window.addEventListener('pagehide', stop, options);
    schedule(interval);
    return {
        stop,
        holdWrite,
        get busy() {
            return !!active || writes > 0;
        },
        // A later presentation step must validate the staged snapshot again before adopting it.
        get pending() {
            return !active && ready() && account() === scope && pending && pending.state.rev >= currentRevision()
                ? pending
                : undefined;
        },
    };
}
