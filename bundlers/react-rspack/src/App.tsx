import reactLogo from './starter-page/logos/react.svg';
import rspackLogo from './starter-page/logos/rspack.svg';
import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

export default function App() {
  return (
    <StarterPage
      title="React + Rspack"
      slug="bundlers/react-rspack"
      bundler="rspack"
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        { name: 'Rspack', href: 'https://rspack.rs', logo: <img src={rspackLogo} alt="" /> },
      ]}
    />
  );
}
