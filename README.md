# Web Component Starter Kit

Minimal starter for authoring native Web Components with TypeScript, SCSS, and external HTML templates wired with data-* attributes.

What's included:
- Vite dev/build (ESM only)
- TypeScript (strict)
- ESLint + Prettier
- One demo component: `tabs-view`

Dev

```
pnpm install
pnpm dev
```

Build

```
pnpm build
```

Usage

- The `tabs-view` component uses Shadow DOM with slots for content injection.
- Attributes:
  - `activation`: `auto` | `manual` (default `auto`)
  - `tab-1-label`, `tab-2-label`, `tab-3-label`: strings for tab labels
- Properties:
  - `selectedIndex` (number, default 0): programmatically select the active tab
- Slots:
  - `panel-1`, `panel-2`, `panel-3`: HTML content for each panel

Example:

```html
<tabs-view 
  activation="auto"
  tab-1-label="Getting Started"
  tab-2-label="Advanced Features" 
  tab-3-label="API Reference">
  <div slot="panel-1">
    <h3>Getting Started</h3>
    <p>Welcome to our guide...</p>
  </div>
  <div slot="panel-2">
    <h3>Advanced Features</h3>
    <p>Ready to dive deeper...</p>
  </div>
  <div slot="panel-3">
    <h3>API Reference</h3>
    <p>Complete documentation...</p>
  </div>
</tabs-view>
```

```js
const el = document.querySelector('tabs-view');
el.selectedIndex = 1; // programmatically select Tab 2
el.addEventListener('change', (e) => console.log(e.detail.selectedIndex));
```

Features:
- Accessible keyboard navigation (Arrow keys, Home, End, Enter/Space)
- Auto and manual activation modes
- Customizable via CSS variables
- Shadow DOM with slots for content injection


