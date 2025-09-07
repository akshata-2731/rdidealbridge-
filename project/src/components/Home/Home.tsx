import React from 'react';
import Hero from './Hero';
import Features from './Features';
import Pricing from './Pricing';
import Certificates from './Certificates';
import Footer from './Footer';
const Home: React.FC = () => {
  return (
    <div>
      <Hero />
      <Features />
      <Pricing />
      <Certificates />
      <Footer />
    </div>
  );
};

export default Home;