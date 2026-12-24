import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DEPLOY_STAGES } from '../starter-page/content';
import { Icon } from './icon';
import { SectionHeading } from './section-heading';
import { VersionHistory } from './version-history';

@Component({
  selector: 'section[appDeployPipeline]',
  imports: [Icon, SectionHeading, VersionHistory],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-section' },
  template: `
    <app-section-heading
      eyebrow="5-stage deploy pipeline"
      heading="From pnpm build to a promoted edge version"
    >
      Select a stage to inspect it. Then roll back to a previous version and watch the edge switch
      with no rebuild.
    </app-section-heading>

    <div class="zw-card zw-stages-card">
      <div class="zw-card-head">
        <h3>Deploy pipeline</h3>
        <span class="zw-badge">How each build works</span>
      </div>
      <fieldset class="zw-stages">
        <legend>Pipeline stage</legend>
        @for (item of stages; track item.name) {
          <label>
            <input
              type="radio"
              name="zw-stage"
              [value]="$index"
              [checked]="$index === selected()"
              (change)="selected.set($index)"
            />
            <span class="zw-stage-icon"><svg [appIcon]="item.icon" [size]="20"></svg></span>
            <b>{{ $index + 1 }}. {{ item.name }}</b>
            <code>{{ item.note }}</code>
          </label>
        }
      </fieldset>
    </div>

    <div class="zw-explorer">
      <div class="zw-card zw-detail">
        <div class="zw-card-head">
          <i>{{ selected() + 1 }}</i>
          <h3>{{ stage().name }}</h3>
          <code>stage {{ selected() + 1 }} of {{ stages.length }}</code>
        </div>
        <p>{{ stage().text }}</p>
        <dl>
          @for (fact of stage().facts; track fact.term) {
            <div>
              <dt>{{ fact.term }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          }
        </dl>
      </div>
      <app-version-history />
    </div>
  `,
})
export class DeployPipeline {
  protected readonly stages = DEPLOY_STAGES;
  protected readonly selected = signal(2);
  protected readonly stage = computed(() => this.stages[this.selected()]);
}
