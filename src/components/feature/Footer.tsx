import { Link } from 'react-router-dom';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const footerSections: FooterSection[] = [
  {
    title: 'Product',
    links: [
      { label: 'AI Receptionist', href: '/ai-receptionist' },
      { label: 'Garage Management', href: '/garage-management' },
      { label: 'Workshop', href: '/workshop' },
      { label: 'Parts & Stock', href: '/parts-stock' },
      { label: 'Payments', href: '/payments' },
      { label: 'Customer Portal', href: '/customer-portal' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/support' },
      { label: 'Book a Demo', href: '/demo' },
      { label: 'Support', href: '/support' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Cookies', href: '/cookies' },
      { label: 'Data Processing', href: '/privacy' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Garage Login', href: '/login' },
      { label: 'Customer Login', href: '/customer-login' },
      { label: 'Staff Login', href: '/staff-login' },
    ],
  },
];

const socialLinks = [
  { icon: 'ri-facebook-fill', label: 'Facebook', href: '#' },
  { icon: 'ri-twitter-x-line', label: 'X (Twitter)', href: '#' },
  { icon: 'ri-linkedin-fill', label: 'LinkedIn', href: '#' },
  { icon: 'ri-instagram-line', label: 'Instagram', href: '#' },
];

export default function Footer() {
  return (
    <footer className="bg-background-100 border-t border-background-200">
      <div className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2 sm:col-span-1 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4" aria-label="GarageFlow Home">
              <div className="w-9 h-9 flex items-center justify-center bg-primary-500 rounded-lg">
                <i className="ri-tools-fill text-background-50 text-lg"></i>
              </div>
              <span className="font-heading text-lg font-bold text-foreground-950">
                GarageFlow
              </span>
            </Link>
            <p className="text-sm text-foreground-600 leading-relaxed mb-5 max-w-xs">
              The AI operating system for independent garages. Workshop bookings, digital job
              cards, customer records, and more — all in one practical platform.
            </p>
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="w-9 h-9 flex items-center justify-center rounded-md text-foreground-500 hover:text-foreground-800 hover:bg-background-200 transition-colors"
                  aria-label={social.label}
                >
                  <i className={`${social.icon} text-base`}></i>
                </a>
              ))}
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-foreground-900 mb-3 font-heading tracking-tight">
                {section.title}
              </h4>
              <ul className="space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-foreground-600 hover:text-foreground-900 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-background-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-foreground-500">
            &copy; {new Date().getFullYear()} GarageFlow. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-sm text-foreground-500 hover:text-foreground-700 transition-colors"
              rel="nofollow"
            >
              Status
            </a>
            <Link
              to="/privacy"
              className="text-sm text-foreground-500 hover:text-foreground-700 transition-colors"
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className="text-sm text-foreground-500 hover:text-foreground-700 transition-colors"
            >
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}