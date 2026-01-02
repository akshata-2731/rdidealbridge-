import React from 'react';
import Hero from './Hero';
import Features from './Features';
import Pricing from './Pricing';
import Reviews from './Reviews'; // New import for the Reviews component
import Certificates from './Certificates';
import Footer from './Footer';
import WhatsAppButton from './Whatsapp';

const Home: React.FC = () => {
  return (
    <div>
      <Hero />
      <Features />
      <Pricing />
      <Reviews /> {/* Added between Pricing and Certificates */}
      <Certificates />
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Home;