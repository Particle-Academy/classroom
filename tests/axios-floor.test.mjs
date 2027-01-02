import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

// Ask npm to judge the actual peer range. A dry run resolves metadata only:
// no older Axios code is installed or executed, and no semver dependency is added.
function resolvePeer(version) {
    assert.ok(process.env.npm_execpath, 'Run this test through npm test or npm run test:peers.');
    const root = mkdtempSync(join(tmpdir(), 'axios-peer-floor-'));
    try {
        const peer = join(root, 'peer'); mkdirSync(peer);
        writeFileSync(join(peer, 'package.json'), JSON.stringify({
            name: 'example-axios-peer', version: '1.0.0', peerDependencies: { axios: manifest.peerDependencies.axios },
        }));
        writeFileSync(join(root, 'package.json'), JSON.stringify({
            name: 'example-axios-consumer', version: '1.0.0', private: true,
            dependencies: { 'example-axios-peer': 'file:./peer', axios: version },
        }));
        const result = spawnSync(process.execPath, [process.env.npm_execpath, 'install', '--dry-run', '--ignore-scripts',
            '--no-audit', '--no-fund', '--package-lock=false', '--strict-peer-deps', '--legacy-peer-deps=false', '--install-links'], {
            cwd: root, encoding: 'utf8', timeout: 30000,
        });
        if (result.error) throw result.error;
        return result;
    } finally { rmSync(root, { recursive: true, force: true }); }
}

test('an affected Axios release cannot satisfy the public peer range', { timeout: 45000 }, () => {
    const result = resolvePeer('1.20.0');
    assert.notEqual(result.status, 0, result.stdout);
    assert.match(result.stderr, /ERESOLVE/);
});
test('the first fixed Axios release still satisfies the public peer range', { timeout: 45000 }, () => {
    const result = resolvePeer('1.21.0');
    assert.equal(result.status, 0, result.stderr);
});
