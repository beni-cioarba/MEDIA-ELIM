import { formatClock, type SermonLang, type SermonMessage } from '../../core/sermons/sermon.model';

/** Lo que el texto necesita y no está en el mensaje (ya traducido). */
export interface SermonTextContext {
  readonly lang: SermonLang;
  /** «Duminică, 29 noiembrie 2026 · Slujba de seară». */
  readonly when: string;
  /** Un pasaje USFM → «Iacov 3:1–10». */
  readonly ref: (code: string) => string;
  /** Rótulos de los apartados del texto. */
  readonly labels: {
    readonly bigIdea: string;
    readonly summary: string;
    readonly outline: string;
    readonly takeaways: string;
    readonly questions: string;
  };
  /** Enlace a la página del mensaje. */
  readonly url: string;
}

/**
 * Los apuntes como **texto para pegar** (WhatsApp, notas, correo).
 *
 * Formato de WhatsApp —el canal por el que más se comparte en la iglesia—:
 * `*negrita*` en los rótulos, viñetas «•», una línea en blanco entre
 * bloques. En cualquier otro sitio se lee igual de bien como texto plano.
 * `outlineOnly`: sólo cabecera, esquema con minutos y enlace.
 */
export function sermonText(m: SermonMessage, ctx: SermonTextContext, outlineOnly = false): string {
  const l = ctx.lang;
  const refs = (codes: readonly string[]) => codes.map(ctx.ref).join('; ');
  const out: string[] = [];

  out.push(`*${m.title[l]}*${m.speaker.name ? ` — ${m.speaker.name}` : ''}`, ctx.when, refs(m.passages));

  if (!outlineOnly) {
    out.push('', `*${ctx.labels.bigIdea}*`, m.bigIdea[l]);
    out.push('', `*${ctx.labels.summary}*`, ...m.summary[l].flatMap((p, i) => (i ? ['', p] : [p])));
  }

  out.push('', `*${ctx.labels.outline}*`);
  m.outline.forEach((s, i) => {
    if (i) out.push('');
    out.push(`${formatClock(s.t)} — *${s.title[l]}*${s.refs.length ? ` (${refs(s.refs)})` : ''}`);
    for (const point of s.points[l]) out.push(`• ${point}`);
  });

  if (!outlineOnly && m.takeaways) {
    out.push('', `*${ctx.labels.takeaways}*`, ...m.takeaways[l].map((t) => `• ${t}`));
  }
  if (!outlineOnly && m.questions) {
    out.push('', `*${ctx.labels.questions}*`, ...m.questions[l].map((q, i) => `${i + 1}. ${q}`));
  }

  out.push('', ctx.url);
  return out.join('\n');
}
