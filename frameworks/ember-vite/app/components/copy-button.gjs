import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import { on } from '@ember/modifier';
import Icon from './icon';

/**
 * Copies `@value` to the clipboard and shows the result for two seconds.
 *
 * @extends {Component<{ Args: { value: string, label?: string } }>}
 */
export default class CopyButton extends Component {
  @tracked result;

  timer;

  /** The result belongs to one value, so a new `@value` shows the label again. */
  get text() {
    return this.result?.value === this.args.value
      ? this.result.message
      : (this.args.label ?? 'Copy');
  }

  copy = async () => {
    const { value } = this.args;
    let message = 'Copied';
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      message = 'Copy failed';
    }
    if (this.isDestroying) return;
    this.result = { value, message };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => (this.result = undefined), 2000);
  };

  willDestroy() {
    super.willDestroy();
    clearTimeout(this.timer);
  }

  <template>
    <button type="button" class="zw-button" {{on "click" this.copy}}>
      <Icon @name="copy" />
      <span aria-live="polite">{{this.text}}</span>
    </button>
  </template>
}
