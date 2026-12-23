import reactLogo from './starter-page/logos/react.svg';
import rolldownLogo from './starter-page/logos/rolldown.svg';
import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

export default function App() {
  return (
    <StarterPage
      title="React + Rolldown"
      slug="bundlers/rolldown-react"
      bundler="rolldown"
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        { name: 'Rolldown', href: 'https://rolldown.rs', logo: <img src={rolldownLogo} alt="" /> },
      ]}
    />
  );
}
