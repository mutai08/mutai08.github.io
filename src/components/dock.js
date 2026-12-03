import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { socialMedia, email, whatsappLink } from '@config';
import { Icon } from '@components/icons';

// Floating bottom bar that replaces v4's fixed left/right side columns.
// Socials + copy-email + the primary "Book a call" action, always one tap away.
const StyledDock = styled.div`
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 6px 6px 10px;
  border: 1px solid var(--lightest-navy);
  border-radius: 999px;
  background-color: var(--nav-bg);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px -10px var(--navy-shadow);
  transform: translate(-50%, ${({ $hidden }) => ($hidden ? '140%' : '0')});
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  transition: transform 0.35s var(--easing), opacity 0.35s var(--easing);

  @media (max-width: 600px) {
    left: 12px;
    right: 12px;
    bottom: calc(10px + env(safe-area-inset-bottom));
    justify-content: space-between;
    transform: translateY(${({ $hidden }) => ($hidden ? '140%' : '0')});
  }

  ul {
    ${({ theme }) => theme.mixins.resetList};
    display: flex;
    align-items: center;
  }

  .icon-link {
    ${({ theme }) => theme.mixins.flexCenter};
    width: 38px;
    height: 38px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--light-slate);
    cursor: pointer;
    transition: var(--transition);

    &:hover,
    &:focus-visible {
      color: var(--green);
      background-color: var(--green-tint);
      transform: translateY(-2px);
    }

    svg {
      width: 18px;
      height: 18px;
    }
  }

  .hide-sm {
    @media (max-width: 600px) {
      display: none;
    }
  }

  .divider {
    width: 1px;
    height: 22px;
    margin: 0 6px;
    background-color: var(--lightest-navy);

    @media (max-width: 600px) {
      display: none;
    }
  }

  .copy {
    position: relative;
  }

  .toast {
    position: absolute;
    bottom: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
    padding: 4px 10px;
    border-radius: var(--border-radius);
    background-color: var(--green);
    color: var(--navy);
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);
    white-space: nowrap;
    pointer-events: none;
  }

  .chat {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 14px;
    border-radius: 999px;
    background-color: #25d366;
    color: #06301a;
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 600;
    line-height: 1;
    transition: var(--transition);

    svg {
      width: 18px;
      height: 18px;
    }

    &:hover,
    &:focus-visible {
      color: #06301a;
      box-shadow: 0 6px 20px -6px #25d366;
      transform: translateY(-2px);
    }

    @media (max-width: 600px) {
      padding: 9px 11px;

      .chat-label {
        display: none;
      }
    }
  }

  .book {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-left: 6px;
    padding: 10px 18px;
    border-radius: 999px;
    background-color: var(--green);
    color: var(--navy);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    transition: var(--transition);

    &:hover,
    &:focus-visible {
      color: var(--navy);
      box-shadow: 0 6px 20px -6px var(--green);
      transform: translateY(-2px);
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: var(--navy);
      opacity: 0.7;
    }
  }
`;

const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" style={{ fill: 'none' }} stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" style={{ fill: 'currentColor' }} aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
  </svg>
);

const Dock = () => {
  const [hidden, setHidden] = useState(true);
  const [copied, setCopied] = useState(false);

  // Show after the hero, hide over the booking/contact/footer area where the same actions already sit
  useEffect(() => {
    const targets = ['book', 'contact']
      .map(id => document.getElementById(id))
      .concat(document.getElementById('site-footer'))
      .filter(Boolean);
    const visible = new Set();
    let pastHero = window.scrollY > 200;

    const update = () => setHidden(!pastHero || visible.size > 0);

    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        update();
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    targets.forEach(t => io.observe(t));

    const onScroll = () => {
      const next = window.scrollY > 200;
      if (next !== pastHero) {
        pastHero = next;
        update();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch (e) {
      window.location.href = `mailto:${email}`;
    }
  };

  const primary = socialMedia.filter(s => ['GitHub', 'Linkedin'].includes(s.name));
  const secondary = socialMedia.filter(s => !['GitHub', 'Linkedin'].includes(s.name));

  return (
    <StyledDock $hidden={hidden} aria-hidden={hidden} role="navigation" aria-label="Quick links">
      <ul>
        {primary.map(({ name, url }) => (
          <li key={name}>
            <a
              className="icon-link"
              href={url}
              aria-label={name}
              title={name}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={hidden ? -1 : 0}>
              <Icon name={name} />
            </a>
          </li>
        ))}
        {secondary.map(({ name, url }) => (
          <li key={name} className="hide-sm">
            <a
              className="icon-link"
              href={url}
              aria-label={name}
              title={name}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={hidden ? -1 : 0}>
              <Icon name={name} />
            </a>
          </li>
        ))}
        <li className="copy">
          <button
            type="button"
            className="icon-link"
            onClick={copyEmail}
            aria-label={`Copy email address ${email}`}
            title="Copy email"
            tabIndex={hidden ? -1 : 0}>
            <MailIcon />
          </button>
          {copied && <span className="toast">Email copied</span>}
        </li>
      </ul>

      <span className="divider" />

      <a
        className="chat"
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        tabIndex={hidden ? -1 : 0}>
        <ChatIcon />
        <span className="chat-label">Chat</span>
      </a>

      <a className="book" href="/#book" tabIndex={hidden ? -1 : 0}>
        <span className="dot" />
        Book a call
      </a>
    </StyledDock>
  );
};

export default Dock;
