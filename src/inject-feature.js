import * as p from '@clack/prompts'
import chalk from 'chalk'
import { readConfig, writeConfig } from './utils/ibos-config.js'
import { regenerateRoutes } from './utils/route-injector.js'
import { injectFeatureCore } from './utils/inject-core.js'

export async function injectFeature(moduleName, featureName) {
  console.log()
  p.intro(chalk.bgHex('#3B4FD4').white(`  ibos-erp ${moduleName}/${featureName}  `))

  try {
    const config = await readConfig()

    const { skipped, manifest } = await injectFeatureCore(moduleName, featureName, config)

    if (skipped) {
      p.log.warn(`"${moduleName}/${featureName}" is already installed.`)
      p.outro(chalk.yellow('Nothing to do.'))
      process.exit(0)
    }

    const spinner = p.spinner()
    spinner.start(`Injecting ${manifest.displayName}...`)

    await writeConfig(config)
    await regenerateRoutes(process.cwd(), config.routes)

    spinner.stop(`${manifest.displayName} injected!`)
    p.note(manifest.routes.map((r) => chalk.cyan(`/${r.path}`)).join('\n'), 'Routes added')
    p.outro(chalk.green('Done! Happy coding.'))
  } catch (err) {
    p.log.error(err.message)
    process.exit(1)
  }
}
