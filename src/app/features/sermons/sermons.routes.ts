import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { routePacks } from '../../core/i18n/route-packs';
import { ModuleRoutes, pageRoute } from '../../core/modules/page-route';
import { SERMONS_PAGES } from './sermons.pages';

export const SERMONS_ROUTES: ModuleRoutes = {
  search: () => import('./sermons.search').then((m) => m.SERMONS_SEARCH),
  shell: [
    pageRoute(SERMONS_PAGES.main, {
      loadComponent: () => import('./sermons.component').then((m) => m.SermonsComponent),
      resolve: { i18n: routePacks('sermons') },
    }),
    pageRoute(SERMONS_PAGES.sermon, {
      loadComponent: () => import('./sermon-detail/sermon-detail.component').then((m) => m.SermonDetailComponent),
      resolve: {
        i18n: routePacks('sermons'),
        sermon: (route: ActivatedRouteSnapshot) => {
          const router = inject(Router);
          return import('./sermons.data').then((m) => m.sermonResolver(route, router));
        },
      },
    }),
  ],
};
