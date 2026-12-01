import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import test from 'node:test';
import { createPublisher } from './server.mjs';

const origin = 'https://letsgovamosandiamo.github.io';
const service = 'https://publisher.example';
const hash = proof => createHash('sha256').update(proof).digest('hex');

test('OAuth authorization, fixed publishing destination and standalone output', async t => {
  const env = {
    PUBLISHER_ORIGIN: service, PUBLISHER_LOGINS: 'approved,read-only',
    GITHUB_APP_CLIENT_ID: 'test-client', GITHUB_APP_CLIENT_SECRET: 'test-secret'
  };
  const uploads = [];
  const request = async (input, options) => {
    const url = new URL(input);
    if (url.hostname === 'github.com') {
      assert.equal(options.body.get('client_secret'), 'test-secret');
      assert.equal(options.body.get('repository_id'), '1387121550');
      assert.equal(options.body.get('redirect_uri'), service + '/auth/callback');
      assert.equal(options.body.get('code_verifier')?.length, 64);
      return Response.json({ access_token: 'github-token-' + options.body.get('code') });
    }
    const login = options.headers.Authorization.replace('Bearer github-token-', '');
    if (url.pathname === '/user') return Response.json({ login });
    if (url.pathname === '/repos/letsgovamosandiamo/inky-paws-game-builders') {
      return Response.json({ id: 1387121550, permissions: { push: login === 'approved' } });
    }
    assert.equal(login, 'approved');
    assert.match(url.pathname, /^\/repos\/letsgovamosandiamo\/inky-paws-game-builders\/contents\/published-games\/(?:tic-tac-toe|escape-the-wall|flying-quiz)\/[a-z0-9-]+\/index\.html$/);
    const previous = uploads.find(item => item.path === url.pathname);
    if (previous && !options.method) {
      const sha = createHash('sha1').update('blob ' + Buffer.byteLength(previous.html) + '\0').update(previous.html).digest('hex');
      return Response.json({ sha });
    }
    assert.equal(options.method, 'PUT');
    if (previous) return Response.json({ message: 'sha required' }, { status: 422 });
    const body = JSON.parse(options.body);
    assert.equal(body.branch, 'main');
    assert.equal(body.sha, undefined);
    uploads.push({ path: url.pathname, html: Buffer.from(body.content, 'base64').toString() });
    return Response.json({ commit: { sha: 'upload-commit' } }, { status: 201 });
  };
  const server = createServer(createPublisher(env, request));
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const api = (path, proof, body, caller = origin) => fetch(base + '/api/' + path, {
    method: 'POST', headers: {
      Origin: caller, 'Content-Type': 'application/json', ...(proof ? { Authorization: 'Bearer ' + proof } : {})
    }, body: JSON.stringify(body)
  });
  async function signIn(login) {
    const proof = randomBytes(32).toString('hex');
    const start = await fetch(base + '/auth?challenge=' + hash(proof), { redirect: 'manual' });
    assert.equal(start.status, 302);
    const authorization = new URL(start.headers.get('location'));
    assert.equal(authorization.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(authorization.searchParams.has('client_secret'), false);
    const callback = base + '/auth/callback?state=' + authorization.searchParams.get('state') + '&code=' + login;
    assert.equal((await fetch(callback)).status, 400);
    const cookies = start.headers.get('set-cookie');
    assert.match(cookies, /Secure; HttpOnly; SameSite=Lax/);
    const result = await fetch(callback, { headers: { Cookie: cookies.split(';')[0] } });
    assert.equal(result.status, login === 'approved' ? 200 : 403);
    return proof;
  }

  assert.equal((await api('publish')).status, 401);
  assert.equal((await api('publish', 'b'.repeat(64))).status, 401);
  assert.equal((await api('publish', undefined, {}, 'https://other.example')).status, 403);
  assert.equal(uploads.length, 0);
  const unlisted = await signIn('unlisted');
  const readonly = await signIn('read-only');
  assert.match((await (await api('session', unlisted)).json()).error, /not authorised/);
  assert.match((await (await api('session', readonly)).json()).error, /write access/);
  assert.equal(uploads.length, 0);

  const invalid = await signIn('approved');
  assert.equal((await api('publish', invalid, { html: '<script>alert(1)</script>' })).status, 400);
  const project = globalThis.TicTacToeProject.create();
  const urls = new Set();
  for (const [name, gameplay] of [['Thanksgiving Woodland', 'switch'], ['Woodland Christmas', 'keep']]) {
    const proof = await signIn('approved');
    assert.deepEqual(await (await api('session', proof)).json(), { ready: true });
    project.theme = structuredClone(globalThis.TicTacToeProject.presets[name]);
    project.themePreset = name;
    project.rules.gameplay = gameplay;
    project.questions = structuredClone(globalThis.TicTacToeProject.presetQuestions[name]);
    project.theme.tokens[1] = globalThis.ticTacToeChristmasArt.fox;
    const result = await api('publish', proof, project);
    assert.equal(result.status, 201);
    const uploaded = uploads.at(-1);
    const publication = await result.json();
    assert.equal(publication.url, origin + '/inky-paws-game-builders/' + uploaded.path.split('/contents/')[1]);
    assert.equal(publication.sha256, hash(uploaded.html));
    assert.equal(uploaded.html, globalThis.ticTacToeGameHTML(globalThis.TicTacToeProject.read(project)));
    assert.doesNotMatch(uploaded.html, /github-token-|test-secret|publisher\.example/);
    urls.add(publication.url);
    assert.equal((await api('publish', proof, project)).status, 401);
  }
  assert.equal(urls.size, 2);
  assert.equal(uploads.length, 2);

  const wallState = {
    theme: 'mountains',
    settings: { 's-txt-win': 'You said "three"!\nYou escaped the wall.', 's-lang': 'EN' },
    tasks: [{ type: 'choice', q: 'How many sides does a triangle have?', correct: 'Three', wrongs: 'Two | Four' }]
  };
  assert.equal((await api('publish/escape-the-wall', undefined, wallState)).status, 401);
  const wallProof = await signIn('approved');
  const wallResult = await api('publish/escape-the-wall', wallProof, wallState);
  assert.equal(wallResult.status, 201);
  const wallPublication = await wallResult.json();
  assert.match(wallPublication.url, /\/published-games\/escape-the-wall\//);
  assert.equal(uploads.at(-1).html, globalThis.EscapeWallProject.render(wallState));
  assert.equal(wallPublication.sha256, hash(uploads.at(-1).html));
  assert.equal(uploads.length, 3);

  assert.equal((await api('publish/unknown-builder')).status, 404);
  assert.equal((await api('publish/flying-quiz', await signIn('approved'), { html: '<a href="https://example.com">Link</a>' })).status, 400);
  const legacy = { title: 'Example "Quiz"', html: '<!doctype html><html><body><script>document.body.textContent = "A & B";</script></body></html>' };
  const legacyRoute = 'publish/flying-quiz';
  const first = await api(legacyRoute, await signIn('approved'), legacy);
  assert.equal(first.status, 201);
  const published = await first.json();
  const shell = uploads.at(-1).html;
  assert.match(shell, /sandbox="allow-scripts allow-forms allow-downloads allow-popups"/);
  assert.doesNotMatch(shell, /allow-same-origin|<script>/);
  assert.ok(shell.includes('&lt;script&gt;document.body.textContent = &quot;A &amp; B&quot;;'));
  const repeat = await api(legacyRoute, await signIn('approved'), legacy);
  assert.deepEqual(await repeat.json(), { url: published.url, sha256: published.sha256 });
  assert.equal(uploads.length, 4);
});
