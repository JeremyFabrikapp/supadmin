export default {
  logo: <span><strong>SupAdmin</strong> Docs</span>,
  project: {
    link: 'https://github.com/JeremyFabrikapp/supadmin'
  },
  docsRepositoryBase: 'https://github.com/JeremyFabrikapp/supadmin/tree/main/apps/docs',
  useNextSeoProps() {
    return {
      titleTemplate: '%s – SupAdmin'
    }
  },
  head: (
    <>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta property="og:title" content="SupAdmin Documentation" />
      <meta property="og:description" content="Open-source Supabase admin dashboard" />
    </>
  ),
  footer: {
    text: (
      <span>
        MIT {new Date().getFullYear()} ©{' '}
        <a href="https://supadmin.co" target="_blank">
          SupAdmin
        </a>
      </span>
    )
  },
  sidebar: {
    defaultMenuCollapseLevel: 1,
    toggleButton: true
  }
}
