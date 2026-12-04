import test from 'node:test'
import assert from 'node:assert/strict'
import { MIN_MATCH, folded, merge, weight } from '../src/js/memory.js'

test('matching folds case only where it keeps every position', () => {
    assert.equal(folded('The Owl'), 'the owl')
    assert.equal(folded('İstanbul'), 'İstanbul') // lowercases to two characters
})

test('answers merge one vote per peer, among the longest', () => {
    const merged = merge([
        {
            L: 30,
            spans: [
                ['a', 3],
                ['b', 1]
            ]
        },
        { L: 28, spans: [['b', 1]] },
        { L: 10, spans: [['c', 100]] }, // too short to vote against the others
        { L: 4, spans: [['d', 1]] } // below MIN_MATCH
    ])
    assert.equal(merged.L, 30)
    assert.equal(merged.peers, 2)
    assert.equal(merged.w, 1)
    assert.deepEqual(merged.spans, [
        ['b', 0.625],
        ['a', 0.375]
    ])
    assert.deepEqual(merge([]), { L: 0, peers: 0, w: 0, spans: [] })
})

test('a peer that counts for less votes for less', () => {
    const merged = merge([
        { L: 30, w: 1, spans: [['cherry', 1]] },
        { L: 30, w: 0.5, spans: [['banana', 1]] }
    ])
    assert.deepEqual(
        merged.spans.map(([text]) => text),
        ['cherry', 'banana']
    )
    assert.ok(Math.abs(merged.spans[0][1] - 1 / 1.5) < 1e-9)
    assert.equal(merged.w, 0.75)
})

test('weight grows with the match', () => {
    assert.equal(weight(MIN_MATCH - 1), 0)
    assert.ok(
        weight(MIN_MATCH) > 0 &&
            weight(30) > weight(MIN_MATCH) &&
            weight(500) <= 0.85
    )
})
