/**
 * Writes src/data/tfmFamily.json: the family tree of tabular foundation models
 * shown on /core-tab, from the text views of our survey (tfm-survey.org).
 *
 * Run `node scripts/survey-tree.mjs` when the survey has new models, then look
 * at the page: the headline counts the models from this file.
 *
 * `x` is the release month, stretched towards today, where most models are;
 * `y` is worked out here so that no two dots touch. Both are in the units of a
 * 1200 x 430 picture. `parents` are positions in `models`.
 */
import { writeFile } from 'node:fs/promises'

const SITE = 'https://tfm-survey.org'
const WIDTH = 1200
const HEIGHT = 430
const APART = 46
const NAMES = {
  'ConTextTab / SAP-RPT-1-OSS': 'SAP-RPT-1-OSS',
  'TabDPT-Turbo / TabDPT v1.2': 'TabDPT-Turbo',
}

const page = async (path) => {
  const response = await fetch(`${SITE}/${path}`)
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return (await response.text())
    .replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ')
    .replace(/&amp;/g, '&')
}
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

const ancestry = await page('curation/ancestry')
const parentsOf = new Map()
for (const [, , item] of ancestry.slice(ancestry.indexOf('Text view')).matchAll(/<(li|p)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
  const [name, parents] = plain(item).split(' · ')
  if (parents) parentsOf.set(name, parents.startsWith('No curated') ? [] : parents.split(/\s*,\s*/))
}

const list = (await page('models/')).replace(/<[^>]+>/g, '|').replace(/\s+/g, ' ')
const models = [...parentsOf.keys()].map((name) => {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const found = list.match(new RegExp(`\\|\\s*${escaped}[\\s|]+([^|]+?) · (\\d{4})/(\\d\\d)`))
  if (!found) throw new Error(`No release date found for ${name}`)
  const [, org, year, month] = found
  return { name, org: org.split(',')[0].trim(), year: Number(year), month: Number(year) * 12 + Number(month) - 1 }
})
const byName = new Map(models.map((model) => [model.name, model]))
for (const model of models) {
  model.parents = parentsOf.get(model.name).map((name) => {
    if (!byName.has(name)) throw new Error(`${model.name} builds on ${name}, which is not listed`)
    return byName.get(name)
  })
}

const depth = (model) => (model.parents.length ? 1 + Math.max(...model.parents.map(depth)) : 0)
models.sort((a, b) => depth(a) - depth(b) || a.month - b.month || a.name.localeCompare(b.name))

const first = Math.min(...models.map(({ month }) => month))
const last = Math.max(...models.map(({ month }) => month))
const across = (month) => 24 + (WIDTH - 60) * (Math.max(0, month - first) / (last - first)) ** 2.1
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length

// Works out the heights from one random start, and spreads them over the picture.
const settle = (start) => {
  let seed = start
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (const model of models) {
    model.x = across(model.month)
    model.y = (model.parents.length ? mean(model.parents.map(({ y }) => y)) : HEIGHT / 2) + (random() - 0.5) * 120
  }
  for (let round = 0; round < 3000; round += 1) {
    models.forEach((a, index) => {
      for (const b of models.slice(index + 1)) {
        const dx = a.x - b.x
        if (Math.abs(dx) >= APART) continue
        const dy = a.y - b.y
        const missing = Math.sqrt(APART ** 2 - dx ** 2) * 0.72 - Math.abs(dy)
        if (missing <= 0) continue
        const push = missing * 0.25 * (dy >= 0 ? 1 : -1)
        a.y += push
        b.y -= push
      }
    })
    for (const model of models) {
      if (model.parents.length) model.y += (mean(model.parents.map(({ y }) => y)) - model.y) * 0.004
    }
  }
  const low = Math.min(...models.map(({ y }) => y))
  const high = Math.max(...models.map(({ y }) => y))
  for (const model of models) model.y = 44 + ((model.y - low) / (high - low)) * (HEIGHT - 62)
}

// How often two names of one lineage would run into each other on the page.
const lineage = (model, found = new Set()) => {
  found.add(model)
  model.parents.forEach((parent) => lineage(parent, found))
  return found
}
const clashes = () => models.reduce((sum, model) => {
  const shown = [...lineage(model)]
  return sum + shown.flatMap((a, index) => shown.slice(index + 1).filter((b) =>
    Math.abs(a.x - b.x) < (a.name.length + b.name.length) * 6.4 && Math.abs(a.y - b.y) < 30)).length
}, 0)

// Always the same starts, so that a new run moves only what has changed.
const starts = Array.from({ length: 40 }, (_, index) => index + 1).map((start) => {
  settle(start)
  return { start, count: clashes() }
})
settle(starts.reduce((best, next) => (next.count < best.count ? next : best)).start)

const now = new Date()
const years = []
for (let year = Math.floor(first / 12) + 1; year * 12 <= last; year += 1) years.push({ year, x: Math.round(across(year * 12)) })
const result = {
  date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
  years,
  models: models.map((model) => ({
    name: NAMES[model.name] ?? model.name,
    org: model.org,
    year: model.year,
    x: Math.round(model.x),
    y: Math.round(model.y),
    parents: model.parents.map((parent) => models.indexOf(parent)),
  })),
}
const lines = result.models.map((model) => `    ${JSON.stringify(model)}`).join(',\n')
await writeFile(
  new URL('../src/data/tfmFamily.json', import.meta.url),
  `{\n  "date": "${result.date}",\n  "years": ${JSON.stringify(years)},\n  "models": [\n${lines}\n  ]\n}\n`,
)
console.log(`${models.length} models written`)
