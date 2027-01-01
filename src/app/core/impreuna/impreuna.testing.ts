/**
 * Para las pruebas: la edición 2026, que es un plan completo y ya no cambia.
 * La edición en curso crece cada día (`npm run impreuna:sync`), así que una
 * prueba que la usara se rompería sola.
 */
import { EnvironmentProviders, Provider } from '@angular/core';
import media from './data/2026.media.json';
import plan from './data/2026.plan.json';
import { EditionPlanJson, buildEdition } from './impreuna-edition';
import { IMPREUNA_PLAN } from './impreuna-plan.store';
import { EditionMediaJson, IMPREUNA_MEDIA } from './impreuna.service';

export const EDITION_2026 = buildEdition(plan);

export const provideEdition2026 = (): (Provider | EnvironmentProviders)[] => [
  { provide: IMPREUNA_PLAN, useValue: EDITION_2026 },
  { provide: IMPREUNA_MEDIA, useValue: media },
];

/** Una edición día a día, como 2027: sólo estas lecturas publicadas. */
export const provideDailyEdition = (readings: EditionPlanJson['readings'], days: EditionMediaJson['days'] = []): Provider[] => [
  { provide: IMPREUNA_PLAN, useValue: buildEdition({ year: 2027, source: null, readings }) },
  { provide: IMPREUNA_MEDIA, useValue: { year: 2027, wpCategory: 94, days } },
];
