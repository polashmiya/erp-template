import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs-extra'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MODULES_DIR = path.join(__dirname, '..', '..', 'modules')
const FEATURE_TEMPLATES_DIR = path.join(__dirname, '..', '..', 'templates', 'modules')

/**
 * Injects a single feature into the project.
 * Mutates `config` in place (modules, features, routes) but does NOT write it.
 * Returns { skipped, manifest } — caller decides when to persist + regenerate routes.
 */
export async function injectFeatureCore(moduleName, featureName, config) {
  const installedFeatures = config.features?.[moduleName] || []
  if (installedFeatures.includes(featureName)) {
    return { skipped: true, manifest: null }
  }

  const manifestPath = path.join(MODULES_DIR, moduleName, 'features', featureName, 'manifest.json')
  if (!(await fs.pathExists(manifestPath))) {
    throw new Error(`Unknown feature: "${moduleName}/${featureName}". No manifest found.`)
  }
  const manifest = await fs.readJson(manifestPath)

  const templateSrc = path.join(FEATURE_TEMPLATES_DIR, moduleName, featureName)
  if (!(await fs.pathExists(templateSrc))) {
    throw new Error(`Template files not found for "${moduleName}/${featureName}".`)
  }

  const targetDir = path.join(process.cwd(), manifest.targetPath)
  if (await fs.pathExists(targetDir)) {
    throw new Error(`"${manifest.targetPath}" already exists in the project.`)
  }

  await fs.copy(templateSrc, targetDir)

  if (!config.modules.includes(moduleName)) config.modules.push(moduleName)
  if (!config.features[moduleName]) config.features[moduleName] = []
  config.features[moduleName].push(featureName)
  if (!config.routes) config.routes = []
  for (const route of manifest.routes) config.routes.push(route)

  return { skipped: false, manifest }
}
