'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Sparkles,
  Target,
  Zap,
  Users,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  Facebook,
  Twitter,
  Linkedin,
  Github,
} from 'lucide-react';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface FAQItem {
  question: string;
  answer: string;
}

// ============================================================================
// COMPONENT: HERO SECTION
// ============================================================================

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-950 dark:via-blue-950 dark:to-purple-950" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-300/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" />
        <div className="absolute top-20 right-1/4 w-96 h-96 bg-purple-300/20 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-700" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10 animate-fade-in">
        {/* Trust Badge */}
        <div className="inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm border border-blue-200 rounded-full px-4 py-2 mb-8 dark:bg-slate-900/50 dark:border-blue-800">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Trusted by 50,000+ students
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400">
          Master Your Curriculum.
          <br />
          Transform Your Future.
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
          AI-powered study platform for India's top students. Classes 6-12, all subjects, complete prep for board exams & entrance tests.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600">
            Start Free Trial
            <ArrowRight className="w-5 h-5" />
          </button>
          <button className="border-2 border-indigo-200 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 font-semibold py-4 px-8 rounded-lg transition-colors duration-200 dark:border-indigo-700">
            Watch Demo
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: VALUE PROPOSITION (3 Cards)
// ============================================================================

function ValuePropositionSection() {
  const cards = [
    {
      icon: BookOpen,
      title: 'Complete Curriculum',
      description:
        'Every topic from Class 6 to 12. Official NEB syllabus. Concept notes, formulas, PYQs.',
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950',
    },
    {
      icon: Sparkles,
      title: 'AI Study Assistant',
      description:
        'Verner AI tutors you in real-time. Answer any question, debug your math, explain complex topics.',
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-950',
    },
    {
      icon: Target,
      title: 'Master Exams',
      description:
        'Mock exams, past papers, test prep. Know your weaknesses. Improve fast.',
      color: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950',
    },
  ];

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="group p-8 rounded-xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105"
              >
                <div className={`${card.bgColor} ${card.color} w-14 h-14 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                  {card.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: FEATURES SHOWCASE (2x2 Grid)
// ============================================================================

function FeaturesShowcaseSection() {
  const features = [
    {
      title: 'Labs & Visualizations',
      description: 'Interactive 3D labs. See concepts come alive.',
      href: '#',
    },
    {
      title: 'Practice & Progress',
      description: 'Unlimited quizzes. Real-time analytics. Track improvement.',
      href: '#',
    },
    {
      title: 'Study Materials',
      description: 'Formula sheets. Mind maps. Study guides. Downloadable.',
      href: '#',
    },
    {
      title: 'Community & Support',
      description: 'Ask peers, get answers. Study groups. Doubt resolution.',
      href: '#',
    },
  ];

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800 dark:to-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Comprehensive Learning Platform
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything you need to succeed in your studies
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {features.map((feature, idx) => (
            <Link
              key={idx}
              href={feature.href}
              className="group p-8 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-lg transition-all duration-300 cursor-pointer"
            >
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {feature.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {feature.description}
              </p>
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold group-hover:gap-3 transition-all">
                Explore
                <ChevronRight className="w-5 h-5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: SOCIAL PROOF / TESTIMONIALS
// ============================================================================

function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Testimonials - Left side */}
          <div className="lg:col-span-2">
            <div className="mb-8">
              <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed italic mb-4">
                "I improved my board exam score by 20 marks using this platform. The concept explanations and practice tests were exactly what I needed."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold">
                  AR
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Arjun Reddy</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Class 12, Physics Board Topper</p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-10 border-t border-slate-200 dark:border-slate-700">
              <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed italic mb-4">
                "Understanding concepts was always hard until I found this platform. The 3D visualizations made everything click."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center text-white font-bold">
                  AS
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Anjali Singh</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">Class 11, Chemistry Expert</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats - Right side */}
          <div className="lg:col-span-1 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 rounded-xl p-8 border border-indigo-200 dark:border-indigo-800">
            <div className="space-y-8">
              <div>
                <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">50K+</p>
                <p className="text-slate-600 dark:text-slate-400 mt-2">Active Students</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">95%</p>
                <p className="text-slate-600 dark:text-slate-400 mt-2">Pass Rate</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-rose-600 dark:text-rose-400">4.9/5</p>
                <p className="text-slate-600 dark:text-slate-400 mt-2">Platform Rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: PRICING SECTION
// ============================================================================

function PricingSection() {
  const tiers = [
    {
      name: 'Free',
      description: 'Try it out. Full curriculum access.',
      price: '₹0',
      period: 'Forever',
      features: [
        'Full syllabus access',
        'Basic concept notes',
        'Free practice tests',
        '5 AI questions/day',
        'Community access',
      ],
      highlighted: false,
      cta: 'Start Free',
    },
    {
      name: 'Plus',
      description: 'AI tutoring. Analytics. Mock exams.',
      price: '₹299',
      period: 'per month',
      tag: 'Popular',
      features: [
        'Everything in Free',
        'Unlimited AI tutoring',
        'Performance analytics',
        'Full mock exams',
        'Downloadable materials',
        'Priority support',
      ],
      highlighted: true,
      cta: 'Get Plus',
    },
    {
      name: 'Pro',
      description: 'Everything. Priority support. Ad-free.',
      price: '₹499',
      period: 'per month',
      features: [
        'Everything in Plus',
        '1-on-1 mentoring',
        'Ad-free experience',
        'Exclusive resources',
        'Early access to features',
        'VIP support channel',
      ],
      highlighted: false,
      cta: 'Upgrade to Pro',
    },
  ];

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Choose the plan that fits your learning goals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`rounded-xl transition-all duration-300 ${
                tier.highlighted
                  ? 'md:scale-105 relative bg-gradient-to-br from-indigo-600 to-purple-600 p-8 text-white shadow-2xl'
                  : 'bg-white dark:bg-slate-700 p-8 border border-slate-200 dark:border-slate-600'
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-amber-400 text-slate-900 font-bold text-sm px-4 py-1 rounded-full">
                    {tier.tag}
                  </span>
                </div>
              )}

              <h3 className={`text-2xl font-bold mb-2 ${!tier.highlighted && 'text-slate-900 dark:text-white'}`}>
                {tier.name}
              </h3>
              <p className={`text-sm mb-6 ${tier.highlighted ? 'text-indigo-100' : 'text-slate-600 dark:text-slate-400'}`}>
                {tier.description}
              </p>

              <div className="mb-6">
                <span className="text-4xl font-bold">{tier.price}</span>
                <span className={`text-sm ml-2 ${tier.highlighted ? 'text-indigo-100' : 'text-slate-600 dark:text-slate-400'}`}>
                  {tier.period}
                </span>
              </div>

              <button
                className={`w-full py-3 px-4 rounded-lg font-semibold mb-8 transition-all duration-200 ${
                  tier.highlighted
                    ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                    : 'border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-600 dark:border-indigo-400'
                }`}
              >
                {tier.cta}
              </button>

              <div className="space-y-3">
                {tier.features.map((feature, fidx) => (
                  <div key={fidx} className="flex items-start gap-3">
                    <CheckCircle2 className={`w-5 h-5 flex-shrink-0 mt-0.5 ${tier.highlighted ? 'text-indigo-100' : 'text-green-600 dark:text-green-400'}`} />
                    <span className={tier.highlighted ? 'text-indigo-50' : 'text-slate-700 dark:text-slate-300'}>
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: FAQ ACCORDION
// ============================================================================

function FAQSection() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      question: 'What subjects are covered?',
      answer:
        'We cover all six subjects for Classes 6-12: Physics, Chemistry, Biology, Mathematics, English, and Nepali. Every topic follows the official NEB curriculum.',
    },
    {
      question: 'Can I download materials?',
      answer:
        'Yes! Plus and Pro members can download formula sheets, mind maps, study guides, and solved papers in PDF format for offline study.',
    },
    {
      question: 'How much does it cost?',
      answer:
        'Start free with full curriculum access. Plus is ₹299/month with AI tutoring and mock exams. Pro is ₹499/month with 1-on-1 mentoring and premium features.',
    },
    {
      question: 'Is my data safe?',
      answer:
        'Absolutely. We use industry-standard encryption and comply with data protection regulations. Your personal information and study data are always private and secure.',
    },
    {
      question: 'Do you offer a money-back guarantee?',
      answer:
        'Yes! Try any paid plan for 7 days. If you\'re not satisfied, we\'ll refund your money, no questions asked.',
    },
  ];

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Get answers to your questions
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <button
              key={idx}
              onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
              className="w-full text-left"
            >
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 p-6 rounded-lg border border-slate-200 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className={`w-5 h-5 text-indigo-600 dark:text-indigo-400 transition-transform duration-300 ${
                      expandedIdx === idx ? 'rotate-180' : ''
                    }`}
                  />
                </div>

                {expandedIdx === idx && (
                  <p className="mt-4 text-slate-600 dark:text-slate-300 leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: FINAL CTA SECTION
// ============================================================================

function FinalCTASection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-900 dark:to-purple-900">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
          Join 50,000+ Top Students
        </h2>
        <p className="text-lg sm:text-xl text-indigo-100 mb-8 max-w-2xl mx-auto">
          Start your free trial today. No credit card required.
        </p>
        <button className="bg-white hover:bg-slate-50 text-indigo-600 font-bold py-4 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 text-lg w-full sm:w-auto">
          Sign Up Free
        </button>
      </div>
    </section>
  );
}

// ============================================================================
// COMPONENT: FOOTER
// ============================================================================

function Footer() {
  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Linkedin, href: '#', label: 'LinkedIn' },
    { icon: Github, href: '#', label: 'GitHub' },
  ];

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="text-white font-bold mb-4">About</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Status
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-white transition-colors">
                  Cookies
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Connect</h4>
            <div className="flex gap-4">
              {socialLinks.map((link, idx) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={idx}
                    href={link.href}
                    aria-label={link.label}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-slate-400 text-sm">
            © 2024 Ravikishan's Platform. All rights reserved.
          </p>
          <p className="text-slate-400 text-sm mt-4 sm:mt-0">
            Building the future of learning.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// MAIN COMPONENT: HOME PUBLIC PRO
// ============================================================================

export default function HomePublicPro() {
  return (
    <main className="w-full overflow-hidden">
      {/* Global styles for animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fadeIn 1s ease-out forwards;
        }

        @keyframes cascadeIn {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-cascade-in {
          animation: cascadeIn 0.6s ease-out forwards;
        }

        .delay-100 {
          animation-delay: 100ms;
        }

        .delay-200 {
          animation-delay: 200ms;
        }

        .delay-300 {
          animation-delay: 300ms;
        }

        .delay-700 {
          animation-delay: 700ms;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slide-up {
          animation: slideUp 0.6s ease-out forwards;
        }

        /* Smooth scroll behavior */
        html {
          scroll-behavior: smooth;
        }

        /* Selection styling */
        ::selection {
          background-color: rgb(99, 102, 241);
          color: white;
        }

        ::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }

        ::-webkit-scrollbar-track {
          background: rgb(249, 250, 251);
        }

        ::-webkit-scrollbar-thumb {
          background: rgb(203, 213, 225);
          border-radius: 5px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: rgb(148, 163, 184);
        }

        .dark ::-webkit-scrollbar-track {
          background: rgb(15, 23, 42);
        }

        .dark ::-webkit-scrollbar-thumb {
          background: rgb(51, 65, 85);
        }

        .dark ::-webkit-scrollbar-thumb:hover {
          background: rgb(71, 85, 105);
        }
      `}</style>

      <HeroSection />
      <ValuePropositionSection />
      <FeaturesShowcaseSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <FinalCTASection />
      <Footer />
    </main>
  );
}
