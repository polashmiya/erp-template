import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs-extra'
import { execa } from 'execa'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TEMPLATES_DIR = path.join(__dirname, '..', 'templates', 'default')

export async function createProject({ projectName, apiBaseUrl, theme, packageManager }) {
  const targetDir = path.join(process.cwd(), projectName)

  if (await fs.pathExists(targetDir)) {
    throw new Error(`Directory "${projectName}" already exists.`)
  }

  await fs.copy(TEMPLATES_DIR, targetDir)

  // _package.json → package.json
  const pkgPath = path.join(targetDir, '_package.json')
  await replaceInFile(pkgPath, { '{{PROJECT_NAME}}': projectName })
  await fs.move(pkgPath, path.join(targetDir, 'package.json'))

  // _gitignore → .gitignore (npm strips .gitignore from published packages)
  const gitignoreSrc = path.join(targetDir, '_gitignore')
  if (await fs.pathExists(gitignoreSrc)) {
    await fs.move(gitignoreSrc, path.join(targetDir, '.gitignore'))
  }

  await replaceInFile(path.join(targetDir, 'index.html'), {
    '{{PROJECT_NAME}}': projectName,
  })

  await replaceInFile(path.join(targetDir, '.env.example'), {
    '{{API_BASE_URL}}': apiBaseUrl,
  })

  await fs.writeFile(path.join(targetDir, '.env'), `VITE_API_BASE_URL=${apiBaseUrl}\n`)

  await replaceInFile(path.join(targetDir, 'src', 'lib', 'axios.js'), {
    '{{API_BASE_URL}}': apiBaseUrl,
  })

  await replaceInFile(path.join(targetDir, 'src', 'services', 'authService.js'), {
    '{{API_BASE_URL}}': apiBaseUrl,
  })

  await replaceInFile(path.join(targetDir, 'src', 'App.jsx'), {
    '{{DEFAULT_THEME}}': theme,
  })

  // Write .ibos.json — tracks installed modules and routes
  await fs.writeJson(
    path.join(targetDir, '.ibos.json'),
    { cliVersion: '1.0.0', modules: [], features: {}, routes: [] },
    { spaces: 2 }
  )

  const installArgs = packageManager === 'yarn' ? [] : ['install']
  await execa(packageManager, installArgs, { cwd: targetDir })
}

async function replaceInFile(filePath, replacements) {
  const content = await fs.readFile(filePath, 'utf8')
  const replaced = Object.entries(replacements).reduce(
    (str, [from, to]) => str.split(from).join(to),
    content
  )
  await fs.writeFile(filePath, replaced)
}
