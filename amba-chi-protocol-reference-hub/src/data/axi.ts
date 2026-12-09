import { topic, type Guide } from './types'
export const axi: Guide = {
  name: 'AXI4',
  full: 'Advanced eXtensible Interface',
  desc: '五个独立通道，支持突发和多笔未完成事务。',
  tags: ['五通道', '高吞吐'],
  version: 'AXI4 memory-mapped',
  source: 'axi',
  topics: [
    topic(
      'overview',
      '架构与五通道',
      'A1–A2',
      [
        '一次读写如何拆分',
        '写事务通过 AW 发布地址和属性，W 传送数据，B 返回整笔写事务的响应。读事务通过 AR 发布地址，R 逐拍返回数据和响应。分离读写路径让不同方向的业务可以并行。',
      ],
      [
        '独立握手与事务依赖',
        'AW 与 W 独立握手，写数据可以先于地址到达。AXI4 的 BVALID 必须等到写地址已接受且 WLAST 所在的数据拍已接受。读数据只能跟在对应读地址握手之后。',
      ],
    ),
    topic(
      'handshake',
      'VALID、READY 与反压',
      'A3.2–A3.3',
      [
        '采样一个数据拍',
        '每条通道有自己的 VALID 和 READY。在 ACLK 上升沿两者同时为高时，传送一次该通道载荷。连续两个上升沿都满足条件就完成两次传送。',
      ],
      [
        '等待与稳定性',
        '发送方有载荷时可置 VALID，不能等待 READY 才发出 VALID。在 VALID 为高但 READY 为低的周期保持 VALID 与载荷，直到握手。接收方可以提前给 READY，也可以观察 VALID 后再给 READY。',
      ],
      [
        'Backpressure',
        '接收缓冲区没有空间时可以拉低 READY。反压作用于该通道，其他通道仍遵循各自的依赖。无需等待时每周期可传一拍，吞吐量与一次请求的端到端时延应分别评估。',
      ],
    ),
    topic(
      'burst',
      'Burst 与地址计算',
      'A3.4 Transaction structure',
      [
        '事务、突发和拍',
        '一次地址握手描述一个突发，AxLEN+1 是拍数，2^AxSIZE 是每拍最大字节数。AXI4 INCR 支持 1–256 拍，FIXED 最多 16 拍，WRAP 只能为 2、4、8、16 拍。整个突发不能跨 4KB。',
      ],
      [
        '地址公式',
        '设 S 为每拍字节数。INCR 的首拍用起始地址，第二拍为 floor(Start/S)×S+S，后续按 S 递增。FIXED 保持地址不变。WRAP 起始地址按 S 对齐，窗口大小为 S×拍数，到达窗口末端时回到窗口基址。',
      ],
      [
        '非对齐与窄传输',
        'AXI 允许部分非对齐起始访问。首拍可用字节从起始地址到该对齐传输块末尾。窄传输的 S 小于数据总线宽度，后续拍可以移动到不同 byte lane。',
      ],
    ),
    topic(
      'lanes',
      'WSTRB 与字节通道',
      'A3.4 Data read and write structure',
      [
        '写选通',
        'WSTRB[n] 对应 WDATA[8n+7:8n]。选通为 1 表示写入该字节。发送方可以在本拍允许的范围内清除选通位，但不能选通范围外的字节。',
      ],
      [
        '32 位总线示例',
        '2 字节传输从地址 0x02 开始，允许 lane 2 和 3。WSTRB=0x8 时只更新地址 0x03 的字节。byte invariance 使同一字节地址映射到固定物理字节通道，软件仍需解释多字节数据的端序。',
      ],
    ),
    topic(
      'attributes',
      'AxCACHE 与访问属性',
      'A4 Transaction attributes',
      [
        '内存属性',
        'AxCACHE[0] 为 Bufferable，位 1 在 AXI4 称 Modifiable，AXI3 称 Cacheable。Modifiable 允许在规范约束内改变事务形状。可缓冲属性影响写响应来源和到达最终目的地的要求。',
      ],
      [
        'Allocate 提示',
        'ARCACHE[2] 与 AWCACHE[3] 是各自方向的分配提示；ARCACHE[3] 和 AWCACHE[2] 表示 Other Allocate。高两位非零要求查询相应缓存。属性组合共同定义 Device、Normal Non-cacheable、Write-through 和 Write-back 等内存类型，不能任意组合保留编码。',
      ],
      [
        '保护、区域与服务质量',
        'AxPROT 三位从低到高分别表示特权、非安全、指令。AxREGION 辨别同一接口中的逻辑区域；AxQOS 携带服务质量级别，仲裁策略由系统选择。',
      ],
    ),
    topic(
      'ordering',
      'Outstanding 与事务顺序',
      'A5–A6',
      [
        '同一接口上的未完成事务',
        'AR 被接受到最后一拍 R 握手之间，读事务处于 outstanding 状态。写事务完成以 B 握手为标志。实现可根据缓冲容量限制在途数量，协议没有给出统一深度。',
      ],
      [
        '按方向和 ID 匹配',
        '同方向、相同 ID 的响应需要保持请求顺序。不同 ID 可以按不同顺序完成，读数据可以按 ID 交错。AXI4 移除 WID，写数据按写地址顺序发送，不能在两笔写突发间交错。相同读写 ID 本身不能建立跨方向顺序。',
      ],
      [
        '互联中的跟踪',
        '互联保存请求来源和路由信息，可扩展或重映射 ID，将响应送回正确主设备。需要跨读写的可观察先后关系时，应遵循系统内存模型及完成要求。',
      ],
    ),
    topic(
      'exclusive',
      '独占访问与响应',
      'A7 Atomic accesses；A3.4',
      [
        '独占读写对',
        '发起方先独占读，再用匹配的地址、ID 和规定的属性发出独占写。监视器记录目标范围中的写冲突。支持独占的从设备在成功时返回 EXOKAY。监视失败时独占写返回 OKAY 且不更新内存。',
      ],
      [
        '四种响应',
        'OKAY 为普通成功，也可表示独占未获得成功。EXOKAY 表示成功独占。SLVERR 表示已到达目标但目标报错。DECERR 通常表示互联无法译码到目标地址。读响应随每拍数据返回，写响应覆盖一个突发。',
      ],
      [
        '不支持独占的目标',
        '此类目标可对独占读返回 OKAY。软件应先检查读响应，不应在不支持监视的区域假定后续写能够提供原子性。',
      ],
    ),
    topic(
      'interfaces',
      'Lite、Stream 与互联组件',
      'B1；IHI 0051B 第 2 章；AMD PG059',
      [
        '三种接口',
        'AXI4-Lite 采用内存映射单拍访问，使用五通道和简化属性，常见于控制寄存器。AXI4-Stream 使用 TVALID、TREADY 传输数据流，没有内存读写地址通道。',
      ],
      [
        '工程组件',
        'Register Slice 增加流水级以改善时序收敛；Clock Converter 处理两个接口的时钟域；Width Converter 适配数据宽度；Protocol Converter 处理兼容协议子集之间的转换。互联按地址路由，并在冲突时仲裁。具体组合取决于 IP 配置。',
      ],
    ),
  ],
}
