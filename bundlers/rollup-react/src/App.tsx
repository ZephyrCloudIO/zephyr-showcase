// @svgr/rollup turns each SVG file into a React component.
import ReactLogo from './starter-page/logos/react.svg';
import RollupLogo from './starter-page/logos/rollup.svg';
import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

export default function App() {
  return (
    <StarterPage
      title="React + Rollup"
      slug="bundlers/rollup-react"
      bundler="rollup"
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <ReactLogo /> },
        { name: 'Rollup', href: 'https://rollupjs.org', logo: <RollupLogo /> },
      ]}
    />
  );
}
