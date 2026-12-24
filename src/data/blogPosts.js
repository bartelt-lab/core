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
//   mark         small picture on the card
export const blogPosts = [
  {
    path: '/core-tab/blog/corewsp',
    source: 'src/pages/blog/CoreWsp.jsx',
    lab: 'core-tab',
    date: '2026-12',
    title: [
      'LLMs müssen keine guten Prädiktoren sein, um gute Prädiktoren zu bauen',
      'LLMs don’t have to be good predictors to build good predictors',
    ],
    teaser: [
      'CoreWSP lässt einen LLM-Agenten jedes Gewicht eines kleinen neuronalen Netzes für Tabellen selbst setzen, ganz ohne Gradientenabstieg. Der Beitrag zeigt, wie das geht, und enthält ein vollständiges Netz zum Ausprobieren.',
      'CoreWSP lets an LLM agent set every weight of a small neural network for tables, with no gradient descent. The post shows how it works and includes a complete network you can try out.',
    ],
    description:
      'We let an LLM agent engineer every weight of tiny neural networks for real-world tabular data. No gradient descent, and no LLM, GPU or training data at inference.',
    image: '/images/blog/corewsp/preview.png',
    mark: '/images/blog/corewsp/mark.svg',
  },
]

export const postsOfLab = (lab) => blogPosts.filter((post) => post.lab === lab)
