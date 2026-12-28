import { useState } from 'react'
import ChurnTable from '../components/coretab-hub/ChurnTable'
import PapersAndBlog from '../components/coretab-hub/PapersAndBlog'
import SurveyTree from '../components/coretab-hub/SurveyTree'
import { BUTTON, HEADING } from '../components/coretab-hub/styles'
import ShellLink from '../components/common/ShellLink'
import MemberLink from '../components/team/MemberLink'
import { blogPosts } from '../data/blogPosts'
import { news } from '../data/news'
import { publications } from '../data/publications'
import { getMemberBySlug } from '../data/team'
import assetUrl from '../utils/assetUrl'
import { useLanguage } from '../i18n/useLanguage'

// CORE Tab: the second of the CORE Labs, on machine learning for tabular data.
// The page is a hub: a table to try, then short ways into the papers, the blog,
// the people, theses and our survey. Its parts are in components/coretab-hub.
//
// The papers are the ones tagged `tabular` in src/data/papers; what their row
// says is in data/coreTabPapers.js, and their animations are in
// components/coretab. The post is chosen here, from
// data/blogPosts.js. Text pairs are [German, English].
const TOPIC = 'tabular'
// Leaves room at the left for the language switch that floats over every page.
const WRAP = 'mx-auto max-w-[77.5rem] px-[clamp(20px,4vw,56px)]'

const papers = publications.filter((paper) => paper.topics?.includes(TOPIC))
// The post beside the papers. A new post does not take its place by itself:
// change this line, and see "Blog posts" in wiki/editing-content.md first.
const post = blogPosts.find(({ path }) => path === '/core-tab/blog/corewsp')

// Members who wrote these papers, most papers first, then those who worked on
// the survey, whose paper is not out yet.
const authorsOf = (list) => {
  const counts = new Map()
  for (const { authors } of list) {
    for (const { memberSlug } of authors) {
      if (memberSlug) counts.set(memberSlug, (counts.get(memberSlug) ?? 0) + 1)
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1]).map(([slug]) => slug)
}
const surveyAuthors = news.find(({ slug }) => slug === 'tfm-survey-website')?.people ?? []
const people = [...new Set([...authorsOf(papers), ...surveyAuthors])].map(getMemberBySlug).filter(Boolean)

const CoreTab = () => {
  const { pick } = useLanguage()
  // Counts the visits from "How it was built": each one lights up the post.
  const [visits, setVisits] = useState(0)
  const showPost = (event) => {
    event.preventDefault()
    setVisits((count) => count + 1)
  }

  return (
    <div className="min-h-screen bg-white text-slate-700">
      <section id="hero" className={`${WRAP} pb-[clamp(48px,5vw,80px)] pt-32 md:pt-44`}>
        {/* Headline and introduction side by side: the headline's size is set so
            that it takes two lines in either language beside the text. */}
        <div className="mb-[clamp(40px,4.4vw,60px)] grid gap-x-14 gap-y-6 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)] min-[1100px]:items-end">
          <h1 className={`font-heading font-bold leading-[1.02] tracking-[-0.035em] text-slate-950 ${pick('text-[clamp(2.625rem,6.1vw,5.125rem)]', 'text-[clamp(2.375rem,5.2vw,4.375rem)]')}`}>
            {pick('Machine learning for tables', 'Maschinelles Lernen für Tabellen')}
          </h1>
          <p className="max-w-[40rem] text-pretty text-[19px] leading-[1.55] min-[1100px]:pb-1.5">
            {pick(
              'Much of the data that matters in practice sits in tables. CORE Tab builds models that predict from them, and checks how good such models really are.',
              'Ein großer Teil der Daten, auf die es in der Praxis ankommt, steht in Tabellen. CORE Tab entwickelt Modelle, die daraus Vorhersagen treffen, und prüft, wie gut solche Modelle wirklich sind.',
            )}
          </p>
        </div>
        <ChurnTable onShowPost={showPost} />
      </section>

      <div className="bg-slate-100 py-[clamp(48px,5vw,80px)]">
        <section id="papers" className={`${WRAP} scroll-mt-24`}>
          <PapersAndBlog papers={papers} post={post} visits={visits} />
        </section>

        <section id="people" className={`${WRAP} mt-[clamp(48px,5vw,72px)] grid scroll-mt-28 gap-[clamp(28px,3.4vw,52px)] min-[1100px]:grid-cols-[minmax(0,17fr)_minmax(0,7fr)]`}>
          <div>
            <h2 className={HEADING}>{pick('The people behind CORE Tab', 'Die Menschen hinter CORE Tab')}</h2>
            <p className="mb-5 mt-1.5 text-pretty text-[15px] leading-normal">
              {pick(
                'With Andrej Tschalzev, Heiner Stuckenschmidt and more colleagues in Mannheim, Freiburg and elsewhere.',
                'Gemeinsam mit Andrej Tschalzev, Heiner Stuckenschmidt und weiteren in Mannheim, Freiburg und anderswo.',
              )}
            </p>
            <ul className="grid grid-cols-4 gap-x-[clamp(12px,2vw,28px)] gap-y-5 md:grid-cols-7">
              {people.map((member) => (
                <li key={member.slug}>
                  <MemberLink slug={member.slug} className="group block text-sm font-semibold leading-snug text-slate-900 transition hover:text-primary-700 sm:text-base">
                    <span className="mb-3 block overflow-hidden rounded-xl">
                      <img src={assetUrl(member.photo)} alt="" width="240" height="240" loading="lazy" decoding="async" className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105" />
                    </span>
                    {member.name}
                  </MemberLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col items-start justify-center gap-3 rounded-xl bg-primary-700 px-7 py-6 text-white">
            <h2 className="text-balance font-heading text-[clamp(1.3125rem,1.9vw,1.6875rem)] font-semibold leading-tight">{pick('Write your thesis with us', 'Schreiben Sie Ihre Abschlussarbeit bei uns')}</h2>
            <p className="text-base leading-relaxed">
              {pick(
                'Bachelor’s and Master’s topics on tabular data, and a seminar on foundation models, at TU Clausthal.',
                'Themen zu tabellarischen Daten für Bachelor und Master und ein Seminar zu Foundation Models, an der TU Clausthal.',
              )}
            </p>
            <ShellLink to="/tuc/teaching" className={`${BUTTON} bg-[#fff] text-[#09781b] hover:bg-primary-950 hover:text-white`}>{pick('Theses and seminar', 'Arbeiten und Seminar')}</ShellLink>
          </div>
        </section>
      </div>

      <section id="survey" className={`${WRAP} scroll-mt-20 pb-[clamp(48px,5vw,80px)] pt-[clamp(48px,4.6vw,72px)]`}>
        <SurveyTree />
      </section>
    </div>
  )
}

export default CoreTab
