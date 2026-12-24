import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CAPABILITIES, NEXT_STEPS } from '../starter-page/content';
import { Icon } from './icon';
import { SectionHeading } from './section-heading';

@Component({
  selector: 'section[appPlatform]',
  imports: [Icon, SectionHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-section' },
  template: `
    <app-section-heading
      eyebrow="Platform discovery"
      heading="One plugin today. The whole platform when you need it."
    >
      This starter uses one capability. These are the next four.
    </app-section-heading>

    <div class="zw-grid">
      @for (item of capabilities; track item.title) {
        <article class="zw-card">
          <span class="zw-tile"><svg [appIcon]="item.icon" [size]="20"></svg></span>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
          <div class="zw-foot">
            @if (item.note) {
              <code>{{ item.note }}</code>
            }
            @for (tag of item.tags; track tag) {
              <span>{{ tag }}</span>
            }
          </div>
        </article>
      }
    </div>

    <div class="zw-next">
      <div>
        <p class="zw-eyebrow">Next step</p>
        <h2>Ready to compose more than one app?</h2>
        <p>Move from a standalone starter to a federated storefront. Zephyr deploys every remote.</p>
      </div>
      @for (item of nextSteps; track item.href) {
        <a [href]="item.href" target="_blank" rel="noreferrer">
          <span class="zw-tile"><svg [appIcon]="item.icon" [size]="18"></svg></span>
          <svg appIcon="arrow"></svg>
          <b>{{ item.title }}</b>
          <code>{{ item.path }}</code>
          <small>{{ item.detail }}</small>
        </a>
      }
    </div>
  `,
})
export class Platform {
  protected readonly capabilities = CAPABILITIES;
  protected readonly nextSteps = NEXT_STEPS;
}
