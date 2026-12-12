export const products = [
  {
    name: 'MPortfolio', kind: 'Full stack application', color: '#b5c9ff',
    title: 'See where a portfolio gained or lost money.',
    detail: 'I built the Angular dashboard, transaction journal and reporting views. Investors can move from a portfolio total to the trades behind it.',
    tools: 'Angular / TypeScript / RxJS / REST APIs',
    links: [
      {
        "url": "https://mportfolio.sayanpk.in/",
        "label": "Open MPortfolio"
      }
    ],
    screens: ['mportfolio-dashboard.png', 'mportfolio-reports.png'], labels: ['Dashboard', 'Reports']
  },
  {
    name: 'NowLayer', kind: 'Windows application', color: '#f1b9a4',
    title: 'Control music without leaving a game.',
    detail: 'I built an overlay for borderless games that combines media controls, picture-in-picture video and system monitoring. Click-through mode keeps input focused on the game.',
    tools: 'Windows / Win32 / Media sessions',
    links: [
      {
        "url": "https://sayanpramanik2012.github.io/NowLayer/",
        "label": "Product Website"
      },
      {
        "url": "https://github.com/sayanpramanik2012/NowLayer/releases/latest",
        "label": "Download for Windows"
      },
      {
        "url": "https://github.com/sayanpramanik2012/NowLayer",
        "label": "GitHub"
      }
    ],
    screens: ['showcase/nowlayer.png', 'showcase/overlay.png'], labels: ['Control center', 'Compact player']
  },
  {
    name: 'FormatLens', kind: 'Developer tool', color: '#ace3cb',
    title: 'Read an API response beside the page.',
    detail: 'I built a browser side panel for inspecting JSON. Developers can switch between formatted text and a tree, search fields and copy paths while keeping the data on their device.',
    tools: 'JavaScript / Manifest V3 / JSON',
    links: [
      {
        "url": "https://sayanpramanik2012.github.io/FormatLens-Extension/",
        "label": "Product Website"
      },
      {
        "url": "https://chromewebstore.google.com/detail/formatlens/lokmbeeieeeipfhhebihonlhoaimnplo",
        "label": "Chrome Web Store"
      },
      {
        "url": "https://microsoftedge.microsoft.com/addons/detail/formatlens/bcmmmlkjhidiajameihckggdpbkigfci",
        "label": "Edge Add-ons"
      },
      {
        "url": "https://github.com/sayanpramanik2012/FormatLens-Extension",
        "label": "GitHub"
      }
    ],
    screens: ['showcase/formatlens.png', 'showcase/tree.png'], labels: ['Formatted JSON', 'Tree view']
  },
  {
    name: 'Transcript Capture', kind: 'Browser extension', color: '#d7c3ff',
    title: 'Turn a Teams meeting into searchable notes.',
    detail: 'I built an extension that collects transcript rows as Teams loads them and exports a local text file with speaker names and timestamps.',
    tools: 'JavaScript / DOM automation / Manifest V3',
    links: [
      {
        "url": "https://sayanpramanik2012.github.io/Microsoft-Meeting-Transcript-Downloader/",
        "label": "Product Website"
      },
      {
        "url": "https://chromewebstore.google.com/detail/transcript-capture-for-te/jpjedogfaicjaabihkcpnghemkcbnlmm",
        "label": "Chrome Web Store"
      },
      {
        "url": "https://microsoftedge.microsoft.com/addons/detail/transcript-capture-for-te/ikpbmcpfaahlnofnmmjhcbafefngefka",
        "label": "Edge Add-ons"
      },
      {
        "url": "https://github.com/sayanpramanik2012/Microsoft-Meeting-Transcript-Downloader",
        "label": "GitHub"
      }
    ],
    screens: ['showcase/capture.png', 'showcase/export.png'], labels: ['Capture', 'Text export']
  }
];
