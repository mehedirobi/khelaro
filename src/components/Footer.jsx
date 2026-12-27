import { Link } from "react-router-dom";
import {
  ArrowRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import Logo from "./Logo";

const platformLinks = [
  { name: "Find a Turf", path: "/turfs" },
  { name: "How It Works", path: "/about" },
  { name: "Become a Turf Owner", path: "/register?role=owner" },
  { name: "Contact Us", path: "/contact" },
];

const supportLinks = [
  { name: "Help Center", path: "/help" },
  { name: "Terms & Conditions", path: "/terms" },
  { name: "Privacy Policy", path: "/privacy" },
  { name: "Refund Policy", path: "/refund" },
];

const contactInfo = [
  {
    icon: MapPin,
    label: "Dhaka, Bangladesh",
  },
  {
    icon: Mail,
    label: "support@khelaro.com",
    href: "mailto:support@khelaro.com",
  },
  {
    icon: Phone,
    label: "+880 1336 458100",
    href: "tel:+8801336458100",
  },
];

const focusClass =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-400";

const linkClass = `inline-block rounded-sm text-sm leading-6
  text-[#C4D5CB] transition-colors duration-200
  hover:text-white motion-reduce:transition-none ${focusClass}`;

const headingClass =
  "text-base font-semibold tracking-tight text-white";

function FooterLinks({ title, links }) {
  return (
    <nav aria-label={`Footer ${title}`}>
      <h2 className={headingClass}>{title}</h2>

      <ul className="mt-5 space-y-3">
        {links.map(({ name, path }) => (
          <li key={path}>
            <Link to={path} className={linkClass}>
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterContact() {
  return (
    <section aria-labelledby="footer-contact-heading">
      <h2 id="footer-contact-heading" className={headingClass}>
        Get in touch
      </h2>

      <ul className="mt-5 space-y-3">
        {contactInfo.map(({ icon: Icon, label, href }) => (
          <li key={label} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center
                rounded-xl border border-white/10 bg-white/5 text-green-300"
            >
              <Icon size={17} strokeWidth={1.8} />
            </span>

            {href ? (
              <a href={href} className={`${linkClass} break-words`}>
                {label}
              </a>
            ) : (
              <span className="text-sm leading-6 text-[#C4D5CB]">
                {label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#102B20] text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div
          className="grid grid-cols-1 gap-x-8 gap-y-10 py-12
            min-[480px]:grid-cols-2
            lg:grid-cols-[1.5fr_0.8fr_1fr_1.2fr] lg:py-16"
        >
          {/* Brand */}
          <div className="min-[480px]:col-span-2 lg:col-span-1">
            <Link
              to="/"
              aria-label="Khelaro home"
              className={`inline-flex rounded-xl ${focusClass}`}
            >
              <Logo light />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#C4D5CB]">
              Discover and book sports turfs across Dhaka. Find a venue
              that fits your team and your schedule.
            </p>

            <Link
              to="/turfs"
              className={`group mt-5 inline-flex min-h-11 items-center gap-2
                rounded-full bg-green-400 px-5 py-2.5 text-sm font-semibold
                text-[#102B20] transition-colors duration-200
                hover:bg-green-300 motion-reduce:transition-none ${focusClass}`}
            >
              Explore turfs

              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-200 ease-out
                  group-hover:translate-x-1 group-focus-visible:translate-x-1
                  motion-reduce:transform-none motion-reduce:transition-none"
              />
            </Link>
          </div>

          <FooterLinks title="Platform" links={platformLinks} />
          <FooterLinks title="Support" links={supportLinks} />

          <div className="min-[480px]:col-span-2 lg:col-span-1">
            <FooterContact />
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col gap-2 border-t border-white/15 py-5
            sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs leading-5 text-[#C4D5CB]">
            © {new Date().getFullYear()} Khelaro. All rights reserved.
          </p>

          <p className="text-xs leading-5 text-[#C4D5CB]">
            Built for players. Made for the game.
          </p>
        </div>
      </div>
    </footer>
  );
}