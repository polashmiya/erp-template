import fs from 'fs-extra'
import path from 'path'

export async function regenerateRoutes(projectDir, routes) {
  const routesFile = path.join(projectDir, 'src', 'router', 'injected-routes.jsx')

  if (!(await fs.pathExists(routesFile))) {
    throw new Error(
      'src/router/injected-routes.jsx not found. Make sure this is a valid ibos-erp project.'
    )
  }

  if (!routes || routes.length === 0) {
    await fs.writeFile(
      routesFile,
      `// Auto-managed by ibos-erp CLI — do not edit manually\nexport const injectedRoutes = []\n`
    )
    return
  }

  // Deduplicate component imports
  const seen = new Set()
  const imports = []
  for (const r of routes) {
    if (!seen.has(r.component)) {
      seen.add(r.component)
      imports.push(`const ${r.component} = lazy(() => import('${r.importPath}'))`)
    }
  }

  const routeEntries = routes
    .map((r) => `  { path: '${r.path}', element: <${r.component} /> }`)
    .join(',\n')

  const content = `// Auto-managed by ibos-erp CLI — do not edit manually
import React, { lazy } from 'react'

${imports.join('\n')}

export const injectedRoutes = [
${routeEntries},
]
`
  await fs.writeFile(routesFile, content)
}
