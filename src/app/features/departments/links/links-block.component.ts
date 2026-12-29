import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { DepartmentLinks } from '../../../core/departments.config';
import { DepartmentId } from '../../../core/navigation/app-paths';
import { IconComponent } from '../../../shared/icon/icon.component';

/**
 * Materiales de otra casa que le sirven al departamento: título, qué es y
 * enlace a su página. Se enlaza, no se copia: así lo que se abre está siempre
 * al día y sigue siendo de quien lo hace.
 */
@Component({
  selector: 'app-links-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslatePipe, IconComponent],
  template: `
    <section aria-labelledby="dept-links">
      <h2 class="title" id="dept-links">{{ base() + '.title' | translate }}</h2>
      <p class="lead">{{ base() + '.lead' | translate }}</p>
      <ul class="links" role="list">
        @for (link of module().links; track link.key) {
          <li>
            <a class="link" [href]="link.url" target="_blank" rel="noopener noreferrer">
              <span class="link__icon" aria-hidden="true"><app-icon [name]="link.icon" /></span>
              <span class="link__body">
                <span class="link__title">{{ base() + '.' + link.key + '.title' | translate }}</span>
                <span class="link__text">{{ base() + '.' + link.key + '.text' | translate }}</span>
              </span>
              <app-icon class="link__go" name="external" />
              <span class="u-sr-only">({{ 'departments.new_tab' | translate }})</span>
            </a>
          </li>
        }
      </ul>
    </section>
  `,
  styleUrl: './links-block.component.scss',
})
export class LinksBlockComponent {
  readonly department = input.required<DepartmentId>();
  readonly module = input.required<DepartmentLinks>();

  protected readonly base = computed(() => `departments.${this.department()}.links`);
}
