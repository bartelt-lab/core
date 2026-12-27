import { FaExternalLinkAlt, FaPause, FaPlay, FaRedo } from 'react-icons/fa'
import { useLanguage } from '../../i18n/useLanguage'

// The frame every paper visual on /core-tab shares: the idea in one sentence,
// the stage, captions that follow the story, one control, and the way to the
// paper. Text pairs are [German, English].
//   story     from useStory
//   captions  [{ at, text }], `at` is the progress from which a caption shows
//   children  the stage
//   control   the one thing the visitor can change
//   result    what the control just did, in words
//   note      where the picture's data comes from
const VisualFrame = ({ paper, story, title, captions, control, result, note, children }) => {
  const { pick } = useLanguage()
  const txt = (pair) => pick(pair[1], pair[0])
  const { ref, progress, done, paused, still, replay, toggle } = story
  const current = captions.reduce((found, caption, index) => (progress >= caption.at ? index : found), 0)
  const playback = done
    ? { act: replay, icon: FaRedo, label: pick('Play again', 'Nochmal abspielen') }
    : paused
      ? { act: toggle, icon: FaPlay, label: pick('Play', 'Abspielen') }
      : { act: toggle, icon: FaPause, label: pick('Pause', 'Anhalten') }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <h4 className="max-w-3xl text-xl font-bold leading-snug tracking-tight text-slate-950 md:text-2xl">{txt(title)}</h4>
      {/* Captions come first, so on a phone they are read before the picture. */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8">
        <div className="min-w-0 lg:col-start-2">
          {still ? (
            <ol className="list-decimal space-y-1.5 pl-5 text-base leading-6 text-slate-700">
              {captions.map((caption) => <li key={caption.at}>{txt(caption.text)}</li>)}
            </ol>
          ) : (
            <div>
              {/* All captions share one grid cell, so the panel keeps its height. */}
              <div className="grid">
                {captions.map((caption, index) => (
                  <p
                    key={caption.at}
                    aria-hidden={index !== current}
                    className={`col-start-1 row-start-1 text-base leading-6 text-slate-800 transition-opacity duration-300 ${index === current ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {txt(caption.text)}
                  </p>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={playback.act}
                  className="inline-flex min-h-[2.5rem] shrink-0 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-primary-600 hover:text-primary-700"
                >
                  <playback.icon className="h-3 w-3" aria-hidden="true" />
                  {playback.label}
                </button>
                <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                  <span className="block h-full origin-left bg-primary-600" style={{ transform: `scaleX(${progress})` }} />
                </span>
              </div>
            </div>
          )}
        </div>
        <div ref={ref} className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">{children}</div>
        <div className="min-w-0 border-t border-slate-200 pt-4 lg:col-start-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-700">{pick('Try it', 'Ausprobieren')}</p>
          <div className="mt-3">{control}</div>
          {result && <div aria-live="polite" className="mt-3 text-sm leading-6 text-slate-700">{result}</div>}
        </div>
      </div>
      <div className="mt-5 flex flex-col-reverse gap-4 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-xs leading-5 text-slate-600">{txt(note)}</p>
        <a
          href={paper.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-primary-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800 sm:self-auto"
        >
          {pick('Read the paper', 'Zum Paper')}
          <FaExternalLinkAlt className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

export default VisualFrame
