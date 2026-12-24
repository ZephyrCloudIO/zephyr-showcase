import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { fn } from '@ember/helper';
import { on } from '@ember/modifier';
import { SAMPLE_VERSIONS } from '../starter-page/content';
import Icon from './icon';

const isEqual = (a, b) => a === b;

export default class VersionHistory extends Component {
  @tracked live = SAMPLE_VERSIONS[0].version;

  rollBack = (version) => (this.live = version);

  <template>
    <div class="zw-card zw-versions">
      <div class="zw-card-head">
        <Icon @name="history" @size={{18}} />
        <h3>Version History</h3>
        <span class="zw-badge">Sample data</span>
      </div>
      <fieldset>
        <legend>Live version in this sample</legend>
        {{#each SAMPLE_VERSIONS as |item index|}}
          <label class="zw-version">
            <input
              type="radio"
              name="zw-version"
              value={{item.version}}
              checked={{isEqual item.version this.live}}
              {{on "change" (fn this.rollBack item.version)}}
            />
            <span>
              <b>{{item.version}}</b>
              <code>{{item.source}}</code>
            </span>
            {{#if (isEqual item.version this.live)}}
              <span class="zw-live"><Icon @name="check" />Live</span>
            {{else}}
              <span class="zw-roll">
                <Icon @name="undo" @size={{14}} />
                {{if index "Roll back" "Restore"}}
              </span>
            {{/if}}
          </label>
        {{/each}}
      </fieldset>
      <p class="zw-note">
        <b>No rebuild</b>
        One click points the edge at an existing immutable version. Zephyr does
        not redeploy the files.
      </p>
    </div>
  </template>
}
