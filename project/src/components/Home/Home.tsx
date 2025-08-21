import React from 'react';
import Hero from './Hero';
import Features from './Features';
import Pricing from './Pricing';

const Home: React.FC = () => {
  return (
    <div>
      <Hero />
      <Features />
      <Pricing />
    </div>
  );
};

export default Home;