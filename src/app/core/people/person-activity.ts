import type { PersonId } from '../leadership.config';
import { MeetingTopic, YOUTH_FRIDAY_PROGRAM } from '../meeting-programs.config';
import type { SermonEntry } from '../sermons/sermon.model';
import { SERMON_ENTRIES } from '../sermons/sermons.index';

/**
 * Todo lo que la web tiene **de una persona**, reunido para su perfil
 * (`/conducere/<id>`). Lógica pura, sin Angular.
 *
 * Cada fuente nueva que nombre a alguien del organigrama lo hace por su
 * `PersonId` (nunca por el nombre escrito) y se añade aquí; `npm run
 * check:content` exige que esa persona tenga perfil. Receta y fuentes:
 * `docs/ai/83-person-links.md`.
 */
export interface PersonActivity {
  /** Predicaciones e îndemnuri, más recientes primero. */
  readonly sermons: readonly SermonEntry[];
  /** Temas que trae a tineret (los viernes), por fecha. */
  readonly youthTopics: readonly MeetingTopic[];
}

export function personActivity(id: PersonId): PersonActivity {
  return {
    sermons: SERMON_ENTRIES.filter((e) => e.speaker.personId === id),
    youthTopics: YOUTH_FRIDAY_PROGRAM.filter((t) => t.speaker === id),
  };
}

/** ¿Hay algo que enseñar? */
export const hasActivity = (a: PersonActivity): boolean => a.sermons.length > 0 || a.youthTopics.length > 0;
