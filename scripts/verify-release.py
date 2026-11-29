"""Audit the actual ZIP allowlist, checksums and fixed metadata; no packages required."""
import hashlib
import json
import pathlib
import zipfile

version = json.loads(pathlib.Path('package.json').read_text())['version']
archive = pathlib.Path(f'artifacts/release/snapmaker-u1-showcase-v{version}.zip')
expected = {
    'README.md', 'INSTALLATION.md', 'CONTRIBUTING.md',
    'docs/development/ARCHITECTURE.md', 'docs/development/COMPATIBILITY.md',
    'docs/development/IMPLEMENTATION_STATUS.md', 'docs/development/FEATURE_PARITY.md', 'docs/PUBLISHING.md', f'docs/releases/v{version}.md', 'CHANGELOG.md', 'LICENSE',
    'THIRD_PARTY_NOTICES.md', 'compatibility.json', 'external-assets.json', 'hacs.json', 'build-inputs.json',
    'snapmaker-u1-showcase.js', 'SHA256SUMS', 'docs/workspace-studio.png', 'examples/dashboard.yaml', 'examples/strategy-options.yaml',
    'LICENSES/Reaper2507-MIT.txt', 'LICENSES/Ironoxx-MIT.txt',
    *[f'LICENSES/{name}-LICENSE.txt' for name in ['lit', 'lit-html', 'lit-element', '@lit-reactive-element']],
}
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert set(z.namelist()) == expected
    assert len(z.namelist()) == len(expected)
    for info in z.infolist():
        assert info.date_time == (1980, 1, 1, 0, 0, 0)
        assert info.compress_type == zipfile.ZIP_STORED
    sums = z.read('SHA256SUMS').decode().splitlines()
    assert len(sums) == len(expected) - 1
    for row in sums:
        digest, name = row.split('  ', 1)
        assert hashlib.sha256(z.read(name)).hexdigest() == digest, name
    assert z.read('snapmaker-u1-showcase.js') == pathlib.Path('dist/snapmaker-u1-showcase.js').read_bytes()
    for notice in ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'LICENSES/Ironoxx-MIT.txt', 'LICENSES/Reaper2507-MIT.txt']:
        assert z.read(notice) == pathlib.Path(notice).read_bytes(), notice
    assert json.loads(z.read('hacs.json'))['filename'] == 'snapmaker-u1-showcase.js'
assert hashlib.sha256(archive.read_bytes()).hexdigest() == pathlib.Path(str(archive) + '.sha256').read_text().split()[0]
print(f'Release ZIP verified: {len(expected)} exact allowlisted files, all checksums and deterministic metadata.')
