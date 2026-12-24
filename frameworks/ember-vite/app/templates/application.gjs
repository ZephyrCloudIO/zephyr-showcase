import { pageTitle } from 'ember-page-title';
import ConfigInspector from '../components/config-inspector';
import DeployPipeline from '../components/deploy-pipeline';
import Hero from '../components/hero';
import Platform from '../components/platform';
import SiteFooter from '../components/site-footer';
import SiteHeader from '../components/site-header';
import '../starter-page/starter-page.css';

const SLUG = 'frameworks/ember-vite';

<template>
  {{pageTitle "Ember + Vite | Zephyr Cloud"}}

  <div class="zw">
    <SiteHeader />
    <Hero @slug={{SLUG}} />
    <ConfigInspector />
    <DeployPipeline />
    <Platform />
    <SiteFooter @slug={{SLUG}} />
  </div>

  {{outlet}}
</template>
