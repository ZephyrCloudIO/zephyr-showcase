import { CAPABILITIES, NEXT_STEPS } from '../starter-page/content';
import ExternalLink from './external-link';
import Icon from './icon';
import SectionHeading from './section-heading';

<template>
  <section class="zw-section">
    <SectionHeading
      @eyebrow="Platform discovery"
      @title="One plugin today. The whole platform when you need it."
    >
      This starter uses one capability. These are the next four.
    </SectionHeading>
    <div class="zw-grid">
      {{#each CAPABILITIES as |item|}}
        <article class="zw-card">
          <span class="zw-tile"><Icon @name={{item.icon}} @size={{20}} /></span>
          <h3>{{item.title}}</h3>
          <p>{{item.text}}</p>
          <div class="zw-foot">
            {{#if item.note}}<code>{{item.note}}</code>{{/if}}
            {{#each item.tags as |tag|}}<span>{{tag}}</span>{{/each}}
          </div>
        </article>
      {{/each}}
    </div>
    <div class="zw-next">
      <div>
        <p class="zw-eyebrow">Next step</p>
        <h2>Ready to compose more than one app?</h2>
        <p>
          Move from a standalone starter to a federated storefront. Zephyr
          deploys every remote.
        </p>
      </div>
      {{#each NEXT_STEPS as |item|}}
        <ExternalLink @href={{item.href}}>
          <span class="zw-tile"><Icon @name={{item.icon}} @size={{18}} /></span>
          <Icon @name="arrow" />
          <b>{{item.title}}</b>
          <code>{{item.path}}</code>
          <small>{{item.detail}}</small>
        </ExternalLink>
      {{/each}}
    </div>
  </section>
</template>
