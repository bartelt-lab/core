// Shared looks of /core-tab: buttons, choices and underlined links.
export const BUTTON = 'inline-flex min-h-[3rem] items-center rounded-lg px-[22px] text-base font-semibold transition'
export const GREEN_BUTTON = `${BUTTON} bg-primary-700 text-white hover:bg-primary-800`
export const UNDERLINED = 'inline-flex min-h-[2.75rem] items-center text-base font-semibold underline decoration-primary-500 decoration-2 underline-offset-[5px] transition'
export const choice = (on) =>
  `min-h-[2.75rem] rounded-lg border px-4 text-[15px] font-semibold transition ${
    on ? 'border-slate-900 bg-slate-900 text-white dark:border-primary-700' : 'border-slate-300 bg-white text-slate-700 hover:border-primary-700'
  }`
export const HEADING = 'font-heading text-[clamp(1.625rem,2.8vw,2.375rem)] font-bold leading-tight tracking-tight text-slate-950'
