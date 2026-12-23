import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-head' },
  template: `
    <p class="zw-eyebrow">{{ eyebrow() }}</p>
    <h2>{{ heading() }}</h2>
    <p><ng-content /></p>
  `,
})
export class SectionHeading {
  readonly eyebrow = input.required<string>();
  readonly heading = input.required<string>();
}
