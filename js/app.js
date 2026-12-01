import { SAMPLE_IMAGES, USELESS_METRICS, FAQ_ITEMS } from './samples.js';
import { analyzeImageSource } from './analyzer.js';
import { initTabs, initAccordion, ModalManager } from './components.js';

const ROUTES = {
  analyzer: {
    id: 'analyzer',
    hash: '#/analyzer',
    title: 'Pointless Image Analyzer — PointlessPixel',
    announcement: 'Navigated to Pointless Image Analyzer.'
  },
  metrics: {
    id: 'metrics',
    hash: '#/metrics',
    title: 'Directory of Useless Metrics — PointlessPixel',
    announcement: 'Navigated to Directory of Useless Metrics.'
  },
  submit: {
    id: 'submit',
    hash: '#/submit',
    title: 'Suggest a Useless Metric — PointlessPixel',
    announcement: 'Navigated to Suggest a Useless Metric form.'
  }
};

const JUDGMENT_QUIPS = [
  'Extra judgment applied: our pixels remain stubbornly rectangular.',
  'Second opinion complete: yellow levels confirmed with unnecessary precision.',
  'Recalculated at 100% seriousness: still solves zero real-world problems.',
  'Peer review concluded: all four corners are still firmly attached.'
];

const appState = {
  currentRoute: 'analyzer',
  selectedSampleId: SAMPLE_IMAGES[0].id,
  customUpload: null, // { name, src, alt }
  analysisResult: null,
  activeTabId: 'tab-color',
  judgmentCount: 0,
  directorySearch: '',
  directoryCategory: 'All',
  lastSubmission: null
};

const viewRoot = document.getElementById('view-root');
const routeAnnouncer = document.getElementById('route-announcer');
const statusAnnouncer = document.getElementById('status-announcer');
const mainContent = document.getElementById('main-content');
const modal = new ModalManager();

let statusTimer = null;
let routeTimer = null;
let searchAnnounceTimer = null;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function announceRoute(message) {
  if (!routeAnnouncer) return;
  clearTimeout(routeTimer);
  routeAnnouncer.textContent = '';
  routeTimer = setTimeout(() => {
    routeAnnouncer.textContent = message;
  }, 50);
}

function announceStatus(message) {
  if (!statusAnnouncer) return;
  clearTimeout(statusTimer);
  statusAnnouncer.textContent = '';
  statusTimer = setTimeout(() => {
    statusAnnouncer.textContent = message;
  }, 50);
}

function parseRouteFromHash(hash) {
  const cleaned = (hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  if (cleaned === 'metrics' || cleaned === 'submit' || cleaned === 'analyzer') {
    return cleaned;
  }
  return 'analyzer';
}

function updateNavCurrentState(routeId) {
  document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
    if (link.dataset.route === routeId) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function navigateTo(routeId, { pushHistory = true, manageFocus = true } = {}) {
  const route = ROUTES[routeId] || ROUTES.analyzer;

  if (modal.isOpen) {
    modal.close();
  }

  appState.currentRoute = route.id;
  document.title = route.title;
  updateNavCurrentState(route.id);

  if (pushHistory && window.location.hash !== route.hash) {
    window.history.pushState({ route: route.id }, '', route.hash);
  }

  renderCurrentView();

  if (manageFocus) {
    const heading = document.getElementById('view-heading');
    if (heading) {
      heading.focus();
    } else if (mainContent) {
      mainContent.focus();
    }
    announceRoute(route.announcement);
  }
}

function renderCurrentView() {
  switch (appState.currentRoute) {
    case 'metrics':
      renderMetricsView();
      break;
    case 'submit':
      renderSubmitView();
      break;
    case 'analyzer':
    default:
      renderAnalyzerView();
      break;
  }
}

/* ==========================================================================
   VIEW 1: Pointless Image Analyzer (Canvas Engine + Tabs + Modal)
   ========================================================================== */
function getCurrentImageSource() {
  if (appState.customUpload) {
    return {
      id: 'custom',
      name: appState.customUpload.name,
      alt: appState.customUpload.alt,
      caption: `Uploaded file: ${appState.customUpload.name} (processed locally in browser).`,
      src: appState.customUpload.src
    };
  }
  return SAMPLE_IMAGES.find((s) => s.id === appState.selectedSampleId) || SAMPLE_IMAGES[0];
}

function renderAnalyzerView() {
  const currentImg = getCurrentImageSource();

  viewRoot.innerHTML = `
    <div class="view-header">
      <p class="view-eyebrow">Live Pixel Inspection Tool</p>
      <h1 id="view-heading" tabindex="-1">Pointless Image Analyzer</h1>
      <p class="lead">
        Pick a sample image or upload your own to receive scientifically accurate answers to completely unhelpful questions — including certified yellowness and corner count.
      </p>
    </div>

    <div class="analyzer-grid">
      <section class="card" aria-labelledby="input-section-heading">
        <h2 id="input-section-heading">1. Choose or Upload an Image</h2>

        <p class="form-hint" id="sample-group-hint">
          Select one of our preloaded laboratory specimens below:
        </p>
        <div class="sample-grid" role="group" aria-label="Sample images" aria-describedby="sample-group-hint">
          ${SAMPLE_IMAGES.map((sample) => {
            const isPressed = !appState.customUpload && appState.selectedSampleId === sample.id;
            return `
              <button
                type="button"
                class="sample-btn"
                data-sample-id="${sample.id}"
                aria-pressed="${isPressed ? 'true' : 'false'}"
              >
                <img class="sample-thumb" src="${sample.src}" alt="" width="120" height="90">
                <span>${escapeHtml(sample.shortLabel)}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="upload-box">
          <label class="upload-label" for="image-upload">
            Or upload your own image (PNG, JPG, GIF, WebP, SVG)
          </label>
          <p class="form-hint" id="upload-help">
            Images stay on your device and are analyzed locally using HTML5 Canvas.
          </p>
          <input
            type="file"
            id="image-upload"
            class="file-input"
            accept="image/*"
            aria-describedby="upload-help"
          >
          <p id="upload-error" class="field-error" hidden></p>
        </div>

        <figure class="preview-figure">
          <div class="preview-stage">
            <img
              id="preview-img"
              class="preview-image"
              src="${currentImg.src}"
              alt="${escapeHtml(currentImg.alt)}"
            >
          </div>
          <figcaption id="preview-caption" class="preview-caption">
            ${escapeHtml(currentImg.caption)}
          </figcaption>
        </figure>
      </section>

      <section class="card" aria-labelledby="results-section-heading">
        <h2 id="results-section-heading">2. Certified Unhelpful Results</h2>

        <div id="verdict-banner" class="verdict-banner">
          <p class="verdict-title">Official Laboratory Verdict</p>
          <p id="verdict-text" class="verdict-text">Analyzing pixels…</p>
        </div>

        <div class="btn-row">
          <button type="button" id="open-certificate-btn" class="btn btn-primary">
            View Official Certificate
          </button>
          <button type="button" id="rejudge-btn" class="btn btn-secondary">
            Re-analyze with Extra Judgment
          </button>
        </div>

        <p id="judgment-note" class="metric-note" hidden></p>

        <div class="tabs-wrapper" id="results-tabs">
          <div class="tablist" role="tablist" aria-label="Image analysis categories">
            <button
              type="button"
              role="tab"
              id="tab-color"
              class="tab-btn"
              aria-selected="${appState.activeTabId === 'tab-color' ? 'true' : 'false'}"
              aria-controls="panel-color"
              tabindex="${appState.activeTabId === 'tab-color' ? '0' : '-1'}"
            >
              Color Pedantry
            </button>
            <button
              type="button"
              role="tab"
              id="tab-shape"
              class="tab-btn"
              aria-selected="${appState.activeTabId === 'tab-shape' ? 'true' : 'false'}"
              aria-controls="panel-shape"
              tabindex="${appState.activeTabId === 'tab-shape' ? '0' : '-1'}"
            >
              Shape &amp; Geometry
            </button>
            <button
              type="button"
              role="tab"
              id="tab-physics"
              class="tab-btn"
              aria-selected="${appState.activeTabId === 'tab-physics' ? 'true' : 'false'}"
              aria-controls="panel-physics"
              tabindex="${appState.activeTabId === 'tab-physics' ? '0' : '-1'}"
            >
              Physics &amp; Vibe
            </button>
          </div>

          <div
            role="tabpanel"
            id="panel-color"
            class="tabpanel"
            aria-labelledby="tab-color"
            ${appState.activeTabId === 'tab-color' ? '' : 'hidden'}
          >
            <h3 class="sr-only">Color Pedantry Findings</h3>
            <ul id="color-metrics-list" class="metric-list"></ul>
          </div>

          <div
            role="tabpanel"
            id="panel-shape"
            class="tabpanel"
            aria-labelledby="tab-shape"
            ${appState.activeTabId === 'tab-shape' ? '' : 'hidden'}
          >
            <h3 class="sr-only">Shape and Geometry Findings</h3>
            <ul id="shape-metrics-list" class="metric-list"></ul>
          </div>

          <div
            role="tabpanel"
            id="panel-physics"
            class="tabpanel"
            aria-labelledby="tab-physics"
            ${appState.activeTabId === 'tab-physics' ? '' : 'hidden'}
          >
            <h3 class="sr-only">Visual Physics and Vibe Findings</h3>
            <ul id="physics-metrics-list" class="metric-list"></ul>
          </div>
        </div>
      </section>
    </div>
  `;

  // Initialize accessible Tabs component
  const tabsRoot = document.getElementById('results-tabs');
  initTabs(tabsRoot, (tabId) => {
    appState.activeTabId = tabId;
  });

  // Bind sample buttons
  viewRoot.querySelectorAll('.sample-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sampleId;
      appState.selectedSampleId = id;
      appState.customUpload = null;
      clearUploadError();

      viewRoot.querySelectorAll('.sample-btn').forEach((other) => {
        other.setAttribute('aria-pressed', other.dataset.sampleId === id ? 'true' : 'false');
      });

      const fileInput = document.getElementById('image-upload');
      if (fileInput) fileInput.value = '';

      runCurrentAnalysis(true);
    });
  });

  // Bind file upload
  const uploadInput = document.getElementById('image-upload');
  uploadInput.addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
      showUploadError('Please select a valid image file (PNG, JPG, GIF, WebP, or SVG).');
      announceStatus('Upload error: please choose a valid image file.');
      return;
    }

    clearUploadError();
    const reader = new FileReader();
    reader.onload = () => {
      appState.customUpload = {
        name: file.name,
        alt: `Uploaded image preview: ${file.name}`,
        src: reader.result
      };
      viewRoot.querySelectorAll('.sample-btn').forEach((btn) => {
        btn.setAttribute('aria-pressed', 'false');
      });
      runCurrentAnalysis(true);
    };
    reader.onerror = () => {
      showUploadError('Could not read the selected file. Please try another image.');
      announceStatus('Upload error: could not read the selected file.');
    };
    reader.readAsDataURL(file);
  });

  // Bind "Re-analyze with Extra Judgment" button (dynamic update without focus disruption)
  const rejudgeBtn = document.getElementById('rejudge-btn');
  rejudgeBtn.addEventListener('click', () => {
    const quip = JUDGMENT_QUIPS[appState.judgmentCount % JUDGMENT_QUIPS.length];
    appState.judgmentCount += 1;
    const noteEl = document.getElementById('judgment-note');
    if (noteEl) {
      noteEl.textContent = quip;
      noteEl.hidden = false;
    }
    announceStatus(quip);
  });

  // Bind "View Official Certificate" modal trigger
  const certBtn = document.getElementById('open-certificate-btn');
  certBtn.addEventListener('click', () => {
    openCertificateModal(certBtn);
  });

  // Run initial analysis for the currently selected image
  runCurrentAnalysis(false);
}

function showUploadError(message) {
  const errEl = document.getElementById('upload-error');
  const inputEl = document.getElementById('image-upload');
  if (!errEl || !inputEl) return;
  errEl.textContent = message;
  errEl.hidden = false;
  inputEl.setAttribute('aria-invalid', 'true');
  inputEl.setAttribute('aria-describedby', 'upload-help upload-error');
}

function clearUploadError() {
  const errEl = document.getElementById('upload-error');
  const inputEl = document.getElementById('image-upload');
  if (!errEl || !inputEl) return;
  errEl.textContent = '';
  errEl.hidden = true;
  inputEl.removeAttribute('aria-invalid');
  inputEl.setAttribute('aria-describedby', 'upload-help');
}

async function runCurrentAnalysis(shouldAnnounce) {
  const currentImg = getCurrentImageSource();
  const previewImg = document.getElementById('preview-img');
  const previewCaption = document.getElementById('preview-caption');

  if (previewImg) {
    previewImg.src = currentImg.src;
    previewImg.alt = currentImg.alt;
  }
  if (previewCaption) {
    previewCaption.textContent = currentImg.caption;
  }

  try {
    const result = await analyzeImageSource(currentImg.src, currentImg.name);
    appState.analysisResult = result;
    populateAnalysisPanels(result);

    if (shouldAnnounce) {
      announceStatus(
        `Analysis updated for ${result.label}: ${result.yellowPct.toFixed(1)}% yellow, shape is ${result.shapeVerdict}, 4 corners confirmed.`
      );
    }
  } catch (err) {
    showUploadError(err.message);
    announceStatus(`Analysis failed: ${err.message}`);
  }
}

function populateAnalysisPanels(res) {
  const verdictText = document.getElementById('verdict-text');
  if (verdictText) {
    verdictText.textContent = res.headlineVerdict;
  }

  const colorList = document.getElementById('color-metrics-list');
  if (colorList) {
    const yellowWidth = Math.min(100, Math.max(0, res.yellowPct)).toFixed(1);
    const blueWidth = Math.min(100, Math.max(0, res.bluePct)).toFixed(1);
    const beigeWidth = Math.min(100, Math.max(0, res.beigeProximity)).toFixed(1);

    colorList.innerHTML = `
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Certified Yellow Density</span>
          <span class="metric-value">${res.yellowPct.toFixed(1)}%</span>
        </div>
        <div class="meter-track" aria-hidden="true">
          <div class="meter-fill meter-fill-yellow" style="width: ${yellowWidth}%"></div>
        </div>
        <p class="metric-note">${escapeHtml(res.yellowNote)}</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Sort-of-Blue Pixel Census</span>
          <span class="metric-value">${res.bluePct.toFixed(1)}%</span>
        </div>
        <div class="meter-track" aria-hidden="true">
          <div class="meter-fill" style="width: ${blueWidth}%"></div>
        </div>
        <p class="metric-note">Pixels sitting anywhere between polite teal and argumentative navy.</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Beige Proximity Score</span>
          <span class="metric-value">${res.beigeProximity.toFixed(1)}%</span>
        </div>
        <div class="meter-track" aria-hidden="true">
          <div class="meter-fill" style="width: ${beigeWidth}%"></div>
        </div>
        <p class="metric-note">Closeness of average pixel color to Corporate Waiting-Room Beige (#F5F5DC).</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Average Blended Color</span>
          <span class="metric-value">${escapeHtml(res.avgHex)}</span>
        </div>
        <div class="color-swatch-row">
          <span class="color-swatch" style="background-color: ${escapeHtml(res.avgHex)}" aria-hidden="true"></span>
          <p class="metric-note">Blended RGB average: ${escapeHtml(res.avgRgbText)}. What you get if you put the image in a blender.</p>
        </div>
      </li>
    `;
  }

  const shapeList = document.getElementById('shape-metrics-list');
  if (shapeList) {
    shapeList.innerHTML = `
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Official Shape Verdict</span>
          <span class="metric-value">${escapeHtml(res.shapeVerdict)}</span>
        </div>
        <p class="metric-note">${escapeHtml(res.shapeNote)}</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Confirmed Corner Count</span>
          <span class="metric-value">${res.corners} corners</span>
        </div>
        <p class="metric-note">Verified across top-left, top-right, bottom-left, and bottom-right boundaries.</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Width in Standard Bananas</span>
          <span class="metric-value">${res.bananasWide.toFixed(2)} bananas</span>
        </div>
        <p class="metric-note">Aspect ratio (${res.aspectRatio.toFixed(2)}:1) divided by one standard horizontal banana (1.75:1).</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Pixel Roll Call &amp; Edge Dwellers</span>
          <span class="metric-value">${res.totalPixels.toLocaleString()} px</span>
        </div>
        <p class="metric-note">${res.naturalWidth} × ${res.naturalHeight} px — ${res.perimeterPct.toFixed(2)}% of pixels live on the outer 1-pixel border.</p>
      </li>
    `;
  }

  const physicsList = document.getElementById('physics-metrics-list');
  if (physicsList) {
    const inkWidth = Math.min(100, Math.max(0, res.inkRegretPct)).toFixed(1);
    physicsList.innerHTML = `
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Top vs. Bottom Heaviness</span>
          <span class="metric-value">Gravity Check</span>
        </div>
        <p class="metric-note">${escapeHtml(res.gravityText)}</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Horizontal Pixel Lean</span>
          <span class="metric-value">Balance Check</span>
        </div>
        <p class="metric-note">${escapeHtml(res.leanText)}</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Printer Ink Regret Index</span>
          <span class="metric-value">${res.inkRegretPct.toFixed(1)}%</span>
        </div>
        <div class="meter-track" aria-hidden="true">
          <div class="meter-fill" style="width: ${inkWidth}%"></div>
        </div>
        <p class="metric-note">${escapeHtml(res.inkRegretNote)}</p>
      </li>
      <li class="metric-item">
        <div class="metric-header">
          <span class="metric-label">Official Vibe Certification</span>
          <span class="metric-value">Certified</span>
        </div>
        <p class="metric-note">${escapeHtml(res.vibe)}</p>
      </li>
    `;
  }
}

function openCertificateModal(triggerEl) {
  const res = appState.analysisResult;
  if (!res) return;

  const plainReport = [
    `POINTLESSPIXEL OFFICIAL INSPECTION CERTIFICATE`,
    `----------------------------------------------`,
    `Specimen:          ${res.label}`,
    `Dimensions:        ${res.naturalWidth} x ${res.naturalHeight} px (${res.totalPixels.toLocaleString()} pixels)`,
    `Official Shape:    ${res.shapeVerdict}`,
    `Corner Count:      ${res.corners} (100% confirmed)`,
    `Yellow Density:    ${res.yellowPct.toFixed(1)}%`,
    `Sort-of-Blue:      ${res.bluePct.toFixed(1)}%`,
    `Beige Proximity:   ${res.beigeProximity.toFixed(1)}%`,
    `Blended Average:   ${res.avgHex} (${res.avgRgbText})`,
    `Printer Ink Regret:${res.inkRegretPct.toFixed(1)}%`,
    `Vibe Status:       ${res.vibe}`
  ].join('\n');

  modal.open({
    title: 'Certificate of Pointless Inspection',
    triggerEl,
    bodyHtml: `
      <p>This official document certifies that <strong>${escapeHtml(res.label)}</strong> underwent rigorous, deeply unnecessary client-side pixel analysis.</p>
      <pre class="certificate-box">${escapeHtml(plainReport)}</pre>
      <p id="copy-feedback" class="metric-note" hidden></p>
    `,
    footerHtml: `
      <button type="button" id="copy-cert-btn" class="btn btn-secondary">Copy Certificate Text</button>
      <button type="button" class="btn btn-primary" data-modal-close>Close Certificate</button>
    `,
    onMount: (dialogEl) => {
      const copyBtn = dialogEl.querySelector('#copy-cert-btn');
      const feedback = dialogEl.querySelector('#copy-feedback');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(plainReport);
            }
            if (feedback) {
              feedback.textContent = 'Certificate text copied to clipboard.';
              feedback.hidden = false;
            }
            announceStatus('Certificate text copied to clipboard.');
          } catch {
            if (feedback) {
              feedback.textContent = 'Clipboard permission unavailable; select and copy the text box above.';
              feedback.hidden = false;
            }
            announceStatus('Clipboard unavailable. Select and copy the text manually.');
          }
        });
      }
    }
  });
}

/* ==========================================================================
   VIEW 2: Directory of Useless Metrics (Live Filter + Modal + Accordion)
   ========================================================================== */
function renderMetricsView() {
  const categories = ['All', 'Color Pedantry', 'Geometry & Corners', 'Brightness Physics', 'Pure Nonsense'];

  viewRoot.innerHTML = `
    <div class="view-header">
      <p class="view-eyebrow">Certified Peer-Reviewed Nonsense</p>
      <h1 id="view-heading" tabindex="-1">Directory of Useless Metrics</h1>
      <p class="lead">
        Filter our 12 image-analysis metrics by keyword or category. Every calculation is real math applied to deeply unimportant questions.
      </p>
    </div>

    <section class="card" aria-labelledby="directory-heading">
      <h2 id="directory-heading">Browse &amp; Filter Metrics</h2>

      <div class="filter-bar">
        <div class="search-row">
          <div class="search-field">
            <label class="form-label" for="metric-search">Search metrics by keyword</label>
            <input
              type="search"
              id="metric-search"
              class="form-control"
              placeholder="Try yellow, corners, banana, or ink…"
              value="${escapeHtml(appState.directorySearch)}"
            >
          </div>
          <button type="button" id="reset-filters-btn" class="btn btn-secondary">
            Reset Filters
          </button>
        </div>

        <div class="filter-pills" role="group" aria-label="Filter metrics by category">
          ${categories.map((cat) => `
            <button
              type="button"
              class="filter-pill"
              data-category="${escapeHtml(cat)}"
              aria-pressed="${appState.directoryCategory === cat ? 'true' : 'false'}"
            >
              ${escapeHtml(cat)}
            </button>
          `).join('')}
        </div>
      </div>

      <p id="results-summary" class="results-summary"></p>
      <div id="directory-results" class="directory-grid"></div>
    </section>

    <section class="card" style="margin-top: 1.75rem;" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently Unasked Questions</h2>
      <p class="lead" style="margin-bottom: 1.25rem;">
        Expand any question below using Enter or Space. Use Up and Down arrow keys to jump between questions.
      </p>
      <div class="accordion" id="faq-accordion">
        ${FAQ_ITEMS.map((item) => `
          <div class="accordion-item">
            <h3 class="accordion-heading">
              <button
                type="button"
                id="${item.id}-btn"
                class="accordion-trigger"
                aria-expanded="false"
                aria-controls="${item.id}-panel"
              >
                <span>${escapeHtml(item.question)}</span>
                <span class="accordion-icon" aria-hidden="true">&#9662;</span>
              </button>
            </h3>
            <div
              id="${item.id}-panel"
              class="accordion-panel"
              role="region"
              aria-labelledby="${item.id}-btn"
              hidden
            >
              <p>${escapeHtml(item.answer)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  // Initialize Accordion component
  initAccordion(document.getElementById('faq-accordion'));

  // Bind search input (updates live without disrupting focus)
  const searchInput = document.getElementById('metric-search');
  searchInput.addEventListener('input', () => {
    appState.directorySearch = searchInput.value;
    updateDirectoryList(false);

    clearTimeout(searchAnnounceTimer);
    searchAnnounceTimer = setTimeout(() => {
      const summary = document.getElementById('results-summary');
      if (summary) announceStatus(summary.textContent);
    }, 300);
  });

  // Bind category filter buttons
  viewRoot.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      appState.directoryCategory = pill.dataset.category;
      viewRoot.querySelectorAll('.filter-pill').forEach((other) => {
        other.setAttribute(
          'aria-pressed',
          other.dataset.category === appState.directoryCategory ? 'true' : 'false'
        );
      });
      updateDirectoryList(true);
    });
  });

  // Bind Reset Filters button
  document.getElementById('reset-filters-btn').addEventListener('click', () => {
    appState.directorySearch = '';
    appState.directoryCategory = 'All';
    searchInput.value = '';
    viewRoot.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.setAttribute('aria-pressed', pill.dataset.category === 'All' ? 'true' : 'false');
    });
    updateDirectoryList(true);
  });

  updateDirectoryList(false);
}

function updateDirectoryList(shouldAnnounce) {
  const query = appState.directorySearch.trim().toLowerCase();
  const category = appState.directoryCategory;

  const matches = USELESS_METRICS.filter((metric) => {
    const matchesCat = category === 'All' || metric.category === category;
    const matchesText =
      !query ||
      metric.name.toLowerCase().includes(query) ||
      metric.summary.toLowerCase().includes(query) ||
      metric.category.toLowerCase().includes(query);
    return matchesCat && matchesText;
  });

  const summaryEl = document.getElementById('results-summary');
  const resultsEl = document.getElementById('directory-results');
  if (!summaryEl || !resultsEl) return;

  let summaryText = `Showing ${matches.length} of ${USELESS_METRICS.length} useless metrics`;
  if (category !== 'All') {
    summaryText += ` in ${category}`;
  }
  if (query) {
    summaryText += ` matching "${appState.directorySearch.trim()}"`;
  }
  summaryText += '.';
  summaryEl.textContent = summaryText;

  if (matches.length === 0) {
    resultsEl.innerHTML = `
      <div class="empty-state">
        <h3>No useless metrics found</h3>
        <p>Nothing matched your current search and category filters. Try resetting filters or searching for "yellow" or "corners".</p>
      </div>
    `;
  } else {
    resultsEl.innerHTML = matches
      .map(
        (m) => `
          <article class="metric-card">
            <div>
              <span class="badge">${escapeHtml(m.category)}</span>
              <h3>${escapeHtml(m.name)}</h3>
              <p>${escapeHtml(m.summary)}</p>
              <p class="metric-note"><strong>Practical Usefulness:</strong> ${escapeHtml(m.usefulnessScore)}</p>
            </div>
            <div>
              <button
                type="button"
                class="btn btn-secondary methodology-btn"
                data-metric-id="${m.id}"
                aria-label="View methodology for ${escapeHtml(m.name)}"
              >
                View Methodology
              </button>
            </div>
          </article>
        `
      )
      .join('');

    resultsEl.querySelectorAll('.methodology-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const metric = USELESS_METRICS.find((item) => item.id === btn.dataset.metricId);
        if (!metric) return;
        modal.open({
          title: `${metric.name} — Methodology`,
          triggerEl: btn,
          bodyHtml: `
            <p><span class="badge">${escapeHtml(metric.category)}</span></p>
            <p>${escapeHtml(metric.summary)}</p>
            <h3>Official Formula</h3>
            <div class="formula-box">${escapeHtml(metric.formula)}</div>
            <p><strong>Sample Output:</strong> ${escapeHtml(metric.sampleOutput)}</p>
            <p><strong>Practical Usefulness Rating:</strong> ${escapeHtml(metric.usefulnessScore)}</p>
          `,
          footerHtml: `<button type="button" class="btn btn-primary" data-modal-close>Close Methodology</button>`
        });
      });
    });
  }

  if (shouldAnnounce) {
    announceStatus(summaryText);
  }
}

/* ==========================================================================
   VIEW 3: Suggest a Useless Metric (Accessible Form + Validation + Success)
   ========================================================================== */
function renderSubmitView() {
  viewRoot.innerHTML = `
    <div class="view-header">
      <p class="view-eyebrow">Community Research Proposals</p>
      <h1 id="view-heading" tabindex="-1">Suggest a Useless Metric</h1>
      <p class="lead">
        Have an idea for an even less helpful image measurement? Submit your proposal below. No data leaves your browser — this is a client-side demonstration form.
      </p>
    </div>

    <div class="card form-layout">
      <div
        id="form-success-panel"
        class="success-panel"
        role="region"
        aria-labelledby="success-heading"
        tabindex="-1"
        hidden
      >
        <h2 id="success-heading" class="success-title">Proposal Received by the Department of Pointless Science</h2>
        <p>Thank you! Your unhelpful metric idea has been logged locally for review by our imaginary committee.</p>
        <dl id="submission-summary-dl" class="summary-dl"></dl>
        <button type="button" id="submit-another-btn" class="btn btn-primary">
          Submit Another Metric Idea
        </button>
      </div>

      <form id="metric-proposal-form" novalidate aria-labelledby="form-section-heading">
        <h2 id="form-section-heading">Metric Proposal Form</h2>
        <p class="form-required-note">
          All fields marked with <span class="required-star" aria-hidden="true">*</span> are required.
        </p>

        <div
          id="form-error-summary"
          class="error-summary"
          role="region"
          aria-labelledby="error-summary-heading"
          tabindex="-1"
          hidden
        >
          <h3 id="error-summary-heading" class="error-summary-title">Please fix the following errors</h3>
          <ul id="error-summary-list" class="error-summary-list"></ul>
        </div>

        <!-- 1. Text Input -->
        <div class="form-group">
          <label class="form-label" for="proposer-name">
            Your Name <span class="required-star" aria-hidden="true">*</span>
          </label>
          <p class="form-hint" id="proposer-name-hint">
            Enter your first and last name (at least 2 characters).
          </p>
          <input
            type="text"
            id="proposer-name"
            name="name"
            class="form-control"
            autocomplete="name"
            required
            aria-required="true"
            aria-describedby="proposer-name-hint"
          >
          <p id="proposer-name-error" class="field-error" hidden></p>
        </div>

        <!-- 2. Email Input -->
        <div class="form-group">
          <label class="form-label" for="proposer-email">
            Email Address <span class="required-star" aria-hidden="true">*</span>
          </label>
          <p class="form-hint" id="proposer-email-hint">
            Format example: alex@example.com (used only for this local confirmation preview).
          </p>
          <input
            type="email"
            id="proposer-email"
            name="email"
            class="form-control"
            autocomplete="email"
            required
            aria-required="true"
            aria-describedby="proposer-email-hint"
          >
          <p id="proposer-email-error" class="field-error" hidden></p>
        </div>

        <!-- 3. Select Control -->
        <div class="form-group">
          <label class="form-label" for="metric-category">
            Metric Category <span class="required-star" aria-hidden="true">*</span>
          </label>
          <p class="form-hint" id="metric-category-hint">
            Choose the department best suited to misunderstand your image.
          </p>
          <select
            id="metric-category"
            name="category"
            class="form-control"
            required
            aria-required="true"
            aria-describedby="metric-category-hint"
          >
            <option value="">-- Select a category --</option>
            <option value="Color Pedantry">Color Pedantry (e.g., percentage of beige)</option>
            <option value="Geometry & Corners">Geometry &amp; Corners (e.g., aspect ratio in spoons)</option>
            <option value="Brightness Physics">Brightness Physics (e.g., shadow gravity)</option>
            <option value="Pure Nonsense">Pure Nonsense (e.g., pixel attendance)</option>
          </select>
          <p id="metric-category-error" class="field-error" hidden></p>
        </div>

        <!-- 4. Radio Button Group -->
        <fieldset id="urgency-fieldset" class="form-fieldset" aria-describedby="urgency-hint">
          <legend class="form-legend">
            Urgency of This Pointless Metric <span class="required-star" aria-hidden="true">*</span>
          </legend>
          <p class="form-hint" id="urgency-hint">
            Select how urgently the world does not need this calculation.
          </p>
          <div class="radio-list">
            <label class="choice-label" for="urgency-mild">
              <input type="radio" id="urgency-mild" name="urgency" value="Mildly Unnecessary">
              <span>Mildly Unnecessary — whenever you have a spare minute</span>
            </label>
            <label class="choice-label" for="urgency-deep">
              <input type="radio" id="urgency-deep" name="urgency" value="Deeply Unhelpful">
              <span>Deeply Unhelpful — ideal for confusing coworkers</span>
            </label>
            <label class="choice-label" for="urgency-academic">
              <input type="radio" id="urgency-academic" name="urgency" value="Academic Emergency">
              <span>Academic Emergency — deserves a 40-page paper immediately</span>
            </label>
          </div>
          <p id="urgency-error" class="field-error" hidden></p>
        </fieldset>

        <!-- 5. Textarea -->
        <div class="form-group">
          <label class="form-label" for="metric-idea">
            Metric Description &amp; Formula Idea <span class="required-star" aria-hidden="true">*</span>
          </label>
          <p class="form-hint" id="metric-idea-hint">
            Describe what your metric measures in at least 15 characters. Current length: <span id="idea-char-count">0</span> characters.
          </p>
          <textarea
            id="metric-idea"
            name="idea"
            class="form-control"
            required
            aria-required="true"
            aria-describedby="metric-idea-hint"
          ></textarea>
          <p id="metric-idea-error" class="field-error" hidden></p>
        </div>

        <!-- 6. Checkbox -->
        <div class="form-group">
          <label class="choice-label" for="accept-useless">
            <input
              type="checkbox"
              id="accept-useless"
              name="acceptUseless"
              required
              aria-required="true"
              aria-describedby="accept-useless-hint"
            >
            <span>
              I confirm that this metric solves zero practical problems. <span class="required-star" aria-hidden="true">*</span>
            </span>
          </label>
          <p class="form-hint" id="accept-useless-hint" style="margin-top: 0.25rem;">
            Required acknowledgment before submitting to the lab committee.
          </p>
          <p id="accept-useless-error" class="field-error" hidden></p>
        </div>

        <div class="btn-row">
          <button type="submit" class="btn btn-primary">Submit Metric Proposal</button>
          <button type="reset" class="btn btn-secondary">Clear Form</button>
        </div>
      </form>
    </div>
  `;

  setupProposalForm();
}

function setupProposalForm() {
  const form = document.getElementById('metric-proposal-form');
  const errorSummary = document.getElementById('form-error-summary');
  const errorSummaryList = document.getElementById('error-summary-list');
  const successPanel = document.getElementById('form-success-panel');
  const summaryDl = document.getElementById('submission-summary-dl');
  const submitAnotherBtn = document.getElementById('submit-another-btn');

  const nameInput = document.getElementById('proposer-name');
  const emailInput = document.getElementById('proposer-email');
  const categorySelect = document.getElementById('metric-category');
  const urgencyFieldset = document.getElementById('urgency-fieldset');
  const firstRadio = document.getElementById('urgency-mild');
  const ideaTextarea = document.getElementById('metric-idea');
  const charCountEl = document.getElementById('idea-char-count');
  const acceptCheckbox = document.getElementById('accept-useless');

  ideaTextarea.addEventListener('input', () => {
    charCountEl.textContent = String(ideaTextarea.value.trim().length);
  });

  function setFieldError(controlEl, errorElId, hintElId, message) {
    const errorEl = document.getElementById(errorElId);
    if (!errorEl) return;

    if (message) {
      errorEl.textContent = `Error: ${message}`;
      errorEl.hidden = false;
      controlEl.setAttribute('aria-invalid', 'true');
      controlEl.setAttribute('aria-describedby', `${hintElId} ${errorElId}`);
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
      controlEl.removeAttribute('aria-invalid');
      controlEl.setAttribute('aria-describedby', hintElId);
    }
  }

  function setUrgencyError(message) {
    const errorEl = document.getElementById('urgency-error');
    if (message) {
      errorEl.textContent = `Error: ${message}`;
      errorEl.hidden = false;
      urgencyFieldset.classList.add('has-error');
      urgencyFieldset.setAttribute('aria-describedby', 'urgency-hint urgency-error');
      form.querySelectorAll('input[name="urgency"]').forEach((r) => {
        r.setAttribute('aria-invalid', 'true');
      });
    } else {
      errorEl.textContent = '';
      errorEl.hidden = true;
      urgencyFieldset.classList.remove('has-error');
      urgencyFieldset.setAttribute('aria-describedby', 'urgency-hint');
      form.querySelectorAll('input[name="urgency"]').forEach((r) => {
        r.removeAttribute('aria-invalid');
      });
    }
  }

  function clearAllErrors() {
    setFieldError(nameInput, 'proposer-name-error', 'proposer-name-hint', '');
    setFieldError(emailInput, 'proposer-email-error', 'proposer-email-hint', '');
    setFieldError(categorySelect, 'metric-category-error', 'metric-category-hint', '');
    setUrgencyError('');
    setFieldError(ideaTextarea, 'metric-idea-error', 'metric-idea-hint', '');
    setFieldError(acceptCheckbox, 'accept-useless-error', 'accept-useless-hint', '');
    errorSummary.hidden = true;
    errorSummaryList.innerHTML = '';
  }

  form.addEventListener('reset', () => {
    clearAllErrors();
    charCountEl.textContent = '0';
    announceStatus('Form cleared.');
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAllErrors();

    const errors = [];
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const categoryVal = categorySelect.value;
    const urgencyChecked = form.querySelector('input[name="urgency"]:checked');
    const urgencyVal = urgencyChecked ? urgencyChecked.value : '';
    const ideaVal = ideaTextarea.value.trim();
    const accepted = acceptCheckbox.checked;

    if (nameVal.length < 2) {
      const msg = 'Enter your name (at least 2 characters).';
      setFieldError(nameInput, 'proposer-name-error', 'proposer-name-hint', msg);
      errors.push({ id: 'proposer-name', label: msg });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal || !emailPattern.test(emailVal)) {
      const msg = 'Enter a valid email address, such as alex@example.com.';
      setFieldError(emailInput, 'proposer-email-error', 'proposer-email-hint', msg);
      errors.push({ id: 'proposer-email', label: msg });
    }

    if (!categoryVal) {
      const msg = 'Select a metric category from the list.';
      setFieldError(categorySelect, 'metric-category-error', 'metric-category-hint', msg);
      errors.push({ id: 'metric-category', label: msg });
    }

    if (!urgencyVal) {
      const msg = 'Select an urgency level for this pointless metric.';
      setUrgencyError(msg);
      errors.push({ id: 'urgency-mild', label: msg });
    }

    if (ideaVal.length < 15) {
      const msg = 'Describe your metric idea in at least 15 characters.';
      setFieldError(ideaTextarea, 'metric-idea-error', 'metric-idea-hint', msg);
      errors.push({ id: 'metric-idea', label: msg });
    }

    if (!accepted) {
      const msg = 'Check the box confirming this metric solves zero practical problems.';
      setFieldError(acceptCheckbox, 'accept-useless-error', 'accept-useless-hint', msg);
      errors.push({ id: 'accept-useless', label: msg });
    }

    if (errors.length > 0) {
      errorSummaryList.innerHTML = errors
        .map(
          (err) => `<li><a href="#${err.id}" data-focus-target="${err.id}">${escapeHtml(err.label)}</a></li>`
        )
        .join('');

      // Prevent hash routing interference when clicking error summary links
      errorSummaryList.querySelectorAll('a[data-focus-target]').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const target = document.getElementById(link.dataset.focusTarget);
          if (target) target.focus();
        });
      });

      const heading = document.getElementById('error-summary-heading');
      heading.textContent = `Please fix ${errors.length} ${errors.length === 1 ? 'error' : 'errors'} before submitting`;
      errorSummary.hidden = false;
      errorSummary.focus();
      announceStatus(`Form submission failed with ${errors.length} ${errors.length === 1 ? 'error' : 'errors'}. Review the error summary.`);
      return;
    }

    // Valid submission — render accessible confirmation
    appState.lastSubmission = {
      name: nameVal,
      email: emailVal,
      category: categoryVal,
      urgency: urgencyVal,
      idea: ideaVal
    };

    summaryDl.innerHTML = `
      <dt>Submitted By</dt>
      <dd>${escapeHtml(nameVal)} (${escapeHtml(emailVal)})</dd>
      <dt>Department</dt>
      <dd>${escapeHtml(categoryVal)}</dd>
      <dt>Urgency</dt>
      <dd>${escapeHtml(urgencyVal)}</dd>
      <dt>Proposed Metric</dt>
      <dd>${escapeHtml(ideaVal)}</dd>
    `;

    form.hidden = true;
    successPanel.hidden = false;
    successPanel.focus();
    announceStatus('Proposal submitted successfully. Thank you for contributing a useless metric.');
  });

  submitAnotherBtn.addEventListener('click', () => {
    form.reset();
    form.hidden = false;
    successPanel.hidden = true;
    nameInput.focus();
    announceStatus('Form reopened to submit another metric idea.');
  });

  // Unused reference lint guard
  void firstRadio;
}

/* ==========================================================================
   Global Navigation, Skip Link, and Browser History Wiring
   ========================================================================== */
function initApp() {
  // Primary nav links
  document.querySelectorAll('.nav-link[data-route]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetRoute = link.dataset.route;
      navigateTo(targetRoute, { pushHistory: true, manageFocus: true });
    });
  });

  // Skip to main content link — move focus cleanly without triggering SPA route change
  const skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', (event) => {
      event.preventDefault();
      const heading = document.getElementById('view-heading');
      if (heading) {
        heading.focus();
      } else if (mainContent) {
        mainContent.focus();
      }
    });
  }

  // Browser Back and Forward support
  window.addEventListener('popstate', () => {
    if (window.location.hash === '#main-content') return;
    const nextRoute = parseRouteFromHash(window.location.hash);
    if (nextRoute !== appState.currentRoute) {
      navigateTo(nextRoute, { pushHistory: false, manageFocus: true });
    }
  });

  // Initial route load (without forcing scroll/focus steal on first page open)
  const initialRoute = parseRouteFromHash(window.location.hash);
  if (!window.location.hash || !window.location.hash.startsWith('#/')) {
    window.history.replaceState({ route: initialRoute }, '', ROUTES[initialRoute].hash);
  }
  navigateTo(initialRoute, { pushHistory: false, manageFocus: false });
}

initApp();
