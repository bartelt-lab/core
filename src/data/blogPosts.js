// Blog posts of the labs, newest first. Each post is a page of its own under
// src/pages/blog, with a <Route> in App.jsx; this list feeds the cards that
// link to it and its entry in routes.js. Plain data, because routes.js is
// loaded by the build scripts with plain Node. Text pairs are [German, English].
//
//   path         the address; never change it once published
//   source       the page file
//   lab          the lab page that shows the card ('core-tab')
//   date         year and month
//   description  for search engines and link previews, English
//   image        the 1200×630 link preview
//   paper        id of the paper it is about; /core-tab ties the two together
export const blogPosts = [
  {
    path: '/core-tab/blog/corewsp',
    source: 'src/pages/blog/CoreWsp.jsx',
    lab: 'core-tab',
    paper: 'zenkner2026corewsp',
    date: '2026-12',
    title: [
      'LLMs müssen keine guten Prädiktoren sein, um gute Prädiktoren zu bauen',
      'LLMs don’t have to be good predictors to build good predictors',
    ],
    teaser: [
      'CoreWSP lässt einen LLM-Agenten ein Netz Gewicht für Gewicht bauen. Bei 30 realen Aufgaben schlagen die Ergebnisse Random Forests 24-mal und antworten 19-mal schneller.',
      'CoreWSP asks an LLM agent for a network, weight by weight. On 30 real tasks, the results beat random forests 24 times and answer 19 times faster.',
    ],
    description:
      'We let an LLM agent engineer every weight of tiny neural networks for real-world tabular data. No gradient descent, and no LLM, GPU or training data at inference.',
    image: '/images/blog/corewsp/preview.png',
  },
]

export const postsOfLab = (lab) => blogPosts.filter((post) => post.lab === lab)
