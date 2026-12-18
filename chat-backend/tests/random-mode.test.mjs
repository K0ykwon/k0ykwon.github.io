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
  assert.equal(picker.companion,'random')
  picker.updateCast()
  assert.equal(by('current-name').textContent,'Random')
  const icon = picker.portrait('random')
  assert.ok(icon && Object.keys(cast).every(name => picker.portrait(name) !== icon))
  for (const id of ['pick-home','pick-chat']) assert.equal(by(id).querySelector('img').src,icon)
  const options = by('cast-list').children
  assert.equal(options.length,Object.keys(cast).length+1)
  assert.equal(options.at(-1).attributes['aria-pressed'],'true')
  assert.equal(options.at(-1).children[1].children[1].textContent,'Surprising me')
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

test('An explicit choice survives reload until returning to Random', async () => {
  const by = tab()
  const picker = await import('../../companions.js?fixed')
  picker.choose('Pip')
  for (const previous of [undefined,'Ping','Pip']) assert.equal(picker.speakerForTurn(previous),'Pip')
  const restored = await import('../../companions.js?fixedRestored')
  assert.equal(restored.companion,'Pip')
  document.documentElement.lang='ko'
  restored.choose('random')
  assert.equal(by('current-name').textContent,'랜덤')
  assert.equal(by('cast-list').children.at(-1).children[1].children[1].textContent,'깜짝 등장')
  assert.equal(restored.companion,'random')
  assert.equal((await import('../../companions.js?newChat')).companion,'random')
})

test('Legacy auto-picks and unknown selections cannot silently pin a character', async () => {
  tab()
  sessionStorage.setItem('pip.companion.v1','Ping')
  const picker = await import('../../companions.js?legacy')
  assert.equal(picker.companion,'random')
  picker.choose('Mallow')
  picker.choose()
  assert.equal(picker.companion,'random')
  sessionStorage.setItem('pip.companion.v2','unknown')
  assert.equal((await import('../../companions.js?invalid')).companion,'random')
})

test('Random works without tab storage', async () => {
  tab()
  globalThis.sessionStorage = undefined
  const picker = await import('../../companions.js?noStorage')
  assert.equal(picker.companion,'random')
  picker.choose('Pip')
  assert.equal(picker.speakerForTurn(),'Pip')
  picker.choose('random')
  assert.notEqual(picker.speakerForTurn('Pip'),'Pip')
})
