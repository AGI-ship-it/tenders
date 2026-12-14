// From the design-system builder portal: chrome (brand, version, links, panel on the right).
import React from 'react';
import { addons, types } from 'storybook/manager-api';
import { create } from 'storybook/theming';

const LINKS = {"figma": "https://www.figma.com/make/wtDbu31vdpck54Of7LC7PA/Prototype-Prospects-to-lead", "github": "https://github.com/AGI-ship-it/tenders"};
const VERSION = "1.0.0";
const VERSIONS = [];

addons.setConfig({
  panelPosition: 'right',
  sidebar: { showRoots: true, collapsedRoots: [] },
  theme: create({
    base: 'light',
    brandTitle: "<span style=\"display:inline-flex;align-items:center;gap:12px;padding:6px 2px\"><img src=\"./brand/logo.svg\" alt=\"\" style=\"height:32px;width:auto;max-width:120px;border-radius:8px\">" + "Prospects to Lead" + ' <small style="opacity:.6;font-weight:500">v' + VERSION + '</small></span>',
    brandUrl: LINKS.docs || './',

    colorPrimary: "#410266",
    colorSecondary: '#18181B',
    appBg: '#F4F4F5', appContentBg: '#FFFFFF', appBorderColor: '#ECECEC', appBorderRadius: 8,
    textColor: '#18181B', textMutedColor: '#71717A', barBg: '#FFFFFF', barSelectedColor: '#18181B', barTextColor: '#52525B',
    fontBase: "'Geist', system-ui, sans-serif",
    fontCode: "'Geist Mono', monospace",
  }),
});

const h = React.createElement;
const PANEL_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="3"/><path d="M9 3v18"/></svg>';
const pill = { display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 10px', margin: '0 2px', borderRadius: 6, fontSize: 12, fontWeight: 600, textDecoration: 'none', color: 'inherit', border: '1px solid #ececec' };

addons.register('ds/portal', (api) => {
  // Sidebar toggle in the sidebar header (replaces the settings menu). Alt+S works too.
  const ensureToggle = () => {
    document.body.classList.toggle('ds-nav-hidden', !api.getIsNavShown());
    const hdr = document.querySelector('.sidebar-header');
    if (!hdr || hdr.querySelector('.ds-navtoggle')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ds-navtoggle'; b.innerHTML = PANEL_ICON;
    b.setAttribute('aria-label', 'Collapse sidebar'); b.title = 'Collapse sidebar (Alt+S)';
    b.addEventListener('click', () => api.toggleNav(false));
    hdr.append(b);
  };
  new MutationObserver(ensureToggle).observe(document.body, { childList: true, subtree: true });
  ensureToggle();

  // When collapsed, Storybook's own "Show sidebar" button (first in the toolbar) brings it back; it uses the same icon.
  addons.add('ds/portal/links', {
    type: types.TOOL,
    title: 'Design system links',
    render: () => h('div', { style: { display: 'flex', alignItems: 'center' } },
      VERSIONS.length
        ? h('select', { 'aria-label': 'Version', style: { ...pill, appearance: 'none', WebkitAppearance: 'none', paddingRight: 26, cursor: 'pointer', background: `transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 8px center` }, defaultValue: VERSION,
            onChange: (e) => { const v = VERSIONS.find((x) => x.label === e.target.value); if (v && v.url) window.location.href = v.url; } },
            VERSIONS.map((v) => h('option', { key: v.label, value: v.label }, 'v' + v.label)))
        : h('span', { style: pill }, 'v' + VERSION),
      LINKS.figma ? h('a', { href: LINKS.figma, target: '_blank', rel: 'noopener', style: pill }, 'Figma Make ↗') : null,
      LINKS.github ? h('a', { href: LINKS.github, target: '_blank', rel: 'noopener', style: pill }, 'GitHub ↗') : null,
    ),
  });
});
