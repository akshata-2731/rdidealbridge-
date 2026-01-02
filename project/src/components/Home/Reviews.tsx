import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import your 6 Canva review cards (1080x1350)
import review1 from '../../assets/reviews/bhavani.jpg';
import review2 from '../../assets/reviews/swathi.jpg';
import review3 from '../../assets/reviews/divya.jpg';
import review4 from '../../assets/reviews/mohan.jpg';
import review5 from '../../assets/reviews/veeru.jpg';
import review6 from '../../assets/reviews/umesh.jpg';

const reviewCards = [
  { id: 1, image: review1 },
  { id: 2, image: review2 },
  { id: 3, image: review3 },
  { id: 4, image: review4 },
  { id: 5, image: review5 },
  { id: 6, image: review6 },
];

const Reviews: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Define how many cards to show & slide per breakpoint
  const slidesToShow = {
    mobile: 1,
    tablet: 2,
    desktop: 3,
  };

  const getSlidesToShow = () => {
    if (typeof window === 'undefined') return slidesToShow.mobile;
    if (window.innerWidth >= 1024) return slidesToShow.desktop;
    if (window.innerWidth >= 768) return slidesToShow.tablet;
    return slidesToShow.mobile;
  };

  const [slidesVisible, setSlidesVisible] = useState(getSlidesToShow());

  // Update on resize
  useEffect(() => {
    const handleResize = () => {
      setSlidesVisible(getSlidesToShow());
      setCurrentIndex(0); // Reset to first slide on resize
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-play
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + slidesVisible) % reviewCards.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slidesVisible]);

  const goToPrev = () => {
    setCurrentIndex((prev) => {
      const newIndex = prev - slidesVisible;
      return newIndex < 0 ? reviewCards.length + newIndex : newIndex;
    });
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + slidesVisible) % reviewCards.length);
  };

  // Duplicate cards for infinite loop
  const extendedCards = [...reviewCards, ...reviewCards, ...reviewCards];

  return (
    <section className="relative py-20 lg:py-24 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-yellow-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12 lg:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4">
            What Our <span className="text-blue-600">Users Say</span>
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto">
            Real entrepreneurs, real results — powered by R&D Ideal Bridge.
          </p>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / slidesVisible)}%)`,
              }}
            >
              {extendedCards.map((review, index) => (
                <div
                  key={`${review.id}-${index}`}
                  className="flex-shrink-0 px-2 sm:px-3"
                  style={{ width: `${100 / slidesVisible}%` }}
                >
                  <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-3 sm:p-4 h-full flex items-center justify-center">
                    <img
                      src={review.image}
                      alt={`Review ${review.id}`}
                      className="w-full h-auto object-contain rounded-xl"
                      style={{
                        aspectRatio: '1080 / 1350',
                        maxHeight: '480px',
                      }}
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation Arrows (Hidden on mobile) */}
          <button
            onClick={goToPrev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 sm:-translate-x-4 bg-white p-2 sm:p-3 rounded-full shadow-xl hover:shadow-2xl transition-all hover:scale-110 z-10 hidden md:block"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" />
          </button>

          <button
            onClick={goToNext}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 sm:translate-x-4 bg-white p-2 sm:p-3 rounded-full shadow-xl hover:shadow-2xl transition-all hover:scale-110 z-10 hidden md:block"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-800" />
          </button>

          {/* Dots Indicator */}
          <div className="flex justify-center mt-6 sm:mt-8 space-x-2">
            {Array.from({ length: Math.ceil(reviewCards.length / slidesVisible) }).map((_, i) => {
              const dotIndex = i * slidesVisible;
              return (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(dotIndex)}
                  className={`transition-all duration-300 rounded-full ${
                    currentIndex % reviewCards.length === dotIndex
                      ? 'bg-blue-600 w-10 h-3'
                      : 'bg-gray-300 hover:bg-gray-400 w-3 h-3'
                  }`}
                  aria-label={`Go to group ${i + 1}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;