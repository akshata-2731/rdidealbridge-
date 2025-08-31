import React from "react";

const RefundPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white shadow-lg rounded-lg border border-gray-200 my-8">
      <div className="border-b border-gray-300 pb-4 mb-8">
        <h1 className="text-4xl font-serif font-bold text-gray-900 text-center">Refund and Return Policy</h1>
        {/* <p className="text-center text-sm text-gray-600 mt-2">Last Updated: August 29, 2025</p> */}
      </div>

      <div className="text-gray-700 leading-relaxed font-sans text-base">
        <p className="mb-6">
          At <strong className="font-semibold">R&D Ideal Bridge</strong>, we are committed to providing transparent and valuable services to entrepreneurs and investors. Please review our Refund and Return Policy carefully before completing your registration.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">1. Non-Refundable Registration Fees</h2>
        <p className="mb-4">
          All registration fees, including <strong className="font-semibold">₹2,000</strong> for entrepreneurs and <strong className="font-semibold">₹10,000</strong> for investors, are non-refundable under all circumstances.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">2. Digital Nature of Services</h2>
        <p className="mb-4">
          Our services are digital and knowledge-based, including platform access, project evaluations, resources, and exposure to investors. Once access is granted, services cannot be returned or canceled.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">3. Exceptions</h2>
        <p className="mb-4">Refunds may be considered only in the following exceptional cases:</p>
        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>Duplicate payment due to a technical error (with valid proof)</li>
          <li>Payment made but account not created or services not activated within 10 working days</li>
        </ul>
        <p className="mt-4 mb-4">
          Refund requests for these exceptions must be submitted within <strong className="font-semibold">7 days</strong> of payment.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">4. How to Request a Refund</h2>
        <p className="mb-4">
          To request a refund for a valid exception, please contact us with your payment receipt and a detailed explanation of the issue at:
          <br />
          <strong className="font-semibold">Email:</strong>{" "}
          <a href="mailto:contact@rdideabridge.com" className="text-green-600 hover:underline">
            contact@rdideabridge.com
          </a>
          <br />
          <strong className="font-semibold">Phone:</strong> +91-8247361171
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">5. Processing Time</h2>
        <p className="mb-4">
          Approved refunds will be processed within <strong className="font-semibold">7–10 working days</strong> to the original payment method.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">6. Dispute Resolution</h2>
        <p className="mb-4">
          If you have concerns regarding payments or services, please contact us directly. We are committed to resolving issues amicably and promptly.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">7. Contact Us</h2>
        <p className="mb-4">
          For any questions or concerns regarding this Refund and Return Policy, please reach out to:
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
        <p>© {new Date().getFullYear()} R&D Ideal Bridge. All rights reserved.</p>
      </div>
    </div>
  );
};

export default RefundPolicy;