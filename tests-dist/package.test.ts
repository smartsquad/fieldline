import { describe, expect, it } from 'vitest'
import { mountTaggingInput } from '../dist/js/index.js'

describe('built package', () => {
  it('mounts a template from dist', () => {
    const host = document.createElement('div')
    document.body.append(host)
    const handle = mountTaggingInput(host, {
      chips: [{ id: 'user', label: 'User' }],
      template: 'Hi {{user}}',
    })
    expect(handle.getValue().text).toBe('Hi User')
    handle.destroy()
    expect(host.querySelector('tagging-input')).toBeNull()
  })
})
