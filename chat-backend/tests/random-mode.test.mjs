import {test} from 'node:test'
import assert from 'node:assert/strict'
import cast from '../../cast-labels.js'

function tab() {
  const stored = new Map(), elements = new Map()
  const element = () => ({
    children: [], attributes: {}, dataset: {},
    append(...nodes) { this.children.push(...nodes) },
    replaceChildren(...nodes) { this.children = nodes },
    setAttribute(key, value) { this.attributes[key] = String(value) },
    querySelector() { return this.image ??= {} },
    addEventListener() {},
    content: {cloneNode: () => ({})}
  })
  globalThis.sessionStorage = {
    getItem: key => stored.get(key) ?? null,
    setItem: (key,value) => stored.set(key,String(value)),
    removeItem: key => stored.delete(key)
  }
  globalThis.document = {
    documentElement: {lang:'en'}, createElement: element, dispatchEvent() {},
    getElementById(id) {
      if (!elements.has(id)) elements.set(id,element())
      return elements.get(id)
    }
  }
  return id => document.getElementById(id)
}

test('Random stays selected while successive replies use different real characters', async () => {
  const by = tab()
  const picker = await import('../../companions.js?fresh')
  assert.ok(Object.hasOwn(cast,picker.companion))
  picker.choose('random')
  const icon = picker.portrait('random')
  assert.ok(icon && Object.keys(cast).every(name => picker.portrait(name) !== icon))
  for (const id of ['pick-home','pick-chat']) assert.equal(by(id).querySelector('img').src,icon)
  const options = by('cast-list').children
  assert.equal(options.length,Object.keys(cast).length+1)
  assert.equal(options.at(-1).attributes['aria-pressed'],'true')
  assert.equal(options.filter(button => button.attributes['aria-pressed']==='true').length,1)
  let previous = 'Ping'
  for (let i=0;i<100;i++) {
    const speaker = picker.speakerForTurn(previous)
    assert.ok(Object.hasOwn(cast,speaker))
    assert.notEqual(speaker,previous)
    assert.equal(picker.companion,'random')
    const retry = picker.speakerForTurn(previous,speaker)
    assert.ok(![previous,speaker].includes(retry))
    previous = speaker
  }
  const restored = await import('../../companions.js?restored')
  assert.equal(restored.companion,'random')
  assert.notEqual(restored.speakerForTurn(previous),previous)
})

test('A fixed choice stops rerolls and a new chat gets a concrete default', async () => {
  tab()
  const picker = await import('../../companions.js?fixed')
  picker.choose('random')
  picker.choose('Pip')
  for (const previous of [undefined,'Ping','Pip']) assert.equal(picker.speakerForTurn(previous),'Pip')
  const restored = await import('../../companions.js?fixedRestored')
  assert.equal(restored.companion,'Pip')
  restored.choose('random')
  restored.choose()
  const name = restored.companion
  assert.ok(Object.hasOwn(cast,name))
  assert.equal(restored.speakerForTurn(name),name)
  assert.equal((await import('../../companions.js?newChat')).companion,name)
})
