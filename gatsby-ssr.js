import React from 'react';

// Apply the saved (or system) theme before first paint so there's no dark/light flash.
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem('theme');
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var theme = saved || (prefersLight ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

export const onRenderBody = ({ setPreBodyComponents }) => {
  setPreBodyComponents([
    <script key="theme-init" dangerouslySetInnerHTML={{ __html: themeScript }} />,
  ]);
};
