import { topic, type Guide } from './types'
export const chi: Guide = {
  name: 'CHI',
  full: 'Coherent Hub Interface',
  desc: '面向多核系统的分层、基于消息的缓存一致性互联。',
  tags: ['缓存一致性', '信用流控'],
  version: 'AMBA 5 CHI · Issue B',
  source: 'chi',
  topics: [
    topic(
      'overview',
      '分层架构与节点角色',
      '§1.1–1.6',
      [
        '一个地址的归属',
        'Requester 发起读写，Home 负责对应地址的事务协调，Subordinate 执行下游存储访问。Issue B 原文将 SN 称作 Slave Node。协议层定义消息语义，网络层负责路由，链路层通过点对点接口传送 flit。',
      ],
      [
        '请求节点',
        'RN-F 具有硬件一致性缓存，能够响应 snoop。RN-I 支持 I/O 一致性访问，没有硬件一致性缓存，也不接收 DVM。RN-D 同样面向 I/O 一致性，但能接收 DVM 消息。',
      ],
      [
        'Home 与存储节点',
        'HN-F 在一致性点协调 snoop，可选目录或过滤器。HN-I 处理有限的非 snoopable 访问。SN-F 对接普通内存，SN-I 可服务外设或普通内存。环形、网格和交叉开关都是实现层面的拓扑选择。',
      ],
    ),
    topic(
      'channels',
      'REQ、RSP、DAT 与 SNP',
      '第 2、12 章',
      [
        'REQ 与 SNP',
        'Requester 在 REQ 发送带地址的请求，如 ReadShared。HN 可在 SNP 向可能持有副本的 RN-F 发出 SnpShared。REQ 包含地址、SrcID、TgtID 和 TxnID；SNP 携带 snoop 地址与操作码。',
      ],
      [
        'RSP 与 DAT',
        'RSP 传送无数据的协议消息，例如 DBIDResp、Comp、SnpResp。DAT 承载读回数据、写数据或带数据的 snoop 响应。传输方向取决于节点角色，例如写数据从 RN 流出，读数据可流入 RN。',
      ],
    ),
    topic(
      'credits',
      'Flit、信用与链路激活',
      '第 12、13 章',
      [
        '逐通道分配容量',
        '一个 flit 是链路层的一次传输单位。每个发送侧按通道维护 L-Credit 计数。下一个 flit 只能在已持有对应信用时发送，花费一个单位；接收侧用 LCRDV 提供信用。返回信用的时延可以与后续传输重叠。',
      ],
      [
        '与 READY 的区别',
        '信用代表预先授予的接收容量，适合带队列和链路流水级的互联。AXI 的一次握手由当次时钟边沿上的 VALID 与 READY 决定。CHI 发出有效 flit 后，接收方已为它准备空间。',
      ],
      [
        '激活与重试',
        '链路通过 LINKACTIVEREQ / LINKACTIVEACK 协调启用和停用。事务级资源不足时，允许重试的请求可获 RetryAck，收到 RetryAck 和匹配类型的 PCrdGrant 后才能重发。二者可能以任意顺序到达。协议信用 P-Credit 与链路缓冲 L-Credit 用途不同。',
      ],
    ),
    topic(
      'transactions',
      '事务生命周期与标识符',
      '§2.3；第 3 章',
      [
        '追踪一次读取',
        'RN 发出 ReadNoSnp，SrcID 和 TxnID 在源端标识该事务，TgtID 用于目标路由。无序、未请求 CompAck 的简单路径中，收到全部 CompData 后完成读操作。有序读取和其他选项可能增加消息。',
      ],
      [
        '写入的缓冲分配',
        'WriteNoSnpFull 可以先收到 DBIDResp，再以 NonCopyBackWrData 发送写数据，最后收到 Comp。DBID 由接收写数据的节点分配，发送数据时用它匹配接收缓冲。Comp 与 DBIDResp 也可合并为 CompDBIDResp。',
      ],
    ),
    topic(
      'coherence',
      'Snoop 与缓存一致性',
      '第 4、5、8 章',
      [
        '让同一缓存行的副本一致',
        'RN-F 的缓存行状态描述是否有效、可否共享、是否保存尚待写回的脏数据。Home 处理同一地址的冲突请求，根据权限与副本信息确定需要 snoop 的节点。共享属性决定访问涉及的一致性范围。',
      ],
      [
        '取得唯一写权限',
        '例如 RN0 发出 ReadUnique，Home 可以向持有干净共享副本的 RN1 发出 SnpUnique。RN1 失效副本并回复 SnpResp。Home 在需要的响应和数据就绪后，把数据与唯一权限返回 RN0。若命中脏副本，则可能需要 SnpRespData 提供最新内容。',
      ],
      [
        'DVM 操作',
        '分布式虚拟内存操作可传播 TLB 维护等系统操作。DVMOp 请求由相应节点协调，经 SnpDVMOp 分发给参与者。DVM 同步用于确认相关维护操作完成。',
      ],
    ),
    topic(
      'messages',
      '消息类别与用途',
      '§2.3；第 4、8 章',
      [
        '读、写与完成',
        'ReadShared 申请可共享的缓存行；ReadUnique 申请唯一副本。WriteNoSnpFull 传送完整的非 snoop 写入。Comp 表示事务完成消息，CompAck 在规定流程中由请求方确认完成。',
      ],
      [
        '数据与 snoop',
        'CompData 把读数据与完成信息一起传送；NonCopyBackWrData 携带非回写类写数据。SnpUnique 要求被探测节点按规则放弃副本，SnpResp 返回状态；需要返回数据时可用 SnpRespData。',
      ],
    ),
  ],
}
