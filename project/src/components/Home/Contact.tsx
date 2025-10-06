import React, { useState } from "react";
import { Linkedin, Twitter, Mail, Phone, MapPin } from "lucide-react";

const Contact: React.FC = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", form);
    // You can integrate backend API here
    alert("Message sent successfully!");
    setForm({ name: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Contact Us</h1>

      <div className="grid md:grid-cols-2 gap-8 w-full max-w-6xl">
        {/* Left Section - Contact Info */}
        <div className="bg-white shadow-lg rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-700">Contact Details</h2>
          <div className="flex items-center space-x-3 text-gray-600">
            <Linkedin className="w-5 h-5 text-blue-600" />
            <a href="https://linkedin.com/r-d-ideal-bridge/" target="_blank" rel="noopener noreferrer">
              Linkedin-in
            </a>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <Twitter className="w-5 h-5 text-sky-500" />
            <a href="https://x.com/r_bridge83553?t=6oVP-QzjPSGm_pyt1X-aOQ&s=08" target="_blank" rel="noopener noreferrer">
              X-Twitter
            </a>
          </div>
          <div className="flex items-start space-x-3 text-gray-600">
            <MapPin className="w-5 h-5 text-red-500 mt-1" />
            <p>
              Visakhapatnam
            </p>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <Mail className="w-5 h-5 text-purple-600" />
            <a href="mailto:info@rdidealbridge.com">info@rdidealbridge.com</a>
          </div>
          <div className="flex items-center space-x-3 text-gray-600">
            <Phone className="w-5 h-5 text-green-600" />
            <span>+91 7331147054 (Mon–Fri, 10 AM – 6 PM IST)</span>
          </div>

          {/* Google Map */}
          <div className="mt-6">
            <iframe
              title="Location Map"
  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4224.0!2d83.298283!3d17.706403!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a394b5c3e1f0b0f%3A0xabcdef1234567890!2sPoorna%20Market%2C%20Visakhapatnam%2C%20Andhra%20Pradesh%2C%20India!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin"
              width="100%"
              height="250"
              allowFullScreen
              loading="lazy"
              className="rounded-lg border"
            ></iframe>
          </div>
        </div>

        {/* Right Section - Contact Form */}
        <div className="bg-white shadow-lg rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Send us a Message</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-3"
            />
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-3"
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone No"
              value={form.phone}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            />
            <input
              type="text"
              name="subject"
              placeholder="Subject *"
              value={form.subject}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-3"
            />
            <textarea
              name="message"
              placeholder="Your Message *"
              value={form.message}
              onChange={handleChange}
              required
              rows={4}
              className="w-full border rounded-lg p-3"
            ></textarea>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
