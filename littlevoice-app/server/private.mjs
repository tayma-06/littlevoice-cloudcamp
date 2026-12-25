import { createDecipheriv, createCipheriv, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// One local installation key. In-memory demo and test servers need no key on disk.
let key = randomBytes(32)
let loaded = false
export function loadLocalKey() {
  if (loaded) return
  const filename = process.env.LITTLEVOICE_KEY_FILE || fileURLToPath(new URL('../.littlevoice/media.key', import.meta.url))
  try {
    writeFileSync(filename, randomBytes(32), { flag:'wx', mode:0o600 })
  } catch(error) {
    if(error.code !== 'EEXIST') throw error
  }
  key = readFileSync(filename)
  if (key.length !== 32) throw new Error('Invalid LittleVoice media key.')
  loaded = true
}

export function seal(text) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm',key,iv)
  const encrypted = Buffer.concat([cipher.update(text,'utf8'),cipher.final()])
  return Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64')
}

export function open(value) {
  const bytes = Buffer.from(value, 'base64')
  const cipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0,12))
  cipher.setAuthTag(bytes.subarray(12,28))
  return Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString('utf8')
}
