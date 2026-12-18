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

test('A fresh tab draws one character and keeps that speaker across replies and reloads', async () => {
  const by = tab()
  const picker = await import('../../companions.js?fresh')
  const first = picker.companion
  assert.ok(Object.hasOwn(cast,first))
  picker.updateCast()
  assert.equal(by('current-name').textContent,first)
  for (const id of ['pick-home','pick-chat']) assert.equal(by(id).querySelector('img').src,picker.portrait(first))
  const selected = by('cast-list').children.filter(button => button.attributes['aria-pressed']==='true')
  assert.equal(selected.length,1)
  assert.equal(selected[0].children[1].children[0].textContent,first)
  assert.equal(picker.speakerForTurn(),first)
  assert.equal(picker.speakerForTurn(first),first)
  assert.equal(picker.speakerForTurn(first,first),first)
  assert.equal((await import('../../companions.js?freshReload')).companion,first)
})

test('Explicit Random stays selected while successive replies use different real characters', async () => {
  const by = tab()
  const picker = await import('../../companions.js?explicitRandom')
  picker.choose('random')
  assert.equal(picker.companion,'random')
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
  assert.equal((await import('../../companions.js?randomReload')).companion,'random')
})

test('Starting a new chat with a fixed speaker picks a different single character', async () => {
  tab()
  const picker = await import('../../companions.js?reset')
  for (const previous of Object.keys(cast)) {
    picker.choose(previous)
    picker.choose()
    assert.ok(Object.hasOwn(cast,picker.companion))
    assert.notEqual(picker.companion,previous)
    assert.equal(picker.speakerForTurn(picker.companion),picker.companion)
  }
  assert.equal((await import('../../companions.js?afterReset')).companion,picker.companion)
})

test('An invalid saved choice is replaced with a real character', async () => {
  tab()
  sessionStorage.setItem('pip.companion.v2','unknown')
  const picker = await import('../../companions.js?invalid')
  assert.ok(Object.hasOwn(cast,picker.companion))
  assert.equal(sessionStorage.getItem('pip.companion.v2'),picker.companion)
})

test('A single default and explicit Random both work without tab storage', async () => {
  tab()
  globalThis.sessionStorage = undefined
  const picker = await import('../../companions.js?noStorage')
  assert.ok(Object.hasOwn(cast,picker.companion))
  assert.equal(picker.speakerForTurn(picker.companion),picker.companion)
  picker.choose('Pip')
  assert.equal(picker.speakerForTurn(),'Pip')
  picker.choose('random')
  assert.notEqual(picker.speakerForTurn('Pip'),'Pip')
})

test('Home previews commit on send but leave a resumed conversation alone', async () => {
  tab()
  const picker=await import('../../companions.js?preview')
  const first=picker.companion
  picker.redrawHome(true)
  assert.notEqual(picker.companion,first)
  picker.finishPreview()
  assert.equal(picker.companion,first)
  picker.redrawHome(true)
  const shown=picker.companion
  picker.finishPreview(true)
  assert.equal(picker.speakerForTurn(),shown)
  assert.equal((await import('../../companions.js?previewReload')).companion,shown)
})

test('Home reloads draw different single speakers, including with a saved chat',async()=>{
  tab()
  const initial=await import('../../companions.js?initialHome')
  let last=initial.companion
  for(const [i,saved] of [false,false,true,true,true].entries()){
    const picker=await import('../../companions.js?home'+i)
    picker.redrawHome(saved)
    assert.ok(Object.hasOwn(cast,picker.companion))
    assert.notEqual(picker.companion,last)
    last=picker.companion
    assert.equal(picker.speakerForTurn(last),last)
  }
})

test('The floating speaker belongs to the section, changes on navigation and stays until clicked',async()=>{
  tab()
  const picker=await import('../../companions.js?floating')
  const pick=picker.pagePicker()
  const original=picker.companion
  const writing=['Quill','Rolo','Pearl']
  const first=pick('writing','writing',writing)
  assert.ok(writing.includes(first))
  assert.equal(pick('writing','writing',writing),first)
  const blog=pick('blog/tinyvit','writing',writing)
  assert.ok(writing.includes(blog))
  assert.notEqual(blog,first)
  const next=pick('blog/coast','writing',writing)
  assert.notEqual(next,blog)
  assert.equal(pick('home','home',[]),null)
  const back=pick('writing','writing',writing)
  assert.notEqual(back,next)
  assert.notEqual(picker.pagePicker()('writing','writing',writing),back)
  assert.equal(picker.companion,original)
  picker.choose(back)
  assert.equal(picker.speakerForTurn(),back)
})
