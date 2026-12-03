import React, { useEffect, useState } from 'react';
import styled from 'styled-components';

const StyledToggle = styled.button`
  ${({ theme }) => theme.mixins.flexCenter};
  width: 38px;
  height: 38px;
  margin-left: 12px;
  padding: 0;
  border: 1px solid var(--lightest-navy);
  border-radius: 50%;
  background: transparent;
  color: var(--green);
  cursor: pointer;
  transition: var(--transition);

  &:hover,
  &:focus-visible {
    border-color: var(--green);
    background-color: var(--green-tint);
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const getCurrent = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
    ? 'light'
    : 'dark';

const ThemeToggle = () => {
  const [mode, setMode] = useState('dark');

  useEffect(() => setMode(getCurrent()), []);

  const toggle = () => {
    const next = mode === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (e) {
      // storage unavailable (private mode) — theme still switches for this visit
    }
    setMode(next);
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
  };

  const label = mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <StyledToggle type="button" onClick={toggle} aria-label={label} title={label}>
      {mode === 'light' ? <Moon /> : <Sun />}
    </StyledToggle>
  );
};

export default ThemeToggle;
