import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { map } from 'rxjs';
import { writeToClipboard } from '../../../shared/copy-button/copy-button.component';
import { sermonText } from '../sermon-text';
import { bibleUrl, parseRef, refLabel } from '../../../core/bible/bible-refs';
import { APP_PATHS } from '../../../core/navigation/app-paths';
import { BreadcrumbTailService } from '../../../core/navigation/breadcrumb-tail.service';
import { SeoService } from '../../../core/seo/seo.service';
import { PUBLIC_URL } from '../../../core/site';
import { withShareLang } from '../../../core/util/share-lang';
import { LanguageService } from '../../../core/services/language.service';
import {
  Localized,
  SermonEntry,
  SermonMedia,
  durationMinutes,
  formatClock,
  speakerInitials,
  youtubeAt,
} from '../../../core/sermons/sermon.model';
import { IconComponent } from '../../../shared/icon/icon.component';
import { PersonCard, cardOf } from '../../leadership/public/leadership.view';
import { PersonAvatarComponent } from '../../leadership/public/person-avatar.component';
import { SERMON_ENTRIES } from '../../../core/sermons/sermons.index';
import { SERMON_VIDEOS } from '../../../core/sermons/sermon-videos';
import { isPersonId } from '../../../core/leadership.config';
import { ShareButtonComponent } from '../../../shared/share-button/share-button.component';
import { embedThumb, embedUrl } from '../../../shared/viewer/core/viewer-document.model';
import { GalleryViewerService } from '../../../shared/viewer/gallery/gallery-viewer.service';
import { SermonPlayerComponent } from '../sermon-player/sermon-player.component';
import type { LoadedSermon } from '../sermons.data';
import { formatSermonDate } from '../sermons.format';
import { PluralPipe } from '../../../shared/plural.pipe';

/**
 * `/predici/:id` — un mensaje con sus notas.
 *
 * Escritorio (≥ 1024): dos columnas. A la izquierda, fijas, el vídeo y el
 * índice con los minutos (el apartado que suena se marca solo); a la
 * derecha, las notas. Se lee y se escucha a la vez sin perder el sitio.
 * Móvil: una columna; el vídeo se queda arriba mientras suena.
 *
 * Diseño y decisiones: `docs/ai/82-predici.md`.
 */
@Component({
  selector: 'app-sermon-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, PluralPipe, RouterLink, IconComponent, ShareButtonComponent, SermonPlayerComponent, PersonAvatarComponent],
  templateUrl: './sermon-detail.component.html',
  styleUrl: './sermon-detail.component.scss',
})
export class SermonDetailComponent {
  private readonly language = inject(LanguageService);
  private readonly document = inject(DOCUMENT);
  private readonly viewer = inject(GalleryViewerService);
  private readonly player = viewChild(SermonPlayerComponent);
  private readonly tocList = viewChild<ElementRef<HTMLElement>>('tocList');

  protected readonly data = toSignal(inject(ActivatedRoute).data.pipe(map((d) => d['sermon'] as LoadedSermon)), {
    requireSync: true,
  });
  protected readonly lang = this.language.current;
  protected readonly entry = computed(() => this.data().entry);
  protected readonly message = computed(() => this.data().message);
  protected readonly listPath = `/${APP_PATHS.sermons}`;

  /** Segundo que está sonando (null = el vídeo no se ha puesto). */
  protected readonly now = signal<number | null>(null);
  /** El vídeo suena ahora mismo: en el teléfono, sólo entonces se queda fijo arriba. */
  protected readonly playing = signal(false);
  /** Índice del apartado que suena. */
  protected readonly active = computed(() => {
    const t = this.now();
    const m = this.message();
    // Fuera del mensaje (se movió la barra de YouTube más allá) no se marca nada.
    if (t === null || t < m.startS - 1 || t > m.endS + 1) return -1;
    const outline = this.message().outline;
    let index = -1;
    outline.forEach((s, i) => {
      if (s.t <= t + 0.5) index = i;
    });
    return index;
  });

  protected readonly date = computed(() => formatSermonDate(this.entry().date, this.lang()));
  protected readonly minutes = computed(() => durationMinutes(this.message().startS, this.message().endS));
  protected readonly youtube = computed(() => youtubeAt(this.entry().youtubeId, this.message().startS));
  protected readonly speakerPath = computed(() => {
    const s = this.entry().speaker;
    return s.profile && s.personId ? `/${APP_PATHS.leadership}/${s.personId}` : null;
  });
  /** Ficha del predicador (foto, cargos, perfil) si es de la casa y tiene perfil. */
  protected readonly speaker = computed<PersonCard | null>(() => {
    const s = this.entry().speaker;
    return s.profile && s.personId && isPersonId(s.personId) ? cardOf(s.personId) : null;
  });
  /**
   * ¿Es el mensaje principal de su programa? Sólo ése usa la miniatura del
   * vídeo (la diseña la iglesia para él); los demás, portada propia.
   */
  protected readonly isMain = computed(() => SERMON_VIDEOS[this.entry().youtubeId]?.id === this.entry().id);
  protected readonly passageText = computed(() => this.message().passages.map((c) => this.refText(c)).join('; '));
  /** Cuántos mensajes suyos hay en la web. */
  protected readonly speakerCount = computed(
    () => SERMON_ENTRIES.filter((e) => e.speaker.personId === this.entry().speaker.personId).length,
  );
  protected readonly shareUrl = computed(() => `${PUBLIC_URL}${APP_PATHS.sermons}/${this.entry().id}`);
  /** La misma, sin protocolo: es la que se lee en la hoja impresa. */
  protected readonly printUrl = computed(() => this.shareUrl().replace(/^https?:\/\//, ''));

  protected readonly clock = formatClock;
  protected readonly initials = speakerInitials;

  // ── Enlace a un minuto (`?t=`) ────────────────────────────────────────
  private readonly queryT = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((q) => Number(q.get('t')) || null)),
    { initialValue: null },
  );
  /** Segundo pedido por el enlace, si cae dentro del mensaje. */
  protected readonly startAt = computed(() => {
    const t = this.queryT();
    const m = this.message();
    return t !== null && t >= m.startS && t < m.endS ? Math.floor(t) : null;
  });

  // ── Partes del directo ────────────────────────────────────────────────
  protected readonly videos = computed(() => this.data().program.videos);

  // ── Copiar y compartir ────────────────────────────────────────────────
  private readonly translate = inject(TranslateService);
  /** Qué se acaba de copiar (`notes`, `outline` o el segundo de un apartado), para el «Copiat». */
  protected readonly copied = signal<string | null>(null);
  private copiedTimer: ReturnType<typeof setTimeout> | undefined;

  /** Enlace a la página que arranca en el segundo `t`, en el idioma de quien lo copia. */
  protected linkAt(t: number): string {
    return withShareLang(`${this.shareUrl()}?t=${Math.floor(t)}`, this.lang());
  }

  /** Copia los apuntes, el esquema o el enlace a un apartado (`t`). */
  protected async copy(what: 'notes' | 'outline' | number): Promise<void> {
    const label = (key: string) => this.translate.instant(`sermons.${key}`) as string;
    const text =
      typeof what === 'number'
        ? this.linkAt(what)
        : sermonText(
            this.message(),
            {
              lang: this.lang(),
              when: `${this.date()} · ${label(`service.${this.entry().service}`)}`,
              ref: (code) => this.refText(code),
              labels: {
                bigIdea: label('big_idea'),
                summary: label('summary'),
                outline: label('outline'),
                takeaways: label('takeaways'),
                questions: label('questions'),
              },
              url: withShareLang(this.shareUrl(), this.lang()),
            },
            what === 'outline',
          );
    if (!(await writeToClipboard(text))) return;
    this.copied.set(String(what));
    clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(null), 2200);
  }

  constructor() {
    // Otro mensaje en la misma página (Angular la reutiliza): se olvida lo que
    // sonaba y el índice vuelve arriba.
    effect(() => {
      this.entry();
      untracked(() => {
        this.now.set(null);
        this.playing.set(false);
        this.tocList()?.nativeElement.scrollTo({ top: 0 });
      });
    });
    const seo = inject(SeoService);
    const breadcrumb = inject(BreadcrumbTailService);
    effect(() => {
      const m = this.message();
      const lang = this.lang();
      seo.setOverride({ title: [m.title[lang], m.speaker.name].filter(Boolean).join(' · '), description: m.bigIdea[lang] });
      breadcrumb.set(m.title[lang]);
    });
    // Llegada por un enlace a un minuto: se lleva a la vista ese apartado.
    effect(() => {
      const t = this.startAt();
      const view = this.document.defaultView;
      if (t === null || !view) return;
      const section = [...this.message().outline].reverse().find((s) => s.t <= t);
      if (!section) return;
      view.setTimeout(() => this.document.getElementById(`t-${section.t}`)?.scrollIntoView({ block: 'start' }), 60);
    });

    // El apartado que suena, siempre a la vista dentro del índice (sólo se
    // desplaza la lista, nunca la página).
    effect(() => {
      const i = this.active();
      const list = this.tocList()?.nativeElement;
      const row = list?.querySelector<HTMLElement>(`[data-i="${i}"]`);
      if (!list || !row) return;
      const top = row.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTo({ top: top - list.clientHeight / 3, behavior: 'smooth' });
      }
    });
    inject(DestroyRef).onDestroy(() => {
      seo.setOverride(null);
      breadcrumb.set(null);
    });
  }

  /** El texto en el idioma de la web. */
  protected l<T>(value: Localized<T>): T {
    return value[this.lang()];
  }

  protected refText(code: string): string {
    return refLabel(parseRef(code), this.lang());
  }

  protected refUrl(code: string): string {
    return bibleUrl(parseRef(code), this.lang());
  }

  protected entryMinutes(e: SermonEntry): number {
    return durationMinutes(e.startS, e.endS);
  }

  protected seek(t: number): void {
    this.player()?.seek(t);
    this.now.set(t);
    // En una columna el vídeo queda arriba: se lleva a la vista para que se vea qué suena.
    const view = this.document.defaultView;
    if (view && !view.matchMedia('(min-width: 1024px)').matches) {
      this.document.getElementById('sermon-player')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /** Rótulo de la plataforma del vídeo citado. */
  protected platform(url: string): string {
    return /youtu\.?be/.test(url) ? 'YouTube' : 'Facebook';
  }

  /** Abre el vídeo citado en el visor, con el reproductor oficial (nada se descarga). */
  protected openMedia(media: SermonMedia): void {
    this.player()?.pause();
    void this.viewer.open([
      {
        src: media.url,
        name: this.l(media.label),
        category: 'embed',
        embed: embedUrl(media.url) ?? undefined,
        aspect: media.format === 'vertical' ? 9 / 16 : 16 / 9,
        thumb: embedThumb(media.url),
      },
    ]);
  }

  protected print(): void {
    this.document.defaultView?.print();
  }
}
