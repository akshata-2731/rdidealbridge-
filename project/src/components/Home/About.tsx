import React from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Lightbulb,
  TrendingUp,
  Shield,
  Globe,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import acort from "../../assets/members/ar.jpg";
import Raju from "../../assets/members/Raju.jpg";
import backgroundVideo from "../../assets/v.mp4";

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
  }),
};

const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Hero Section */}
      <section className="relative text-white py-28 overflow-hidden">
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src={backgroundVideo}
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="absolute inset-0 bg-[#0D1B2A]/70" />
        <motion.div
          className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          initial="hidden"
          animate="visible"
          custom={0}
          variants={fadeUp}
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6">
            About Us
          </h1>
          <p className="text-lg sm:text-xl text-[#FFD700] max-w-3xl mx-auto leading-relaxed">
            R&D Ideal Bridge is India’s premier startup marketplace, connecting
            visionary entrepreneurs with forward-thinking investors to transform
            innovative ideas into impactful realities.
          </p>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl sm:text-4xl font-extrabold text-center text-[#0D1B2A] mb-12"
            initial="hidden"
            whileInView="visible"
            custom={0}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Our Impact
          </motion.h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { label: "Active Investors", value: "500+", icon: Users },
              { label: "Ideas Showcased", value: "200+", icon: Lightbulb },
              { label: "Successful Connections", value: "300+", icon: TrendingUp },
              { label: "Industries Covered", value: "50+", icon: Globe },
            ].map((stat, i) => (
              <motion.div
                key={i}
                className="bg-gray-50 rounded-xl p-8 shadow-sm hover:shadow-md border border-gray-100 transition-all duration-200"
                initial="hidden"
                whileInView="visible"
                custom={i}
                variants={fadeUp}
                viewport={{ once: true }}
              >
                <stat.icon className="w-10 h-10 text-[#0D1B2A] mx-auto mb-4" />
                <div className="text-3xl font-extrabold text-[#0D1B2A]">
                  {stat.value}
                </div>
                <div className="text-gray-600 mt-3 text-sm font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-24 bg-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl sm:text-4xl font-extrabold text-center text-[#0D1B2A] mb-12"
            initial="hidden"
            whileInView="visible"
            custom={0}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Why Choose <span className="text-[#FFD700]">R&D Idea Bridge</span>
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Globe,
                title: "One-stop Digital Marketplace",
                desc: "A secure, seamless platform uniting startups and investors in a dynamic ecosystem.",
              },
              {
                icon: Lightbulb,
                title: "MVP & Pitch Support",
                desc: "Expert guidance to craft compelling MVPs, pitch decks, and go-to-market strategies.",
              },
              {
                icon: TrendingUp,
                title: "Structured Evaluations",
                desc: "Rigorous assessments to ensure scalability, feasibility, and investor readiness.",
              },
              {
                icon: Shield,
                title: "Smart Project Discovery",
                desc: "Curated project exploration by industry, stage, and innovation type.",
              },
              {
                icon: MessageCircle,
                title: "Secure Messaging",
                desc: "Verified, confidential channels for trusted and effective communication.",
              },
              {
                icon: Users,
                title: "Lifetime Investor Access",
                desc: "Unlimited platform access for investors until their first successful investment.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="bg-white rounded-xl p-8 shadow-md hover:shadow-lg border border-gray-100 transition-all duration-200 transform hover:scale-105"
                initial="hidden"
                whileInView="visible"
                custom={i}
                variants={fadeUp}
                viewport={{ once: true }}
              >
                <item.icon className="w-12 h-12 text-[#FFD700] mb-5" />
                <h3 className="text-xl font-semibold text-[#0D1B2A] mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h2
            className="text-3xl sm:text-4xl font-extrabold text-[#0D1B2A] mb-4"
            initial="hidden"
            whileInView="visible"
            custom={0}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Our Visionary Team
          </motion.h2>
          <motion.p
            className="text-lg text-gray-600 max-w-3xl mx-auto mb-12"
            initial="hidden"
            whileInView="visible"
            custom={1}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Driven by passion and focused on impact, our team is committed to
            shaping India’s innovation ecosystem.
          </motion.p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: "Raju Akurathi", role: "Founder & CEO", image: Raju },
              { name: "Arcot Bhargavi", role: "Co-founder & HR Operations", image: acort },
            ].map((member, i) => (
              <motion.div
                key={i}
                className="bg-gray-50 rounded-xl shadow-md overflow-hidden transition-all duration-200 transform hover:scale-105 hover:shadow-lg"
                initial="hidden"
                whileInView="visible"
                custom={i}
                variants={fadeUp}
                viewport={{ once: true }}
              >
                <img
                  src={member.image}
                  alt={member.name || "Team Member"}
                  className="w-full h-56 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-[#0D1B2A]">
                    {member.name}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">{member.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-[#0D1B2A] text-white text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            className="text-3xl sm:text-4xl font-extrabold mb-6"
            initial="hidden"
            whileInView="visible"
            custom={0}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Join India’s Innovation Revolution
          </motion.h2>
          <motion.p
            className="text-lg mb-8 max-w-2xl mx-auto"
            initial="hidden"
            whileInView="visible"
            custom={1}
            variants={fadeUp}
            viewport={{ once: true }}
          >
            Be part of R&D Ideal Bridge and connect with visionaries to transform
            groundbreaking ideas into reality.
          </motion.p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center px-8 py-4 bg-[#FFD700] text-[#0D1B2A] text-lg font-semibold rounded-lg hover:bg-[#FFE066] transition-all duration-200 transform hover:scale-105 shadow-md"
          >
            Get Started Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
