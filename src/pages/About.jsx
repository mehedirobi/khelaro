import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  Clock3,
  Users,
  Target,
  Zap,
  Check,
  CalendarDays,
  Trophy,
  Sparkles,
  Layers3,
  CircleCheck,
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "Discover nearby turfs",
    description:
      "Explore sports turfs across Dhaka and find a venue that matches your location, sport, and preferences.",
  },
  {
    icon: CalendarDays,
    title: "Book with ease",
    description:
      "Find a suitable date and time slot, review the details, and reserve your next game in a few simple steps.",
  },
  {
    icon: ShieldCheck,
    title: "Clear booking details",
    description:
      "Make more confident decisions with accessible turf information, pricing, and reservation details.",
  },
];

const audiences = [
  {
    icon: Users,
    label: "For players",
    title: "More playing, less planning.",
    description:
      "Discover venues, compare options, and organize your next match without endless calls and messages.",
    className: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Target,
    label: "For turf owners",
    title: "A simpler way to manage.",
    description:
      "Bring turf listings, booking schedules, and reservations together in one organized workspace.",
    className: "bg-sky-50 text-sky-700",
  },
];

const values = [
  "Simple and transparent booking",
  "Verified turf listings",
  "Clear pricing and availability",
  "A better experience for players and owners",
];

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10";
const sectionSpace = "py-16 sm:py-20 lg:py-28";
const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-4";

const Reveal = ({ children, className = "", delay = 0 }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
};

const SectionLabel = ({ children, light = false }) => (
  <p
    className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${
      light ? "text-emerald-300" : "text-emerald-700"
    }`}
  >
    <span
      className={`h-1.5 w-5 rounded-full ${
        light ? "bg-emerald-300" : "bg-emerald-500"
      }`}
    />
    {children}
  </p>
);

const PrimaryLink = ({ children, to = "/turfs" }) => (
  <Link
    to={to}
    className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition-[background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg motion-reduce:transform-none ${focusStyle}`}
  >
    {children}
    <ArrowRight
      size={17}
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
    />
  </Link>
);

const BookingPreview = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[490px] px-2 pb-5 pt-4 sm:px-5"
    >
      <div className="absolute inset-8 rounded-[3rem] bg-emerald-400/20 blur-3xl" />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="relative overflow-hidden rounded-[2rem] border border-emerald-200/70 bg-[#103b30] p-5 shadow-2xl shadow-emerald-950/15 sm:p-7"
      >
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-400/15 blur-2xl" />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
              <Layers3 size={18} />
            </span>
            Khelaro
          </div>
          <span className="rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200">
            Experience
          </span>
        </div>

        {/* Decorative pitch illustration */}
        <div className="relative my-6 overflow-hidden rounded-2xl border border-emerald-300/20 bg-[#20764d] p-4 sm:p-6">
          <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0px,transparent_35px,rgba(255,255,255,0.045)_35px,rgba(255,255,255,0.045)_70px)]" />
          <div className="relative aspect-[1.65] rounded-sm border-2 border-white/60">
            <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/60" />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[23%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/60" />
            <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/70" />
            <div className="absolute inset-y-[22%] left-0 w-[17%] border-y-2 border-r-2 border-white/60" />
            <div className="absolute inset-y-[22%] right-0 w-[17%] border-y-2 border-l-2 border-white/60" />
            <div className="absolute inset-y-[37%] left-0 w-[7%] border-y-2 border-r-2 border-white/60" />
            <div className="absolute inset-y-[37%] right-0 w-[7%] border-y-2 border-l-2 border-white/60" />
          </div>
        </div>

        <div className="relative space-y-3">
          {[
            { icon: MapPin, text: "Discover a turf" },
            { icon: Clock3, text: "Choose your slot" },
            { icon: Trophy, text: "Get ready to play" },
          ].map(({ icon: Icon, text }, index) => (
            <div
              key={text}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-300/15 text-emerald-200">
                <Icon size={18} />
              </span>
              <span className="flex-1 text-sm font-medium text-white">
                {text}
              </span>
              <span className="text-xs font-semibold text-emerald-300">
                0{index + 1}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

const About = () => {
  return (
    <main className="overflow-hidden bg-white text-slate-900 antialiased">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-emerald-100/70 bg-[#f3faf6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-0 -z-10 h-80 w-80 rounded-full bg-lime-100/70 blur-3xl"
        />

        <div
          className={`${container} grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-24`}
        >
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-semibold text-emerald-800">
                <Sparkles size={15} aria-hidden="true" />
                About Khelaro
              </span>

              <h1 className="mt-6 text-[clamp(2.5rem,5.3vw,4.8rem)] font-bold leading-[1.06] tracking-[-0.055em] text-slate-950">
                Your next game,
                <span className="block text-emerald-700">
                  starts here.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Khelaro brings turf discovery and booking together
                for sports lovers in Dhaka. Find the right venue,
                check availability, and get back to playing.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <PrimaryLink>Explore Turfs</PrimaryLink>

                <Link
                  to="/contact"
                  className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors duration-300 hover:border-emerald-200 hover:text-emerald-700 ${focusStyle}`}
                >
                  Get in Touch
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          <BookingPreview />
        </div>
      </section>

      {/* Mission */}
      <section className={`${container} ${sectionSpace}`}>
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <SectionLabel>Our mission</SectionLabel>

            <h2 className="mt-4 text-3xl font-bold leading-[1.15] tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-5xl">
              Less searching.
              <span className="block text-emerald-700">
                More playing.
              </span>
            </h2>

            <p className="mt-5 text-base leading-7 text-slate-600">
              Finding a sports turf should not mean endless calls,
              messages, or uncertainty about available slots.
              Khelaro aims to make the entire process simpler.
            </p>

            <p className="mt-4 text-base leading-7 text-slate-600">
              Our goal is to connect players and turf owners through
              a reliable, easy-to-use platform that makes booking
              and managing games more convenient.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {audiences.map((item, index) => {
              const Icon = item.icon;

              return (
                <Reveal
                  key={item.label}
                  delay={index * 0.1}
                  className="h-full"
                >
                  <article className="group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-900/5 motion-reduce:transform-none">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.className}`}
                    >
                      <Icon size={23} aria-hidden="true" />
                    </span>

                    <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-500">
                      {item.label}
                    </p>

                    <h3 className="mt-2 text-xl font-bold leading-snug tracking-tight">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform features */}
      <section className="border-y border-slate-100 bg-slate-50/80">
        <div className={`${container} ${sectionSpace}`}>
          <Reveal className="max-w-2xl">
            <SectionLabel>Why Khelaro</SectionLabel>

            <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-slate-950 sm:text-4xl lg:text-5xl">
              Built around your game.
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-600">
              From discovering a venue to choosing a time slot,
              every step is designed to make booking easier.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <Reveal
                  key={feature.title}
                  delay={index * 0.09}
                  className="h-full"
                >
                  <article className="group flex h-full flex-col rounded-3xl border border-slate-200/80 bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-slate-900/5 sm:p-8 motion-reduce:transform-none">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition-colors duration-300 group-hover:bg-emerald-100">
                        <Icon size={23} aria-hidden="true" />
                      </span>

                      <span className="text-sm font-semibold tabular-nums text-slate-400">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="mt-7 text-xl font-bold tracking-tight">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {feature.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className={`${container} ${sectionSpace}`}>
        <Reveal>
          <div className="grid gap-8 rounded-[2rem] border border-emerald-100 bg-[#f1f9f4] p-6 sm:p-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16 lg:p-14">
            <div>
              <SectionLabel>What we believe</SectionLabel>

              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl">
                Convenience and clarity at every step.
              </h2>

              <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
                We are building Khelaro around transparent
                information, straightforward booking, and a better
                experience for everyone involved.
              </p>
            </div>

            <ul className="grid gap-3">
              {values.map((value) => (
                <li
                  key={value}
                  className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white/85 px-4 py-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check size={17} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold leading-6 text-slate-700 sm:text-base">
                    {value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="relative isolate overflow-hidden bg-[#103b30]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl"
        />

        <div
          className={`${container} flex flex-col items-start justify-between gap-7 py-14 sm:py-16 lg:flex-row lg:items-center lg:py-20`}
        >
          <Reveal>
            <div className="max-w-2xl">
              <SectionLabel light>Get started</SectionLabel>

              <h2 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
                Ready for your next game?
              </h2>

              <p className="mt-3 text-base leading-7 text-emerald-100/85">
                Explore sports turfs across Dhaka and find a
                venue for your next session.
              </p>
            </div>
          </Reveal>

          <Link
            to="/turfs"
            className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-emerald-900 motion-reduce:transform-none sm:w-auto"
          >
            Find a Turf
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
            />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default About;