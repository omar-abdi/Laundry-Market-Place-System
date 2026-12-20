
import {
  Shirt,
  Store,
  ShoppingBag,
  PackageCheck,
  Users,
  Target,
  Eye,
  CheckCircle2,
  ArrowRight,
  Headphones,
} from "lucide-react";

import Link from "next/link";

const features = [
  {
    icon: Store,
    title: "Discover Laundry Businesses",
    description:
      "Explore available laundry businesses and find the services that suit your needs.",
  },
  {
    icon: Shirt,
    title: "Explore Laundry Services",
    description:
      "View available services, descriptions and prices before making your choice.",
  },
  {
    icon: ShoppingBag,
    title: "Easy Online Ordering",
    description:
      "Choose your preferred services, add them to your cart and place your order easily.",
  },
  {
    icon: PackageCheck,
    title: "Track Your Orders",
    description:
      "Stay informed about your order progress from submission to completion.",
  },
];

const values = [
  "Convenience and accessibility",
  "Reliable customer experience",
  "Supporting independent businesses",
  "Simple and organized service management",
];

export default function Page() {
  return (
    <main className="min-h-screen bg-white text-gray-900">

      <section className="relative overflow-hidden bg-slate-950 px-5 py-24 text-white sm:px-10 lg:py-32">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-200">
            ABOUT OUR PLATFORM
          </span>

          <h1 className="mt-7 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Making Laundry Services
            <span className="block text-blue-400">
              Simple and Accessible
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
            We connect customers with independent laundry businesses
            through one convenient digital platform. Discover services,
            compare options and manage your laundry orders with ease.
          </p>

          <Link
            href="/laundries"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700"
          >
            Explore Laundries
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-10 md:grid-cols-2 md:items-center">
        <div>
          <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
            Who We Are
          </span>

          <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            One Platform Connecting Customers and Laundry Businesses
          </h2>

          <p className="mt-6 text-base leading-8 text-gray-600">
            We are building a digital marketplace that brings customers
            and independent laundry businesses together in one place.
          </p>

          <p className="mt-4 text-base leading-8 text-gray-600">
            Instead of searching for laundry services individually,
            customers can explore available businesses, view their
            services and prices, select their preferred laundry and
            place orders conveniently.
          </p>

          <p className="mt-4 text-base leading-8 text-gray-600">
            We also provide laundry owners with digital tools to manage
            their services, employees and customer orders.
          </p>
        </div>

        <div className="relative">
          <div className="rounded-3xl bg-blue-50 p-8 sm:p-12">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-lg">
              <Shirt size={48} />
            </div>

            <h3 className="mt-7 text-center text-2xl font-bold">
              One Convenient Experience
            </h3>

            <p className="mt-3 text-center leading-7 text-gray-600">
              Discover, choose and order laundry services from one
              connected marketplace.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-gray-50 px-5 py-20 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Target size={28} />
            </div>

            <h2 className="mt-6 text-2xl font-bold">Our Mission</h2>

            <p className="mt-4 leading-8 text-gray-600">
              Our mission is to simplify access to laundry services
              by providing a convenient digital platform for customers
              and business owners.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Eye size={28} />
            </div>

            <h2 className="mt-6 text-2xl font-bold">Our Vision</h2>

            <p className="mt-4 leading-8 text-gray-600">
              Our vision is to become a trusted digital marketplace
              where customers can easily find laundry services and
              independent laundry businesses can grow.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
            Our Services
          </span>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            What Our Platform Offers
          </h2>

          <p className="mt-4 leading-7 text-gray-600">
            Everything customers need to discover laundry businesses
            and manage their orders in one place.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon size={25} />
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-gray-50 px-5 py-20 sm:px-10">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Our Values
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              What Makes Us Different
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              We believe that technology should make everyday services
              easier while creating opportunities for local businesses.
              These values guide the way we build and improve our platform.
            </p>
          </div>

          <div className="space-y-5">
            {values.map((value) => (
              <div key={value} className="flex items-center gap-4">
                <CheckCircle2
                  size={23}
                  className="shrink-0 text-blue-600"
                />
                <p className="font-medium text-gray-700">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-10">
        <div className="mx-auto max-w-5xl rounded-3xl bg-blue-600 px-6 py-14 text-center text-white sm:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
            <Users size={30} />
          </div>

          <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
            Growing Together
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
            We aim to create a better connection between customers
            and laundry businesses. By bringing services together
            in one platform, we make it easier for everyone to
            discover opportunities and enjoy a convenient experience.
          </p>

          <Link
            href="/laundries"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-200 px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Making Laundry Services Simple and Accessible.
          </p>

          <Link
            href="/help"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <Headphones size={17} />
            Need Help?
          </Link>
        </div>
      </footer>

    </main>
  );
}
