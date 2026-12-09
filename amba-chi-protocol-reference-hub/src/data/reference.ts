import { apb } from './apb'
import { ahb } from './ahb'
import { axi } from './axi'
import { chi } from './chi'
export const guides = [apb, ahb, axi, chi]
export const refs: Record<string, [string, string, string, string]> = {
  apb: [
    'AMBA APB Protocol Specification',
    'Arm · IHI 0024E',
    'APB3–APB5 · 第 1–4 章',
    'https://documentation-service.arm.com/static/63fe2c1356ea36189d4e79f3',
  ],
  ahb: [
    'AMBA 5 AHB Protocol Specification',
    'Arm · IHI 0033B.b',
    'AHB-Lite / AHB5 · 第 1–8 章',
    'https://documentation-service.arm.com/static/5f91607cf86e16515cdc3b4b',
  ],
  classic: [
    'AMBA Specification (Rev 2.0)',
    'Arm · IHI 0011A',
    '完整 AHB · 第 3 章',
    'https://documentation-service.arm.com/static/642569a2314e245d086bc87e',
  ],
  axi: [
    'AMBA AXI and ACE Protocol Specification',
    'Arm · IHI 0022H.c',
    'AXI4 · Part A、Part B1',
    'https://documentation-service.arm.com/static/602a9df190ee6824a1e02b98',
  ],
  chi: [
    'AMBA 5 CHI Architecture Specification',
    'Arm · IHI 0050B',
    'Issue B · 第 1–5、8、12–13 章',
    'https://documentation-service.arm.com/static/5f914e1cf86e16515cdc2b3b',
  ],
  stream: [
    'AMBA AXI-Stream Protocol Specification',
    'Arm · IHI 0051B',
    'AXI4-Stream · 第 2 章',
    'https://documentation-service.arm.com/static/64819f1516f0f201aa6b963c',
  ],
  nic: [
    'CoreLink NIC-400 Technical Reference Manual',
    'Arm · DDI 0475J',
    'r1p2 · 第 1、2 章',
    'https://documentation-service.arm.com/static/5f5a411f235b3560a01eb5ce',
  ],
  cmn: [
    'CoreLink CMN-600 Technical Reference Manual',
    'Arm · 100180',
    'r3p2 · 第 1、2 章',
    'https://documentation-service.arm.com/static/5fe3521b89a395015c28e485',
  ],
  dma: [
    'AXI DMA Product Guide',
    'AMD / Xilinx · PG021 · v7.1',
    'Product Specification / IP Facts',
    'https://www.amd.com/content/dam/xilinx/support/documents/ip_documentation/axi_dma/v7_1/pg021_axi_dma.pdf',
  ],
  gpio: [
    'AXI GPIO Product Guide',
    'AMD / Xilinx · PG144 · v2.0',
    'Product Specification / Register Space',
    'https://www.amd.com/content/dam/xilinx/support/documents/ip_documentation/axi_gpio/v2_0/pg144-axi-gpio.pdf',
  ],
  inter: [
    'AXI Interconnect Product Guide',
    'AMD / Xilinx · PG059 · v2.1',
    'Overview / Feature Summary',
    'https://www.amd.com/content/dam/xilinx/support/documents/ip_documentation/axi_interconnect/v2_1/pg059-axi-interconnect.pdf',
  ],
  pulp: [
    'AXI SystemVerilog Modules',
    'PULP Platform',
    'README · List of Modules',
    'https://github.com/pulp-platform/axi',
  ],
}
export const cases: [string, string, string, string, string, string][] = [
  [
    'nic',
    'CoreLink NIC-400',
    'Arm',
    'AXI4 · AHB-Lite · APB',
    '可配置的内存映射互联，通过接口模块、交换网络与桥接组件连接主从设备。',
    '从一次 CPU 寄存器写入追踪地址译码和 APB 桥接。r1p2 的接口支持范围见 TRM 第 1 章。',
  ],
  [
    'cmn',
    'CoreLink CMN-600',
    'Arm',
    'CHI',
    '由交叉点连接的网格互联，RN、HN 及存储侧接口分布在网络中。r3p2 文档列出 CHI Issue B、C 的支持。',
    '观察 HN-F 的一致性处理与可配置系统缓存。网格布局是 CMN-600 的实现选择。',
  ],
  [
    'inter',
    'AXI Interconnect',
    'AMD / Xilinx',
    'AXI4 · AXI4-Lite',
    '将多个内存映射主设备与从设备连接，依据地址映射路由请求，在共享目标端口仲裁。',
    '结合 PG059 的 crossbar、转换器与寄存器切片理解通道时序。',
  ],
  [
    'dma',
    'AXI DMA',
    'AMD / Xilinx',
    'AXI4 · AXI4-Stream',
    'MM2S 通道从内存读出数据并生成数据流，S2MM 将输入流写入内存。控制端使用 AXI4-Lite。',
    '比较读地址、读数据与流侧反压，按产品配置区分直接寄存器与 scatter/gather 操作。',
  ],
  [
    'gpio',
    'AXI GPIO',
    'AMD / Xilinx',
    'AXI4-Lite',
    '通过 AXI4-Lite 寄存器接口访问 GPIO 数据与方向寄存器。读写控制通道连接实际引脚逻辑。',
    '跟踪一次 GPIO_DATA 写入，区分总线响应与引脚方向配置。',
  ],
  [
    'pulp',
    'PULP AXI',
    'PULP Platform',
    'AXI4 · AXI4-Lite',
    '开源 SystemVerilog 组件集合，含 axi_xbar、axi_mux、axi_demux 和数据宽度转换模块。',
    '从 axi_xbar 的地址映射开始，追踪 demux 路由与 mux 仲裁。参数和限制以各模块文档为准。',
  ],
]
export const glossary: [string, string, string, string][] = [
  [
    'Transaction',
    '事务',
    '从发起请求到取得协议规定的最终响应的一组传输。一次 AXI4 写事务包含地址、一个或多个写数据拍和一个写响应。',
    'p/AXI4/overview',
  ],
  [
    'Burst',
    '突发传输',
    '用一次起始地址与控制信息描述多拍传输。递增、固定和回绕是 AXI4 的三种地址模式。',
    'p/AXI4/burst',
  ],
  [
    'Beat',
    '数据拍',
    '突发中的一次数据传输。AXI 的时钟等待周期不会增加已完成拍数。',
    'p/AXI4/handshake',
  ],
  [
    'Outstanding',
    '未完成事务',
    '请求已经发出，规定的最终响应尚未完成。并发在途能够隐藏访问延迟。',
    'p/AXI4/ordering',
  ],
  [
    'Backpressure',
    '反压',
    '接收侧施加的流量限制。AXI 通过拉低 READY 暂停对应通道的传输。',
    'p/AXI4/handshake',
  ],
  [
    'Arbitration',
    '仲裁',
    '多个请求争用共享资源时选择本次服务的请求。',
    'p/AHB/arbitration',
  ],
  [
    'Interconnect',
    '互联',
    '在一组接口之间进行路由、仲裁与响应转发的系统组件。',
    'p/AXI4/interfaces',
  ],
  [
    'Coherency',
    '缓存一致性',
    '协调多个缓存内同一地址数据副本的可见性与修改权限。',
    'p/CHI/coherence',
  ],
  [
    'Snoop',
    '侦听',
    '查询或改变其他节点缓存行状态，必要时要求返回最新数据。',
    'p/CHI/coherence',
  ],
  [
    'Flit',
    '链路传输单元',
    'CHI 通道一次传送的消息单位。数据消息可能需多个 flit 承载一行。',
    'p/CHI/credits',
  ],
  [
    'Credit',
    '信用',
    '由接收方授予发送方的发送许可。CHI 区分链路信用与事务重试使用的协议信用。',
    'p/CHI/credits',
  ],
  [
    'Home Node',
    '归属节点',
    '负责指定地址区间请求的节点。HN-F 可协调一致性事务与 snoop。',
    'p/CHI/overview',
  ],
  [
    'Request Node',
    '请求节点',
    '发起协议事务的节点，具体可用操作取决于 RN-F、RN-D、RN-I 等类型。',
    'p/CHI/overview',
  ],
  [
    'Byte Lane',
    '字节通道',
    '数据总线中的一个 8 位位置，写选通决定对应字节是否参与写入。',
    'p/AXI4/lanes',
  ],
  [
    'Wait State',
    '等待周期',
    '接收方延长传输所插入的时钟周期。APB 通过在 ACCESS 期间拉低 PREADY 实现。',
    'p/APB/wait',
  ],
  [
    'WRAP',
    '回绕突发',
    '地址在固定对齐窗口内递增并在上界回绕。AXI4 的回绕起点必须按拍大小对齐。',
    'p/AXI4/burst',
  ],
]
