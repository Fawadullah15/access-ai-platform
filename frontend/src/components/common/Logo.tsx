import React from 'react';
import { Link, useInRouterContext } from 'react-router-dom';

export interface LogoProps {
  light?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ light = false, className = '' }) => {
  const inRouter = useInRouterContext();

  const content = (
    <>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="logoG" x1="0" x2="1">
            <stop stopColor="#16d4c1" />
            <stop offset=".52" stopColor="#0879f9" />
            <stop offset="1" stopColor="#a63df2" />
          </linearGradient>
        </defs>
        <path
          d="M5 34 17 6a3.2 3.2 0 0 1 5.9.1L35 34h-9l-6.2-15L14 34Z"
          fill="url(#logoG)"
        />
        <path d="m15.7 28 8.6-7 4 9.2Z" fill="#0b1b43" opacity=".7" />
      </svg>
      <span>
        <strong>AccessAI</strong>
        <small>Every Opportunity, Within Everyone's Reach.</small>
      </span>
    </>
  );

  if (inRouter) {
    return (
      <Link
        to="/"
        className={`logo ${light ? 'light' : ''} ${className}`}
        aria-label="AccessAI home"
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href="/"
      className={`logo ${light ? 'light' : ''} ${className}`}
      aria-label="AccessAI home"
    >
      {content}
    </a>
  );
};
