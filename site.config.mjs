export const ORIGIN = 'https://hamidihamza.com';
export const BASE = '/extension-publishing';
export const OWNER = 'hamzahamidi';

export const ACTIONS = [
  { dir: 'chrome', repo: 'publish-to-chrome-web-store', label: 'Chrome Web Store', extra: ['sign'] },
  { dir: 'firefox', repo: 'publish-to-firefox-add-ons', label: 'Firefox Add-ons', extra: [] },
  { dir: 'edge', repo: 'publish-to-edge-add-ons', label: 'Edge Add-ons', extra: [] },
  { dir: 'all-stores', repo: 'publish-to-extension-stores', label: 'All stores', extra: [] },
];
