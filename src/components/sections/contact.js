import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { srConfig, email, phone, contactFormEndpoint } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const StyledContactSection = styled.section`
  max-width: 640px;
  margin: 0 auto 100px;
  text-align: center;

  @media (max-width: 768px) {
    margin: 0 auto 50px;
  }

  .overline {
    display: block;
    margin-bottom: 20px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: var(--fz-md);
    font-weight: 400;

    &:before {
      bottom: 0;
      font-size: var(--fz-sm);
    }

    &:after {
      display: none;
    }
  }

  .title {
    font-size: clamp(40px, 5vw, 60px);
  }

  form {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-top: 40px;
    text-align: left;

    @media (max-width: 600px) {
      grid-template-columns: 1fr;
    }
  }

  .full {
    grid-column: 1 / -1;
  }

  label {
    display: block;
    margin-bottom: 6px;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
  }

  input,
  textarea {
    width: 100%;
    padding: 12px 14px;
    border: 1px solid var(--lightest-navy);
    border-radius: var(--border-radius);
    background-color: var(--light-navy);
    color: var(--lightest-slate);
    font-family: var(--font-sans);
    font-size: var(--fz-md);
    transition: var(--transition);

    &:focus {
      outline: none;
      border-color: var(--green);
      box-shadow: 0 0 0 3px var(--green-tint);
    }
  }

  textarea {
    min-height: 140px;
    resize: vertical;
  }

  .honeypot {
    display: none;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    justify-content: center;
    margin-top: 10px;
  }

  .email-link {
    ${({ theme }) => theme.mixins.bigButton};
  }

  .status {
    margin-top: 6px;
    text-align: center;
    font-size: var(--fz-md);

    &.error {
      color: var(--pink);
    }
  }

  .direct {
    margin-top: 30px;
    font-size: var(--fz-md);
  }
`;

const Contact = () => {
  const revealContainer = useRef(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    sr.reveal(revealContainer.current, srConfig());
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data._honey) {
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(contactFormEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
          _subject: `Portfolio message from ${data.name}`,
          _template: 'table',
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      form.reset();
      setStatus('sent');
    } catch (err) {
      setStatus('error');
    }
  };

  const whatsapp = `https://wa.me/${phone.replace(/\D/g, '')}`;

  return (
    <StyledContactSection id="contact" ref={revealContainer}>
      <h2 className="numbered-heading overline">What’s Next?</h2>

      <h2 className="title">Let’s Build Something</h2>

      <p>
        I’m open to freelance builds, QA and test-automation work, and full-time roles. Send a
        message and I’ll get back to you within a day, or book a call above.
      </p>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" name="name" type="text" autoComplete="name" required />
        </div>
        <div>
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="full">
          <label htmlFor="cf-message">Message</label>
          <textarea id="cf-message" name="message" required />
        </div>
        <input className="honeypot" type="text" name="_honey" tabIndex="-1" autoComplete="off" />

        <div className="full actions">
          <button className="email-link" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send Message'}
          </button>
        </div>

        <div className="full" aria-live="polite">
          {status === 'sent' && (
            <p className="status">Thanks for reaching out — your message has been sent.</p>
          )}
          {status === 'error' && (
            <p className="status error">
              Something went wrong. Please email me at <a href={`mailto:${email}`}>{email}</a>.
            </p>
          )}
        </div>
      </form>

      <p className="direct">
        Or reach me directly: <a href={`mailto:${email}`}>{email}</a> ·{' '}
        <a href={whatsapp} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
      </p>
    </StyledContactSection>
  );
};

export default Contact;
