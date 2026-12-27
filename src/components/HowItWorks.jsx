import { Link } from "react-router-dom";
import { Search, CalendarCheck2, Trophy, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Find a turf",
    description:
      "Explore grounds by location and sport to find the right fit for your team.",
  },
  {
    number: "02",
    icon: CalendarCheck2,
    title: "Choose your slot",
    description:
      "Check availability and select a date and time that works for your team.",
  },
  {
    number: "03",
    icon: Trophy,
    title: "Book & play",
    description:
      "Confirm your booking, gather your team, and get ready for game day.",
  },
];

const HowItWorks = () => {
  return (
    <section
      aria-labelledby="how-it-works-title"
      className="bg-[#f7f9f6] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-800">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-600"
            />
            How it works
          </span>

          <h2
            id="how-it-works-title"
            className="mt-5 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl"
          >
            Book your game in{" "}
            <span className="text-emerald-700">3 steps</span>
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
            From finding a ground to confirming your slot, Khelaro
            keeps the booking process simple.
          </p>
        </header>

        <ol className="mt-10 grid gap-6 sm:mt-14 md:grid-cols-3 lg:gap-8">
          {steps.map(({ number, icon: Icon, title, description }) => (
            <li key={number} className="min-w-0">
              <article
                className="
                  group relative isolate flex h-full flex-col
                  rounded-3xl border border-slate-200 bg-white p-6
                  shadow-sm sm:p-8
                  [transform:translateY(0)]
                  transition-[transform,border-color] duration-[700ms]
                  ease-[cubic-bezier(0.22,0.61,0.36,1)]
                  [@media(hover:hover)_and_(pointer:fine)]:hover:border-emerald-300
                  motion-safe:[@media(hover:hover)_and_(pointer:fine)]:hover:[transform:translateY(-8px)]
                  motion-reduce:transition-none
                "
              >
                {/* Fade in a fixed shadow instead of animating its blur. */}
                <span
                  aria-hidden="true"
                  className="
                    pointer-events-none absolute inset-0 -z-10 rounded-3xl
                    opacity-0 shadow-[0_18px_36px_rgba(15,23,42,0.12)]
                    transition-opacity duration-[700ms]
                    ease-[cubic-bezier(0.22,0.61,0.36,1)]
                    [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100
                    motion-reduce:transition-none
                  "
                />

                <div className="flex items-center justify-between gap-4">
                  <span className="relative isolate flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 text-emerald-700">
                    <span
                      aria-hidden="true"
                      className="
                        absolute inset-0 -z-10 bg-emerald-700 opacity-0
                        transition-opacity duration-[700ms] ease-in-out
                        [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100
                        motion-reduce:transition-none
                      "
                    />
                    <Icon
                      aria-hidden="true"
                      size={26}
                      strokeWidth={1.8}
                      className="
                        transition-[transform,color] duration-[700ms]
                        ease-[cubic-bezier(0.22,0.61,0.36,1)]
                        [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-white
                        motion-safe:[@media(hover:hover)_and_(pointer:fine)]:group-hover:[transform:scale(1.12)]
                        motion-reduce:transition-none
                      "
                    />
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold tabular-nums tracking-widest text-slate-500">
                    <span className="sr-only">Step </span>
                    {number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold leading-snug tracking-tight text-slate-950">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 sm:text-base">
                  {description}
                </p>
              </article>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center sm:mt-12">
          <Link
            to="/turfs"
            className="
              group inline-flex min-h-12 items-center justify-center gap-2.5
              rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold
              text-white transition-colors duration-500 ease-in-out
              hover:bg-emerald-800 focus-visible:outline-2
              focus-visible:outline-offset-4 focus-visible:outline-emerald-700
              motion-reduce:transition-none
            "
          >
            Explore turfs
            <ArrowRight
              aria-hidden="true"
              size={17}
              className="
                transition-[transform] duration-500 ease-in-out
                motion-safe:group-hover:[transform:translateX(3px)]
                motion-reduce:transition-none
              "
            />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;