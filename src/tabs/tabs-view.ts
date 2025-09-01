import template from './template.html?raw';
import styles from './tabs.scss?inline';

type ActivationMode = 'auto' | 'manual';

/**
 * A custom tabs component that provides accessible tab functionality.
 * Supports auto and manual activation with keyboard navigation.
 *
 * Example usage
 * HTML:
 * <tabs-view activation="auto"
 *            tab-1-label="Tab 1"
 *            tab-2-label="Tab 2"
 *            tab-3-label="Tab 3">
 *   <div slot="panel-1">...</div>
 *   <div slot="panel-2">...</div>
 *   <div slot="panel-3">...</div>
 * </tabs-view>
 *
 * JS:
 * const el = document.querySelector('tabs-view');
 * el.selectedIndex = 1;
 * el.addEventListener('change', (e) => console.log(e.detail.selectedIndex));
 */
class TabsView extends HTMLElement {
  private tabs: HTMLButtonElement[] = [];
  private panels: HTMLElement[] = [];
  private _selectedIndex = 0;
  private activationMode: ActivationMode = 'auto';

  /**
   * Returns the list of attributes that should trigger attributeChangedCallback.
   * @returns {string[]} Array of attribute names to observe
   */
  static get observedAttributes() {
    return ['activation', 'tab-1-label', 'tab-2-label', 'tab-3-label'];
  }

  /**
   * Constructor for the TabsView component.
   * Initializes the component but doesn't render until connected.
   */
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.setAttribute('tabindex', '0');
  }

  /**
   * Called when the element is added to the DOM.
   * Renders the component, caches references, and sets up event listeners.
   */
  connectedCallback() {
    this.render();
    this.cacheRefs();
    this.syncFromAttributes();
    this.applyA11yWiring();
    this.attachEventListeners();
    this.updateView();
  }

  /**
   * Called when the element is removed from the DOM.
   * Cleans up event listeners to prevent memory leaks.
   */
  disconnectedCallback() {
    this.detachEventListeners();
  }

  /**
   * Called when observed attributes change.
   * Handles updates to selected-index, activation mode, tab labels, and panel content.
   * 
   * @param {string} name - The name of the attribute that changed
   * @param {string | null} _oldVal - The previous value (unused)
   * @param {string | null} newVal - The new value of the attribute
   */
  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null) {
    if (name === 'activation') {
      this.activationMode = (newVal === 'manual' ? 'manual' : 'auto');
    } else if (name.startsWith('tab-') && name.endsWith('-label')) {
      this.updateTabLabels();
    }
  }

  /**
   * Renders the component by setting the innerHTML with styles and template.
   * This creates the initial DOM structure for the tabs component.
   */
  private render() {
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = `<style>${styles}</style>${template}`;
    }
  }

  /**
   * Caches references to tab buttons and panel elements for performance.
   * Uses data-ref attributes to find the relevant DOM elements.
   */
  private cacheRefs() {
    if (this.shadowRoot) {
      this.tabs = Array.from(this.shadowRoot.querySelectorAll<HTMLButtonElement>('[data-ref="tab"]'));
      this.panels = Array.from(this.shadowRoot.querySelectorAll<HTMLElement>('[data-ref="panel"]'));
    }
  }

  /**
   * Updates tab labels based on tab-1-label, tab-2-label, tab-3-label attributes.
   * Finds the label span within each tab and updates its text content.
   */
  private updateTabLabels() {
    this.tabs.forEach((tab, index) => {
      const labelAttr = this.getAttribute(`tab-${index + 1}-label`);
      const labelSpan = tab.querySelector('[data-ref="tab-label"]');
      if (labelSpan && labelAttr) {
        labelSpan.textContent = labelAttr;
      }
    });
  }

  /**
   * Synchronizes component state from attributes.
   * Sets initial selected index, activation mode, tab labels, and panel content.
   */
  private syncFromAttributes() {
    const mode = this.getAttribute('activation');
    this.activationMode = mode === 'manual' ? 'manual' : 'auto';
    this.updateTabLabels();
  }

  /**
   * Applies accessibility wiring to tabs and panels.
   * Sets up proper ARIA attributes and relationships between tabs and panels.
   */
  private applyA11yWiring() {
    this.tabs.forEach((tab, i) => {
      tab.setAttribute('id', `tab-${i}`);
      const panel = this.panels[i];
      if (panel) {
        panel.setAttribute('aria-labelledby', `tab-${i}`);
      }
    });
  }

  /**
   * Attaches event listeners for click and keyboard interactions.
   * Handles tab selection and keyboard navigation.
   */
  private attachEventListeners() {
    if (this.shadowRoot) {
      this.shadowRoot.addEventListener('click', this.onClick as EventListener);
    }
    this.addEventListener('keydown', this.onKeyDown as EventListener);
  }

  /**
   * Removes event listeners to prevent memory leaks.
   * Called when the component is disconnected from the DOM.
   */
  private detachEventListeners() {
    if (this.shadowRoot) {
      this.shadowRoot.removeEventListener('click', this.onClick as EventListener);
    }
    this.removeEventListener('keydown', this.onKeyDown as EventListener);
  }

  /**
   * Handles click events on tab buttons.
   * Determines which tab was clicked and selects it.
   * 
   * @param {Event} event - The click event
   */
  private onClick = (event: Event) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const tab = target.closest('[data-action="select"][data-ref="tab"]') as HTMLButtonElement | null;
    if (!tab) return;
    const index = this.tabs.indexOf(tab);
    if (index !== -1) {
      tab.focus();
      this.setSelectedIndex(index, true);
    }
  };

  /**
   * Handles keyboard navigation for tabs.
   * Supports arrow keys, Home, End, Enter, and Space for navigation and activation.
   * 
   * @param {KeyboardEvent} event - The keydown event
   */
  private onKeyDown = (event: KeyboardEvent) => {
    let baseIndex = this._selectedIndex;
    if (this.activationMode === 'manual') {
      const focusedIndex = this.getFocusedTabIndex();
      if (focusedIndex !== -1) baseIndex = focusedIndex;
    }

    let nextIndex = baseIndex;
    if (event.key === 'ArrowRight') nextIndex = (baseIndex + 1) % this.tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (baseIndex - 1 + this.tabs.length) % this.tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = this.tabs.length - 1;

    if (nextIndex !== baseIndex) {
      event.preventDefault();
      const nextTab = this.tabs[nextIndex];
      if (nextTab) {
        nextTab.focus();
        if (this.activationMode === 'auto') {
          this.setSelectedIndex(nextIndex, true);
        } else {
          this.tabs.forEach((tab, i) => {
            tab.setAttribute('tabindex', i === nextIndex ? '0' : '-1');
          });
        }
      }
    }

    if (this.activationMode === 'manual' && (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar')) {
      event.preventDefault();
      const focusedIndex = this.getFocusedTabIndex();
      const indexToSelect = focusedIndex !== -1 ? focusedIndex : this.selectedIndex;
      this.setSelectedIndex(indexToSelect, true);
    }
  };

  public get selectedIndex(): number {
    return this._selectedIndex;
  }

  public set selectedIndex(index: number) {
    this.setSelectedIndex(index, true);
  }

  /**
   * Returns the index of the currently focused tab within the shadow DOM, or -1 if none.
   */
  private getFocusedTabIndex(): number {
    let focusedIndex = -1;
    this.tabs.forEach((tab, i) => {
      const isFocused = tab === (this.shadowRoot as any)?.activeElement || tab.matches(':focus');
      if (isFocused) focusedIndex = i;
    });
    return focusedIndex;
  }

  /**
   * Sets the selected tab index and updates the view.
   * Optionally emits a change event with the new selected index.
   * 
   * @param {number} index - The index of the tab to select
   * @param {boolean} emit - Whether to emit a change event
   */
  private setSelectedIndex(index: number, emit: boolean) {
    if (index < 0 || index >= this.tabs.length) return;
    this._selectedIndex = index;
    this.updateView();
    if (emit) {
      this.dispatchEvent(new CustomEvent('change', { detail: { selectedIndex: index } }));
    }
  }

  /**
   * Updates the visual state of tabs and panels based on the selected index.
   * Sets aria-selected attributes, tabindex values, and hidden states.
   */
  private updateView() {
    this.tabs.forEach((tab, i) => {
      const selected = i === this._selectedIndex;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.setAttribute('tabindex', selected ? '0' : '-1');
    });
    this.panels.forEach((panel, i) => {
      const selected = i === this._selectedIndex;
      panel.toggleAttribute('hidden', !selected);
    });
  }
}

customElements.define('tabs-view', TabsView);

export {};


