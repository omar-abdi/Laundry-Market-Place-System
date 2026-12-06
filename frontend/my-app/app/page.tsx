
function HomePage() {
  return (
    <main>
      <section className="relative min-h-[85vh] overflow-hidden bg-[#f4f9fc] px-6 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">

          {/* Hero Content */}
          <div className="z-10">
            <span className="mb-6 inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Laundry Marketplace
            </span>

            <h1 className="max-w-xl text-5xl font-bold leading-tight text-slate-900 md:text-6xl">
              Fresh clothes.
              <span className="block text-blue-600">
                More time for life.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Find trusted laundry services near you. Choose your favorite
              laundry and let them take care of your clothes.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#laundries"
                className="rounded-lg bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Explore Laundries
              </a>

              <a
                href="#how-it-works"
                className="rounded-lg border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Learn More
              </a>
            </div>
          </div>

          {/* Hero Illustration */}
          <div className="relative flex items-center justify-center">
            <div className="absolute h-80 w-80 rounded-full bg-blue-100 md:h-96 md:w-96" />

            <div className="relative flex h-80 w-full max-w-md items-center justify-center rounded-3xl border border-white bg-white/70 shadow-xl backdrop-blur-sm md:h-96">
              <div className="text-center">
                <div className="text-8xl">🧺</div>
                <h2 className="mt-6 text-2xl font-bold text-slate-800">
                  Laundry Made Easy
                </h2>
                <p className="mt-2 text-slate-500">
                  Fresh, clean and ready for you.
                </p>
              </div>

              <div className="absolute -right-3 top-12 rounded-xl bg-white p-4 shadow-lg">
                <span className="text-2xl">✨</span>
              </div>

              <div className="absolute -bottom-3 left-5 rounded-xl bg-white p-4 shadow-lg">
                <span className="text-2xl">👕</span>
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}

export default HomePage;
