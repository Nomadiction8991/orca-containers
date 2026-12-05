// The child-process environment: variables inherited from the plugin host that must not reach the CLIs.
import { test } from 'node:test'
import assert from 'node:assert/strict'

// CHILD_ENV is built when the module loads, so the variables are set before importing it.
process.env.DOCKER_HOST = 'tcp://203.0.113.1:2375'
process.env.ELECTRON_RUN_AS_NODE = '1'
const { CHILD_ENV, run } = await import('../lib/exec.mjs')

test('CHILD_ENV drops the inherited variables and leaves the parent environment alone', () => {
  assert.equal('DOCKER_HOST' in CHILD_ENV, false)
  assert.equal('ELECTRON_RUN_AS_NODE' in CHILD_ENV, false)
  assert.equal(process.env.ELECTRON_RUN_AS_NODE, '1')
})

test('a spawned process does not see the dropped variables', async () => {
  const res = await run('/bin/sh', ['-c', 'printf %s "${DOCKER_HOST-unset},${ELECTRON_RUN_AS_NODE-unset}"'])
  assert.equal(res.stdout, 'unset,unset')
})
