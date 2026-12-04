import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const LEGAL_LINKS = [
  { to: '/about', label: 'ABOUT' },
  { to: '/privacy', label: 'PRIVACY' },
  { to: '/terms', label: 'TERMS' },
  { to: '/contact', label: 'CONTACT' },
];

export const LegalLinks: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Informasi dan kebijakan"
      className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono-meta text-[10px] font-semibold uppercase tracking-wider text-[#252936]/75 ${className}`}
    >
      {LEGAL_LINKS.map((item, idx) => {
        const active = pathname === item.to;
        return (
          <React.Fragment key={item.to}>
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#252936]/35">
                •
              </span>
            )}
            <Link
              to={item.to}
              className={`hover:text-[#252936] underline-offset-2 transition-colors ${
                active ? 'text-[#252936] underline font-bold' : 'hover:underline'
              }`}
            >
              {item.label}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
