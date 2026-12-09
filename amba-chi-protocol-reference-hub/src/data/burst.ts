export type BurstInput = {
  address: string
  bits: number
  size: number
  beats: number
  kind: string
  strobe: string
}
export function calculate({
  address,
  bits,
  size,
  beats,
  kind,
  strobe,
}: BurstInput) {
  const pattern = /^(?:0x[0-9a-f]+|[0-9]+)$/i
  if (!pattern.test(address.trim()))
    throw Error('请输入十进制地址或以 0x 开头的十六进制地址。')
  if (
    ![8, 16, 32, 64, 128, 256, 512, 1024].includes(bits) ||
    !Number.isInteger(Math.log2(size)) ||
    size < 1 ||
    size > bits / 8
  )
    throw Error('每拍字节数必须为 2 的幂，且不能超过总线宽度。')
  if (
    !['FIXED', 'INCR', 'WRAP'].includes(kind) ||
    !Number.isInteger(beats) ||
    beats < 1 ||
    beats > (kind === 'INCR' ? 256 : 16)
  )
    throw Error('拍数超出所选突发类型的允许范围。')
  const start = BigInt(address),
    step = BigInt(size),
    len = BigInt(beats),
    lanes = BigInt(bits / 8),
    aligned = (start / step) * step
  if (start >= 1n << 64n) throw Error('起始地址超出 64 位地址范围。')
  if (kind === 'WRAP' && (![2, 4, 8, 16].includes(beats) || start !== aligned))
    throw Error('WRAP 需要 2、4、8 或 16 拍，且起始地址按每拍字节数对齐。')
  if (strobe.trim() && !pattern.test(strobe.trim()))
    throw Error('WSTRB 应为十进制或十六进制位掩码。')
  const span = step * len,
    base = (start / span) * span,
    selected = strobe.trim() ? BigInt(strobe) : null
  return Array.from({ length: beats }, (_, i) => {
    const addr =
      kind === 'FIXED' || i === 0
        ? start
        : kind === 'INCR'
          ? aligned + BigInt(i) * step
          : base + ((start - base + BigInt(i) * step) % span)
    const end = (addr / step) * step + step - 1n
    if (end / 4096n !== start / 4096n)
      throw Error('该突发跨越 4KB 边界，请拆成两笔事务。')
    const lo = addr % lanes,
      hi = end % lanes,
      mask = ((1n << (hi - lo + 1n)) - 1n) << lo,
      active = i === 0 && selected !== null ? selected : mask
    if ((active & ~mask) !== 0n)
      throw Error('首拍 WSTRB 选中了地址与传输大小允许范围以外的字节。')
    return { addr, mask, active, lo, hi, last: i === beats - 1 }
  })
}
