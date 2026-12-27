import { Link } from "react-router-dom";
import { ArrowRight, MapPin, CalendarDays, CheckCircle2 } from "lucide-react";

const benefits = [
  { icon: MapPin, label: "Verified turf listings" },
  { icon: CheckCircle2, label: "Easy booking" },
  { icon: CalendarDays, label: "Flexible time slots" },
];

const FinalCTA = () => {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="bg-white py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[28px] border border-emerald-100 bg-[#f3f8f4]">
          {/* Decorative background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 -z-10 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
          />

          <div className="px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <div className="flex flex-col items-start gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-800">
                  Your next game
                </p>

                <h2
                  id="final-cta-heading"
                  className="mt-3 text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-6xl"
                >
                  Ready to play?
                </h2>

                <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  Find a nearby turf, check available slots, and book a time
                  that works for your team.
                </p>
              </div>

              <Link
                to="/turfs"
                className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-emerald-800 px-7 py-3.5 text-base font-semibold text-white transition-colors duration-300 ease-out hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 motion-reduce:transition-none sm:w-auto"
              >
                Find a turf
                <ArrowRight
                  aria-hidden="true"
                  size={19}
                  className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                />
              </Link>
            </div>

            <ul className="mt-8 flex flex-col gap-3 border-t border-emerald-900/10 pt-6 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-4">
              {benefits.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 text-sm font-medium text-slate-700"
                >
                  <Icon
                    aria-hidden="true"
                    size={18}
                    strokeWidth={1.8}
                    className="shrink-0 text-emerald-700"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;