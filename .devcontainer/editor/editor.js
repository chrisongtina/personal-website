'use strict';

const $ = selector => document.querySelector(selector);
const symbols = {
  desktop:'M2 4h20v13H2z M12 17v4 M8 21h8',
  mobile:'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1 M11 19h2',
  undo:'M9 5 3 11l6 6 M3 11h12q6 0 6 6v2',
  redo:'M15 5l6 6-6 6 M21 11H9q-6 0-6 6v2',
  restore:'M3 10a9 9 0 1 1 1 7 M3 4v6h6 M12 7v5l3 2',
  eye:'M1 12Q12-4 23 12 12 28 1 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  x:'M5 5l14 14M19 5 5 19',
  plus:'M12 4v16 M4 12h16',
  menu:'M3 5h18M3 12h18M3 19h18',
  work:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  about:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21q0-7 8-7t8 7',
  contact:'M2 4h20v16H2z M2 5l10 8L22 5',
  more:'M5 12h.3M12 12h.3M19 12h.3',
  grip:'M8 5h.3M16 5h.3M8 12h.3M16 12h.3M8 19h.3M16 19h.3',
  back:'M11 5l-7 7 7 7 M4 12h16',
  upload:'M12 16V3 M6 9l6-6 6 6 M4 15v6h16v-6',
  trash:'M3 6h18 M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  pen:'M4 16 17 3l4 4-13 13-5 1z M14 6l4 4'
};
function icon(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = '<path stroke="currentColor" stroke-width="' +
    (['more','grip'].includes(id) ? 3.4 : 1.8) +
    '" stroke-linecap="round" stroke-linejoin="round" fill="none" d="' + symbols[id] + '"/>';
  return svg;
}
for (const button of document.querySelectorAll('[data-icon]')) button.prepend(icon(button.dataset.icon));
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function button(label, symbol, action, cls) {
  const b = el('button', label, cls);
  b.type = 'button';
  if (symbol) b.prepend(icon(symbol));
  b.onclick = action;
  return b;
}
let noticeTimer;
function message(text, link) {
  const box = $('#message');
  box.textContent = text;
  if (link) {
    const a = el('a','Track deployment ↗');
    a.href = link;
    a.target = '_blank';
    a.rel = 'noopener';
    box.append(' ',a);
  }
  box.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => box.hidden = true, 8500);
}

const dialog = $('dialog');
const fields = $('#fields');
$('#cancel').onclick = $('#close').onclick = () => dialog.close();
function modal(title, label, submit, danger = false) {
  $('dialog h2').textContent = title;
  fields.replaceChildren();
  $('#save').hidden = !label;
  $('#save').textContent = label;
  $('#save').classList.toggle('danger',danger);
  $('#save').disabled = false;
  $('#cancel').hidden = !label;
  $('form').onsubmit = async event => {
    event.preventDefault();
    $('#save').disabled = true;
    try {
      await submit();
      dialog.close();
    } catch (error) {
      let warning = $('#warning');
      if (!warning) {
        warning = el('p','','danger');
        warning.id = 'warning';
        warning.setAttribute('role','alert');
        fields.append(warning);
      }
      warning.textContent = error.message;
    } finally { $('#save').disabled = false; }
  };
  dialog.showModal();
}
function field(title, value = '', type = 'text', required = false) {
  const label = el('label', title);
  const input = el(type === 'textarea' ? 'textarea' : 'input');
  if (type !== 'textarea') input.type = type;
  if (type === 'file') input.accept = 'image/jpeg,image/png,image/webp,image/gif';
  else input.value = value;
  input.required = required;
  label.append(input);
  fields.append(label);
  return input;
}
function confirmAction(title, description, label, action) {
  modal(title,label,action,true);
  fields.append(el('p',description));
}
function options(title, entries) {
  modal(title);
  for (const [label, action] of entries) {
    if (action) fields.append(button(label, null, () => { dialog.close(); action(); },
      /^(Delete|Remove)/.test(label) ? 'danger' : ''));
  }
}

let base, published, data, frame, db;
let files = {};
let page = 'work';
let preview = false, phone = false, publishing = false;
const past = [], future = [];
const current = () => data.projects.find(p => page === 'project/' + p.slug);
const photos = project => [project, ...(project.additional || [])];
const dirty = () => JSON.stringify(data) !== JSON.stringify(published);
const source = path => files[path] || '/site/' + base + '/' + path;

function uploads() {
  const used = {};
  for (const photo of [data.profileImage, ...data.projects.flatMap(photos)]) {
    if (photo && files[photo.image]) used[photo.image] = files[photo.image];
  }
  return used;
}

function controls() {
  $('#undo').disabled = !past.length || preview;
  $('#redo').disabled = !future.length || preview;
  $('#discard').disabled = $('#publish').disabled = !dirty() || publishing;
}

// The draft belongs to this browser and private port. Uploaded bytes stay local until Publish.
let pendingWrite;
let version = 0;
function save(typing = false) {
  controls();
  clearTimeout(pendingWrite);
  const id = ++version;
  const changed = dirty();
  const status = $('#status');
  status.textContent = changed ? 'Draft in this tab' : 'Up to date';
  if (!db) return;
  function persist() {
    const tx = db.transaction('drafts','readwrite');
    const store = tx.objectStore('drafts');
    if (changed) store.put({ base, data, files:uploads() },'current');
    else store.delete('current');
    tx.oncomplete = () => {
      if (id === version && changed) status.textContent = 'Draft saved locally';
    };
    tx.onabort = () => message('Could not save in this browser. Keep this tab open until you publish.');
  }
  // Avoid copying large image uploads to IndexedDB on each keystroke.
  if (typing) pendingWrite = setTimeout(persist,250);
  else persist();
}
async function loadDraft() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('portfolio-editor',1);
    open.onupgradeneeded = () => open.result.createObjectStore('drafts');
    open.onerror = reject;
    open.onsuccess = () => {
      db = open.result;
      const read = db.transaction('drafts').objectStore('drafts').get('current');
      read.onsuccess = () => resolve(read.result);
      read.onerror = reject;
    };
  });
}

function snapshot() { return { data: structuredClone(data), page }; }
function remember(previous) {
  past.push(previous);
  if (past.length > 50) past.shift();
  future.length = 0;
}
function historyStep(from,to) {
  if (!from.length) return;
  to.push(snapshot());
  const state = from.pop();
  data = state.data;
  page = state.page;
  save();
  render();
}
function change(edit, destination = page) {
  remember(snapshot());
  edit();
  save();
  navigate(destination, destination === page);
}
function navigate(destination, preserve = false) {
  page = destination;
  document.body.classList.remove('menu-open');
  render(preserve);
}
$('#undo').onclick = () => historyStep(past, future);
$('#redo').onclick = () => historyStep(future, past);
$('#discard').onclick = () => confirmAction('Discard draft?', 'This removes all unpublished changes from this browser.',
  'Discard', () => {
    files = {};
    past.length = future.length = 0;
    data = structuredClone(published);
    save();
    navigate('work');
  });

$('#publish').onclick = () => {
  modal('Publish changes?', 'Publish to GitHub', async () => {
    publishing = true;
    controls();
    $('#save').textContent = 'Publishing…';
    $('#cancel').disabled = $('#close').disabled = true;
    try {
      const payload = JSON.stringify({base, data, files:uploads()});
      if (payload.length > 63 * 1024 ** 2) throw Error('Publish fewer than 45 MB of new images at once.');
      const response = await fetch('/publish', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:payload
      });
      const result = await response.text();
      if (!response.ok) throw Error(result.slice(0,250));
      if (!/^[a-f0-9]{40}$/.test(result)) throw Error('Reconnect to GitHub and reload the editor.');
      base = result;
      published = structuredClone(data);
      files = {};
      past.length = future.length = 0;
      save();
      render(true);
      message('Published to main. GitHub Pages is updating.', 'https://github.com/chrisongtina/personal-website/actions?query=branch%3Amain');
    } finally {
      publishing = false;
      controls();
      $('#cancel').disabled = $('#close').disabled = false;
      $('#save').textContent = 'Publish to GitHub';
    }
  });
  const count = Object.keys(uploads()).length;
  fields.append(el('p','Your portfolio and ' + count + ' new image' + (count === 1 ? '' : 's') +
    ' will be committed to main and visible to everyone when GitHub Pages finishes updating.'));
};
dialog.oncancel = event => { if (publishing) event.preventDefault(); };
window.onbeforeunload = event => {
  if (publishing || (data && dirty() && $('#status').textContent !== 'Draft saved locally')) {
    event.preventDefault();
    event.returnValue = '';
  }
};

async function newPhoto(file) {
  const ext = {'image/jpeg':'jpg','image/webp':'webp','image/png':'png','image/gif':'gif'}[file?.type];
  if (!ext) throw Error('Choose a JPG, PNG, WebP or GIF image.');
  if (file.size > 15 * 1024 ** 2) throw Error('Choose an image smaller than 15 MB.');
  const image = 'images/uploads/' + crypto.randomUUID() + '.' + ext;
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
  const test = new Image();
  test.src = url;
  await test.decode();
  files[image] = url;
  return { image, alt:file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g,' ') };
}
function choose(multiple, action) {
  const input = el('input');
  input.type = 'file';
  input.accept = 'image/jpeg,image/png,image/webp,image/gif';
  input.multiple = multiple;
  input.onchange = () => action([...input.files]);
  input.click();
}
async function replacePhoto(photo, file) {
  try {
    const next = await newPhoto(file);
    change(() => Object.assign(photo, next));
  } catch (error) { message(error.message); }
}
async function addPhotos(project, list) {
  try {
    const additions = await Promise.all([...list].map(newPhoto));
    change(() => (project.additional ||= []).push(...additions));
  } catch (error) { message(error.message); }
}
function addProject() {
  modal('New project','Add project',async () => {
    const slug = title.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'project';
    let id = slug, suffix = 2;
    while (data.projects.some(p => p.slug === id)) id = slug + '-' + suffix++;
    const photo = await newPhoto(cover.files[0]);
    const project = {slug:id, title:title.value.trim(), subheading:sub.value.trim(),
      year:year.value.trim(), description:description.value.trim(), ...photo, additional:[]};
    change(() => data.projects.unshift(project), 'project/' + id);
  });
  const title = field('Title','','text',true);
  const sub = field('Subheading');
  const year = field('Year or semester');
  const description = field('Description','','textarea');
  const cover = field('Cover image','','file',true);
  title.focus();
}
function removeProject(project) {
  confirmAction('Delete project?', '“' + project.title + '” will be removed from the portfolio. It stays live until you publish.',
    'Delete project', () => change(() => data.projects.splice(data.projects.indexOf(project),1),'work'));
}
function editContact() {
  modal('Contact details','Save',() => change(() => {
    data.email = email.value.trim();
    data.linkedIn = linkedIn.value.trim();
  }));
  const email = field('Email',data.email,'email',true);
  const linkedIn = field('LinkedIn URL',data.linkedIn,'url',true);
  linkedIn.pattern = 'https://(www\\.)?linkedin\\.com/.*';
}
function editEntry(key, index) {
  const items = data[key];
  const item = items[index] || {};
  const labels = key === 'experience' ?
    {role:'Role', organization:'Organization', dates:'Dates', location:'Location', description:'Description'} :
    {school:'School',college:'College',location:'Location',dates:'Dates',degree:'Degree',minors:'Minors',gpa:'GPA'};
  modal((items[index] ? 'Edit ' : 'Add ') + key,'Save',() => {
    const entry = Object.fromEntries(Object.entries(inputs).map(([k, input]) => [k,input.value.trim()]));
    change(() => items[index] = entry);
  });
  const inputs = {};
  for (const [k,label] of Object.entries(labels)) {
    inputs[k] = field(label,item[k], k === 'description' ? 'textarea' : 'text', ['school','role'].includes(k));
  }
}

// Sidebar lists support both drag and drop and a keyboard-accessible actions menu.
const tools = $('#tools');
let dragging;
function listRows(items, { title, open, menu, images, reorder }) {
  const move = (from,to) => change(() => {
    const sorted = items.slice();
    sorted.splice(to,0,...sorted.splice(from,1));
    if (reorder) reorder(sorted);
    else items.splice(0,items.length,...sorted);
  });
  items.forEach((item,i) => {
    const name = title(item,i);
    const row = el('div', '', 'row');
    row.draggable = true;
    const grip = icon('grip');
    grip.classList.add('grip');
    const link = button('',null,() => open(item,i),'open');
    link.title = name;
    if (images) {
      const img = new Image();
      img.src = source(item.image);
      img.alt = '';
      link.append(img);
    }
    link.append(el('span',name));
    const more = button('','more',() => options(name, [
      ['Move up', i > 0 && (() => move(i,i-1))],
      ['Move down', i < items.length-1 && (() => move(i,i+1))],
      ...menu(item,i)
    ]));
    more.setAttribute('aria-label','Options for ' + name);
    row.append(grip,link,more);
    row.ondragstart = event => {
      dragging = {items,i};
      event.dataTransfer.setData('text/plain', name);
      event.dataTransfer.effectAllowed = 'move';
    };
    row.ondragover = event => {
      if (dragging?.items === items) {
        event.preventDefault();
        row.classList.add('target');
      }
    };
    row.ondragleave = () => row.classList.remove('target');
    row.ondragend = () => { dragging = null; row.classList.remove('target'); };
    row.ondrop = event => {
      event.preventDefault();
      row.classList.remove('target');
      if (dragging?.items === items && dragging.i !== i) move(dragging.i,i);
      else if (images && event.dataTransfer.files.length) replacePhoto(item,event.dataTransfer.files[0]);
      dragging = null;
    };
    tools.append(row);
  });
}
function imageList(project) {
  function arrange(sorted) {
    const [cover,...other] = sorted.map(({image,alt}) => ({image,alt}));
    Object.assign(project,cover,{additional:other});
  }
  const images = photos(project);
  function editAlt(photo) {
    modal('Image description','Save', () => change(() => photo.alt = alt.value.trim()));
    const alt = field('Alternative text',photo.alt,'textarea');
  }
  const replace = photo => choose(false, list => replacePhoto(photo,list[0]));
  listRows(images, {
    images:true, title:(_,i) => i ? 'Image ' + (i+1) : 'Cover',
    open:replace, reorder:arrange,
    menu:(item,i) => [
      ['Replace image',() => replace(item)],
      ['Edit alternative text',() => editAlt(item)],
      ['Make cover',i && (() => change(() => arrange([item,...images.filter(p => p !== item)])))],
      ['Remove image',images.length > 1 && (() => change(() => arrange(images.filter(p => p !== item))))]
    ]
  });
  const drop = button('Add or drop images','upload',() => choose(true,list => addPhotos(project,list)),'add drop');
  drop.ondragover = event => { event.preventDefault(); drop.classList.add('target'); };
  drop.ondragleave = () => drop.classList.remove('target');
  drop.ondrop = event => {
    event.preventDefault();
    drop.classList.remove('target');
    if (event.dataTransfer.files.length) addPhotos(project,event.dataTransfer.files);
  };
  tools.append(drop, el('p','Drag to reorder. The first image is the cover. Click a photo to replace it.'));
}
function sidebar(reset = false) {
  const offset = tools.scrollTop;
  tools.replaceChildren(el('h3','Pages'));
  const project = current();
  for (const [id,label] of [['work','Projects'],['about','About'],['contact','Contact']]) {
    tools.append(button(label,id,() => navigate(id),page === id || (id === 'work' && project) ? 'active' : ''));
  }
  tools.append(el('hr'));
  if (project) {
    tools.append(button('All projects','back',() => navigate('work')),el('h2',project.title),el('h3','Images'));
    imageList(project);
    tools.append(el('hr'),button('Delete project','trash',() => removeProject(project),'danger'));
  } else if (page === 'work') {
    tools.append(el('h3','Project order'));
    listRows(data.projects, {
      images:true, title:item => item.title, open:item => navigate('project/' + item.slug),
      menu:item => [
        ['Open project',() => navigate('project/' + item.slug)],
        ['Replace cover',() => choose(false,list => replacePhoto(item,list[0]))],
        ['Delete project',() => removeProject(item)]
      ]
    });
    tools.append(button('Add project','plus',addProject,'add'),
      el('p','Click text on the page to edit. Drag projects here to reorder them.'));
  } else if (page === 'about') {
    tools.append(el('h3','Biography'),el('p','Click a paragraph to edit it. The words LinkedIn and email in the last paragraph become links.'));
    tools.append(button('Edit paragraphs','pen',() => {
      modal('Biography','Save',() => change(() => {
        data.bio = body.value.trim().split(/\n\s*\n/).filter(Boolean);
        data.outreach = outreach.value.trim();
      }));
      const body = field('Separate paragraphs with a blank line', data.bio.join('\n\n'),'textarea');
      body.style.minHeight = '280px';
      const outreach = field('Closing paragraph',data.outreach,'textarea');
    }));
    tools.append(button('Change photo','upload',() => choose(false,async list => {
      try {
        const photo = await newPhoto(list[0]);
        change(() => data.profileImage = photo);
      } catch (error) { message(error.message); }
    })));
    if (data.profileImage) tools.append(button('Edit photo description','pen',() => {
      modal('About photo','Save',() => change(() => data.profileImage.alt = fieldAlt.value.trim()));
      const fieldAlt = field('Alternative text',data.profileImage.alt,'textarea');
    }));
    for (const key of ['education','experience']) {
      const items = data[key];
      tools.append(el('hr'),el('h3',key));
      listRows(items,{
        title:entry => entry.school || entry.role, open:(_,i) => editEntry(key,i),
        menu:(entry,i) => [
          ['Edit',() => editEntry(key,i)],
          ['Remove entry',() => confirmAction('Remove entry?',entry.school || entry.role,'Remove',
            () => change(() => items.splice(i,1)))]
        ]
      });
      tools.append(button('Add ' + key,'plus',() => editEntry(key,items.length),'add'));
    }
  } else {
    tools.append(button('Edit contact details','pen',editContact),el('p','These links also appear in the closing paragraph on About.'));
  }
  tools.scrollTop = reset ? 0 : offset;
}

// Use the real public page in the canvas. Editor behavior is attached only inside this private frame.
function layout() {
  if (!frame) return;
  const canvas = $('#canvas');
  const {paddingLeft,paddingTop} = getComputedStyle(canvas);
  const available = canvas.clientWidth - 2 * parseFloat(paddingLeft);
  const height = canvas.clientHeight - 2 * parseFloat(paddingTop);
  const width = phone ? 390 : Math.max(1150,available);
  const scale = Math.min(1,available / width);
  Object.assign($('#paper').style,{width: width * scale + 'px',height:height+'px'});
  Object.assign(frame.style,{width:width+'px',height:height/scale+'px',transform:'scale('+scale+')'});
}
window.onresize = layout;
function setPhone(value) {
  phone = value;
  $('#mobile').setAttribute('aria-pressed',phone);
  $('#desktop').setAttribute('aria-pressed',!phone);
  layout();
}
$('#mobile').onclick = () => setPhone(true);
$('#desktop').onclick = () => setPhone(false);
$('#menu').onclick = () => document.body.classList.toggle('menu-open');
$('#preview').onclick = () => {
  preview = !preview;
  document.body.classList.toggle('preview',preview);
  document.body.classList.remove('menu-open');
  $('#preview').replaceChildren(icon(preview ? 'pen' : 'eye'),el('span',preview ? 'Edit' : 'Preview'));
  $('#preview').setAttribute('aria-label',preview ? 'Edit' : 'Preview');
  $('#menu').disabled = preview;
  controls();
  render(true);
};

function bindPage(doc) {
  const one = selector => doc.querySelector(selector);
  const all = selector => doc.querySelectorAll(selector);
  doc.addEventListener('pointerdown', () => document.body.classList.remove('menu-open'));
  if (preview) {
    frame.contentWindow.addEventListener('hashchange', () => page = doc.location.hash.slice(1) || 'work');
    return;
  }
  const css = doc.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/inline.css';
  doc.head.append(css);

  function inline(element, object, key, label, multi = false) {
    element.contentEditable = 'plaintext-only';
    element.dataset.edit = label;
    element.setAttribute('aria-label', label);
    element.setAttribute('role','textbox');
    element.spellcheck = true;
    let before;
    element.onfocus = () => {
      before = snapshot();
      if (element.textContent !== object[key] || element.children.length) element.textContent = object[key];
    };
    element.onkeydown = event => {
      if (event.key === 'Enter' && (!multi || !event.shiftKey)) {
        event.preventDefault();
        element.blur();
      }
    };
    element.oninput = () => {
      if (before) { remember(before); before = null; }
      object[key] = element.innerText.trim();
      if (key === 'name') all('[data-name]').forEach(n => {
        if (element !== n) n.textContent = data.name;
      });
      save(true);
    };
    element.onblur = () => {
      if (key === 'title') sidebar();
      if (key === 'outreach' || (object === data.bio && object[key].includes('**'))) {
        setTimeout(() => { if (doc === frame.contentDocument && !doc.activeElement?.isContentEditable) render(true); },180);
      }
    };
  }
  function photo(img, item, action = () => choose(false, list => replacePhoto(item,list[0]))) {
    if (!item) return;
    img.dataset.photo = '';
    img.title = 'Click to replace or drop a photo';
    img.onclick = action;
    img.ondragover = event => { event.preventDefault(); img.classList.add('over'); };
    img.ondragleave = () => img.classList.remove('over');
    img.ondrop = event => {
      event.preventDefault();
      img.classList.remove('over');
      if (event.dataTransfer.files.length) replacePhoto(item,event.dataTransfer.files[0]);
    };
  }
  doc.addEventListener('click', event => {
    const target = event.target;
    const link = target.closest('a');
    if (link) event.preventDefault();
    if (target.closest('[data-edit],[data-entry]')) return;
    if (link && link.hash) navigate(link.hash.slice(1));
  });
  doc.addEventListener('dragover',event => event.preventDefault());
  doc.addEventListener('drop',event => event.preventDefault());
  all('[data-name]').forEach(node => inline(node,data,'name','Name'));
  inline(one('#tagline'),data,'tagline','Portfolio subtitle');
  if (page === 'work') {
    inline(one('.heading h1'),data,'heading','Page title');
    all('.project').forEach((tile,i) => {
      tile.draggable = false;
      for (const key of ['title','subheading','year']) {
        inline(tile.querySelector('.'+key),data.projects[i],key,'Project '+key);
      }
      const img = tile.querySelector('img');
      photo(img,data.projects[i],null);
      img.title = 'Open project or drop a new cover';
    });
  } else if (page === 'about') {
    all('#bio p:not(#outreach)').forEach((p,i) => inline(p,data.bio,i,'Biography',true));
    inline(one('#outreach'),data,'outreach','Closing paragraph',true);
    photo(one('#profile img'),data.profileImage);
    for (const key of ['education','experience']) {
      all('#'+key+' li').forEach((item,i) => {
        const target = item.querySelector('summary') || item;
        target.dataset.entry = '';
        target.title = 'Click to edit';
        target.onclick = event => {
          if (key === 'experience' && event.target === target) return;
          event.preventDefault();
          editEntry(key,i);
        };
        if (key === 'experience') inline(item.querySelector('p'),data[key][i],'description','Description',true);
      });
    }
  } else if (page === 'contact') {
    for (const link of all('.text-link')) {
      link.dataset.entry = '';
      link.onclick = editContact;
    }
  } else if (current()) {
    const project = current();
    inline(one('#detail h1'),project,'title','Project title');
    inline(one('#subheading'),project,'subheading','Subheading');
    inline(one('#year'),project,'year','Year');
    inline(one('#detail p'),project,'description','Project description',true);
    const images = photos(project);
    all('#detail img').forEach((img,i) => photo(img,images[i]));
  }
}

function render(preserve = false) {
  const top = preserve && frame ? frame.contentWindow.scrollY : 0;
  sidebar(!preserve);
  const view = structuredClone(data);
  const images = [view.profileImage,...view.projects.flatMap(photos)];
  for (const photo of images) if (photo && files[photo.image]) photo.image = files[photo.image];
  window.previewData = view;
  const next = el('iframe');
  next.title = 'Portfolio';
  next.src = '/site/' + base + '/index.html#' + page;
  next.onload = () => {
    if (frame !== next) return;
    bindPage(next.contentDocument);
    next.contentWindow.scrollTo(0,top);
  };
  frame = next;
  $('#paper').replaceChildren(frame);
  layout();
}

async function start() {
  if (typeof initialRevision === 'undefined' || typeof portfolio === 'undefined') {
    $('#status').textContent = 'Connection failed';
    $('#tools').append(el('p','Reconnect your GitHub codespace and reload to open the portfolio.'),
      button('Retry','restore',() => location.reload()));
    return;
  }
  base = initialRevision;
  published = portfolio;
  data = structuredClone(published);
  $('#logo').src = '/logo.svg';
  $('#logo').hidden = false;
  const draft = await loadDraft().catch(() => null);
  if (draft?.base === base) {
    data = draft.data;
    files = draft.files;
  } else if (draft && JSON.stringify(draft.data) !== JSON.stringify(published)) {
    // Never silently rebase an old draft over a newer portfolio.
    modal('Newer version on GitHub','Use latest version',() => save());
    fields.append(el('p','Your browser has a draft based on an earlier version. Save a copy before continuing. Using the latest version clears the old draft.'));
    const exportLink = el('a','Download old draft');
    exportLink.href = URL.createObjectURL(new Blob([JSON.stringify(draft)],{type:'application/json'}));
    exportLink.download = 'portfolio-draft.json';
    fields.append(exportLink);
    dialog.oncancel = event => event.preventDefault();
    $('#close').hidden = $('#cancel').hidden = true;
    dialog.onclose = () => {
      $('#close').hidden = $('#cancel').hidden = false;
      dialog.oncancel = event => { if (publishing) event.preventDefault(); };
      dialog.onclose = null;
    };
  }
  $('#status').textContent = dirty() ? 'Draft saved locally' : 'Up to date';
  controls();
  setPhone(innerWidth < 700);
  render();
}
for (const event of ['dragover','drop']) window.addEventListener(event, e => e.preventDefault());
start();
