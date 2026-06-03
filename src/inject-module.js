import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs-extra'
import * as p from '@clack/prompts'
import chalk from 'chalk'
import { readConfig, writeConfig } from './utils/ibos-config.js'
import { regenerateRoutes } from './utils/route-injector.js'
import { injectFeatureCore } from './utils/inject-core.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MODULES_DIR = path.join(__dirname, '..', 'modules')

export async function injectModule(moduleName) {
  console.log()
  p.intro(chalk.bgHex('#3B4FD4').white(`  ibos-erp ${moduleName}  `))

  try {
    const manifestPath = path.join(MODULES_DIR, moduleName, 'manifest.json')
    if (!(await fs.pathExists(manifestPath))) {
      p.log.error(`Unknown module: "${moduleName}".`)
      process.exit(1)
    }

    const moduleManifest = await fs.readJson(manifestPath)
    const features = moduleManifest.features || []

    if (features.length === 0) {
      p.log.warn(`Module "${moduleName}" has no features defined.`)
      p.outro(chalk.yellow('Nothing to do.'))
      process.exit(0)
    }

    const config = await readConfig()

    const spinner = p.spinner()
    spinner.start(`Injecting ${moduleManifest.displayName} (${features.length} features)...`)

    const results = []

    for (const featureName of features) {
      try {
        const { skipped, manifest } = await injectFeatureCore(moduleName, featureName, config)
        results.push({ featureName, skipped, manifest, error: null })
      } catch (err) {
        results.push({ featureName, skipped: false, manifest: null, error: err.message })
      }
    }

    await writeConfig(config)
    await regenerateRoutes(process.cwd(), config.routes)

    spinner.stop(`${moduleManifest.displayName} injection complete!`)

    // Summary
    const injected = results.filter((r) => !r.skipped && !r.error)
    const skipped  = results.filter((r) => r.skipped)
    const failed   = results.filter((r) => r.error)

    if (injected.length > 0) {
      p.note(
        injected.flatMap((r) => r.manifest.routes.map((rt) => chalk.cyan(`/${rt.path}`))).join('\n'),
        `Injected (${injected.length})`
      )
    }
    if (skipped.length > 0) {
      p.log.warn(`Already installed: ${skipped.map((r) => r.featureName).join(', ')}`)
    }
    if (failed.length > 0) {
      for (const r of failed) p.log.error(`${r.featureName}: ${r.error}`)
    }

    p.outro(chalk.green('Done! Happy coding.'))
  } catch (err) {
    p.log.error(err.message)
    process.exit(1)
  }
}
