import Component from '@glimmer/component';
import Icon from './icon';

/**
 * Shows one side of a config diff.
 *
 * @extends {Component<{ Args: { config: { file: string, lines: string[] }, side: string } }>}
 */
export default class ConfigPane extends Component {
  get isBefore() {
    return this.args.side === 'before';
  }

  get label() {
    return `${this.args.config.file}, ${this.isBefore ? 'before' : 'with Zephyr'}`;
  }

  get added() {
    return this.args.config.lines.filter((line) => line.startsWith('+')).length;
  }

  get lines() {
    const hidden = this.isBefore ? '+' : '-';
    return this.args.config.lines
      .filter((line) => !line.startsWith(hidden))
      .map((line, index) => {
        const changed = !line.startsWith(' ');
        return {
          number: index + 1,
          class: changed ? `zw-line zw-${this.args.side}` : 'zw-line',
          mark: changed ? (this.isBefore ? '−' : '+') : '',
          code: line.slice(1) || ' ',
        };
      });
  }

  <template>
    <div class="zw-pane zw-pane-{{@side}}">
      <div class="zw-pane-head">
        <Icon @name="file" @size={{14}} />
        <code>{{@config.file}}</code>
        {{#if this.isBefore}}
          <span class="zw-badge">Before</span>
        {{else}}
          <span class="zw-badge zw-green">With Zephyr · +{{this.added}}
            lines</span>
        {{/if}}
      </div>
      {{! The code can scroll sideways, so the keyboard must reach it. }}
      <div class="zw-code" tabindex="0" role="region" aria-label={{this.label}}>
        {{#each this.lines as |line|}}
          <span class={{line.class}}>
            <i>{{line.number}}</i>
            <b>{{line.mark}}</b>
            <code>{{line.code}}</code>
          </span>
        {{/each}}
      </div>
    </div>
  </template>
}
