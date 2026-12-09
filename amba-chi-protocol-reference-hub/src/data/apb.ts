import { topic, type Guide } from './types'
export const apb: Guide = {
  name: 'APB',
  full: 'Advanced Peripheral Bus',
  desc: '面向低带宽外设的简单接口，采用两阶段传输。',
  tags: ['外设访问', '低功耗'],
  version: 'APB3 / APB4 / APB5',
  source: 'apb',
  topics: [
    topic(
      'overview',
      '基础架构与协议版本',
      '第 1、2 章',
      [
        '外设寄存器的访问路径',
        '处理器访问 UART 控制寄存器时，上游互联可以把一次内存映射访问交给 APB 桥。桥在 APB 侧生成地址、选择和使能，从设备只需处理当前访问。APB 没有事务 ID，也没有突发长度字段。',
      ],
      [
        '版本演进',
        'APB3 引入 PREADY 和 PSLVERR。APB4 增加写字节选通 PSTRB 和保护属性 PPROT。APB5 增加可选唤醒、用户信号和校验保护等能力。Issue E 还定义可选的 RME 支持。接口集成时需核对实际配置。',
      ],
    ),
    topic(
      'phases',
      'SETUP 与 ACCESS',
      '第 3、4 章',
      [
        '从 IDLE 到 SETUP',
        '未选中外设时，其 PSEL 为低。一次访问从一个 SETUP 周期开始，选中目标，给出 PADDR、PWRITE 及控制，PENABLE 为低；写访问同时驱动 PWDATA。',
      ],
      [
        '完成边沿',
        '下一周期进入 ACCESS，PENABLE 拉高。对 APB3 及以后版本，在 PCLK 上升沿同时观察到 PSEL、PENABLE、PREADY 为高时完成传输。读方在该边沿采样 PRDATA。',
      ],
      [
        '连续访问',
        '访问同一外设可以保持 PSEL 为高，但两笔访问之间仍须返回 SETUP，PENABLE 拉低一周期。PENABLE 是共享信号，单个外设只能在自身 PSEL 有效时解释它。',
      ],
    ),
    topic(
      'wait',
      '等待周期与错误响应',
      '第 3 章 Transfers',
      [
        '延长访问',
        '在 ACCESS 中遇到 PREADY 为低，发起方保持选址、方向、使能、写数据和相关控制，直至完成。SETUP 中 PREADY 的值不决定传输是否完成。',
      ],
      [
        '错误如何返回',
        'PSLVERR 仅在最终 ACCESS 周期有效。错误写入是否已改变外设状态取决于外设，软件不能根据错误响应推断寄存器一定保持原值。桥把 APB 错误映射为上游协议的错误响应。',
      ],
    ),
    topic(
      'protection',
      '字节选通、保护与低功耗',
      '第 2、3 章',
      [
        '稀疏写入',
        'APB4 的 PSTRB 每位对应 PWDATA 中的一个字节。读取时所有 PSTRB 位必须为低。可用支持字节写的寄存器组观察部分更新。',
      ],
      [
        '访问属性',
        'PPROT[0] 表示特权，PPROT[1] 标识非安全访问，PPROT[2] 标识指令访问。外设或系统保护逻辑结合访问策略处理这些属性。',
      ],
      [
        '功耗与握手',
        '两阶段状态机让从设备先译码再执行访问，无须为每个通道设置独立有效信号。空闲时保持总线值可减少翻转。门控时钟和 APB5 的唤醒信号需要系统级集成。',
      ],
    ),
  ],
}
