// Editor-only storage and image preparation. The game receives inline image data.
const itemLibraryPath = './assets/item-sets/';
const chainField = id => document.getElementById(id);
const copyTiers = tiers => tiers.map(tier => ({ ...tier }));
let editedChainIndex = 0;
let imageJobs = 0;
let builtinImageSets = [];
let savedImageSets = [];
let draftImages = Array(6).fill(null);
let libraryDatabase;

function projectChains(project = config){
  return project.chains || [{ name: 'Цепочка 1', tiers: project.tiers }];
}
function editedTiers(){
  return projectChains()[editedChainIndex].tiers;
}
function replaceEditedTiers(tiers){
  if(config.chains) config.chains[editedChainIndex].tiers = tiers;
  else config.tiers = tiers;
}
function portableProject(){
  const project = { ...config };
  if(project.chains) delete project.tiers;
  return project;
}
function loadForgeProject(loaded){
  const sample = sampleConfig();
  const normalizeTiers = tiers => Array.isArray(tiers) && tiers.length >= 2
    ? tiers.map(tier => ({
        emoji: typeof tier?.emoji === 'string' ? tier.emoji : '✨',
        name: typeof tier?.name === 'string' ? tier.name : ''
      }))
    : copyTiers(sample.tiers);
  const project = { ...sample, ...loaded, tiers: normalizeTiers(loaded.tiers) };
  project.questionDistribution = loaded.questionDistribution === 'classic' ? 'classic' : 'balanced';
  const themeIcon = themeAnvilIcon(project.themeId);
  const icon = typeof loaded.anvilIcon === 'string' ? loaded.anvilIcon.trim() : '';
  if(icon && ['library', 'custom'].includes(loaded.anvilIconSource)){
    project.anvilIcon = icon;
    project.anvilIconSource = loaded.anvilIconSource;
  } else if(!loaded.anvilIconSource && icon && icon !== themeIcon){
    // Preserve explicit overrides saved by the older emoji/URL or upload control.
    project.anvilIcon = icon;
    project.anvilIconSource = 'custom';
  } else {
    project.anvilIcon = themeIcon;
    project.anvilIconSource = 'theme';
  }
  if(Array.isArray(loaded.chains) && loaded.chains.length){
    project.chains = loaded.chains.slice(0, 3).map((chain, index) => ({
      name: String(chain?.name || '').trim().slice(0, 80) || 'Цепочка ' + (index + 1),
      tiers: normalizeTiers(chain?.tiers)
    }));
    delete project.tiers;
  } else delete project.chains;
  editedChainIndex = 0;
  config = project;
}
function confirmTierReplacement(apply, tiers = editedTiers()){
  if(tiers.some(tier => isImageUrl(tier.emoji))){
    showEditorConfirm('Заменить изображения предметов в этой цепочке?', apply,
      { title: 'Заменить набор?', okLabel: 'Заменить' });
  } else apply();
}
function renderChainEditor(){
  const chains = projectChains();
  chainField('chainCount').value = chains.length;
  chainField('chainEditor').replaceChildren(...chains.map((chain, i) => new Option(chain.name, i)));
  chainField('chainEditor').value = editedChainIndex;
  chainField('chainName').value = chains[editedChainIndex].name;
  chainField('cfgTarget').disabled = chains.length > 1 || config.questionDistribution === 'balanced';
}
function setChainCount(count){
  const update = () => {
    const chains = projectChains().slice(0, count);
    while(chains.length < count){
      const index = chains.length;
      chains.push({ name: 'Цепочка ' + (index + 1), tiers: copyTiers(sampleConfig().tiers) });
    }
    config.chains = chains;
    delete config.tiers;
    editedChainIndex = Math.min(editedChainIndex, count - 1);
    render();
  };
  if(count < projectChains().length){
    renderChainEditor();
    showEditorConfirm('Удалить лишние цепочки из проекта?', update,
      { title: 'Уменьшить количество цепочек?', okLabel: 'Удалить' });
  } else update();
}
function isSetImage(file){
  return /^image\/(png|webp)$/i.test(file.type);
}
async function readSetImage(file){
  if(!isSetImage(file)) throw new Error('Выберите файл PNG или WebP.');
  return readImageBlob(file);
}
async function readImageBlob(file){
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение.'));
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = dataUrl;
  try{ await image.decode(); }
  catch(error){ throw new Error('Не удалось открыть изображение.'); }
  return { dataUrl, image, width: image.naturalWidth, height: image.naturalHeight };
}
function chainImagesBusy(){
  if(!imageJobs) return false;
  showEditorToast('Дождитесь загрузки изображений перед экспортом.', 'info');
  return true;
}
async function runImageJob(job){
  if(imageJobs){
    showEditorToast('Дождитесь завершения обработки изображений.', 'info');
    return;
  }
  imageJobs++;
  try{ await job(); }
  catch(error){ showEditorToast(error.message || 'Не удалось обработать набор.', 'error'); }
  finally{ imageJobs--; }
}
function applyImageSet(getImages){
  const project = config;
  const index = editedChainIndex;
  const tiers = editedTiers();
  confirmTierReplacement(() => runImageJob(async () => {
    const images = await getImages();
    if(config !== project || projectChains()[index]?.tiers !== tiers) return;
    const replacement = images.map((emoji, i) => ({ emoji, name: tiers[i]?.name || '' }));
    if(config.chains) config.chains[index].tiers = replacement;
    else config.tiers = replacement;
    render();
  }), tiers);
}

function openLibraryDatabase(){
  if(!libraryDatabase){
    libraryDatabase = new Promise((resolve, reject) => {
      const request = indexedDB.open('knowledge-forge', 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('sets', { keyPath: 'id' });
        request.result.createObjectStore('drafts');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => reject(new Error('Хранилище браузера недоступно.'));
    });
    libraryDatabase.catch(() => { libraryDatabase = undefined; });
  }
  return libraryDatabase;
}
async function libraryRequest(store, mode, operation){
  const db = await openLibraryDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const request = operation(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = transaction.onerror = () => reject(new Error('Не удалось обратиться к хранилищу браузера.'));
  });
}
function saveChainDraft(saved){
  return libraryRequest('drafts', 'readwrite', store => store.put(saved, 'project')).catch(() => {
    try{ localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(saved)); }
    catch(error){ /* Export remains available when local storage is full. */ }
  });
}
function clearChainDraft(){
  return libraryRequest('drafts', 'readwrite', store => store.delete('project')).catch(() => {});
}
function readChainDraft(){
  return libraryRequest('drafts', 'readonly', store => store.get('project')).catch(() => null);
}
function renderImageSources(){
  const source = chainField('tierSource');
  const previous = source.value;
  const group = (label, sets, prefix) => {
    const node = document.createElement('optgroup');
    node.label = label;
    node.append(...sets.map(set => new Option(set.name, prefix + set.id)));
    return node;
  };
  source.replaceChildren(
    new Option('Эмодзи текущей темы', 'emoji'),
    group('Встроенные наборы', builtinImageSets, 'builtin:'),
    group('Моя библиотека', savedImageSets, 'saved:'),
    new Option('Загрузить новый набор…', 'upload')
  );
  if(Array.from(source.options).some(option => option.value === previous)) source.value = previous;
  const select = chainField('savedSets');
  const previousSaved = select.value;
  select.replaceChildren(new Option('Выберите набор', ''),
    ...savedImageSets.map(set => new Option(set.name, set.id)));
  if(savedImageSets.some(set => set.id === previousSaved)) select.value = previousSaved;
}
async function refreshSavedSets(){
  savedImageSets = await libraryRequest('sets', 'readonly', store => store.getAll());
  savedImageSets.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  renderImageSources();
}
async function builtinImages(set){
  return Promise.all(set.tiers.map(async path => {
    const response = await fetch(itemLibraryPath + path);
    if(!response.ok) throw new Error('Не удалось загрузить полное содержимое встроенного набора.');
    const blob = await response.blob();
    return (await readSetImage(blob)).dataUrl;
  }));
}
function validateDraftImages(){
  const missing = draftImages.flatMap((image, i) => image ? [] : [i + 1]);
  if(missing.length) throw new Error('Добавьте изображения для уровней: ' + missing.join(', '));
  return [...draftImages];
}
function libraryButton(text, action, disabled = false){
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'small';
  button.textContent = text;
  button.disabled = disabled;
  button.addEventListener('click', action);
  return button;
}
function renderDraftSlots(){
  const slots = chainField('setSlots');
  slots.replaceChildren();
  draftImages.forEach((image, index) => {
    const row = document.createElement('div');
    row.className = 'row set-slot';
    const label = document.createElement('b');
    label.textContent = 'Уровень ' + (index + 1);
    row.append(label);
    if(image){
      const preview = new Image();
      preview.alt = label.textContent;
      preview.src = image;
      row.append(preview);
    }
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/png,image/webp';
    picker.hidden = true;
    picker.onchange = () => {
      if(!picker.files.length) return;
      runImageJob(async () => {
        draftImages[index] = (await readSetImage(picker.files[0])).dataUrl;
        renderDraftSlots();
      });
    };
    function move(offset){
      const other = index + offset;
      [draftImages[index], draftImages[other]] = [draftImages[other], draftImages[index]];
      renderDraftSlots();
    }
    row.append(picker,
      libraryButton(image ? 'Заменить' : 'Добавить', () => picker.click()),
      libraryButton('Выше', () => move(-1), !image || index === 0),
      libraryButton('Ниже', () => move(1), !image || index === 5),
      libraryButton('Убрать', () => { draftImages[index] = null; renderDraftSlots(); }, !image));
    slots.append(row);
  });
}
function showSheetCrops(image){
  const panel = chainField('sheetCrops');
  panel.hidden = false;
  panel.replaceChildren();
  const description = document.createElement('p');
  description.textContent = 'Проверьте шесть фрагментов. Можно изменить координаты и размеры в пикселях исходного листа.';
  panel.append(description);
  const crops = Array.from({ length: 6 }, (_, index) => {
    const col = index % 3, row = Math.floor(index / 3);
    const x = Math.floor(col * image.naturalWidth / 3);
    const y = Math.floor(row * image.naturalHeight / 2);
    const width = Math.floor((col + 1) * image.naturalWidth / 3) - x;
    const height = Math.floor((row + 1) * image.naturalHeight / 2) - y;
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = 'Уровень ' + (index + 1);
    const canvas = document.createElement('canvas');
    const inputs = [x, y, width, height].map((value, i) => {
      const label = document.createElement('label');
      label.textContent = ['X ', 'Y ', 'Ширина ', 'Высота '][i];
      const input = document.createElement('input');
      input.type = 'number';
      input.min = i < 2 ? 0 : 1;
      input.value = value;
      label.append(input);
      fieldset.append(label);
      return input;
    });
    function bounds(){
      const values = inputs.map(input => input.valueAsNumber);
      const [left, top, w, h] = values;
      if(!values.every(Number.isInteger) || left < 0 || top < 0 || w < 1 || h < 1 ||
        left + w > image.naturalWidth || top + h > image.naturalHeight) return null;
      return values;
    }
    function draw(target, region, scaled){
      const [, , w, h] = region;
      const scale = scaled ? Math.min(1, 120 / Math.max(w, h)) : 1;
      target.width = Math.max(1, Math.round(w * scale));
      target.height = Math.max(1, Math.round(h * scale));
      const context = target.getContext('2d');
      context.imageSmoothingEnabled = false;
      context.drawImage(image, ...region, 0, 0, target.width, target.height);
    }
    function preview(){
      const region = bounds();
      canvas.hidden = !region;
      if(region) draw(canvas, region, true);
    }
    inputs.forEach(input => input.addEventListener('input', preview));
    fieldset.prepend(legend, canvas);
    panel.append(fieldset);
    preview();
    return () => {
      const region = bounds();
      if(!region) throw new Error('Фрагмент уровня ' + (index + 1) + ' выходит за границы листа.');
      const output = document.createElement('canvas');
      draw(output, region, false);
      const dataUrl = output.toDataURL('image/png');
      if(dataUrl === 'data:,') throw new Error('Фрагмент уровня ' + (index + 1) + ' слишком большой.');
      return dataUrl;
    };
  });
  panel.append(
    libraryButton('Принять шесть фрагментов', () => runImageJob(() => {
      draftImages = crops.map(extract => extract());
      panel.hidden = true;
      panel.replaceChildren();
      renderDraftSlots();
    })),
    libraryButton('Отменить обрезку', () => { panel.hidden = true; panel.replaceChildren(); })
  );
}
function initializeChainLibrary(){
  const field = chainField;
  const status = field('libraryStatus');
  const reportError = error => { status.textContent = error.message; };
  field('chainCount').onchange = event => setChainCount(Number(event.target.value));
  field('chainEditor').onchange = event => { editedChainIndex = Number(event.target.value); render(); };
  field('chainName').onchange = event => {
    const name = event.target.value.trim() || 'Цепочка ' + (editedChainIndex + 1);
    if(!config.chains){
      config.chains = projectChains();
      delete config.tiers;
    }
    config.chains[editedChainIndex].name = name;
    renderChainEditor();
    renderPreview();
    scheduleAutosave();
  };
  field('applyTierSource').onclick = () => {
    const source = field('tierSource').value;
    if(source === 'upload'){ field('imageLibrary').open = true; return; }
    if(source === 'emoji'){
      const theme = THEMES.find(item => item.id === config.themeId);
      applyImageSet(() => (theme?.tiers || sampleConfig().tiers).map(tier => tier.emoji));
      return;
    }
    const [kind, id] = source.split(':');
    const set = (kind === 'builtin' ? builtinImageSets : savedImageSets).find(item => item.id === id);
    if(set) applyImageSet(() => kind === 'builtin' ? builtinImages(set) : set.images);
  };
  field('setFiles').onchange = event => {
    const files = Array.from(event.target.files);
    event.target.value = '';
    runImageJob(async () => {
      if(files.length > 6) throw new Error('Выберите не более шести изображений.');
      if(!files.length) return;
      const slots = files.length === 6 ? [0, 1, 2, 3, 4, 5]
        : draftImages.flatMap((image, index) => image ? [] : [index]);
      if(files.length > slots.length) throw new Error('Не хватает пустых уровней. Освободите место или замените отдельный файл.');
      const images = await Promise.all(files.map(readSetImage));
      images.forEach((item, index) => { draftImages[slots[index]] = item.dataUrl; });
      renderDraftSlots();
    });
  };
  field('sheetFile').onchange = event => {
    const file = event.target.files[0];
    event.target.value = '';
    if(file) runImageJob(async () => {
      const { image, width, height } = await readSetImage(file);
      if(width < 3 || height < 2) throw new Error('Лист слишком мал для сетки 3 × 2.');
      showSheetCrops(image);
    });
  };
  field('applyDraftSet').onclick = () => applyImageSet(validateDraftImages);
  field('saveImageSet').onclick = () => runImageJob(async () => {
    const name = field('setName').value.trim();
    if(!name) throw new Error('Введите название набора.');
    const images = validateDraftImages();
    const id = crypto.randomUUID?.() || Date.now() + '-' + Math.random();
    await libraryRequest('sets', 'readwrite', store => store.add({ id, name, images }));
    await refreshSavedSets();
    field('savedSets').value = id;
    status.textContent = 'Набор сохранён в Моей библиотеке.';
  });
  field('savedSets').onchange = () => {
    const set = savedImageSets.find(item => item.id === field('savedSets').value);
    if(set) field('setName').value = set.name;
  };
  field('renameImageSet').onclick = () => runImageJob(async () => {
    const set = savedImageSets.find(item => item.id === field('savedSets').value);
    const name = field('setName').value.trim();
    if(!set || !name) throw new Error('Выберите сохранённый набор и введите новое название.');
    await libraryRequest('sets', 'readwrite', store => store.put({ ...set, name }));
    await refreshSavedSets();
    status.textContent = 'Набор переименован.';
  });
  field('deleteImageSet').onclick = () => {
    const set = savedImageSets.find(item => item.id === field('savedSets').value);
    if(!set) return;
    showEditorConfirm('Удалить набор «' + set.name + '» из Моей библиотеки?', () => runImageJob(async () => {
      await libraryRequest('sets', 'readwrite', store => store.delete(set.id));
      await refreshSavedSets();
      status.textContent = 'Набор удалён.';
    }), { title: 'Удалить набор?', okLabel: 'Удалить' });
  };
  renderDraftSlots();
  renderImageSources();
  refreshSavedSets().catch(reportError);
  fetch(itemLibraryPath + 'manifest.json').then(response => {
    if(!response.ok) throw new Error('Не удалось открыть список встроенных наборов.');
    return response.json();
  }).then(sets => {
    builtinImageSets = sets;
    renderImageSources();
  }).catch(reportError);
}

async function resolveTierImagesForExport(){
  const project = portableProject();
  const chains = projectChains(project).map(chain => ({ ...chain, tiers: copyTiers(chain.tiers) }));
  const remoteImages = new Map();
  const jobs = [];
  for(const [chainIndex, chain] of chains.entries()){
    for(const [index, tier] of chain.tiers.entries()){
      const url = tier.emoji.trim();
      if(!/^https?:\/\//i.test(url)) continue;
      if(!remoteImages.has(url)){
        remoteImages.set(url, fetch(url, { signal: AbortSignal.timeout(10000) }).then(async response => {
          if(!response.ok) throw new Error('Image request failed.');
          const blob = await response.blob();
          if(!blob.type.startsWith('image/')) throw new Error('Response is not an image.');
          return (await readImageBlob(blob)).dataUrl;
        }));
      }
      jobs.push(remoteImages.get(url).then(dataUrl => { tier.emoji = dataUrl; }).catch(() => {
        throw new Error('Цепочка ' + (chainIndex + 1) + ', уровень ' + (index + 1) +
          ': не удалось встроить изображение по ссылке. Скачайте изображение и загрузите его как файл.');
      }));
    }
  }
  if(!jobs.length) return project;
  imageJobs++;
  try{
    const results = await Promise.allSettled(jobs);
    const failure = results.find(result => result.status === 'rejected');
    if(failure) throw failure.reason;
    if(project.chains) project.chains = chains;
    else project.tiers = chains[0].tiers;
    return project;
  }catch(error){
    showEditorToast(error.message, 'error');
    return null;
  }finally{ imageJobs--; }
}
