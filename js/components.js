/**
 * Accessible Interactive Components (W3C ARIA Authoring Practices Guide)
 * 1. initTabs       — Roving tabindex, ArrowLeft/Right/Home/End, aria-selected, aria-controls
 * 2. initAccordion  — Native button inside heading, aria-expanded, aria-controls, ArrowUp/Down/Home/End
 * 3. ModalManager   — role="dialog", aria-modal="true", inert background, focus trap, Escape, focus restore
 */

/**
 * Initializes a W3C APG Tab Interface inside `container`.
 * @param {HTMLElement} container
 * @param {(tabId: string) => void} [onTabChange]
 */
export function initTabs(container, onTabChange) {
  const tablist = container.querySelector('[role="tablist"]');
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function activateTab(index, shouldFocus = false) {
    tabs.forEach((tab, i) => {
      const isSelected = i === index;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');

      const panel = panels[i];
      if (panel) {
        panel.hidden = !isSelected;
      }
    });

    if (shouldFocus && tabs[index]) {
      tabs[index].focus();
    }

    if (typeof onTabChange === 'function' && tabs[index]) {
      onTabChange(tabs[index].id);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activateTab(index, false);
    });

    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;

      switch (event.key) {
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'ArrowLeft':
          nextIndex = (index - 1 + tabs.length) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      activateTab(nextIndex, true);
    });
  });

  // Ensure valid initial selection
  const initialIndex = Math.max(
    0,
    tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
  );
  activateTab(initialIndex, false);
}

/**
 * Initializes a W3C APG Accordion inside `container`.
 * @param {HTMLElement} container
 */
export function initAccordion(container) {
  const triggers = Array.from(container.querySelectorAll('.accordion-trigger'));
  if (triggers.length === 0) return;

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
    });

    trigger.addEventListener('keydown', (event) => {
      let targetIndex = null;

      switch (event.key) {
        case 'ArrowDown':
          targetIndex = (index + 1) % triggers.length;
          break;
        case 'ArrowUp':
          targetIndex = (index - 1 + triggers.length) % triggers.length;
          break;
        case 'Home':
          targetIndex = 0;
          break;
        case 'End':
          targetIndex = triggers.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      triggers[targetIndex].focus();
    });
  });
}

/**
 * Accessible Modal Dialog controller with focus trapping, `inert` background,
 * Escape dismissal, backdrop click dismissal, and focus restoration.
 */
export class ModalManager {
  constructor() {
    this.appShell = document.getElementById('app-shell');
    this.backdrop = document.getElementById('modal-backdrop');
    this.dialog = document.getElementById('app-modal');
    this.titleEl = document.getElementById('modal-title');
    this.bodyEl = document.getElementById('modal-description');
    this.footerEl = document.getElementById('modal-footer');
    this.closeBtn = document.getElementById('modal-close-btn');

    this.triggerEl = null;
    this.isOpen = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleBackdropClick = this.handleBackdropClick.bind(this);
    this.close = this.close.bind(this);

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', this.close);
    }
    if (this.backdrop) {
      this.backdrop.addEventListener('click', this.handleBackdropClick);
    }
  }

  getFocusableElements() {
    if (!this.dialog) return [];
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');

    return Array.from(this.dialog.querySelectorAll(selector)).filter((el) => {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  /**
   * Opens the modal dialog.
   * @param {object} options
   * @param {string} options.title
   * @param {string} options.bodyHtml
   * @param {string} [options.footerHtml]
   * @param {HTMLElement|null} [options.triggerEl]
   * @param {(dialogEl: HTMLElement) => void} [options.onMount]
   */
  open({ title, bodyHtml, footerHtml = '', triggerEl = null, onMount = null }) {
    this.triggerEl = triggerEl || document.activeElement;

    this.titleEl.textContent = title;
    this.bodyEl.innerHTML = bodyHtml;
    this.footerEl.innerHTML =
      footerHtml ||
      '<button type="button" class="btn btn-primary" data-modal-close>Done</button>';

    // Bind any internal [data-modal-close] buttons
    this.dialog.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', this.close);
    });

    if (typeof onMount === 'function') {
      onMount(this.dialog);
    }

    this.backdrop.hidden = false;
    this.isOpen = true;

    // Make background inert & hidden from assistive tech
    if (this.appShell) {
      this.appShell.inert = true;
      this.appShell.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = 'hidden';

    document.addEventListener('keydown', this.handleKeyDown);

    // Move focus to the dialog heading so NVDA announces the dialog title immediately
    requestAnimationFrame(() => {
      this.titleEl.focus();
    });
  }

  close() {
    if (!this.isOpen) return;

    this.backdrop.hidden = true;
    this.isOpen = false;

    if (this.appShell) {
      this.appShell.inert = false;
      this.appShell.removeAttribute('aria-hidden');
    }
    document.body.style.overflow = '';

    document.removeEventListener('keydown', this.handleKeyDown);

    // Restore focus to the exact element that opened the modal
    if (this.triggerEl && typeof this.triggerEl.focus === 'function' && document.contains(this.triggerEl)) {
      this.triggerEl.focus();
    }
    this.triggerEl = null;
  }

  handleBackdropClick(event) {
    if (event.target === this.backdrop) {
      this.close();
    }
  }

  handleKeyDown(event) {
    if (!this.isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }

    if (event.key === 'Tab') {
      const focusables = this.getFocusableElements();
      if (focusables.length === 0) {
        event.preventDefault();
        this.titleEl.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || active === this.titleEl || !this.dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !this.dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }
  }
}
