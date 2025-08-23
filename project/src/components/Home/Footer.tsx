import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10">
      <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-10">
        
        {/* About Us */}
        <div>
          <h2 className="text-white text-xl font-semibold mb-3">About Us</h2>
          <p className="text-sm leading-relaxed">
            Empowering India’s Future Founders.  
            We are building a trusted digital bridge between untapped talent and forward-looking investors.  
            Whether you’re a dreamer with a big idea or an investor looking for the next unicorn, our platform is your launchpad.
          </p>
        </div>

        {/* Contact Us */}
        <div>
          <h2 className="text-white text-xl font-semibold mb-3">Contact Us</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-green-400" />
              <a href="mailto:contact@rdideabridge.com" className="hover:text-white">
                contact@rdideabridge.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-green-400" />
              <span>+91-8247361171</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-green-400" />
              <span>Hyderabad, India</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-700 mt-8 pt-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} R&D Idea Bridge. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
