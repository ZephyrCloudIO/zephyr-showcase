import { renderZephyrWelcome, type ZephyrWelcomeOptions } from './zephyr-welcome';

export function ZephyrWelcome(props: ZephyrWelcomeOptions) {
  return <div dangerouslySetInnerHTML={{ __html: renderZephyrWelcome(props) }} />;
}
