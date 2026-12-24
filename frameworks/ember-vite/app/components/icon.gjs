import { ICONS } from '../starter-page/content';

const pathOf = (name) => ICONS[name];
const sizeOf = (size) => size ?? 16;

/** @type {import('@ember/component/template-only').TOC<{ Args: { name: string, size?: number } }>} */
const Icon = <template>
  <svg
    width={{sizeOf @size}}
    height={{sizeOf @size}}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={{pathOf @name}} />
  </svg>
</template>;

export default Icon;
