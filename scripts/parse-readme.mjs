import fs from 'node:fs'
import path from 'node:path'

const source = process.argv[2]
const destination = process.argv[3]
if (!source || !destination) throw new Error('Usage: node scripts/parse-readme.mjs <README.md> <tools.json>')

const markdown = fs.readFileSync(source, 'utf8')
const lines = markdown.split(/\r?\n/)
const tools = []
let section = 'Uncategorized'
let subsection = ''

for (const line of lines) {
  const heading = line.match(/^#{1,4}\s+(?:\[\]\([^)]*\))?\s*(.+?)\s*$/)
  if (heading) {
    const cleanHeading = heading[1].replace(/\s+/g, ' ').trim()
    if (line.startsWith('# ')) section = cleanHeading
    else subsection = cleanHeading
  }
  if (!line.trimStart().startsWith('|') || !line.includes('](')) continue
  const match = line.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/)
  if (!match) continue
  const name = match[1].replace(/[*_`]/g, '').trim()
  const url = match[2].trim()
  const description = line.slice(match.index + match[0].length).replace(/^\s*\|\s*/, '').replace(/\|\s*$/, '').trim()
  if (!name || !url || name.toLowerCase() === 'link') continue
  tools.push({ id: `${tools.length + 1}`, name, url, description: description || 'Open this source in a new tab.', category: section, subcategory: subsection })
}

const unique = tools.filter((tool, index, all) => all.findIndex((candidate) => candidate.url === tool.url && candidate.name === tool.name) === index)
fs.mkdirSync(path.dirname(destination), { recursive: true })
fs.writeFileSync(destination, `${JSON.stringify(unique, null, 2)}\n`)
console.log(`Generated ${unique.length} tools at ${destination}`)
