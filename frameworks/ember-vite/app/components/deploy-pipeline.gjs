import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { DEPLOY_STAGES } from '../starter-page/content';
import Icon from './icon';
import SectionHeading from './section-heading';
import VersionHistory from './version-history';

const isEqual = (a, b) => a === b;
const increment = (index) => index + 1;

export default class DeployPipeline extends Component {
  @tracked selected = 2;

  get stage() {
    return DEPLOY_STAGES[this.selected];
  }

  select = (index) => (this.selected = index);

  <template>
    <section class="zw-section">
      <SectionHeading
        @eyebrow="5-stage deploy pipeline"
        @title="From pnpm build to a promoted edge version"
      >
        Select a stage to inspect it. Then roll back to a previous version and
        watch the edge switch with no rebuild.
      </SectionHeading>
      <div class="zw-card zw-stages-card">
        <div class="zw-card-head">
          <h3>Deploy pipeline</h3>
          <span class="zw-badge">How each build works</span>
        </div>
        <fieldset class="zw-stages">
          <legend>Pipeline stage</legend>
          {{#each DEPLOY_STAGES as |item index|}}
            <label>
              <input
                type="radio"
                name="zw-stage"
                value={{index}}
                checked={{isEqual index this.selected}}
                {{on "change" (fn this.select index)}}
              />
              <span class="zw-stage-icon"><Icon
                  @name={{item.icon}}
                  @size={{20}}
                /></span>
              <b>{{increment index}}. {{item.name}}</b>
              <code>{{item.note}}</code>
            </label>
          {{/each}}
        </fieldset>
      </div>
      <div class="zw-explorer">
        <div class="zw-card zw-detail">
          <div class="zw-card-head">
            <i>{{increment this.selected}}</i>
            <h3>{{this.stage.name}}</h3>
            <code>stage
              {{increment this.selected}}
              of
              {{DEPLOY_STAGES.length}}</code>
          </div>
          <p>{{this.stage.text}}</p>
          <dl>
            {{#each this.stage.facts as |fact|}}
              <div>
                <dt>{{fact.term}}</dt>
                <dd>{{fact.value}}</dd>
              </div>
            {{/each}}
          </dl>
        </div>
        <VersionHistory />
      </div>
    </section>
  </template>
}
