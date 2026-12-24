import { FOOTER_COLUMNS, LINKS } from '../starter-page/content';
import Brand from './brand';
import ExternalLink from './external-link';

const YEAR = new Date().getFullYear();

/** @type {import('@ember/component/template-only').TOC<{ Args: { slug: string } }>} */
const SiteFooter = <template>
  <footer class="zw-footer">
    <div class="zw-footer-top">
      <div>
        <Brand />
        <p>The fastest way from a build to the edge. It works with the bundler
          you use today.</p>
      </div>
      {{#each FOOTER_COLUMNS as |column|}}
        <div>
          <h2>{{column.title}}</h2>
          {{#each column.links as |link|}}
            <ExternalLink @href={{link.href}}>{{link.label}}</ExternalLink>
          {{/each}}
        </div>
      {{/each}}
    </div>
    <div class="zw-footer-end">
      <span>© {{YEAR}} Zephyr Cloud, Inc.</span>
      <code>{{@slug}}</code>
      <ExternalLink @href={{LINKS.status}} class="zw-badge">System status</ExternalLink>
    </div>
  </footer>
</template>;

export default SiteFooter;
