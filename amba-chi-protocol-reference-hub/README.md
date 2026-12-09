# AMBA & CHI Protocol Reference Hub

中文 AMBA 协议参考网站，面向数字芯片设计、验证和 SoC 架构学习。可从协议目录顺序阅读，也可从首页搜索信号、术语和具体传输场景。

## 运行项目

使用 Node.js 22.14 或更高版本和 npm。交付验证环境为 Node.js 24.22.3。首次安装需要访问 npm 仓库，运行网站无需后端、数据库或 API 密钥。

```sh
npm ci
npm run dev
```

浏览器访问 `http://localhost:3000/`。开发命令使用固定端口；若端口已被占用，可运行 `npm run dev -- --port 3001`。

## 构建、预览与部署

```sh
npm test
npm run build
npm run preview
```

先停止占用 3000 端口的开发服务。构建执行 TypeScript 严格类型检查，再生成 `dist/`。预览命令在 3000 端口提供构建产物。

源码包附带已构建的 `dist/`。若只需使用网站，可以直接通过静态 HTTP 服务运行该目录，例如：

```sh
python3 -m http.server 3000 --directory dist
```

部署到静态主机时上传 `dist/` 的全部内容。Vite 使用相对资源路径，支持域名根目录及子目录。页面通过 hash 路由定位，静态主机不需要设置路由重写规则。例如 `/#/signal/PREADY` 可以刷新或作为书签直接打开。

## 功能清单

| 模块      | 已实现                                                                             |
| --------- | ---------------------------------------------------------------------------------- |
| 知识总览  | 四种协议入口、SoC 互联示意、常用查询、常用工具和最近访问                           |
| 协议学习  | 23 个分章页面，附版本、章节索引、关联信号、学习入口与引用                          |
| 搜索      | Ctrl+K / ⌘K，支持中文、英文、协议、信号、术语、IP 和时序场景；上下键选择，回车打开 |
| 信号速查  | 78 项信号与字段，提供所属通道、方向、位宽、功能、有效条件、采样时机和关联信号      |
| 术语词典  | 16 条中英文释义与关联章节                                                          |
| 时序图解  | 18 个场景，可播放、暂停、逐步定位、拖动进度和放大，波形带信号说明                  |
| AXI4 计算 | INCR、FIXED、WRAP 地址；非对齐首拍、窄传输、可用字节、首拍 WSTRB、4KB 边界与 LAST  |
| 通道模拟  | 使用计算结果推进 W 通道时钟，控制 WVALID / WREADY，观察反压、载荷和最后一拍        |
| 协议对比  | 四协议横向表与 5 个专门对比页，包含 Lite 和 Stream，给出工程场景                   |
| IP 案例   | NIC-400、CMN-600、AXI Interconnect、AXI DMA、AXI GPIO、PULP AXI                    |
| 阅读环境  | 浅色与深色、移动端抽屉导航、桌面侧栏折叠、收藏和最近 60 条浏览记录                 |

### 边界与待扩展项

- APB 以 APB3、APB4 和 APB5 共用的访问机制为主，表内标注信号适用版本。可选 RME、奇偶校验和用户信号目前只有版本概述。
- AHB 时序以 AHB-Lite / AHB5 的常规访问为主。完整 AHB 的共享仲裁、SPLIT 和 RETRY 置于独立的历史版本说明。
- AXI 内容以 AXI4 内存映射为主。AXI4-Lite、AXI4-Stream 用作接口比较。计算器检查每拍的合法字节范围；读写独立通道时序可在时序图解中查看。
- 写数据模拟假定 AW 已被接受。读写并行、ID 重排、独占监视器与响应器的自由组合仿真尚未实现。
- CHI 固定为 Issue B。读写及 snoop 示意图描述选定前提下的消息先后，省略链路等待；尚未实现完整一致性状态机、全 opcode 表和跨版本差异查询。
- 收藏、主题与浏览记录存储在当前浏览器的 localStorage，清理站点数据会重置。页面级阅读进度和跨设备同步尚未实现。

## 规范版本与公开资料

信号和字段名称保留规范拼写，知识解释、芯片插画、系统图和时序示例为本站整理。站内“参考资料”链接到已核对的官方 PDF 或开源项目。下列官方 PDF 对应本站固定版本。

| 协议        | 版本与定位                                       | 原始资料                                                                                 |
| ----------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| APB         | IHI 0024E，第 2 章信号、第 3 章传输、第 4 章状态 | [Arm APB](https://documentation-service.arm.com/static/63fe2c1356ea36189d4e79f3)         |
| AHB         | IHI 0033B.b，第 2–5 章信号、传输、互联与响应     | [Arm AHB](https://documentation-service.arm.com/static/5f91607cf86e16515cdc3b4b)         |
| 完整 AHB    | IHI 0011A，AMBA 2.0 第 3 章                      | [Arm AMBA 2.0](https://documentation-service.arm.com/static/642569a2314e245d086bc87e)    |
| AXI4 / Lite | IHI 0022H.c，A2–A7 与 B1                         | [Arm AXI and ACE](https://documentation-service.arm.com/static/602a9df190ee6824a1e02b98) |
| AXI4-Stream | IHI 0051B，第 2 章                               | [Arm AXI-Stream](https://documentation-service.arm.com/static/64819f1516f0f201aa6b963c)  |
| CHI         | IHI 0050B，第 1、2、4、5、8、12、13 章           | [Arm CHI](https://documentation-service.arm.com/static/5f914e1cf86e16515cdc2b3b)         |

IP 资料包括 Arm DDI 0475J（NIC-400 r1p2）、Arm 100180（CMN-600 r3p2）、AMD/Xilinx PG059、PG021、PG144，以及 [PULP AXI](https://github.com/pulp-platform/axi)。完整的 IP 资料链接位于 `src/data/reference.ts` 和网站案例页。

## 项目结构与扩充

- `src/main.tsx` 管理路由、导航、收藏与主题。
- `src/data/apb.ts`、`ahb.ts`、`axi.ts` 和 `chi.ts` 分别维护各协议的章节、版本及引用定位。
- `src/data/signals.ts` 维护结构化信号、采样规则和关联项。AXI 同构通道通过生成函数共用说明。
- `src/data/reference.ts` 注册资料、协议、公开案例和独立术语表。`comparison.ts` 与 `examples.ts` 提供横向对比和编码示例。
- `src/data/timing.ts` 定义波形值和 CHI 消息序列。`src/data/burst.ts` 以 BigInt 计算地址与掩码。
- `src/components/` 包含搜索、资料阅读、时序播放、消息图、模拟器与首页。搜索索引从内容数据派生。
- `tests/burst.test.mjs` 测试正常地址序列和非法输入的边界行为。

新增章节时在相应协议文件中加入稳定的 id、章节标题、参考章节及解释。新增时序时确保各行等长，标注版本、必要前提和采样边沿。CHI 场景使用消息数组描述发送节点、接收节点、通道和 opcode。修改地址计算后运行测试，修改内容或路由后执行生产构建并检查交叉引用。

## 验证

交付前以 Chromium 对 140 个内部内容与工具路由进行了打开检查，验证中英文搜索、信号筛选、收藏刷新、主题持久化、时序播放与放大、模拟器暂停和完成、390px 移动布局与导航。6 项计算测试覆盖回绕、非对齐、FIXED、4KB 边界、非法配置及大整数。站内 12 项外部资料已做可达性检查，并核对了官方规范或 IP 手册原文。交互示例属于教学模型，正式硬件验证仍应依据选定版本的规范与系统配置。
