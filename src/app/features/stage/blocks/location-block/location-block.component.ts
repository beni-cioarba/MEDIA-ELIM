import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CHURCH_CONFIG } from '../../../../core/church.config';
import { APP_PATHS, blockPath } from '../../../../core/navigation/app-paths';
import { ScheduleService } from '../../../../core/services/schedule.service';
import { CopyButtonComponent } from '../../../../shared/copy-button/copy-button.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { MapEmbedComponent } from '../../../../shared/map-embed/map-embed.component';

/**
 * Bloque «Cómo llegar»: dirección, horas del domingo, abrir la ruta y el mapa
 * (a petición: `app-map-embed`). Sólo en la web pública (no aporta nada
 * proyectado).
 */
@Component({
  selector: 'app-location-block',
  imports: [RouterLink, TranslatePipe, CopyButtonComponent, IconComponent, MapEmbedComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './location-block.component.html',
  styleUrl: './location-block.component.scss',
})
export class LocationBlockComponent {
  protected readonly schedule = inject(ScheduleService);
  protected readonly location = inject(CHURCH_CONFIG).location;
  protected readonly programPath = blockPath('weekly');
  protected readonly guestsPath = ['/', APP_PATHS.guests];
}
