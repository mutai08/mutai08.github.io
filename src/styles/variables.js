import { css } from 'styled-components';

const variables = css`
  :root {
    --dark-navy: #020c1b;
    --navy: #0a192f;
    --light-navy: #112240;
    --lightest-navy: #233554;
    --navy-shadow: rgba(2, 12, 27, 0.7);
    --dark-slate: #495670;
    --slate: #8892b0;
    --light-slate: #a8b2d1;
    --lightest-slate: #ccd6f6;
    --white: #e6f1ff;
    --green: #64ffda;
    --green-tint: rgba(100, 255, 218, 0.1);
    --pink: #f57dff;
    --blue: #57cbff;
    --nav-bg: rgba(10, 25, 47, 0.85);

    --font-sans: 'Calibre', 'Inter', 'San Francisco', 'SF Pro Text', -apple-system, system-ui,
      sans-serif;
    --font-mono: 'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace;

    --fz-xxs: 12px;
    --fz-xs: 13px;
    --fz-sm: 14px;
    --fz-md: 16px;
    --fz-lg: 18px;
    --fz-xl: 20px;
    --fz-xxl: 22px;
    --fz-heading: 32px;

    --border-radius: 4px;
    --nav-height: 100px;
    --nav-scroll-height: 70px;

    --tab-height: 42px;
    --tab-width: 190px;

    --easing: cubic-bezier(0.645, 0.045, 0.355, 1);
    --transition: all 0.25s cubic-bezier(0.645, 0.045, 0.355, 1);

    --hamburger-width: 30px;

    --ham-before: top 0.1s ease-in 0.25s, opacity 0.1s ease-in;
    --ham-before-active: top 0.1s ease-out, opacity 0.1s ease-out 0.12s;
    --ham-after: bottom 0.1s ease-in 0.25s, transform 0.22s cubic-bezier(0.55, 0.055, 0.675, 0.19);
    --ham-after-active: bottom 0.1s ease-out,
      transform 0.22s cubic-bezier(0.215, 0.61, 0.355, 1) 0.12s;
  }

  /* Light theme: same variable names, so every component switches automatically */
  html[data-theme="light"] {
    --dark-navy: #e8edf4;
    --navy: #f7f9fc;
    --light-navy: #ffffff;
    --lightest-navy: #d5dde8;
    --navy-shadow: rgba(15, 23, 42, 0.12);
    --dark-slate: #94a3b8;
    --slate: #4b5872;
    --light-slate: #334155;
    --lightest-slate: #0f1b2d;
    --white: #0f1b2d;
    --green: #0b8a7a;
    --green-tint: rgba(11, 138, 122, 0.1);
    --pink: #c026d3;
    --blue: #0369a1;
    --nav-bg: rgba(247, 249, 252, 0.88);
  }

  html[data-theme="light"] .project-image .img,
  html[data-theme="light"] .wrapper .img {
    mix-blend-mode: normal !important;
    filter: none !important;
    box-shadow: 0 10px 30px -15px var(--navy-shadow);
  }
  html[data-theme="light"] .project-image a:before,
  html[data-theme="light"] .wrapper:before {
    display: none;
  }

  html {
    transition: background-color 0.25s ease;
  }
`;

export default variables;
