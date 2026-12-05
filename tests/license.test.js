import test from 'node:test'
import assert from 'node:assert/strict'
import { stamp } from '../scripts/license.js'

test('the copyright year is the current one, and the holder stays', () => {
    const license =
        'Copyright (c) 2024 Source\n\nPermission is hereby granted, free of charge\n'
    const stamped = stamp(license, new Date(2026, 6, 1))
    assert.equal(stamped, license.replace('2024', '2026'))
    assert.equal(stamp(stamped, new Date(2026, 11, 31)), stamped)
    // A fraction left by older runs goes.
    assert.equal(
        stamp(license.replace('2024', '2026.9260478'), new Date(2027, 0, 1)),
        license.replace('2024', '2027')
    )
})

test('a license without a copyright line is left alone', () => {
    assert.equal(stamp('no notice here\n'), 'no notice here\n')
})
