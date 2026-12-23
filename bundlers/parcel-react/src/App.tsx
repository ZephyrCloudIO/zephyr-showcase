import { StarterPage } from './starter-page/StarterPage';
import './starter-page/starter-page.css';

const reactLogo = new URL('./starter-page/logos/react.svg', import.meta.url).href;
const parcelLogo = new URL('./starter-page/logos/parcel.png', import.meta.url).href;

export default function App() {
  return (
    <StarterPage
      title="React + Parcel"
      slug="bundlers/parcel-react"
      bundler="parcel"
      stack={[
        { name: 'React 19', href: 'https://react.dev', logo: <img src={reactLogo} alt="" /> },
        { name: 'Parcel', href: 'https://parceljs.org', logo: <img src={parcelLogo} alt="" /> },
      ]}
    />
  );
}
