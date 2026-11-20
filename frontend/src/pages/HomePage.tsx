import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, BookOpen, Globe2, ArrowRight } from 'lucide-react';

export const HomePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-100/70 border border-emerald-300 text-emerald-900 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
          <span>Official Phase 01 Foundation</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-950 tracking-tight leading-tight">
          Every Opportunity, <br className="hidden sm:inline" />
          <span className="text-emerald-900">Within Everyone's Reach.</span>
        </h1>
        <p className="mt-5 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          AccessAI is Pakistan's dedicated opportunity discovery platform for students, job seekers, and career changers. Built for regional inclusion in Pashto, Urdu, and English.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          {user ? (
            <Link
              to="/profile"
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 bg-emerald-900 hover:bg-emerald-950 text-white font-medium rounded-md shadow-sm transition-colors text-sm"
            >
              <span>Manage My Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 bg-emerald-900 hover:bg-emerald-950 text-white font-medium rounded-md shadow-sm transition-colors text-sm"
              >
                <span>Create Student Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 bg-white hover:bg-gray-50 text-gray-800 font-medium rounded-md border border-gray-300 transition-colors text-sm"
              >
                <span>Sign In to Existing Account</span>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Trust Pillars */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-900 rounded-md flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Verified Opportunities</h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Every scholarship, internship, and grant links directly to authentic institutional portals (HEC, provincial boards, universities). No scraper blogs.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-900 rounded-md flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Deterministic Eligibility</h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Transparent, mathematical qualification checking based strictly on published circulars. Never guessed or hallucinated by generative AI.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-xs">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-900 rounded-md flex items-center justify-center mb-4">
              <Globe2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Trilingual Access</h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              Architected for Pakistan's national and regional linguistic fabric with native Pashto (پښتو), Urdu (اردو), and English support.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
