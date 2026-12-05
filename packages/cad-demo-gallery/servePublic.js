#!/usr/bin/env node
process.env.NO_UPDATE_CHECK = '1'

import { spawnSync } from 'node:child_process'

// `public/serve.json` sets cleanUrls:false so
// `canteen-bridge.html?toolbar=host` is not rewritten to a 404 path.
const { status, error } = spawnSync('serve', ['./public/'], {
  stdio: 'inherit',
  shell: true
})

if (error) {
  console.error(error)
  process.exit(1)
}

process.exit(status ?? 1)
