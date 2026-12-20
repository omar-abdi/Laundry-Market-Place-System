
"use client";

import { useState } from "react";
import {
  UserPlus,
  LogIn,
  Store,
  Search,
  Star,
  Shirt,
  ShoppingCart,
  ClipboardCheck,
  PackageCheck,
  UserRound,
  Headphones,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Clock,
  ArrowRight,
  HelpCircle,
  ShieldCheck,
  CreditCard,
  MapPin,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Start by creating your personal account. Enter your name, email, phone number and password to get started.",
    details: [
      "Open the Sign Up page.",
      "Enter your personal information.",
      "Create a secure password.",
      "Log in to your account.",
    ],
    icon: UserPlus,
  },
  {
    number: "02",
    title: "Explore Laundry Businesses",
    description:
      "Browse available laundry businesses on our platform and discover the services they offer.",
    details: [
      "Open the Laundries page.",
      "Explore available laundry businesses.",
      "View laundry information and location.",
      "Choose a laundry that suits your needs.",
    ],
    icon: Store,
  },
  {
    number: "03",
    title: "Choose Your Laundry",
    description:
      "Compare laundry information, available services and prices before making your decision.",
    details: [
      "View laundry details.",
      "Check available services.",
      "Compare service prices.",
      "Choose the laundry you prefer.",
    ],
    icon: Search,
  },
  {
    number: "04",
    title: "Select Your Services",
    description:
      "Choose the laundry services you need and review their descriptions and prices.",
    details: [
      "Explore the service list.",
      "Select your preferred services.",
      "Choose the required quantities.",
      "Add your selections to the cart.",
    ],
    icon: Shirt,
  },
  {
    number: "05",
    title: "Review Your Cart",
    description:
      "Check your selected services, quantities and total estimated cost before checkout.",
    details: [
      "Review selected services.",
      "Update quantities if needed.",
      "Remove unwanted services.",
      "Check your order total.",
    ],
    icon: ShoppingCart,
  },
  {
    number: "06",
    title: "Place Your Order",
    description:
      "Provide your contact details, confirm your order information and submit your request to the selected laundry.",
    details: [
      "Review your order summary.",
      "Confirm your contact information.",
      "Check your order details.",
      "Click Place Order.",
    ],
    icon: ClipboardCheck,
  },
  {
    number: "07",
    title: "Track Your Order",
    description:
      "Stay updated on your order as the laundry processes your request.",
    details: [
      "Open My Orders.",
      "Select an order to view its details.",
      "Check the latest order status.",
      "Follow your order until completion.",
    ],
    icon: PackageCheck,
  },
  {
    number: "08",
    title: "Manage Your Profile",
    description:
      "Keep your account information up to date so your laundry experience stays smooth.",
    details: [
      "Open your profile.",
      "Update your personal information.",
      "Change your contact details.",
      "Manage your account information.",
    ],
    icon: UserRound,
  },
];

const faqs = [
  {
    question: "How do I create an account?",
    answer:
      "Visit the Sign Up page, enter your personal information and create a password. Once registered, log in to start using the platform.",
  },
  {
    question: "Can I choose my preferred laundry?",
    answer:
      "Yes. You can browse available laundry businesses, explore their services and prices, and select the laundry that best suits your needs.",
  },
  {
    question: "Can I order multiple services?",
    answer:
      "Yes. You can add multiple services from your selected laundry to your shopping cart and review them before placing your order.",
  },
  {
    question: "How can I check my order status?",
    answer:
      "Open the My Orders section in your account. You can view your order details and follow its progress.",
  },
  {
    question: "Can I update my profile?",
    answer:
      "Yes. Visit your profile page to view and update the personal information supported by your account.",
  },
  {
    question: "What should I do if I experience a problem?",
    answer:
      "Contact our support team and provide your account information and a description of the issue so we can assist you.",
  },
];

export default function Page() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Hero */}
        <section className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white sm:px-10 lg:py-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-200">
                <HelpCircle size={16} />
                Customer Help Center
              </div>

              <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                Your Guide to a Better Laundry Experience
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 sm:text-base">
                New to our platform? We are here to help. Follow our simple
                guide to create an account, discover laundry businesses,
                choose your services and place your order with confidence.
              </p>

              <a
                href="#getting-started"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-gray-200"
              >
                Get Started
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="hidden md:flex md:justify-center">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full bg-white/5">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-white/10">
                  <Shirt size={100} strokeWidth={1.2} />
                </div>
                <div className="absolute right-0 top-8 rounded-xl bg-white p-4 text-slate-900 shadow-xl">
                  <CheckCircle2 size={25} className="text-green-600" />
                  <p className="mt-1 text-xs font-semibold">Easy Ordering</p>
                </div>
                <div className="absolute bottom-5 left-0 rounded-xl bg-white p-4 text-slate-900 shadow-xl">
                  <PackageCheck size={25} />
                  <p className="mt-1 text-xs font-semibold">Track Orders</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="py-14 text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Getting Started
          </span>
          <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
            How to Use Our Platform
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Using our laundry platform is simple. Follow these steps to find
            the right laundry, select your preferred services and manage
            your orders from one place.
          </p>
        </section>

        {/* Steps */}
        <section id="getting-started" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="group rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={24} />
                  </div>
                  <span className="text-2xl font-bold text-gray-200">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {step.description}
                </p>

                <ul className="mt-5 space-y-3">
                  {step.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2 text-sm text-gray-600"
                    >
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-green-600"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        {/* Order Information */}
        <section className="mt-16 rounded-3xl border border-gray-200 bg-white p-6 sm:p-10">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Order Tracking
              </span>
              <h2 className="mt-3 text-2xl font-bold">
                Stay Updated on Your Order
              </h2>
              <p className="mt-4 text-sm leading-7 text-gray-500">
                Once your order is submitted, you can follow its progress
                from your My Orders page. Each status helps you understand
                what is happening with your laundry request.
              </p>
            </div>

            <div className="space-y-4">
              {[
                ["Pending", "Your order has been submitted.", Clock],
                ["Accepted", "The laundry has accepted your order.", CheckCircle2],
                ["In Progress", "Your laundry service is being processed.", Shirt],
                ["Ready", "Your order is ready.", PackageCheck],
                ["Completed", "Your order has been completed.", Star],
              ].map(([status, description, Icon]) => {
                const StatusIcon = Icon as typeof Clock;

                return (
                  <div
                    key={status as string}
                    className="flex items-center gap-4 rounded-xl bg-gray-50 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                      <StatusIcon size={19} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">
                        {status as string}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {description as string}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Account Security */}
        <section className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <ShieldCheck className="text-blue-600" size={28} />
            <h3 className="mt-4 text-lg font-bold">Keep Your Account Safe</h3>
            <p className="mt-2 text-sm leading-7 text-gray-500">
              Use a strong password, keep your login details private and
              always make sure your contact information is correct.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <MapPin className="text-blue-600" size={28} />
            <h3 className="mt-4 text-lg font-bold">Choose the Right Laundry</h3>
            <p className="mt-2 text-sm leading-7 text-gray-500">
              Review laundry details, available services and prices carefully
              before placing your order.
            </p>
          </div>
        </section>

        {/* FAQs */}
        <section className="py-16">
          <div className="text-center">
            <span className="text-sm font-semibold uppercase tracking-wider text-blue-600">
              FAQs
            </span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              Find quick answers to common questions about using our platform.
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-3xl space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveFaq(activeFaq === index ? null : index)
                  }
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-sm font-semibold sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={20}
                    className={`shrink-0 text-gray-500 transition ${
                      activeFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {activeFaq === index && (
                  <div className="border-t border-gray-100 px-5 py-4">
                    <p className="text-sm leading-7 text-gray-500">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Contact Support */}
        <section className="rounded-3xl bg-blue-600 px-6 py-12 text-center text-white sm:px-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
            <Headphones size={30} />
          </div>

          <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
            Still Need Help?
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-blue-100">
            Our support team is here to help you. If you have questions
            or experience a problem while using the platform, get in touch
            with us.
          </p>

          <a
            href="mailto:support@example.com"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Contact Support
            <ArrowRight size={17} />
          </a>
        </section>

        {/* Footer */}
        <footer className="pt-10 text-center">
          <p className="text-sm text-gray-400">
            Need assistance? We are always happy to help.
          </p>
        </footer>
      </div>
    </main>
  );
}
