import * as p from '@clack/prompts'
import chalk from 'chalk'
import { createProject } from './create-project.js'

export async function run() {
  console.log()
  p.intro(chalk.bgHex('#3B4FD4').white('  ibos-erp init  '))

  const answers = await p.group(
    {
      projectName: () =>
        p.text({
          message: 'Project name?',
          placeholder: 'my-erp-app',
          defaultValue: 'my-erp-app',
          validate(value) {
            if (!value) return 'Project name is required.'
            if (!/^[a-z0-9-_]+$/.test(value))
              return 'Only lowercase letters, numbers, hyphens, and underscores allowed.'
          },
        }),

      apiBaseUrl: () =>
        p.text({
          message: 'API base URL?',
          placeholder: 'https://devmgm.ibos.io',
          defaultValue: 'https://devmgm.ibos.io',
          validate(value) {
            if (!value) return 'API base URL is required.'
          },
        }),

      theme: () =>
        p.select({
          message: 'Default theme?',
          options: [
            { value: 'light', label: 'Light', hint: 'recommended' },
            { value: 'dark', label: 'Dark' },
            { value: 'system', label: 'System (follows OS)' },
          ],
        }),

      packageManager: () =>
        p.select({
          message: 'Package manager?',
          options: [
            { value: 'yarn', label: 'yarn', hint: 'recommended' },
            { value: 'npm', label: 'npm' },
            { value: 'pnpm', label: 'pnpm' },
          ],
        }),
    },
    {
      onCancel() {
        p.cancel('Cancelled.')
        process.exit(0)
      },
    }
  )

  const spinner = p.spinner()
  spinner.start('Creating project...')

  try {
    await createProject(answers)
    spinner.stop('Project created!')
  } catch (err) {
    spinner.stop('Failed.')
    p.log.error(err.message)
    process.exit(1)
  }

  p.note(
    [
      chalk.cyan(`cd ${answers.projectName}`),
      chalk.cyan(`${answers.packageManager === 'yarn' ? 'yarn dev' : answers.packageManager + ' run dev'}`),
    ].join('\n'),
    'Next steps'
  )

  p.outro(chalk.green('Done! Happy coding.'))
}
