import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { ConfigInspector } from './config-inspector';
import { DeployPipeline } from './deploy-pipeline';
import { Hero } from './hero';
import { Platform } from './platform';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

@Component({
  selector: 'app-root',
  imports: [ConfigInspector, DeployPipeline, Hero, Platform, SiteFooter, SiteHeader],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The page styles must reach the child components.
  encapsulation: ViewEncapsulation.None,
  styleUrl: '../starter-page/starter-page.css',
  template: `
    <div class="zw">
      <header appSiteHeader></header>
      <section appHero [slug]="slug"></section>
      <section appConfigInspector></section>
      <section appDeployPipeline></section>
      <section appPlatform></section>
      <footer appSiteFooter [slug]="slug"></footer>
    </div>
  `,
})
export class App {
  protected readonly slug = 'frameworks/angular-vite';
}
