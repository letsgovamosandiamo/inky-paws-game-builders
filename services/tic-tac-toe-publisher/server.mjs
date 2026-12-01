import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import '../../builders/tic-tac-toe/woodland-art.js';
import '../../builders/tic-tac-toe/christmas-art.js';
import '../../builders/tic-tac-toe/project.js';
import '../../builders/tic-tac-toe/game-style.js';
import '../../builders/tic-tac-toe/game.js';
import '../../builders/tic-tac-toe/standalone.js';
import '../../builders/escape-the-wall/themes.js';
import '../../builders/escape-the-wall/project.js';

const repository = 'letsgovamosandiamo/inky-paws-game-builders';
const repositoryID = '1387121550';
const branch = 'main';
const pages = 'https://letsgovamosandiamo.github.io/inky-paws-game-builders/';
const editorOrigin = new URL(pages).origin;
const gitAPI = 'https://api.github.com';
const sessionLifetime = 5 * 60_000;
const maxProjectSize = 40 * 1024 * 1024;
const isKey = value => /^[a-f0-9]{64}$/.test(value || '');
const randomKey = () => randomBytes(32).toString('hex');
const hash = (value, encoding = 'hex') => createHash('sha256').update(value).digest(encoding);

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createPublisher(env, request = fetch) {
  const service = new URL(env.PUBLISHER_ORIGIN);
  const logins = new Set((env.PUBLISHER_LOGINS || '').split(',').map(login => login.trim().toLowerCase()).filter(Boolean));
  if (service.protocol !== 'https:' || service.href !== service.origin + '/' ||
      !env.GITHUB_APP_CLIENT_ID || !env.GITHUB_APP_CLIENT_SECRET || !logins.size) {
    throw new Error('Set PUBLISHER_ORIGIN, PUBLISHER_LOGINS, GITHUB_APP_CLIENT_ID and GITHUB_APP_CLIENT_SECRET.');
  }

  const sessions = new Map();
  const callback = new URL('/auth/callback', service).href;
  const cookieName = state => '__Host-ttt-' + state;
  const cookie = (state, value, age) => cookieName(state) + '=' + value +
    '; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + age;
  function respond(res, code, data) {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  }
  function authPage(res, code, text, headers = {}) {
    res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
    res.end(text);
  }
  function github(path, token, options = {}) {
    return request(gitAPI + path, {
      ...options, redirect: 'error', signal: AbortSignal.timeout(90_000),
      headers: {
        Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token,
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Inky-Paws-Tic-Tac-Toe', ...options.headers
      }
    });
  }

  async function authenticate(req, res, url) {
    if (url.pathname === '/auth') {
      const challenge = url.searchParams.get('challenge');
      if (!isKey(challenge)) return authPage(res, 400, 'Open the publisher from the Tic-Tac-Toe builder.');
      if (sessions.has(challenge) || sessions.size >= 256) {
        return authPage(res, 429, 'The publisher cannot start this sign-in. Return to the builder and try again.');
      }
      const state = randomKey();
      const verifier = randomKey();
      sessions.set(challenge, { state, verifier, expires: Date.now() + sessionLifetime });
      const authorize = new URL('https://github.com/login/oauth/authorize');
      authorize.search = new URLSearchParams({
        client_id: env.GITHUB_APP_CLIENT_ID, redirect_uri: callback, state,
        code_challenge: hash(verifier, 'base64url'), code_challenge_method: 'S256', allow_signup: 'false'
      });
      return authPage(res, 302, '', {
        Location: authorize.href, 'Set-Cookie': cookie(state, challenge, sessionLifetime / 1000)
      });
    }

    const state = url.searchParams.get('state');
    const value = isKey(state) && (req.headers.cookie || '').split(/;\s*/).find(pair => pair.startsWith(cookieName(state) + '='));
    const challenge = value && value.split('=')[1];
    const session = isKey(challenge) && sessions.get(challenge);
    if (!session?.state || !timingSafeEqual(Buffer.from(state), Buffer.from(session.state))) {
      return authPage(res, 400, 'This sign-in has expired. Start again from the builder.');
    }
    delete session.state;
    const headers = { 'Set-Cookie': cookie(state, '', 0) };
    try {
      if (!url.searchParams.get('code')) throw new RequestError(403, 'GitHub sign-in was declined.');
      const exchange = await request('https://github.com/login/oauth/access_token', {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15_000),
        headers: { Accept: 'application/json' },
        body: new URLSearchParams({
          client_id: env.GITHUB_APP_CLIENT_ID, client_secret: env.GITHUB_APP_CLIENT_SECRET,
          code: url.searchParams.get('code'), code_verifier: session.verifier,
          redirect_uri: callback, repository_id: repositoryID
        })
      });
      const token = exchange.ok && (await exchange.json()).access_token;
      if (!token) throw new RequestError(403, 'GitHub could not complete sign-in. Try again from the builder.');
      const user = await github('/user', token);
      const login = user.ok && (await user.json()).login?.toLowerCase();
      if (!logins.has(login)) throw new RequestError(403, 'This GitHub account is not authorised to publish games.');
      const access = await github('/repos/' + repository, token);
      const repo = access.ok && await access.json();
      if (String(repo?.id) !== repositoryID || !repo?.permissions?.push) {
        throw new RequestError(403, 'This GitHub account needs write access to the builder repository.');
      }
      session.token = token;
      session.expires = Date.now() + sessionLifetime;
      return authPage(res, 200, 'GitHub sign-in complete. Return to the Tic-Tac-Toe builder.', headers);
    } catch (error) {
      session.error = error instanceof RequestError ? error.message : 'GitHub sign-in is temporarily unavailable.';
      return authPage(res, 403, session.error, headers);
    } finally {
      delete session.verifier;
    }
  }

  async function readProject(req, game) {
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
      throw new RequestError(415, 'Send a Tic-Tac-Toe project as JSON.');
    }
    if (Number(req.headers['content-length']) > maxProjectSize) {
      throw new RequestError(413, 'The project exceeds the 40 MB publishing limit.');
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > maxProjectSize) {
        req.pause();
        throw new RequestError(413, 'The project exceeds the 40 MB publishing limit.');
      }
      chunks.push(chunk);
    }
    try {
      const state = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (game === 'escape-the-wall') {
        const project = globalThis.EscapeWallProject.read(state);
        if (!project.tasks.length) throw new Error('Add a question before publishing.');
        return project;
      }
      const project = globalThis.TicTacToeProject.read(state);
      if (!project.questions.length) throw new Error('Add a question before publishing.');
      return project;
    } catch (error) {
      throw new RequestError(400, error instanceof SyntaxError ? 'The project JSON is invalid.' : error.message);
    }
  }

  async function upload(req, token, game) {
    const project = await readProject(req, game);
    const isWall = game === 'escape-the-wall';
    const html = isWall ? globalThis.EscapeWallProject.render(project) : globalThis.ticTacToeGameHTML(project);
    const slug = isWall ? game : project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'game';
    const id = slug + '-' + randomUUID();
    const path = 'published-games/' + game + '/' + id + '/index.html';
    const body = JSON.stringify({
      message: 'Publish game ' + id, branch, content: Buffer.from(html).toString('base64')
    });
    let result;
    for (let attempt = 0; attempt < 3; attempt++) {
      result = await github('/repos/' + repository + '/contents/' + path, token, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body
      });
      if (result.status !== 409) break;
      await result.body?.cancel();
      await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
    }
    if (result.status !== 201) {
      if ([401, 403, 404].includes(result.status)) {
        throw new RequestError(403, 'GitHub denied the upload. Check GitHub App access and the main branch permissions.');
      }
      throw new RequestError(502, 'GitHub did not accept the game upload (HTTP ' + result.status + ').');
    }
    const resultData = await result.json();
    return { url: new URL(path, pages).href, sha256: hash(html), commit: resultData.commit.sha };
  }

  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    for (const [key, session] of sessions) if (session.expires <= Date.now()) sessions.delete(key);
    try {
      const url = new URL(req.url, service);
      if (req.method === 'GET' && ['/auth', '/auth/callback'].includes(url.pathname)) {
        return await authenticate(req, res, url);
      }
      if (req.method === 'GET' && url.pathname === '/health') return respond(res, 200, { ok: true });
      const isWall = url.pathname === '/api/publish/escape-the-wall';
      if (!isWall && !['/api/session', '/api/publish'].includes(url.pathname)) return respond(res, 404, { error: 'Route not found.' });
      if (req.headers.origin !== editorOrigin) throw new RequestError(403, 'Publish from the hosted Inky Paws builder.');
      res.setHeader('Access-Control-Allow-Origin', editorOrigin);
      res.setHeader('Vary', 'Origin');
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Authorization, Content-Type'
        });
        return res.end();
      }
      if (req.method !== 'POST') throw new RequestError(405, 'Use POST for publishing requests.');
      const proof = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '')?.[1];
      if (!proof) throw new RequestError(401, 'Sign in to GitHub before publishing.');
      const challenge = hash(proof);
      const session = sessions.get(challenge);
      if (session?.error) {
        sessions.delete(challenge);
        throw new RequestError(403, session.error);
      }
      if (url.pathname === '/api/session') return respond(res, 200, { ready: Boolean(session?.token) });
      if (!session?.token) throw new RequestError(401, 'Sign in to GitHub before publishing.');
      sessions.delete(challenge);
      return respond(res, 201, await upload(req, session.token, isWall ? 'escape-the-wall' : 'tic-tac-toe'));
    } catch (error) {
      if (!(error instanceof RequestError)) {
        console.error('Publisher request failed:', error.name);
      }
      if (!res.headersSent) respond(res, error.status || 502, {
        error: error instanceof RequestError ? error.message : 'The publisher could not complete this request. Check the deployment before retrying.'
      });
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createServer(createPublisher(process.env)).listen(Number(process.env.PORT) || 8080);
}
