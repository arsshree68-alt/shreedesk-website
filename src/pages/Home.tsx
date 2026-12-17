import { site } from '../config/site';
import { useSeo } from '../hooks/useSeo';
import { Ecosystem, Features, Hero, Newsletter, Updates, Why } from '../sections/HomeSections';

export default function Home() {
  useSeo(site.name, site.description);
  return (
    <>
      <Hero />
      <Ecosystem />
      <Features />
      <Why />
      <Updates />
      <Newsletter />
    </>
  );
}
