import React from "react";
import Footer from "../components/Footer";
import FeatureCard from "../components/FeatureCard";
import { Link } from "react-router-dom";
import HeroBg from "../../assets/Hero.webp";
import PublicNavbar from "../components/navbars/PublicNavbar";

const LandingPage = () => {
  return (
    <div className="flex flex-col min-h-screen">

      {/* Main content */}
      <main className="flex-1">

        {/* Hero section */}
        <section className="relative h-[75vh] flex items-center">
          <div
            className="absolute inset-0 bg-cover bg-center z-0"
            style={{ backgroundImage: `url(${HeroBg})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/85 to-black-800/80 z-10" />
          <div className="relative z-20 max-w-7xl mx-auto px-6 text-white">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Quality Healthcare, Anytime, Anywhere
            </h1>
            <p className="text-base md:text-lg max-w-2xl mb-6 text-gray-100">
              Consult verified doctors, book appointments, and manage your health securely from anywhere.
            </p>
            <div className="flex gap-4">
              <Link
                to="/register"
                className="bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="border border-white px-6 py-3 rounded-lg hover:bg-white hover:text-blue-700"
              >
                Login
              </Link>
            </div>
          </div>
        </section>

        {/* Features section */}
        <section className="bg-white py-8">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <FeatureCard
              title="Create an Account"
              description="Register as a patient or doctor."
            />
            <FeatureCard
              title="Book or Get Approved"
              description="Patients book instantly. Doctors get verified."
            />
            <FeatureCard
              title="Consult Securely"
              description="Chat, video & medical records."
            />
          </div>
        </section>

      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};


export default LandingPage;
