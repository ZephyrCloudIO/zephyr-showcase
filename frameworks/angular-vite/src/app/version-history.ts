import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SAMPLE_VERSIONS } from '../starter-page/content';
import { Icon } from './icon';

@Component({
  selector: 'app-version-history',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-card zw-versions' },
  template: `
    <div class="zw-card-head">
      <svg appIcon="history" [size]="18"></svg>
      <h3>Version History</h3>
      <span class="zw-badge">Sample data</span>
    </div>
    <fieldset>
      <legend>Live version in this sample</legend>
      @for (item of versions; track item.version) {
        <label class="zw-version">
          <input
            type="radio"
            name="zw-version"
            [value]="item.version"
            [checked]="item === live()"
            (change)="live.set(item)"
          />
          <span>
            <b>{{ item.version }}</b>
            <code>{{ item.source }}</code>
          </span>
          @if (item === live()) {
            <span class="zw-live"><svg appIcon="check"></svg>Live</span>
          } @else {
            <span class="zw-roll">
              <svg appIcon="undo" [size]="14"></svg>
              {{ $first ? 'Restore' : 'Roll back' }}
            </span>
          }
        </label>
      }
    </fieldset>
    <p class="zw-note">
      <b>No rebuild</b>
      One click points the edge at an existing immutable version. Zephyr does not redeploy the
      files.
    </p>
  `,
})
export class VersionHistory {
  protected readonly versions = SAMPLE_VERSIONS;
  protected readonly live = signal(SAMPLE_VERSIONS[0]);
}
