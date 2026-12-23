// Integrations are awaited one after another (see triggerEvent), so a target that accepts the
// connection but never answers would block every later integration and the test result path.
export const REQUEST_TIMEOUT_MS = 10000;

const withTimeout = (signal) => signal
    ? AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)])
    : AbortSignal.timeout(REQUEST_TIMEOUT_MS);

const jsonInit = (method, json, headers) => ({
    method,
    headers: {"content-type": "application/json", ...headers},
    body: JSON.stringify(json),
    signal: withTimeout()
});

export const postJson = async (url, json, {headers, activity} = {}) => {
    try {
        const res = await fetch(url, jsonInit("POST", json, headers));
        activity?.(res.ok ? undefined : true);
        return res;
    } catch {
        activity?.(true);
        return null;
    }
};

export const postText = async (url, body, {headers, activity} = {}) => {
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: {"content-type": "text/plain; charset=utf-8", ...headers},
            body,
            signal: withTimeout()
        });
        activity?.(res.ok ? undefined : true);
        return res;
    } catch {
        activity?.(true);
        return null;
    }
};

export const getJson = async (url, {headers, signal} = {}) => {
    const res = await fetch(url, {headers, signal: withTimeout(signal)});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};
