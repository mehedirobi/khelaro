import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";

const SUPPORT_EMAIL = "support@khelaro.com";

const contactInfo = [
  {
    icon: Mail,
    label: "Email address",
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
  },
  {
    icon: Phone,
    label: "Phone number",
    value: "+8801336458100",
    href: "tel:+8801336458100",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Dhaka, Bangladesh",
  },
  {
    icon: Clock3,
    label: "Support hours",
    value: "Sat – Thu, 9:00 AM – 8:00 PM",
  },
];

const subjects = [
  { value: "booking", label: "Booking Support" },
  { value: "owner", label: "Become a Turf Owner" },
  { value: "payment", label: "Payment Issue" },
  { value: "technical", label: "Technical Issue" },
  { value: "other", label: "Other" },
];

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10";
const focusStyle =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-4";
const inputStyle =
  "w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 text-base text-slate-900 outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 sm:text-sm";
const labelStyle = "mb-2 block text-sm font-semibold text-slate-700";

const emptyForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [draftUrl, setDraftUrl] = useState("");
  const formRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
    setDraftUrl("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    const subject = subjects.find((item) => item.value === form.subject);

    if (!name || !email || !subject || message.length < 10) {
      setError("Complete all fields and enter a message of at least 10 characters.");
      return;
    }

    const emailSubject = `Khelaro Support - ${subject.label}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject.label}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const url =
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(emailSubject)}` +
      `&body=${encodeURIComponent(body)}`;

    setError("");
    setDraftUrl(url);
    window.location.href = url;
  };

  return (
    <main className="bg-white text-slate-900 antialiased">
      {/* Hero */}
      <section className="relative isolate overflow-hidden border-b border-emerald-100 bg-[#f3faf6]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-emerald-200/50 blur-3xl"
        />
        <div className={`${container} py-14 sm:py-20 lg:py-24`}>
          <Reveal className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-semibold text-emerald-800">
              <MessageSquare size={15} aria-hidden="true" />
              Contact Khelaro
            </p>
            <h1 className="mt-6 text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[1.08] tracking-[-0.05em] text-slate-950">
              How can we <span className="text-emerald-700">help?</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Have a question about a booking, payment, or joining as a turf
              owner? Send us a message or reach out directly.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Contact form and information */}
      <section className={`${container} py-12 sm:py-16 lg:py-24`}>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-10">
          <Reveal className="order-2 lg:order-1" delay={0.08}>
            <aside className="rounded-[1.75rem] border border-emerald-100 bg-[#f1f9f4] p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Get in touch
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Contact information
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                For booking assistance or turf owner enquiries, use the
                contact details below.
              </p>

              <div className="mt-7 space-y-3">
                {contactInfo.map(({ icon: Icon, label, value, href }) => {
                  const content = (
                    <>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-medium text-slate-500">
                          {label}
                        </span>
                        <span className="mt-1 block break-words text-sm font-semibold leading-6 text-slate-800">
                          {value}
                        </span>
                      </span>
                      {href && (
                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-emerald-700 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
                        />
                      )}
                    </>
                  );

                  const row =
                    "group flex items-center gap-3 rounded-2xl border border-emerald-100 bg-white/90 p-4";

                  return href ? (
                    <a
                      key={label}
                      href={href}
                      className={`${row} transition-[border-color,box-shadow] duration-300 hover:border-emerald-300 hover:shadow-sm ${focusStyle}`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={label} className={row}>
                      {content}
                    </div>
                  );
                })}
              </div>
            </aside>
          </Reveal>

          <Reveal className="order-1 min-w-0 lg:order-2">
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/[0.04] sm:p-9 lg:p-10">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                    Send us a message
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Fill in the details to prepare an email to our support team.
                  </p>
                </div>
                <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 sm:flex">
                  <Send size={21} aria-hidden="true" />
                </span>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="contact-name" className={labelStyle}>
                      Full name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className={`${inputStyle} h-12`}
                    />
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="contact-email" className={labelStyle}>
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={`${inputStyle} h-12`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={labelStyle}>
                    Subject
                  </label>
                  <select
                    id="contact-subject"
                    name="subject"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    className={`${inputStyle} h-12`}
                  >
                    <option value="" disabled>
                      Select a subject
                    </option>
                    {subjects.map(({ value, label }) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelStyle}>
                    Your message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={6}
                    minLength={10}
                    maxLength={3000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help..."
                    className={`${inputStyle} min-h-36 resize-y py-3 leading-6`}
                  />
                  <p className="mt-1 text-right text-xs tabular-nums text-slate-500">
                    {form.message.length}/3000
                  </p>
                </div>

                {error && (
                  <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-emerald-700 ${focusStyle}`}
                >
                  Open email draft
                  <Send
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
                  />
                </motion.button>

                <p className="text-center text-xs leading-5 text-slate-500">
                  Your email app will open with the message. Review it and
                  press Send there.
                </p>

                {draftUrl && (
                  <div
                    role="status"
                    className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        size={20}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-emerald-700"
                      />
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          Email draft prepared
                        </p>
                        <p className="mt-1 text-sm leading-6 text-emerald-800">
                          If your email app did not open, try again below.
                          Your form details are still here.
                        </p>
                        <a
                          href={draftUrl}
                          className={`mt-2 inline-flex rounded text-sm font-semibold text-emerald-800 underline underline-offset-4 ${focusStyle}`}
                        >
                          Open draft again
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Help center */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className={`${container} py-12 sm:py-16`}>
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                  Looking for quick answers?
                </h2>
                <p className="mt-2 text-base leading-7 text-slate-600">
                  Visit the help center for information about using Khelaro.
                </p>
              </div>
              <Link
                to="/help"
                className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-6 py-3 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 sm:w-auto ${focusStyle}`}
              >
                Visit Help Center
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

export default Contact;