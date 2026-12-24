import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightLinksValidator from 'starlight-links-validator';
import { BASE, ORIGIN } from './site.config.mjs';
import actions from './src/generated/sidebar.json' with { type: 'json' };

export default defineConfig({
  site: ORIGIN,
  base: BASE,
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Extension publishing',
      description: 'Publish browser extensions to the Chrome Web Store, Firefox Add-ons and Microsoft Edge Add-ons from GitHub Actions.',
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/hamzahamidi/extension-publishing' }],
      customCss: ['./src/styles.css'],
      sidebar: [{ label: 'Choose an action', slug: 'index' }, ...actions],
      plugins: [starlightLinksValidator()],
    }),
  ],
});
