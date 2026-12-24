import { LINKS } from '../starter-page/content';
import zephyrLogo from '../starter-page/logos/zephyr.svg';
import { ExternalLink } from './ExternalLink';

export function Brand() {
  return (
    <ExternalLink href={LINKS.site} class="zw-brand">
      <img class="zw-mark" src={zephyrLogo} alt="" />
      Zephyr Cloud
    </ExternalLink>
  );
}
