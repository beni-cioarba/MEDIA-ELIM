/**
 * Categoría plural de un número para elegir la clave de traducción:
 * `one` · `few` (rumano: 2–19, «5 versete») · `other` («26 de versete»).
 * Las reglas salen de `Intl.PluralRules` del idioma; `two`/`many`/`zero` no se
 * usan en ro ni es y caen en `other`.
 */
export function pluralKey(rules: Intl.PluralRules, count: number): 'one' | 'few' | 'other' {
  const rule = rules.select(count);
  return rule === 'one' || rule === 'few' ? rule : 'other';
}

/** Reglas ya creadas, una por idioma (construirlas es caro y se piden al pintar). */
const rulesByLang = new Map<string, Intl.PluralRules>();

export function pluralRules(lang: string): Intl.PluralRules {
  let rules = rulesByLang.get(lang);
  if (!rules) {
    rules = new Intl.PluralRules(lang);
    rulesByLang.set(lang, rules);
  }
  return rules;
}

/** `base_one` · `base_few` · `base_other` (en plantillas, el pipe `plural`). */
export function withPlural(base: string, rules: Intl.PluralRules, count: number): string {
  return `${base}_${pluralKey(rules, count)}`;
}
