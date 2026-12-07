import {
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Impact", href: "/impact" },
  { label: "Events", href: "/events" },
  { label: "nGreenArmy", href: "/ngreen-army" },
  { label: "Contact", href: "/contact" },
];

const getInvolved = [
  { label: "Join the movement", href: "/join-us" },
  { label: "Partner with us", href: "/partner-with-us" },
  { label: "Join our team", href: "/join-our-team" },
  { label: "Green Passport", href: "/green-passport" },
  { label: "Sign in", href: "/green-passport/login" },
];

const socials = [
  {
    label: "YouTube",
    href: "https://www.youtube.com/watch?v=ZNFDU8b6b0Y",
    Icon: Youtube,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ngreentech_org/",
    Icon: Instagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/ngreen-tech",
    Icon: Linkedin,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/917730041280",
    Icon: MessageCircle,
  },
];

const Footer = () => {
  return (
    <footer className="relative bg-[#0C1812] text-white">
      {/* Brand accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary to-[#1D7CBF]" />

      <div className="container pt-12 md:pt-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              aria-label="nGreenTech home"
              className="relative block h-16 w-48"
            >
              <Image
                src="/images/logo/Ngreen-logo.png"
                alt="nGreenTech"
                fill
                sizes="192px"
                className="object-contain object-left brightness-0 invert"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              A youth-led climate movement founded by children. We design
              regenerative learning experiences, climate leadership journeys and
              circular economy pilots with schools, cities and enterprises.
            </p>
            <ul className="mt-6 flex gap-2.5">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-primary hover:bg-primary hover:text-white"
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Navigation
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              {navigation.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get involved */}
          <nav aria-label="Get involved">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Get involved
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              {getInvolved.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
              Contact
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-white/80">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                Bengaluru, India
              </li>
              <li className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <a
                  href="tel:+917730041280"
                  className="transition hover:text-white"
                >
                  +91 77300 41280
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <a
                  href="mailto:ngreentech2025@gmail.com"
                  className="break-all transition hover:text-white"
                >
                  ngreentech2025@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} nGreenTech. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>A company registered under Section 8 of the Companies Act, 2013.</span>
            <Link href="/privacy" className="transition hover:text-white">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
