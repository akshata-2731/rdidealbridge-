import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white shadow-lg rounded-lg border border-gray-200 my-8">
      <div className="border-b border-gray-300 pb-4 mb-8">
        <h1 className="text-4xl font-serif font-bold text-gray-900 text-center">Terms and Conditions</h1>
        {/* <p className="text-center text-sm text-gray-600 mt-2">Last Updated: August 29, 2025</p> */}
      </div>

      <div className="text-gray-700 leading-relaxed font-sans text-base">
        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">1. Eligibility</h2>
        <p className="mb-4">
          There are no age restrictions for participation. Any skilled or creative individual may apply. R&D Ideal Bridge encourages advanced creativity and innovation across all industries.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">2. Registration Fees</h2>
        <p className="mb-4">
          Entrepreneurs are required to pay a non-refundable registration fee of <strong className="font-semibold">₹2,000</strong>, valid for one year.
          <br />
          Investors are required to pay a one-time registration fee of <strong className="font-semibold">₹10,000</strong>, valid until their first investment or project purchase.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">3. Content Ownership</h2>
        <p className="mb-4">
          Entrepreneurs retain full ownership of their uploaded content. R&D Idea Bridge does not claim any intellectual property rights but reserves the right to display project details for investor review.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">4. Confidentiality</h2>
        <p className="mb-4">
          All information shared on the platform is treated with strict confidentiality. However, R&D Idea Bridge is not responsible for any misuse of information by third parties, such as registered investors, once shared.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">5. Platform Usage</h2>
        <p className="mb-4">
          Users must not engage in illegal activities, spam, or unauthorized solicitation on the platform. Accounts found in violation may be suspended or terminated without refund.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">6. Evaluation & Support</h2>
        <p className="mb-4">
          R&D Idea Bridge provides evaluation, MVP support, and guidance based on internal expertise. However, success is not guaranteed, and users are responsible for conducting their own due diligence.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">7. Investment Transactions</h2>
        <p className="mb-4">
          R&D Idea Bridge acts solely as a facilitator and is not liable for any financial transactions or agreements made between investors and entrepreneurs.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">8. Amendments</h2>
        <p className="mb-4">
          R&D Idea Bridge reserves the right to update these Terms and Conditions at any time. Users will be notified of changes via email or platform notifications.
        </p>

        <h2 className="text-2xl font-serif font-semibold text-gray-900 mt-8 mb-4 border-l-4 border-green-500 pl-4">9. Contact Us</h2>
        <p className="mb-4">
          For any questions or concerns regarding these Terms and Conditions, please contact us at:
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

export default TermsAndConditions;