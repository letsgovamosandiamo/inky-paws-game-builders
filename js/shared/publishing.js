(() => {
  const files = () => window.InkyBuilderFiles({});
  const hex = bytes => Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  const digest = async bytes => hex(await crypto.subtle.digest('SHA-256', bytes));
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const validReceipt = (receipt, game) => {
    const site = new URL('../../published-games/' + game + '/', location.href);
    const url = new URL(receipt.url);
    return url.origin === site.origin && url.pathname.startsWith(site.pathname) &&
      /^[a-z0-9-]+\/index\.html$/.test(url.pathname.slice(site.pathname.length)) &&
      !url.search && !url.hash && !url.username && !url.password &&
      /^[a-f0-9]{64}$/.test(receipt.sha256);
  };

  async function upload(game, produce, status) {
    if (!window.ticTacToePublisherURL) throw new Error('Automatic publishing needs the administrator to configure the shared GitHub publisher. Download HTML is available.');
    const endpoint = new URL(window.ticTacToePublisherURL);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) throw new Error('The publisher must use HTTPS.');
    const popup = window.open('about:blank', '_blank', 'popup');
    if (!popup) throw new Error('Allow the GitHub sign-in popup and try again.');
    popup.opener = null;
    const proof = hex(crypto.getRandomValues(new Uint8Array(32)));
    const api = async (route, options = {}) => {
      const response = await fetch(new URL(route, endpoint), {
        signal: AbortSignal.timeout(15_000), ...options, method: 'POST', credentials: 'omit', cache: 'no-store', redirect: 'error',
        headers: { Authorization: 'Bearer ' + proof, ...options.headers }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Publishing service could not complete the request.');
      return data;
    };
    try {
      status('Preparing game…');
      const payload = await produce();
      if (payload == null) return null;
      const signIn = new URL('/auth', endpoint);
      signIn.searchParams.set('challenge', await digest(new TextEncoder().encode(proof)));
      popup.location.replace(signIn.href);
      status('Sign in to GitHub to publish this game.');
      const until = Date.now() + 3 * 60_000;
      while (!(await api('/api/session')).ready) {
        if (Date.now() >= until) throw new Error('GitHub sign-in timed out. Try again when ready.');
        await delay(1500);
      }
      status('Uploading to GitHub…');
      const route = game === 'tic-tac-toe' ? '/api/publish' : '/api/publish/' + game;
      const receipt = await api(route, { headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(120_000) });
      if (!validReceipt(receipt, game)) throw new Error('The publisher returned an invalid game URL.');
      return receipt;
    } finally {
      if (!popup.closed) popup.close();
    }
  }

  async function verify(receipt, status) {
    status('Waiting for GitHub Pages…');
    const deadline = Date.now() + 90_000;
    while (Date.now() < deadline) {
      try {
        const check = new URL(receipt.url);
        check.searchParams.set('verify', String(Date.now()));
        const result = await fetch(check, {
          credentials: 'omit', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10_000)
        });
        if (result.ok && await digest(await result.arrayBuffer()) === receipt.sha256) return true;
      } catch {}
      await delay(4500);
    }
    return false;
  }

  function startClipboard() {
    if (!window.ClipboardItem || !navigator.clipboard?.write) return null;
    let resolve, reject;
    const bytes = new Promise((yes, no) => { resolve = yes; reject = no; });
    bytes.catch(() => {});
    try {
      const copied = navigator.clipboard.write([new ClipboardItem({ 'text/plain': bytes })]).then(() => true, () => false);
      return { resolve: text => resolve(new Blob([text], { type: 'text/plain' })), cancel: reject, copied };
    } catch (error) {
      reject(error);
      return null;
    }
  }

  function mount({ game, anchor, produce, download, projectPayload = false, height = 720 }) {
    if (!anchor || anchor.closest('[data-inky-publish]')) return;
    const section = document.createElement('section');
    section.dataset.inkyPublish = game;
    section.translate = false;
    section.innerHTML = '<h2>Save &amp; Publish</h2><div class="inky-publish-actions"></div>' +
      '<p role="status"></p><div class="inky-publish-result" hidden><a target="_blank" rel="noopener">Open published game</a>' +
      '<label>Iframe code<textarea readonly rows="3"></textarea></label><button type="button">Copy iframe code</button></div>';
    anchor.before(section);
    const actions = section.querySelector('.inky-publish-actions');
    const makeButton = (text, target = actions) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      target.append(button);
      return button;
    };
    const downloadButton = download ? makeButton('Download HTML') : anchor;
    if (!download && anchor.tagName === 'BUTTON') {
      anchor.removeAttribute('hidden');
      anchor.textContent = 'Download HTML';
      actions.append(anchor);
    }
    const publish = makeButton('Publish & Copy iframe');
    const status = text => { section.querySelector('[role=status]').textContent = text; };
    const result = section.querySelector('.inky-publish-result');
    const field = result.querySelector('textarea');
    const link = result.querySelector('a');
    const key = 'inky-pending-publication:' + game;
    let receipt = null;
    try {
      const stored = JSON.parse(sessionStorage.getItem(key));
      if (stored && validReceipt(stored, game)) receipt = stored;
    } catch {}
    const updateButton = () => { publish.textContent = receipt ? 'Resume checking publication' : 'Publish & Copy iframe'; };
    updateButton();
    if (download) downloadButton.onclick = async () => {
      try { await download(); } catch (error) { status(error.message); }
    };
    result.querySelector('button').onclick = async () => {
      try { await files().copy(field.value); status('Iframe copied'); }
      catch { field.focus(); field.select(); status('Copy the selected iframe code.'); }
    };
    publish.onclick = async () => {
      const pendingCopy = startClipboard();
      publish.disabled = true;
      result.hidden = true;
      field.value = '';
      link.removeAttribute('href');
      try {
        if (!receipt) {
          receipt = await upload(game, async () => {
            const snapshot = await produce();
            if (snapshot == null) return null;
            return projectPayload ? snapshot : { html: snapshot, title: document.title };
          }, status);
          if (!receipt) { status('Publishing cancelled.'); return; }
          try { sessionStorage.setItem(key, JSON.stringify(receipt)); } catch {}
        }
        if (!await verify(receipt, status)) {
          status('GitHub accepted the game. Resume checking to wait for this same publication.');
          return;
        }
        const frame = document.createElement('iframe');
        frame.title = document.querySelector('h1')?.textContent.trim() || game;
        frame.src = receipt.url;
        frame.width = '100%';
        frame.height = String(height);
        frame.style.border = '0';
        frame.allow = 'autoplay; fullscreen';
        frame.allowFullscreen = true;
        field.value = frame.outerHTML;
        link.href = receipt.url;
        result.hidden = false;
        receipt = null;
        try { sessionStorage.removeItem(key); } catch {}
        if (pendingCopy) {
          pendingCopy.resolve(field.value);
          if (await pendingCopy.copied) { status('Iframe copied'); return; }
        }
        status('Game published. Copy the iframe code below.');
      } catch (error) {
        status(error.message);
      } finally {
        pendingCopy?.cancel(new Error('Clipboard request ended'));
        publish.disabled = false;
        updateButton();
      }
    };
    return section;
  }

  function downloadHTML(game, produce) {
    return async () => {
      const html = await produce();
      if (html != null) files().download(html, 'text/html;charset=utf-8', game + '.html');
    };
  }
  window.InkyPublishing = { mount, downloadHTML };
})();
