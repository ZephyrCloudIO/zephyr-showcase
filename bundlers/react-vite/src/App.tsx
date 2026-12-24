import reactLogo from './starter-page/logos/react.svg';
import viteLogo from './starter-page/logos/vite.svg';
import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

export default function App() {
  return (
    <StarterPage
      title="React + Vite"
      slug="bundlers/react-vite"
      bundler="vite"
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        { name: 'Vite', href: 'https://vite.dev', logo: <img src={viteLogo} alt="" /> },
      ]}
    />
  );
}
