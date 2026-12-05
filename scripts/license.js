// Keep the copyright year in LICENSE current: each run writes this year in
// place of the one there (a fraction from older runs included). Only the
// year is rewritten; the holder after it stays as written.

import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './build.js'

const COPYRIGHT = /^(Copyright \(c\) )\d+(?:\.\d+)?/m

export const stamp = (text, now = new Date()) =>
    text.replace(COPYRIGHT, `$1${now.getFullYear()}`)

export function updateLicense(file = path.join(ROOT, 'LICENSE')) {
    if (!fs.existsSync(file)) return
    const text = fs.readFileSync(file, 'utf8')
    const stamped = stamp(text)
    if (stamped !== text) fs.writeFileSync(file, stamped)
}
