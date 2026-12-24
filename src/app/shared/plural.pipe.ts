import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '../core/services/language.service';
import { pluralRules, withPlural } from '../core/util/plural';

/**
 * Clave de traducción según el número: `'sermons.count' | plural: n` da
 * `sermons.count_one` · `_few` · `_other`, y detrás va `translate` como siempre:
 *
 *     {{ 'sermons.count' | plural: n | translate: { n } }}
 *
 * Existe por el rumano: «19 zile» pero «20 **de** zile». Toda frase con un
 * número que pueda llegar a 20 lleva sus tres claves en los dos idiomas (en
 * español `_few` repite `_other`: así `check:i18n` las casa).
 *
 * Es impuro porque depende del idioma, que no viaja en los argumentos; cuesta
 * una consulta a unas reglas ya creadas.
 */
@Pipe({ name: 'plural', pure: false })
export class PluralPipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(base: string, count: number): string {
    return withPlural(base, pluralRules(this.language.current()), count);
  }
}
