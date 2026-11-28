// Checks every file the live app can reach for the banned design patterns (docs/MVP_PLAN.md section 6).
// Run: node --no-warnings scripts/check-design.mjs        (exit code 1 when something is found)
import fs from 'node:fs'
import path from 'node:path'
import { routeAccess } from '../lib/routes.ts'

const root = path.resolve(import.meta.dirname, '..')
const rel = (p) => path.relative(root, p)

// 1. Pages and routes the middleware lets through, plus the layouts above them
const appFiles = fs.readdirSync(path.join(root, 'app'), { recursive: true }).map((f) => path.join(root, 'app', f))
const urlOf = (file) => '/' + path.dirname(rel(file)).replace(/^app\/?/, '').replace(/\[[^\]]+\]/g, 'x')
const entries = appFiles.filter((f) => /\/(page|route)\.tsx?$/.test(f) && routeAccess(urlOf(f).replace(/\/$/, '') || '/') !== 'blocked')
const layouts = appFiles.filter((f) => /\/(layout|error|not-found)\.tsx$/.test(f) && entries.some((e) => e.startsWith(path.dirname(f) + '/')))
const queue = [...entries, ...layouts, path.join(root, 'middleware.ts'), path.join(root, 'app/globals.css')]

// 2. Everything they import
const seen = new Set()
const resolve = (from, spec) => {
  const base = spec.startsWith('@/') ? path.join(root, spec.slice(2)) : path.resolve(path.dirname(from), spec)
  return ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((ext) => base + ext).find((p) => fs.existsSync(p) && fs.statSync(p).isFile())
}
while (queue.length) {
  const file = queue.pop()
  if (!file || seen.has(file)) continue
  seen.add(file)
  for (const [, spec] of fs.readFileSync(file, 'utf8').matchAll(/from\s+['"]((?:@\/|\.)[^'"]+)['"]/g)) queue.push(resolve(file, spec))
}

// 3. Banned patterns
const rules = [
  ['Lucide icon', /from ['"]lucide-react['"]/],
  ['emoji', /[\u{1F300}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B50}]/u],
  ['em dash', /—|&mdash;/],
  ['glass blur', /backdrop-blur|backdrop-filter/],
  ['animation', /\banimate-[a-z]|@keyframes|\btransition(-[a-z]+)?\b|\bduration-\d/],
  ['hover motion', /(hover|group-hover|active):-?(translate|scale|rotate)|hover:shadow/],
  ['purple', /\b(purple|violet|fuchsia|indigo)-\d/],
  ['gradient or orb', /bg-(gradient|linear|radial|conic)-|(linear|radial|conic)-gradient/],
  ['banned font', /\bInter\b|Geist|Space[ _]Grotesk/],
  ['sparkle', /Sparkle/],
  ["it's not X", /\b(it'?s|this is) not [^.]{1,40}, it'?s\b/i],
]
let problems = 0
for (const file of [...seen].sort()) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const [name, rx] of rules) {
      if (rx.test(line) && !line.includes('check-design: allow')) {
        problems++
        console.log(`${rel(file)}:${i + 1}  ${name}`)
      }
    }
  })
}
console.log(`${seen.size} files checked, ${problems} problems`)
process.exit(problems ? 1 : 0)
