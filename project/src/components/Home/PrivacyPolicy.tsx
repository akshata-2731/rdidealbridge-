import React from "react";

const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white shadow-lg rounded-lg border border-gray-200 my-8">
      <div className="border-b border-gray-300 pb-4 mb-8">
        <h1 className="text-4xl font-serif font-bold text-gray-900 text-center">Privacy Policy</h1>
        {/* <p className="text-center text-sm text-gray-600 mt-2">Last Updated: August 29, 2025</p> */}
      </div>

      <div className="text-gray-700 leading-relaxed font-sans text-base">
        <p className="mb-6">
          At <strong className="font-semibold">R&D Idea Bridge</strong>, we are dedicated to safeguarding your privacy and ensuring that your personal information is handled with the utmost care and security. This Privacy Policy outlines our practices regarding the collection, use, and protection of your data.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">1. Information We Collect</h2>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>Personal identification details (e.g., name, email address, phone number)</li>
          <li>Business-related information (e.g., startup details, project documents, investment preferences)</li>
          <li>Payment information for registration and platform access</li>
        </ul>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">2. How We Use Your Information</h2>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>Create and manage your user account</li>
          <li>Publish project details in our Innovation Showcase</li>
          <li>Facilitate connections between entrepreneurs and verified investors</li>
          <li>Provide evaluation, support, and platform updates</li>
          <li>Process registration payments securely</li>
        </ul>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">3. Data Sharing and Disclosure</h2>
        <p className="mb-4">
          We do not sell, trade, or rent your personal identification information. We may share:
        </p>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>Project data with registered investors for discovery and funding purposes</li>
          <li>Personal information with trusted service providers (e.g., payment gateways) to operate our platform</li>
        </ul>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">4. Data Security</h2>
        <p className="mb-4">
          We employ robust security measures, including encryption, secure servers, and strict access controls, to protect your data from unauthorized access or disclosure.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">5. Cookies and Tracking</h2>
        <p className="mb-4">
          Our website uses cookies to enhance user experience, analyze usage patterns, and improve platform performance. You can manage cookie preferences via your browser settings.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">6. Your Rights</h2>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>Access or update your personal information</li>
          <li>Request deletion of your data (subject to verification)</li>
          <li>Withdraw consent for specific data uses</li>
        </ul>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">7. Third-Party Links</h2>
        <p className="mb-4">
          Our platform may include links to third-party websites. We are not responsible for the privacy practices or content of these external sites.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">8. Changes to This Policy</h2>
        <p className="mb-4">
          We may update this Privacy Policy from time to time. Changes will be posted on this page, and significant updates will be communicated via email.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">9. Contact Us</h2>
        <p className="mb-4">
          For any questions or concerns regarding this Privacy Policy, please contact us at:
          <br />
          <strong className="font-semibold">Email:</strong>{" "}
          <a href="mailto:contact@rdideabridge.com" className="text-green-600 hover:underline">
            contact@rdideabridge.com
          </a>
          <br />
          <strong className="font-semibold">Phone:</strong> +91-8247361171
          <br />
          <strong className="font-semibold">Address:</strong> Hyderabad, India
        </p>
      </div>

      <div className="mt-12 text-center text-sm text-gray-500 border-t border-gray-300 pt-4">
        <p>© {new Date().getFullYear()} R&D Idea Bridge. All rights reserved.</p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;