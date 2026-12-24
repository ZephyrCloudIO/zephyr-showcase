import { LINKS } from '../starter-page/content';
import zephyrLogo from '../starter-page/logos/zephyr.svg';
import ExternalLink from './external-link';

<template>
  <ExternalLink @href={{LINKS.site}} class="zw-brand">
    <img class="zw-mark" src={{zephyrLogo}} alt="" />
    Zephyr Cloud
  </ExternalLink>
</template>
