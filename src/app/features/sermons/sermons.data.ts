import { ActivatedRouteSnapshot, RedirectCommand, Router } from '@angular/router';
import { APP_PATHS } from '../../core/navigation/app-paths';
import type { SermonEntry, SermonMessage, SermonProgram } from '../../core/sermons/sermon.model';
import { SERMON_ENTRIES, SERMON_PROGRAMS } from '../../core/sermons/sermons.index';

/** Un mensaje ya cargado, con su programa y los demás mensajes del mismo día. */
export interface LoadedSermon {
  readonly entry: SermonEntry;
  readonly message: SermonMessage;
  readonly program: SermonProgram;
  /** Los otros mensajes del programa, en el orden de la lista. */
  readonly siblings: readonly SermonEntry[];
}

export const entryById = (id: string | null): SermonEntry | undefined => SERMON_ENTRIES.find((e) => e.id === id);

/**
 * `/predici/:id` → el mensaje entero. Lo resuelve el router (y no el
 * componente) para que el prerender espere a los datos y el HTML salga ya
 * con las notas. Id desconocido → a la lista, sin dejar rastro en el historial.
 * Recibe el `Router` ya inyectado: tras el `import()` perezoso se pierde el
 * contexto de inyección.
 */
export async function sermonResolver(route: ActivatedRouteSnapshot, router: Router): Promise<LoadedSermon | RedirectCommand> {
  const entry = entryById(route.paramMap.get('id'));
  const load = entry && SERMON_PROGRAMS[entry.programId];
  const program = load ? await load() : undefined;
  const message = program?.messages.find((m) => `${program.date}-${m.slug}` === entry?.id);
  if (!entry || !program || !message) {
    return new RedirectCommand(router.createUrlTree(['/', APP_PATHS.sermons]), { replaceUrl: true });
  }
  const siblings = SERMON_ENTRIES.filter((e) => e.programId === entry.programId && e.id !== entry.id);
  return { entry, message, program, siblings };
}
