import React, { useState, useEffect } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import styled from 'styled-components';
import { navDelay, loaderDelay } from '@utils';
import { usePrefersReducedMotion } from '@hooks';

const StyledHeroSection = styled.section`
  ${({ theme }) => theme.mixins.flexCenter};
  flex-direction: column;
  align-items: flex-start;
  min-height: 100vh;
  padding: calc(var(--nav-height) + 20px) 0 60px;

  @media (max-height: 700px) and (min-width: 700px), (max-width: 360px) {
    height: auto;
    padding-top: var(--nav-height);
  }

  h1 {
    margin: 0 0 30px 4px;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: clamp(var(--fz-sm), 5vw, var(--fz-md));
    font-weight: 400;

    @media (max-width: 480px) {
      margin: 0 0 20px 2px;
    }
  }

  h3 {
    margin-top: 5px;
    color: var(--slate);
    line-height: 0.9;
  }

  p {
    margin: 20px 0 0;
    max-width: 540px;
  }

  .status {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 28px;
    padding: 6px 14px;
    border: 1px solid var(--lightest-navy);
    border-radius: 999px;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xxs);

    @media (max-width: 480px) {
      margin-bottom: 20px;
    }
  }

  .pulse {
    position: relative;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #22c55e;

    @media (prefers-reduced-motion: no-preference) {
      &:after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background-color: #22c55e;
        animation: heroPulse 1.8s ease-out infinite;
      }
    }
  }

  @keyframes heroPulse {
    from {
      transform: scale(1);
      opacity: 0.7;
    }
    to {
      transform: scale(2.6);
      opacity: 0;
    }
  }

  .stats {
    ${({ theme }) => theme.mixins.resetList};
    display: flex;
    flex-wrap: wrap;
    gap: 12px 36px;
    margin-top: 56px;
    color: var(--slate);
    font-size: var(--fz-sm);

    li {
      max-width: 180px;
      line-height: 1.4;
    }

    strong {
      display: block;
      color: var(--lightest-slate);
      font-size: clamp(26px, 4vw, 34px);
      font-weight: 600;
      line-height: 1.1;
    }
  }

  .hero-ctas {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-top: 50px;
  }

  .email-link {
    ${({ theme }) => theme.mixins.bigButton};
  }

  .email-link.secondary {
    color: var(--light-slate);
    border-color: var(--lightest-navy);
  }
`;

const Hero = () => {
  const [isMounted, setIsMounted] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const timeout = setTimeout(() => setIsMounted(true), navDelay);
    return () => clearTimeout(timeout);
  }, []);

  const zero = (
    <p className="status">
      <span className="pulse" aria-hidden="true" />
      Available for freelance &amp; contract work · Nairobi, EAT
    </p>
  );
  const one = <h1>Hi, my name is</h1>;
  const two = <h2 className="big-heading">Mutai Patrick.</h2>;
  const three = <h3 className="big-heading">I build and test software that works.</h3>;
  const four = (
    <>
      <p>
        I’m a Nairobi-based software engineer and QA engineer. I build web platforms, dashboards and
        mobile apps for schools, businesses and logistics teams across Kenya, and I make sure they
        hold up with automated testing. Currently leading platform QA at{' '}
        <a href="https://tunga.africa" target="_blank" rel="noreferrer">
          Tunga Media Africa
        </a>
        .
      </p>
    </>
  );
  const five = (
    <div className="hero-ctas">
      <a className="email-link" href="/#book">
        Book a 15-min call
      </a>
      <a className="email-link secondary" href="/#projects">
        See my work
      </a>
    </div>
  );

  const six = (
    <ul className="stats">
      <li>
        <strong>4+</strong> years building &amp; testing
      </li>
      <li>
        <strong>14</strong> projects built for clients &amp; teams
      </li>
      <li>
        <strong>30</strong> automated E2E tests in production QA
      </li>
    </ul>
  );

  const items = [zero, one, two, three, four, five, six];

  return (
    <StyledHeroSection>
      {prefersReducedMotion ? (
        <>
          {items.map((item, i) => (
            <div key={i}>{item}</div>
          ))}
        </>
      ) : (
        <TransitionGroup component={null}>
          {isMounted &&
            items.map((item, i) => (
              <CSSTransition key={i} classNames="fadeup" timeout={loaderDelay}>
                <div style={{ transitionDelay: `${i + 1}00ms` }}>{item}</div>
              </CSSTransition>
            ))}
        </TransitionGroup>
      )}
    </StyledHeroSection>
  );
};

export default Hero;
