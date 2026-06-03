import fs from 'fs-extra'
import path from 'path'

const CONFIG_FILE = '.ibos.json'

export async function readConfig() {
  const configPath = path.join(process.cwd(), CONFIG_FILE)
  if (!(await fs.pathExists(configPath))) {
    throw new Error(
      'No .ibos.json found. Are you inside an ibos-erp project? Run `ibos-erp init` first.'
    )
  }
  return fs.readJson(configPath)
}

export async function writeConfig(config) {
  await fs.writeJson(path.join(process.cwd(), CONFIG_FILE), config, { spaces: 2 })
}

export async function initConfig(cliVersion) {
  await writeConfig({ cliVersion, modules: [], features: {}, routes: [] })
}
