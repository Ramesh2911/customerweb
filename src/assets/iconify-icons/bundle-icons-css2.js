import { promises as fs } from 'node:fs'
import { dirname, join } from 'node:path'

import { cleanupSVG, importDirectory, isEmptyColor, parseColors, runSVGO } from '@iconify/tools'
import { getIcons, getIconsCSS, stringToIcon } from '@iconify/utils'
import riJson from '@iconify/json/json/ri.json'
import lineMdJson from '@iconify/json/json/line-md.json'

// Corrected JSON Sources
const sources = {
  json: [
    {
      filename: join(process.cwd(), 'node_modules/@iconify/json/json/line-md.json'),
      icons: ['home-twotone-alt', 'github', 'document-list', 'document-code', 'image-twotone']
    },
    {
      filename: join(process.cwd(), 'node_modules/@iconify/json/json/ri.json'),
      icons: ['star-fill', 'star-line', 'star-half-line', 'thumb-up-line', 'edit-line', 'user-line', 'close-line']
    }
  ],
  icons: [
    'bx-basket',
    'bi-airplane-engines',
    'tabler-anchor',
    'uit-adobe-alt',
    'twemoji-auto-rickshaw',
    'ri-star-fill',
    'ri-star-line',
    'ri-star-half-line',
    'ri-thumb-up-line',
    'ri-edit-line',
    'ri-user-line',
    'ri-close-line'
  ],
  svg: []
}

// File to save bundle to
const target = join(process.cwd(), 'generated-icons.css')

;(async function () {
  const dir = dirname(target)

  try {
    await fs.mkdir(dir, { recursive: true })
  } catch (err) {
    console.error(err)
  }

  const allIcons = []

  if (sources.icons) {
    const sourcesJSON = sources.json ? sources.json : (sources.json = [])
    const organizedList = organizeIconsList(sources.icons)

    for (const prefix in organizedList) {
      const filename = join(process.cwd(), `node_modules/@iconify/json/json/${prefix}.json`)

      sourcesJSON.push({
        filename,
        icons: organizedList[prefix]
      })
    }
  }

  if (sources.json) {
    for (const item of sources.json) {
      const filename = typeof item === 'string' ? item : item.filename
      const content = JSON.parse(await fs.readFile(filename, 'utf8'))

      if (typeof item !== 'string' && item.icons?.length) {
        const filteredContent = getIcons(content, item.icons)

        if (!filteredContent) throw new Error(`Cannot find required icons in ${filename}`)
        allIcons.push(filteredContent)
      } else {
        allIcons.push(content)
      }
    }
  }

  const cssContent = allIcons
    .map(iconSet => getIconsCSS(iconSet, Object.keys(iconSet.icons), { iconSelector: '.{prefix}-{name}' }))
    .join('\n')

  await fs.writeFile(target, cssContent, 'utf8')
  console.log(`Saved CSS to ${target}!`)
})().catch(err => {
  console.error(err)
})

// Utility function to sort icons by prefix
function organizeIconsList(icons) {
  const sorted = {}

  icons.forEach(icon => {
    const item = stringToIcon(icon)

    if (!item) return
    const prefix = item.prefix
    const prefixList = sorted[prefix] ? sorted[prefix] : (sorted[prefix] = [])
    const name = item.name

    if (!prefixList.includes(name)) prefixList.push(name)
  })

  return sorted
}
