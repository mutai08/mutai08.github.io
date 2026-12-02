import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { srConfig, skillGroups, education, certifications } from '@config';
import sr from '@utils/sr';
import { usePrefersReducedMotion } from '@hooks';

const StyledSkillsSection = styled.section`
  max-width: 1000px;

  .groups {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }
  }

  .card {
    padding: 1.75rem 1.5rem;
    border-radius: var(--border-radius);
    background-color: var(--light-navy);
    box-shadow: 0 10px 30px -15px var(--navy-shadow);
    transition: var(--transition);

    &:hover {
      transform: translateY(-5px);
    }

    h3 {
      margin: 0 0 18px;
      color: var(--lightest-slate);
      font-size: var(--fz-xxl);
    }
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      padding: 5px 10px;
      border: 1px solid var(--lightest-navy);
      border-radius: 999px;
      color: var(--light-slate);
      font-family: var(--font-mono);
      font-size: var(--fz-xxs);
    }
  }

  .credentials {
    display: grid;
    grid-template-columns: 1fr 1.6fr;
    gap: 16px;
    margin-top: 16px;

    @media (max-width: 900px) {
      grid-template-columns: 1fr;
    }
  }

  .entry {
    padding: 10px 0;
    border-bottom: 1px solid var(--lightest-navy);

    &:last-child {
      border-bottom: 0;
    }

    .title {
      color: var(--lightest-slate);
      font-size: var(--fz-lg);
    }

    .meta {
      color: var(--slate);
      font-family: var(--font-mono);
      font-size: var(--fz-xs);
    }

    .date {
      color: var(--green);
    }
  }
`;

const Skills = () => {
  const revealTitle = useRef(null);
  const revealItems = useRef([]);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    sr.reveal(revealTitle.current, srConfig());
    revealItems.current.forEach((ref, i) => sr.reveal(ref, srConfig(i * 100)));
  }, []);

  const groupCount = skillGroups.length;

  return (
    <StyledSkillsSection id="skills">
      <h2 className="numbered-heading" ref={revealTitle}>
        Skills &amp; Credentials
      </h2>

      <div className="groups">
        {skillGroups.map((group, i) => (
          <div className="card" key={group.title} ref={el => (revealItems.current[i] = el)}>
            <h3>{group.title}</h3>
            <ul className="tags">
              {group.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="credentials">
        <div className="card" ref={el => (revealItems.current[groupCount] = el)}>
          <h3>Education</h3>
          {education.map(item => (
            <div className="entry" key={item.title}>
              <div className="title">{item.title}</div>
              <div className="meta">
                {item.org}
                {item.note ? ` · ${item.note}` : ''}
              </div>
            </div>
          ))}
        </div>

        <div className="card" ref={el => (revealItems.current[groupCount + 1] = el)}>
          <h3>Certifications</h3>
          {certifications.map(item => (
            <div className="entry" key={`${item.title}-${item.org}`}>
              <div className="title">{item.title}</div>
              <div className="meta">
                {item.org} · <span className="date">{item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </StyledSkillsSection>
  );
};

export default Skills;
