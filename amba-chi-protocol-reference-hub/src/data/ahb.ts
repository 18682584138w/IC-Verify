import { topic, type Guide } from './types'
export const ahb: Guide = {
  name: 'AHB',
  full: 'Advanced High-performance Bus',
  desc: '地址与数据阶段流水重叠的高性能系统总线。',
  tags: ['流水线', '突发传输'],
  version: 'AHB-Lite / AHB5',
  source: 'ahb',
  topics: [
    topic(
      'overview',
      '总线结构与版本范围',
      '第 1、4 章；完整 AHB 见 IHI 0011A 第 3 章',
      [
        '系统总线',
        '发起方给出地址和控制，Decoder 产生从设备选择，返回路径选择与当前数据阶段对应的从设备。桥可以把一次 AHB 访问转换为 APB 的 SETUP 和 ACCESS。',
      ],
      [
        'AHB、AHB-Lite 与 AHB5',
        'AMBA 2 完整 AHB 定义共享总线仲裁，并支持 SPLIT 和 RETRY 响应。AHB-Lite 单个接口只有一个主设备，可以通过多层互联服务多个发起方。AHB5 在这套基本传输模型上增加可选安全、独占访问和扩展内存属性。',
      ],
    ),
    topic(
      'pipeline',
      '地址与数据流水线',
      '第 3 章 Transfers',
      [
        '两个阶段的归属',
        '时钟边沿接受 A 的地址后，接收方已记录访问 A 所需的信息。之后的数据线承载 A 的数据，独立地址线同时给出 B。控制器根据上一次接受的地址选择数据目标。',
      ],
      [
        '等待如何传播',
        '若 A 的数据阶段尚未完成，选中从设备通过 HREADYOUT 返回等待。互联选出 HREADY，延长 A 的数据阶段，也推迟 B 地址阶段的接受。观察波形时分别跟踪地址和数据的归属。',
      ],
    ),
    topic(
      'trans',
      'HTRANS 与响应',
      '第 3、5 章',
      [
        '四种传输类型',
        'IDLE (00) 不请求数据传输。BUSY (01) 在突发期间插入空隙。NONSEQ (10) 表示单笔传输或突发首拍。SEQ (11) 继续同一突发。只有 NONSEQ 和 SEQ 触发有效数据阶段。',
      ],
      [
        '错误响应',
        'AHB-Lite 的 HRESP 为一位，低表示 OKAY，高表示 ERROR。ERROR 采用两个周期，先 HREADY 为低，再 HREADY 为高，使主设备有机会取消流水线中已经给出的下一笔地址。',
      ],
    ),
    topic(
      'burst',
      'Burst 类型与地址计算',
      '第 3 章 Burst operation',
      [
        '长度、步幅与边界',
        'HBURST 的编码从 000 到 111 依次为 SINGLE、INCR、WRAP4、INCR4、WRAP8、INCR8、WRAP16、INCR16。INCR 长度未定，其他突发的拍数由编码给出。HSIZE 表示每拍字节数的以 2 为底的对数。',
      ],
      [
        '回绕示例',
        '4 拍 WRAP4，每拍 4 字节，从 0x3C 开始，回绕区域为 16 字节。连续地址为 0x3C、0x30、0x34、0x38。AHB 传输地址按每拍大小对齐，主设备不能发起跨越 1KB 边界的递增突发。',
      ],
    ),
    topic(
      'arbitration',
      '仲裁与多主设备',
      'IHI 0011A 第 3 章；IHI 0033B.b 第 4 章',
      [
        '共享总线',
        '完整 AHB 中，主设备通过 HBUSREQ 请求总线，仲裁器通过 HGRANT 提供授权。HMASTER 标识当前地址阶段主设备。SPLIT 允许从设备稍后通知仲裁器恢复主设备的访问资格，RETRY 要求重新尝试。',
      ],
      [
        '多层 AHB-Lite',
        '不同主设备可以连接独立输入端口。互联在多个主设备争用同一输出时仲裁。具体公平性、优先级与等待上限由实现决定。',
      ],
    ),
  ],
}
