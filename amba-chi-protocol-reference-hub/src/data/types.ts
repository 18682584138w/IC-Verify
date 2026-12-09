export type Protocol = 'APB' | 'AHB' | 'AXI4' | 'CHI'
export type Topic = {
  id: string
  title: string
  ref: string
  sections: [string, string][]
}
export type Guide = {
  name: Protocol
  full: string
  desc: string
  tags: string[]
  version: string
  source: string
  topics: Topic[]
}
export type Signal = {
  name: string
  p: Protocol
  channel: string
  dir: string
  width: string
  meaning: string
  when: string
  sample: string
  usage: string
  related: string[]
  version: string
}
export const topic = (
  id: string,
  title: string,
  ref: string,
  ...sections: [string, string][]
): Topic => ({ id, title, ref, sections })
