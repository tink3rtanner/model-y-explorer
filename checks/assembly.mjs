import fs from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
global.self = global
const code = (
  await build({
    entryPoints: ['src/car.js'],
    bundle: true,
    write: false,
    format: 'esm',
    target: 'es2022',
    loader: { '.glb': 'binary' },
    plugins: [
      {
        name: 'no-browser-textures',
        setup(build) {
          build.onLoad({ filter: /\.glb$/ }, ({ path }) => {
            const b = fs.readFileSync(path),
              l = b.readUInt32LE(12),
              json = JSON.parse(b.slice(20, 20 + l))
            for (let m of json.materials)
              for (let o of [m, m.pbrMetallicRoughness])
                if (o) for (let k in o) if (k.endsWith('Texture')) delete o[k]
            b.fill(32, 20, 20 + l)
            b.write(JSON.stringify(json), 20)
            return { contents: b, loader: 'binary' }
          })
        },
      },
    ],
  })
).outputFiles[0].text
// Import from a short path so that a failing test never prints the
// entire binary asset as a data URL in the error stack.
const dir = fs.mkdtempSync(join(tmpdir(), 'model-y-check-'))
const file = join(dir, 'car.mjs')
async function loadCar() {
  try {
    fs.writeFileSync(file, code)
    const { buildCar, parts } = await import(pathToFileURL(file))
    await buildCar()
    return parts
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}
export const parts = await loadCar()
