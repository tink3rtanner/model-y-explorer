import { build } from 'esbuild'
import { readFileSync as read, writeFileSync } from 'node:fs'
// Only the first two columns (unquoted source id and URL) enter the app.
import { links } from './checks/sources.mjs'
import { parts } from './checks/assembly.mjs'
import { checkMatches } from './checks/matches.mjs'
const measurements = checkMatches(parts)
const bundle = async (file) =>
  (
    await build({
      entryPoints: ['src/' + file],
      bundle: true,
      define: { MODEL_MEASUREMENTS: JSON.stringify(measurements), SOURCE_LINKS: JSON.stringify(links) },
      write: false,
      minify: true,
      target: 'es2022',
      loader: { '.glb': 'binary', '.woff2': 'dataurl' },
      legalComments: 'inline',
    })
  ).outputFiles[0].text
const [css, js] = await Promise.all([bundle('style.css'), bundle('main.js')])
const html = read('src/index.html', 'utf8')
  .replace('/*CSS*/', () => css)
  .replace('/*JS*/', () => js)
const licences = ['three', 'lucide', '@fontsource-variable/inter', '@fontsource/ibm-plex-mono']
  .map((name) => name + '\n' + read('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')
const meshopt =
  'Meshoptimizer decoder. Copyright (C) 2016-2024 Arseny Kapoulkine. MIT licence as printed above.'
writeFileSync(
  'model-y.html',
  html.replace(
    '</body>',
    () => '<script type="text/plain" id="licences">' + licences + '\n' + meshopt + '</script></body>',
  ),
)
