import React from "react";
import { Mail, Phone, MapPin, Twitter, Instagram, Linkedin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-gray-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About Us */}
          <div className="md:col-span-2">
            <h2 className="text-white text-2xl font-bold mb-4">R&D Ideal Bridge</h2>
            <p className="text-sm leading-relaxed max-w-md">
              Empowering India’s Future Founders. We connect untapped talent with visionary investors, creating a trusted digital bridge for dreamers and innovators to build the next big thing.
            </p>
            <div className="mt-6 flex space-x-4">
              <a
                href="https://x.com/r_bridge83553?t=6oVP-QzjPSGm_pyt1X-aOQ&s=08"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/rdidealbridge?igsh=emEwdTlwM3Jrbmp1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/company/r-d-ideal-bridge/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Contact Us */}
          <div>
            <h2 className="text-white text-xl font-semibold mb-4">Contact Us</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-green-400" />
                <a
                  href="mailto:contact@rdidealbridge.com"
                  className="hover:text-white transition"
                >
                  info@rdidealbridge.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-green-400" />
                <span>+91-7331147054</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-green-400" />
                <span>Vishakhapatnam, India</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-white text-xl font-semibold mb-4">Quick Links</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/investors" className="hover:text-white transition">
                  For Investors
                </Link>
              </li>
              <li>
                <Link to="/startups" className="hover:text-white transition">
                  For Startups
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-xs text-gray-400">
          <div className="flex flex-wrap justify-center gap-4 mb-4">
            <Link to="/terms-and-conditions" className="hover:text-white transition underline">
              Terms & Conditions
            </Link>
            <span>|</span>
            <Link to="/privacy-policy" className="hover:text-white transition underline">
              Privacy Policy
            </Link>
            <span>|</span>
            <Link to="/refund-policy" className="hover:text-white transition underline">
              Refund & Return Policy
            </Link>
            <span>|</span>
            <Link to="/contact" className="hover:text-white transition underline">
              Contact
            </Link>
          </div>
          <p>© {new Date().getFullYear()} R&D Ideal Bridge. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
