import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import Cal, { getCalApi } from '@calcom/embed-react';
import { srConfig, booking, email, phone } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const NAMESPACE = 'intro-call';

const StyledBookingSection = styled.section`
  max-width: 1000px;

  .layout {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 24px;
    align-items: start;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }
  }

  .info {
    padding: 1.75rem 1.5rem;
    border-radius: var(--border-radius);
    background-color: var(--light-navy);
    box-shadow: 0 10px 30px -15px var(--navy-shadow);

    h3 {
      margin: 0 0 10px;
      color: var(--lightest-slate);
      font-size: var(--fz-xxl);
    }

    p {
      margin: 0 0 18px;
      font-size: var(--fz-md);
    }

    ul {
      ${({ theme }) => theme.mixins.fancyList};
      margin-bottom: 22px;
      font-size: var(--fz-md);
    }

    .open-link {
      font-size: var(--fz-sm);
    }

    .alt {
      padding-top: 16px;
      border-top: 1px solid var(--lightest-navy);
      font-size: var(--fz-sm);
    }
  }

  .calendar {
    min-height: 620px;
    border-radius: var(--border-radius);
    background-color: var(--light-navy);
    box-shadow: 0 10px 30px -15px var(--navy-shadow);
    overflow: hidden;

    @media (max-width: 480px) {
      min-height: 720px;
    }
  }

  .placeholder {
    ${({ theme }) => theme.mixins.flexCenter};
    height: 620px;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
  }
`;

const currentTheme = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
    ? 'light'
    : 'dark';

const Booking = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    setMounted(true);
    setTheme(currentTheme());
    if (!prefersReducedMotion) {
      sr.reveal(revealContainer.current, srConfig());
    }
  }, []);

  // Keep the calendar's colours in step with the site theme toggle
  useEffect(() => {
    if (!mounted) {
      return undefined;
    }
    let cancelled = false;
    const apply = async mode => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (cancelled) {
        return;
      }
      cal('ui', {
        theme: mode,
        hideEventTypeDetails: false,
        layout: 'month_view',
        cssVarsPerTheme: {
          light: { 'cal-brand': '#0b8a7a' },
          dark: { 'cal-brand': '#64ffda' },
        },
      });
    };
    apply(theme);
    const onTheme = e => {
      setTheme(e.detail);
      apply(e.detail);
    };
    window.addEventListener('themechange', onTheme);
    return () => {
      cancelled = true;
      window.removeEventListener('themechange', onTheme);
    };
  }, [mounted]);

  const bookingUrl = `https://cal.com/${booking.calLink}`;
  const whatsapp = `https://wa.me/${phone.replace(/\D/g, '')}`;

  return (
    <StyledBookingSection id="book" ref={revealContainer}>
      <h2 className="numbered-heading">Book a Call</h2>

      <div className="layout">
        <div className="info">
          <h3>Let’s talk about your project</h3>
          <p>
            Pick a time that suits you. You’ll get a calendar invite with a Google Meet link
            straight away.
          </p>
          <ul>
            <li>{booking.durationLabel}</li>
            <li>{booking.availabilityLabel}</li>
            <li>New builds, QA &amp; testing, or a site rescue</li>
          </ul>
          <p className="open-link">
            <a className="inline-link" href={bookingUrl} target="_blank" rel="noopener noreferrer">
              Open the booking page in a new tab
            </a>
          </p>
          <p className="alt">
            Prefer to write? <a href={`mailto:${email}`}>Email me</a> or{' '}
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              message me on WhatsApp
            </a>
            .
          </p>
        </div>

        <div className="calendar">
          {mounted ? (
            <Cal
              namespace={NAMESPACE}
              calLink={booking.calLink}
              style={{ width: '100%', height: '100%', overflow: 'auto' }}
              config={{ layout: 'month_view', theme }}
            />
          ) : (
            <div className="placeholder">Loading calendar…</div>
          )}
        </div>
      </div>
    </StyledBookingSection>
  );
};

export default Booking;
