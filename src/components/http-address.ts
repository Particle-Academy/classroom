/** HTTP(S) addresses, including relative paths in an HTTP host. */
export function isHttpAddress(value: string | null | undefined): boolean {
    if (typeof value !== 'string' || value.trim() === '') return false;
    try {
        // A fixed HTTP base permits relative paths without needing a browser
        // global during SSR. Schemed addresses retain their own protocol.
        const url = new URL(value, 'https://example.invalid');
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}
