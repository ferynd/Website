'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { isNavActive } from '@/app/lib/navActive';

/* ------------------------------------------------------------ */
/* CONFIGURATION: navigation links & classes                    */
/* ------------------------------------------------------------ */
const navLinks = [
  { label: 'Games', href: '/games' },
  { label: 'Tools', href: '/tools' },
  { label: 'Trips', href: '/trips' },
  { label: 'Style Guide', href: '/style-guide' },
];

const linkBaseClass = 'transition-all duration-200 ease-in-out hover:text-text focus-ring';
const activeLinkClass = 'text-text font-medium';
const inactiveLinkClass = 'text-text-2';
const navShellClass =
  'sticky top-0 z-50 backdrop-blur-md bg-surface-2/80 border-b border-border shadow-sm';
const navBarClass = 'container-tight flex items-center justify-between py-2 sm:py-3';
const brandClass = 'text-base sm:text-lg font-semibold';

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className={navShellClass}>
      <nav className={navBarClass}>
        <Link href="/" className={`${brandClass} ${linkBaseClass}`}>
          JB
        </Link>
        {/* Plain button avoids Button component's py-4 (size="sm") bloating header height */}
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-border bg-transparent text-text hover:border-accent p-2 min-h-[44px] min-w-[44px] transition-all duration-200 ease-in-out"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <ul className="hidden md:flex gap-6">
          {navLinks.map((link) => {
            const isActive = isNavActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  className={`${linkBaseClass} ${isActive ? activeLinkClass : inactiveLinkClass}`}
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : isActive ? 'true' : undefined}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* max-h transition collapses height to zero when closed; scale-y-0 left height in DOM flow */}
      <div
        className={`md:hidden border-t border-border bg-surface-2 overflow-hidden transition-all duration-200 ease-in-out ${
          open ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <ul className="px-4 py-4 space-y-4">
          {navLinks.map((link) => {
            const isActive = isNavActive(pathname, link.href);
            return (
              <li key={link.href}>
                <Link
                  className={`block py-4 ${linkBaseClass} ${isActive ? activeLinkClass : inactiveLinkClass}`}
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : isActive ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
