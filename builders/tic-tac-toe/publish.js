window.publishTicTacToe = async function (project, status, game = 'tic-tac-toe') {
  if (!window.ticTacToePublisherURL) {
    throw new Error('Automatic publishing requires the school or repository administrator to configure the GitHub publisher. Download HTML is available now.');
  }
  const endpoint = new URL(window.ticTacToePublisherURL);
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) {
    throw new Error('The GitHub publisher must use an HTTPS service URL.');
  }
  const popup = window.open('about:blank', '_blank', 'popup');
  if (!popup) throw new Error('Allow pop-ups for the builder so you can sign in to GitHub.');
  popup.opener = null;
  const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  const proof = hex(crypto.getRandomValues(new Uint8Array(32)));
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const path = route => new URL(route, endpoint.origin);
  async function api(route, options = {}) {
    const result = await fetch(path(route), {
      signal: AbortSignal.timeout(15_000), ...options,
      method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { Authorization: 'Bearer ' + proof, ...options.headers }
    });
    const data = await result.json();
    if (!result.ok) throw new Error(data.error || 'The publishing service could not complete the request.');
    return data;
  }
  let published;
  try {
    const challenge = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(proof)));
    const signIn = path('/auth');
    signIn.searchParams.set('challenge', challenge);
    popup.location.replace(signIn.href);
    status('Sign in to GitHub to publish this game.');
    const expires = Date.now() + 3 * 60_000;
    while (!(await api('/api/session')).ready) {
      if (Date.now() >= expires) throw new Error('GitHub sign-in timed out. Start publishing again when you’re ready.');
      await delay(1500);
    }
    status('Uploading to GitHub…');
    const route = game === 'tic-tac-toe' ? '/api/publish' : '/api/publish/' + game;
    published = await api(route, {
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(project), signal: AbortSignal.timeout(120_000)
    });
  } finally {
    if (!popup.closed) popup.close();
  }
  const url = new URL(published.url);
  const sitePath = new URL('../../published-games/' + game + '/', location.href);
  if (url.origin !== sitePath.origin || !url.pathname.startsWith(sitePath.pathname) ||
      !/^[a-z0-9-]+\/index\.html$/.test(url.pathname.slice(sitePath.pathname.length)) ||
      !/^[a-f0-9]{64}$/.test(published.sha256)) {
    throw new Error('The publishing service returned an invalid game URL.');
  }
  status('Waiting for GitHub Pages…');
  const deadline = Date.now() + 7 * 60_000;
  while (Date.now() < deadline) {
    try {
      const check = new URL(url);
      check.searchParams.set('verify', String(Date.now()));
      const result = await fetch(check, {
        credentials: 'omit', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000)
      });
      if (result.ok && hex(await crypto.subtle.digest('SHA-256', await result.arrayBuffer())) === published.sha256) {
        return url.href;
      }
    } catch {
      // A transient network error can occur while Pages is deploying.
    }
    await delay(5000);
  }
  throw new Error('GitHub accepted the game, but GitHub Pages has not served it yet. Ask your administrator to check commit ' + published.commit + ' before republishing.');
};
