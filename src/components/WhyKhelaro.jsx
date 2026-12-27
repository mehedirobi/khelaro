import {
  ShieldCheck,
  Clock3,
  CreditCard,
  Headphones,
} from "lucide-react";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified turfs",
    description:
      "Find reliable venues with accurate information and trusted listings.",
  },
  {
    icon: Clock3,
    title: "Easy availability",
    description:
      "Check available playing slots before you make your booking.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description:
      "Complete your booking through a secure and convenient payment flow.",
  },
  {
    icon: Headphones,
    title: "Helpful support",
    description:
      "Get assistance when you need help with your booking or account.",
  },
];

const WhyKhelaro = () => {
  return (
    <section
      aria-labelledby="why-khelaro-title"
      className="relative isolate overflow-hidden bg-[#f7f9f6] py-16 sm:py-20 lg:py-24"
    >
      {/* Static background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-0 -z-10 h-80 w-80 rounded-full bg-emerald-200/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-32 -z-10 h-80 w-80 rounded-full bg-lime-100/60 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-12 xl:gap-16">
          {/* Section introduction */}
          <header className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-800">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-600"
              />
              Why Khelaro
            </span>

            <h2
              id="why-khelaro-title"
              className="mt-5 text-3xl font-bold leading-[1.12] tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-[42px]"
            >
              Everything you need to{" "}
              <span className="text-emerald-700">get on the field.</span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
              Khelaro makes turf discovery and booking simpler for
              players while helping turf owners manage their venues
              more efficiently.
            </p>

            <div className="mt-7 flex items-center gap-3 border-l-2 border-emerald-500 pl-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Built around your game
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Less time booking, more time playing.
                </p>
              </div>
            </div>
          </header>

          {/* Feature cards */}
          <ul className="grid gap-4 sm:grid-cols-2 lg:gap-5">
            {features.map(({ icon: Icon, title, description }) => (
              <li key={title} className="min-w-0">
                <article
                  className="
                    group relative isolate h-full rounded-3xl
                    border border-slate-200 bg-white p-6
                    shadow-[0_2px_8px_rgba(15,23,42,0.04)]
                    transition-transform duration-[700ms]
                    ease-[cubic-bezier(0.25,0.1,0.25,1)]
                    motion-safe:hover:[transform:translateY(-4px)]
                    motion-reduce:transition-none
                    sm:p-6 xl:p-7
                  "
                >
                  {/* Fixed shadow fades in on hover */}
                  <span
                    aria-hidden="true"
                    className="
                      pointer-events-none absolute inset-0 -z-10
                      rounded-3xl opacity-0
                      shadow-[0_12px_28px_rgba(15,23,42,0.10)]
                      transition-opacity duration-[700ms] ease-in-out
                      group-hover:opacity-100 motion-reduce:transition-none
                    "
                  />

                  {/* Clip the highlight, not the outer shadow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl"
                  >
                    <span
                      className="
                        absolute inset-0 bg-emerald-50/60 opacity-0
                        transition-opacity duration-[700ms] ease-in-out
                        group-hover:opacity-100 motion-reduce:transition-none
                      "
                    />
                  </span>

                  <div className="relative flex h-full flex-col items-start">
                    <span
                      className="
                        relative isolate flex h-14 w-14 items-center
                        justify-center overflow-hidden rounded-2xl
                        bg-emerald-50 text-emerald-700
                        transition-colors duration-[700ms] ease-in-out
                        group-hover:text-white motion-reduce:transition-none
                      "
                    >
                      <span
                        aria-hidden="true"
                        className="
                          absolute inset-0 -z-10 bg-emerald-700 opacity-0
                          transition-opacity duration-[700ms] ease-in-out
                          group-hover:opacity-100 motion-reduce:transition-none
                        "
                      />
                      <Icon
                        aria-hidden="true"
                        size={25}
                        strokeWidth={1.8}
                        className="
                          transition-transform duration-[700ms] ease-in-out
                          motion-safe:group-hover:[transform:scale(1.08)]
                          motion-reduce:transition-none
                        "
                      />
                    </span>

                    <h3 className="mt-5 text-lg font-bold leading-snug tracking-tight text-slate-950">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {description}
                    </p>

                    <span
                      aria-hidden="true"
                      className="
                        mt-auto block w-full pt-5
                      "
                    >
                      <span
                        className="
                          block h-0.5 w-9 origin-left rounded-full
                          bg-emerald-500 [transform:scaleX(0)]
                          transition-transform duration-[700ms] ease-in-out
                          motion-safe:group-hover:[transform:scaleX(1)]
                          motion-reduce:transition-none
                        "
                      />
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default WhyKhelaro;