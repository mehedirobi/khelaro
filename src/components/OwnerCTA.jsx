import { Link } from "react-router-dom";
import {
  ArrowRight,
  Store,
  CalendarRange,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Store,
    title: "Manage your venue",
    description: "Update turf details, pricing, and facilities.",
  },
  {
    icon: CalendarRange,
    title: "Control your bookings",
    description: "Set available slots and manage customer bookings.",
  },
  {
    icon: BarChart3,
    title: "Track your business",
    description: "View booking activity and revenue in your dashboard.",
  },
];

const OwnerCTA = () => {
  return (
    <section
      aria-labelledby="owner-cta-title"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[28px] border border-emerald-100 bg-[#f3f8f4]">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            {/* Owner introduction */}
            <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12 xl:p-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-emerald-800">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-600"
                />
                For turf owners
              </span>

              <h2
                id="owner-cta-title"
                className="mt-6 max-w-xl text-4xl font-bold leading-[1.1] tracking-[-0.045em] text-slate-950 sm:text-5xl"
              >
                Your turf business,
                <span className="mt-1 block text-emerald-700">
                  in one dashboard.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-base leading-7 text-slate-600">
                List your venue on Khelaro and manage bookings,
                availability, and turf details from one place.
              </p>

              <Link
                to="/register?role=owner"
                className="group mt-8 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-full bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 motion-reduce:transition-none sm:w-auto"
              >
                List your turf
                <ArrowRight
                  aria-hidden="true"
                  size={18}
                  className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none motion-reduce:transition-none"
                />
              </Link>

              <p className="mt-3 text-sm text-slate-500">
                Register as a turf owner.
              </p>
            </div>

            {/* Dashboard capabilities */}
            <div className="border-t border-emerald-100 bg-white/80 p-5 sm:p-8 lg:border-t-0 lg:border-l lg:p-10">
              <div className="mb-5">
                <h3 className="text-xl font-semibold tracking-tight text-slate-950">
                  Owner dashboard
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Tools for your daily operations.
                </p>
              </div>

              <ul className="space-y-3">
                {features.map(({ icon: Icon, title, description }) => (
                  <li
                    key={title}
                    className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-[border-color,background-color] duration-500 ease-out hover:border-emerald-300 hover:bg-emerald-50/40 sm:items-center sm:p-5 motion-reduce:transition-none"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-colors duration-500 ease-out group-hover:bg-emerald-700 group-hover:text-white motion-reduce:transition-none">
                      <Icon
                        aria-hidden="true"
                        size={22}
                        strokeWidth={1.8}
                        className="transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-base font-semibold leading-6 tracking-tight text-slate-950">
                        {title}
                      </h4>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OwnerCTA;