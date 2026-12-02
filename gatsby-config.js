const config = require('./src/config');

module.exports = {
  // Set PATH_PREFIX only if deploying under a sub-path (e.g. /v4). Leave empty for mutai08.github.io or a custom domain.
  pathPrefix: process.env.PATH_PREFIX || '',
  siteMetadata: {
    title: 'Mutai Patrick',
    description:
      'Mutai Patrick is a Nairobi-based software engineer and QA engineer building web platforms, dashboards and test automation for teams across Kenya.',
    siteUrl: process.env.SITE_URL || 'https://mutai08.github.io', // No trailing slash allowed!
    image: '/og.png',
    twitterUsername: '@___mutai',
  },
  trailingSlash: 'always',
  plugins: [
    `gatsby-plugin-react-helmet`,
    `gatsby-plugin-styled-components`,
    `gatsby-plugin-image`,
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sitemap`,
    `gatsby-plugin-robots-txt`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: 'Mutai Patrick',
        short_name: 'Mutai',
        start_url: '/',
        background_color: config.colors.darkNavy,
        theme_color: config.colors.navy,
        display: 'minimal-ui',
        icon: 'src/images/logo.png',
      },
    },
    {
      resolve: `gatsby-source-filesystem`,
      options: { name: `images`, path: `${__dirname}/src/images` },
    },
    {
      resolve: 'gatsby-source-filesystem',
      options: { name: 'content', path: `${__dirname}/content/` },
    },
    {
      resolve: `gatsby-transformer-remark`,
      options: {
        plugins: [
          {
            resolve: 'gatsby-remark-external-links',
            options: { target: '_blank', rel: 'nofollow noopener noreferrer' },
          },
        ],
      },
    },
  ],
};
