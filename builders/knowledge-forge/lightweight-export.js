const LIGHTWEIGHT_ICON_SIZE = 192;
const LIGHTWEIGHT_QUESTION_SIZE = 540;
const LIGHTWEIGHT_BACKGROUND_SIZE = 1280;

async function fetchLightweightAsset(url){
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try{
    const response = await fetch(url, { signal: controller.signal });
    if(!response.ok) throw new Error('HTTP ' + response.status);
    return await response.blob();
  }finally{ clearTimeout(timeout); }
}
function lightweightImageFields(project, omitUnused = true){
  const fields = new Map();
  const collect = (object, key, size, pixelated, label) => {
    const url = typeof object[key] === 'string' ? object[key].trim() : '';
    if(!isImageUrl(url)) return;
    if(!fields.has(url)) fields.set(url, { size, pixelated, label, targets: [] });
    const entry = fields.get(url);
    entry.size = Math.max(entry.size, size);
    entry.pixelated ||= pixelated;
    entry.targets.push({ object, key });
  };
  projectChains(project).forEach((chain, index) => chain.tiers.forEach((tier, level) => {
    collect(tier, 'emoji', LIGHTWEIGHT_ICON_SIZE, true, 'Цепочка ' + (index + 1) + ', уровень ' + (level + 1));
  }));
  collect(project, 'anvilIcon', LIGHTWEIGHT_ICON_SIZE, true, 'Картинка наковальни');
  collect(project, 'victoryIconOverride', LIGHTWEIGHT_ICON_SIZE, true, 'Картинка победы');
  if(omitUnused && project.showIntro === false) project.introBgImage = '';
  else collect(project, 'introBgImage', LIGHTWEIGHT_BACKGROUND_SIZE, false, 'Фон вступления');
  project.questions.forEach((question, index) => {
    const label = 'Вопрос ' + (index + 1);
    collect(question, 'q', LIGHTWEIGHT_QUESTION_SIZE, false, label);
    if(question.type === 'multi'){
      question.options.forEach(option => collect(option, 'text', LIGHTWEIGHT_QUESTION_SIZE, false, label));
    } else if(question.type === 'order'){
      question.items.forEach((_, i) => collect(question.items, i, LIGHTWEIGHT_QUESTION_SIZE, false, label));
    } else if(!question.type || question.type === 'single'){
      question.options.forEach((_, i) => collect(question.options, i, LIGHTWEIGHT_QUESTION_SIZE, false, label));
    }
  });
  return fields;
}

async function hasAnimatedFrames(blob){
  // Scan only image container headers. Leave animated PNG and WebP untouched.
  const bytes = new DataView(await blob.arrayBuffer());
  if(blob.type === 'image/webp'){
    return bytes.byteLength > 20 && bytes.getUint32(12) === 0x56503858 && !!(bytes.getUint8(20) & 2);
  }
  if(blob.type !== 'image/png') return false;
  for(let position = 8; position + 12 <= bytes.byteLength;){
    const type = bytes.getUint32(position + 4);
    if(type === 0x6163544c) return true; // acTL
    if(type === 0x49444154) break; // animation control must precede IDAT
    position += 12 + bytes.getUint32(position);
  }
  return false;
}
function canvasBlob(canvas, type, quality){
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}
async function webpPreservesPixels(blob, canvas, original){
  const decoded = await readImageBlob(blob);
  const context = canvas.getContext('2d', { willReadFrequently:true });
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(decoded.image, 0, 0);
  const candidate = context.getImageData(0, 0, canvas.width, canvas.height).data;
  let difference = 0, samples = 0, outliers = 0;
  for(let i = 0; i < original.length; i += 4){
    if(original[i+3] !== candidate[i+3]) return false;
    if(!original[i+3]) continue;
    for(let channel = i; channel < i+3; channel++){
      const delta = Math.abs(original[channel] - candidate[channel]);
      if(delta > 30) return false;
      if(delta > 12) outliers++;
      difference += delta;
      samples++;
    }
  }
  return difference <= 3 * samples && outliers <= samples / 100;
}
async function optimizeLightweightImage(blob, { size, pixelated }){
  const decoded = await readImageBlob(blob);
  const original = { blob, url: decoded.dataUrl };
  if(!/^image\/(png|webp|jpeg)$/.test(blob.type) || await hasAnimatedFrames(blob)) return original;

  const scale = Math.min(1, size / Math.max(decoded.width, decoded.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(decoded.width * scale));
  canvas.height = Math.max(1, Math.round(decoded.height * scale));
  const context = canvas.getContext('2d', { willReadFrequently:true });
  context.imageSmoothingEnabled = !pixelated;
  context.imageSmoothingQuality = 'high';
  context.drawImage(decoded.image, 0, 0, canvas.width, canvas.height);
  const png = await canvasBlob(canvas, 'image/png');
  if(!png) return original;
  let best = scale === 1 && blob.size <= png.size ? blob : png;
  const webp = await canvasBlob(canvas, 'image/webp', 0.97);
  if(webp?.type === 'image/webp' && webp.size < best.size){
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    if(await webpPreservesPixels(webp, canvas, pixels)) best = webp;
  }
  return best.size >= blob.size ? original : { blob: best, url: await lightweightDataUrl(best) };
}
function lightweightDataUrl(blob){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
function replaceExportImages(project, urls, omitUnused){
  const result = structuredClone(project);
  for(const [source, entry] of lightweightImageFields(result, omitUnused)){
    if(!urls.has(source)) continue;
    for(const { object, key } of entry.targets) object[key] = urls.get(source);
  }
  return result;
}

let lightweightMathBundle;
function hasLightweightMath(project){
  if(!project.useLatex) return false;
  const displayText = [project.title, project.subtitle];
  project.questions.forEach(question => {
    displayText.push(question.q);
    if(question.type === 'multi') displayText.push(...question.options.map(option => option.text));
    else if(question.type === 'order') displayText.push(...question.items);
    else if(!question.type || question.type === 'single') displayText.push(...question.options);
  });
  return displayText.some(text => typeof text === 'string' && /\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/.test(text));
}
function loadLightweightMath(){
  if(!lightweightMathBundle){
    const root = './assets/katex/';
    lightweightMathBundle = (async () => {
      const [rawCss, script, license] = await Promise.all(['katex.min.css', 'katex.min.js', 'LICENSE']
        .map(async file => (await fetchLightweightAsset(root + file)).text()));
      let css = rawCss.replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g, '');
      const fonts = [...new Set(css.match(/fonts\/[\w.-]+\.woff2/g))];
      const embedded = await Promise.all(fonts.map(async font => {
        const blob = await fetchLightweightAsset(root + font);
        return 'data:font/woff2;base64,' + await lightweightDataUrl(blob).then(url => url.split(',')[1]);
      }));
      fonts.forEach((font, index) => { css = css.replaceAll(font, embedded[index]); });
      return '<style>/*\n' + license.trim() + '\n*/' + css + '</style><script>' +
        script.replace(/<\/script/gi, '<\\/script') + '<' + '/script>';
    })().catch(error => {
      lightweightMathBundle = undefined;
      throw new Error('Не удалось включить модуль формул. Перезагрузите редактор и повторите экспорт.', { cause:error });
    });
  }
  return lightweightMathBundle;
}

function deduplicateLightweightImages(html){
  const counts = new Map();
  const dataImage = /data:image\/[\w.+-]+(?:;[\w.=+-]+)*;base64,[a-z0-9+/]+=*/gi;
  for(const [url] of html.matchAll(dataImage)) counts.set(url, (counts.get(url) || 0) + 1);
  const shared = [...counts].filter(([, count]) => count > 1).map(([url]) => url);
  if(!shared.length) return html;
  const ids = new Map(shared.map((url, index) => [url, index]));
  let prefix = '__FORGE_IMAGE_';
  while(html.includes(prefix)) prefix += '_';
  const minimized = html.replace(dataImage, url => ids.has(url) ? prefix + ids.get(url) + '__' : url);
  const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
  const wrapper = '<!DOCTYPE html><meta charset="UTF-8"><script>' +
    'const images=' + json(shared) + ';const html=' + json(minimized) + ';' +
    'document.open();document.write(html.replace(/' + prefix + '(\\d+)__/g,(_,i)=>images[i]));document.close();' +
    '<' + '/script>';
  return wrapper.length < html.length ? wrapper : html;
}

async function buildLightweightGenially(project){
  const fields = lightweightImageFields(structuredClone(project));
  const originalUrls = new Map(), optimizedUrls = new Map();
  for(const [url, entry] of fields){
    try{
      const blob = await fetchLightweightAsset(url);
      if(!blob.type.startsWith('image/')) throw new Error('Not an image');
      const optimized = await optimizeLightweightImage(blob, entry);
      originalUrls.set(url, optimized.blob === blob ? optimized.url : await lightweightDataUrl(blob));
      optimizedUrls.set(url, optimized.url);
    }catch(error){
      throw new Error(entry.label + ': не удалось встроить изображение. Проверьте ссылку или загрузите файл.', { cause:error });
    }
  }
  const originalProject = replaceExportImages(project, originalUrls, false);
  const compactProject = replaceExportImages(project, optimizedUrls, true);
  const math = hasLightweightMath(compactProject) ? await loadLightweightMath() : '';
  const html = deduplicateLightweightImages(buildGameHTML(compactProject, false, math));
  const embed = game => buildGeniallyEmbedCode(game, project, 'srcdoc', project.embedWidth || '100%', project.embedHeight || 700);
  return { originalBytes: new Blob([embed(buildGameHTML(originalProject))]).size, code: embed(html) };
}

async function copyLightweightGeniallyCode(){
  if(chainImagesBusy()) return;
  syncSettings();
  const status = document.getElementById('lightweightExportStatus');
  const btn = document.getElementById('copyLightweightGeniallyBtn');
  btn.disabled = true;
  status.textContent = 'Подготовка облегчённого iframe…';
  imageJobs++;
  try{
    const { originalBytes, code } = await buildLightweightGenially(portableProject());
    const bytes = new Blob([code]).size;
    const format = size => new Intl.NumberFormat('ru', { maximumFractionDigits:2 }).format(size / 1048576) + ' МБ';
    status.textContent = 'Исходный iframe: ' + format(originalBytes) + ' · Облегчённый iframe: ' + format(bytes);
    if(bytes >= originalBytes) status.append(' · Размер не уменьшился.');
    if(bytes > RECOMMENDED_GAME_KB * 1024) status.append(' · Большой iframe. Проверьте загрузку в Genially.');
    checkGameWeight(bytes);
    await copyForgeIframeCode(code, btn);
  }catch(error){
    status.textContent = error.message;
    showEditorToast(error.message, 'error');
  }finally{
    imageJobs--;
    btn.disabled = false;
  }
}
