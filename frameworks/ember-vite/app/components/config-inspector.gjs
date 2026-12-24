import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { bundlerConfigs, CONFIG_VIEWS } from '../starter-page/content';
import ConfigPane from './config-pane';
import CopyButton from './copy-button';
import SectionHeading from './section-heading';

const CONFIGS = bundlerConfigs({
  import: "import { ember } from '@embroider/vite'",
  call: 'ember()',
});

const isEqual = (a, b) => a === b;
const increment = (index) => index + 1;

export default class ConfigInspector extends Component {
  @tracked config = CONFIGS[0];
  @tracked view = 'split';

  get configWithZephyr() {
    return this.config.lines
      .filter((line) => !line.startsWith('-'))
      .map((line) => line.slice(1))
      .join('\n');
  }

  get showsBefore() {
    return this.view !== 'after';
  }

  get showsAfter() {
    return this.view !== 'before';
  }

  selectConfig = (config) => (this.config = config);
  selectView = (view) => (this.view = view);

  <template>
    <section class="zw-section">
      <SectionHeading @eyebrow="Integration inspector" @title="3 Lines to Edge">
        Pick your bundler and compare the config before and after Zephyr. For
        most bundlers, the change is one install, one import and one function
        call.
      </SectionHeading>
      <div class="zw-card zw-inspector">
        <div class="zw-toolbar">
          <fieldset class="zw-tabs">
            <legend>Bundler</legend>
            {{#each CONFIGS as |item|}}
              <label>
                <input
                  type="radio"
                  name="zw-bundler"
                  value={{item.id}}
                  checked={{isEqual item this.config}}
                  {{on "change" (fn this.selectConfig item)}}
                />
                {{item.label}}
              </label>
            {{/each}}
          </fieldset>
          <fieldset class="zw-views">
            <legend>Config view</legend>
            {{#each CONFIG_VIEWS as |item|}}
              <label>
                <input
                  type="radio"
                  name="zw-view"
                  value={{item.id}}
                  checked={{isEqual item.id this.view}}
                  {{on "change" (fn this.selectView item.id)}}
                />
                {{item.label}}
              </label>
            {{/each}}
          </fieldset>
          <CopyButton @value={{this.configWithZephyr}} @label="Copy Config" />
        </div>
        <div class="zw-diff" data-view={{this.view}}>
          {{#if this.showsBefore}}
            <ConfigPane @config={{this.config}} @side="before" />
          {{/if}}
          {{#if this.showsAfter}}
            <ConfigPane @config={{this.config}} @side="after" />
          {{/if}}
        </div>
        <ol class="zw-steps">
          {{#each this.config.steps as |step index|}}
            <li><i>{{increment index}}</i><b>{{step.title}}</b><code
              >{{step.detail}}</code></li>
          {{/each}}
        </ol>
      </div>
    </section>
  </template>
}
