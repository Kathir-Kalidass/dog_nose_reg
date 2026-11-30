const STORAGE_KEY = 'dogprint-demo-v1';
const app = document.querySelector('#app');
const toast = document.querySelector('#toast');
const breadcrumb = document.querySelector('#breadcrumb-label');
const sidebar = document.querySelector('#sidebar');
let scanPreviewUrl = null;

const pageNames = {
  home: 'Overview',
  dogs: 'My dogs',
  scan: 'Nose-print scan',
  reports: 'Lost dog reports',
  about: 'How DogPrint works',
};

function loadState() {
  const initial = { dogs: [], reports: [] };
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...initial, storageWarning: '' };
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed.dogs) || !Array.isArray(parsed.reports)) {
      throw new Error('Stored demo records have an unexpected format.');
    }
    return { dogs: parsed.dogs, reports: parsed.reports, storageWarning: '' };
  } catch (error) {
    return {
      ...initial,
      storageWarning: `Browser storage could not be read: ${error.message}. Changes will remain temporary.`,
    };
  }
}

const state = {
  ...loadState(),
  page: 'home',
  showDogForm: false,
  showReportForm: false,
  scanFile: null,
};

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      dogs: state.dogs,
      reports: state.reports,
    }));
    return true;
  } catch (error) {
    showToast(`Could not save this change in browser storage: ${error.message}`, true);
    return false;
  }
}

let toastTimer;
function showToast(message, isError = false) {
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
}

function iconMark(mark) {
  return `<span aria-hidden="true">${mark}</span>`;
}

function sectionHeader(eyebrow, title, copy, action = '') {
  return `
    <div class="page-heading">
      <div>
        <div class="eyebrow">${eyebrow}</div>
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">${copy}</p>
      </div>
      ${action}
    </div>`;
}

function renderDogCard(dog) {
  const initials = escapeHTML(dog.name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase());
  return `
    <article class="card dog-card" data-dog-name="${escapeHTML(`${dog.name} ${dog.breed}`.toLowerCase())}">
      <div class="dog-card-top"><div class="dog-avatar">${initials}</div><span class="dog-card-status">LOCAL PROFILE</span></div>
      <h3>${escapeHTML(dog.name)}</h3>
      <div class="dog-meta">${escapeHTML(dog.breed || 'Breed not specified')}</div>
      <div class="dog-details"><span>${dog.age ? `${escapeHTML(dog.age)} years old` : 'Age not added'}</span><span>Added ${escapeHTML(dog.date)}</span></div>
      <button class="button button-ghost button-small" data-action="scan-dog" data-dog-id="${escapeHTML(dog.id)}">Capture a nose-print <span class="button-icon">→</span></button>
    </article>`;
}

function renderHome() {
  const recentDogs = state.dogs.slice(0, 2);
  const dogPreview = recentDogs.length
    ? `<div class="dog-grid">${recentDogs.map(renderDogCard).join('')}</div>`
    : `<div class="empty-inline"><div class="empty-icon">♧</div><div><strong>Your dog’s story starts here</strong><p>Add a profile to keep the little details close. Nose-print matching is not enabled yet.</p></div><button class="button button-small" data-action="show-dog-form"><span class="button-icon">＋</span> Add a dog</button></div>`;
  const warning = state.storageWarning
    ? `<div class="status-footnote"><span>!</span><div>${escapeHTML(state.storageWarning)}</div></div>`
    : '';
  return `
    <div class="welcome-row">
      <div><div class="eyebrow">A THOUGHTFUL HOME FOR YOUR DOG</div><h1 class="welcome-title">A little more <em>peace of mind.</em></h1><p class="welcome-copy">Keep your dog’s nose-print and important details together, all in one place. Made for the ones who get us.</p></div>
      <div class="welcome-date"><span aria-hidden="true">◷</span> YOUR PRIVATE SPACE</div>
    </div>
    <section class="hero-grid" aria-label="Get started">
      <div class="hero-card">
        <div class="hero-content">
          <div class="hero-tag"><span></span> YOUR DOG’S DIGITAL PROFILE</div>
          <h2 class="hero-title">Every nose tells a story.</h2>
          <p class="hero-copy">A clear nose-print photo is a lovely place to start. Add your dog’s details and keep their profile close.</p>
          <button class="button" data-page="scan"><span class="button-icon">◎</span> Capture a nose-print <span class="button-icon">→</span></button>
        </div>
        <div class="hero-art"><img src="./assets/noseprint.svg" alt="" /><span class="art-caption">ONE OF A KIND, JUST LIKE THEM</span></div>
      </div>
      <article class="card quick-card">
        <div class="quick-top"><div class="quick-icon">♧</div><span class="quick-mark">✳</span></div>
        <div><h2>Every good dog deserves a profile.</h2><p>Save the small things you’d want close, just in case.</p><button class="button" data-action="show-dog-form">Create a dog profile <span class="button-icon">→</span></button></div>
      </article>
    </section>
    <section class="metrics" aria-label="Your overview">
      <article class="card metric-card"><div class="metric-icon">♧</div><div class="metric-copy"><span class="metric-label">DOG PROFILES</span><strong class="metric-value">${state.dogs.length}</strong></div><span class="metric-hint">${state.dogs.length ? 'Saved in this browser' : 'Ready when you are'}</span></article>
      <article class="card metric-card"><div class="metric-icon orange">⌁</div><div class="metric-copy"><span class="metric-label">LOST-DOG REPORTS</span><strong class="metric-value">${state.reports.length}</strong></div><span class="metric-hint">${state.reports.length ? 'Local demo only' : 'Hope you never need one'}</span></article>
      <article class="card metric-card"><div class="metric-icon neutral">◎</div><div class="metric-copy"><span class="metric-label">RECOGNITION</span><strong class="metric-value">In progress</strong></div><span class="metric-hint">No matches inferred</span></article>
    </section>
    <section class="overview-grid">
      <div>
        <div class="section-heading"><h2>Your dogs</h2><button class="text-link" data-page="dogs">View registry →</button></div>
        <div class="card list-card">${dogPreview}</div>
      </div>
      <div>
        <div class="section-heading"><h2>The careful way forward</h2></div>
        <div class="card workflow-card">
          <h3>Built around the nose-print</h3>
          <div class="workflow-step"><span class="step-dot">01</span><div class="step-copy"><strong>Capture &amp; align</strong><span>Clear image, nostril-baseline alignment, and quality checks.</span></div></div>
          <div class="workflow-step"><span class="step-dot">02</span><div class="step-copy"><strong>Build a verified profile</strong><span>A 512-dimensional embedding is a planned backend step.</span></div></div>
          <div class="workflow-step"><span class="step-dot">03</span><div class="step-copy"><strong>Match only when validated</strong><span>1:1 verification and 1:N search need a tested threshold.</span></div></div>
        </div>
      </div>
    </section>
    ${warning}
    <div class="status-footnote"><span>✳</span><div><strong>Honest by design.</strong> The website is a local demo. Recognition, sharing, and owner accounts are not connected, so don’t enter real owner or biometric data.</div></div>`;
}

function renderDogForm() {
  if (!state.showDogForm) return '';
  return `
    <form class="card form-card" id="dog-form">
      <h2>Meet your dog</h2><p class="form-intro">Start with the basics. This profile stays in this browser and is not a verified biometric identity.</p>
      <div class="form-grid">
        <div class="field"><label for="dog-name">DOG’S NAME</label><input id="dog-name" name="name" maxlength="60" placeholder="e.g. Milo" required /></div>
        <div class="field"><label for="dog-breed">BREED</label><input id="dog-breed" name="breed" maxlength="80" placeholder="e.g. Beagle" required /></div>
        <div class="field"><label for="dog-age">AGE (OPTIONAL)</label><input id="dog-age" name="age" inputmode="numeric" maxlength="3" placeholder="e.g. 4" /></div>
        <div class="field"><label for="dog-sex">SEX (OPTIONAL)</label><select id="dog-sex" name="sex"><option value="">Not specified</option><option>Female</option><option>Male</option></select></div>
      </div>
      <div class="form-actions"><button class="button" type="submit">Save local profile <span class="button-icon">→</span></button><button class="button button-ghost" type="button" data-action="cancel-dog-form">Cancel</button><span class="quiet-note">Stored only in this browser.</span></div>
    </form>`;
}

function renderDogs() {
  const action = `<button class="button" data-action="show-dog-form"><span class="button-icon">＋</span> Add a dog</button>`;
  const cards = state.dogs.length
    ? `<div class="dog-grid" id="dog-grid">${state.dogs.map(renderDogCard).join('')}</div>`
    : `<div class="card empty-page"><div><div class="empty-icon">♧</div><h2>Your dog’s story starts here</h2><p>Create a local profile for the things you’d like to keep close. Nose-print enrollment will be available when the protected backend is ready.</p><button class="button" data-action="show-dog-form">Create the first profile <span class="button-icon">→</span></button></div></div>`;
  return `${sectionHeader('YOUR DOG REGISTRY', 'My dogs', 'A little place for their details, nose-print photos, and all the things that make them them.', action)}
    ${renderDogForm()}
    ${state.dogs.length ? `<div class="dog-toolbar"><div class="search-box"><input id="dog-search" type="search" aria-label="Search dog profiles" placeholder="Search by name or breed" /></div><span class="eyebrow">${state.dogs.length} LOCAL ${state.dogs.length === 1 ? 'PROFILE' : 'PROFILES'}</span></div>` : ''}
    ${cards}
    <div class="status-footnote"><span>!</span><div>Profiles are stored in this browser only. Do not add real owner or biometric data while authentication and protected storage are not available.</div></div>`;
}

function renderScan() {
  return `${sectionHeader('NOSE-PRINT STUDIO', 'A closer look, gently.', 'Capture a clear nose-print image. This demo can preview your photo, but it does not detect, align, or identify a dog.')}
    <div class="scan-layout">
      <section class="card scanner-card" aria-label="Nose-print photo">
        <div class="scanner-view" id="scanner-view"><img src="./assets/noseprint.svg" alt="" /><div class="scan-frame"></div><span class="scan-caption" id="scan-caption">Keep both nostrils in frame</span></div>
        <div class="scan-actions"><label class="button" for="nose-image"><span class="button-icon">◎</span> Choose a nose photo</label><input id="nose-image" type="file" accept="image/*" capture="environment" /><button class="button button-ghost" type="button" data-action="clear-scan" id="clear-scan" hidden>Clear photo</button></div>
        <p class="scan-hint">Choose a sharp, front-facing photo in bright, even light. The file is previewed in your browser and is not uploaded.</p>
      </section>
      <div class="scan-info">
        <section class="card quality-card"><h2>A good photo makes a difference.</h2><p>For a future match, the nose must be visible and the capture quality checked first.</p>
          <div class="quality-list">
            <div class="quality-row"><span class="quality-check">01</span><div><strong>Soft, even light</strong><span>Avoid glare and deep shadows.</span></div></div>
            <div class="quality-row"><span class="quality-check">02</span><div><strong>Both nostrils in frame</strong><span>Keep the camera steady and close.</span></div></div>
            <div class="quality-row"><span class="quality-check">03</span><div><strong>Let the backend assess it</strong><span>Blur, lighting, and nose size checks are planned.</span></div></div>
          </div>
        </section>
        <section class="unavailable-card" aria-live="polite"><div class="unavailable-head"><span>!</span> RECOGNITION NOT CONNECTED</div><p>This build has no validated embedding model or match threshold. A photo here will never be treated as a confirmed identity.</p><div class="unknown-state">Unknown Dog — Registration Required<small>Safe future result when a match cannot meet the validated threshold.</small></div></section>
      </div>
    </div>`;
}

function renderReports() {
  const action = state.dogs.length ? `<button class="button" data-action="show-report-form"><span class="button-icon">＋</span> New report</button>` : '';
  const form = state.showReportForm && state.dogs.length
    ? `<form class="card form-card" id="report-form"><h2>Report a missing dog</h2><p class="form-intro">A local record can help you keep track of the details. It is not shared with a community.</p>
        <div class="form-grid"><div class="field"><label for="report-dog">DOG</label><select id="report-dog" name="dogId" required>${state.dogs.map((dog) => `<option value="${escapeHTML(dog.id)}">${escapeHTML(dog.name)}</option>`).join('')}</select></div><div class="field"><label for="report-date">LAST SEEN</label><input id="report-date" name="lastSeenAt" type="date" required /></div><div class="field full"><label for="report-location">LOCATION</label><input id="report-location" name="location" maxlength="120" placeholder="Neighborhood, landmark, or address" required /></div><div class="field full"><label for="report-notes">DETAILS (OPTIONAL)</label><textarea id="report-notes" name="notes" maxlength="500" placeholder="Anything that could help you remember the sighting"></textarea></div></div>
        <div class="form-actions"><button class="button" type="submit">Save local report <span class="button-icon">→</span></button><button class="button button-ghost" type="button" data-action="cancel-report-form">Cancel</button><span class="quiet-note">Not shared with other users.</span></div></form>`
    : '';
  const list = state.reports.length
    ? `<div class="report-list">${state.reports.map((report) => {
      const dog = state.dogs.find((item) => item.id === report.dogId);
      return `<article class="card report-card"><div class="report-icon">⌁</div><div class="report-info"><h3>${escapeHTML(dog?.name ?? report.dogName ?? 'Dog')}</h3><p>${escapeHTML(report.location)} · Last seen ${escapeHTML(report.lastSeenAt)}</p>${report.notes ? `<p>${escapeHTML(report.notes)}</p>` : ''}</div><span class="report-local">LOCAL<br />RECORD</span></article>`;
    }).join('')}</div>`
    : `<div class="card empty-page"><div><div class="empty-icon" style="background:#fff1e8;color:#ad724b">⌁</div><h2>No reports here, thankfully.</h2><p>When you need one, a local report can keep last-seen details together. It won’t alert or notify anyone.</p>${state.dogs.length ? `<button class="button" data-action="show-report-form">Create a local report <span class="button-icon">→</span></button>` : `<button class="button" data-page="dogs">Add a dog profile first <span class="button-icon">→</span></button>`}</div></div>`;
  return `${sectionHeader('COMMUNITY CARE', 'Lost dog reports', 'Keep the important details together if your dog is ever missing.', action)}${form}${state.reports.length ? '<hr class="section-divider" />' : ''}${list}<div class="status-footnote"><span>!</span><div>This is a private, local demo only. A report saved here is not sent to a rescue group, a veterinarian, or other DogPrint users.</div></div>`;
}

function renderAbout() {
  return `${sectionHeader('BUILT WITH CARE', 'Recognition, the careful way.', 'A dog’s nose-print deserves more than a guess. Each step matters before an identity can be trusted.')}
    <div class="about-grid">
      <article class="card about-card"><span class="step-dot">01</span><h2>Capture &amp; check quality</h2><p>Take a nose photo. The planned backend checks blur, lighting, nose size, and capture suitability before it proceeds.</p></article>
      <article class="card about-card"><span class="step-dot">02</span><h2>Align the nose-print</h2><p>Detection and nostril-baseline alignment prepare a consistent crop; neither step is implemented in this demo.</p></article>
      <article class="card about-card"><span class="step-dot">03</span><h2>Compare only when validated</h2><p>The plan uses a 512-dimensional embedding and cosine similarity. FAISS search and a learned threshold need validated model evaluation.</p></article>
    </div>
    <div class="section-heading"><h2>Two different ways to check</h2></div>
    <div class="overview-grid">
      <article class="card list-card"><div class="card-heading"><h3>1:1 verification</h3><span>PLANNED</span></div><p class="page-subtitle">Check whether one submitted nose-print belongs to one specific registered dog.</p></article>
      <article class="card list-card"><div class="card-heading"><h3>1:N search</h3><span>PLANNED</span></div><p class="page-subtitle">Search registered identities for a lost-dog lead, while rejecting unknown identities below the validated threshold.</p></article>
    </div>
    <div class="privacy-banner"><span>!</span><div><strong>Local demo; no verified identities.</strong><p>Dog profiles and report details are stored in this browser’s local storage. The image preview is not uploaded or saved. Do not enter real owner or biometric data: this project has no account authentication, protected biometric storage, or enabled recognition model.</p></div></div>`;
}

function render() {
  const views = { home: renderHome, dogs: renderDogs, scan: renderScan, reports: renderReports, about: renderAbout };
  const view = views[state.page] ?? renderHome;
  app.innerHTML = view();
  breadcrumb.textContent = pageNames[state.page] ?? pageNames.home;
  document.querySelectorAll('[data-page]').forEach((button) => {
    const active = button.dataset.page === state.page;
    button.classList.toggle('is-active', active);
    if (button.classList.contains('nav-item')) {
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  });
  document.querySelector('#dog-count').textContent = String(state.dogs.length);
  document.querySelector('#report-count').textContent = String(state.reports.length);
  const dateInput = document.querySelector('#report-date');
  if (dateInput) {
    dateInput.valueAsDate = new Date();
    dateInput.max = dateInput.value;
  }
  if (state.page === 'scan' && state.scanFile) showScanPreview(state.scanFile);
  if (state.page === 'dogs' && state.showDogForm) document.querySelector('#dog-name')?.focus();
}

function navigate(page) {
  if (!pageNames[page]) return;
  state.page = page;
  sidebar.classList.remove('is-open');
  document.querySelector('#menu-toggle').setAttribute('aria-expanded', 'false');
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showScanPreview(file) {
  const view = document.querySelector('#scanner-view');
  if (!view) return;
  let preview = view.querySelector('.photo-preview');
  if (!preview) {
    preview = document.createElement('img');
    preview.className = 'photo-preview';
    preview.alt = 'Selected nose-print photo preview';
    view.append(preview);
  }
  if (preview.dataset.fileName !== file.name) {
    if (scanPreviewUrl) URL.revokeObjectURL(scanPreviewUrl);
    scanPreviewUrl = URL.createObjectURL(file);
    preview.src = scanPreviewUrl;
    preview.dataset.fileName = file.name;
  }
  document.querySelector('#scan-caption').textContent = 'Photo preview · not analyzed';
  document.querySelector('#clear-scan').hidden = false;
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-page], [data-action]');
  if (!target) return;
  if (target.dataset.page) {
    event.preventDefault();
    navigate(target.dataset.page);
    return;
  }
  const action = target.dataset.action;
  if (action === 'show-dog-form') {
    state.page = 'dogs';
    state.showDogForm = true;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (action === 'cancel-dog-form') {
    state.showDogForm = false;
    render();
  } else if (action === 'show-report-form') {
    state.showReportForm = true;
    render();
  } else if (action === 'cancel-report-form') {
    state.showReportForm = false;
    render();
  } else if (action === 'clear-scan') {
    state.scanFile = null;
    if (scanPreviewUrl) URL.revokeObjectURL(scanPreviewUrl);
    scanPreviewUrl = null;
    render();
  } else if (action === 'scan-dog') {
    state.page = 'scan';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

document.querySelector('#menu-toggle').addEventListener('click', (event) => {
  const isOpen = sidebar.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', String(isOpen));
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'dog-form') {
    event.preventDefault();
    const formData = new FormData(event.target);
    const dog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: String(formData.get('name') ?? '').trim(),
      breed: String(formData.get('breed') ?? '').trim(),
      age: String(formData.get('age') ?? '').trim(),
      sex: String(formData.get('sex') ?? ''),
      date: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date()),
    };
    if (!dog.name || !dog.breed) {
      showToast('Add a name and breed to save this profile.', true);
      return;
    }
    state.dogs.unshift(dog);
    state.showDogForm = false;
    const saved = saveState();
    render();
    showToast(saved
      ? `${dog.name}’s local profile is ready.`
      : `${dog.name}’s profile is available for this session, but could not be saved.`);
  } else if (event.target.id === 'report-form') {
    event.preventDefault();
    const formData = new FormData(event.target);
    const selectedDog = state.dogs.find((dog) => dog.id === formData.get('dogId'));
    if (!selectedDog) {
      showToast('Add a dog profile before creating a report.', true);
      return;
    }
    const report = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      dogId: selectedDog.id,
      dogName: selectedDog.name,
      lastSeenAt: String(formData.get('lastSeenAt') ?? ''),
      location: String(formData.get('location') ?? '').trim(),
      notes: String(formData.get('notes') ?? '').trim(),
    };
    if (!report.lastSeenAt || !report.location) {
      showToast('Add when and where your dog was last seen.', true);
      return;
    }
    state.reports.unshift(report);
    state.showReportForm = false;
    const saved = saveState();
    render();
    showToast(saved
      ? 'Local report saved in this browser only.'
      : 'Report is available for this session, but could not be saved.');
  }
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'nose-image') {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Choose an image file to preview.', true);
      event.target.value = '';
      return;
    }
    state.scanFile = file;
    showScanPreview(file);
    showToast('Photo preview ready. No recognition was performed.');
  }
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'dog-search') {
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll('[data-dog-name]').forEach((card) => {
      card.hidden = !card.dataset.dogName.includes(query);
    });
  }
});

render();
