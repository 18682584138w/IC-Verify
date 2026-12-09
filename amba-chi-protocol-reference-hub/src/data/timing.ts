import type { Protocol } from './types'
export type Wave = {
  p: Protocol
  id: string
  title: string
  desc: string
  ref: string
  rows: [string, string[]][]
  events?: [string, string, string, string][]
}
const row = (name: string, values: string): [string, string[]] => [
  name,
  values.split(' '),
]
const w = (
  p: Protocol,
  id: string,
  title: string,
  desc: string,
  ref: string,
  ...rows: [string, string[]][]
): Wave => ({ p, id, title, desc, ref, rows })
const ap = (id: string, title: string, wait: boolean, read: boolean) =>
  w(
    'APB',
    id,
    title,
    wait
      ? 'PREADY 在首个 ACCESS 为低。地址与写数据保持至下一个 ACCESS 完成。'
      : 'SETUP 建立地址，下一周期 ACCESS 在 PREADY 为高时完成访问。',
    '第 3 章 Transfers',
    row('PSEL', '0 1 1 ' + (wait ? '1' : '0') + ' 0'),
    row('PENABLE', '0 0 1 ' + (wait ? '1' : '0') + ' 0'),
    row('PWRITE', read ? '0 0 0 0 0' : '0 1 1 ' + (wait ? '1' : '0') + ' 0'),
    row('PREADY', wait ? '1 1 0 1 1' : '1 1 1 1 1'),
    row('PADDR', wait ? '· 0x20 0x20 0x20 ·' : '· 0x20 0x20 · ·'),
    row(
      read ? 'PRDATA' : 'PWDATA',
      read ? '· · 0xA5 · ·' : wait ? '· 0xA5 0xA5 0xA5 ·' : '· 0xA5 0xA5 · ·',
    ),
  )
const handshake = (
  id: string,
  title: string,
  v: string,
  r: string,
  data: string,
  note: string,
) =>
  w(
    'AXI4',
    id,
    title,
    note,
    'A3.2 Basic read and write transactions',
    row('WVALID', v),
    row('WREADY', r),
    row('WDATA', data),
  )
export const waves: Wave[] = [
  ap('write', '基本写传输', false, false),
  ap('wait', '带等待的写传输', true, false),
  ap('read', '基本读传输', false, true),
  w(
    'APB',
    'back',
    '连续外设访问',
    '同一外设保持选中。两笔访问间 PENABLE 回到低电平。',
    '第 3 章',
    row('PSEL', '0 1 1 1 1 0'),
    row('PENABLE', '0 0 1 0 1 0'),
    row('PREADY', '1 1 1 1 1 1'),
    row('PWRITE', '0 1 1 1 1 0'),
    row('PADDR', '· 0x04 0x04 0x08 0x08 ·'),
    row('PWDATA', '· 0xA1 0xA1 0xB2 0xB2 ·'),
  ),
  ...['pipeline', 'wait', 'burst'].map((id, i) =>
    w(
      'AHB',
      id,
      ['地址与数据流水线', 'HREADY 等待周期', 'INCR4 连续写入'][i],
      i === 1
        ? 'A 的数据阶段等待一周期，地址 B 也随之保持。'
        : '地址先行一周期，当前写数据对应上一笔已接受地址。',
      '第 3 章 Transfers',
      row(
        'HTRANS',
        i === 1
          ? 'NONSEQ NONSEQ NONSEQ IDLE IDLE'
          : i === 2
            ? 'NONSEQ SEQ SEQ SEQ IDLE'
            : 'NONSEQ NONSEQ NONSEQ IDLE IDLE',
      ),
      row(
        'HADDR',
        i === 1
          ? '0x00 0x04 0x04 · ·'
          : i === 2
            ? '0x00 0x04 0x08 0x0C ·'
            : '0x00 0x04 0x08 · ·',
      ),
      row(
        'HBURST',
        i === 2
          ? 'INCR4 INCR4 INCR4 INCR4 ·'
          : i === 1
            ? 'SINGLE SINGLE SINGLE · ·'
            : 'SINGLE SINGLE SINGLE · ·',
      ),
      row('HWRITE', i === 2 ? '1 1 1 1 0' : '1 1 1 0 0'),
      row(
        'HWDATA',
        i === 1 ? '· A A B ·' : i === 2 ? '· A B C D' : '· A B C ·',
      ),
      row('HREADY', i === 1 ? '1 0 1 1 1' : '1 1 1 1 1'),
    ),
  ),
  handshake(
    'single',
    '单周期握手',
    '0 1 0 0',
    '1 1 1 1',
    '· A · ·',
    '接收方提前就绪，载荷 A 在 VALID 有效的首个边沿传送。',
  ),
  handshake(
    'stall',
    '多周期等待',
    '0 1 1 1 0',
    '0 0 0 1 1',
    '· A A A ·',
    'VALID 和 WDATA 在等待期间保持，第四个周期末传送 A。',
  ),
  handshake(
    'backpressure',
    '接收端反压',
    '1 1 1 1 1',
    '1 0 0 1 1',
    'A B B B C',
    '接收 A 后撤销 READY，B 保持到接收方恢复，随后传送 C。',
  ),
  handshake(
    'continuous',
    '连续传输',
    '1 1 1 1',
    '1 1 1 1',
    'A B C D',
    '每个上升沿都完成一拍。信号连续为高时不需要插入低电平。',
  ),
  handshake(
    'late',
    'READY 延迟到达',
    '0 1 1 0',
    '0 0 1 0',
    '· A A ·',
    '发送方先给出 VALID，接收方在后一周期接受。',
  ),
  w(
    'AXI4',
    'write',
    'AW / W / B 写事务',
    '两拍 INCR 写入，AWLEN=1。接收地址和最后一拍 W 后才产生 BVALID。',
    'A3.3',
    row('AWVALID', '1 0 0 0'),
    row('AWREADY', '1 1 1 1'),
    row('WVALID', '0 1 1 0'),
    row('WREADY', '1 1 1 1'),
    row('WDATA', '· A B ·'),
    row('WLAST', '0 0 1 0'),
    row('BVALID', '0 0 0 1'),
    row('BREADY', '1 1 1 1'),
    row('BRESP', '· · · OKAY'),
  ),
  w(
    'AXI4',
    'read',
    'AR / R 读事务',
    'ARLEN=1，地址接受后收到两拍数据。第二个 R 握手带 RLAST，读事务完成。',
    'A3.2',
    row('ARVALID', '1 0 0 0'),
    row('ARREADY', '1 1 1 1'),
    row('RVALID', '0 0 1 1'),
    row('RREADY', '1 1 1 1'),
    row('RDATA', '· · A B'),
    row('RLAST', '0 0 0 1'),
  ),
  w(
    'AXI4',
    'ids',
    'Outstanding 与 ID 交错',
    '两个两拍读事务先后发出，不同 ID 的返回数据可交错。ID 2 在示例中先完成。',
    'A5–A6',
    row('ARVALID', '1 1 0 0 0 0'),
    row('ARREADY', '1 1 1 1 1 1'),
    row('ARID', '1 2 · · · ·'),
    row('RVALID', '0 0 1 1 1 1'),
    row('RREADY', '1 1 1 1 1 1'),
    row('RID', '· · 2 1 2 1'),
    row('RDATA', '· · B0 A0 B1 A1'),
    row('RLAST', '0 0 0 0 1 1'),
  ),
  {
    p: 'CHI',
    id: 'read',
    title: 'ReadNoSnp 读事务',
    ref: '§2.3 · Figure 2-6',
    desc: '展示请求方接口，Order=0，ExpCompAck=0。假设全部读数据可由一个数据 flit 返回。',
    rows: [],
    events: [
      ['RN0', 'Home', 'REQ', 'ReadNoSnp'],
      ['Home', 'RN0', 'DAT', 'CompData'],
    ],
  },
  {
    p: 'CHI',
    id: 'write',
    title: 'WriteNoSnpFull 写事务',
    ref: '§2.3 · Figure 2-8',
    desc: '展示请求方接口，单个数据 flit 足以承载本次数据，完成与缓冲分配分开发送。',
    rows: [],
    events: [
      ['RN0', 'Home', 'REQ', 'WriteNoSnpFull'],
      ['Home', 'RN0', 'RSP', 'DBIDResp'],
      ['RN0', 'Home', 'DAT', 'NonCopyBackWrData'],
      ['Home', 'RN0', 'RSP', 'Comp'],
    ],
  },
  {
    p: 'CHI',
    id: 'snoop',
    title: 'ReadUnique 与 Snoop',
    ref: '第 2、4、5 章',
    desc: 'RN1 持有干净共享副本，Home 已有最新数据。假设一次数据返回，ExpCompAck=1。每一步表示消息顺序，间隔由实现决定。',
    rows: [],
    events: [
      ['RN0', 'Home', 'REQ', 'ReadUnique'],
      ['Home', 'RN1', 'SNP', 'SnpUnique'],
      ['RN1', 'Home', 'RSP', 'SnpResp · I'],
      ['Home', 'RN0', 'DAT', 'CompData · UC'],
      ['RN0', 'Home', 'RSP', 'CompAck'],
    ],
  },
]
