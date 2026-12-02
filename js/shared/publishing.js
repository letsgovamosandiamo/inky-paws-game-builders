(() => {
  const files = () => window.InkyBuilderFiles({});
  const sandbox = 'allow-scripts allow-forms allow-downloads allow-popups';
  const allow = 'autoplay; fullscreen';
  const escapeAttribute = value => value.replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

  function encodeHTML(html) {
    const bytes = new TextEncoder().encode(html);
    const chunks = [];
    // A multiple of three prevents padding between independently encoded chunks.
    const chunkSize = 0x6000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      chunks.push(btoa(String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))));
    }
    return chunks.join('');
  }

  function buildBundle(html, title) {
    if (typeof html !== 'string' || !html.trim()) throw new Error('The game exporter returned no HTML.');
    const payload = encodeHTML(html);
    // Keep the bootstrap document empty. Some embed hosts leave its markup
    // in place when they process the decoded game.
    const loader = '<!doctype html><html lang="en"><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<body><script>(()=>{' +
      'try{const binary=atob("' + payload + '"), bytes=new Uint8Array(binary.length);' +
      'for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);' +
      'const html=new TextDecoder("utf-8",{fatal:true}).decode(bytes);' +
      'if(!html.trim())throw new Error("Empty game");document.open();document.write(html);document.close();' +
      '}catch(error){const alert=document.createElement("p");alert.setAttribute("role","alert");' +
      'alert.textContent="Could not load the embedded game.";' +
      'const root=document.documentElement||document.appendChild(document.createElement("html"));' +
      'const body=document.body||root.appendChild(document.createElement("body"));body.replaceChildren(alert);document.close();' +
      'console.error(error);}})();<\/script></body></html>';
    const code = '<iframe title="' + escapeAttribute(title) + '" width="960" height="540" ' +
      'style="display:block;width:100%;max-width:960px;height:auto;aspect-ratio:16/9;border:0" sandbox="' + sandbox +
      '" allow="' + allow + '" allowfullscreen srcdoc="' + escapeAttribute(loader) + '"></iframe>';
    return { loader, code, size: new Blob([code]).size };
  }

  function mount({ game, anchor, produce, download }) {
    if (!anchor || anchor.closest('[data-inky-publish]')) return;
    const section = document.createElement('section');
    section.dataset.inkyPublish = game;
    section.translate = false;
    section.innerHTML = '<h2>Save &amp; Publish</h2><div class="inky-publish-actions"></div>' +
      '<p role="status"></p><div class="inky-publish-result" hidden>' +
      '<p data-iframe-size></p><label>Iframe code<textarea readonly spellcheck="false" rows="3"></textarea></label>' +
      '<div class="inky-publish-actions"><button type="button" data-copy-iframe>Copy iframe</button>' +
      '<button type="button" data-preview-iframe>Preview iframe</button></div><div data-iframe-preview></div></div>';
    anchor.before(section);
    const actions = section.querySelector('.inky-publish-actions');
    function button(text) {
      const element = document.createElement('button');
      element.type = 'button';
      element.textContent = text;
      actions.append(element);
      return element;
    }
    if (download) {
      button('Download HTML').onclick = async () => {
        try { await download(); } catch (error) { status(error.message); }
      };
    } else {
      anchor.removeAttribute('hidden');
      anchor.textContent = 'Download HTML';
      actions.append(anchor);
    }
    const generate = button('Get iframe');
    const status = message => { section.querySelector('[role=status]').textContent = message; };
    const result = section.querySelector('.inky-publish-result');
    const field = result.querySelector('textarea');
    const preview = result.querySelector('[data-iframe-preview]');
    let bundle;

    generate.onclick = async () => {
      generate.disabled = true;
      result.hidden = true;
      preview.replaceChildren();
      bundle = null;
      field.value = '';
      status('Generating iframe…');
      try {
        const html = await produce();
        if (html == null) { status('Iframe generation cancelled.'); return; }
        const title = document.querySelector('h1')?.textContent.trim() || game;
        bundle = buildBundle(html, title);
        field.value = bundle.code;
        const mib = bundle.size / 1048576;
        const size = mib >= 1 ? mib.toFixed(2) + ' MiB' : (bundle.size / 1024).toFixed(1) + ' KiB';
        result.querySelector('[data-iframe-size]').textContent = 'Iframe code size: ' + size +
          (mib > 10 ? '. Very large. Your embedding platform may reject the code; use Download HTML if it does.' :
           mib > 5 ? '. Large exports may take longer to paste or load.' : '.');
        result.hidden = false;
        status('Iframe ready. Linked third-party media still require internet access.');
      } catch (error) {
        status(error.message || 'Could not generate the iframe.');
      } finally {
        generate.disabled = false;
      }
    };

    result.querySelector('[data-copy-iframe]').onclick = async () => {
      if (!bundle) return;
      try { await files().copy(bundle.code); status('Iframe copied'); }
      catch { field.focus(); field.select(); status('Copy the selected iframe code.'); }
    };
    result.querySelector('[data-preview-iframe]').onclick = () => {
      if (!bundle) return;
      const frame = document.createElement('iframe');
      frame.title = 'Exported game preview';
      frame.width = '960';
      frame.height = '540';
      frame.setAttribute('sandbox', sandbox);
      frame.allow = allow;
      frame.allowFullscreen = true;
      frame.srcdoc = bundle.loader;
      preview.replaceChildren(frame);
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
