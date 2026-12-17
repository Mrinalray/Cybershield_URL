const test = require('node:test');
const assert = require('node:assert/strict');
const { validateExternalUrl } = require('../urlValidator');

test('blocks loopback, private, link-local, and non-http URLs (#219)', () => {
  const blocked = [
    'http://127.0.0.1/admin',
    'http://127.0.1.1:8080',
    'http://localhost:3000/test',
    'http://sub.localhost/test',
    'http://10.0.0.1/internal',
    'http://172.16.5.4/internal',
    'http://192.168.1.1/router',
    'http://169.254.169.254/latest/meta-data/',
    'http://0.0.0.0/',
    'http://[::1]:3000/',
    'http://[::ffff:127.0.0.1]/',
    'http://[fe80::1]/',
    'http://[fd00::1]/',
    'file:///etc/passwd',
  ];

  for (const url of blocked) {
    const res = validateExternalUrl(url);
    assert.equal(res.ok, false, `Expected ${url} to be blocked`);
  }
});

test('allows public http and https URLs (#219)', () => {
  for (const url of [
    'https://example.com',
    'http://example.org/path?q=1',
    'https://8.8.8.8/',
  ]) {
    const res = validateExternalUrl(url);
    assert.equal(res.ok, true, `Expected ${url} to be allowed`);
  }
});

test('rejects malformed URLs with Invalid URL format', () => {
  const res = validateExternalUrl('not-a-url');
  assert.equal(res.ok, false);
  assert.equal(res.error, 'Invalid URL format');
});
