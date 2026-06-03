#!/usr/bin/env node
import { run } from '../src/index.js'
import { injectFeature } from '../src/inject-feature.js'
import { injectModule } from '../src/inject-module.js'

const args = process.argv.slice(2)
const command = args[0]

if (!command || command === 'init') {
  run()
} else if (command.includes('/')) {
  const [moduleName, featureName] = command.split('/')
  if (!moduleName || !featureName) {
    console.error('Invalid format. Use: ibos-erp <module>/<feature>')
    process.exit(1)
  }
  injectFeature(moduleName, featureName)
} else {
  injectModule(command)
}
