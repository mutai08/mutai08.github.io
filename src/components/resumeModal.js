import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { withPrefix } from 'gatsby';

export const openResume = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('open-resume'));
  }
};

const StyledOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  ${({ theme }) => theme.mixins.flexCenter};
  padding: 24px;
  background-color: rgba(2, 12, 27, 0.7);
  backdrop-filter: blur(4px);
`;

const StyledDialog = styled.div`
  display: flex;
  flex-direction: column;
  width: min(900px, 100%);
  height: min(90vh, 1100px);
  border-radius: var(--border-radius);
  background-color: var(--light-navy);
  box-shadow: 0 10px 30px -15px var(--navy-shadow);
  overflow: hidden;

  header {
    ${({ theme }) => theme.mixins.flexBetween};
    gap: 12px;
    padding: 14px 20px;
    border-bottom: 1px solid var(--lightest-navy);

    h2 {
      margin: 0;
      font-size: var(--fz-xl);
      color: var(--lightest-slate);
    }
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .download {
    ${({ theme }) => theme.mixins.smallButton};
  }

  .close {
    ${({ theme }) => theme.mixins.flexCenter};
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--light-slate);
    font-size: 26px;
    line-height: 1;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      color: var(--green);
      background: var(--green-tint);
    }
  }

  iframe {
    flex: 1;
    width: 100%;
    border: 0;
    background: #fff;
  }

  .fallback {
    padding: 10px 20px;
    font-size: var(--fz-xs);
    color: var(--slate);
    border-top: 1px solid var(--lightest-navy);
  }
`;

const ResumeModal = () => {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);
  const resumeUrl = withPrefix('/resume.pdf');

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('open-resume', onOpen);
    return () => window.removeEventListener('open-resume', onOpen);
  }, []);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKey = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current && closeRef.current.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <StyledOverlay onClick={() => setOpen(false)}>
      <StyledDialog
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        onClick={e => e.stopPropagation()}>
        <header>
          <h2 id="resume-title">Mutai Patrick — Resume</h2>
          <div className="actions">
            <a className="download" href={resumeUrl} download="Mutai_Patrick_Resume.pdf">
              Download PDF
            </a>
            <button
              ref={closeRef}
              className="close"
              type="button"
              aria-label="Close resume"
              onClick={() => setOpen(false)}>
              &times;
            </button>
          </div>
        </header>
        <iframe src={`${resumeUrl}#view=FitH`} title="Mutai Patrick resume" />
        <p className="fallback">
          Can’t see the preview?{' '}
          <a className="inline-link" href={resumeUrl} target="_blank" rel="noopener noreferrer">
            Open the PDF in a new tab
          </a>
          .
        </p>
      </StyledDialog>
    </StyledOverlay>
  );
};

export default ResumeModal;
