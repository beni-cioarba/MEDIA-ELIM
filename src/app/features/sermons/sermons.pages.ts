import { APP_PATHS } from '../../core/navigation/app-paths';
import { definePages } from '../../core/modules/module.model';

/**
 * Predici: la lista y una página por mensaje (`/predici/<fecha>-<slug>`).
 * Datos puros: los lee también `scripts/generate-route-pages.mjs`, que da a
 * cada mensaje su página estática con su título (`dataPages`).
 */
const SERMONS_SEO = { titleKey: 'seo.sermons.title', descriptionKey: 'seo.sermons.description' };

export const SERMONS_PAGES = definePages({
  main: { path: APP_PATHS.sermons, seo: SERMONS_SEO },
  sermon: { path: `${APP_PATHS.sermons}/:id`, seo: SERMONS_SEO },
});
