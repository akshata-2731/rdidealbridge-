import React from 'react';

// Import certificate images from assets/certs folder
import iafCert from '../../assets/certs/iaf.jpg';
import mmsCert from '../../assets/certs/mms.jpg';
import egacCert from '../../assets/certs/egac.jpg';

const certificates = [
  {
    id: 1,
    image: iafCert,
    title: 'IAF Accreditation',
    description: 'Recognized by the Indian Accreditation Forum for excellence in innovation and quality standards.',
  },
  {
    id: 2,
    image: mmsCert,
    title: 'MMS Certification',
    description: 'Awarded for outstanding contributions to industry standards and startup ecosystem development.',
  },
  {
    id: 3,
    image: egacCert,
    title: 'EGAC Certification',
    description: 'Certified by the Egyptian Accreditation Council for secure and reliable platform operations.',
  },
];

const Certificates: React.FC = () => {
  return (
    <section className="relative py-24 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-yellow-100 rounded-full mix-blend-multiply blur-3xl opacity-30"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            Our <span className="text-blue-600">Achievements</span>
          </h2>
          <p className="text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We are proud to be recognized for our contributions to innovation, security, and industry leadership.
          </p>
        </div>

        {/* Certificates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="group bg-white/90 backdrop-blur rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border border-gray-100"
            >
              <div className="p-6">
                {/* Certificate Image */}
                <div className="mb-4 overflow-hidden rounded-2xl">
                  <img
                    src={cert.image}
                    alt={cert.title}
                    className="w-full h-48 object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                {/* Certificate Details */}
                <h3 className="text-xl font-bold text-gray-900 mb-2">{cert.title}</h3>
                <p className="text-gray-600 leading-relaxed">{cert.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Certificates;