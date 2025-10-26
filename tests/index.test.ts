import { describe, expect, it } from 'vitest'
import { build, type Match } from '../src/index.js'

describe('aho-corasick', () => {
  it('search with overlaps (ushers)', () => {
    const ac = build(['he', 'she', 'his', 'hers'])
    const text = 'ushers'

    const res = ac.search(text)
    expect(res).toEqual<Match<number>[]>([
      { start: 1, end: 4, index: 1, pattern: 'she', payload: 1 },
      { start: 2, end: 4, index: 0, pattern: 'he', payload: 0 },
      { start: 2, end: 6, index: 3, pattern: 'hers', payload: 3 },
    ])

    expect([...ac.matchAll(text)]).toEqual(res)

    expect(ac.test(text)).toBe(true)
    expect(ac.test('xyz')).toBe(false)
  })

  it('overlapping patterns (ababa)', () => {
    const ac = build(['aba', 'bab'])
    const text = 'ababa'
    const res = ac.search(text)

    expect(res).toEqual<Match<number>[]>([
      { start: 0, end: 3, index: 0, pattern: 'aba', payload: 0 },
      { start: 1, end: 4, index: 1, pattern: 'bab', payload: 1 },
      { start: 2, end: 5, index: 0, pattern: 'aba', payload: 0 },
    ])
  })

  it('payload variant + ignoreCase', () => {
    const ac = build(
      [
        ['Cat', { id: 1 }],
        ['car', { id: 2 }],
      ],
      { ignoreCase: true },
    )

    const text = 'A CAT in a car'
    const res = ac.search(text)

    expect(res.map((m) => [m.pattern, m.payload.id])).toEqual([
      ['Cat', 1],
      ['car', 2],
    ])

    expect(res).toMatchObject([
      { start: 2, end: 5 }, // CAT
      { start: 11, end: 14 }, // car
    ])
  })

  it('case-sensitive by default', () => {
    const ac = build([
      ['Cat', { id: 1 }],
      ['car', { id: 2 }],
    ])

    const res = ac.search('A CAT in a car')
    expect(res.map((m) => m.pattern)).toEqual(['car'])
  })

  it('skips empty patterns and handles no patterns', () => {
    const ac1 = build(['', 'a'])
    expect(ac1.search('a')).toEqual([
      { start: 0, end: 1, index: 1, pattern: 'a', payload: 1 },
    ])

    const ac2 = build([])
    expect(ac2.search('anything')).toEqual([])
    expect(ac2.test('anything')).toBe(false)
  })
})
