import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from '../src/data/burst.ts'
const example = {
  address: '0x100C',
  bits: 64,
  size: 4,
  beats: 4,
  kind: 'WRAP',
  strobe: '',
}
test('WRAP rotates through the aligned window', () => {
  const out = calculate(example)
  assert.deepEqual(
    out.map((x) => x.addr),
    [0x100cn, 0x1000n, 0x1004n, 0x1008n],
  )
  assert.deepEqual(
    out.map((x) => x.mask),
    [240n, 15n, 240n, 15n],
  )
  assert.deepEqual(
    out.map((x) => x.last),
    [false, false, false, true],
  )
})
test('unaligned first INCR beat and sparse strobe', () => {
  const out = calculate({
    ...example,
    address: '0x07',
    kind: 'INCR',
    strobe: '0x80',
  })
  assert.deepEqual(
    [out[0].lo, out[0].hi, out[0].active, out[1].addr],
    [7n, 7n, 128n, 8n],
  )
})
test('FIXED retains unaligned byte lane mask', () => {
  const out = calculate({
    ...example,
    address: '0x7',
    kind: 'FIXED',
    strobe: '0',
  })
  assert.deepEqual(
    out.map((x) => x.mask),
    [128n, 128n, 128n, 128n],
  )
  assert.equal(out[0].active, 0n)
})
test('4KB edge is legal only when every byte is on the same page', () => {
  assert.equal(
    calculate({ ...example, kind: 'INCR', address: '0xfff', beats: 1 })[0].hi,
    7n,
  )
  assert.throws(
    () => calculate({ ...example, kind: 'INCR', address: '0xfff', beats: 2 }),
    /4KB/,
  )
})
test('rejects invalid encodings and strobes', () => {
  for (const change of [
    { address: '-1' },
    { address: '0x' },
    { beats: 3 },
    { kind: 'FIXED', beats: 17 },
    { kind: 'INCR', beats: 257 },
    { address: '0x1001' },
    { size: 16 },
    { strobe: '0x01' },
    { strobe: '0x100' },
    { strobe: 'oops' },
  ])
    assert.throws(() => calculate({ ...example, ...change }))
})
test('wide addresses and 1024-bit masks retain integer precision', () => {
  const out = calculate({
    ...example,
    address: '0x1234567812345000',
    bits: 1024,
    size: 128,
    kind: 'INCR',
  })
  assert.equal(out[1].addr, 0x1234567812345080n)
  assert.equal(out[0].mask, (1n << 128n) - 1n)
})
