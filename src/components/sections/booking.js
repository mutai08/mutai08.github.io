import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import Cal, { getCalApi } from '@calcom/embed-react';
import { srConfig, booking, email, phone } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const NAMESPACE = 'intro-call';

// Cal.com only switches to its compact side-by-side (month | times) layout when the
// iframe is wide. Below this width it stacks giant day cells over a very long list of
// times, so narrower screens get a compact card that opens Cal in a modal instead.
const INLINE_MIN_WIDTH = 860;

const StyledBookingSection = styled.section`
  max-width: 1000px;

  .intro {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    gap: 24px;
    align-items: center;
    margin-bottom: 24px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      gap: 16px;
    }

    h3 {
      margin: 0 0 8px;
      color: var(--lightest-slate);
      font-size: clamp(22px, 3vw, 28px);
    }

    p {
      margin: 0;
      font-size: var(--fz-lg);
    }
  }

  .facts {
    ${({ theme }) => theme.mixins.resetList};
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: flex-end;

    @media (max-width: 768px) {
      justify-content: flex-start;
    }

    li {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border: 1px solid var(--lightest-navy);
      border-radius: 999px;
      color: var(--light-slate);
      font-family: var(--font-mono);
      font-size: var(--fz-xxs);

      svg {
        width: 14px;
        height: 14px;
        color: var(--green);
      }
    }
  }

  .calendar {
    position: relative;
    border: 1px solid var(--lightest-navy);
    border-radius: 12px;
    background-color: var(--light-navy);
    box-shadow: 0 10px 30px -15px var(--navy-shadow);
    overflow: hidden;
  }

  .inline {
    min-height: 560px;
  }

  .placeholder {
    ${({ theme }) => theme.mixins.flexCenter};
    min-height: 560px;
    color: var(--slate);
    font-family: var(--font-mono);
    font-size: var(--fz-sm);
  }

  .compact {
    padding: 24px;
    text-align: center;

    .when {
      margin: 0 0 6px;
      color: var(--lightest-slate);
      font-size: var(--fz-xl);
    }

    .sub {
      margin: 0 0 20px;
      color: var(--slate);
      font-size: var(--fz-md);
    }

    button {
      ${({ theme }) => theme.mixins.bigButton};
      width: 100%;
      max-width: 340px;
      background-color: var(--green);
      color: var(--navy);
      font-weight: 600;

      &:hover,
      &:focus-visible {
        background-color: var(--green);
        color: var(--navy);
        box-shadow: 0 8px 24px -8px var(--green);
      }
    }
  }

  .alt {
    margin: 16px 0 0;
    text-align: center;
    font-size: var(--fz-sm);
    color: var(--slate);

    a {
      ${({ theme }) => theme.mixins.inlineLink};
    }
  }
`;

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
const VideoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="6" width="13" height="12" rx="2" />
    <path d="m16 10 5-3v10l-5-3" />
  </svg>
);
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

const currentTheme = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
    ? 'light'
    : 'dark';

const uiConfig = mode => ({
  theme: mode,
  hideEventTypeDetails: true,
  layout: 'month_view',
  cssVarsPerTheme: {
    light: { 'cal-brand': '#0b8a7a' },
    dark: { 'cal-brand': '#64ffda' },
  },
});

const Booking = () => {
  const revealContainer = useRef(null);
  const calendarRef = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [wide, setWide] = useState(null);

  useEffect(() => {
    setMounted(true);
    setTheme(currentTheme());
    if (!prefersReducedMotion) {
      sr.reveal(revealContainer.current, srConfig());
    }
  }, []);

  // Decide inline vs. compact from the real width available to the calendar
  useEffect(() => {
    if (!mounted || !calendarRef.current) {
      return undefined;
    }
    const measure = () => setWide(calendarRef.current.offsetWidth >= INLINE_MIN_WIDTH);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(calendarRef.current);
    return () => ro.disconnect();
  }, [mounted]);

  // Initialise Cal (used by both the inline view and the modal) and follow the theme toggle
  useEffect(() => {
    if (!mounted) {
      return undefined;
    }
    let cancelled = false;
    const apply = async mode => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      if (!cancelled) {
        cal('ui', uiConfig(mode));
      }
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

      <div className="intro">
        <div>
          <h3>Let’s talk about your project</h3>
          <p>
            Pick a slot and you’ll get a calendar invite with a Google Meet link straight away. New
            builds, QA &amp; testing, or rescuing a site that’s giving you trouble.
          </p>
        </div>
        <ul className="facts">
          <li>
            <ClockIcon />
            {booking.durationLabel}
          </li>
          <li>
            <CalendarIcon />
            {booking.availabilityLabel}
          </li>
          <li>
            <VideoIcon />
            Free, no obligation
          </li>
        </ul>
      </div>

      <div className="calendar" ref={calendarRef}>
        {(!mounted || wide === null) && <div className="placeholder">Loading calendar…</div>}

        {mounted && wide === true && (
          <div className="inline">
            <Cal
              namespace={NAMESPACE}
              calLink={booking.calLink}
              style={{ width: '100%', height: '100%' }}
              config={{ layout: 'month_view', theme }}
            />
          </div>
        )}

        {mounted && wide === false && (
          <div className="compact">
            <p className="when">Free 15-minute intro call</p>
            <p className="sub">See open times and book in under a minute.</p>
            <button
              type="button"
              data-cal-namespace={NAMESPACE}
              data-cal-link={booking.calLink}
              data-cal-config={JSON.stringify({ layout: 'month_view', theme })}>
              Choose a time
            </button>
          </div>
        )}
      </div>

      <p className="alt">
        Calendar not loading?{' '}
        <a href={bookingUrl} target="_blank" rel="noopener noreferrer">
          Book on cal.com
        </a>
        , <a href={`mailto:${email}`}>email me</a> or{' '}
        <a href={whatsapp} target="_blank" rel="noopener noreferrer">
          message me on WhatsApp
        </a>
        .
      </p>
    </StyledBookingSection>
  );
};

export default Booking;
