export interface AhoOptions {
  ignoreCase?: boolean
}

export interface Match<T> {
  start: number
  end: number
  index: number
  pattern: string
  payload: T
}

export interface Matcher<T> {
  matchAll: (text: string) => IterableIterator<Match<T>>
  search: (text: string) => Match<T>[]
  test: (text: string) => boolean
}

type Node<T> = {
  next: Record<string, Node<T>>
  fail?: Node<T>
  out: Out<T>[]
}

type Out<T> = {
  len: number
  index: number
  pattern: string
  payload: T
}

export function build(
  patterns: readonly string[],
  opts?: AhoOptions,
): Matcher<number>

export function build<T>(
  patterns: readonly (readonly [string, T])[],
  opts?: AhoOptions,
): Matcher<T>

export function build<T = number>(
  patterns: readonly (string | readonly [string, T])[],
  opts: AhoOptions = {},
): Matcher<T> {
  const ignoreCase = !!opts.ignoreCase
  const norm = (s: string) => (ignoreCase ? s.toLowerCase() : s)

  const root: Node<T> = {
    next: Object.create(null),
    out: [],
  }

  for (const [i, pattern] of patterns.entries()) {
    const entry = pattern
    const pat = Array.isArray(entry) ? entry[0] : entry
    if (pat.length === 0) continue

    const payload: T = Array.isArray(entry) ? entry[1] : i
    const original = pat
    const normalized = norm(pat)

    let node = root
    for (let k = 0; k < normalized.length; k++) {
      const ch = normalized.charAt(k)
      let child = node.next[ch]
      if (child === undefined) {
        child = {
          next: Object.create(null),
          out: [],
        }
        node.next[ch] = child
      }
      node = child
    }

    node.out.push({
      len: normalized.length,
      index: i,
      pattern: original,
      payload,
    })
  }

  let queue: Node<T>[] = Object.values(root.next)
  for (let i = 0; i < queue.length; i++) queue[i]!.fail = root

  while (queue.length) {
    const nextLevel: Node<T>[] = []
    for (const element of queue) {
      const r = element!
      const entries = Object.entries(r.next)
      for (const entry of entries) {
        const [ch, s] = entry!

        let f: Node<T> = r.fail ?? root
        while (f !== root && f.next[ch] === undefined) f = f.fail ?? root
        s.fail = f.next[ch] ?? root

        const failOut = s.fail.out
        if (failOut.length) {
          for (let u = 0; u < failOut.length; u++) s.out.push(failOut[u]!)
        }

        nextLevel.push(s)
      }
    }
    queue = nextLevel
  }

  function* matchAll(text: string): IterableIterator<Match<T>> {
    const scan = ignoreCase ? text.toLowerCase() : text
    let state: Node<T> = root

    for (let i = 0; i < scan.length; i++) {
      const ch = scan.charAt(i)

      while (state !== root && state.next[ch] === undefined) {
        state = state.fail ?? root
      }
      const nxt = state.next[ch]
      state = nxt ?? root

      if (state.out.length) {
        const end = i + 1
        for (let j = 0; j < state.out.length; j++) {
          const o = state.out[j]!
          yield {
            start: end - o.len,
            end,
            index: o.index,
            pattern: o.pattern,
            payload: o.payload,
          }
        }
      }
    }
  }

  const search = (text: string): Match<T>[] => Array.from(matchAll(text))
  const test = (text: string): boolean => !matchAll(text).next().done

  return { matchAll, search, test }
}
