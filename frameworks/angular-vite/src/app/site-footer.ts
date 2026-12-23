import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FOOTER_COLUMNS, LINKS } from '../starter-page/content';
import { Brand } from './brand';

@Component({
  selector: 'footer[appSiteFooter]',
  imports: [Brand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'zw-footer' },
  template: `
    <div class="zw-footer-top">
      <div>
        <a appBrand></a>
        <p>The fastest way from a build to the edge. It works with the bundler you use today.</p>
      </div>
      @for (column of columns; track column.title) {
        <div>
          <h2>{{ column.title }}</h2>
          @for (link of column.links; track link.href) {
            <a [href]="link.href" target="_blank" rel="noreferrer">{{ link.label }}</a>
          }
        </div>
      }
    </div>
    <div class="zw-footer-end">
      <span>© {{ year }} Zephyr Cloud, Inc.</span>
      <code>{{ slug() }}</code>
      <a [href]="statusPage" target="_blank" rel="noreferrer" class="zw-badge">System status</a>
    </div>
  `,
})
export class SiteFooter {
  readonly slug = input.required<string>();

  protected readonly columns = FOOTER_COLUMNS;
  protected readonly statusPage = LINKS.status;
  protected readonly year = new Date().getFullYear();
}
