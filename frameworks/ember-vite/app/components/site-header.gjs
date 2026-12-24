import { LINKS } from '../starter-page/content';
import Brand from './brand';
import ExternalLink from './external-link';
import Icon from './icon';

<template>
  <header class="zw-nav">
    <Brand />
    <span class="zw-edge">Always on edge</span>
    <nav aria-label="Zephyr Cloud">
      <ExternalLink @href={{LINKS.docs}}>Docs</ExternalLink>
      <ExternalLink @href={{LINKS.dashboard}}>Dashboard</ExternalLink>
      <ExternalLink @href={{LINKS.examples}}>Examples</ExternalLink>
    </nav>
    <ExternalLink @href={{LINKS.dashboard}} class="zw-button zw-primary">
      <Icon @name="rocket" />
      Deploy Free
    </ExternalLink>
  </header>
</template>
