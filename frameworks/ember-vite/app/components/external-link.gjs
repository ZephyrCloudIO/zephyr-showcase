/** @type {import('@ember/component/template-only').TOC<{ Element: HTMLAnchorElement, Args: { href: string }, Blocks: { default: [] } }>} */
const ExternalLink = <template>
  <a
    href={{@href}}
    target="_blank"
    rel="noopener noreferrer"
    ...attributes
  >{{yield}}</a>
</template>;

export default ExternalLink;
