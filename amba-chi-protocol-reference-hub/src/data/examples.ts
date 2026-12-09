export const channelRows = [
  [
    'AW',
    '写地址',
    '发起方 → 目标',
    '发布写入起点、拍数和属性。',
    'AWADDR',
    'AWLEN',
  ],
  [
    'W',
    '写数据',
    '发起方 → 目标',
    '每次握手交付一拍，最后一拍带 WLAST。',
    'WSTRB',
    'WLAST',
  ],
  [
    'B',
    '写响应',
    '目标 → 发起方',
    '一个突发获得一份完成响应。',
    'BRESP',
    'BID',
  ],
  [
    'AR',
    '读地址',
    '发起方 → 目标',
    '提交读事务，指定拍大小与地址模式。',
    'ARADDR',
    'ARLEN',
  ],
  [
    'R',
    '读数据',
    '目标 → 发起方',
    '逐拍返回数据与状态，RLAST 标识突发结束。',
    'RDATA',
    'RLAST',
  ],
]
export const cacheRows = [
  ['0000', '0000', 'Device Non-bufferable', '写响应必须来自最终目标。'],
  ['0001', '0001', 'Device Bufferable', '允许中间节点按规范返回写响应。'],
  [
    '0010',
    '0010',
    'Normal Non-cacheable Non-bufferable',
    '可修改事务，不分配缓存。',
  ],
  [
    '0011',
    '0011',
    'Normal Non-cacheable Bufferable',
    '支持缓冲写入，不分配缓存。',
  ],
  [
    '1010',
    '0110',
    'Write-through No-Allocate',
    '查询缓存，未命中时无分配提示。',
  ],
  [
    '1110',
    '1110',
    'Write-through Read/Write-Allocate',
    '读写均提示可分配，写入采用写通属性。',
  ],
  ['1011', '0111', 'Write-back No-Allocate', '写回内存类型，无分配提示。'],
  [
    '1111',
    '1111',
    'Write-back Read/Write-Allocate',
    '读写均提示可分配，支持写回。',
  ],
]
export const interfaceFlows: Record<string, [string, string, string][]> = {
  APB: [['SETUP', '→', 'ACCESS']],
  AHB: [
    ['地址 A', '→', '数据 A'],
    ['地址 B', '→', '数据 B'],
  ],
  AXI4: [
    ['AR', '→', 'R × N'],
    ['AW + W × N', '→', 'B'],
  ],
  CHI: [
    ['RN · REQ', '→', 'Home'],
    ['Home · SNP', '→', 'RN-F'],
    ['RSP / DAT', '→', '接收节点'],
  ],
  'AXI4-Lite': [
    ['AR', '→', 'R × 1'],
    ['AW + W × 1', '→', 'B'],
  ],
  'AXI4-Stream': [['发送端', 'TDATA →', '接收端']],
}
