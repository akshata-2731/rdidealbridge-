import React from 'react';
import Hero from './Hero';
import Features from './Features';
import Pricing from './Pricing';
import Footer from './Footer';
const Home: React.FC = () => {
  return (
    <div>
      <Hero />
      <Features />
      <Pricing />
      <Footer />
    </div>
  );
};

export default Home;