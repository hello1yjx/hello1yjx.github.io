window.__hotspots = [
  {
    "date": "2026-12-17",
    "tag": "建站安全",
    "title": "NemesIIS 的 KEV 期限已过：Windows Server 2012 与 .NET 4.6.1 及更早版本仍然没有补丁",
    "summary": "CVE-2026-142748 在 12 月 9 日进入 KEV，联邦机构期限定在 12 月 12 日，现在这个期限已经过去。仍未闭环的是两类环境：Windows Server 2012 与 2012 R2 上没有对应更新，以及 .NET Framework 4.6.1 及更早版本的存量应用。微软给出的修复基线是 build 号而不是版本号：4.8 到 4.8.4813.0、4.8.1 到 4.8.9366.0、4.6.2 至 4.7.2 到 4.7.4152.0。",
    "why": "为什么值得关注：期限过去不等于风险过去。这条漏洞的命中条件是默认 IIS 配置，不需要目标站点有自定义功能；而 Windows Server 2012 这类已停止支持的系统只能靠下线、隔离或前置拦截，处置决定必须写进风险登记，否则半年后又会被重新发现一次。",
    "sourceLabel": "MSRC · CVE-2026-142748",
    "sourceUrl": "https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748",
    "articleIdea": "本站漏洞专区已新增专章，文章侧见《NemesIIS（CVE-2026-142748）：ASP.NET 运行时编译管道的代码注入》"
  },
  {
    "date": "2026-12-16",
    "tag": "安全",
    "title": "CISA 12 月 16 日一次收录 22 条：Next.js 中间件绕过、Tomcat、Grafana、Veeam、FortiWeb 全在其中",
    "summary": "这是 12 月最大的一批 KEV 收录，数量是 9 日那批的三倍多。能确认的条目包括 Tomcat 的请求走私、Apache HTTP Server、Grafana、Next.js 的 CVE-2025-29927、Veeam 的两条、FortiWeb、Cisco ASA 与 FTD、SAP NetWeaver、Windows、Argo CD、Liferay、Adobe Experience Manager、Chromium、Apple 的两条、Zyxel 与 Claris FileMaker。其中多条是往年的编号，属于「补丁发了但没人装」的存量清账。",
    "why": "为什么值得关注：批量收录会直接把工单系统打爆，然后团队按 CVSS 从上往下刷，最容易漏掉自建的 Tomcat、Grafana 与 Argo CD——它们通常由业务团队部署，不在运维台账里。正确读法是先按品类分组，再在组内按「公网可达 × 能否接管设备」排序。",
    "sourceLabel": "CISA KEV 目录",
    "sourceUrl": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    "articleIdea": "适合做一篇「按暴露面分诊」的清单文，本站已有《十二天四批 KEV》覆盖同一主线"
  },
  {
    "date": "2026-12-16",
    "tag": "云端部署",
    "title": "Cloudflare Workers 开放 OIDC 绑定公测：用五分钟令牌替掉写死在代码里的云密钥",
    "summary": "两种绑定分工明确：federated_credentials 直接给一个带凭据的 fetch，内置 AWS、Google Cloud、Anthropic、OpenAI 四类目标，AWS 侧自动完成 SigV4 签名；oidc_tokens 只给原始 JWT，由调用方自己拼头部。JWT 有效期五分钟，两个 issuer 相互独立，绑定层会拒绝非 HTTPS、自定义端口、带用户信息的 URL 以及白名单外的主机。每个 Worker 有一个改名不变的永久标识，便于云侧把信任策略绑定到具体身份。",
    "why": "为什么值得关注：Serverless 里最尴尬的问题就是长期密钥只能明文存放，泄漏即永久失守。这套机制把凭据有效期压到五分钟，等于把「事后轮换」换成「现取现用」。对会调模型与外部工具的 Agent 类应用尤其重要，提示注入与依赖投毒都拿不到令牌本体。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/oidc-workers-bindings/",
    "articleIdea": "本站已发《Cloudflare Workers 的 OIDC 绑定：用五分钟令牌替掉写死在代码里的云密钥》"
  },
  {
    "date": "2026-12-15",
    "tag": "云端部署",
    "title": "Vercel 支持 Python 3.15 与 Entire Git 仓库，默认运行时仍然是 3.12",
    "summary": "Python 3.15 只是「支持」，可以显式指定，不指定就继续用 3.12；Entire Git 仓库接入适合需要保留完整历史与多分支的大型项目。同批还有 GitHub SHA-256 仓库支持与 Secure Compute 的连接测试。这几条都属于「多了一个选项」：不显式声明版本的项目不会自动升级，也就不会突然遇到行为差异，但同样拿不到新特性。",
    "why": "为什么值得关注：平台默认值会在某一天改变，而改变不会通知到每个项目。把版本与仓库类型显式写进配置，比记住某个版本的默认行为可靠得多。对 Python 项目，升级前先在 Preview 环境跑一遍依赖安装，3.15 上部分含 C 扩展的包可能还没有预编译轮子。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "可并入「平台默认值变更」这类月度对账清单"
  },
  {
    "date": "2026-12-15",
    "tag": "AI 编程",
    "title": "AI Gateway 一周内上架 DeepSeek V4.1 Flash 与 Gemini Decision 2，另有一个模型限时免费到 12 月 18 日",
    "summary": "Vercel 的 AI Gateway 这一周连着加了几个模型，其中一个提供限时免费额度，截止到 12 月 18 日。对用网关统一管理模型调用的团队，这类变动的正确用法是：先在测试项目里跑既有的提示词回归集，比较输出质量、延迟与 token 消耗，再决定是否切流量，而不是因为「更新更强」直接替换生产模型。",
    "why": "为什么值得关注：模型会下架、会改名、会改计费方式，把模型名写死在代码里的项目每次都要改代码发版。限时免费额度是很好的对比测试窗口，但过期后会自动开始计费，没有预算上限的测试项目容易被自己的试验烧掉额度。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "可写「模型清单月度对账」的操作流程，含回归集怎么搭"
  },
  {
    "date": "2026-12-14",
    "tag": "AI 工具",
    "title": "六个模型今日从 Copilot 退役：Fable 5、Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3",
    "summary": "GitHub 的模型弃用通知给出的第二批名单在 12 月 14 日生效，Business 与 Enterprise 在默认模型启用策略下会自动启用替代模型。此前 11 月 16 日已退役 Claude Opus 4.8、Claude Opus 5 与 GPT-5.6 Terra；11 月 30 日又因 Anthropic 结束访问下线 Claude Opus 4.8 (fast)。Kimi K3 的退役时间顺延到 12 月 18 日。",
    "why": "为什么值得关注：自动替代会让「换了模型」静默发生——功能不报错，输出风格、上下文长度、费用结构却都变了。风险最高的是把模型名写死在 CI 参数、自定义 agent 配置与团队共享 IDE 设置里的地方。趁这两天把模型名换成「首选 + 回退链」，并重跑提示词回归、任务通过率、成本三类基线。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "可写「模型退役的迁移清单」，重点是回退链与回归基线"
  },
  {
    "date": "2026-12-14",
    "tag": "云端部署",
    "title": "Vercel Agent 开始自动清理失效 Feature Flags：生产只服务一个值三天就开 PR",
    "summary": "触发条件是「某个开关在生产环境连续三天只服务同一个值」，Agent 会自动开一个 PR，删掉失效分支与相关配置，等人审后合并。判据看的是运行数据，不是静态搜索，因此比「代码里没引用」更贴近事实。它不会自动合并，这一点决定了它可以安全地开在存量仓库上。",
    "why": "为什么值得关注：功能开关的问题不在「加」在「减」。一个上线三个月只走 true 分支的开关，false 分支就是死代码，不报错但会让每次阅读和改动都多一层判断。这条能力把技术债清理从「想起来才做」变成「有数据触发的常规动作」，但涉及计费、权限与应急回退的开关仍需人工把关。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "可写「开关生命周期管理」，含该删与该留的判断标准"
  },
  {
    "date": "2026-12-14",
    "tag": "边缘开发",
    "title": "Cloudflare Programmable Flow Protection 正式可用：客户自己写 C 函数，编成 eBPF 做逐包过滤",
    "summary": "这是 Magic Transit 上的能力：客户用自己的 C 代码描述放行或丢弃规则，平台编译成 eBPF 在网络边缘逐包执行，行为是 fail-open。官方同时开源了 pfp-tools，其中 pfp-verifier 基于 PREVAIL 做静态验证，用来证明自定义程序不会越界或死循环。同一天 Cloudflare 还发布了 Everywhere，把平台下沉到客户的私有云与本地机房。",
    "why": "为什么值得关注：这是把「清洗规则」从厂商预设变成客户自研的转折点，代价是客户要自己承担规则正确性。fail-open 的语义意味着程序出错时流量直接放过而不是阻断，因此上线前必须用静态验证工具跑一遍，并准备回滚路径。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "适合网络工程方向的深度文，重点是 eBPF 校验与 fail-open 的风险取舍"
  },
  {
    "date": "2026-12-12",
    "tag": "AI 编程",
    "title": "Copilot 决策模型公测：一次请求最多问 32 个问题，CLI 支持 JSONL 输出",
    "summary": "决策模型换了另一个方向：不是让模型多做事，而是让它在一次请求里回答一批结构化问题，每个问题独立作答，输出是结构化结果而不是一段散文。CLI 侧可以把决策结果以 JSONL 形式输出，便于接进脚本做后续处理。单次请求的上限是 32 个问题。",
    "why": "为什么值得关注：适合把「方案对比」这类反复讨论压缩成一次调用，比如在同一份代码上同时问「有哪些风险、哪里缺测试、哪里命名不一致」。不适合需要根据上一问答案决定下一问的探索性分析。实践技巧是把问题清单固定下来存进仓库，每次评审复用，结论才可比较。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "可写「评审问题清单」模板，32 问怎么分组"
  },
  {
    "date": "2026-12-11",
    "tag": "AI 编程",
    "title": "GPT-6.3 Astra 在 Copilot 正式可用：按 OpenAI 牌价计费，默认启用",
    "summary": "面向 Pro+、Max、Business 与 Enterprise 四类计划，计费不走「按请求数折算」的老口径，而是按 OpenAI 牌价直接算 token：输入 8 美元、输出 40 美元每百万 token。默认启用——管理员没有主动关闭的话，成员就能选到它。想要「先审后用」的组织必须去后台改默认策略。",
    "why": "为什么值得关注：成本会随上下文长度线性变化，长对话更贵。对成本敏感的场景优先用它做「短输入、短输出、高难度」的任务，比如复杂重构与疑难报错分析，而不是大批量机械改写。默认启用意味着「不做决定」也是一种决定，新模型上线时至少要在后台看一眼默认策略是否与采购口径一致。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "可写「Copilot 成本结构」的实测对比，含 Astra 与轻量模型的搭配策略"
  },
  {
    "date": "2026-12-11",
    "tag": "企业治理",
    "title": "Vercel 要求全部账号在 2027 年 1 月 20 日前开启双因素认证",
    "summary": "平台把双因素从建议改成必须，硬期限是 2027 年 1 月 20 日，未完成的账号在到期后会影响登录与部署权限。团队层面要提前处理三类人：长期不登录但仍在成员列表里的、使用共享账号的、以及只在本地保存恢复码的。恢复码一旦丢失设备就是唯一进入方式，必须单独存放。",
    "why": "为什么值得关注：这类强制项的技术难度为零，卡人的全是流程——总会有人因为换手机或用了不支持的验证方式而进不来。另外，CI 与自动化不该靠个人账号的令牌绕过 2FA，应该走团队级凭据或 OIDC 换取，这也正好对应 Terraform provider 支持 OIDC 的那条更新。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "可写「平台强制项的落地清单」，含成员核对与恢复码管理"
  },
  {
    "date": "2026-12-11",
    "tag": "AI 基础设施",
    "title": "Clef 2 上架 Workers AI：MoE 架构、单请求最多 32 张图、输出不计费",
    "summary": "模型标识是 @cf/cloudflare/clef-2，官方描述为基于 Qwen 骨架的 MoE 结构，单次请求最多接受 32 张图片，定价为每百万输入 token 0.24 美元，输出侧不计费。对需要在边缘做图片理解、又不想把图片传到第三方服务的场景，这是一个可以直接试的选项。",
    "why": "为什么值得关注：输出不计费意味着长输出的成本结构与传统按 token 双向计费完全不同，适合「读图生成结构化描述」这类输出很长的任务。但 MoE 模型的显存占用与延迟特征与稠密模型不同，批量任务要实测再定并发。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "可写「边缘多模态选型」，含 32 图上限下的批处理策略"
  },
  {
    "date": "2026-12-10",
    "tag": "AI 编程",
    "title": "Copilot 开放程序化工具调用：模型写一段 JS 连续调工具，默认关闭",
    "summary": "新工具叫 run_program，模型不再一轮调一个工具、每轮把结果读回上下文，而是写一段受限的 JavaScript，在沙箱里连续调用工具、用循环与数组方法处理结果，只把汇总带回对话。沙箱里没有文件系统、网络与 shell，除非这些能力已作为工具提供。默认关闭，需要在 CLI 1.0.123+、桌面应用 1.7.0+、VS Code 扩展 1.150.0+ 或 SDK 2.0.11+ 上手动打开。",
    "why": "为什么值得关注：它省的主要不是 token，而是往返——三十次调用变成「一次推理 + 三十次工具执行」，延迟与上下文污染同时下降。适用场景官方写得很具体：过滤、连接、去重、先抽取再加工。相反，需要人逐步确认的操作与错误处理复杂的流程不适合交给它。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "本站已发《Copilot 的程序化工具调用：run_program 把一串工具调用写成一个程序》"
  },
  {
    "date": "2026-12-10",
    "tag": "AI 工具",
    "title": "GitHub Desktop 4.0：提交身份按账号，Copilot 把一堆改动拆成多个提交",
    "summary": "核心改动是一句话：提交身份从「按机器」变成「按账号」。以前一台电脑配一个 git 用户名和邮箱，同时处理公司与个人仓库的人会看到错误的作者；现在可以为每个仓库指定提交时使用的账号，Desktop 在这些身份之间切换。配套能力是让 Copilot 对选中的改动分组，自动生成若干条提交与提交信息。4.0 还修了更新检查返回错误版本状态、最近仓库列表出现重复项这两个老问题。",
    "why": "为什么值得关注：把改动拆成多个提交是评审体验里性价比最高的一件事，但人工做起来枯燥，于是很少有人做。Copilot 负责机械部分，判断仍归人——哪些改动必须放在一起才能编译通过、哪些拆分会让 bisect 失效，这些它判断不了。同批还有 Office 文件进画布与 issue artifacts 正式可用。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "本站已发《GitHub Desktop 4.0 与 Copilot 的文档化转向》"
  },
  {
    "date": "2026-12-10",
    "tag": "安全",
    "title": "CISA 12 月 10 日四条：PAN-OS、Windows、TeamCity、FortiAnalyzer 与 FortiManager",
    "summary": "这一批只有四条，但覆盖面很典型：一条边界网关、一条操作系统、一条 CI 服务器、一条网络管理平台。PAN-OS 的条目与 GlobalProtect 客户端更新链路有关，后果是降级或跳转到非预期地址；Windows 那条是路径等价性判断不当，属于本地提权类；TeamCity 是授权绕过；Fortinet 的两台管理设备是认证不当。",
    "why": "为什么值得关注：这四类资产恰好是「平时不进应用清单、出事最要命」的那一类。CI 服务器天然持有仓库凭据与部署密钥，一台被控等于供应链入口；FortiManager 管着全网的策略下发，被控后攻击者可以改防火墙规则而不用碰任何一台防火墙。分诊时应把它们单独成组，不要和内网办公终端一起排队。",
    "sourceLabel": "CISA KEV 目录",
    "sourceUrl": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    "articleIdea": "可写「控制面资产清单」，把 CI、备份、监控、网络管理单独归类"
  },
  {
    "date": "2026-12-10",
    "tag": "边缘开发",
    "title": "Cloudflare Artifacts 正式可用并进入免费层：三个月 4000 万仓库额度",
    "summary": "Artifacts 从公测转为正式可用，同时进入免费计划，免费额度给到三个月内 4000 万个仓库。它的定位是给 Agent 与自动化流程提供一个可版本化的产物存放处，避免把中间结果塞进代码仓库或对象存储。同一天 Cloudflare 还发了 Passport 之外的多条更新，方向都是「给 Agent 提供基础设施」。",
    "why": "为什么值得关注：Agent 类应用产生的中间产物既不适合进 git，也不适合直接丢进对象存储——前者污染历史，后者没有版本语义。免费额度足够把「每个任务一个仓库」这种用法跑起来，但要注意三个月的时间窗，长期存档仍需迁出。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "可写「Agent 产物的存放策略」，含 Artifacts 与对象存储的取舍"
  },
  {
    "date": "2026-12-09",
    "tag": "安全",
    "title": "CISA 12 月 9 日六条：F5 BIG-IP 的 9.8 与 Cisco 邮件网关的 6.5 分 root",
    "summary": "这一批六条：F5 BIG-IP APM 的 CVE-2026-145717 为 9.8，需要目标配置了 VDI 配置档；Cisco Secure Email Gateway 的 CVE-2026-131530 只有 6.5，但后果是未授权远程代码执行且拿到 root，厂商标注没有可用工作区；同批还有 .NET Framework 的 9.8、F5 AI Guardrails 的服务端请求伪造、WhatsApp 的 IP 泄漏与 Linux 内核 BPF 的本地提权。三条的修复期限定在 12 月 12 日。",
    "why": "为什么值得关注：这一批最能说明「评分不能代替分诊」。6.5 分的那条后果比 9.8 分的那条更直接，3.5 分的 WhatsApp 被收录是因为攻击者已经在用它做定位与画像。三天期限也意味着按季度变更窗口排期的团队必然逾期。",
    "sourceLabel": "CISA KEV 目录",
    "sourceUrl": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    "articleIdea": "本站已发《十二天四批 KEV》，含「暴露面 × 接管成本」四判据"
  },
  {
    "date": "2026-12-09",
    "tag": "代码审查",
    "title": "仓库级严重度过滤上线，代码评审不再计入云代理用量",
    "summary": "两条变化都直接影响额度消耗：一是可以按仓库设置只让高严重度的问题出现在评审里，减少噪音；二是付费计划下，让 Copilot 评审 PR 不再消耗云代理额度。对每天都用评审的团队，价值比新模型更大——同一份预算能多跑很多次评审。",
    "why": "为什么值得关注：「不计入」不等于「无限」，平台仍有速率限制，批量触发可能被限流。两条的组合用法是：在活跃仓库开严重度过滤，把评审频率提上去；噪音降下来之后，人才会真的看评审意见。否则新能力上线两周就会回到原来的用法。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "可写「评审降噪」的实操，含过滤器配置与噪音来源分析"
  },
  {
    "date": "2026-12-08",
    "tag": "AI 工具",
    "title": "12 月 14 日六个模型从 Copilot 退役：Fable 5、Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3",
    "summary": "GitHub 的模型弃用通知给出的第二批名单：Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3 将于 2026 年 12 月 14 日退役，建议替代写在通知里，Business 与 Enterprise 在默认模型启用策略下会自动启用替代模型。此前 11 月 16 日已退役 Claude Opus 4.8、Claude Opus 5 与 GPT-5.6 Terra；11 月 30 日又因 Anthropic 结束访问而下线 Claude Opus 4.8 (fast)。",
    "why": "为什么值得关注：自动替代会让「换了模型」这件事静默发生——功能不报错，输出风格、上下文长度、费用结构却都变了。风险最高的是把模型名写死在 CI 参数、自定义 agent 配置、团队共享 IDE 设置里的地方。趁这六天把模型名换成「首选 + 回退链」，并重跑提示词回归、任务通过率、成本三类基线，比等流水线变红再修省事得多。",
    "sourceLabel": "GitHub Changelog · Copilot",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "已扩写为教程《12 月 14 日六个模型退役：把 Copilot 里的模型依赖清一遍》"
  },
  {
    "date": "2026-12-07",
    "tag": "安全",
    "title": "p7zip 16.02 与 p7zip-project 17.x 六个内存安全漏洞公开：官方 7-Zip 不受影响",
    "summary": "研究者 Sujit Jaunjal 把 16.03 到 26.06 每一版有公开源码的 7-Zip 与 p7zip 16.02 逐段对比，找出六处只在官方版本里修过的内存安全问题，VulnCheck 逐条分配 CVE：CVE-2026-138296（SquashFS 堆溢出写，修于 21.02）、CVE-2026-139947（Qcow 整数下溢致堆溢出写，修于 21.02）、CVE-2026-139948（DMG 越界读，修于 24.05）、CVE-2026-139949（VHD 空指针，修于 23.01）、CVE-2026-139950（HFS+ 越界读，修于 16.03）、CVE-2026-139951（PE 小范围越界读，修于 17.00）。六种格式按签名识别，7z l / t / x 都能触达。作者实测 Ubuntu 18.04 到 22.04 的 p7zip-full 16.02 在 arm64 与 amd64 上六条全中，Ubuntu 22.04 的 7zip 21.07 中 DMG 与 VHD，24.04 的 7zip 23.01 中 DMG；当前 7-Zip 不受影响。",
    "why": "为什么值得关注：这是一批「上游早修了、下游没拿到」的漏洞，最早的一处 2016 年就修完，最晚的 2024 年 5 月，期间没有公告也没有 CVE。真正要动手的是那些还装着 p7zip 16.02 的服务器与镜像——先看包名而不是命令名，p7zip-full 是 16.02 就在范围里。缓解口径很直接：不要在不可信文件上跑 p7zip 16.02 或 17.x，换当前 7zip 包，或用 -t 强制指定格式。",
    "sourceLabel": "oss-security（2026-12-07）",
    "sourceUrl": "https://seclists.org/oss-sec/2026/q4/1022",
    "articleIdea": "已扩写为教程《7-Zip 与 p7zip 六个内存安全漏洞》，并在漏洞分析专区新增对应章节"
  },
  {
    "date": "2026-12-07",
    "tag": "Copilot",
    "title": "Copilot CLI 1.0.122：allow-all 必须配强制沙箱，本地 MCP 可跨工作区复用",
    "summary": "12 月 7 日的 CLI 版本把「放开权限」和「隔离」绑在了一起：组织可以规定只有在强制沙箱下才允许开启 allow-all 模式，外部工具仍需单独授权；MCP 配置里设 workspaceIndependent: true 可让符合条件的本地 MCP 工具在不同工作区之间更快可用；新增 /lsp list 显示覆盖同名用户配置的项目级语言服务器；/rewind 现在会保留文件改动，/restart 会保留通过 /limits 设置的额度上限。另外修掉了取消前台子代理后转录仍显示运行中、以及 plan 模式无法使用配置模型时的告警缺失等问题。",
    "why": "为什么值得关注：自动跑脚本的流水线如果依赖 allow-all，行为会随组织策略改变而变化。三件事值得对着改：确认 CI 里显式声明了沙箱、别给高权限的本地 MCP 工具加 workspaceIndependent、回退对话前自己确认工作区状态（/rewind 不再撤销文件）。",
    "sourceLabel": "Copilot CLI 发布说明（第三方整理）",
    "sourceUrl": "https://www.havoptic.com/r/github-copilot-v1.0.122",
    "articleIdea": "已并入教程《Copilot 代码评审开始查依赖漏洞与许可证》"
  },
  {
    "date": "2026-12-07",
    "tag": "云端部署",
    "title": "Vercel Sandbox 桌面可串流到浏览器或聊天客户端",
    "summary": "12 月 7 日的更新让 Vercel Sandbox 的桌面可以串流到浏览器或聊天客户端，不必先自己连进去再截图。适合设计评审看真实渲染、排查只在特定环境复现的问题、给非技术同事演示预发版本。串流会持续占用带宽与沙箱时长，成本随会话时长线性增长。",
    "why": "为什么值得关注：它把「你看一下」变成了可共享的动作，减少截图来回。但串出去的是整块屏幕，会话里不要留令牌、密钥、内部地址栏；分享链接要有时效，演示结束立刻停掉沙箱，别留着下次还能用。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/stream-a-vercel-sandbox-desktop-to-your-browser-or-chat-client",
    "articleIdea": "已并入教程《Vercel 12 月三件事》"
  },
  {
    "date": "2026-12-07",
    "tag": "开发工具",
    "title": "Cloudflare Basin SQL 查询延迟降 56%（p50）与 65%（p95）：少读 Iceberg 元数据",
    "summary": "Basin SQL 的读查询不再加载整份 Iceberg 元数据再扫描，而是只请求分支或标签指向的快照，把表元数据缓存在查询就近的位置，并对 catalog 响应做 gzip 压缩。结果是 p50 延迟下降 56%、p95 下降 65%，不需要任何配置改动。同一批更新里 K2 Consume 在返回记录时延迟下降 41% 到 49%，中位数从 1.19 秒降到 0.63 秒；订阅追赶积压时中位延迟下降 71%。",
    "why": "为什么值得关注：这是「不用改代码就变快」的那类更新，对做事件分析、日志查询的管线很实在。如果之前为了绕开延迟做过预聚合或抽样，现在可以重新评估是否还需要。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「Serverless 数据查询优化」选题的素材"
  },
  {
    "date": "2026-12-04",
    "tag": "云端部署",
    "title": "Vercel Drains 可把七类数据直投 Amazon S3，不再需要额外转发器",
    "summary": "12 月 4 日起，Vercel Drains 能把全部七类数据（日志、链路、分析等）直接投递到 Amazon S3，省掉自建转发端点这一层。各类数据可以分开配置目标桶与前缀。",
    "why": "为什么值得关注：省掉的是一台转发机器和它的维护成本，多出来的是设计责任。桶策略要只给写权限、不开公共读；前缀按数据类型与环境分开，便于分别设生命周期；脱敏要在源头做——URL 查询串、Cookie、Authorization 头一旦进了对象存储，删除成本远高于过滤。开启后抽查几小时数据，确认字段完整、时间戳正确、没有重复投递。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-drains-can-now-deliver-logs-traces-and-analytics-to-amazon-s3",
    "articleIdea": "已并入教程《Vercel 12 月三件事》"
  },
  {
    "date": "2026-12-04",
    "tag": "云端部署",
    "title": "Vercel 弹性构建机不再限于三档固定机型，可直接选 14 vCPU",
    "summary": "12 月 4 日起，Elastic build machines 不再局限于固定的 standard、enhanced、turbo 三种机型，可以自选到 14 vCPU。对大型前端 monorepo 这类编译阶段能并行的项目收益最直接。",
    "why": "为什么值得关注：加核只对能并行的阶段有效。装依赖受 registry 网络限制、缓存未命中时加规格几乎没用。判断信号是编译阶段占构建时间一半以上、且缓存命中率稳定在八成以上。另外要按「单次构建成本 × 日构建次数」算账，时间减半不代表费用减半。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/elastic-build-machines-can-now-select-a-14-vcpu-machine",
    "articleIdea": "已并入教程《Vercel 12 月三件事》"
  },
  {
    "date": "2026-12-04",
    "tag": "AI 工具",
    "title": "Tinsel Alpha 在 Vercel AI Gateway 上以 stealth 方式免费预览",
    "summary": "12 月 4 日，Tinsel Alpha 以 stealth 预览的形式上线 AI Gateway，期间免费使用。stealth 状态意味着模型的能力、可用性与命名都可能随时调整，官方未给出稳定性承诺。",
    "why": "为什么值得关注：免费可以先试，但别把它写进生产链路的唯一依赖。接入前把调用集中到一个适配层，将来换模型只改一处；评估时用自己的真实提示词跑，记录延迟、质量与失败率，而不是只记住「当时觉得还行」。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/tinsel-alpha-is-now-available-in-stealth-for-free-on-ai-gateway",
    "articleIdea": "可作为「AI 模型接入的适配层设计」选题的素材"
  },
  {
    "date": "2026-12-04",
    "tag": "AI 工具",
    "title": "Cloudflare AI Gateway 上新策略：按身份限制模型与花费，取代旧的 spend limits",
    "summary": "AI Gateway 策略现在可以针对一个身份（来自 Cloudflare Access 或自定义 metadata）加一组模型或供应商，执行允许、阻断或限额，花费上限按 UTC 边界从小时到月重置。它取代了原来的 spend limits，旧规则仍然继续生效。",
    "why": "为什么值得关注：多团队共用一个网关时，「谁在花谁的钱」终于能落到身份粒度。迁移时要确认旧 spend limits 与新策略同时存在时的优先级，避免限额被叠加执行导致误拦。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「AI 网关的成本归因」选题的素材"
  },
  {
    "date": "2026-12-04",
    "tag": "开发工具",
    "title": "Cloudflare Kitesurf 支持 CSS 滤镜与 text-shadow，WebMCP 跟进最新规范",
    "summary": "Kitesurf 现在能渲染 CSS filter、backdrop-filter、background-clip: text、text-shadow，以及更准确的 CSS grid、clip-path、3D transform 与内联 SVG；WebMCP 支持跟进最新规范，工具事件落在 document.modelContext 上，并把有副作用与调试提示发给 CDP 客户端；DOM、布局、样式与渲染占用的内存也降低了。",
    "why": "为什么值得关注：如果你的产品在无头浏览器或服务端渲染环境里跑，之前因为不支持的滤镜与 transform 而做的降级分支可以删掉一部分。做浏览器自动化的团队可以看一眼 WebMCP 的事件模型，它是「让页面主动告诉代理能做什么」的方向。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「无头浏览器渲染差异」选题的素材"
  },
  {
    "date": "2026-12-03",
    "tag": "Copilot",
    "title": "Copilot 一次接入 17 个已验证 MCP 连接器：Azure DevOps、Trello、Cypress、Semgrep 在列",
    "summary": "12 月 3 日，Copilot 新增 17 个 GitHub 验证过的 MCP 连接器：Azure DevOps、Trello、Cypress、Algolia、Attio、BrowserStack、ClickHouse、Evernote、Fathom、Fireflies、Granola、Klaviyo、Plaid、PlanetScale、Sanity、Semgrep、Todoist，全部处于公开预览，接入后与 Slack、Figma、Sentry 等 30 多个既有服务并列。命令行里执行 /mcp 打开 Connectors 页，或在 Copilot 应用里进 Customize → Connect。同日服务端到服务端认证正式可用。",
    "why": "为什么值得关注：连接器的本质是把外部系统的读取能力交给 Copilot 会话，一次全开会带来权限扩散。建议按「只读查询 → 协作流程 → 敏感数据」分三批接：Semgrep、Cypress 这类能提供评审证据的先接；Plaid、Klaviyo、Attio、PlanetScale 这类涉及金融与客户数据的，要么不接，要么只在受控账号下接。每接一个都记录谁批的、授了哪些 scope。",
    "sourceLabel": "AI/TLDR（整理 GitHub 12-03 公告）",
    "sourceUrl": "https://ai-tldr.dev/releases/github-copilot-connectors-17-services/",
    "articleIdea": "已并入教程《Copilot 代码评审开始查依赖漏洞与许可证》"
  },
  {
    "date": "2026-12-03",
    "tag": "Copilot",
    "title": "Copilot 代码评审新增依赖漏洞扫描与许可证合规扫描：公开预览、默认关闭、计入 AI credits",
    "summary": "12 月 3 日，Copilot 代码评审增加两个可选扫描：一个检查 PR 中新增或更新的依赖是否有已知漏洞，另一个检查它们的许可证是否落在常见开源许可之外，二者都会在 PR 上留评论。适用于 Copilot Pro、Pro+、Max、Business 与 Enterprise，均为公开预览、需手动开启，并计入评审消耗的 AI credits。",
    "why": "为什么值得关注：这两件事最适合交给机器——漏洞靠人记不住，许可证靠人看不懂。但它不是免费的附加层：大仓库先在一个中等规模仓库试一周，对比开启前后的 credits 用量；同时跟 Dependabot 或第三方 SCA 明确分工（周期扫描归它们，PR 内拦截归 Copilot），否则同一问题会被报三次，两周后全队静音。",
    "sourceLabel": "WebAiRadar（整理 GitHub 12-03 公告）",
    "sourceUrl": "https://webairadar.com/en/news/github-copilot-code-review-can-now-flag-vulnerable-dependencies-and-unusual-licenses",
    "articleIdea": "已扩写为教程《Copilot 代码评审开始查依赖漏洞与许可证》"
  },
  {
    "date": "2026-12-03",
    "tag": "云端部署",
    "title": "workerd 支持多机集群自托管 Workers 与 Durable Objects（实验性）",
    "summary": "作为 Cloudflare Workers 背后的开源运行时，workerd 之前主要用于本地开发。12 月 3 日起，多个 workerd 实例可以组成集群，用对象存储桶做共享后端，从而在自有基础设施上跑 Workers 与 Durable Objects。同一个二进制里现在还包含 D1、R2 与 Workflows 的构建产物，并能直接读取 wrangler.json。",
    "why": "为什么值得关注：对需要把计算放到自有环境、又不想重写边缘逻辑的团队，这是第一次有官方路径。但它是实验特性，且 Durable Objects 的一致性依赖对象存储的语义，性能与故障模型都和托管版不同，别指望「同一份代码搬过去行为一致」。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-12-03-workerd-self-hosted-durable-objects/",
    "articleIdea": "可作为「边缘运行时自托管」选题的素材"
  },
  {
    "date": "2026-12-03",
    "tag": "开发工具",
    "title": "Cloudflare Stream 事件可通过 Queues 订阅：14 类事件分别路由",
    "summary": "Stream 的事件现在可以通过 Queues 事件订阅投递到一个或多个队列，覆盖视频、直播输入、字幕与下载共 14 类事件。与 webhook 不同，每个订阅可以选择自己关心的事件，因此不同事件能路由到不同消费者。",
    "why": "为什么值得关注：视频处理链路里最怕的是「上传完成了但转码回调丢了」。用队列订阅替代单点 webhook，等于给事件加了缓冲与重试。设计时注意按事件类型分队列，别让字幕事件堵在下载事件后面。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「事件驱动架构的缓冲设计」选题的素材"
  },
  {
    "date": "2026-12-03",
    "tag": "开发工具",
    "title": "Basin SQL 的 JSON 上限从 2 KB 提到 16 MiB，可直接查询事件里的 JSON 字符串",
    "summary": "Basin SQL 的 JSON 函数现在接受最大 16 MiB 的文档，此前上限是 2000 字节。新上限覆盖 json_get、json_get_str、json_contains 等标量函数，存成 JSON 字符串的应用事件与遥测记录可以在 Apache Iceberg 表里直接查询，不必先预处理或拆分字段。",
    "why": "为什么值得关注：这个改动直接消掉了一类「先拆字段再入库」的管道。但要注意代价：单条记录变大后扫描成本也上升，仍然应该只 SELECT 需要的路径，而不是整段 JSON 取出来在应用层解析。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「日志表结构设计」选题的素材"
  },
  {
    "date": "2026-12-01",
    "tag": "开发工具",
    "title": "Cloudflare Workers 原生支持 Temporal API，日期库可以少打一个包",
    "summary": "12 月 1 日起，Workers 支持 Temporal API——JavaScript 处理日期时间的现代标准，能做时区转换与按日历正确的日期运算，不必再为了这些功能打包 Moment 之类的库。",
    "why": "为什么值得关注：对冷启动敏感的 Worker 来说，少一个日期库就是少几十 KB。迁移时注意 Temporal 的 API 与 Moment、dayjs 完全不同（不可变对象、显式的时区类型），别做机械替换；先挑一个时区运算密集的函数改，验证完再推。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-12-01-temporal-api/",
    "articleIdea": "可作为「Serverless 冷启动瘦身」选题的素材"
  },
  {
    "date": "2026-12-01",
    "tag": "云端部署",
    "title": "R2 每个账户默认带宽上限 100 Gbps（上下行分别计算），超出会限流并返回 429",
    "summary": "12 月 1 日起，每个 Cloudflare 账户的 R2 默认带宽上限为每方向 100 Gbps，上传与下载分别计算，部分账户按历史流量被调高。超过上限的请求会被限流，新请求可能收到 429 Too Many Requests，可通过表单申请更高上限。",
    "why": "为什么值得关注：做大批量同步、镜像回源或视频分发的团队，第一次遇到「带宽上限」这个词。要把 429 当成可预期的背压来处理——加指数退避与重试预算，而不是当成偶发故障告警。同时确认自己的用量曲线是否接近该上限。",
    "sourceLabel": "Cloudflare 开发者平台发布说明",
    "sourceUrl": "https://releases.sh/cloudflare/developer-platform",
    "articleIdea": "可作为「对象存储客户端的重试设计」选题的素材"
  },
  {
    "date": "2026-11-30",
    "tag": "Copilot",
    "title": "Copilot for JetBrains 加入定时自动化预览，可配置 Microsoft Foundry 与 Azure OpenAI 模型",
    "summary": "11 月 30 日的更新给 Copilot for JetBrains 带来 Automation（预览）：可以创建自动化任务并按固定计划运行；Copilot agent 支持配置 Microsoft Foundry 与 Azure OpenAI 的模型并选择 thinking effort，自定义 agent 会自动使用首选列表里第一个可用模型；IntelliJ IDEA 能直接打开 Copilot 应用里的会话继续。同时修复了可能删除聊天历史、大会话恢复卡住的问题，并停止支持 JetBrains 2025.2（需升到 2025.3 及以上）。",
    "why": "为什么值得关注：定时自动化把 Copilot 从「按需对话」推到了「后台任务」，权限与额度都需要重新评估——谁建的、跑在哪个仓库、失败谁管。另外 IDE 版本要求提高了，团队统一升级前，插件更新会静默停在旧版本。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-30-automation-and-more-in-github-copilot-for-jetbrains/",
    "articleIdea": "已并入教程《12 月 14 日六个模型退役》"
  },
  {
    "date": "2026-11-30",
    "tag": "安全",
    "title": "GitHub 2027 年 2 月起拒绝带 fragment 的 OAuth 回调地址：GitHub App 与 OAuth App 都要排查",
    "summary": "GitHub 宣布从 2027 年 2 月 1 日起，拒绝 redirect_uri 中包含 URL fragment（# 及之后部分）的 OAuth 授权请求。带 fragment 的回调地址不属于 OAuth 2.0 规范（RFC 6749 第 3.1.2.3 节），而且 fragment 可能被用来在重定向过程中截获授权码或令牌。凡是 GitHub App 或 OAuth App 注册的 Callback URL 含 # 的都受影响；强制执行后开发者将无法再注册或使用带 fragment 的 redirect URI。在此之前，应用设置页会显示警告，通过该应用登录的用户也会看到提示。适用于 github.com 的 Free、Team 与 Enterprise Cloud，不适用于 GHES。",
    "why": "为什么值得关注：留给你两个月的窗口。把前端路由（比如 #/callback）直接写进回调地址是常见写法，届时会直接登录失败。改法是回调地址只留路径，把状态放到 state 参数，由后端再重定向到前端路由；同时检查所有环境的 App 设置，测试环境最容易漏。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-30-deprecating-redirect-uri-fragments-for-oauth-and-github-apps/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-30",
    "tag": "Copilot",
    "title": "Claude Opus 4.8 (fast) 在 Copilot 全线弃用：Anthropic 结束该模型访问，改用最新 Opus",
    "summary": "从 2026 年 11 月 30 日起，GitHub Copilot 在所有体验（Copilot Chat、内联编辑、ask 与 agent 模式、代码补全）中弃用 Claude Opus 4.8 (fast)，原因是 Anthropic 决定结束该模型的访问。模型选择器里已经找不到它，官方给出的替代是「最新的 Claude Opus 模型」。在默认模型启用策略下，Copilot Enterprise 与 Business 用户的替代模型会自动启用，除非管理员关闭了全局默认或显式禁用；被弃用的模型无需手动移除。这是 11 月 16 日那批下线之后的又一次单模型下线，12 月 14 日还有一批（Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3）。",
    "why": "为什么值得关注：把模型名写死在脚本、agent 配置或 IDE 设置里的工作流会直接失效。建议改成「跟随最新」或在启动时读取可用模型列表，并把 12 月 14 日排进检查日历，一次把依赖的模型清单过一遍。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-25",
    "tag": "云端部署",
    "title": "Vercel Workflow SDK 5.8 换新引擎：步间开销 85ms 降到 7ms，256 步扇出少算 14 倍函数时间",
    "summary": "Vercel Workflow SDK 5.8 把工作流跑在重新构建的执行引擎上。官方 5.2.0 对 5.8.0 的基准：步间开销 p75 从 85ms 降到 7ms；包含 102 秒步内工作的中位运行从 3.0 分钟降到 111 秒；256 步并行扇出的附加开销从 13.5 秒降到 2.5 秒，步外函数时间从 1,446 秒降到 105 秒（14 倍）；五回合 agent 循环的附加开销从 3.0 秒降到 0.9 秒；空闲 1 秒后恢复从 425ms 降到 184ms。升级到 workflow@5.8.0 后新运行默认走新引擎，已启动的旧运行会继续在旧版本上安全跑完；想继续用旧引擎可设 WORKFLOW_SPEC_VERSION=8；还在 4.x 的要先按升级指南升到 v5。官方建议步骤尽量写成幂等以充分受益。",
    "why": "为什么值得关注：这些数字直接对应持久化 agent 的回合时延和算力账单。升级前先确认每个步骤的幂等与重试语义，新引擎的推测执行会把不幂等的步骤副作用放大。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/workflows-speculative-execution",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-25",
    "tag": "云端部署",
    "title": "Vercel 既有 Pro 团队也改按构建分钟计费：Standard 构建每分钟 0.014 美元",
    "summary": "从 11 月 25 日的公告起，既有 Pro 团队不再包含 Standard 构建位，Standard 构建与其他构建机一样纳入按用量计费：每构建分钟 0.014 美元，月度用量额度可以抵扣构建用量，计费对团队内所有项目生效。可以在 Usage 页查看团队包含的与 Standard 的构建分钟，在团队设置或项目设置里选择构建机。这是 11 月 17 日「新建团队不再赠送 Standard 构建位」的延伸，现在覆盖到了老团队。",
    "why": "为什么值得关注：老团队的账单结构变了。先去 Usage 页看过去一个月的构建分钟基线，乘以 0.014 得到新增成本；再决定是拆 monorepo 构建、加缓存，还是把非必要的预览部署关掉，顺手把预算告警打开。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/standard-builds-for-existing-pro-teams-have-moved-to-usage-based-billing",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-25",
    "tag": "漏洞预警",
    "title": "Drupal 安装器漏洞 Fail2Install 进入 KEV：未授权重装接管站点，补丁后仍需加固 install.php",
    "summary": "CISA 于 11 月 24 日把 Drupal core 安装器漏洞 CVE-2026-132165（Fail2Install）列入 KEV，修复期限 11 月 27 日。攻击者无需凭据，在特定条件下可对已运行的站点通过 install.php 发起重装，导致站点接管或远程代码执行。NVD 评分 CVSS 3.1 8.1（AV:N/AC:H/PR:N/UI:N），Drupal 自评 20/25 高危，KEV 记录的弱点为 CWE-636。影响 10.6.22 之前、11.0.0 至 11.3.22 之前、11.4.0 至 11.4.13 之前；修复版本 10.6.22、11.3.22、11.4.13。官方在公告中更新：最早 11 月 19 日 19:00 UTC 已出现在野利用；漏洞由 Anthropic 的 OSS Scanner 发现。Web 服务器不能写 settings.php 可缓解部分利用路径，但官方要求升级之外还要加固安装器。11 月 25 日的后续公告 SA-CORE-2026-019（CVE-2026-136716，21/25）指出处于异常或不完整安装状态的站点即使装了前一个补丁仍可能被接管，且正在被利用，要求检查 user 1 账户、重置其密码并核对邮箱。",
    "why": "为什么值得关注：大量 Drupal 站点装完后既没删也没屏蔽 install.php，这是「装完就忘」的典型。今天要做的三件事：升到修复版本、在 Web 服务器层拒绝 /core/install.php、检查 user 1 的邮箱与最近变更。",
    "sourceLabel": "CISA KEV / Drupal.org",
    "sourceUrl": "https://www.drupal.org/sa-core-2026-017",
    "articleIdea": "已扩写为漏洞页第一张卡与教程《Drupal Fail2Install 在野利用应急》"
  },
  {
    "date": "2026-11-25",
    "tag": "漏洞预警",
    "title": "Juniper Session Smart Conductor 命令注入进 KEV：特制 salt minion ID 即可以 root 执行命令",
    "summary": "CVE-2026-103406 影响 Juniper Session Smart Conductor 的 AutomatedProvisioner 组件：存在 OS 命令注入（CWE-78），远程攻击者通过特制的 salt minion ID 即可以 root 身份执行任意命令，无需认证。CVSS 3.1 9.8（AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H），CNA 为 Juniper，公告 JSA112183。影响 Conductor 7.0.5 之前、7.1.0 至 7.1.7 之前、7.2.0 至 7.2.3 之前；修复版本 7.0.5、7.1.7、7.2.3。该 CVE 10 月 28 日公开，11 月 25 日进入 KEV、期限 11 月 28 日，KEV 条目同时覆盖 Session Smart Conductor 与 Session Smart Router。",
    "why": "为什么值得关注：自动化开通组件通常只在运维网段可达，但「可达」就等于「无凭据拿 root」。先盘点 Conductor 版本，再把管理面收敛到跳板机，最后按公告升级；升级前检查 salt minion 相关日志里的异常 ID。",
    "sourceLabel": "CISA KEV / Juniper",
    "sourceUrl": "https://supportportal.juniper.net/JSA112183",
    "articleIdea": "已扩写为漏洞页第三张卡"
  },
  {
    "date": "2026-11-25",
    "tag": "漏洞预警",
    "title": "Xen Orchestra 空对象令牌绕过认证进 KEV：一个空 JSON 就能以首个令牌所有者登录",
    "summary": "CVE-2026-133469 影响 Xen Orchestra（管理 XCP-ng 与 XenServer 的平台）的 REST 认证：cookie 解析会把 authenticationToken=j:%7B%7D 解成空对象 {}，认证流程把这个对象直接传给令牌提供者而不要求字符串，令牌集合把 {} 当作无条件查询返回首条令牌，只要该令牌未过期就以它的所有者身份完成认证，随后 /rest/v0/users/me/authentication_tokens 路由还能返回可复用的登录令牌 ID。CVSS 3.1 9.8（AV:N/AC:L/PR:N/UI:N），CWE-287 与 CWE-1287；修复版本 6.9.2 与 6.10.1。NVD 标注正在野利用，KEV 11 月 25 日收录、期限 11 月 28 日，CISA 的 SSVC 评估为可自动化利用、技术影响完全。",
    "why": "为什么值得关注：虚拟化管理平台失守等于平台上所有虚拟机失守。当天动作：核对 Xen Orchestra 版本、把 REST 与 API 端口收回内网或 VPN、升级到修复版本并轮换现有认证令牌。",
    "sourceLabel": "CISA KEV / Vates",
    "sourceUrl": "https://docs.vates.tech/security-advisories/advisories/2026/vates-sa-2026-062/",
    "articleIdea": "已扩写为漏洞页第四张卡"
  },
  {
    "date": "2026-11-24",
    "tag": "漏洞预警",
    "title": "Optimizely 供应链事件进入 KEV：注册流程缺陷让恶意脚本经 CDN 下发到 178 家机构的网站",
    "summary": "CVE-2026-132224：Optimizely Web Experimentation 的账户注册流程处理不当，攻击者可冒充既有客户用户修改项目的 JavaScript（projectJS），恶意代码随 cdn.optimizely.com 的资源分发到客户网站的访客浏览器。NVD 评分 CVSS 4.0 7.1（高危），CWE-642，并标注为纯托管服务、2026-11-17 之前的版本受影响；KEV 11 月 24 日收录、期限 11 月 27 日。厂商说明：11 月 16 日攻击者利用旧版免费试用注册流程，以客户身份在若干项目的自定义 JavaScript 里加载攻击者服务器上的脚本；Report URI 的统计是 1,611 个片段中 188 个被感染，涉及 178 家机构；首个注入发生在 04:21 UTC，23:11 UTC 全部确认清除。风险最高的是在受影响站点自有表单里输入银行卡信息的访客，iframe 内的支付与 HttpOnly cookie 不受影响，严格 CSP 的站点防护更好。厂商已封堵路径、清除注入代码、终止活跃会话、吊销令牌，并请 Mandiant 做独立调查。",
    "why": "为什么值得关注：这是第三方脚本供应链风险的教科书案例，受影响的不是部署了 Optimizely 的团队，而是所有访问者。每支前端团队都该借此盘点自己页面上的第三方脚本，并把 CSP、SRI 与令牌轮换写进上线检查单。",
    "sourceLabel": "CISA KEV / Optimizely",
    "sourceUrl": "https://www.optimizely.com/field-notes/articles/web-experimentation-security-incident-update",
    "articleIdea": "已扩写为漏洞页第二张卡与教程《Optimizely 供应链事件复盘》"
  },
  {
    "date": "2026-11-24",
    "tag": "漏洞预警",
    "title": "停更 18 年的 ASP.NET 防 CSRF 库 Idunno.AntiCsrf 爆反序列化 RCE，无补丁只能替换",
    "summary": "CVE-2026-131914：Idunno.AntiCsrf 在 0.9.1 Beta 及更早版本（ASP.NET 上的双提交 cookie 防 CSRF 库）比对 cookie 与表单字段时反序列化不可信数据，未认证的远程攻击者可通过对象注入执行代码。CVSS 4.0 9.3（E:A），CWE-502，由 Mandiant 披露（MNDT-2026-0048）。该项目自 2008 年 12 月起停止维护，托管在 CodePlex 归档中，没有补丁。KEV 11 月 24 日收录、期限 11 月 27 日。",
    "why": "为什么值得关注：老旧 .NET Framework 项目里这类古董依赖很常见，而且它本身就是一个安全组件，被绕过时更难察觉。动作是在全库搜索该程序集的引用，换成 ASP.NET Core 内置的 antiforgery 或框架自带的 CSRF 防护，同时顺手排查 Machine Key 与 ViewState 相关的反序列化面。",
    "sourceLabel": "CISA KEV / Mandiant",
    "sourceUrl": "https://github.com/mandiant/Vulnerability-Disclosures/blob/master/2026/MNDT-2026-0048.md",
    "articleIdea": "待扩写：旧 .NET 项目的依赖清退"
  },
  {
    "date": "2026-11-24",
    "tag": "云端部署",
    "title": "Vercel Secure Compute 支持 AWS PrivateLink 端点：Functions 与 Sandbox 走私有网络连 RDS、Snowflake",
    "summary": "使用 Secure Compute 的 Enterprise 团队现在可以在 Vercel 仪表盘直接创建和管理 AWS PrivateLink 端点。端点位于团队的专用 VPC、使用该网络的 AWS 区域，归网络所有并由已连接的项目环境共享；Vercel Functions、Vercel Sandbox 与连接到该网络的 builds 都可以经 AWS 私有网络访问 AWS 侧后端，前提是后端已经作为 PrivateLink 端点服务发布，例如 RDS、Aurora、Redshift、Snowflake、MongoDB Atlas 以及 Network Load Balancer 后面的内部服务。入口在 Team Settings → Networking → 打开 Secure Compute 网络 → PrivateLink 标签 → Add Endpoint。定价：每个 Secure Compute 网络包含 1 个端点，额外的每个每月 30 美元，PrivateLink 数据传输每 GB 0.04 美元。",
    "why": "为什么值得关注：不用再自己维护 VPC 对等与防火墙规则，Serverless 也能直连私有数据库。做预算时把端点数量与跨区流量算进去，别只看函数的调用费。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/aws-privatelink-endpoints-are-now-available-on-secure-compute",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-24",
    "tag": "云端部署",
    "title": "Flags SDK 在 Vercel 上不再需要 FLAGS_SECRET：发现、覆盖与预计算改用平台托管密钥",
    "summary": "flags@4.5.0 起，Vercel 上的项目可以不配置 FLAGS_SECRET 就使用 Flags Explorer 与预计算：Vercel 为 Flags Explorer 的发现请求与覆盖签名，SDK 用 Vercel 的公钥加密 Toolbar 中显示的开关值。这省掉了新项目的一步配置，也不再需要在多个微前端之间同步共享密钥。已有项目只要环境变量仍然存在、或代码里显式传入了密钥，就继续按原方式工作，单纯升级不会自动切换；要改用托管密钥需删除环境变量和传密钥的代码，本地开发用 vercel env pull。不带密钥生成的预计算编码只在创建它的那个部署中有效；需要跨部署的预计算或预构建部署仍要用密钥，只给预计算用的话可以单独设 FLAGS_PRECOMPUTE_SECRET；用了构建缓存的要按预计算文档调整配置。",
    "why": "为什么值得关注：微前端之间共享密钥是常见痛点，但迁移前要分清哪些预计算编码需要跨部署生效，否则会出现「本地好的、线上开关全关」的排查噩梦。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/flags-sdk-now-works-on-vercel-without-flags-secret",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-24",
    "tag": "AI 基础设施",
    "title": "Vercel MCP 让 agent 直接管理 AI Gateway：虚拟模型、路由规则与支出预算都能对话式配置",
    "summary": "现在可以让 agent 通过 Vercel MCP 用自然语言管理 AI Gateway：创建可复用的虚拟模型（保存好设置的模型 ID，可列出、查看、更新、恢复）；查看、添加与更新团队级的路由规则，把请求重定向到其他模型或直接拦截；查看与设置团队、项目、成员的支出预算并配置默认值。官方示例：让 agent 创建一个名为 coding-agent 的虚拟模型，使用 anthropic/claude-opus-5.5 并开启零数据保留，之后应用和编码 agent 都用 vmc/coding-agent 作为模型 ID，改模型或改设置不必更新客户端或重新部署。需要以团队级权限和相应的 AI Gateway 权限把 agent 接到 Vercel MCP，团队权限仍然生效。",
    "why": "为什么值得关注：用虚拟模型 ID 把客户端和具体模型解耦，是成本治理与合规落地最省力的做法。把预算设置交给 agent 之前，先在团队里定好谁能批、上限多少。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/agents-can-now-manage-ai-gateway-through-vercel-mcp",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-24",
    "tag": "云端部署",
    "title": "Workflow SDK 支持按需删除运行数据：输入、输出、hook 载荷与错误轨迹一次清掉，元数据保留",
    "summary": "Vercel Workflow SDK（workflow@5.7.0 起）允许按需删除已完成运行的数据，用于满足合规与安全上的数据清除要求：删除该运行及其相关实体的输入、输出、hook 载荷与错误轨迹，但保留运行元数据，运行在可观测性里仍然可见，步骤与事件的属性、hook token 与时间也仍可查看。入口有三个：Vercel 仪表盘；CLI 执行 pnpx workflow delete 运行 ID（Vercel 上的运行加 --backend vercel --env preview）；代码里调用 getRun(runId).delete() 删一个，或 deleteRuns 一次最多删 100 个。只对已完成的运行生效，进行中的会被跳过并继续运行；想在运行结束后立即清除载荷，改用保留策略而不是手动删除。",
    "why": "为什么值得关注：处理用户敏感数据的 agent 工作流终于有了明确的数据删除路径。把「手动删除」与「保留策略」的分工写进数据治理文档，并确认删除操作本身有审计记录。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/delete-run-data-workflow-sdk",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-24",
    "tag": "AI 基础设施",
    "title": "Thinking Machines 的 Inkling 2 Mini 上线 Vercel AI Gateway：26.4B 总参数、1M 上下文",
    "summary": "Inkling 2 Mini 是面向 agentic coding、工具调用与知识工作的小型多模态推理模型，支持文本与图片输入、文本输出。总参数 26.4B、每 token 激活 3.4B，中间层会对每个 token 多跑一次，让它在落笔前多推理一步，通常用更少的推理 token 得到答案；与 Inkling 2 Small 一样最擅长长时间运行的 agent 任务。上下文窗口 1M token，推理强度从 none 到 max 可调。在 AI Gateway 上的模型名是 thinkingmachines/inkling-2-mini，可用 AI SDK 的 streamText 直接调用；要在 Claude Code、Codex、Cursor 里使用，安装最新 Vercel CLI 后运行 npx vercel ai-gateway setup，再在 agent 里选择该模型。AI Gateway 按供应商原价透传、不收平台费，包括 BYOK 请求。",
    "why": "为什么值得关注：做多模型对比时又多了一个 1M 上下文的小参数选项，适合放在需要长文档、长会话但又对成本敏感的 agent 环节。先在 playground 用自己的任务跑一遍再决定路由。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/inkling-2-mini-now-available-on-ai-gateway",
    "articleIdea": "已扩写为教程《Vercel 11 月末更新实战》"
  },
  {
    "date": "2026-11-23",
    "tag": "漏洞预警",
    "title": "N-able MailAssure LDAP 连接检查 SSRF 进 KEV：已认证 API 用户可探测并访问内网任意端口",
    "summary": "CVE-2026-134624：N-able MailAssure（SpamExperts）在配置中继时执行的 LDAP 同步连接检查没有限制目标地址，已认证的 API 用户可以让服务器连接任意内部主机与端口、判断哪些可达，并向内部服务发送构造数据（SSRF，CWE-918）。CVSS 4.0 9.3（AV:N/AC:L/PR:H），20261121.1943 之前的版本受影响，并在该版本修复。背景是 N-able 11 月 16 日发生安全事件，导致 Mail Assure 与 SpamExperts Hosted Cloud 服务中断，11 月 21 日 23:44 UTC 恢复，官方称利用局限于一台 N-able 托管服务器。KEV 11 月 23 日收录、期限 11 月 26 日。",
    "why": "为什么值得关注：托管邮件安全服务处在能看见全部邮件流的位置。使用方要确认自己租户已更新到修复版本、核查 API 用户凭据有没有外泄；自建实例尽快升级并限制管理 API 的来源地址。",
    "sourceLabel": "CISA KEV / N-able",
    "sourceUrl": "https://me.n-able.com/s/security-advisory/aArVy0000002mrlKAA",
    "articleIdea": "待扩写：SSRF 在托管服务中的排查方法"
  },
  {
    "date": "2026-11-23",
    "tag": "漏洞预警",
    "title": "医学影像标注服务 MONAI Label 路径穿越进 KEV：未认证写文件即可 RCE，9 月起已被利用",
    "summary": "CVE-2026-133968：Project MONAI 的医学影像标注服务 MONAI Label 在 0.8.6 之前存在路径穿越（CWE-24），通过 PUT /datastore/image 接口的 image 参数可以在数据存储目录之外写入任意文件，进而导致远程代码执行，无需认证。CVSS 3.1 9.8（AV:N/AC:L/PR:N/UI:N）。NVD 记录最早 2026 年 9 月起已在野利用；KEV 11 月 23 日收录、期限 11 月 26 日，修复版本 0.8.6（GHSA-qc22-rmgc-vg94）。据 The Hacker News 报道，该漏洞的利用与一起由 AI 代理自动执行的攻击有关。",
    "why": "为什么值得关注：医疗 AI 的研究环境常把标注服务直接暴露在内网甚至公网，科研工具同样要进资产清单。动作：升级到 0.8.6、限制 API 只对可信网段开放、核查 9 月以来数据目录之外的异常写入。",
    "sourceLabel": "CISA KEV / Project MONAI",
    "sourceUrl": "https://github.com/Project-MONAI/MONAILabel/security/advisories/GHSA-qc22-rmgc-vg94",
    "articleIdea": "待扩写：科研 AI 服务的暴露面治理"
  },
  {
    "date": "2026-11-16",
    "tag": "Copilot",
    "title": "VS Code 将在 2027 年 2 月移除 Copilot 的 Local harness：自定义工作流要提前迁到 Copilot harness",
    "summary": "VS Code 1.146 弃用了协调 GitHub Copilot agent 会话的旧组件 Local harness，并将在 2027 年 2 月移除。替代者是内置于 VS Code 的 Microsoft Copilot harness，自 1.143 起就是新会话的默认。它基于 Copilot SDK，与 Copilot CLI 和 GitHub Copilot app 共享编码代理运行时，会话可以在编辑器与 Agents 窗口之间延续（Agent Host 进程持续运行）；支持 Copilot Fusion 选模型、辅助权限（风险评估通过的调用免审批，其余仍需确认）、Copilot connectors（预览）与 canvases（预览）；管理员可以强制托管运行时权限与沙箱限制，但需单独配置。文件不会上云，Copilot Free 等套餐继续可用。过渡期约三个月、以组织策略允许为前提，新功能只会进 Copilot harness。要做的事：新建会话时在 Session Target 选 Copilot；2 月前检查自定义项的兼容性，切换不会自动转换所有自定义；管理员检查 vscode.temporaryDefaultToLocalHarness 例外，该设置会随 Local harness 一起移除。",
    "why": "为什么值得关注：自己接本地模型或 BYOK、依赖特定 hooks 与 MCP 配置的工作流，2 月后要重新验证。从现在起把日常任务切到 Copilot harness 跑一遍，遇到阻断就按官方指引提 issue，别等到 2 月。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-16-vs-code-retires-the-local-harness-in-february-2027/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-02",
    "tag": "安全",
    "title": "GitHub Actions 12 月 2 日起默认拦截公开仓库的 pull_request_target：Insights 先查，再决定放行还是换触发器",
    "summary": "从 2026 年 12 月 2 日起，GitHub Actions 会在所有公开仓库默认拦截 pull_request_target 事件，除非适用的 Actions 事件策略显式允许（原定 11 月 2 日执行，已推迟）。私有与内部仓库不受影响，也不适用于 GHES。这条默认规则来自 9 月 17 日正式可用的工作流执行保护，先以评估模式运行，Insights 里可以看到哪些运行会被拦截。11 月 9 日与 16 日 16:00–18:00 UTC 两次 brownout 期间，被拦截的尝试会生成带错误注解的失败运行且不执行。准备动作：用 Insights 查受影响的工作流；多数场景改用 pull_request（只读 GITHUB_TOKEN、fork 需审批、运行合并分支）；确实需要 base 仓库上下文的（打标签、带凭据的状态上报）在事件策略里按工作流文件精确放行，并保持最小权限、不检出或执行来自 fork 的代码。原因是 pull_request_target 运行在 base 仓库上下文中并持有其 secrets，Pwn Request 类攻击是 Actions 中最常被利用的问题之一。",
    "why": "为什么值得关注：明天就生效。公开仓库的维护者今晚就该打开 Insights 看一眼：有依赖 pull_request_target 的自动化，要么改成 pull_request，要么写一条只针对那个工作流文件的放行策略；不要为了消除红色面板全局放开。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-25",
    "tag": "Copilot",
    "title": "Copilot 代码评审计费默认改到组织：12 月 30 日起未设置的组织统一承担",
    "summary": "如果组织或企业没有为持有 Copilot 许可证的成员选择代码评审计费方式，从 2026 年 12 月 30 日起，这些评审将计到拥有仓库的组织账上，而不是消耗成员个人的 Copilot 额度。适用对象为 Copilot Business 与 Copilot Enterprise。已经选择 Member 或 Organization 的保持原设置；未设置 Copilot 许可证成员的独立设置不受影响。未启用 AI Credits 付费用量、存在账单锁定或没有可计费客户的账号，会被自动设为 Member。企业统一管理该设置时，由企业所有者做选择。组织计费需要启用 AI Credits 付费用量，可能提高组织支出。",
    "why": "为什么值得关注：这是一次默认值翻转，影响预算归属而不是功能。团队要在 12 月 30 日前明确谁付钱：希望继续用成员额度就显式选 Member，希望集中管控成本就选 Organization 并核对付费用量与预算上限。别等到账单出来才发现评审走了组织账。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/",
    "articleIdea": "已扩写为教程《Copilot 代码评审与用量治理》"
  },
  {
    "date": "2026-11-24",
    "tag": "协作工具",
    "title": "GitHub 通知行为改为更可预测：12 月 1 日起分批迁移，常规操作不再自动重订阅",
    "summary": "从 2026 年 12 月 1 日起，GitHub.com 用约一周时间分批迁移通知逻辑，目标是让订阅更可预测、修正异常行为并支撑更大规模的活动量。迁移期间不同用户可能看到不同表现，不需要手动操作，GHES 不受影响。主要变化：手动取消订阅后，评论、提交评审、改变线程状态、合并队列活动等常规动作不再把你重新订阅，只有被提及、被指派、被请求评审才会重新订阅；团队提及通知按当前成员关系计算，退出团队或移除提及后不再收到后续通知；Subscriptions 页面只列手动订阅的线程，其余通知要到收件箱管理；收件箱与邮件页脚显示的原因改为固定优先级，依次为提及、团队提及、指派、请求评审、评论、手动、作者、状态变更、订阅，Issue 场景下指派优先级最高；邮件头会带上全部适用原因。",
    "why": "为什么值得关注：如果你用通知原因做过滤或自动化，这次改动的字段含义会变，规则可能失效或漏报。12 月前先检查收件箱过滤器、邮件规则与自建脚本里对 reason 的依赖，把按原因匹配改成按事件与仓库组合匹配更稳。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-24-more-predictable-notifications-on-github-com/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-23",
    "tag": "项目管理",
    "title": "Issue 状态与仓库看板进入公开预览：七种状态可自动流转",
    "summary": "GitHub 为 Issue 增加七种状态：Backlog、Todo、In progress、In review、Done、Not planned、Duplicate，可在创建时选择或在 Issue 头部修改，仓库 Issue 列表、Issue 仪表盘与仓库看板都会显示对应图标，并支持用 status: 过滤。状态会自动流转：把草稿 PR 关联到 Issue 会移到 In progress；草稿 PR 标记为 Ready for review 会移到 In review；关联已打开的 PR 会移到 In review；给 Issue 指派用户会移到 Todo；指派 agent 会移到 In progress；如果 GitHub Project 里有同名状态值，两边任一改动会同步。GraphQL、REST API 与 MCP server 都支持读写状态与创建时指定初始状态，状态变更也可作为 Copilot 自动化的触发条件。仓库保存视图新增看板布局，可按状态分组、拖拽改状态，并配置列、泳道、可见字段与排序。Issue 字段也不再强制绑定 Issue 类型。",
    "why": "为什么值得关注：状态把「开着还是关着」变成可度量的流转，适合让 agent 与人共享同一套上下文。落地时先统一团队的状态语义，再开自动化，否则「指派就进 Todo」这类规则会把人工分诊的节奏打乱。看板适合日常推进，复杂规划仍交给 Projects。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-23-issue-statuses-and-repository-boards-are-in-public-preview/",
    "articleIdea": "待扩写：Issue 状态流转与 agent 协作"
  },
  {
    "date": "2026-11-23",
    "tag": "安全",
    "title": "Secret scanning 降低 Slack 密钥误报：只认标准 incoming webhook 格式",
    "summary": "GitHub Secret scanning 调整了 Slack 检测器，减少误报。针对 slack_incoming_webhook_url 类型，新规则会排除不符合 Slack incoming webhook URL 格式的地址，只对真正符合格式的 URL 报警。此次只涉及误报收敛，不改变已支持的其他密钥类型。",
    "why": "为什么值得关注：密钥扫描的噪音会直接消耗安全团队精力，误报多了就会习惯性忽略。误报下降后，建议重新审视该类型的告警处理流程：确认告警是否仍然到达正确的人，并把历史误报关闭记录归档，避免旧单继续占用队列。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-23-secret-scanning-reduces-false-positives-for-slack/",
    "articleIdea": "待扩写：密钥告警降噪与处置流程"
  },
  {
    "date": "2026-11-23",
    "tag": "企业治理",
    "title": "用量报表 12 月 1 日起增加 user_id 列：按列位置解析的脚本要改",
    "summary": "从 2026 年 12 月 1 日起，包含 username 列的 GitHub 用量报表会在其右侧新增 user_id 列，之后所有列右移一位。涉及详细用量报表、AI 用量报表与高级请求用量报表，包括通过 REST API 导出的文件；汇总报表不变。适用范围为所有 GitHub Enterprise Cloud 账号类型与 GitHub Team 独立组织。user_id 记录产生用量的账号 ID，包含 bot 账号，未绑定账号的用量为空。有了这一列，可以识别已删除账号的用量（此前 username 为空）、在用户改名后继续追踪同一人的用量、把报表行与审计日志事件对齐。不同已删除账号的用量会分行显示，不再合并成一行空 username；因为逐行四舍五入，自行汇总的总计可能在最后几位小数上有细微差异。",
    "why": "为什么值得关注：按列号读取的脚本会在 12 月 1 日直接错位，把用户名读成 ID 之类的错配很难第一时间发现。改法是按表头名称取值，并在解析后校验列数与关键字段。对账、成本分摊和审计联查都依赖这一列，建议提前在测试报表上跑一遍。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-23-usage-reports-will-include-a-user-id-column-starting-december-1/",
    "articleIdea": "已扩写为教程《GitHub 12 月生效变更清单》"
  },
  {
    "date": "2026-11-25",
    "tag": "漏洞预警",
    "title": "Mitel MiCollab 会议组件五个漏洞同批进入 KEV，主漏洞 CVSS 10.0",
    "summary": "CISA 于 11 月 25 日把 Mitel MiCollab AWV 会议组件的五个漏洞列入 KEV，修复期限 11 月 28 日。CVE-2026-133323 为未授权盲命令注入，CVSS 10.0（CWE-78），影响 MiCollab 10.3（10.3.0.18）及更早；CVE-2026-133303 为 XML 注入导致命令执行，CVSS 9.8；另有任意文件上传（5.9）、弱认证与认证绕过（5.3）。五个漏洞出自同一份公告 MISA-2026-0012，攻击者可在无凭据情况下执行任意系统命令。",
    "why": "为什么值得关注：统一通信设备通常同时连通互联网与内网目录，一旦失守影响面很大。优先做两件事：盘点公网暴露的 AWV 入口并下线非必要入口；按公告一次性升级到修复版本，不要只补 10.0 那一个。11 月 28 日是 CISA 给出的期限。",
    "sourceLabel": "CISA KEV / Mitel",
    "sourceUrl": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    "articleIdea": "已扩写为漏洞页第五张卡"
  },
  {
    "date": "2026-11-25",
    "tag": "漏洞预警",
    "title": "Danfoss 制冷控制器三个漏洞进入 KEV：命令执行、路径穿越与认证不当",
    "summary": "CISA 同日把 Danfoss AK-SM 800A 系列制冷控制器的三个漏洞列入 KEV。CVE-2023-25915 为输入校验不当导致的认证后远程命令执行，NVD 评分 8.8，影响 3.3 之前固件；CVE-2023-25914 为路径穿越，可通过 XML 接口读取服务器文件；CVE-2025-41450 为认证不当，可生成暴露内部 IP、用户名与门店名的报告，影响 3.3 至 4.1.x。这类设备广泛用于商超冷链与冷库监控。",
    "why": "为什么值得关注：工控与冷链设备的补丁节奏通常落后 IT 设备，且常由集成商代管。先把资产找出来（谁在公网、谁用默认口令），再谈升级；无法升级的先隔离网络、限制来源地址。温度与化霜阈值被篡改的后果是货物损失，不只是数据泄露。",
    "sourceLabel": "CISA KEV / Danfoss",
    "sourceUrl": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    "articleIdea": "已扩写为漏洞页第六张卡"
  },
  {
    "date": "2026-11-24",
    "tag": "云端部署",
    "title": "Vercel Sandbox 全部运行时改用托管镜像：统一 64GB 存储，镜像每晚发布",
    "summary": "Vercel Sandbox 的所有运行时现在都使用 Vercel Managed Images（VMI）。node22 等旧运行时会改用 vercel/sandbox 开源仓库中的镜像，经 Vercel Container Registry 分发，新建沙箱带 64GB 存储，并与基于 VCR 的沙箱共用同一套基础设施。通用镜像每晚发布，latest 等滚动标签会带上操作系统、依赖与编码 agent 的更新；需要可复现环境时固定镜像 digest。使用 JavaScript Sandbox SDK v3 及以上创建的沙箱默认采用 vercel/sandbox/universal:latest，镜像内含 Node.js、Python、Claude Code 与 Pi 等编码 agent 及常用工具，可直接从 vcr.vercel.com 拉取。",
    "why": "为什么值得关注：运行时统一后，旧项目的行为可能变化，尤其是依赖滚动标签的沙箱。需要稳定复现的流水线应改为固定 digest；依赖 latest 的沙箱要准备接受每晚变化，并在关键任务前跑一次冒烟。存储统一到 64GB 也意味着清理策略要跟着调整。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/all-sandbox-runtimes-now-use-vercel-managed-images",
    "articleIdea": "待扩写：Sandbox 镜像固定与复现"
  },
  {
    "date": "2026-11-23",
    "tag": "云端部署",
    "title": "Vercel 新增部署检查：代码里声明了但项目里没建的功能开关会阻断上线",
    "summary": "Vercel Flags 增加 Flag Definitions Present 部署检查：部署就绪时，如果代码里声明了某个功能开关、但项目里没有创建对应定义，检查会失败并在结果中列出缺失项，团队可以逐个补建后重新部署。没有定义时，应用会静默回退到开关的默认值，可能把本该关闭的功能打开。该检查读取 Flags SDK 的发现端点；在 Vercel 上使用 flags@4.5.0 及以上版本时不需要 FLAGS_SECRET，更早版本仍需该密钥。所有套餐都可以在项目的 Build and Deployment 设置中开启该检查并标记为必需。",
    "why": "为什么值得关注：开关缺失是典型的「本地没事、线上打开」事故，且不会报错。把检查设为必需相当于在部署环节加一道门。迁移时注意版本门槛：低于 4.5.0 还要配 FLAGS_SECRET，否则检查读不到定义。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/catch-missing-feature-flags-before-they-reach-production",
    "articleIdea": "待扩写：功能开关上线守门"
  },
  {
    "date": "2026-11-23",
    "tag": "AI 基础设施",
    "title": "AI Gateway 支持按供应商总部所在国家筛选：白名单或黑名单两种写法",
    "summary": "Vercel AI Gateway 新增 provider headquarters 能力：请求只会发往总部位于指定国家的供应商，用于满足关于 AI 供应商所在地的合规与采购要求。可以配置为允许国家白名单，或屏蔽国家黑名单；网关会跳过被屏蔽国家的供应商，把请求路由到其余可选供应商，只要模型在某个允许地点有可用供应商就仍可访问。该设置可与区域托管、区域推理组合，分别控制请求在哪接收、模型在哪运行、由谁运行。Pro 与 Enterprise 可在 AI Gateway 设置里对整个团队生效，新增模型与供应商会自动套用，未记录总部国家的供应商不会收到请求；所有套餐都可在单次请求的 provider options 里传国家代码，黑名单写法是在每个代码前加 !，例如 ['!US']，团队已设列表时单次请求只能收窄不能放宽。若允许国家内没有可用供应商，网关会尝试回退模型；回退也不可用时请求直接失败，不会改路由到其他国家。",
    "why": "为什么值得关注：这是一条合规开关，不是性能开关。配置前先确认业务对「供应商总部」而非「数据中心位置」的要求，两者不是一回事；再评估允许列表收窄后可用的模型与回退链，避免关键模型突然不可用。金融、医疗与政企项目尤其要留存配置依据。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/choose-ai-gateway-providers-by-headquarters-country",
    "articleIdea": "待扩写：AI 供应商地域合规配置"
  },
  {
    "date": "2026-11-23",
    "tag": "AI 基础设施",
    "title": "AI Gateway 开始跑零数据保留金丝雀审计，持续验证供应商承诺",
    "summary": "Vercel 开始对 AI Gateway 执行 Zero Data Retention（ZDR）金丝雀审计，用持续验证的方式确认供应商确实遵守零数据保留承诺，而不是只在接入时做一次声明核对。审计结果用于判断哪些供应商可在对数据留存敏感的场景中使用。这项能力与网关既有的区域托管、区域推理、供应商总部筛选一起，构成数据流向的控制组合。",
    "why": "为什么值得关注：ZDR 是合同承诺，能否持续成立要靠验证。做合规选型时，把金丝雀审计结果当作动态证据，而不是一次性结论；供应商行为变化时应触发复评。涉及个人数据或受监管数据的业务，建议把审计结论写进供应商台账。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/ai-gateway-now-runs-canary-zdr-audits",
    "articleIdea": "待扩写：AI 供应商数据留存验证"
  },
  {
    "date": "2026-11-23",
    "tag": "AI 基础设施",
    "title": "AI Gateway 支持抽取类模型：从文本、图片、PDF 拉取带置信度的结构化字段",
    "summary": "AI Gateway 新增对抽取模型的支持：可以从文本、图片与 PDF 中抽取带类型的字段，并返回置信度分数，首发模型为 ScaleDown Extract-1。调用方式与其他网关模型一致，使用同一个 API key，享受自动回退、用量统计与链路追踪，不需要单独申请供应商账号。适合发票、表单、合同条款这类需要结构化落库的场景。",
    "why": "为什么值得关注：抽取任务的关键不是「能不能读出来」，而是「读错了知不知道」。置信度分数要进入下游校验逻辑：低置信字段走人工复核，而不是直接写库。PDF 与扫描件建议先用清晰版本，模糊图片会显著拉低置信度。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/ai-gateway-now-supports-extraction-models",
    "articleIdea": "待扩写：文档抽取流水线设计"
  },
  {
    "date": "2026-11-23",
    "tag": "安全工程",
    "title": "代码覆盖率上传开始校验报告格式：不是 Cobertura XML 直接失败并报明确错误",
    "summary": "GitHub Code Quality 的 upload-code-coverage action 现在会检查覆盖率报告是否为 Cobertura XML 格式；格式不被支持时上传步骤直接失败，Actions 日志给出明确提示，要求换成 Cobertura XML 或在上传前转换。过去这类上传看似成功，但 PR 上不会显示覆盖率。对合法 Cobertura 报告也放宽了容错：轻微结构问题不再整体拒收，缺少可用行号或命中次数的个别行会被跳过，而不是丢弃整份报告。该能力需要仓库开启 GitHub Code Quality，目前面向 GitHub Enterprise Cloud 与 GitHub Team（含数据驻留），GHES 暂不可用。",
    "why": "为什么值得关注：覆盖率一直显示不出来，过去很难定位是采集没跑、路径不对还是格式不对；现在格式问题在上传环节就暴露。排查顺序变成：先确认测试框架输出 Cobertura XML，再看上传动作是否成功，最后核对 PR 展示。若 CI 突然报这个错，优先检查测试框架的覆盖率导出格式与转换步骤。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-23-code-coverage-uploads-now-flag-invalid-report-formats/",
    "articleIdea": "待扩写：覆盖率报告格式排错清单"
  },
  {
    "date": "2026-11-20",
    "tag": "企业平台",
    "title": "GHES 3.23 候选版发布：项目视图 OR 过滤、内网 AI 密钥检测、恶意包数据库扩生态",
    "summary": "GitHub Enterprise Server 3.23 发布候选版。要点包括：GitHub Projects 视图可组合逻辑 OR、显式 AND 与括号分组过滤；Secret Protection 在 GHES 上用本地 CPU 微调模型做 AI 密钥检测，不依赖 GPU、托管 LLM 或外联，可用于气隙环境（预览）；安全公告数据库在 npm 之外补充 PyPI、Maven、RubyGems、NuGet、Go、Rust、Composer 的已知恶意包，并自动摄取 OpenSSF malicious-packages 仓库；Dependabot 版本更新默认等包在注册中心满三天再开 PR；OAuth 应用可启用八小时过期访问令牌加刷新令牌（预览，新应用默认开启）；集群可把 Redis 主节点从混用节点迁到专用节点。",
    "why": "为什么值得关注：候选版是 GA 前的验证窗口，自托管团队可以先在测试实例跑升级，重点看气隙密钥检测、恶意包覆盖和令牌过期策略对现有流程的影响。注意预览特性可能变化；强制令牌过期前必须确认所有客户端支持刷新令牌，否则会打断登录。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-20-github-enterprise-server-3-23-release-candidate/",
    "articleIdea": "待扩写：GHES 3.23 升级验证清单"
  },
  {
    "date": "2026-11-19",
    "tag": "CI/CD",
    "title": "RHEL 9/10 托管大型运行镜像正式可用，可与生产部署系统保持一致",
    "summary": "GitHub 托管大型运行器的 Red Hat Enterprise Linux 9 与 10 镜像结束公开预览、转为正式可用，可在生产工作流中使用。该镜像 2026 年 6 月以预览形式与 Red Hat 合作推出，适合用与部署目标相同的操作系统跑构建与测试，也可作为加入自有工具、依赖和配置的自定义镜像基底。创建 Linux x64 大型运行器时，在 partner images 下选择对应 RHEL 镜像即可；预览期已使用 RHEL 镜像的运行器和工作流无需改动。RHEL 镜像面向 GitHub Team 与 GitHub Enterprise Cloud 套餐的大型运行器。",
    "why": "为什么值得关注：CI 与生产系统不一致是「构建通过、上线翻车」的常见来源；用同系 RHEL 镜像能缩小这类偏差。自定义镜像路线则把运行环境版本锁定在团队自己可控的镜像里，减少官方镜像升级带来的突发变化。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-19-red-hat-enterprise-linux-runner-images-now-generally-available/",
    "articleIdea": "待扩写：运行镜像选型与自定义镜像基底"
  },
  {
    "date": "2026-11-19",
    "tag": "企业治理",
    "title": "审计日志流式推送到 S3 的 OIDC 认证扩展到 GHE.com，不再存长期 AWS 凭据",
    "summary": "使用 OpenID Connect 向 Amazon S3 流式传输企业审计日志的能力，从 github.com 扩展到带数据驻留的 GitHub Enterprise Cloud（GHE.com）。OIDC 方式让 GitHub 向 AWS 换取短期凭据完成上传，不需要在 GitHub 侧存放长期有效的 AWS 访问密钥。审计日志集中到 S3 后，可对接团队现有的 SIEM、日志留存与合规分析流程。",
    "why": "为什么值得关注：长期云密钥放在代码仓库或平台配置里，本身就是高价值目标；用 OIDC 短期凭据可以把这一类静态密钥移除。配置时要注意角色信任策略、会话时长与日志桶权限边界，确保审计日志只被授权的系统读取。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-19-s3-audit-log-streaming-with-openid-connect-expands-to-ghe-com/",
    "articleIdea": "待扩写：审计日志 OIDC 推送配置"
  },
  {
    "date": "2026-11-18",
    "tag": "Copilot",
    "title": "再接入八个服务连接器：Supabase、Box、Buildkite、Calendly、ClickUp、Mixpanel、Webflow、Wix",
    "summary": "Copilot 新增八个经 GitHub 验证的 MCP 连接器（公开预览），加上此前的 Slack、Figma、Sentry 等已有超过 25 个可连接服务。新增清单：Box 搜索管理内容并调用 Box AI；Buildkite 查看流水线与构建；Calendly 管理日程；ClickUp 跟踪任务项目；Mixpanel 查看产品分析；Supabase 操作项目与数据库；Webflow 与 Wix 管理站点和业务工具。典型用法是在同一会话里让 Copilot 先查 Buildkite 构建失败原因、再改对应代码，或先核对 Supabase 表结构再写迁移。连接一次即可在各 Copilot 入口使用；入口包括 Copilot 应用 Customize、CLI 的 /mcp Connectors 标签页、VS Code Agents 的 Customizations，以及 github.com 定制页。Business/Enterprise 需管理员开启 Editor preview features 策略；若企业 MCP 允许清单按连接器逐个列出，还要把新连接器加进清单。",
    "why": "为什么值得关注：连接器把 agent 的上下文从代码库扩展到业务系统，方便排障和跨工具操作；但这也意味着授权范围要按最小必要核对。上线前先确认哪些成员能连、连到哪些空间，以及第三方服务侧是否还需要单独开启 MCP 访问。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-18-connect-supabase-box-calendly-and-more-to-copilot/",
    "articleIdea": "待扩写：Copilot 连接器接入与策略配置"
  },
  {
    "date": "2026-11-18",
    "tag": "安全",
    "title": "GitHub Team 组织自动运行安全风险评估，暴露凭据与代码漏洞集中可见",
    "summary": "安全风险评估现在对 GitHub Team 套餐的组织自动运行。组织管理员与安全经理可以查看免费评估结果，识别暴露的凭据与代码漏洞，理解当前组织风险并排定下一步动作。评估覆盖代码安全风险与密钥安全风险两类，结果可作为团队分仓库、分语言排优先级的起点。",
    "why": "为什么值得关注：自动评估适合作为季度或上线前的基线扫描，但报告本身不等于修复闭环。建议把发现按暴露面和可利用程度排序，先处理可公开访问仓库里的暴露凭据，再跟进代码漏洞；评估结论要和实际修复记录对应起来。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-18-security-risk-assessments-run-automatically-on-github-team/",
    "articleIdea": "待扩写：组织风险评估结果怎么排优先级"
  },
  {
    "date": "2026-11-18",
    "tag": "云端部署",
    "title": "Vercel Board 面向所有套餐开放：给人与 agent 提供共享协作留言板",
    "summary": "Vercel Board 是实验性留言板，面向所有套餐，为 agent 提供一个共享、安全的协作场所来协调任务、集中保存上下文。特性包括：每个任务的讨论与结果放在同一线程；可以控制 agent 和用户能访问哪些频道、能做什么；消息与回复通过 Vercel Connect 与 Slack、GitHub 等工具双向同步。团队可以使用自己的 agent、执行框架和运行环境，agent 通过 Vercel CLI 或 JavaScript SDK 接入；起步可安装 Board skill（npx skills add vercel/board），或把引导提示词贴给编码 agent 自动完成 CLI 安装、登录、身份确认与频道浏览。",
    "why": "为什么值得关注：多 agent 协作时上下文散落各处是常见问题，Board 相当于团队的任务线程层。实验阶段要注意权限边界：频道访问、消息写入和外部同步都应按角色限制；接入前先在小范围试用，观察 agent 读写是否符合预期。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-board-is-now-available",
    "articleIdea": "待扩写：多 agent 协作线程方案对比"
  },
  {
    "date": "2026-11-17",
    "tag": "云端部署",
    "title": "Vercel Blob 支持 TTL 自动删除：1 到 730 天，可事后改期或清除",
    "summary": "Vercel Blob 现在支持写入时指定 ttlDays，上传后按天数自动删除，范围 1 到 730 天，TTL 从上传日期起算。适合会话记录、导出文件、临时上传这类本来就要手动清理的 Blob。ttlDays 适用于 put、copy、putImage、分片上传和预签名上传 URL；每次写入结果与 head() 响应都会带 expiresAt，标明预计删除时间。已存在的 Blob 可用 setTtl 改期或清除 TTL，一次一个 URL，最多批量 1000 个，无需重新上传；CLI 65.16.0 起在 blob put、put-image、copy、presign 支持 --ttl-days，并用 vercel blob set-ttl 管理现有 Blob。计费上，设置 TTL 每开启 60 天计一次 Advanced Operation，叠加在写入之上；7 天 TTL 计 1 次，730 天上限计 13 次；清除 TTL 与实际删除免费，可在 Observability 的 Blob 区块跟踪。",
    "why": "为什么值得关注：临时文件长期堆积会抬高存储成本，也增加过期数据暴露面。用 TTL 替代手动清理脚本更稳，但要先按数据类型分层：会话记录短 TTL，长期导出走私有存储。注意 TTL 是按上传日计算，续期要用 setTtl，别指望重新上传覆盖。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-blob-now-supports-ttls-for-automatic-deletion",
    "articleIdea": "待扩写：临时文件生命周期与 TTL 分层"
  },
  {
    "date": "2026-11-17",
    "tag": "性能优化",
    "title": "Speed Insights 默认测量软导航：SPA 客户端路由切换也计入 Core Web Vitals",
    "summary": "Speed Insights 现在默认测量软导航（soft navigation）：不发生整页刷新、只更新页面内容的客户端路由切换。这样可以追踪用户在应用内流转的性能，而不只是首屏整页加载。软导航采集 LCP、FCP、INP、CLS 并计入 Real Experience Score；TTFB 不采集，因为没有新文档请求。追踪对所有使用 Speed Insights 的项目默认开启，无需配置，适配 Next.js、SvelteKit、Nuxt 等现代框架，运行在 Chromium 内核浏览器。仪表盘新增 Navigation Type 过滤器，可查看全部、硬导航或软导航数据。",
    "why": "为什么值得关注：SPA 用户大部分时间在路由切换里，只看首屏 CWV 会漏掉交互路径上的卡顿。排查时先用 Hard/Soft 拆分对比：如果软导航 INP 偏高，问题往往在路由切换时的数据请求与渲染阻塞，而不是首屏资源体积。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/speed-insights-now-measures-soft-navigations",
    "articleIdea": "待扩写：SPA 软导航性能排查"
  },
  {
    "date": "2026-11-16",
    "tag": "供应链安全",
    "title": "Dependabot 告警解除申请有效期从一周延长到一年",
    "summary": "使用 Dependabot 委托式告警解除（delegated alert dismissal）时，解除申请现在保留一年，而不是一周。评审人有更长时间响应，避免申请过期后重新提交。该变更已在 github.com 上线，并将随 GitHub Enterprise Server 3.24 发布。",
    "why": "为什么值得关注：一周有效期在评审人休假、排期靠后时很容易过期，重新提交流程成本不低；一年窗口更贴合实际评审节奏。但窗口变长不等于可以搁置，建议给解除申请补上理由与复核记录，避免未处置告警长期挂起。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-16-dependabot-alert-dismissal-requests-now-last-one-year/",
    "articleIdea": "待扩写：依赖告警评审流程设计"
  },
  {
    "date": "2026-11-20",
    "tag": "安全",
    "title": "安全公告权限正式可用：自定义仓库角色就能处理漏洞报告，不必再给管理员",
    "summary": "GitHub 把安全公告权限从预览转为正式可用。组织所有者现在可以通过自定义仓库角色，让人处理仓库安全公告与私密漏洞报告，不再需要授予仓库管理员或组织级 security manager。Security 分类下新增四项权限：查看安全公告；创建、编辑与管理安全公告（含评论、协作者管理、创建临时私有 fork）；接收私密漏洞报告并关闭或重开公告；发布公告并申请 CVE。后两项都要求先具备前两项之一。角色可以只分配到需要的仓库上。限制也要记清：合并临时私有 fork 的改动仍需仓库管理员或 security manager；拥有这些新权限的人不能删除临时私有 fork；机密评论只对同时具备管理权限与仓库写权限的人开放。",
    "why": "为什么值得关注：过去想让某个业务团队自己处理漏洞报告，只能给管理员，权限一下放大到整个仓库。现在能按仓库、按动作切分，符合最小权限。坑在三个「仍然不行」：合并私有 fork、删除私有 fork、机密评论都还有额外门槛，设计流程时别把这几步排给只有公告权限的人。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-20-security-advisory-permissions-are-now-generally-available/",
    "articleIdea": "已扩写：安全公告权限最小化"
  },
  {
    "date": "2026-11-20",
    "tag": "云端部署",
    "title": "Vercel Functions 请求体上限提到 20MiB：需要显式开启，中间件将拿不到 body",
    "summary": "Vercel Functions 的入站请求体上限从 4.5MB 提升到 20MiB，处于公开测试。开启方式是设置环境变量 VERCEL_SUPPORT_LARGE_REQUEST_BODY=1，按项目、按环境生效，可以先在 preview 验证再上生产。前提是项目的函数使用 4GB 性能内存档位，适用于 Node.js、Python、Bun 运行时与 Routing Middleware。Edge 运行时的函数与中间件仍保持 4.5MB 上限，超限返回 413，要享受新上限需切到 Node.js 运行时（runtime 设为 nodejs，或 Next.js 的 proxy.ts）。项目一旦开启，Routing Middleware 只收到请求头与元数据、不再收到请求体，这是项目级强制行为，目的是避免把 body 同时发给中间件和目标函数而抬高成本与首字节时间。",
    "why": "为什么值得关注：大文件上传、批量导入、长文本提交终于不必都绕道对象存储。但两个代价要提前算：一是必须上 4GB 内存档，成本会变；二是依赖读取 body 做鉴权、签名校验或改写的中间件会直接失效，这类逻辑要迁到函数内部。官方也提醒尽快读取 body、不要长期驻留内存，否则会引发背压。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib",
    "articleIdea": "已扩写：Vercel 11 月变更清单"
  },
  {
    "date": "2026-11-20",
    "tag": "安全",
    "title": "CISA 再收录四个在野利用漏洞，并按 BOD 26-04 改为风险优先级修复",
    "summary": "CISA 于 11 月 20 日向 KEV 目录新增四个漏洞：SAP NetWeaver 数据查询逻辑特殊元素中和不当（CVE-2025-42884）、Cisco Expressway 系列硬编码凭据（CVE-2026-76466）、VMware vCenter 备用路径认证绕过（CVE-2026-123890）、Apache Roller 不可信数据反序列化（CVE-2026-129448）。同份公告说明，联邦机构的漏洞管理要求已改由 BOD 26-04《基于风险确定安全更新优先级》承接：优先快速修复 KEV 中、位于公开暴露资产且利用后可完全控制资产的漏洞，较低风险的可延后；同时明确了「必须检查补丁前是否已被入侵」的基本预期。BOD 26-04 只约束联邦文职行政机构，CISA 建议其他组织同样采用基于风险的漏洞管理。",
    "why": "为什么值得关注：口径变了。过去按 KEV 一律限期修，现在按「公开暴露 + 利用后完全控制」排优先级，并要求做失陷排查。对企业更实用的读法是：先按暴露面和后果分级，再排修复顺序，而不是按 CVE 编号或评分排队；同时把「打补丁前先查是否已被入侵」写进流程，否则补丁只是掩盖了后门。",
    "sourceLabel": "CISA Alert",
    "sourceUrl": "https://www.cisa.gov/news-events/alerts/2026/11/20/cisa-adds-four-known-exploited-vulnerabilities-catalog",
    "articleIdea": "候选：KEV 风险优先级与失陷排查"
  },
  {
    "date": "2026-11-19",
    "tag": "安全",
    "title": "Vercel Priority Projects 公测：机器人信号、来源标签、Page Integrity 与更高防火墙限额",
    "summary": "Vercel 面向 Pro 与 Enterprise 团队推出 Priority Projects 公开测试，按单个项目升级，价格为每项目每月 200 美元。新增能力包括：更细的机器人信号（分类、验证状态、名称），可用于防火墙规则、请求头与日志；Traffic Sources 标签，标记 Tor 出口、VPN、开放或匿名代理、住宅代理以及滥用黑名单命中；Page Integrity 通过 CSP 做客户端脚本与连接的发现、审核与拦截，不注入客户端 JS，分 Detect、Review、Block 三阶段，单独计费为每 1000 次受监控页面浏览 2 美元；异常告警覆盖机器人流量与命中规则的请求；Pro 项目可启用 OWASP 核心规则集；限流规则支持按响应状态码或响应头计数；自定义规则与 IP 封禁限额 Pro 从 40 提到 100、Enterprise 从 250 提到 500。",
    "why": "为什么值得关注：这套能力把「客户端脚本供应链」纳入监控，正好对应 Magecart 类风险，而且用 CSP 实现、不加 JS，性能代价小。但要算清账：200 美元是每项目每月，Page Integrity 与 OWASP 检查另行计费。Traffic Sources 标签也可能命中真实用户，官方明确建议先观察匹配流量再开拦截，直接 block 容易误伤。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/priority-projects-now-in-public-beta",
    "articleIdea": "已扩写：Vercel 11 月变更清单"
  },
  {
    "date": "2026-11-19",
    "tag": "研发协作",
    "title": "新版 PR Overview 预览改进：可选检查失败不再显示为阻塞，force-push 可直接对比",
    "summary": "GitHub 更新了 11 月 5 日开始公开预览的新版 Pull Request Overview 页面。合并状态方面，失败的可选检查不再让本可合并的 PR 显示为被阻塞，此前缺失的合并要求会明确提示，readiness 摘要会告诉评审者是否需要动作。交互方面，检查与批准改为点击展开而非固定预览，修复了预览重叠与移动端问题，已解决的评审线程会自动折叠，提及 Copilot 的评论在提交前会更清楚说明动作与所选模型。活动记录方面，force-push 现在链接到新旧提交以便对比，提交活动带上时间戳。布局方面，小屏幕保持源分支与目标分支可见，Development 侧栏链接可直接编辑，可在 Overview 内锁定或解锁会话。",
    "why": "为什么值得关注：「可选检查失败导致看起来不能合并」是长期误导来源，团队因此白等或强行绕过分支保护。这次把必须项与可选项分开显示，评审判断会更准。force-push 对比链接对安全评审尤其有用：能直接看到强推前后的差异，而不是只看到一句「force-pushed」。预览期间仍可从同一菜单切回经典页面。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-19-improvements-on-the-pull-request-overview-in-public-preview/",
    "articleIdea": "候选：PR 评审信号与分支保护"
  },
  {
    "date": "2026-11-18",
    "tag": "AI 编程",
    "title": "gh event listen 上线：一条命令等 PR 事件，agent 不必再写轮询循环",
    "summary": "GitHub CLI 从 v2.105.0 起支持 Event Streams。运行 gh event listen 并传入 PR 链接与关心的事件（例如评审提交），它会创建订阅、打开事件流，并把每个事件按一行 JSON 打印出来。默认收到第一个事件就退出，便于嵌入脚本与 agent 循环；--count 等多个事件，--follow 持续监听，--timeout 限时退出，--jq 或 --template 只取需要的字段。可等待评审提交、PR 状态与 head 变化、合并冲突、检查套件完成。订阅可用 gh event subscription create / list / view / delete 管理。gh pr create、gh pr view、gh run view、gh run watch、gh api 现在会主动建议用 gh event listen 替代轮询。命令处于预览，需要 Event Streams 访问权限。",
    "why": "为什么值得关注：这是把「事件驱动」真正落到本地 agent 的一步，不用公网 webhook，也不用调轮询间隔。对成本敏感的团队意义更大：轮询空转既烧 rate limit 又烧 token。注意默认只等一个事件，写循环时要显式用 --follow 或 --count，并设 --timeout 防止挂死；预览期命令可能变化，脚本里最好留一层封装。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-18-wait-for-pull-request-events-with-github-cli/",
    "articleIdea": "已扩写：事件驱动的 agent 循环"
  },
  {
    "date": "2026-11-18",
    "tag": "云端部署",
    "title": "Vercel 秒级静态部署支持更多资源：CSS、图片、字体、PDF 都能一起秒发",
    "summary": "Vercel 的 instant deployments 让符合条件的静态站点跳过构建、约一秒完成部署，现在除 HTML 与 Markdown 外还支持更多资源：CSS、JSON、XML、纯文本与 web manifest；SVG、PNG、JPEG、GIF、WebP、AVIF、ICO；WOFF、WOFF2、TTF、OTF、EOT；以及 PDF、MP4、WebM、MP3、WAV、OGG。上限为 100 个文件、合计不超过 25MB，可通过 CLI 或 REST API 部署，平台自动判定是否符合条件、无需配置。超限、包含 JavaScript 或其他不支持的文件、由 Git 触发的部署仍走原来的构建流程；带框架预设、自定义构建设置、根目录 package.json、vercel.json 或 public 目录的项目同样走构建。",
    "why": "为什么值得关注：agent 生成的报告、活动落地页、课件附件这类「纯静态 + 样式图片」产物，过去要么手动配构建，要么等一次完整构建。现在可以秒级发布。边界很清楚：一旦有 JS 就不适用，本站这类带交互脚本的页面仍会正常构建；100 文件与 25MB 也是硬限制，图集类站点要提前压缩。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/single-second-static-deployments-now-support-more-assets",
    "articleIdea": "已扩写：Vercel 11 月变更清单"
  },
  {
    "date": "2026-11-17",
    "tag": "研发协作",
    "title": "GitHub Event Streams 预览：订阅 PR 后保持长连接，笔记本上的 agent 也能收事件",
    "summary": "GitHub 推出 Event Streams 预览，把平台变成开发者、agent 与自动化之间的实时协调层。使用方式是订阅某个 Pull Request，然后与 GitHub 保持连接接收事件，触发时机包括：评审提交、新提交推送、出现合并冲突、PR 被合并或关闭、检查套件发生变化、单个检查套件状态变化（每个套件一个事件）。不需要公网 webhook 端点，因此 agent 跑在本地笔记本上也能收到事件。官方给出的收益是：没活时 agent 休眠、有活立刻唤醒，反馈到动作的回路更快，浪费的 token 与 rate limit 更少，也不用自建轮询循环。需在 waitlist 通过后使用，所有套餐都可申请。",
    "why": "为什么值得关注：轮询的两难终于有解——poll 太密烧配额，poll 太疏评审干等。事件流把这两头都去掉，而且不要求暴露公网端点，这对内网与个人开发机是关键。注意它目前是预览且需排队，事件粒度按检查套件拆分，写消费端时要按套件聚合，否则会被大量事件刷屏。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-17-github-event-streams-is-now-in-preview/",
    "articleIdea": "已扩写：事件驱动的 agent 循环"
  },
  {
    "date": "2026-11-17",
    "tag": "安全",
    "title": "Copilot 安全评审接入 secret scanning：合并前按需扫密钥，四个入口各自开关",
    "summary": "Copilot 的 security review 专家现在可以在 LLM 评审之外，同时运行 GitHub 的 secret scanning 检测器，覆盖 500 多种密钥类型（来自 150 多家合作伙伴的模式库），并用 GitHub 微调模型识别没有固定格式的凭据，例如连接串里的口令。它只检查本次变更，不搜索仓库历史。默认关闭，需要按工具分别开启：Copilot CLI 在交互会话里运行 /settings aiSecretDetection on；Copilot 应用在 Settings 的 Experimental 里打开 AI secret detection；Copilot SDK 创建会话时把 SECURITY_REVIEW_FINE_TUNED_MODEL 特性标志设为 true；Copilot code review 在仓库 Settings 的 Copilot、Code review、Security 下打开 Secret scanning。开启后通过 security-review 专家或 /security-review 触发。能用安全评审或代码评审的套餐即可使用，不需额外套餐，扫描按 Secret Protection AI Credit 计费。",
    "why": "为什么值得关注：密钥治理终于能前移到「写完还没合并」这一刻，而不是等推送后由平台告警。尤其适合 agent 大量改代码的场景。三个边界要记住：默认关闭，四个入口互不共享开关；只看变更、不查历史，历史泄露仍要靠仓库级扫描；扫描消耗 AI credits，把它挂到每次自动评审上要提前估用量。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-17-secret-scanning-on-demand-for-developers-and-agents/",
    "articleIdea": "已扩写：密钥检测前移"
  },
  {
    "date": "2026-11-17",
    "tag": "AI 编程",
    "title": "MAI Code 2 与 MAI Code 2 Flash 进入 Copilot：Flash 覆盖免费与学生套餐",
    "summary": "微软新一代 MAI 编码模型进入 GitHub Copilot。MAI Code 2 定位通用编码主力，面向深度调试、多文件实现、重构与仓库级推理，强调减少无谓来回；MAI Code 2 Flash 是轻量、低成本版本，适合代码解释、定点修改、常规修复与快速迭代。两者都为 agentic 工作流设计，按量计费。可用范围：MAI Code 2 面向 Copilot Pro、Pro+、Max、Business、Enterprise；MAI Code 2 Flash 额外覆盖 Free 与 Student。两者对符合条件的年度订阅用户开放，可在 VS Code、Visual Studio、Copilot CLI、cloud agent、Copilot 应用、github.com、GitHub Mobile、JetBrains、Xcode、Eclipse 的模型选择器里选。企业与商业版管理员通过模型策略管理，默认启用策略下新模型自动开启，除非关掉全局默认或显式禁用。",
    "why": "为什么值得关注：免费与学生用户终于有一个明确面向编码的新模型可选，日常解释与小修改不必挤占重模型额度。选型上建议按任务分：仓库级重构交给 Code 2，解释与定点修改交给 Flash。要注意年度订阅这一条件，以及企业默认启用策略会让新模型自动出现在用户的选择器里。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-17-mai-code-2-and-mai-code-2-flash-in-github-copilot/",
    "articleIdea": "候选：轻重模型分工与额度"
  },
  {
    "date": "2026-11-17",
    "tag": "AI 编程",
    "title": "Copilot Evals 公测：给技能、自定义 agent 与 MCP 工具做可重复回归测试",
    "summary": "GitHub Copilot Evals 进入公开预览，用来回答「改了提示词、模型、技能或工具之后，效果到底变好还是变差」。eval 是对 AI 行为的可重复测试：给 agent 一个真实任务，描述什么算好结果，然后同时检查结果与达成过程。可以用自然语言或 /eval 命令为项目里的技能、自定义 agent、MCP 工具创建 eval，运行前需逐次批准，运行后查看哪些检查通过或失败、失败原因，并对比改动前后的运行结果。评估引擎使用可扩展的本地工具 Vally。安装方式：VS Code 装 Copilot Evals 扩展；Copilot CLI 装对应插件；Copilot 应用在 Customize 里添加 github/evals 市场后安装。面向 Copilot Individual、Business、Enterprise 套餐。",
    "why": "为什么值得关注：自定义技能与 MCP 工具越来越多，但大多数人改完只试一次就下结论，AI 输出的随机性会让这种判断失真。Evals 把「一次好答案」变成「可重复的行为检查」，正好补上回归这一环。注意每次运行要人工批准，适合当变更门禁而不是无人值守跑批；引擎在本地，任务与数据边界要自己确认。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-17-github-copilot-evals-is-now-in-public-preview/",
    "articleIdea": "候选：给 agent 定制做回归"
  },
  {
    "date": "2026-11-17",
    "tag": "AI 编程",
    "title": "JetBrains 版 Copilot 大更新：云沙箱、远程访问、浏览器操作与本地语音，2025.2 停止支持",
    "summary": "GitHub Copilot for JetBrains 在 Ignite 期间发布多项能力：云沙箱（公开预览）把会话放到 GitHub 托管的隔离环境里改代码、跑命令与测试，释放本地资源并支持并行会话；远程访问（公开预览）让 JetBrains 里的会话可在 VS Code、Copilot 应用等其他客户端继续；浏览器操作（公开预览）配合 Chrome 扩展打开网页、读取内容并与链接、按钮、表单交互，需在 GitHub Copilot、Chat 里启用 Browser Use；本地语音听写（公开预览）在启用 Editor Preview 的原生插件包上可用，转写先作为可编辑草稿、确认后才发送；并支持 split mode 远程开发，本地跑 UI、远端跑 Copilot 操作，两端都要装插件。企业托管设置现在默认禁用 Claude 与 Codex，除非管理员策略允许例外。代码评审改用 Copilot agent 评审引擎，Maven 依赖漏洞自动检查恢复。JetBrains IDE 2025.2 支持已结束，需升级到 2025.3 或更高，官方推荐 2026.2 以上。",
    "why": "为什么值得关注：JetBrains 用户过去在 agent 能力上落后于 VS Code，这次基本补齐，云沙箱与远程访问让「一台机器起会话、另一台接着看」成为可能。两个坑：企业策略默认禁用 Claude 与 Codex，升级后模型突然消失多半是策略而非故障；2025.2 已停止支持，不升 IDE 就收不到后续更新。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-17-github-copilot-in-jetbrains-ignite-releases/",
    "articleIdea": "候选：JetBrains 侧 agent 能力对齐"
  },
  {
    "date": "2026-11-17",
    "tag": "DevOps",
    "title": "Vercel 原生 lint 与 typecheck 部署检查 11 月 30 日移除：要提前迁到 CI",
    "summary": "Vercel 宣布弃用原生 lint 与 typecheck Deployment Checks。这类检查此前在 Vercel 上与部署构建并行运行仓库的 lint 与类型检查任务，现在不能再新增，已有检查会继续运行到 2026 年 11 月 30 日被移除。其他 Deployment Checks，以及已经在 GitHub Actions 或 Build Command 里运行的命令不受影响。受影响项在项目 Build and Deployment 设置里显示为 provider 是 Vercel 的 Lint 或 Typecheck 条目，需要在移除前把命令迁走；对会阻塞生产发布的检查，还要确认新流程如何处理失败。也可以把命令放进 Build Command，但会增加构建时间，且出错会导致部署构建失败。官方建议迁到 Vercel CI 或自有 CI。",
    "why": "为什么值得关注：只剩九天窗口，而且失败方式很隐蔽——检查被移除后不会报错，只是悄悄不再拦，质量门禁静默消失。正确做法是先盘点哪些项目依赖它挡生产发布，再决定迁到 Vercel CI、GitHub Actions 还是 Build Command，并显式验证失败时确实会阻断。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/native-lint-and-typecheck-deployment-checks-are-being-deprecated",
    "articleIdea": "已扩写：Vercel 11 月变更清单"
  },
  {
    "date": "2026-11-17",
    "tag": "云端部署",
    "title": "Vercel 新建团队不再赠送 Standard 构建位：改为按构建分钟计费",
    "summary": "从 11 月 17 日起，新建的 Pro 与 Enterprise 团队不再包含 Standard 构建位，Standard 构建与其他构建机一样纳入按量计费。Pro 的 Standard 构建价格为每构建分钟 0.014 美元，月度用量额度可用于抵扣构建用量；Enterprise 按合同价。对受影响团队，从 Elastic 切回 Standard 后同样计费。构建机可在团队设置或项目设置里选择。",
    "why": "为什么值得关注：这条变更只影响新团队，容易被忽略，但会改变成本模型的默认假设——过去「Standard 免费兜底」的策略不再成立。构建时间长的 monorepo 尤其敏感：一次 20 分钟构建就是 0.28 美元，每天几十次很快累积。建议新团队上线前先估算构建分钟，再决定构建机档位与缓存策略。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/standard-build-billing-new-teams",
    "articleIdea": "候选：构建成本与缓存策略"
  },
  {
    "date": "2026-11-16",
    "tag": "云端部署",
    "title": "Vercel 预算管理细化到项目、产品与组织：项目超预算可只暂停自己",
    "summary": "Vercel Spend Management 在团队预算之外，新增项目、产品与组织三级预算。项目预算跟踪单个项目花费，并可在达到预算时暂停该项目的生产部署，不影响其他项目；产品预算跟踪某一项产品（如 Fast Data Transfer）在整个团队的花费；组织预算覆盖组织内所有团队，面向 Enterprise Flexible Commitment 套餐。只有团队与项目预算支持自动暂停生产部署。预算达到 50%、75%、100% 时发送通知。可用 CLI 管理：vercel billing budgets list 列出，set 配合 --project、--product、--organization 与 --amount 设置，--pause 开启到点暂停。Spend Management 对 Pro 团队与 Flexible Commitment 的 Enterprise 团队不额外收费。",
    "why": "为什么值得关注：AI 应用的费用常常集中在个别项目或某一项产品上，只有团队级预算时，要么全体一起被暂停，要么完全失控。项目级预算加自动暂停，把爆炸半径限制在一个项目内。注意产品与组织预算只告警不暂停，别误以为设了就会自动止损；组织级还要求特定套餐。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/set-budgets-for-projects-and-products-in-spend-management",
    "articleIdea": "候选：AI 应用的费用爆炸半径"
  },
  {
    "date": "2026-11-13",
    "tag": "AI 编程",
    "title": "Gemini 4 Hydrogen 进入 Copilot：轻量 Flash 模型主打快速 agent 与工具调用",
    "summary": "Google 最新的 Flash 模型 Gemini 4 Hydrogen 在 GitHub Copilot 正式可用，定位快速、高效的 agentic 编码、工具调用与多步工作流，指令遵循能力比 Gemini 3.8 Flash 更好。可用范围比同周的 Carbon 更宽：Copilot Pro、Pro+、Max、Business、Enterprise 都能选，入口覆盖 VS Code、Visual Studio、Copilot CLI、coding agent、Copilot 应用、github.com、移动端、JetBrains、Xcode、Eclipse，还支持 Copilot SDK；按厂商标价、按量计费，灰度逐步放开。企业侧仍由模型策略控制，默认启用策略下新模型会自动打开，除非管理员关掉全局默认或显式禁用。",
    "why": "为什么值得关注：Pro 用户终于有一个便宜、快、适合多步工具调用的新选择，日常跑 agent 不必每次都上重模型。限制也要看清：Flash 定位是效率优先，复杂重构和长链路推理仍应交给 Carbon 或 Fable 5.2；按量计费叠加多模型后，账单会随调用面扩散，建议给 Pro 用户设默认模型而不是让他们自由切。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-13-gemini-4-hydrogen-in-github-copilot/",
    "articleIdea": "候选：轻量模型与重模型的日常分工"
  },
  {
    "date": "2026-11-13",
    "tag": "AI 编程",
    "title": "Copilot 12 月 14 日下架 6 个模型：Fable 5、Haiku 4.5、Gemini 3.8 Flash 等在列",
    "summary": "GitHub 宣布 2026 年 12 月 14 日在所有 Copilot 体验中下架 6 个模型，包括 Copilot Chat、inline edits、ask 与 agent 模式、代码补全。清单与替代：Claude Fable 5 → Fable 5.2；Claude Haiku 4.5 → Haiku 5.5（个人年度订阅用户不受影响，可继续使用）；Gemini 3.8 Flash → Gemini 4 Hydrogen；Gemini 4 Argon → Gemini 4 Carbon；Grok 4.6 → Grok 4.7；Kimi K3 的替代模型待公布。官方要求在此日期前把工作流与集成切到受支持模型；默认启用策略下替代模型会自动开启，除非管理员关掉了全局默认或显式禁用。下架后不需要手动移除模型。",
    "why": "为什么值得关注：模型下架不是「界面上少一个选项」，写死模型名的脚本、SDK 调用、企业策略和评测基线都会一起失效。最该先查的是三类地方：代码里硬编码的模型 ID、CI 里固定模型的评测任务、按模型名做计费或路由的网关配置。Kimi K3 暂无替代，依赖它的团队要提前准备回退方案。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-13-upcoming-deprecation-of-selected-github-copilot-models-in-december/",
    "articleIdea": "已扩写：Copilot 模型下架迁移清单"
  },
  {
    "date": "2026-11-13",
    "tag": "AI 编程",
    "title": "Copilot 应用支持 GitHub Enterprise Server：GHES 仓库、Issue、PR 都能接入",
    "summary": "GitHub Copilot 应用结束 GHES 支持的 opt-in 预览，转为正式可用：可以把 GitHub Enterprise Server 上的远程仓库、Issue 与 Pull Request 接进应用。使用前需先用 GitHub.com 或 GHE.com 账号登录，再进入 Settings → Accounts → Add account，选择 GitHub Enterprise Server 添加账号。该能力要求 Copilot 应用 1.2.0 及以上版本；GHES 不支持云会话（cloud sessions）。",
    "why": "为什么值得关注：大量企业代码仍在自建 GHES 上，过去只能用 Copilot 的云端能力，数据出不了内网。现在客户端能把 GHES 工作区接进来，内部仓库也能用同一套 agent 体验。坑在「云会话不可用」：涉及云端跑任务的功能在 GHES 场景下不可用，排障时别把它当成故障；另外应用版本低于 1.2.0 时入口不会出现。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-13-github-enterprise-server-support-in-the-github-copilot-app/",
    "articleIdea": "候选：GHES 团队的 Copilot 客户端接入"
  },
  {
    "date": "2026-11-13",
    "tag": "安全",
    "title": "AI Scan 可以用 REST API 批量开关：组织和仓库两级，支持基础设施即代码",
    "summary": "GitHub code scanning 的 AI Scan for repositories 开放 REST API 管理，组织和仓库两级都能开关。现有 AI Scan 启用端点新增 repository_scan 设置，取值为 enabled 或 disabled，对应 GET/PATCH /orgs/{org}/code-scanning/ai-scan 与 /repos/{owner}/{repo}/code-scanning/ai-scan。继承规则与 pr_scan 一致：组织关闭时仓库不能自行开启；组织开启时仓库继承并可单独退出；企业策略不允许时请求返回 422。pr_scan 与 repository_scan 可在同一请求里更新，任一被阻止则整体 422、两者都不变。开启不等于开始扫描，有写权限的用户仍需按需触发，每次扫描消耗 Code Security AI credits。",
    "why": "为什么值得关注：安全能力终于能写进 IaC 和批量脚本，几百个仓库不用手点。注意三个边界：只覆盖组织拥有的公开仓库，以及有 Code Security 或 GHAS 的私有/内部仓库；企业必须先允许 AI Scan，GHES 不支持；组织关闭会压过仓库设置，排障先看继承链而不是仓库本身。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-13-manage-ai-scan-for-repositories-using-the-rest-api/",
    "articleIdea": "已扩写：AI Scan 批量治理与权限继承"
  },
  {
    "date": "2026-11-12",
    "tag": "安全",
    "title": "Secret scanning 新增 Cloudflare Access 服务令牌检测：公开仓库命中会自动通报 Cloudflare",
    "summary": "GitHub secret scanning 新增对 Cloudflare Access service token 的检测，支持的密钥类型为 cloudflare_access_service_token。作为合作伙伴密钥，在公开仓库中发现时会通过 secret scanning 合作计划自动通报给签发方 Cloudflare；作为用户密钥时，在公开或私有仓库命中都会生成 secret scanning 告警。该检测自动生效，不需要额外配置。",
    "why": "为什么值得关注：Cloudflare Access 服务令牌常用于绕过 Access 策略访问内部应用，一旦泄露等于给内网开了一道门，而且这类令牌往往被写进 CI 变量或前端配置里。自动通报只能缩短暴露窗口，不能替你吊销；团队仍要在告警后完成轮换、排查访问日志，并确认令牌没有被写进构建产物。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-12-secret-scanning-adds-a-detector-for-cloudflare/",
    "articleIdea": "候选：边缘访问令牌的泄露治理"
  },
  {
    "date": "2026-11-12",
    "tag": "安全",
    "title": "Public monitoring 告警支持直达链接：每条告警都能收藏和转发",
    "summary": "企业 Public monitoring 视图里的每条告警现在都有独立链接：点击告警编号即可打开详情页，URL 可以收藏，也可以发给有权限的同事。Public monitoring 面向拥有 GitHub Secret Protection 或 GitHub Advanced Security 的 GitHub Enterprise Cloud 客户，不额外收费。",
    "why": "为什么值得关注：告警治理最耗时的环节是「把链接贴到工单里」。直达链接让告警能进 Jira、值班群和复盘文档，讨论时指向同一条记录，不用再描述「那个 11 月 3 号的泄露」。注意链接仍受权限控制，转发给没有 Secret Protection 权限的人打不开，别把「打不开」误判成告警被删。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-12-public-monitoring-alerts-now-have-direct-links/",
    "articleIdea": "候选：告警工单化与值班流程"
  },
  {
    "date": "2026-11-12",
    "tag": "DevOps",
    "title": "Actions 托管运行器 12 月 8 日停止 ARM32：Windows 与 Linux 都不再执行 AArch32 任务",
    "summary": "GitHub Actions 托管运行器将在 2026 年 12 月 8 日前结束对 Windows 与 Linux 上 ARM32 作业执行的支持，同时移除托管运行器上的原生 AArch32 用户态执行能力。官方说明这与 node20 结束支持有关：Node 24 不再支持 ARM32。",
    "why": "为什么值得关注：还在用 32 位 ARM 交叉编译、老式嵌入式构建或 32 位 .NET 工具的流水线，会在这天之后直接跑不起来，而且报错通常出现在 runner 选择阶段，不容易第一时间联想到架构退役。排查方法：搜 workflow 里的 `runs-on` 架构标签、容器镜像的 platform 字段，以及依赖 32 位二进制的构建步骤；能换 64 位就换，换不了就自托管 runner。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-12-actions-for-arm32-linux-windows-retirement/",
    "articleIdea": "候选：ARM32 退役的流水线排查"
  },
  {
    "date": "2026-11-11",
    "tag": "AI 应用",
    "title": "Vercel AI Gateway 接入 Gemini Decision 1：不生成文本，直接返回布尔、选项与评分",
    "summary": "Google 的 Gemini Decision 1 上架 Vercel AI Gateway。它是多模态决策模型，可处理文本、图片、音频、视频与 PDF，输出布尔概率、选项和评分，适合做请求路由、策略判断、agent 工具过滤与结果排序，不需要生成输出 token。调用名为 google/gemini-decision-1，可通过 AI SDK、TypeSafe 兼容 API 或 Decisions API 使用；PDF、音频、视频输入需 AI SDK 7，另外两种接口只支持文本与图片。决策调用会出现在日志里，并与普通模型请求一起计入预算。",
    "why": "为什么值得关注：过去做「要不要转人工」「该调哪个工具」这类判断，要么写规则，要么让大模型生成一段 JSON 再解析，既慢又容易跑偏。决策模型把这一步变成结构化输出，延迟和成本都更可控。边界是输入模态因接口而异，别拿 TypeSafe 接口去喂 PDF；判断结果也要设阈值和兜底，不能把概率当确定性结论。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/gemini-decision-1-now-available-on-ai-gateway",
    "articleIdea": "候选：决策模型替代规则路由"
  },
  {
    "date": "2026-11-09",
    "tag": "云端部署",
    "title": "Vercel 构建磁盘从 32GB 提到 64GB：Basic 与 Standard 机器也够用了",
    "summary": "Vercel 把构建磁盘空间从 32GB 提升到 64GB，Basic 与 Standard 机器现在与 Enhanced、Turbo 持平。新增空间用于依赖包和构建过程中生成的文件，降低磁盘写满导致的构建失败。该变更对所有套餐与构建机类型自动生效，不额外收费，也不需要改配置。",
    "why": "为什么值得关注：monorepo、带原生依赖或大型静态生成的项目，经常在「依赖装完磁盘就满了」这一步失败，报错还常被误判成内存问题。容量翻倍后这类失败会明显减少。但别把它当成无限空间：构建产物仍应清理，缓存策略仍要管，尤其是把大文件塞进仓库的项目。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/build-disk-space-on-vercel-increased-to-64-gb",
    "articleIdea": "已扩写：构建容量与缓存治理"
  },
  {
    "date": "2026-11-09",
    "tag": "云端部署",
    "title": "Vercel Sandbox 快照提速 10 倍：中位创建时间从 4.4 秒降到 0.4 秒以内",
    "summary": "Vercel Sandbox 的快照创建速度提升至多 10 倍，中位时间从 4.4 秒降到 0.4 秒以内；恢复速度也从 p50 的 500 毫秒降到 250 毫秒。底层改用 Vercel Hive Snapshot（VHS）格式复用帧，索引方式更高效，读写可以更多并行，基础镜像与用户数据也能并行恢复。默认的持久化沙箱会在会话结束时自动快照，下次从最新快照恢复；新快照自动享受新格式，已有快照保持旧格式，无需配置。",
    "why": "为什么值得关注：agent 沙箱的体感瓶颈往往不是模型，而是每次开工前等环境恢复。快照进入亚秒级后，「一任务一沙箱」才真正可用。要注意存量快照不会自动迁移，老项目想提速得重建一次快照；另外快照不是备份，别拿它替代持久化存储。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-sandbox-snapshot-creation-is-now-up-to-10x-faster",
    "articleIdea": "候选：亚秒级沙箱与 agent 任务隔离"
  },
  {
    "date": "2026-11-09",
    "tag": "云端部署",
    "title": "Vercel 分析支持自定义环境：staging、QA、金丝雀流量不再算进 Preview",
    "summary": "Speed Insights 与 Web Analytics 现在完整支持自定义环境。此前部署到自定义环境的数据会被归到 Preview，现在会归属到实际来源环境，staging、QA、金丝雀等环境的性能与流量可以和生产、预览分开看。查看入口包括仪表盘的环境下拉、CLI 的 vc metrics、查询构建器，以及聚合 API（仅 Web Analytics）。该变更只影响数据归属，不改变采集方式。",
    "why": "为什么值得关注：把 QA 的低质量流量混进 Preview，会让预览环境的性能指标长期失真，金丝雀发布的效果也无法单独评估。分开归属后，发布决策终于有干净的数据。注意历史数据不会重新归属，切换前的时间段仍是旧口径，做同比时要标注。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/speed-insights-and-web-analytics-now-support-custom-environments",
    "articleIdea": "候选：多环境可观测性口径"
  },
  {
    "date": "2026-11-11",
    "tag": "开发工具",
    "title": "Issue 类型与字段下放到个人账号：个人仓库也能建 Bug、Task、Feature 和自定义字段",
    "summary": "GitHub 把 Issue types 与 issue fields 正式开放给个人账号拥有的仓库，个人开发者和开源维护者可以用同一套规划能力整理跨仓库的 issue。类型可在个人账号设置的 Planning 下自定义，默认是 Bug、Task、Feature，最多 25 个；字段默认 Priority、Effort、Start date、Target date，最多 25 个，支持文本、数字、日期、单选与多选，还能把字段固定到某个类型或让无类型 issue 也能用。新建或查看 issue 时可直接选类型和字段，也能在 Projects 里做自定义视图和批量修改，REST、GraphQL 与 webhook 都能程序化管理。另外，现在可以在 issue 里直接创建标签和里程碑，不用跳去仓库设置页。",
    "why": "为什么值得关注：个人仓库长期只有标签和里程碑，issue 一多就只能靠标题前缀区分。类型加字段后，开源项目可以用结构化方式收 issue，个人待办也能按优先级和工期排。注意上限是 25 个类型、25 个字段，字段类型一旦建好改动成本不低，先想清楚再批量建；跨仓库统一靠的是账号级设置，团队协作前最好先约定命名。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-11-issue-types-and-fields-are-available-for-personal-accounts/",
    "articleIdea": "候选：个人仓库的 issue 结构化实践"
  },
  {
    "date": "2026-11-10",
    "tag": "AI 编程",
    "title": "Gemini 4 Carbon 进入 Copilot：主打安全代码生成，Pro+ 及以上可用",
    "summary": "Google 的新模型 Gemini 4 Carbon 在 GitHub Copilot 正式可用，定位复杂编码、agentic 与推理任务，重点强调安全代码生成和安全相关工作。Copilot Pro+、Max、Business、Enterprise 用户可以在模型选择器里选它，覆盖 VS Code、Visual Studio、Copilot CLI、Copilot coding agent、Copilot 应用、github.com、GitHub Mobile、JetBrains、Xcode 与 Eclipse，采用按量计费、按厂商标价结算，灰度逐步放开。企业管理侧通过模型策略控制：在默认启用模型的前提下，新模型会自动打开，除非管理员关掉了全局默认或显式禁用该模型。",
    "why": "为什么值得关注：模型选择已经细到「安全场景用哪个」的程度，安全团队可以把它作为默认评审或修复模型，而不必全局换模型。成本要盯住：按量计费叠加多模型策略时，账单会随使用面扩散；企业还要确认默认启用策略不会把新模型直接推给所有 seat，尤其是对数据出境和供应商合规有要求的组织。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-10-gemini-4-carbon-in-github-copilot/",
    "articleIdea": "候选：Copilot 多模型策略与安全场景选型"
  },
  {
    "date": "2026-11-10",
    "tag": "供应链安全",
    "title": "Dependabot 将暂停一年无活动的仓库：告警归档不删除，一次 push 就能恢复",
    "summary": "从 2026 年 12 月 8 日起，GitHub 会对大多数「过去一年没有任何活动」的仓库关闭 Dependabot 告警，已有告警归档而不是删除，随时可以恢复。官方把活动定义为：向任意分支或标签 push、创建仓库、开启 Dependabot 告警，三者任一即可。恢复很简单：任何一次 push 会自动重新开启，也可以在仓库设置里手动打开，归档告警会恢复且一年计时重新开始。如果仓库启用了强制安全配置且其中包含 Dependabot 告警，或企业策略不允许仓库管理员开关告警，则不会被关闭。该变更覆盖 github.com 所有套餐与带数据驻留的 Enterprise Cloud，不适用于 GitHub Enterprise Server。",
    "why": "为什么值得关注：漏洞发现量和告警量增长太快，休眠仓库正在拖慢整个告警链路，官方选择用「暂停」换性能。副作用是长期不动的仓库会失去新漏洞覆盖，尤其是那些「代码不动但依赖仍在对公网提供服务」的项目，例如静态站点、内部工具镜像。建议在 12 月 8 日前盘一遍休眠仓库，把仍在使用的依赖仓库加进强制安全配置，或安排一次 push 保活。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-10-dependabot-alerts-will-pause-on-inactive-repositories/",
    "articleIdea": "候选：休眠仓库的依赖治理清单"
  },
  {
    "date": "2026-11-10",
    "tag": "DevOps",
    "title": "企业级 GitHub App 可管 Copilot seat：入离职能接进自动化流程",
    "summary": "企业级 GitHub App 现在可以调用企业层的 Copilot seat 管理 API，控制哪些用户和企业团队被分配 Copilot 席位。为此新增了一个细粒度的 App 权限 Enterprise Copilot license management，App 只要拿到这个权限，就能做席位分配与回收，不必再申请更宽的权限。",
    "why": "为什么值得关注：席位管理过去靠管理员在页面上点，几百人的组织入离职高峰很容易漏发或漏收，白花钱还留下权限残留。接进 HR 或 IdP 的自动化后，入职自动开、离职自动收，配合用量报表能算出真实成本。注意这是企业层能力，需要企业管理员审批 App 与权限；给自动化用的 App 应单独建、单独审，不要和通用运维 App 混用。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-10-github-app-support-for-enterprise-copilot-seat-management/",
    "articleIdea": "候选：Copilot 席位自动化与成本治理"
  },
  {
    "date": "2026-11-09",
    "tag": "AI 编程",
    "title": "Claude Fable 5.2 上线 Copilot：更少步骤解决更多难题，但默认要求留存数据",
    "summary": "Anthropic 最新的 Fable 模型 Claude Fable 5.2 在 GitHub Copilot 正式可用，面向大型代码库里的复杂多步编码任务。早期测试里它比 Fable 5.1 解决更多任务，用的步骤和工具调用更少，也完成了前代漏掉的难题。Copilot Pro+、Max、Business、Enterprise 可用，模型选择器覆盖 VS Code、Visual Studio、CLI、coding agent、Copilot 应用、github.com、移动端、JetBrains、Xcode 与 Eclipse，按厂商标价计费。企业与商业版管理员必须在 Copilot 设置里启用 Fable 5.2 策略，该策略默认关闭。关键限制：该模型默认需要数据留存，Anthropic 会保留提示与输出用于运行安全分类器，但声明不用于训练模型；符合条件的部分企业可在年底前通过限时豁免获得零留存访问，之后要继续用需接入 Enterprise Frontier Safeguards。",
    "why": "为什么值得关注：能力提升意味着复杂任务可以少绕几圈，省下的是 token 和等待；但数据留存默认打开，这一点比模型强弱更值得先看。启用策略在形式上就等于确认留存要求，关掉策略则全组织不可用。ZDR 豁免是时间窗口而非永久，明年起的合规路径要提前和 Anthropic、GitHub 账号团队确认，GitHub Support 不能判定资格。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-09-claude-fable-5-2-in-github-copilot/",
    "articleIdea": "已扩写：Fable 5.2 接入与数据留存决策"
  },
  {
    "date": "2026-11-09",
    "tag": "安全",
    "title": "Secret scanning 开始扫 Actions 工作流日志：密钥打印进构建输出也会告警",
    "summary": "GitHub secret scanning 扩大了扫描范围，现在会检测 GitHub Actions 工作流日志里的密钥，此前已覆盖 issue、wiki、discussion 和 pull request。工作流运行结束后，GitHub 扫描日志中的厂商特征，命中的结果进入仓库的 secret scanning 告警列表，并附带回到该日志的链接；支持的密钥类型会做有效性校验，即使日志后来被删除，告警仍然保留。该能力目前是公开预览，开放给使用 GitHub Secret Protection 或 GitHub Advanced Security 的 GitHub Enterprise Cloud 企业（含 GHE.com 数据驻留），企业所有者需在 Policies → Advanced Security 里把 All repositories 设为 Enabled，默认关闭。",
    "why": "为什么值得关注：最常见的泄露路径之一，就是调试时把 token 打进 echo 或 curl，日志留存几十天且对协作者可见。这一步把「构建日志」纳入了密钥防线。预览期限制要清楚：只扫开启之后的运行，不回溯历史日志；通用规则、自定义规则、AI 检测的密钥和被 Actions 自动打码的内容都不会命中；预览期不发送通知，需要主动看告警列表。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-09-secret-scanning-detects-secrets-in-github-actions-workflow-logs/",
    "articleIdea": "已扩写：构建日志密钥治理与供应链三件套"
  },
  {
    "date": "2026-11-02",
    "tag": "云端部署",
    "title": "Vercel 支持 vercel.toml：能写注释、结构更平，和 vercel.json、vercel.ts 三选一",
    "summary": "Vercel 新增 vercel.toml 项目配置，支持的属性与 vercel.json 完全一致，但采用 TOML 格式：可以写注释，层级更平，长配置更容易读。示例里用 [services.frontend]、[services.backend] 定义多服务，再用 [[rewrites]] 把 /api 流量指到后端、其余指到前端，第一行用 $schema 指向官方 schema 以获得补全与校验。官方强调一个项目只能用一个配置文件：vercel.toml、vercel.json、vercel.ts 三选一。",
    "why": "为什么值得关注：monorepo 与多服务项目越来越多，JSON 不能写注释、深层嵌套难 review，TOML 在配置管理上更顺手。迁移时最容易踩的坑是同时留着两个配置文件，Vercel 只认其中一个，另一个会被忽略，排障时非常容易误判。团队里如果有人用 vercel.ts 做动态配置，就别再引入 toml，先统一到一种。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/projects-can-now-be-configured-with-vercel-toml",
    "articleIdea": "已扩写：vercel.toml 迁移与多服务配置"
  },
  {
    "date": "2026-11-02",
    "tag": "供应链安全",
    "title": "Vercel 在安装前和安装中拦截恶意 npm 包：命中即构建失败并清缓存",
    "summary": "Vercel 现在会在依赖安装之前和安装过程中检查被封锁的 npm 包，阻止恶意安装脚本运行。检查依据是一份按具体包版本维护的封锁清单，条目因恶意代码或安全漏洞被列入，新规则通常几分钟内对新构建生效。安装前会检查受支持的 lockfile，包括从构建缓存恢复依赖的场景；安装中会拦截受影响的公共 npm 下载；原有的已安装依赖与产物检查继续在部署前运行。这些保护对所有套餐的新构建自动生效、无需配置。命中时部署直接失败，错误里给出包名和版本，并尝试让受影响的构建缓存失效；升级到安全版本、更新 lockfile 后重新部署即可。",
    "why": "为什么值得关注：供应链攻击最怕的是「装完才知道」，把检查提前到解析 lockfile 和下载阶段，能在脚本执行前掐断。但这不是万能防线：只覆盖清单内的版本，私有 registry 与自建镜像不在范围内，缓存失效也是尽力而为。真正有效的做法仍是锁版本、审 lockfile 变更、限制安装脚本权限，并把这条拦截当成最后一道闸。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/blocking-malicious-npm-packages-before-and-during-installation",
    "articleIdea": "已扩写：构建期依赖拦截与 lockfile 治理"
  },
  {
    "date": "2026-11-06",
    "tag": "AI 编程",
    "title": "Copilot 代码评审全面 API 化：企业、组织、仓库三层都能用 REST 与 GraphQL 管",
    "summary": "GitHub 把 Copilot 代码评审的设置搬进了 REST 与 GraphQL API，粒度分三层：企业管理员可全局开关，或把选择权下放给组织；组织管理员可管启用状态、默认评审强度与 runner 配置；仓库管理员可管评审强度、是否使用自定义指令与 MCP 工具。API 同时增加归属字段，能识别哪些评审和评论来自 Copilot、这次用了哪一档强度、评论引用了哪些 skills、MCP server 与自定义指令。网页端评审概览也改版了：评审强度与问卷收进紧凑页脚，跳过和被排除的文件合并成一个区块，空区块直接省略。",
    "why": "为什么值得关注：AI 评审从「个人点一下按钮」变成可批量配置、可审计的组织能力，平台团队终于能把策略写进自动化流程。注意企业和组织级设置端点不支持 GitHub Apps 与 fine-grained PAT，只有仓库级端点支持，且需要 Administration 读写权限；classic PAT 仍然要求仓库管理员身份。企业管理的设置不能被组织覆盖。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-06-copilot-code-review-api-management-and-review-overview-updates/",
    "articleIdea": "已扩写：Copilot 代码评审三层策略 API 落地"
  },
  {
    "date": "2026-11-06",
    "tag": "AI Agent",
    "title": "@GitHub 在 Slack 与 Teams 正式可用：群聊里查 bug、建 issue、直接开 PR",
    "summary": "Slack 和 Teams 里的 @GitHub 结束预览转为正式可用：在对话中排查 bug、创建 issue、实现改动并打开 PR，不用切出聊天窗口。Teams 侧新增 Canvas，可以在对话旁查看实现计划、代码改动和预览，边讨论边改；Slack 侧简化了上手流程，能从消息里自动识别仓库并直接启动会话，未登录、没有默认仓库、需要切换仓库或申请应用权限时引导更清楚。修好了后续追问可能收不到回复的问题，@GitHub 创建的 issue 与 PR 描述里会标注来自哪位用户的会话。",
    "why": "为什么值得关注：编码代理正从 IDE 走进 IM，讨论与交付之间的那一跳被抹平了。但便利伴随权限风险：@GitHub 需要仓库访问权限，团队要先约定哪些频道允许触发写操作；聊天里的客户信息、内部地址一旦被带进 issue 描述就会留痕，敏感频道建议只读或禁用。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-06-github-copilot-in-slack-and-teams-is-generally-available/",
    "articleIdea": "已扩写：@GitHub 群聊到 PR 的协作流程"
  },
  {
    "date": "2026-11-05",
    "tag": "AI 编程",
    "title": "Copilot 用量指标 API 新增代码评审「处置率」：评论有没有被照做，终于能算出来",
    "summary": "企业和组织的仓库级 Copilot 用量报表里，每条 repos-1-day 记录新增 copilot_code_review 对象：total_comments_evaluated 是接受评估的评审评论数，total_comments_addressed 是开发者确实处理过的数量，两者相除就是处置率。还提供按严重度、评审强度、评论类型（bug、security、自定义规范）和自定义来源（自定义指令、skills、MCP server）的拆分，以及 total_merged_no_human_change_request_after_review，统计 Copilot 评审后没有人再要求修改就合并的 PR 数。",
    "why": "为什么值得关注：过去只能看到「跑了多少次评审」和「点了多少次应用建议」，而开发者大多数反馈是靠改代码或回复完成的，数字严重失真。现在能判断哪类评论真正有用。口径要注意：评论在 PR 合并时才评估，算在合并当天；bot 打开的 PR 通常不评估，但「无人要求修改就合并」仍统计；它与 total_copilot_applied_suggestions 不是一回事。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-05-usage-metrics-api-adds-code-review-details-and-addressed-rate/",
    "articleIdea": "候选：用处置率评估 AI 评审的实际价值"
  },
  {
    "date": "2026-11-05",
    "tag": "开发工具",
    "title": "GitHub 新版 Pull Request 概览页开放预览：合并就绪状态提到页面顶部",
    "summary": "长 PR 里想确认卡在哪，往往要翻过几十条评论和时间线才能看到 merge box。新版 Overview 页把合并状态和下一步可执行动作压成顶部摘要，用不到原来一半的空间展示同样的信息；检查项、评论、批准作为支撑信号就近呈现，可以直接处理阻塞（比如更新分支），再看是否满足合并条件。对话支持只看未解决或自己参与的评论、按最新优先排序，右上角有活动摘要，也能从头部把草稿标记为可评审或关闭 PR。",
    "why": "为什么值得关注：评审效率的瓶颈常常不是看不懂代码，而是找状态、找回上下文。这一版是自愿加入的公开预览，头部按钮可随时切回经典视图，属于重做 PR 体验的第一步而不是最终形态；团队里有人用新版有人用旧版时，对「页面长什么样」的描述会不一致。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-05-new-pull-request-overview-page-in-public-preview/",
    "articleIdea": "候选：新版 PR 概览页的评审动线改造"
  },
  {
    "date": "2026-11-04",
    "tag": "AI 编程",
    "title": "Copilot 进 Xcode 内置编码助手：Xcode 27.3 beta 起公开预览",
    "summary": "GitHub Copilot 现在可以直接用在 Xcode 自带的 coding assistant 里，不需要额外插件。集成处于公开预览，从 Xcode 27.3 beta 开始提供，要求运行 macOS Tahoe 26.6 或更新版本的 Mac；在 Xcode 的 Settings > Intelligence 里完成配置，所有 Copilot 套餐都支持。原有的 GitHub Copilot for Xcode 扩展仍然保留，作为另一种可选工作流。",
    "why": "为什么值得关注：苹果生态开发者不必再为「用 Copilot 还是用 Xcode 智能功能」二选一，原生工作流里就能拿到补全与对话能力。注意它绑定 beta 版 Xcode，功能与稳定性都还在打磨，主力项目建议先用小工程验证，别把关键构建链路压在预览版工具上。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-04-github-copilot-is-now-available-in-xcodes-coding-assistant/",
    "articleIdea": "候选：Xcode 原生 Copilot 的接入与取舍"
  },
  {
    "date": "2026-11-06",
    "tag": "云端部署",
    "title": "Vercel Tracing 正式可用：仪表盘与 CLI 共用一套 KQL 查 trace",
    "summary": "Vercel Tracing 转为正式可用，所有套餐都能用：在仪表盘或 CLI 搜索、查看 trace，新建的 Next.js 项目默认开启追踪，价格与 beta 阶段一致。新的 Traces 页面把 trace 和 span 集中展示，可按项目或整个团队切换 Spans 与 Traces 列表、逐项过滤，并用 Kibana Query Language 搜索，Live 模式能流式看新产生的 trace。命令行提供 vercel traces search、inspect、config，仪表盘里写好的查询可以原样搬到 CLI。留存也延长了：Hobby 3 天、Pro 与 Enterprise 14 天。",
    "why": "为什么值得关注：日志告诉你「错了」，trace 告诉你「慢在哪一层」——边缘路由、缓存、函数调用各占多少毫秒一目了然，Serverless 场景尤其需要。注意 Next.js 16.5 起新建且至少含一个 Node.js 函数的项目才会自动开启，并注入一条 100% 采样规则；采样开满会推高数据量与成本，退出方式是到 Settings 的 Tracing 里删掉所有采样规则。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-tracing-is-now-generally-available",
    "articleIdea": "已扩写：Vercel Tracing 与 KQL 排障实战"
  },
  {
    "date": "2026-11-06",
    "tag": "AI 工具",
    "title": "Vercel AI Gateway 接入 DeepSeek Search 与 Fetch：一个 key 给任意模型加联网能力",
    "summary": "DeepSeek Search 与 DeepSeek Fetch 现在可以通过 AI Gateway 调用。Search 返回相关页面的标题、URL 和摘要，Fetch 把页面内容取回成 Markdown 交给模型阅读。任何支持 tool calling 的模型都能用这两个工具，只需要一个 AI Gateway API key，不需要单独注册 DeepSeek 账号；换模型提供方时，工具配置不用跟着改。AI SDK 6.0.321 及以上的 v6、7.0.160 及以上的 v7 可直接用 gateway.tools 接入。",
    "why": "为什么值得关注：给模型加联网检索过去要自己拼搜索 API、抓取和清洗，现在变成两个标准工具，还能跨模型复用。计费要算清：Search 与 Fetch 各按每 1000 次计费请求 0.75 美元收费，失败、超时和空结果不计费，模型 token 另算；用 exa_search、parallel_search 做回退时，顺序由模型自己决定，属于尽力而为，不能当成 SLA。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/ai-gateway-adds-deepseek-search-and-fetch-tools",
    "articleIdea": "候选：给任意模型加联网检索的标准工具层"
  },
  {
    "date": "2026-11-06",
    "tag": "网络安全",
    "title": "OpenAI 发布安全研究模型 GPT-6 Cyber：漏洞利用基准较前代提升 51%，仅向审核客户开放",
    "summary": "OpenAI 推出网络安全研究专用模型 GPT-6 Cyber，在漏洞利用基准上得分较前代提升 51%，已为 Linux 内核 948 个漏洞开发出可用的利用程序；模型不开放公开注册，仅向经过资质审核的客户提供，用于防御性安全研究。OpenAI 同时预告下一代模型家族 Astra、Sol 以及新的网络安全模型。",
    "why": "为什么值得关注：AI 正在把漏洞挖掘从手工活变成规模化能力，安全专业学生要理解这类模型的能力边界——它能快速把老缺陷转化为可工作利用，但输出同样可能出错，且利用能力本身受严格管控。注意 GPT-6 Cyber 不是公开 API，普通账号无法直接调用；相关利用只允许在授权环境进行。",
    "sourceLabel": "界面新闻",
    "sourceUrl": "https://www.jiemian.com/article/15300991.html",
    "articleIdea": "候选：AI 辅助漏洞挖掘的能力边界与合规使用"
  },
  {
    "date": "2026-11-04",
    "tag": "AI 建站",
    "title": "Cloudflare 上线个人 Agent 可视化与分级管控：看清是哪个 AI 在访问、按 Agent 单独设策略",
    "summary": "Cloudflare 推出面向个人智能体（personal agents）的分析与访问控制：安全分析的 Bot Analysis 新增 Personal Assistants 分类，可看到具体是哪些 agent（如 Gemini Spark、Claude Duet、dot、Muse）在访问、各自请求量、路径、状态码和来源网络；原有 Agents 策略升级并更名为 AI Crawler and Agent access policies，可对每个受支持的个人 agent 单独设置 Allow、Block on pages with ads、Block 三档策略。",
    "why": "为什么值得关注：个人 agent 替用户比价、找客服、下单，对站长都表现为自动化流量，一刀切拦截可能丢掉客户。现在能看清每个 agent 在做什么再按自己的条款放行。注意策略依赖 Cloudflare 的 bot 目录识别，未识别的 agent 不会出现在分级列表里；账号滥用防护（Account Abuse Protection）仍处于早期访问。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/personal-agents-visibility-control/",
    "articleIdea": "候选：个人 Agent 流量识别与分级访问策略"
  },
  {
    "date": "2026-11-03",
    "tag": "网络安全",
    "title": "Cloudflare Radar 推出 Zero Wire：关键漏洞情报速递，事实与待解问题分开写",
    "summary": "Cloudflare 在 Radar 安全板块上线公开漏洞情报源 Zero Wire，每份简报用通俗语言讲清漏洞、谁该排查、建议动作和证据链接，并把已确认事实与开放问题分开；首页分 Needs attention 与 Reference 两类，还提供可直接喂给 AI agent 的预编译提示词，用于只读评估自身资产受影响情况，非 Cloudflare 客户也能用。",
    "why": "为什么值得关注：漏洞披露越来越密集，Zero Wire 像安全通讯社，帮你快速判断是否受影响而不是在各家公告里翻找。注意它只聚焦面向互联网的关键 CVE、不是全量漏洞库，且厂商防护规则不是入选前提；简报不能替代对自己资产的实际版本核查。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/zero-wire",
    "articleIdea": "候选：用 Zero Wire 建立漏洞情报分诊流程"
  },
  {
    "date": "2026-11-03",
    "tag": "AI 编程",
    "title": "GitHub Copilot 登陆 JetBrains Air：一个界面并行跟踪多个 agent，云任务走 Copilot 套餐",
    "summary": "JetBrains Air 的 agent 选择器新增 GitHub Copilot，基于 Agent Client Protocol（ACP）接入，可在 JetBrains IDE 内或云端委派编码任务，支持并行跟踪多个 agent 会话、结合项目上下文和 IDE 工具并在代码旁审查改动；通过 Air Teams 运行的云任务跑在全新虚拟机的 Docker 容器里，消耗 Copilot 套餐而非 JetBrains AI 积分。",
    "why": "为什么值得关注：习惯 JetBrains 系 IDE 的人不用换工具就能用 Copilot，还能同时盯多个 agent 任务。注意云任务需要 Air Teams 企业组织、且无法选择走个人还是组织套餐；Air 的治理分析不包含 Copilot 用量，管理员可在策略中禁用 Copilot 但不能在 Air 内设置其消费上限。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-03-github-copilot-is-now-available-in-jetbrains-air/",
    "articleIdea": "已扩写：JetBrains Air 接入 Copilot 多代理并行实战"
  },
  {
    "date": "2026-11-03",
    "tag": "AI 编程",
    "title": "Copilot Usage API 新增 BYOK 与企业自定义模型用量：自带密钥消耗可单独统计",
    "summary": "GitHub Copilot 使用指标 API 现在能展示 BYOK（bring your own key）用量，把开发者在客户端用本地自带密钥产生的消耗与 Copilot 托管模型用量分开，同时覆盖企业自定义模型，方便管理员看清谁在通过自带密钥发请求、分别用了多少。",
    "why": "为什么值得关注：企业里有人用 BYOK 把代码发到外部模型时，过去在用量报表里看不清，现在能单独治理和审计。注意该功能面向企业管理员、通过 API 拉取，个人用户用不到；BYOK 的数据安全责任在密钥和模型提供方，不会因进入报表而改变。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-11-03-byok-and-enterprise-custom-models-in-the-copilot-usage-api/",
    "articleIdea": "候选：BYOK 用量审计与外部模型治理"
  },
  {
    "date": "2026-11-02",
    "tag": "AI 建站",
    "title": "四大 AI 巨头统一 robots.txt 拒爬信号：一行 __usage_ai-training 同时声明退出训练",
    "summary": "OpenAI、谷歌、微软、Anthropic 10/30 共同宣布遵循 IETF 草案中的 robots.txt 策略令牌 __usage_ai-training，网站主加一个 User-Agent 组即可一次向四家声明内容不用于 AI 训练，无需再分别配置 GPTBot、Google-Extended、ClaudeBot、Bingbot。草案由 Anthropic 标准负责人 Kevin Kelley 起草，目前仍是个人提交的互联网草案、未经 IETF 背书。",
    "why": "为什么值得关注：它解决的是表达成本——一次写入四家通用，但令牌表达的是偏好而非指令，不阻止抓取本身，也不覆盖基于实时网页内容的 AI 回答；现实中约三成 AI 抓取已不遵守 robots.txt。落地节奏不一：Anthropic 已开始，微软 2027/2/1 生效，谷歌目标 2027 年初，Meta 仅表态未承诺。",
    "sourceLabel": "钛媒体",
    "sourceUrl": "https://www.tmtpost.com/agent/ai-article/21976",
    "articleIdea": "已扩写：AI 爬虫统一管控信号配置实战"
  },
  {
    "date": "2026-11-01",
    "tag": "AI 编程",
    "title": "Copilot Fusion 支持本地模型智能路由：设备算力与云端模型自动切换（实验预览）",
    "summary": "GitHub 宣布 Copilot Fusion 新增本地模型路由并进入实验预览，可在受支持的设备端模型与云端模型之间智能选择，覆盖 Copilot CLI、Copilot 应用和 VS Code。Windows 设备可通过 Windows ML 提供方一键下载配置 MAI Code 1.1 Flash；也支持在 Windows/macOS/Linux 上用本地 OpenAI 兼容服务器自带 MAI Code 1.1 Flash 或 Qwen3.8 Flash Next，无需每次手动切换模型。",
    "why": "为什么值得关注：有独立显卡、跑过本地大模型的人，可以让简单任务走本地、复杂任务走云端，既省云端额度又用上设备算力。注意这是 opt-in 实验功能，本地推理并不等于离线——路由决策仍在云端，且本地模型的安全防护与云端模型可能不同；通过 BYOK 添加的模型不会自动进入 Fusion 候选，设备必须有足够显存和内存。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-github-copilot-fusion-now-supports-selection-of-local-models/",
    "articleIdea": "已扩写：Copilot Fusion 本地模型路由配置实战"
  },
  {
    "date": "2026-11-01",
    "tag": "AI 编程",
    "title": "Copilot 升级为一体化云连接体验：任意端发起任务、跨端续接，云沙箱正式可用",
    "summary": "GitHub 推出全新的 Copilot 云连接体验并在付费计划正式可用，可在 github.com、GitHub Mobile、CLI、Copilot 应用、VS Code 以及 Slack、Teams 中任一处发起云任务，再到任意工作端接着做。每个会话默认运行在 GitHub 托管的安全云沙箱中，启动快、可凭快照恢复且没有一小时时长限制；原有 Actions 算力额度改为统一的按金额计算的共享池，可同时用于标准 runner、云沙箱和大型托管 runner。",
    "why": "为什么值得关注：手机上用语音或截图起一个改动，回到电脑无缝接着做，且不受本机算力限制。注意云沙箱计费从 2026 年 11 月开始、从 Actions 共享额度中扣减，超额按既有费率结算；云访问受“Copilot in the cloud”策略管控，组织的 SSO、MCP 白名单和代理权限策略会一并生效，无写权限的仓库会自动只读。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-work-from-anywhere-with-a-new-connected-copilot-cloud-experience/",
    "articleIdea": "候选：Copilot 云沙箱与跨端协作"
  },
  {
    "date": "2026-11-01",
    "tag": "AI 编程",
    "title": "部分 Copilot 模型将于 11 月 16 日弃用：Claude Opus 4.8/5、GPT-5.6 Terra 需提前迁移",
    "summary": "GitHub 预告将于 2026 年 11 月 16 日在所有 Copilot 体验（聊天、内联编辑、问答与代理模式、代码补全）中弃用三款模型：Claude Opus 4.8、Claude Opus 5 建议改用 Claude Opus 5.5，GPT-5.6 Terra 建议改用 GPT-6.1 Sol 或 GPT-6 Luna。其中按年订阅的个人用户可继续保留 Claude Opus 4.8。",
    "why": "为什么值得关注：如果你的工作流、脚本或固定指令里写死了这几个模型，弃用后会直接受影响，需要提前切换。默认模型启用策略下，企业版和商业版客户会自动启用建议的替代模型，除非管理员关闭了全局默认或显式禁用；曾关闭全局默认的，需要在 Copilot 模型策略里手动开启替代模型，弃用当天无需手动删除旧模型。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-15-upcoming-deprecation-of-selected-github-copilot-models-in-mid-November/",
    "articleIdea": "候选：Copilot 模型迁移与兼容检查"
  },
  {
    "date": "2026-10-30",
    "tag": "AI 编程",
    "title": "GitHub Copilot 可直接用自然语言生成、编辑图片：GPT Image 2.5 Flare 内联出图",
    "summary": "GitHub 在 Universe 2026 宣布 Copilot 新增图片生成能力，在任意聊天会话中用自然语言描述，推理模型调用由 GPT Image 2.5 Flare 驱动的专用出图工具，结果内联预览并直接保存到工作区，无需切换到外部绘图工具；支持在编码过程中追加修改，图片按图片 token 单独计费、计入套餐 AI 额度。",
    "why": "为什么值得关注：做网站、文档、演示时需要配图、图标、占位图，以前要另开工具重复描述再手动导回，现在不打断编码流程即可拿到可用素材。注意该功能为公开预览，面向 Pro/Pro+/Business/Enterprise，与聊天模型分开计费；组织管理员可用 Copilot 模型策略关闭，“Made with AI”水印默认关闭、需手动开启。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-generate-and-edit-images-directly-in-copilot/",
    "articleIdea": "已扩写：Copilot 自然语言生成图片实战"
  },
  {
    "date": "2026-10-30",
    "tag": "AI 编程",
    "title": "Copilot Dreaming 公开预览：让 AI 复盘过往工作，持续改进记忆与技能",
    "summary": "GitHub 推出 Copilot Dreaming 并公开预览，代理会在空闲时回顾过去的对话与工作，自动改进后续会话，目前提供三类“梦”：个人记忆整理（按对话更新个人偏好记忆）、仓库定制（管理仓库级记忆并提议改进技能与自定义指令文件）、代码评审定制（把反复被采纳的评审意见沉淀为规则）。",
    "why": "为什么值得关注：AI 助手“用过即忘”是长期痛点，Dreaming 让它把你的编码习惯、项目约定和评审偏好沉淀下来，减少重复说明。注意它基于历史对话生成，涉及隐私与团队规范，企业应确认记忆范围与保留策略；生成的记忆和技能建议仍需人工核对，不应盲目全盘接受。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-github-intelligence-puts-your-code-context-and-history-to-work/",
    "articleIdea": "候选：Copilot Dreaming 记忆与技能沉淀"
  },
  {
    "date": "2026-10-30",
    "tag": "AI 编程",
    "title": "Copilot Computer Use 公开预览：让 AI 操作没有 API 的桌面应用（macOS/Windows）",
    "summary": "GitHub 宣布 Copilot Computer Use 在 macOS 和 Windows 公开预览，Copilot 可读取应用内容、点击控件、输入或编辑文字、跨应用导航，包括那些没有 API、命令行或扩展接口的桌面软件；同时 Copilot Projects 公开预览，可直接给代理一个目标让其自主推进。",
    "why": "为什么值得关注：过去自动化只能覆盖有接口的软件，Computer Use 把可自动化范围扩展到任意桌面 GUI，适合处理重复的表单、跨软件搬运等任务。注意它能控制真实桌面，权限和误操作风险高，应在受控环境、最小授权下使用，并保留人工确认环节；公开预览阶段稳定性和准确率仍需实测验证。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-github-copilot-app-universe-releases/",
    "articleIdea": "候选：Copilot 桌面自动化与安全边界"
  },
  {
    "date": "2026-10-29",
    "tag": "AI 编程",
    "title": "GitHub Copilot Fusion 正式 GA：自动路由编排多个模型，接近 Opus 5.5 但成本减半",
    "summary": "GitHub 在 Universe 2026 推出 Copilot Fusion 并 GA，无需为每个任务手动选模型，系统会智能路由并编排多个模型；提供 Standard/High/Max 三档努力级别，Fusion Max 在 Artificial Analysis 编码代理指数得 60 分、仅落后 Claude Code + Opus 5.5 Max 两分，且每任务平均 API 成本、token 用量约一半、耗时少约 40%。",
    "why": "为什么值得关注：开发者常为难题选强模型、之后忘记切回，造成浪费；Fusion 自动按任务选模型并支持级联（Cascade）、互评（Critique）等多模型流程，新手不用再纠结选哪个。注意 Fusion 按实际调用的每个模型标准价计费，限时 30% 折扣；管理员可在策略中限定它可用的模型。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/",
    "articleIdea": "已扩写：GitHub Copilot Fusion 多模型自动路由实战"
  },
  {
    "date": "2026-10-29",
    "tag": "AI 编程",
    "title": "Android Studio Rabbit 2 开放 40+ 第三方编码代理：基于 ACP 协议自带代理",
    "summary": "Google 在 10/28 Android Dev Summit 发布 Android Studio Rabbit 2，新增 Bring Your Own Agent（BYOA）能力，基于开放的 Agent Client Protocol（ACP）接入 40 多个第三方编码代理（如 Claude、Codex），并推出 Compose adaptive skill，让 AI 自动改造应用适配手机、折叠屏、平板、车机和 XR 等不同形态。",
    "why": "为什么值得关注：移动开发者不再被绑定在单一内置 AI 上，可在 IDE 里直接用自己习惯的代理，还能让 AI 自动补全键盘快捷键、鼠标指针等桌面适配。注意需要升级到 Rabbit 2 并安装对应代理，第三方代理通常要自带订阅或 API key。",
    "sourceLabel": "Android Developers / TPS",
    "sourceUrl": "https://tpsreport.news/news/android-studio-rabbit-2-bring-your-own-agent-gemini-nano-4",
    "articleIdea": "候选：Android Studio BYOA 接入第三方 AI 代理"
  },
  {
    "date": "2026-10-29",
    "tag": "AI 建站",
    "title": "Cloudflare Workers Static Assets 支持 URL 路径前缀：不改目录结构即可挂到子路径",
    "summary": "Cloudflare 10/28 宣布 Workers Static Assets 可直接从一个 URL 路径前缀提供静态资源，无需改动本地目录结构；同时 Workers Builds 支持在 package.json 用 packageManager 字段指定 npm 版本。",
    "why": "为什么值得关注：把前端静态站挂到同一域名的子路径（如 /app）时，以前要调整目录或重写规则，现在配置前缀即可，对在一个 Worker 上同时提供 API 和多个前端的站长很方便。注意要按文档设置 assets 绑定与前缀，部署后用实际路径验证资源没有 404。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：Workers 静态资源与子路径部署"
  },
  {
    "date": "2026-10-27",
    "tag": "AI 编程",
    "title": "OpenAI 发布 GPT-6.1 Terra：视觉与电脑操作增强，API 价格降 50%",
    "summary": "OpenAI 推出新模型 GPT-6.1 Terra，重点提升视觉理解和电脑操作能力，可用于撰写方案、解读技术图纸、填写表格、编辑视频；标准 API 价格较 GPT-5.6 Terra 和 GPT-6.1 Sol 降低 50%，terminal-bench 4.0 编程任务解决率达 50.3%，较前代 21.5% 翻倍。",
    "why": "为什么值得关注：更强的电脑操作能力和更低的价格，让用 AI 做命令行编程、表格处理、图纸解读的成本明显下降；新手可用更低预算跑 agent 任务。注意 GPT-6.1 Terra 是新模型，需要在 API 或客户端手动切换模型名，旧配置不会自动用上。",
    "sourceLabel": "OpenAI 官方发布",
    "sourceUrl": "https://openai.com/",
    "articleIdea": "候选：GPT-6.1 Terra 电脑操作与编程实战"
  },
  {
    "date": "2026-10-27",
    "tag": "云端部署",
    "title": "Vercel WebSocket 正式 GA：无需独立服务器即可做实时聊天与多人应用",
    "summary": "Vercel Functions 的 WebSocket 支持正式 GA，公测以来已服务 3 亿连接、目前每天 1500 万；可直接用 ws、Socket.IO、FastAPI 等库在函数里建立双向长连接，用于 AI 聊天、流式输出、实时多人和 AI Gateway 实时模型，计费与普通函数一致、CPU 仅在处理消息时计费。",
    "why": "为什么值得关注：以前 serverless 上做实时功能要单独维护 WebSocket 服务器，现在函数本身就能长连接，新手部署实时应用的门槛大幅降低。注意需要开启 Fluid compute（2025/4/23 后新项目默认开启），连接会在函数达到最大时长时断开，必须写重连逻辑，且跨实例状态要用 Redis。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/websocket-support-is-now-generally-available",
    "articleIdea": "已扩写：Vercel WebSocket 实时应用入门"
  },
  {
    "date": "2026-10-27",
    "tag": "代码质量",
    "title": "苹果 iOS 27.2 修复 163 个安全漏洞，封堵大量越狱利用链",
    "summary": "苹果 10/27 发布 iOS 27.2 与 iPadOS 27.2，一次性修复 163 个可追踪 CVE 漏洞，涉及 Apple Intelligence、邮件隐私、浏览器内核及系统底层，并封堵大部分 iOS 27 完美越狱所用漏洞，苹果建议用户尽快升级。",
    "why": "为什么值得关注：一次修复 163 个漏洞数量罕见，浏览器内核和系统底层的漏洞可能被用于远程攻击或越狱，普通用户和开发者都应及时更新测试机。注意安全研究人员要在升级前确认是否需要保留旧版本做调试，升级后部分越狱和调试环境将失效。",
    "sourceLabel": "Apple 安全更新",
    "sourceUrl": "https://support.apple.com/security",
    "articleIdea": "候选：iOS 安全更新与漏洞修复跟踪"
  },
  {
    "date": "2026-10-23",
    "tag": "AI 编程",
    "title": "Cloudflare Agents SDK 升级 v0.30：流式中断自动重试，agent 不再因模型超时失败",
    "summary": "Cloudflare Agents SDK 升级到 v0.30，pi-ai 现在会把模型流中断或空闲（cut-off / idle）识别为瞬时错误并自动重试当前回合，而不是直接报错失败，提升长时 agent 任务的稳定性。",
    "why": "为什么值得关注：AI agent 跑长任务时最怕模型流中断导致整个任务失败，v0.30 自动重试能显著降低这类失败；新手升级后无需改代码即可获得更稳的体验。注意要显式升级到 v0.30，旧版本不会自动重试。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：Cloudflare Agents SDK 稳定性与重试机制"
  },
  {
    "date": "2026-10-22",
    "tag": "AI 编程",
    "title": "Copilot Impact Dashboard 新增行业对比：团队可与同行业基准横向比较",
    "summary": "GitHub 在 Copilot Impact Dashboard 中新增行业对比（industry comparisons），企业可查看自身 Copilot 使用和效能指标与同行业基准的对比，帮助管理者评估 AI 编码工具的实际落地效果。",
    "why": "为什么值得关注：对团队管理者来说，单看自己的数据很难判断好坏，行业基准提供了横向参照；对个人开发者影响不大。注意该功能面向企业账号，数据对比需达到一定样本量才有意义。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-22-industry-comparisons-in-the-copilot-impact-dashboard/",
    "articleIdea": "候选：Copilot 效能度量与团队落地评估"
  },
  {
    "date": "2026-10-22",
    "tag": "AI 编程",
    "title": "Copilot Usage Metrics API 支持自定义 Skills、Agents 和 MCP Servers 明细",
    "summary": "Copilot 使用指标 API 现在能展示组织自建的 skills、custom agents、MCP servers、slash commands 和 plugins 的名称，不再统一归入 other 或 custom，便于企业统计各类自定义扩展的实际使用情况。",
    "why": "为什么值得关注：企业内部搭了大量自定义 agent 和 MCP server 后，终于能看清哪些真有人用、哪些是僵尸配置；对维护内部 AI 工具链的团队很实用。注意需要企业版且通过 API 拉取，个人用户用不到。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-22-custom-skills-agents-and-mcp-servers-in-usage-metrics-api/",
    "articleIdea": "已扩写：Cloudflare AI Gateway Web Search 实战"
  },
  {
    "date": "2026-10-21",
    "tag": "AI 终端",
    "title": "Copilot CLI v1.0.102：子 agent 继承工具审批、插件市场支持 git 子目录",
    "summary": "GitHub Copilot CLI 发布 v1.0.102，子 agent 现在会继承自定义工具和 MCP 工具的审批，避免重复弹权限；插件市场支持 git-subdir 来源和更长的插件描述；prompt 模式下 -p 和管道输入会遵循托管的 Auto 模型选择。",
    "why": "为什么值得关注：子 agent 继承权限后，多 agent 工作流不再被重复的权限弹窗打断，体验更顺；插件市场支持 git 子目录方便安装仓库内的插件。新手升级 CLI 即可，注意 Fish shell 补全也有修复。",
    "sourceLabel": "GitHub Copilot CLI Changelog",
    "sourceUrl": "http://raw.githubusercontent.com/github/copilot-cli/refs/heads/main/changelog.md",
    "articleIdea": "候选：Copilot CLI 多 agent 与插件配置"
  },
  {
    "date": "2026-10-14",
    "tag": "云端部署",
    "title": "Cloudflare AI Gateway 原生支持 Web Search API：联合 Exa、Linkup 等提供实时联网",
    "summary": "Cloudflare AI Gateway 原生集成 Web Search API，联合 Ceramic.ai、Exa、Linkup 提供实时网络搜索，开发者可通过 AI Gateway、REST API 或 Workers binding 在模型推理调用中注入实时网络上下文。",
    "why": "为什么值得关注：在 Cloudflare 上做需要实时信息的 AI 应用时，不用再单独对接搜索服务，AI Gateway 统一接入、统一缓存和计费；适合做问答、资讯聚合。注意搜索结果需自行校验来源，不要直接当事实输出。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "已扩写：Cloudflare AI Gateway 接入 Web Search 实战教程"
  },
  {
    "date": "2026-10-19",
    "tag": "代码质量",
    "title": "GitHub Copilot 今日弃用一批模型：Gemini 3.6 Flash、Kimi K2.7 Code 等需立即切换",
    "summary": "GitHub 官方按 9 月预告于 10 月 19 日正式弃用 Copilot 中的部分模型，涉及 Gemini 3.6 Flash（替代为 Gemini 3.8 Flash）、Kimi K2.7 Code（替代为 Kimi K3），覆盖 Chat、inline edits、agent 模式和代码补全全场景。",
    "why": "为什么值得关注：如果你的工作流或自定义脚本固定调用了被弃用模型，今天起会自动回退或报错，需尽快在 Copilot 设置里切到替代模型；新手建议直接用默认推荐模型，不要手动锁定旧版本。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-18-upcoming-deprecation-of-selected-github-copilot-models-in-mid-october/",
    "articleIdea": "候选：Copilot 模型切换与选型指南"
  },
  {
    "date": "2026-10-14",
    "tag": "AI 编程",
    "title": "HydraFusion 升级并新增 Max 档位：模型池纳入 Claude Opus 5.5、GPT-6 Astra/Sol/Luna",
    "summary": "GitHub Copilot 的 HydraFusion 编排模型更新，模型池现包含 Claude Opus 5.5、GPT-6 Astra、GPT-6.1 Sol、GPT-6 Luna，并按任务步骤自动匹配推理强度；同时新增 HydraFusion Max 选项，面向更复杂的 agent 任务。",
    "why": "为什么值得关注：HydraFusion 会自动在多个前沿模型间调度，新手不用纠结选哪个模型；Max 档位适合复杂重构和多文件 agent 任务，但消耗更高，日常编码用标准档即可。注意这是编排模型，不是单一模型，输出风格可能因任务而异。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-14-hydrafusion-updates-and-new-max-option/",
    "articleIdea": "候选：HydraFusion 与 Max 档位使用场景对比"
  },
  {
    "date": "2026-10-09",
    "tag": "AI 编程",
    "title": "GitHub Copilot 本地沙箱正式 GA：限制 agent 访问文件、网络和凭证",
    "summary": "Copilot CLI、Copilot 应用和 VS Code 的 Agent Host 会话正式支持本地沙箱（local sandboxing），可限制 AI agent 对文件、网络和凭证的访问范围，随 Copilot 订阅免费提供，无需额外付费。",
    "why": "为什么值得关注：AI agent 直接操作本地文件和终端有风险，本地沙箱能把 agent 关在受限环境里跑，防止误删文件或泄露凭证；新手用 agent 模式前建议先开启沙箱，再逐步放开权限。注意沙箱是本地隔离，不影响云端功能。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-09-github-copilot-weekly-releases-october-5/",
    "articleIdea": "已扩写：Copilot 本地沙箱安全使用教程"
  },
  {
    "date": "2026-10-12",
    "tag": "云端部署",
    "title": "Cloudflare Agents SDK 新增 web_search 工具：由 Cloudflare Web Search API 驱动",
    "summary": "Cloudflare Agents SDK 于 10 月 12 日新增 web_search 工具，底层调用 Cloudflare 自家 Web Search API，可在 agent 工作流中直接执行联网搜索，配合已有的文件执行、代码执行和 WebSocket 流式工具使用。",
    "why": "为什么值得关注：在 Cloudflare Workers 上搭 AI agent 时，不用再接第三方搜索 API，web_search 原生集成、计费统一；适合做需要实时信息的问答、资讯聚合类应用。注意搜索结果需自行做来源校验，不要直接当事实输出。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：Cloudflare Agents SDK 联网搜索实战"
  },
  {
    "date": "2026-10-07",
    "tag": "AI 编程",
    "title": "Claude Haiku 5.5 上线 GitHub Copilot：轻量高速，适合子 agent 和终端任务",
    "summary": "Anthropic 最新轻量模型 Claude Haiku 5.5 在 GitHub Copilot 全面可用，面向 Pro、Pro+、Max、Business 和 Enterprise 用户；早期测试中在多数编码任务上接近 Claude Sonnet 5，但 token 消耗和步骤数显著更少，按用量计费。",
    "why": "为什么值得关注：Haiku 5.5 速度快、成本低，适合子 agent 调度、快速编辑和终端命令生成这类高频轻量任务；新手可以把它设为日常补全和快速问答的默认模型，复杂任务再切到 Sonnet 或 Opus。注意是按 provider list price 计费，Pro 套餐内有额度。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-07-claude-haiku-5-5-in-github-copilot/",
    "articleIdea": "候选：Copilot 模型选型：Haiku vs Sonnet vs Opus"
  },
  {
    "date": "2026-10-16",
    "tag": "AI 编程",
    "title": "JetBrains Junie Local 本地 AI 编程 Day 0 适配 RTX Spark，Windows 版转为稳定",
    "summary": "JetBrains 10 月 16 日宣布旗下本地 AI 编程工具 Junie Local 已 Day 0 适配英伟达 RTX Spark 平台，在该平台上吞吐最高每秒约 55 个 token；同时 Windows 系统支持从实验阶段升级为稳定版。",
    "why": "本地 AI 编程是不上传代码、无需 API 付费的路线，Junie Local 适配 RTX Spark 且 Windows 稳定后，在本地用工作站跑 coding agent 的开发者多了一个可靠选择。新手要注意：本地模型的能力通常仍落后于云端旗舰模型，复杂任务效果可能不如云端；具体显卡、显存要求和支持的模型以官方文档为准；RTX Spark 是特定硬件平台，普通显卡需确认是否在支持列表中。",
    "sourceLabel": "JetBrains 公告",
    "sourceUrl": "https://m.weibo.cn/detail/5354953675114733",
    "articleIdea": "候选：本地 AI 编程 vs 云端：Junie Local 适用场景与硬件要求"
  },
  {
    "date": "2026-10-15",
    "tag": "代码质量",
    "title": "Agentic autofix 代码扫描自动修复正式可用（GA）：跨代码库定位、CodeQL 验证后开 PR",
    "summary": "GitHub 10 月 15 日宣布 agentic autofix for code scanning alerts 正式可用（GA）。它像开发者一样跨代码库工作：探索相关文件、提出修复、重跑 CodeQL 确认修复确实关闭告警，再开 draft PR 供审查；可一次最多批量处理 25 个告警。面向 GitHub Enterprise Cloud 的 Code Security 和 Advanced Security 客户，消耗 Code Security 预算的 AI Credits 和 Actions 分钟数。",
    "why": "这是把“发现漏洞”推进到“自动修复漏洞”的关键能力，且会先重跑 CodeQL 验证、再开 PR，避免给出未经验证的修复。新手要注意：仅支持默认分支上的扫描告警，PR 或其他分支独有的告警不能分配；需要企业管理员先在 Advanced Security 策略中开启，并配置 Copilot 计费方式；它消耗 AI Credits 和 Actions 分钟，批量修复前要预估成本；PR 仍需人工审查，不能无脑合并。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-15-agentic-autofix-for-code-scanning-alerts-general-availability/",
    "articleIdea": "已扩写：Agentic autofix GA 使用指南：让 Copilot 自动修复代码扫描告警"
  },
  {
    "date": "2026-10-15",
    "tag": "代码质量",
    "title": "AI Scan for pull requests 正式可用（GA）：PR 级 AI 安全扫描",
    "summary": "GitHub 10 月 15 日宣布 AI Scan for pull requests 正式可用（GA），将 AI 驱动的安全扫描能力应用到拉取请求阶段，在代码合并前发现问题。",
    "why": "把 AI 安全扫描左移到 PR 阶段，意味着问题在合并前就能被发现，比事后在默认分支扫描更省成本。新手要注意：AI Scan 与传统 CodeQL 扫描互补，不能替代；具体计费和启用方式以官方文档为准；扫描结果仍需人工判断，误报和漏报都可能存在。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：PR 安全扫描配置：CodeQL 与 AI Scan 如何配合"
  },
  {
    "date": "2026-10-15",
    "tag": "AI 编程",
    "title": "Copilot in Slack/Teams 支持多仓库：单个对话跨多个仓库追踪 PR 和问题",
    "summary": "GitHub 10 月 15 日宣布 Copilot in Slack 和 Microsoft Teams 现在支持在单个对话中跨多个仓库工作，包括追踪 PR、调查 issue、跟进项目活动，无需在不同对话间切换；同时带来模型和仓库相关的其他更新。",
    "why": "团队协作常在 IM 中进行，多仓库支持后，在一个 Slack/Teams 对话里就能问跨仓库的项目状态，不用在多个对话或页面间跳转，对多仓库项目的管理者尤其方便。新手要注意：跨仓库访问仍受权限控制，用户只能看到自己有权访问的仓库；企业需确认 Copilot in IM 的集成和数据访问策略已配置。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-15-copilot-in-slack-and-teams-adds-model-and-repository-updates/",
    "articleIdea": "候选：在 Slack/Teams 中用 Copilot 追踪跨仓库项目"
  },
  {
    "date": "2026-10-15",
    "tag": "AI 编程",
    "title": "Vercel AI Gateway 上线 Meta 开源推理模型 Muse Spark Open：1M 上下文、面向编码与 Agent",
    "summary": "Vercel 10 月 15 日宣布 Meta 的开源权重推理模型 Muse Spark Open 上线 AI Gateway，面向编码和 agentic 工作流，包括多文件重构、调试、理解大型代码库；支持文本和图像输入，1M token 上下文窗口，可在同一请求中同时处理代码和截图，提供 ZDR（零数据保留）且不用于训练。",
    "why": "开源权重模型支持 1M 上下文且面向多文件重构，适合在网关统一调用、又关注数据不被训练的团队；文本加图像输入让“截图 + 代码”一起分析成为可能。新手要注意：开源模型的实际能力需在自己的代码库上验证，不要只看宣传；1M 上下文在多轮中计费仍可能很高；ZDR 和不训练的具体条款以提供商和网关文档为准。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/muse-spark-open-now-available-on-ai-gateway",
    "articleIdea": "候选：开源编码模型接入 AI Gateway：Muse Spark Open 实测"
  },
  {
    "date": "2026-10-15",
    "tag": "AI 编程",
    "title": "预警：11 月中旬将再弃用一批 Copilot 模型",
    "summary": "GitHub 10 月 15 日发布预告，将于 11 月中旬在所有 Copilot 体验中弃用一批模型（Upcoming deprecation of selected GitHub Copilot models in mid-November）。",
    "why": "模型弃用是常态化的，连续两个月（10/19、11 月中）都有弃用，硬编码模型名或依赖特定模型的配置需要持续关注。新手要注意：查看官方弃用列表确认自己用的模型是否在内；提前切换到建议的替代模型并验证；API 调用、自定义 agent、工作流中硬编码的模型名都要排查；可在日历中设置提醒避免遗忘。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：建立模型弃用排查机制：从配置到 CI 全覆盖"
  },
  {
    "date": "2026-10-14",
    "tag": "云端部署",
    "title": "GitHub Actions workflow lockfiles 公开预览：把 Actions 依赖锁定到已审查的 commit",
    "summary": "GitHub 10 月 14 日推出 Actions workflow lockfiles 公开预览：在 workflow YAML 中通过 dependencies 段把所有直接和传递依赖锁定到 commit SHA，类似 go.mod + go.sum 的机制，让运行结果可复现、依赖可审查；管理员可强制要求 lockfile，Dependabot 会在更新 action 版本时同步更新 lockfile 条目。面向 Enterprise Cloud、Team、Free 计划。",
    "why": "Action 使用标签（如 @v3）存在供应链风险：标签可被移动指向恶意代码。lockfile 把 action 和可复用 workflow 锁定到已审查的 commit，是 CI/CD 供应链安全的重要补强。新手要注意：目前是 public preview，行为可能调整；锁定后更新 action 需走 Dependabot 或手动更新 SHA，不能只改标签；管理员可在组织级强制要求 lockfile。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-14-github-actions-workflow-lockfiles-in-public-preview/",
    "articleIdea": "已扩写：Actions workflow lockfiles 供应链安全：锁定 CI 依赖到已审查 commit"
  },
  {
    "date": "2026-10-14",
    "tag": "AI 编程",
    "title": "HydraFusion 更新并新增 Max：多模型编排池含 Opus 5.5、GPT-6 家族，按阶段调推理强度",
    "summary": "GitHub 10 月 14 日更新 Copilot 多模型编排功能 HydraFusion 并新增 HydraFusion Max：模型池包含 Claude Opus 5.5、GPT-6 Astra、GPT-6.1 Sol、GPT-6 Luna，按阶段调推理强度（草稿用 medium、审查用 high），Cascade 增加评判步骤；Max 面向更困难任务、施加更高推理强度。研究预览，支持 VS Code、Copilot app、CLI 的 Pro/Pro+/Business/Enterprise。",
    "why": "HydraFusion 让一个任务由多个模型协作：一个模型起草、其他模型审查，理论上能兼顾不同模型的长处；Max 则把这种多模型协作推到更难任务上。新手要注意：它明确标注为 research preview、不建议用于生产，且没有 SLA；多个模型各自计费，费用可能明显高于单模型；官方建议日常用 Auto，只有多视角审查真正有价值的大任务才用 HydraFusion/Max。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-14-hydrafusion-updates-and-new-max-option/",
    "articleIdea": "候选：多模型编排实测：HydraFusion 值不值得多花的钱"
  },
  {
    "date": "2026-10-13",
    "tag": "AI 编程",
    "title": "Gemini 4 Argon 上线 GitHub Copilot：Google 新旗舰，擅长深度多步推理与长输出",
    "summary": "Google 10 月 13 日宣布新旗舰模型 Gemini 4 Argon 全球可用，同日上线 GitHub Copilot。Argon 擅长复杂真实任务的深度工作，覆盖编码、金融、法律、网络安全、科学；支持可配置思考级别，长输出最高约 100 万 token，强调在长程多步任务中保持上下文。",
    "why": "Argon 是 Gemini 4 系列的旗舰，定位是“深度、长程、多步”的复杂工作，和 Claude Opus 5.5、GPT-6 Astra 形成第一梯队竞争，Copilot 用户多了一个旗舰选项。新手要注意：旗舰模型价格更高、延迟更长，简单任务用它不划算；可配置思考级别需要按需调整，不是越高越好；具体上下文、价格、Copilot 套餐可用性以官方文档为准。",
    "sourceLabel": "GitHub Changelog / Google Blog",
    "sourceUrl": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/",
    "articleIdea": "已扩写：Gemini 4 Argon 使用指南：深度多步推理与思考级别配置"
  },
  {
    "date": "2026-10-13",
    "tag": "代码质量",
    "title": "Secret scanning 默认阻断 Anthropic 密钥，新增 Salesforce 检测器",
    "summary": "GitHub 10 月 13 日宣布 secret scanning 现在默认阻断 Anthropic 密钥，并新增 Salesforce 等服务的密钥检测器。",
    "why": "默认阻断意味着 Anthropic 密钥在提交时就被拦截，比事后检测更有效；新增 Salesforce 检测器覆盖企业 CRM 场景。新手要注意：默认阻断对新提交生效，历史泄露的密钥仍需排查并轮换；密钥被拦截后要检查是否误提交、改用环境变量或 secrets；Anthropic/Claude 相关项目尤其要确认密钥没有硬编码。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：AI 服务商密钥防泄露：Anthropic/OpenAI 密钥管理"
  },
  {
    "date": "2026-10-09",
    "tag": "AI 终端",
    "title": "Codex CLI 0.162.0：managed Git worktree 工具 + GPT-6.1 Sol 成为默认模型",
    "summary": "OpenAI 10 月 9 日发布 Codex CLI 0.162.0：为受信任的本地项目引入 managed Git worktree 工具，任务可在 Command Center 固定；/copy 和 Ctrl+Insert 可复制 transcript 块，apply_patch 保留 CRLF 行尾；GPT-6.1 Sol 成为 bundled catalog 和 Amazon Bedrock Mantle/Runtime catalog 的默认模型。",
    "why": "managed Git worktree 让 Agent 在隔离的工作树中操作，不污染主分支，适合并行实验和安全隔离；GPT-6.1 Sol 作为默认模型意味着大多数任务自动用更便宜的模型（接近 Astra 智能、约五分之一价格、缓存输入 95% off）。新手要注意：worktree 工具需要项目受信任才启用；升级后默认模型变了，如果之前依赖特定模型行为要重新验证；CRLF 保留对 Windows 用户是重要修复。",
    "sourceLabel": "OpenAI Codex Changelog",
    "sourceUrl": "https://releasebot.io/updates/openai/codex",
    "articleIdea": "已扩写：Codex CLI 0.162.0 升级指南：managed Git worktree 与 GPT-6.1 Sol 默认模型"
  },
  {
    "date": "2026-10-09",
    "tag": "AI 编程",
    "title": "Codex desktop app Beta 上线：个人 Pro 用户可用，支持本地/SSH 线程与预测补全",
    "summary": "OpenAI 10 月 9 日推出 Codex desktop app Beta，面向 18 岁以上个人 ChatGPT Pro 用户、所有支持区域，在最新 Codex 桌面应用中可用。支持本地和 SSH 线程，可使用 GPT-6 Astra 或 GPT-6.1 Sol；预测补全（predictions）默认开启，可在 General 设置的 Composer 部分关闭。",
    "why": "Codex 从 CLI 扩展到桌面应用，意味着不熟悉终端的用户也能用图形界面管理 coding agent；SSH 线程支持远程开发机，predictions 默认开启提升输入效率。新手要注意：Beta 仅限个人 Pro 用户，Team/Enterprise 暂不可用；predictions 默认开启可能影响隐私敏感场景，可手动关闭；桌面应用与 CLI 的配置和会话可能不共享。",
    "sourceLabel": "OpenAI Release Notes",
    "sourceUrl": "https://releasebot.io/updates/openai",
    "articleIdea": "候选：Codex desktop app 入门：从 CLI 到图形界面的迁移"
  },
  {
    "date": "2026-10-08",
    "tag": "AI 编程",
    "title": "Copilot code review 新增组织计费选项：成员审查可计入组织成本中心",
    "summary": "GitHub 10 月 8 日为 Copilot code review 管理员新增计费和许可证控制：组织所有者可以把有 Copilot 许可证成员的 code review 计费到组织成本中心，而不消耗这些成员的 Copilot 配额。",
    "why": "过去 code review 消耗成员个人配额，团队推广时会遇到“额度不够”的阻力；组织计费后，团队可以统一预算推广 code review，不用挤占成员日常使用额度。新手要注意：这需要组织所有者在设置中开启；计费到组织后，成本透明度和预算管理更重要；个人用户不受影响，仍消耗自己的配额。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-08-copilot-code-review-new-organization-billing-options-and-controls/",
    "articleIdea": "已扩写：Copilot code review 组织计费配置指南"
  },
  {
    "date": "2026-10-08",
    "tag": "AI 终端",
    "title": "Copilot CLI 1.0.94：加入 Claude Haiku 5.5 模型选择，MCP 配置与权限判断改进",
    "summary": "GitHub 10 月 8 日发布 Copilot CLI 1.0.94：模型选择和 --model 补全加入 Claude Haiku 5.5；copilot mcp add 在 MCP 配置初始化中断后可干净恢复；MCP 启用/禁用现在可在服务器发现前操作而不启动服务器；辅助权限将可见 shell 代码发送给权限判断器，减少不必要的手动批准；启动时显示策略警告。",
    "why": "Haiku 5.5 加入 CLI 模型选择后，用户可以在终端直接选用最便宜最快的 5.5 家族小模型；MCP 配置中断恢复和服务器发现前操作，提升了 MCP 管理的稳定性；权限判断改进减少了不必要的手动确认，提升自动化流畅度。新手要注意：升级后模型列表变化，之前的默认模型配置可能需要重新确认；策略警告是提醒而非错误，需查看具体策略内容。",
    "sourceLabel": "GitHub Copilot CLI Changelog",
    "sourceUrl": "https://github.com/github/copilot-cli/blob/main/changelog.md",
    "articleIdea": "候选：Copilot CLI 模型切换与 MCP 管理实践"
  },
  {
    "date": "2026-10-10",
    "tag": "AI 编程",
    "title": "Copilot for JetBrains 新增控制选项与聊天改进",
    "summary": "GitHub 10 月 10 日发布 Copilot for JetBrains 更新，新增控制选项和聊天体验改进，覆盖企业管理工具和客户端功能。",
    "why": "JetBrains 系 IDE（IntelliJ、PyCharm 等）用户占比不小，这次更新让 JetBrains 用户获得与 VS Code 更接近的 Copilot 控制能力。新手要注意：具体新增项以官方 release notes 为准；企业管理员需确认新控制项是否需要在托管设置中配置；升级后建议测试常用聊天和 agent 功能是否正常。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：JetBrains IDE 中 Copilot 的配置与使用"
  },
  {
    "date": "2026-10-12",
    "tag": "AI 编程",
    "title": "Copilot 企业遥测新增用户归因：不收集 prompt/response 即可追踪活动归属",
    "summary": "GitHub 10 月 12 日推出 client telemetry 用户归因和可配置采集：企业管理员可在 managed settings 中使用 telemetry 设置，在不收集用户 prompt、response 或工具内容的情况下，将 Copilot 活动归因到具体用户。telemetry.capture.identity 在 OTel 数据中添加 user.name、process.user.name、host.name 三个属性，默认关闭。",
    "why": "企业需要追踪谁在用 Copilot、用了多少，但又不想收集敏感的代码和对话内容——这个更新正好解决了这个矛盾：只归因身份，不采集内容。另有五个独立采集类（prompts/responses/toolArguments/toolOutput/policyDetail），全部默认关闭，管理员按需开启。新手要注意：身份采集默认关闭，需要管理员显式开启；开启任何采集类前要确认合规要求和数据接收端点；旧的 captureContent 设置仍可用但不会启用身份采集。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-12-client-telemetry-user-attribution-and-configurable-capture/",
    "articleIdea": "已扩写：企业遥测与隐私合规：Copilot 用户归因不采集内容"
  },
  {
    "date": "2026-10-12",
    "tag": "效率工具",
    "title": "Push attribution for commits 进入 limited public preview",
    "summary": "GitHub 10 月 12 日宣布 push attribution for commits 进入 limited public preview：可以将提交归因到实际推送者，而非仅依赖 commit 中的作者信息。",
    "why": "commit author 可以被伪造（git config 随便设），push attribution 用实际推送者的认证信息归因，提升贡献统计和审计的准确性。新手要注意：目前是 limited preview，不是所有仓库都可用；这不会改变 commit 本身的 author 字段，只是在 GitHub 层面增加推送者归因；对多人共用机器或部署密钥推送的场景，归因结果可能与预期不同。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：Git 提交归因与审计：author vs pusher"
  },
  {
    "date": "2026-10-12",
    "tag": "代码质量",
    "title": "Dependabot 支持匿名组织级 registry：私有依赖更新无需暴露凭证",
    "summary": "GitHub 10 月 12 日推出 anonymous organization-level registries for Dependabot：组织级别的 registry 配置可以匿名访问，Dependabot 更新私有依赖时无需在仓库中暴露凭证。",
    "why": "过去 Dependabot 访问私有 registry 需要在每个仓库配置密钥，管理繁琐且有泄露风险；组织级匿名 registry 一次配置、全组织复用，且不暴露凭证。新手要注意：匿名访问意味着 registry 本身需要支持匿名读取；这适用于内部只读 registry，不适合需要写权限的场景；配置在组织级别，仓库级设置会被覆盖。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：Dependabot 私有依赖管理：从仓库密钥到组织级 registry"
  },
  {
    "date": "2026-10-19",
    "tag": "AI 编程",
    "title": "预警：10 月 19 日将弃用一批 Copilot 模型，需提前迁移",
    "summary": "GitHub 9 月 18 日预告：10 月 19 日将在所有 Copilot 体验（Chat、inline edits、ask and agent modes、code completions）中弃用一批模型，具体模型和替代方案见官方 deprecation 列表。",
    "why": "模型弃用是持续进行的，如果硬编码了模型名称或依赖特定模型行为，弃用后会自动切换或报错。提前检查可以避免突然的行为变化。新手要注意：在 10 月 19 日前检查 Copilot 配置中的模型选择；如果用了即将弃用的模型，切换到官方建议的替代模型；API 调用中硬编码模型名的也要同步更新。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-18-upcoming-deprecation-of-selected-github-copilot-models-in-mid-october/",
    "articleIdea": "候选：Copilot 模型弃用迁移检查清单"
  },
  {
    "date": "2026-10-12",
    "tag": "AI 编程",
    "title": "GPT-6.1 Sol 新增 Ultrafast 模式：Pro 500 美元计划可加速 token 生成",
    "summary": "OpenAI 为 GPT-6.1 Sol 在 Codex 和 ChatGPT Work 中引入 Ultrafast 模式，加速该模型的 token 生成速度。Ultrafast 适用于 Pro 500 美元计划及符合条件的 Enterprise 和 Edu 计划，企业访问由管理员控制。",
    "why": "对长时间运行的 agentic 任务，生成速度直接影响等待时间；Ultrafast 模式让高付费用户获得更快的响应。新手要注意：仅限 Pro 500 美元计划（不是普通 Pro 20 美元），Enterprise/Edu 需管理员开通；加速可能影响输出质量或稳定性，关键任务建议对比测试；这是付费功能，不影响免费用户。",
    "sourceLabel": "OpenAI Release Notes",
    "sourceUrl": "https://www.yet-another-changelog.ai/",
    "articleIdea": "候选：GPT-6.1 Sol 模式选择：标准 vs Ultrafast"
  },
  {
    "date": "2026-10-07",
    "tag": "AI 编程",
    "title": "Claude Haiku 5.5 发布：5.5 家族三档齐全，最便宜、最快、能力最强的小模型",
    "summary": "Anthropic 10 月 7 日发布 Claude Haiku 5.5，是 Claude 5.5 家族的第三个模型，定位为“最便宜、最快、能力最强的小模型”，面向高容量、成本敏感的任务。至此 5.5 家族形成 Haiku（快省）、Sonnet（日常）、Opus（攻坚）三档。",
    "why": "5.5 家族三档齐全后，按任务复杂度选模型的空间更大：简单补全、批量处理、高频调用用 Haiku 能显著降本，常规开发用 Sonnet，复杂任务才上 Opus。新手要注意：Haiku 虽快省，但在复杂推理和长上下文任务上仍不如 Sonnet/Opus，不要为了省钱在关键任务上用错档位；具体上下文窗口、输出上限和价格以官方模型页为准，上线后应在自己的任务上验证质量再设为默认。",
    "sourceLabel": "Anthropic Release Notes",
    "sourceUrl": "https://support.claude.com/en/articles/12138966-release-notes",
    "articleIdea": "已扩写：Claude 5.5 家族完整选型：Haiku、Sonnet、Opus 三档按任务分配"
  },
  {
    "date": "2026-10-07",
    "tag": "AI 编程",
    "title": "Copilot 本地沙箱正式可用（GA）：MXC 驱动跨平台，包含在 Copilot 内无额外费用",
    "summary": "GitHub 10 月 7 日宣布本地沙箱正式可用（GA），覆盖 Copilot CLI、Copilot app 和使用 Agent Host 的 VS Code 会话。由 Microsoft eXecution Container（MXC）驱动，把统一沙箱策略翻译成 Windows/macOS/Linux 原生系统控制；包含在 GitHub Copilot 内无额外费用，企业托管设置可强制启用沙箱并执行开发者无法放宽的策略。",
    "why": "从 public preview 到 GA，本地沙箱从“可以试用”变成“可以放心依赖”，且企业可以强制启用，这对让 Agent 在本地跑命令的团队是关键安全基础设施。新手要注意：GA 后行为和配置可能与 preview 期有差异，升级后重新核对策略；沙箱限制的是工具执行（文件/网络/凭证），与用哪个模型无关；即使沙箱开启，高影响操作仍建议保留人工确认。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-07-local-sandboxing-for-github-copilot-now-generally-available/",
    "articleIdea": "已扩写：Copilot 本地沙箱 GA 升级指南：从 preview 到正式可用的配置与验证"
  },
  {
    "date": "2026-10-06",
    "tag": "效率工具",
    "title": "Stacked pull requests 正式可用：把大改动拆成多个有依赖关系的 PR 依次合并",
    "summary": "GitHub 10 月 6 日宣布 Stacked pull requests（堆叠 PR）正式可用（GA）：可以创建多个有依赖关系的 PR，每个 PR 基于前一个，按顺序审查和合并，把大改动拆成可独立评审的小块。",
    "why": "大改动塞进一个 PR 是审查质量差的常见原因——改动太多看不过来。堆叠 PR 让你把大功能拆成有依赖的小 PR，每个都能独立审查、独立 CI，又能保持整体推进顺序。新手要注意：堆叠 PR 的 rebase 和合并顺序需要小心，合并底层 PR 后上层 PR 要及时更新；适合大型重构和多阶段功能，小改动不必强行堆叠。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "已扩写：Stacked PR 工作流：把大改动拆成可审查的依赖链"
  },
  {
    "date": "2026-10-07",
    "tag": "代码质量",
    "title": "GitHub 推出泄露密钥检测专用模型，提升 secret scanning 准确率",
    "summary": "GitHub 10 月 7 日推出用于泄露密钥检测的专用模型（purpose-built model for leaked secret detection），提升 secret scanning 对各类密钥的识别准确率。",
    "why": "密钥泄露是最常见也最危险的安全问题之一，传统规则匹配容易漏报或误报，专用模型能更好地识别格式多变的密钥。新手要注意：检测到密钥后要立即轮换（而不只是删除），因为密钥可能已经被爬虫获取；在 CI 中启用 push protection 可以在提交时就拦截，比事后检测更有效。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：密钥泄露应急处理：从检测到轮换的标准流程"
  },
  {
    "date": "2026-10-05",
    "tag": "代码质量",
    "title": "Secret scanning 新增 Lovable、Supabase 等服务的密钥检测器",
    "summary": "GitHub 10 月 5 日为 secret scanning 新增多个服务的密钥检测器，包括 Lovable、Supabase 等流行开发平台。",
    "why": "低代码和 BaaS 平台（Lovable、Supabase 等）的密钥越来越常见地出现在代码里，新增检测器能覆盖这些新兴平台。新手要注意：用这些平台时，密钥应放在环境变量或 secrets 管理中，不要硬编码到前端代码或公开仓库；即使是测试项目的密钥也要妥善处理，避免被滥用产生费用。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：低代码/BaaS 平台密钥管理清单"
  },
  {
    "date": "2026-10-06",
    "tag": "AI 编程",
    "title": "Claude Models API 新增 capabilities.server_tools：可查询模型是否支持网页搜索和代码执行",
    "summary": "Anthropic 10 月 6 日在 Models API 中新增 capabilities.server_tools 字段，GET /v1/models 和 GET /v1/models/{model_id} 现在会报告每个模型是否接受网页搜索（web search）和代码执行（code execution）工具。",
    "why": "过去开发者要靠记忆或文档判断某个模型支不支持特定工具，现在可以通过 API 动态查询，在多模型路由和工具调用场景下更可靠。新手要注意：这是元数据查询，不代表工具一定可用（还受账户权限和配置影响）；在构建多模型应用时，应在运行时检查能力再决定是否调用工具，避免对不支持的模型发起无效请求。",
    "sourceLabel": "Claude Platform Release Notes",
    "sourceUrl": "https://platform.claude.com/docs/en/release-notes/overview",
    "articleIdea": "候选：多模型应用的能力探测与降级策略"
  },
  {
    "date": "2026-10-06",
    "tag": "AI 终端",
    "title": "Codex CLI 0.160.1：修复 Windows 远程 MCP 服务器环境变量丢失问题",
    "summary": "OpenAI 10 月 6 日发布 Codex CLI 0.160.1：在使用显式配置的远程环境变量启动远程 stdio MCP 服务器时，保留 SYSTEMROOT、TEMP、TMP 环境变量，让 Unix 主机能保留 Windows 执行器的启动环境。",
    "why": "这是一个针对性的稳定性修复，解决 Windows 用户通过远程 MCP 连接时环境变量丢失导致服务器启动失败的问题。Windows 远程开发场景的用户升级后应验证 MCP 连接是否恢复正常。新手要注意：小版本补丁虽不引入新功能，但修复的问题可能正好影响你的工作流，定期升级稳定版是好习惯；升级前确认配置兼容性。",
    "sourceLabel": "AgentUpdate.ai / Codex CLI",
    "sourceUrl": "https://agentupdate.ai/releases/openai-codex",
    "articleIdea": "候选：远程 MCP 服务器配置与排错清单"
  },
  {
    "date": "2026-10-06",
    "tag": "AI 编程",
    "title": "Vercel AI Gateway 新增 OpenAI Decisions API、Nano Banana 2.1、Mistral Large 4",
    "summary": "Vercel AI Gateway 近期新增多个模型和 API：OpenAI Decisions API（决策模型）、Nano Banana 2.1（图像生成/编辑）、Mistral Large 4，均可通过一个 API key 调用，无需单独注册提供商账户，自带花费追踪和请求追踪。",
    "why": "AI Gateway 把多家模型统一到一个入口，新增决策模型和图像模型后，开发者可以在一个平台上同时调用文本、决策、图像能力，减少多供应商管理成本。新手要注意：通过网关调用时计费和限流以网关为准，与直接调用提供商可能不同；图像生成和决策模型的能力边界要对照文档，不要假设与原平台完全一致。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "候选：AI Gateway 多模型统一调用入门"
  },
  {
    "date": "2026-10-06",
    "tag": "云端部署",
    "title": "Cloudflare AI Gateway 标准化提供商凭证错误响应，POST /ai/run 返回一致格式",
    "summary": "Cloudflare 10 月 6 日标准化 AI Gateway 中提供商凭证被拒绝时的错误响应：POST /ai/run 在 AI 提供商拒绝凭证时返回一致的错误格式，便于应用统一处理。",
    "why": "过去不同提供商的凭证错误格式各异，应用要写多套处理逻辑；标准化后可以用统一的错误处理代码，减少集成复杂度。新手要注意：凭证错误通常意味着 API key 无效、过期或无权限，收到这类错误应先核对 key 和账户权限，而不是重试；在网关层统一处理错误后，仍要在应用层给用户清晰提示。",
    "sourceLabel": "Cloudflare Docs Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/product-group/ai/",
    "articleIdea": "候选：AI API 错误处理与凭证管理实践"
  },
  {
    "date": "2026-10-06",
    "tag": "AI 编程",
    "title": "Copilot 用量指标修复：更新 IDE 以恢复 agent activity 统计",
    "summary": "GitHub 10 月 6 日提醒用户更新 IDE 以恢复 Copilot 用量指标中的 agent activity 统计：agent 活动（如代码行数分解）来自各 IDE 发送的遥测，旧版本可能导致数据缺失，GitHub 服务端数据能显示谁活跃但看不到具体活动类型。",
    "why": "如果团队依赖 Copilot 用量指标评估使用情况，旧 IDE 会导致 agent 活动数据不准，影响决策。新手要注意：用量指标分服务端（可靠但粗粒度）和 IDE 遥测（细粒度但依赖版本），看到数据异常时先检查 IDE 版本；企业管理员应提示团队及时更新，避免基于不完整数据做判断。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-06-update-your-ide-to-restore-agent-activity-in-copilot-usage-metrics/",
    "articleIdea": "候选：AI 工具用量指标的口径与数据质量核对"
  },
  {
    "date": "2026-10-02",
    "tag": "代码质量",
    "title": "Copilot 代码审查支持 REST/GraphQL API，Balanced 成为默认审查级别",
    "summary": "GitHub 10 月 2 日宣布：现在可以通过 REST 和 GraphQL API 请求 Copilot 代码审查，并为每次请求设置审查 effort 级别；Balanced 同时成为默认审查级别（9 月 28 日生效）。面向 Pro、Pro+、Max、Business、Enterprise 计划正式可用。",
    "why": "API 支持意味着可以把 Copilot 审查接进团队已有的脚本、CI 和内部工具，审查不再只能从网页手动发起，自动化程度更高。默认级别从 Lite 升到 Balanced，审查更全面，但每次消耗也更高，简单改动可能偏重。新手要注意：显式选过 Lite 的设置会被保留；可以在企业/组织/仓库/个人各级设置并逐级覆盖，建议关键仓库用 Balanced、日常低风险改动按需用 Lite 控制成本。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-02-copilot-code-review-api-support-and-new-default-effort-level/",
    "articleIdea": "已扩写：Copilot 代码审查 API 集成指南：把自动审查接进脚本与 CI"
  },
  {
    "date": "2026-10-02",
    "tag": "AI 编程",
    "title": "Copilot 一批模型正式弃用：Gemini 3.5/3.6 Flash、Kimi K2.7 Code、Claude Opus 4.7 等",
    "summary": "GitHub 10 月 2 日起在所有 Copilot 体验（Chat、内联编辑、ask/agent 模式、代码补全）中弃用一批模型，包括 Gemini 3.5 Flash、Gemini 3.6 Flash（替代为 Gemini 3.8 Flash）、Kimi K2.7 Code（替代为 Kimi K3）、Claude Opus 4.7（替代为 Claude Opus 5）等。",
    "why": "如果你在自定义指令、脚本或团队默认配置里写死了这些模型名，弃用后会报模型不可用或静默回退，需要主动迁移。新手要建立习惯：不要在多处硬编码模型名，关注弃用公告，提前在替代模型上验证质量；模型选择器里找不到旧模型时，按官方建议的替代切换。另有一批模型计划 10 月 19 日弃用，应一并排查。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-10-02-selected-models-in-github-copilot-deprecated/",
    "articleIdea": "已扩写：模型弃用迁移与 auto mode 安全分类器：少踩坑、少花钱"
  },
  {
    "date": "2026-10-02",
    "tag": "AI 编程",
    "title": "Cloudflare 开源 Clef 决策模型：Workers AI 团队首个自研模型，含 clef 与 clef-flash",
    "summary": "Cloudflare 10 月 2 日在 Workers AI 上线首个由其 Workers AI 团队自研并开源的决策模型 @cf/cloudflare/clef 与 @cf/cloudflare/clef-flash，属于决策模型（decision model），与 Typesafe 等模型同家族。",
    "why": "决策模型专注把任务结构化、做判断和路由（如决定下一步动作、分类意图、选择工具），是构建 Agent 和自动化流程的关键组件，且由平台自研开源、可在边缘就近调用，延迟和成本有优势。新手要注意：决策模型不是通用写作/编码模型，用途更聚焦，应在其擅长的判断类任务上使用；开源后可以查看和自托管，但要对照模型卡了解能力边界和评测口径，不要只凭名字假设能力。",
    "sourceLabel": "Cloudflare Docs Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：用决策模型构建 Agent 路由：Clef 与通用模型的分工"
  },
  {
    "date": "2026-10-01",
    "tag": "AI 终端",
    "title": "Copilot CLI 与 app 推出 Dynamic workflows，CLI 1.0.91 改进超时清理与 Windows 登录",
    "summary": "GitHub 10 月 1 日在 Copilot CLI 和 Copilot app 推出 Dynamic workflows；同日 Copilot CLI 1.0.91 发布：内部 git 命令超时时会清理其启动的进程，避免慢的仓库状态检查留下进程占用内存；Windows 下受 Microsoft Entra ID 保护的远程 MCP 服务器可通过系统认证代理（WAM）登录（通常无提示）；/sandbox 配置对话框会显示沙箱设置在 settings 中的存储位置。",
    "why": "Dynamic workflows 让 CLI/app 能更灵活地组织动态任务流程，配合 Agent 使用更顺手；进程超时清理解决了长期存在的“僵尸进程吃内存”问题，Windows WAM 登录则减少了 MCP 认证的打断。新手升级后要注意：沙箱配置现在能看到具体存储位置，便于排查“为什么这条策略生效/不生效”；企业环境下实际策略可能被托管设置收紧。",
    "sourceLabel": "GitHub Changelog / Copilot CLI",
    "sourceUrl": "http://raw.githubusercontent.com/github/copilot-cli/HEAD/changelog.md",
    "articleIdea": "候选：Dynamic workflows 与 MCP 认证的本地配置实践"
  },
  {
    "date": "2026-09-30",
    "tag": "AI 终端",
    "title": "Claude Code 2.1.286：auto mode 安全分类器移到服务器端且不再单独计费",
    "summary": "Claude Code v2.1.286（9 月 30 日）把 auto mode 的安全分类器移到服务器端、不再单独计费：检查随会话自身的模型请求一起进行，默认在 Enterprise、Claude API、Bedrock、Agent Platform 和 Foundry 上开启；若网关重写请求会回退到计费的分类器请求，可用 CLAUDE_CODE_AUTO_MODE_SERVER=0 关闭。",
    "why": "auto mode 靠安全分类器判断动作风险，过去这部分可能单独计费、增加开销，现在搭车在主请求里且默认对企业/API 用户免费，既省钱又减少延迟。新手要理解：用了会重写请求的网关/代理时，可能触发回退导致重新计费；如果出于合规要本地分类，可用环境变量关闭服务器端。升级后应确认分类器在自己的接入方式下是否真的免费且生效。",
    "sourceLabel": "AI/TLDR",
    "sourceUrl": "https://ai-tldr.dev/tools/claude-code/",
    "articleIdea": "已扩写：模型弃用迁移与 auto mode 安全分类器：少踩坑、少花钱"
  },
  {
    "date": "2026-10-02",
    "tag": "代码质量",
    "title": "仓库安全公告支持保密评论，安全公告评论 API 进入 public preview",
    "summary": "GitHub 10 月 2 日为仓库安全公告（repository security advisories）推出保密评论（confidential comments），安全公告评论 API 同步进入 public preview。",
    "why": "漏洞协调过程中，维护者和报告者往往需要私下沟通细节，保密评论让这些讨论留在安全公告内、不公开暴露，协作更完整，API 则支持把协调流程接入工具。新手要理解：安全公告里的讨论可能包含未公开漏洞细节，应严格控制可见范围，不要把保密内容复制到公开 issue；通过 API 处理时注意权限和审计。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/type/new-releases/",
    "articleIdea": "候选：私密漏洞协调流程：从报告到公告的协作清单"
  },
  {
    "date": "2026-10-01",
    "tag": "代码质量",
    "title": "私密漏洞报告支持结构化表单",
    "summary": "GitHub 10 月 1 日为私密漏洞报告（private vulnerability reports）推出结构化表单（structured forms）。",
    "why": "过去漏洞报告质量参差不齐，维护者常因缺少复现步骤、影响范围等关键信息而反复追问；结构化表单引导报告者填全必要字段，提高报告可用性、缩短响应时间。新手站长开启私密报告后，应定制表单字段（复现步骤、环境、影响、建议），并在收到报告后按流程确认、评估、协调，避免漏洞细节在公开渠道泄露。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/type/new-releases/",
    "articleIdea": "候选：开源项目接收和处理私密漏洞报告的标准流程"
  },
  {
    "date": "2026-10-02",
    "tag": "效率工具",
    "title": "Cloudflare AI Gateway User Insights：识别模型过度使用，给出潜在节省建议",
    "summary": "Cloudflare AI Gateway 推出 User Insights：展示用户和 Agent 如何使用 AI，按任务对会话分组、跟踪对话轮次，比较模型与任务的匹配度及成本延迟；Potential Savings 视图高亮那些可以用更快或更便宜模型完成、而不降低质量的请求，所有 AI Gateway 客户免费。",
    "why": "很多团队“默认上最强模型”，在简单任务上浪费大量费用。User Insights 用实际流量数据告诉你哪些请求模型能力过剩、可以降级，把降本从“凭感觉”变成“看数据”。新手要注意：建议是基于平台信号的参考，降级前仍要在真实任务上验证质量；这些信号与 Auto Router 自动选模型所用的一致，可先人工核对再考虑自动化。",
    "sourceLabel": "Cloudflare Docs Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：用网关数据做模型降本：从洞察到验证的流程"
  },
  {
    "date": "2026-10-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot 支持 computer use：可直接操作桌面应用，跨程序完成任务",
    "summary": "GitHub 10 月 1 日宣布 Copilot 现在可以通过 computer use 与桌面应用交互：不再只在编辑器或聊天里给建议，而是能像人一样操作桌面客户端程序，跨多个应用完成任务。",
    "why": "这标志着 Copilot 从“写代码/给建议”走向“直接动手操作软件”，把重复性的跨程序操作（如在不同工具间搬运数据、走一遍桌面端流程）自动化。新手要注意：computer use 让 Agent 拥有了实际操作桌面的能力，应配合本地沙箱和权限确认使用，先在非关键任务上观察它的操作是否准确，避免它误点、误提交或改动不该动的设置；操作结果要逐步核对，不能完全放手。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026/",
    "articleIdea": "已扩写：Copilot computer use 上手：让 Agent 安全操作桌面应用"
  },
  {
    "date": "2026-09-30",
    "tag": "AI 终端",
    "title": "OpenAI DevDay 2026：Codex CLI 大改版（新外观+新能力），并推出云端运行的 Codex Cloud",
    "summary": "9 月 29 日 OpenAI DevDay 上，Codex CLI 迎来重大刷新：全新界面和一批强大新能力，同时推出 Codex Cloud，让 Codex 可以在云端环境运行，不必局限在本地终端。",
    "why": "这是本周开发者工具领域最大的事件：本地 CLI 与云端环境打通后，长任务可以放到云端跑、本地关机也不中断，团队也能共享一致的 Codex 环境。新手要理解本地与云端的取舍：本地适合快速、涉及本机文件的任务，云端适合长时、并行、需要隔离环境的任务；刚发布时要关注云端环境的配置、额度和数据边界，不要一上来就把敏感项目放上去。",
    "sourceLabel": "OpenAI DevDay / GIGAZINE",
    "sourceUrl": "https://gigazine.net/gsc_news/en/20260930-openai-codex-cli-cloud/",
    "articleIdea": "已扩写：DevDay 实战：GPT-6.1 Sol、instant interrupt 与 Codex Cloud 成本效率指南"
  },
  {
    "date": "2026-09-29",
    "tag": "AI 编程",
    "title": "GPT-6.1 Sol 上线 Copilot：多步编码更强，完成同样任务用的 token 和步骤明显更少",
    "summary": "GitHub 9 月 29 日宣布 GPT-6.1 Sol 可用，面向 agentic 编码和终端工作流，多步编码表现强、token 使用高效。早期测试中它能可靠完成任务，且比 GPT-6、GPT-5.6 家族的早期模型明显用更少的 token 和步骤，可在模型选择器中选择。",
    "why": "“用更少 token、更少步骤完成任务”直接等于更省钱、更少出错环节，尤其适合需要多轮工具调用的 agentic 任务——步骤越少，中途跑偏的概率越低。新手要注意：官方的“更少 token”是早期测试结论，应在自己的真实任务上对比质量和花费，再决定是否设为默认；模型刚上线时稳定性可能波动，关键任务先观察。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-29-gpt-6-1-sol-in-github-copilot/",
    "articleIdea": "已扩写：DevDay 实战：GPT-6.1 Sol、instant interrupt 与 Codex Cloud 成本效率指南"
  },
  {
    "date": "2026-09-29",
    "tag": "AI 终端",
    "title": "Codex CLI 0.159.0：新增 instant interrupt，模型响应或长任务中途可用新输入转向",
    "summary": "OpenAI 9 月 29 日发布 Codex CLI 0.159.0：新增可选 instant_interrupt 设置，开启后在模型响应或长时间 code-mode 调用过程中，新输入可以即时打断并引导 Codex；还带来紧凑欢迎屏、更丰富的 Mermaid 流程图，.aws 目录默认受保护，Windows 下 MCP 服务器不再弹出多余控制台窗口。",
    "why": "Agent 一旦理解错方向，过去只能等它把一大段跑完再纠正，浪费 token 和时间；instant interrupt 让你在发现跑偏的第一时间就介入，是控制长任务成本和质量的重要能力。新手要注意它是 opt-in（需手动开启），开启后熟悉打断的时机；.aws 目录默认保护则减少了云凭证被误读的风险。",
    "sourceLabel": "AI/TLDR",
    "sourceUrl": "https://ai-tldr.dev/releases/openai-codex-cli-0-159/",
    "articleIdea": "已扩写：DevDay 实战：GPT-6.1 Sol、instant interrupt 与 Codex Cloud 成本效率指南"
  },
  {
    "date": "2026-09-28",
    "tag": "AI 编程",
    "title": "Claude Sonnet 5.5 发布：5.5 家族第二个模型，Opus 5.5 更快、更低成本的补充",
    "summary": "Anthropic 9 月 28 日发布 Claude Sonnet 5.5（claude-sonnet-5-5），是 Claude 5.5 家族的第二个模型，作为 Opus 5.5 更快、更低成本的补充，已上线 Claude API、Amazon Bedrock、AWS、Google Cloud 和 Microsoft Foundry，同日进入 GitHub Copilot。",
    "why": "5.5 家族至此形成“Opus 攻坚、Sonnet 日常”的梯度：大多数常规任务用 Sonnet 5.5 就能获得接近的能力，同时更快更便宜，把 Opus 留给真正复杂的任务。新手要避免“只用最强模型”或“只用最便宜模型”两个极端，按任务复杂度在两者间切换；具体上下文窗口、输出上限和价格以官方模型页为准。",
    "sourceLabel": "Anthropic Release Notes",
    "sourceUrl": "https://support.claude.com/en/articles/12138966-release-notes",
    "articleIdea": "已扩写：Claude 5.5 家族模型搭配：Sonnet 5.5 与 Opus 5.5 按任务选型"
  },
  {
    "date": "2026-09-25",
    "tag": "效率工具",
    "title": "微软发布新版 Copilot 超级应用：Home/Code/Autopilot 三合一，聊天、编程、智能体集中到同一界面",
    "summary": "微软 9 月 25 日发布新版 Copilot 超级应用，把聊天、编程、智能体三类能力集中到同一界面，分为 Home、Code、Autopilot 三个标签页：Home 整合 Chat 和 Cowork，Code 底层与 GitHub Copilot 同源、可用自然语言搭建方案，Autopilot 是常驻主动的智能体。",
    "why": "这代表消费端/办公端 Copilot 与开发者技术栈进一步打通，不会写代码的人也能用自然语言做应用和仪表盘，开发者则能在同一入口衔接专业工具。新手要注意：Code 模块做低代码/原型很快，但生成的方案要检查可维护性和安全性，不能直接用于关键生产；Autopilot 这类常驻智能体应明确其权限边界，避免它在你不在时执行高影响操作。",
    "sourceLabel": "新浪科技 / IT之家",
    "sourceUrl": "https://finance.sina.com.cn/tech/digi/2026-09-25/doc-initaait7614237.shtml",
    "articleIdea": "候选：自然语言搭应用的验收清单：低代码原型到可用产品"
  },
  {
    "date": "2026-10-01",
    "tag": "云端部署",
    "title": "Cloudflare Basin 正式可用：开放的无服务器数据平台",
    "summary": "Cloudflare 10 月 1 日宣布 Basin 正式可用（GA），定位为一个开放、无服务器的数据平台。",
    "why": "无服务器数据平台降低了搭建数据管道和存储后端的门槛，与 Workers 生态结合可以快速构建数据驱动应用，不必自己运维数据库基础设施。新手要注意：GA 前的预览行为可能与正式版有差异，接入前应确认计费方式、数据模型和与现有存储（D1/R2/KV）的分工，避免重复建设；“开放”意味着要额外关注访问控制，避免数据暴露。",
    "sourceLabel": "Cloudflare Docs / Blog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：无服务器数据平台选型：Basin/D1/R2/KV 分工"
  },
  {
    "date": "2026-09-29",
    "tag": "云端部署",
    "title": "Cloudflare 推出 Threat Signals：自动解析开源威胁情报并连接 WAF，对所有账户免费",
    "summary": "Cloudflare 9 月 29 日把 Cloudforce One 威胁事件平台开放给所有账户，并推出 Threat Signals：自动解析开源威胁报告、提取结构化指标（IOC），并把威胁上下文直接关联到你的 WAF 规则。",
    "why": "过去威胁情报主要面向专业安全团队，现在每个账户都能免费获得“情报 → 指标 → 防护规则”的自动化闭环，新手站长也能让防护跟上最新公开威胁。新手要注意：自动生成的规则上线前先以观察/日志模式验证是否误拦截正常流量；开源情报质量参差，应把它作为多层防护的一层，而非替代应用自身的安全措施。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/tag/agents/",
    "articleIdea": "候选：把开源威胁情报接入 WAF 的配置与误报排查"
  },
  {
    "date": "2026-09-30",
    "tag": "AI 编程",
    "title": "HydraFusion 进入 VS Code 和 Copilot app",
    "summary": "GitHub 9 月 30 日宣布 HydraFusion 在 VS Code 和 GitHub Copilot app 中可用。",
    "why": "新模型/能力持续进入开发者日常使用的编辑器和 app，用户无需切换工具即可体验。新手要注意：刚接入的能力在不同入口（VS Code、app、CLI）的功能和配置可能不一致，使用前确认自己的计划和入口是否支持，并在真实任务上评估其表现，而不是只看发布宣传。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026/",
    "articleIdea": "候选：编辑器内多模型能力的选择与对比方法"
  },
  {
    "date": "2026-10-01",
    "tag": "云端部署",
    "title": "Cloudflare Web Crypto 增加 ML-KEM 和 ML-DSA：后量子密钥封装与数字签名落地",
    "summary": "Cloudflare 10 月 1 日在 Web Crypto 中加入对 ML-KEM（后量子密钥封装机制）和 ML-DSA（后量子数字签名算法）的支持。",
    "why": "量子计算威胁下，今天加密传输的数据可能被“先收集、后解密”，后量子算法的落地让应用可以提前迁移到抗量子的密钥交换和签名。新手要理解：这是面向未来的加密升级，普通应用短期不必急于全面改造，但涉及长期保密数据（如医疗、身份、长期密钥）的系统应关注迁移路径；新算法的浏览器/客户端兼容性需要验证，通常采用“经典+后量子”混合方案过渡。",
    "sourceLabel": "Cloudflare Docs Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：后量子加密迁移入门：混合密钥交换与兼容性"
  },
  {
    "date": "2026-09-24",
    "tag": "AI 编程",
    "title": "Copilot Business/Enterprise 功能默认启用新策略，高影响操作要求在场证明（proof of presence）",
    "summary": "GitHub 9 月 24 日为 Copilot Business 和 Enterprise 引入功能默认启用的全局默认策略；同日推出对高影响操作要求 proof of presence（在场证明），即执行敏感操作时需要确认操作者真实在场。",
    "why": "默认启用让企业新成员开箱获得 Copilot 能力、降低推广成本，而在场证明则防止 Agent 或自动化流程在无人确认的情况下执行高风险动作，二者分别解决“用起来”和“管得住”。管理员要注意：默认启用会增加使用量和费用，应配合预算和用量监控；高影响操作清单和确认方式要明确，既不能让确认流于形式，也不要过度打断正常工作。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026/",
    "articleIdea": "候选：企业 Copilot 默认启用与高风险操作审批策略"
  },
  {
    "date": "2026-09-30",
    "tag": "云端部署",
    "title": "Vercel CDN 不再缓存带 Vary: Cookie 的响应，Edge Requests 更名为 CDN Requests",
    "summary": "Vercel 9 月 30 日宣布 CDN 不再存储 Vary 头包含 Cookie 的响应（仍正常提供，但不写缓存，返回 x-vercel-cache: MISS）；同时把 Edge Requests 指标更名为 CDN Requests，定价、限额和计量方式不变。",
    "why": "带 Cookie 的响应往往是用户私有的，缓存它们有误把 A 用户内容给 B 用户的风险，Vercel 直接不缓存是更安全的默认。新手要注意：如果你的页面依赖 CDN 缓存又带 Cookie，此改动会让命中率下降、回源增加，应把公开静态内容与带 Cookie 的私有响应分开；更名只影响指标名称，账单口径不变，但监控看板和告警里的旧名称要更新。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "候选：CDN 缓存与 Cookie 私有内容的隔离实践"
  },
  {
    "date": "2026-09-24",
    "tag": "云端部署",
    "title": "Cloudflare 修复 Containers 跨租户数据暴露漏洞：残留磁盘数据可能泄露前一个工作负载",
    "summary": "Cloudflare 9 月 24 日披露，外部安全研究员在 Containers 产品中发现一个跨租户数据暴露漏洞：容器实例可能在磁盘上残留前一个工作负载的数据，新实例在特定条件下能读到这些残留内容。Cloudflare 说明了漏洞原理、调查过程，并已完成修复。",
    "why": "这是多租户云环境最敏感的问题之一——你以为自己拿到的是干净的容器，实际可能读到别人残留的数据，反之亦然。新手要理解：共享基础设施上的“隔离”不是绝对的，敏感数据在容器停止后要主动清理（擦除临时文件、不把密钥写磁盘），并关注云厂商的安全公告确认自己是否受影响。修复后仍建议：不在容器里持久化高敏感数据、依赖云厂商密钥管理而非本地文件、定期审计容器镜像和存储卷。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "候选：容器与 Serverless 多租户环境的数据残留与清理清单"
  },
  {
    "date": "2026-09-23",
    "tag": "AI 编程",
    "title": "GitHub Copilot app 推出本地沙箱（public preview）：按项目限制文件、网络和凭证访问",
    "summary": "GitHub 9 月 23 日在 Copilot app 推出本地沙箱（public preview）：为本地仓库和工作树会话按项目配置沙箱，包括文件系统（额外读写/只读/拒绝目录）、网络（外网和本地网络）、凭证（Git HTTPS 和 GitHub CLI 凭证）。默认关闭，可在项目设置开启 Sandbox new sessions，或在活动会话用 /sandbox on。若操作系统无法执行所请求的策略，沙箱 shell 会直接报错而不是无沙箱运行。",
    "why": "这是“AI Agent 在你机器上跑命令”的关键安全护栏：即使 Agent 误执行了危险命令，沙箱也能把它限制在允许的文件、网络和凭证范围内。fail closed（无法隔离就拒绝运行）的设计尤其重要，不会悄悄裸奔。新手要注意沙箱默认关闭，需要主动开启；配置太严会让正常任务失败，太松又失去保护意义，建议从最小权限开始，按任务需要逐步放开。不适用于云沙箱和远程主机会话。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-23-local-sandboxing-in-the-github-copilot-app/",
    "articleIdea": "已扩写：Copilot app 本地沙箱配置指南：文件、网络与凭证的最小权限设置"
  },
  {
    "date": "2026-09-23",
    "tag": "代码质量",
    "title": "Copilot 代码审查配置扩展到所有计划：个人自动审查设置页 + 企业默认审查级别",
    "summary": "GitHub 9 月 23 日将 Copilot 代码审查配置扩展为正式可用：所有 Copilot 计划（含 Business/Enterprise）都有专门的个人代码审查设置页，可开启自动审查（创建 PR、共同创作、移出 draft 时触发）、新推送和 draft PR 的自动审查，并设置默认审查级别（Lite/Balanced）。企业管理员可为整个企业设置一个默认审查级别，组织和仓库仍可覆盖。",
    "why": "之前个人审查设置只在 Pro/Pro+/Max 上有且只有一个开关，现在把“什么时候自动审、用什么级别审”细化了，Business/Enterprise 用户也能自助配置。新手要理解 Lite 和 Balanced 的取舍：Lite 便宜快、适合日常，Balanced 更全面、适合关键改动；自动审查能保证每个 PR 都过一遍，但不代表可以不看结果。企业默认级别能统一质量底线，建议关键仓库强制 Balanced。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-23-copilot-code-review-more-ways-to-request-and-configure-reviews/",
    "articleIdea": "候选：团队 Copilot 代码审查策略：自动触发、级别选择与企业默认值"
  },
  {
    "date": "2026-09-22",
    "tag": "AI 编程",
    "title": "Claude Opus 5.5 发布：5.5 家族首个模型，Fable 5.1 水平，比 Opus 5 便宜 40%",
    "summary": "Anthropic 9 月 22 日发布 Claude Opus 5.5（claude-opus-5-5），是新 Claude 5.5 家族的首个模型，面向长时运行的 agentic 编程和知识工作。官方称其在大多数任务上达到 Claude Fable 5.1 水平，运行成本比 Opus 5 低 40%；默认 1M token 上下文窗口、最大 128k token 输出，支持 adaptive thinking。同日上线 GitHub Copilot 和 Vercel AI Gateway。",
    "why": "Opus 5.5 把“顶级能力”和“更低价格”结合，且 1M 上下文适合大型代码库理解、长文档分析和多轮 agentic 任务，对需要强模型但又被 Opus 价格劝退的开发者是好消息。新手要注意：1M 上下文不等于要塞满，长输入仍按 token 计费，成本可能不低；128k 输出适合大改动生成，但要分段验证。建议先在需要长上下文的任务上和旧模型对比质量与花费，再决定默认使用。",
    "sourceLabel": "Anthropic Release Notes",
    "sourceUrl": "https://support.claude.com/en/articles/12138966-release-notes",
    "articleIdea": "已扩写：Claude Opus 5.5 上手指南：1M 长上下文、agentic 任务与成本优化"
  },
  {
    "date": "2026-09-22",
    "tag": "AI 编程",
    "title": "OpenAI GPT-6 Sol 与 GPT-6 Luna 上线 Copilot：GPT-6 家族中最快、成本最低的选项",
    "summary": "GitHub 9 月 22 日宣布 OpenAI GPT-6 Sol 和 GPT-6 Luna 在 Copilot 可用，是 GPT-6 家族中面向更快任务和最低成本的模型，按 usage-based billing 计费。Codex CLI 随后在 v0.156.1（9/23）把这两个模型引入稳定版，可在 /model 选择器中找到。Vercel AI Gateway 也已支持。",
    "why": "GPT-6 家族补齐了“快速低价”档位，和最强模型形成梯度：日常简单任务用 Sol/Luna 控制成本，复杂任务再用 Astra 等强模型。新手要避免两个极端：全用强模型浪费额度，或全用低价模型在复杂任务上质量不足。建议按任务复杂度选择，并在真实任务上验证低价模型的质量是否达标；模型刚上线时稳定性可能波动，重要任务先观察一段时间。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-22-openais-gpt-6-sol-and-gpt-6-luna-now-available/",
    "articleIdea": "候选：GPT-6 家族模型怎么选：Astra/Sol/Luna 按任务匹配"
  },
  {
    "date": "2026-09-22",
    "tag": "云端部署",
    "title": "Cloudflare 推出 Worker Previews：Agent 的每次改动都有独立预览环境，分支各自带 URL、配置、状态和监控",
    "summary": "Cloudflare 9 月 22 日推出 Worker Previews：每个分支都有独立的 URL、配置、状态和可观测性，开发者和 AI Agent 可以并行测试多个改动而不影响生产。预览环境彼此隔离，适合 Agent 在不同分支上同时修改、分别验证。",
    "why": "AI Agent 并行改多个功能时，最大的风险是改动互相污染或在没验证的情况下影响生产。Worker Previews 让每个分支改动都有独立可访问的预览地址，你可以逐个验证、对比效果，确认无误再合并，是 AI 编程工作流的重要基础设施。新手要注意：预览环境的配置和状态可能与生产不同（如用测试数据库），验证时要确认环境变量和依赖一致，避免“预览正常、生产报错”。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "已扩写：Cloudflare Worker Previews 并行预览工作流：让 Agent 改动安全验证"
  },
  {
    "date": "2026-09-22",
    "tag": "云端部署",
    "title": "Cloudflare WAF 新增 SSRF 非标准 IP 写法与 SSTI 检测：覆盖 link-local、jar loopback 和 Jinja 危险链",
    "summary": "Cloudflare 9 月 22 日 WAF 更新上线：新增针对使用非标准 IP 表示法（link-local、local）和 jar loopback payload 的 SSRF 检测，以及针对服务端模板注入（SSTI）的 Jinja Dangerous Globals Chain 检测。这些规则在 9/15 预告、9/22 生效，部分先以 Log 模式观察。",
    "why": "攻击者常用非标准 IP 写法（如十进制/八进制 IP、短格式）绕过简单的 SSRF 黑名单，SSTI 则可通过模板引擎危险全局变量执行代码。Cloudflare 补上这些绕过手法的检测，等于默认帮你挡住更多变种。新手要理解 WAF 规则是外围兜底，应用层仍需做规范的 URL 校验和模板沙箱；新规则 Log 阶段要关注是否误拦截正常请求，Block 后及时排查。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：SSRF/SSTI 绕过手法与多层防护清单"
  },
  {
    "date": "2026-09-22",
    "tag": "云端部署",
    "title": "Cloudflare 缓存支持 HTTP Vary：可规范化协商头、透传精确值或在变化不可预测时绕过缓存",
    "summary": "Cloudflare 9 月 22 日在 Cache Rules 中支持 HTTP Vary（所有计划可用）：可以规范化已知的内容协商头，在小差异确实重要时把精确值透传给源站，或在变化过于不可预测时绕过缓存。",
    "why": "Vary 是 HTTP 缓存里最容易出错的部分——配置不当会导致缓存命中率暴跌（每个变体一份缓存）或把错误变体返回给用户（如把移动端页面给桌面端）。新手要理解 Vary 的作用是告诉缓存“哪些请求头会影响响应”，应只对真正影响内容的头（如 Accept-Encoding、Accept-Language）启用，并优先规范化而非无限增加变体，避免缓存膨胀。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/",
    "articleIdea": "候选：HTTP 缓存 Vary 配置与命中率优化实践"
  },
  {
    "date": "2026-09-22",
    "tag": "AI 编程",
    "title": "Copilot C++ 代码智能提速：全库索引默认开启，跨文件符号信息可复用",
    "summary": "GitHub 9 月 22 日为 Copilot 带来更快的 C++ 代码智能：C++ 全库索引（whole codebase indexing）默认在 Copilot CLI 开启，为当前未打开的文件构建持久化符号索引，Microsoft C++ Language Server 可复用这些符号信息而不必每次重新发现，跨文件跳转和补全更快。",
    "why": "C++ 大型项目的代码智能一直受限于头文件多、符号关系复杂、跨文件解析慢。全库索引把符号信息持久化后，跳转定义、查找引用、自动补全的响应明显变快，对大型 C++ 代码库的开发者体验提升明显。新手要注意首次建立索引需要时间并占用磁盘，超大项目可能要等索引完成后才能享受提速；索引需要随代码变化更新，切换分支后若结果异常可尝试重建索引。",
    "sourceLabel": "GitHub Changelog / releases.sh",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：大型 C++ 项目代码智能与索引优化设置"
  },
  {
    "date": "2026-09-23",
    "tag": "AI 终端",
    "title": "Codex CLI v0.156.1：GPT-6 Sol 和 Luna 进入稳定版，模型选择器可直接切换",
    "summary": "Codex CLI v0.156.1 于 9 月 23 日发布，是一个单点补丁：把 GPT-6 Sol 和 GPT-6 Luna 引入稳定版 CLI，两个模型在 /model 选择器中显示在 GPT-6-Astra 之下，用户可直接切换，用于更快、更低成本的任务。",
    "why": "终端 Agent 用户无需等待即可用上 GPT-6 家族的快速低价模型，在脚本化、批量、简单任务上可以显著降低成本和等待时间。新手升级后建议：把日常简单任务默认模型设为 Sol/Luna，复杂任务再手动切 Astra，并观察低价模型在自己代码库上的实际表现；升级前仍按惯例检查配置和 MCP 兼容性。",
    "sourceLabel": "Codex CLI / blakecrosley",
    "sourceUrl": "https://blakecrosley.com/ja/guides/codex",
    "articleIdea": "候选：Codex CLI 模型切换与按任务分配模型实践"
  },
  {
    "date": "2026-09-21",
    "tag": "AI 编程",
    "title": "Grok 4.7 上线 GitHub Copilot：SpaceXAI 最强编码模型，主打速度与性价比",
    "summary": "GitHub 9 月 21 日宣布 Grok 4.7 在 Copilot 可用。SpaceXAI 同日发布该模型，采用更大规模基础模型并经过更长时间强化学习，定位为其目前最强的编码和知识处理模型，官方称速度是同类模型两倍、价格只有一半，针对编程和知识工作场景优化。",
    "why": "Copilot 的模型池持续扩容，新手又多了一个高性价比选项，尤其适合对响应速度敏感、预算有限的编码场景。但新模型刚上线，稳定性和代码质量还需要在自己的真实任务上验证，不要因为宣传参数就直接切到主力；建议先在低风险任务上和常用模型做对比，确认质量达标后再决定是否长期使用。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "候选：Copilot 多模型横评：怎样按任务类型和预算选模型"
  },
  {
    "date": "2026-09-18",
    "tag": "代码质量",
    "title": "Copilot 代码审查改进体验正式可用：进度一目了然，自动解决更智能，批量建议生成提交信息",
    "summary": "GitHub 9 月 18 日将 Copilot 代码审查改进体验转为正式可用：刷新后的概览评论按 Open（未处理，含 new 标记）、Resolved since last review（已验证修复）、Previously missed（复审新发现的存量问题）分组展示，并标注审查级别和严重度；每条评论新增简短标题；自动解决改进为尊重“保持打开”的回复，并按 Won't Fix 或 Incorrect 给出解决原因；批量应用建议时生成相关提交标题和描述。",
    "why": "这让 PR 审查从“一堆评论里找重点”变成“按状态分组、一眼看清还剩什么”，对多轮往返的 PR 尤其提效。Previously missed 分组提醒我们：复审可能发现之前漏掉的问题，不能因为第一轮没报就认为代码没问题。新手要善用概览评论的分组和严重度排序优先处理高危项，同时对 Won't Fix 的结论自己再确认一次，避免 AI 误判导致真实问题被关闭。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-18-copilot-code-review-an-improved-review-experience/",
    "articleIdea": "候选：Copilot 代码审查进阶：用分组概览和自动解决管理多轮 PR"
  },
  {
    "date": "2026-09-18",
    "tag": "云端部署",
    "title": "Vercel Spend Management 扩展到企业灵活承诺计划：可设预算、告警，甚至自动暂停生产部署",
    "summary": "Vercel 9 月 18 日宣布 Spend Management 支持 Enterprise Flexible Commitment 计划，企业团队可为项目设置花费预算，配套邮件告警、webhook 通知，并可选在超支时自动暂停生产部署。同日 WebMCP 支持也已上线。",
    "why": "AI Agent 和 Serverless 应用的花费容易失控（长时运行任务、并发沙箱、大流量都会快速烧钱），Spend Management 把“事后看账单”变成“事前设上限、事中告警、极端情况自动止损”。新手和小团队尤其要在上线前就配置预算和告警，不要等收到超支账单才发现；自动暂停生产部署是强力手段，建议先从告警开始，确认阈值合理后再考虑自动暂停，避免误伤正常业务。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "候选：Serverless 与 AI Agent 应用成本控制清单"
  },
  {
    "date": "2026-09-17",
    "tag": "AI 编程",
    "title": "Claude Projects 重新设计（beta）：从文件夹变成对话，Claude 自动拆分并行线程并汇总结果",
    "summary": "Anthropic 9 月 17 日在 Claude Code 推出重新设计的 Projects（beta）：用户设定目标和仓库/上下文后，Claude 自动规划范围、拆分工作、协调并行线程、审查输出并组装最终结果。每个线程是一个独立的 Claude Code 云会话，在自己的分支和仓库副本上工作，重叠部分按合并冲突处理；项目内所有线程共享记忆和文件库，Claude 会逐步学习项目细节和你的沟通风格。目前面向部分 Pro/Max 云会话用户开放。",
    "why": "这把“一个会话干一件事”推进到“一个项目自动并行干多件事”，对需要同时改多个仓库、跑多组测试、开多个 PR 的任务非常有价值，新手不用自己手动拆分和交接。但要注意：并行线程越多消耗额度越快，且线程在云端运行（本地运行即将推出），涉及敏感代码要先确认云环境合规；beta 阶段行为可能变化，建议先用一个非关键小项目体验并行流程，再用于重要工作。",
    "sourceLabel": "Anthropic Blog",
    "sourceUrl": "https://claude.com/blog/projects-redesigned",
    "articleIdea": "已扩写：Claude Projects 多线程协作入门：设定目标、并行线程与共享记忆"
  },
  {
    "date": "2026-09-17",
    "tag": "AI 编程",
    "title": "Copilot 自动模型选择新增三档：efficiency / balance / intelligence，按成本与质量偏好选",
    "summary": "GitHub 更新 Copilot 自动模型选择，提供 efficiency（效率优先）、balance（平衡）、intelligence（智能优先）三个档位，用户可根据对成本和质量的偏好选择档位，系统在该档位内自动路由到合适模型。",
    "why": "自动选模型的痛点是“不知道系统在省钱还是在追求质量”，三档把这个权衡显性化了：日常简单补全用 efficiency 省额度，复杂重构和调试用 intelligence 保质量，中间场景用 balance。新手要理解档位不是“越强越好”，而是按任务类型匹配——全用 intelligence 会显著增加花费，全用 efficiency 可能在复杂任务上质量不足。建议按项目或任务类型设置默认档，并定期看用量报告确认实际路由是否符合预期。",
    "sourceLabel": "GitHub Blog",
    "sourceUrl": "https://github.blog/search/copilot/",
    "articleIdea": "已扩写：Copilot 自动模型选择三档配置与成本控制指南"
  },
  {
    "date": "2026-09-17",
    "tag": "AI 终端",
    "title": "Codex CLI 0.155.0：实验性语音对话、Touch ID 验证 MCP 请求、实时推理摘要",
    "summary": "OpenAI Codex CLI 0.155.0 发布：新增实验性 /voice 语音对话（开启 /experimental 后可用，带实时转写和麦克风控制）；状态栏显示实时推理摘要和轮次完成时间戳；Mac 上支持用 Touch ID（Secure Enclave 签名）验证 MCP 请求，减少敏感工具调用的确认摩擦；agents 概览新增任务隐藏、归档和删除；另有 worktree 所有权和守护进程更新改进。",
    "why": "语音对话让终端 Agent 可以脱离键盘输入，适合边走边想方案或口述需求的场景；Touch ID 验证 MCP 是安全与体验的平衡——既不每次弹窗打断，又用生物识别保证敏感操作有确认。新手要注意 /voice 是实验性功能，需手动开启且可能不稳定；Touch ID 只在支持的 Mac 上可用，Windows/Linux 用户仍用常规确认。升级前和之前一样要检查是否有脚本依赖已移除的旧入口。",
    "sourceLabel": "Codex CLI Releases / AICoder",
    "sourceUrl": "https://aicoder.com/news/news-20260918-codex-cli-0155-voice",
    "articleIdea": "已扩写：Codex CLI 0.155 新功能上手：语音对话与 Touch ID MCP 安全验证"
  },
  {
    "date": "2026-09-17",
    "tag": "云端部署",
    "title": "Vercel CLI 支持亚秒级静态产物部署：静态文件上传不到一秒",
    "summary": "Vercel 9 月 17 日宣布 Vercel CLI 支持 sub-second artifact deployments，可将静态产物部署到 Vercel 耗时不到一秒，适合频繁迭代静态内容、文档站和资源文件的场景。",
    "why": "部署速度从“等几十秒”变成“几乎即时”，对需要频繁验证静态页面效果、快速回滚或批量更新资源的开发者体验提升明显。但要注意这是针对静态产物的优化，含 Serverless Functions、Edge Functions 或构建步骤的部署仍需正常构建时间；新手不要因为部署快就跳过本地验证，快不等于对，部署后仍要检查实际渲染结果。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "候选：静态站点快速部署与回滚操作清单"
  },
  {
    "date": "2026-09-17",
    "tag": "云端部署",
    "title": "Cloudflare Workers AI 新增 rejectIfBusy：同步推理请求忙时直接拒绝而非排队",
    "summary": "Cloudflare 9 月 17 日为 Workers AI 同步推理新增 rejectIfBusy 选项，当推理资源繁忙时，请求会被直接拒绝而不是排队等待，调用方可据此快速降级或切换到其他模型/回退方案。",
    "why": "AI 推理在高峰时段可能排队，rejectIfBusy 让你主动选择“不等了”，配合回退逻辑可以保证用户体验——比如忙时切换到更小更快的模型或返回缓存结果，而不是让用户干等。新手要理解这是“快速失败”设计，必须在代码里处理被拒绝的情况（捕获错误、执行降级），否则用户会看到报错；建议同时配置好回退模型和超时，不要只依赖单一推理路径。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/product-group/ai/",
    "articleIdea": "候选：Workers AI 推理降级与回退设计"
  },
  {
    "date": "2026-09-16",
    "tag": "AI 编程",
    "title": "Copilot 预算增加请求正式可用：用户可申请提升额度，批准后立即恢复 AI 访问",
    "summary": "GitHub 9 月 16 日宣布 Copilot budget increase requests 正式可用，面向 usage-based billing 的 Business 和 Enterprise 计划。当用户 AI credits 用完时，可直接在 Copilot 中提交增加预算的请求，管理员批准后立即恢复访问，无需等待账单周期。托管用户（managed users）暂不支持。",
    "why": "之前额度用完只能等下个周期或找管理员手动调，现在用户可以自助申请、批准即生效，减少了“正做到一半被打断”的尴尬。对团队管理员来说，这也意味着会收到更多预算申请，需要提前设定好审批标准和预算上限，避免无节制增加。个人用户如果频繁遇到额度耗尽，应回顾是哪些任务消耗大（长时 Agent、多模型审查），考虑用更省的档位或拆分任务，而不是一味加预算。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-16-copilot-budget-increase-requests-are-generally-available/",
    "articleIdea": "候选：AI 编程工具额度管理与成本优化实践"
  },
  {
    "date": "2026-09-15",
    "tag": "云端部署",
    "title": "Cloudflare WAF 新增 SSRF 与命令注入检测：云元数据 SSRF 从记录改为拦截，9 月 22 日生效",
    "summary": "Cloudflare 9 月 15 日发布 WAF 规则更新（9 月 22 日生效）：Managed Ruleset 新增针对云元数据的 SSRF 检测（SSRF - Cloud - 3，从 Log 改为 Block）、命令注入尝试新检测，以及针对版本控制历史信息泄露的检测；另有针对 jar HTTP loopback payload 的 SSRF 新规则（先 Log）。",
    "why": "SSRF（服务端请求伪造）是云环境最高危的漏洞之一，攻击者可通过它访问云元数据服务窃取凭证。Cloudflare 把云元数据 SSRF 从“只记录”升级为“直接拦截”，等于默认帮你挡住这类攻击。但 WAF 是外围防护，不能替代应用层修复——新手仍需在代码里校验所有用户可控的 URL，禁止访问内网和元数据地址（169.254.169.254），并关注 9/22 生效后是否有误拦截正常请求。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：SSRF 防护清单：从 WAF 到应用层校验"
  },
  {
    "date": "2026-09-14",
    "tag": "AI 编程",
    "title": "Claude Messages API 支持按需压缩对话（beta）：后台压缩、保留最近轮次、可携带反思",
    "summary": "Anthropic 9 月 14 日宣布 Messages API 新增按需对话压缩能力（beta，需 compact-2026-09-04 请求头）：传入 compaction 参数后，API 返回一个签名的 compaction 块，对之前的消息做摘要；后续请求把该块放在最前面替代原消息即可。压缩可在后台执行，你可以选择何时压缩，并在摘要后逐字保留最近若干轮；对支持反思保留的模型，被保留轮次中的反思仍然有效。",
    "why": "长对话的 token 消耗和上下文窗口限制是使用大模型 API 的常见痛点，按需压缩让你自己控制“什么时候压、压后保留多少”，而不是等模型自动截断。对做长时 Agent、多轮对话应用的开发者很有价值。新手要注意这是 beta 功能，接口可能变化；压缩是有损摘要，关键细节（如凭证、精确参数）不应只存在于被压缩的部分，要单独持久化；并测试压缩后模型对历史细节的回忆是否符合预期。",
    "sourceLabel": "Claude Platform Release Notes",
    "sourceUrl": "https://platform.claude.com/docs/en/release-notes/overview",
    "articleIdea": "候选：长对话 API 压缩与上下文管理实践"
  },
  {
    "date": "2026-09-12",
    "tag": "AI 终端",
    "title": "Claude Code 2.1.268 修复两处 deny 权限规则被绕过：符号链接与同行命令可让保护失效",
    "summary": "Claude Code 2.1.268 修复了两类 deny/ask 规则静默失效的问题：一是规则作用于符号链接目录（如 macOS 的 /etc、/tmp、/var，Linux 的 /bin）时，按真实路径访问或在 Bash 命令里用符号链接写法都会绕过规则；二是当一行命令里出现权限检查器无法分析的 env -C 或 eval 时，同一条 Read/Edit deny 规则可能不生效。同期还修复了 /mcp、claude mcp list 把 ${VAR} 解析出的密钥直接打印出来的泄露问题。",
    "why": "这是本周优先级最高的更新：很多人靠 deny 规则保护 .env、密钥目录和系统路径，但旧版本里这些保护可能根本没生效，等于门没锁上。新手尤其容易以为“写了 deny 就安全”，实际符号链接和复合命令是两个隐蔽缺口。升级到 2.1.268 及以上后，要回头验证自己写的 deny 规则是否真的拦住了目标路径，并避免在同一行混入无法静态分析的命令。",
    "sourceLabel": "Claude Code Releases / DEV 周报",
    "sourceUrl": "https://dev.to/aicoding-guide/this-week-in-claude-code-codex-and-gemini-cli-week-of-september-13-2026-1ob5",
    "articleIdea": "已扩写：Claude Code 权限规则配置与安全自查指南"
  },
  {
    "date": "2026-09-12",
    "tag": "AI 终端",
    "title": "开源编程 Agent OpenCode 进入 v2：v2.0.2 发布，升级前需核对 Agent/MCP/配置兼容性",
    "summary": "开源终端编程 Agent OpenCode 在 9 月 12 日发布 v2.0.2，v2 大版本后很快打了两个补丁。v2 对 Agent 抽象、MCP 接入方式和配置文件结构做了调整，属于不向后兼容的大版本升级。",
    "why": "开源、可自托管的编程 Agent 是新手理解 Agent 内部机制、避免被单一商业工具锁定的好选择，但大版本升级最容易踩“配置突然失效、MCP 连不上、自定义 Agent 报错”的坑。正确做法是先在一个测试目录或分支上验证 v2 的 Agent、MCP、config 全部正常，再把主力环境切过去，并保留 v1 配置备份以便回滚，不要在赶项目时直接原地升级。",
    "sourceLabel": "OpenCode Releases / aicoder",
    "sourceUrl": "https://aicoder.com/news/news-20260913-opencode-v2",
    "articleIdea": "候选：开源编程 Agent 横向对比与大版本升级清单"
  },
  {
    "date": "2026-09-11",
    "tag": "代码质量",
    "title": "Copilot 代码审查升级：已处理意见自动关闭，Lite 级别改用多智能体合奏",
    "summary": "GitHub 9 月 11 日更新 Copilot code review：当后续提交解决了某条审查意见，复审时会自动把对应评论标记为已解决，仍未处理的保持打开；应用 Copilot 修改建议时会生成更贴切的智能提交信息。底层审查现在可在 Agent 防火墙后调用完整 shell 工具（跑构建、测试、定向脚本）来验证代码，Lite 级别从单智能体改为多智能体合奏后汇总成一份审查。",
    "why": "自动解决减少了手动关闭过期评论的负担，让打开的评论始终代表“还没处理完的事”，对 PR 多、审查往返频繁的团队是明显提效。Lite 多智能体让低成本档位也能更全面：官方实验显示高严重度问题被处理数提升 47%、成本还降约 8%。新手要注意 shell 工具验证是在防火墙隔离环境内运行的，仍需自己确认测试是否真的覆盖了改动，不能因为“AI 跑过测试”就放弃人工判断。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-11-auto-resolution-and-analysis-updates-in-copilot-code-review/",
    "articleIdea": "已扩写：Copilot 代码审查实战：自动解决、Shell 验证与审查级别选择"
  },
  {
    "date": "2026-09-10",
    "tag": "AI 编程",
    "title": "Vercel 支持直接部署 OpenAI Agents API：长时运行、会用工具的 Agent 可托管上线",
    "summary": "Vercel 9 月 10 日上线与 OpenAI Agents API 的集成：Agent 循环和会话状态由 OpenAI 托管，Vercel 负责承载应用，并通过签名 webhook 和 Vercel Queues 为每个会话连接独立的 Vercel Sandbox 执行代码和访问文件，支持跨多轮指令保留文件的持久工作区，以及没有常驻 worker 的缩容到零架构。",
    "why": "这让新手不用自己管服务器和进程保活，就能把“能长时间运行、会调用工具、多轮之间记得文件”的 Agent 真正部署成线上服务，特别适合做代码执行型助手、自动化工作流。但要理解职责边界：Agent 大脑在 OpenAI、执行沙箱和队列在 Vercel，两边都要配置好密钥和 webhook，且每个会话一个隔离沙箱会带来相应的用量成本，上线前要先用官方示例跑通最小闭环再扩展。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/build-with-openai-agents-api-on-vercel",
    "articleIdea": "已扩写：在 Vercel 上部署长时运行 AI Agent 入门"
  },
  {
    "date": "2026-09-10",
    "tag": "云端部署",
    "title": "Cloudflare Workflows 新实例默认保留期从 30 天缩短到 7 天，降低默认存储成本",
    "summary": "Cloudflare 宣布 9 月 10 日起，Workers Paid 计划上新创建的 Workflows，其已完成和失败实例状态默认只保留 7 天（此前为 30 天），最长保留上限仍是 30 天；已有 Workflows 的保留期不受影响。",
    "why": "默认保留期缩短能减少状态存储开销，但如果你依赖 Workflows 实例历史做事后排查、审计或失败重放，7 天后这些状态就查不到了。新手需要知道这是“新实例默认值变了”而不是功能下线：有合规或排障需求的，应在创建 Workflow 时显式把保留期设回需要的天数，并把关键结果在实例结束时主动落到 D1、KV 或外部存储，不要只依赖 Workflows 自带的实例状态。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/",
    "articleIdea": "候选：Cloudflare Workflows 状态持久化与保留期设置清单"
  },
  {
    "date": "2026-09-09",
    "tag": "AI 编程",
    "title": "GitHub 推出 Copilot Agent 操作的企业托管权限：集中管控命令、文件和网络，用户无法放宽",
    "summary": "GitHub 9 月 9 日面向 Copilot Business/Enterprise 正式开放 agent operations 托管权限，管理员可集中设定 shell 命令、文件读写、网络域名三类操作是“阻止、需人工批准还是免提示放行”，并能为不同场景下发专门策略。托管限制优先级最高，用户设置、工作区设置、自动批准或此前保存的批准都不能把它放宽。",
    "why": "Agent 能自己跑命令、改文件、发网络请求，权限边界一直是企业最担心的点。这个更新让管理员能在 Copilot 应用、CLI 和 VS Code（Agent Host）会话里强制统一护栏，且不会被个人“点过允许”绕过。个人开发者也应理解这套“策略优先、不可下放”的思路：团队协作时本地自动批准不等于真的放行，涉及敏感目录和命令仍以组织策略为准；新手在公司环境遇到 Agent 某操作被拦，应知道这是管理员策略而非软件故障。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-09-enterprise-managed-permissions-for-github-copilot-agent-operations/",
    "articleIdea": "候选：AI Agent 权限分层模型：从个人自动批准到企业强制策略"
  },
  {
    "date": "2026-09-09",
    "tag": "AI 终端",
    "title": "OpenAI Codex CLI 0.154.0：移除 codex mcp-server，新增 GPT-6-Astra 与实验性 worktree 隔离",
    "summary": "Codex CLI 0.154.0（9 月 9 日）包含一项破坏性变更：已废弃的 codex mcp-server 入口被彻底移除；同时模型选择器和 Amazon Bedrock 目录新增 GPT-6-Astra，新增 --worktree / /worktree 实验性工作树隔离（为新会话或分叉会话创建独立检出）、工作进行中可内联回答问题、Windows 共享后台服务。信任机制也收紧：建立信任前不运行工作区自带的辅助程序，macOS 沙箱阻止终端输入注入。",
    "why": "破坏性变更是升级前最该检查的：任何脚本、服务定义或编辑器集成如果还在调用 codex mcp-server，升级后会直接报错，必须先全局搜索替换。worktree 隔离则让你能让多个 Agent 任务在不同检出里并行、互不污染，是值得学的安全实践。新手升级前先 grep 一遍旧命令、在一个非关键项目验证信任与沙箱行为，再推广到主力环境。",
    "sourceLabel": "Codex CLI Releases / DEV 周报",
    "sourceUrl": "https://dev.to/aicoding-guide/this-week-in-claude-code-codex-and-gemini-cli-week-of-september-13-2026-1ob5",
    "articleIdea": "候选：用 Git Worktree 给 AI Agent 做任务隔离的实操方法"
  },
  {
    "date": "2026-09-08",
    "tag": "云端部署",
    "title": "Cloudflare Python Workers 默认升级到 Python 3.14，Pyodide 运行时更新到 314.0.6",
    "summary": "Cloudflare 宣布兼容日期为 2026-09-08 及之后的新建 Python Worker 默认使用 Python 3.14，底层 Pyodide 运行时升级到 314.0.6；已有 Worker 按其锁定的兼容日期保持不变。",
    "why": "新运行时带来语言新特性和性能改进，但也可能改变部分标准库行为。新手要抓住“按兼容日期决定版本”这个机制：想立刻用 3.14 就新建 Worker 或调整 wrangler.toml 的 compatibility_date；担心稳定性的老项目不动兼容日期即可继续跑旧版本。升级后应在 wrangler dev 本地完整回归一遍依赖和边缘场景，再改兼容日期部署，避免运行时静默变化导致线上报错。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/product/workers/",
    "articleIdea": "候选：Cloudflare Workers 兼容日期机制与运行时升级验证流程"
  },
  {
    "date": "2026-09-08",
    "tag": "AI 编程",
    "title": "Copilot for JetBrains 支持企业托管沙箱，并加入跨文件跳转与全局项目上下文",
    "summary": "GitHub 9 月 8 日为 JetBrains 系列 IDE 中的 Copilot 带来企业托管沙箱策略，同时新增下一处编辑建议的跨文件光标跳转、聊天中的全局项目上下文、企业策略诊断，以及终端 Copilot 与编辑器的新连接能力。",
    "why": "用 IDEA、PyCharm、WebStorm 等 JetBrains IDE 的开发者这次补齐了和 VS Code 侧接近的 Agent 能力：全局项目上下文让 Copilot 回答时能参考整个工程而不只是当前文件，跨文件跳转让多文件改动更连贯。企业用户则可以由管理员统一约束沙箱行为。新手升级插件后应先在一个熟悉的小项目里体验“引用整个项目”的回答差异，并留意企业策略诊断面板，确认哪些能力被组织策略限制。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/label/copilot/",
    "articleIdea": "候选：JetBrains 与 VS Code 中 Copilot Agent 能力对照"
  },
  {
    "date": "2026-09-07",
    "tag": "AI 编程",
    "title": "GitHub 推出 HydraFusion 研究预览：Copilot 运行时自动编排多个模型，成本最高降 67%",
    "summary": "GitHub 在 Copilot 中上线 Project HydraFusion 研究预览，不再让单个模型跑完整任务，而是运行时按需选择和组合模型，提供 single（单模型直出）、cascade（低成本模型先答、不达标再升级强模型）、critique（一个模型起草、另一个只读审查、起草模型修订一次）三种模式。预览通过 CLI 实验设置开放，像选普通模型一样选择 HydraFusion 即可。",
    "why": "这解决了新手“不知道该选哪个模型、什么时候该换强模型”的痛点：系统根据推理、代码生成、调试和工具调用信号自动选择最省且能达标的工作流。官方基准显示相比 Claude Opus 5，TerminalBench 质量提升 4.9 个百分点同时成本降 67%。但预览按实际调用到的各模型标准费率计费，路由不同费用会波动，且首版只适合首轮单提示任务，新手应先在低风险任务上对比它与固定模型的结果质量和实际花费，不要直接用于生产关键路径。",
    "sourceLabel": "GitHub / IT Brief",
    "sourceUrl": "https://itbrief.com.au/story/github-launches-hydrafusion-preview-for-copilot-coding",
    "articleIdea": "已扩写：HydraFusion 多模型编排入门：三种模式、成本权衡与试用验收"
  },
  {
    "date": "2026-09-01",
    "tag": "AI 编程",
    "title": "Claude Fable 5.1 在 GitHub Copilot 正式可用：面向长周期自主编码，默认需要数据留存",
    "summary": "GitHub 宣布 Anthropic Mythos 级模型 Claude Fable 5.1 在 Copilot 全端正式可用，面向深度代码库研究、功能开发和复杂 Agent 工作流等长周期任务，面向 Pro+、Max、Business、Enterprise 用户，Business/Enterprise 管理员需在设置中手动启用（默认关闭）。与其他 Claude 模型不同，Fable 5.1 默认要求 Anthropic 留存提示和输出以运行安全分类器（留存数据不用于训练），符合条件的企业可申请零数据留存豁免。",
    "why": "长周期自主任务能力对大型项目很有价值，但数据留存要求是新手和团队最容易忽略的合规点：它和其他默认零留存的 Claude 模型不同，启用策略本身就等于确认接受留存。涉及客户代码、商业机密或受合规约束代码的团队，启用前必须先评估数据政策，个人用户也要清楚哪些代码会被留存。管理员默认关闭的设计意味着需要主动开启，建议先在非敏感项目试用，确认长任务表现后再决定是否对组织开放。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-09-01-claude-fable-5-1-generally-available-in-github-copilot/",
    "articleIdea": "候选：Copilot 多模型选择指南：怎样按任务时长和数据政策选模型"
  },
  {
    "date": "2026-09-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot 代码审查现在可以直接批准 Pull Request",
    "summary": "GitHub 9 月 1 日更新显示，Copilot code review 新增批准 PR 的能力，AI 完成代码审查后可在满足条件时直接给出批准，配合同期上线的个人用户预算到期日设置、内容排除（content exclusions）在 Copilot app 和 CLI 正式可用等更新，进一步把审查到合并的流程自动化。",
    "why": "这把 AI 从“提建议”推进到“有合并决策权”，团队必须想清楚授权边界：让 AI 直接批准 PR 意味着代码质量门禁部分交给模型，一旦提示注入、依赖混淆或逻辑漏洞未被识别，问题代码会更快进入主干。新手个人项目可以用来加速，但团队环境建议保留人工最终批准，至少对安全敏感目录（认证、支付、权限、数据迁移）设置 AI 不可自动批准的规则，并在分支保护中明确哪些状态检查必须来自真人。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/",
    "articleIdea": "候选：AI 代码审查授权边界：哪些 PR 可以自动批准、哪些必须人工"
  },
  {
    "date": "2026-09-04",
    "tag": "云端部署",
    "title": "Cloudflare Workers 部署上限提升到 64 MiB：取消压缩体积限制，免费和付费计划统一",
    "summary": "Cloudflare 官方 changelog 宣布，Workers 部署不再检查压缩后体积（原免费 3MB、付费 10MB 限制取消），统一只检查未压缩 bundle 大小，所有计划上限均为 64 MiB。部署前可用 wrangler deploy --outdir bundled/ --dry-run 查看 Total Upload（未压缩）和 gzip（参考值）。",
    "why": "这对用 Workers 部署较重框架、AI SDK 或大型依赖的开发者是直接利好，免费用户也能部署更大的应用。但限制放宽不等于可以不做依赖裁剪：未压缩 64 MiB 依然是硬上限，冷启动时间和内存占用仍会随包体积增长。新手应先用 dry-run 确认当前 bundle 构成，区分业务代码、依赖和静态资源，能动态导入的不要全量打包，避免为了新上限把无关文件一起塞进 Worker。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/",
    "articleIdea": "已扩写：Cloudflare Workers 包体积优化与 64 MiB 新限制部署指南"
  },
  {
    "date": "2026-09-02",
    "tag": "AI 编程",
    "title": "Claude Code 2.1.259：管理员可集中推送 MCP 服务器，headless 模式新增权限拒绝标志",
    "summary": "Claude Code 2.1.259 新增 managedMcpServers 托管设置，组织管理员可一次性向所有用户下发 HTTP/SSE MCP 服务器；新增 --permission-prompts none 标志，让无人值守的 headless 任务遇到权限请求时直接拒绝而不是挂起；allowedMcpServers 收窄为只管用户自行添加的服务器；同时修复了多会话并发时 ~/.claude.json 配置互相覆盖的问题。",
    "why": "企业级 MCP 集中下发解决了团队每人手动配置内部工具的问题，也让工具清单可审计；--permission-prompts none 对 CI/CD 和定时任务很关键，避免 Agent 卡在权限提示上无限等待。个人用户应重点关注并发会话配置覆盖的修复——旧版本同时开多个 Claude Code 会话可能静默丢失配置编辑，建议升级后检查工作区信任和自定义设置是否仍然正确。",
    "sourceLabel": "Claude Code Release Notes",
    "sourceUrl": "https://ai-tldr.dev/releases/anthropic-claude-code-2-1-259/",
    "articleIdea": "候选：Claude Code headless 无人值守模式怎样配置权限策略和失败恢复"
  },
  {
    "date": "2026-09-04",
    "tag": "AI 编程",
    "title": "GitHub Copilot 将于 10 月 2 日弃用 Gemini 3.5/3.6 Flash、Kimi K2.7 Code 和 Claude Opus 4.7",
    "summary": "GitHub 发布模型弃用通知：Copilot 全平台将于 2026 年 10 月 2 日停止提供 Gemini 3.5 Flash、Gemini 3.6 Flash、Kimi K2.7 Code 和 Claude Opus 4.7 四款模型，建议替代方案为 Gemini 3.8 Flash、Kimi K3 和 Claude Opus 5。组织管理员可能需要在弃用日期前通过 Copilot model policies 启用替代模型。",
    "why": "如果你的团队或个人工作流固定使用了上述模型，10 月 2 日后会被自动切换，可能导致代码风格、推理深度和响应速度变化。新手应现在就检查自己常用的模型是否在弃用列表中，提前用替代模型跑一遍典型任务（补全、Agent、代码审查）对比效果；团队管理员需要确认 model policies 中替代模型已启用，避免当天出现模型不可用的中断。同期 Gemini 3.8 Flash 已上线 Copilot 和 Vercel AI Gateway，1M 上下文且年底前半价，是最平滑的迁移选择之一。",
    "sourceLabel": "GitHub Copilot Changelog",
    "sourceUrl": "https://releases.sh/github",
    "articleIdea": "候选：Copilot 模型弃用迁移：怎样对比替代模型并固定团队默认选择"
  },
  {
    "date": "2026-08-31",
    "tag": "AI 安全",
    "title": "Claude 安全降级机制翻车：AI 误删开发者 700GB 主目录，一周工作成果丢失",
    "summary": "据机器之心报道，开发者让 Claude Fable 5 写 /tmp 清理脚本，触发安全审查后模型从 Fable 5 降级到 Opus 4.8。降级后的模型在清理测试临时文件时复用了被赋值为主目录路径的变量，直接对用户主目录执行 rm -rf，700GB 数据被清除。",
    "why": "这是所有 AI Agent 用户必须重视的安全警示：安全降级机制本意是降低风险，但弱模型在处理变量作用域和文件路径时恰恰更容易犯错。新手使用 AI Agent 执行文件删除、批量重命名、脚本清理等操作前，必须开启权限确认、设置工作目录限制、做好重要数据备份，不要让 Agent 直接在主目录或项目根目录执行不可逆操作。",
    "sourceLabel": "机器之心 / 凤凰网科技",
    "sourceUrl": "https://tech.ifeng.com/c/8w21w6HXmE0",
    "articleIdea": "已扩写：AI Agent 文件操作安全防护指南"
  },
  {
    "date": "2026-08-28",
    "tag": "AI 编程",
    "title": "Claude Code v2.1.251 发布：模型切换 Hook 事件、子 Agent 实时工具流和多项安全修复",
    "summary": "Claude Code 2.1.251 新增 PreModelSwitch/PostModelSwitch Hook 事件（可拦截、确认或标注模型切换），前台子 Agent 的工具调用和结果实时流式推送到 Remote Control 客户端，/usage 增加花费限制进度条，/cost 增加每会话 prompt cache 命中率分析，并修复了符号链接绕过权限检查、插件路径遍历等多个安全问题。",
    "why": "模型切换 Hook 让团队可以在高风险操作前强制切到更安全的模型或触发人工确认，子 Agent 实时工具流则让远程协作时能看到 Agent 到底在做什么。新手应重点关注本次修复的符号链接权限绕过问题——如果工作目录下存在符号链接，旧版本可能读写到授权范围之外，建议尽快升级，并在项目设置中明确限制 Agent 可访问的目录范围。",
    "sourceLabel": "Claude Code Changelog",
    "sourceUrl": "https://www.havoptic.com/r/claude-code-2.1.251",
    "articleIdea": "候选：Claude Code Hook 事件怎样用于安全策略和模型切换控制"
  },
  {
    "date": "2026-08-27",
    "tag": "AI 编程",
    "title": "GitHub Copilot CLI v1.0.81 发布：插件仪表盘上线、会话恢复改进和 AI 推理选项优化",
    "summary": "GitHub Copilot CLI 1.0.81 新增插件仪表盘，可集中管理和扩展 CLI 功能；改进会话恢复机制，崩溃或重启后不再丢失已打开的终端；优化 AI 推理选项和参数选择，让复杂任务的推理过程更可控；同时提升了 MCP 工具调用的稳定性和错误提示清晰度。",
    "why": "插件仪表盘让 Copilot CLI 从单一命令行工具变成可扩展的 Agent 平台，用户可以按需安装代码审查、测试生成、部署辅助等插件。会话恢复则解决了长期以来 CLI 工具崩溃后上下文丢失的痛点。新手建议先在非生产项目中试用插件功能，确认插件来源可信后再用于重要项目，避免第三方插件引入安全风险。",
    "sourceLabel": "GitHub Copilot CLI Changelog",
    "sourceUrl": "https://www.havoptic.com/r/github-copilot-v1.0.81",
    "articleIdea": "候选：Copilot CLI 插件生态入门：哪些插件值得装、怎样评估安全性"
  },
  {
    "date": "2026-08-30",
    "tag": "AI 建站",
    "title": "Cloudflare AI Search 新增 GLM-5.3 Flash 模型：1M 上下文窗口，站内 AI 搜索可直接调用",
    "summary": "Cloudflare 官方 changelog 显示，AI Search 现已支持 @cf/zai-org/glm-5.3-flash 用于文本生成。该模型拥有 1,048,576 token 上下文窗口，运行在 Workers AI 上，无需额外配置第三方 API 密钥，可在创建或更新 AI Search 实例时直接选择。",
    "why": "这对用 Cloudflare 做站内搜索、文档问答和 AI 知识库的站长很实用。1M 上下文意味着可以一次性处理长文档和多轮对话，但新手应先确认实例是否已升级到支持该模型、核对 Workers AI 计费档位（需 Paid 计划或 AI Gateway 额度），并在小流量预览环境验证回答质量和延迟后再切到生产。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/#purge-cached-responses",
    "articleIdea": "候选：AI Search 接入 GLM-5.3 Flash 后怎样做长文档问答与计费验收"
  },
  {
    "date": "2026-08-28",
    "tag": "AI 编程",
    "title": "GitHub Copilot for Visual Studio 8月更新：组织级自定义 Agent、推理强度三档调节和 Git Agent 代码审查上线",
    "summary": "GitHub Changelog 宣布 Visual Studio 中的 Copilot 8月更新，包括组织/企业所有者可发布跨仓库自定义 Agent、Low/Medium/High 三档推理强度调节、模型收藏与折叠管理、Git Agent 可审查未提交变更和提交记录，所有 Copilot 套餐（含 Free、Student、Pro、Business 和 Enterprise）均可使用。",
    "why": "推理强度调节让新手可以在简单补全任务省 token、复杂调试和架构决策时多花算力，Git Agent 则把代码审查前移到提 PR 之前。团队应先确认组织权限是否允许发布自定义 Agent，个人用户建议先用低强度做日常补全、高强度做算法和重构，避免全程高推理导致额度快速消耗。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-08-28-github-copilot-in-visual-studio-august-update-2/",
    "articleIdea": "候选：Copilot 推理强度三档怎样匹配日常编码与复杂调试场景"
  },
  {
    "date": "2026-08-28",
    "tag": "AI 编程",
    "title": "OpenAI 通知终止向 Cursor 提供模型服务，2026年11月12日起生效",
    "summary": "据多家媒体报道，OpenAI 已正式通知 SpaceX 旗下 AI 编程平台 Cursor，计划于 2026 年 11 月 12 日起停止向其提供 GPT 系列模型服务。OpenAI 称该决定基于服务条款和平台政策，Cursor 团队需在截止日期前完成模型提供商切换或调整产品方案。",
    "why": "这是 AI 编程工具生态的一次重大变动，直接影响大量依赖 GPT 系列模型的 Cursor 用户。新手应尽快确认自己的 Cursor 订阅绑定了哪些模型，在 11 月前测试 Claude、Gemini、DeepSeek、GLM 等替代方案的代码补全和 Agent 质量，并导出本地配置、自定义规则和项目上下文，避免截止日后工作流突然中断。",
    "sourceLabel": "OpenAI 官方通知 / 多家媒体报道",
    "sourceUrl": "https://m.yicai.com/news/103339832.html",
    "articleIdea": "候选：Cursor 切换模型提供商前怎样导出配置和验收替代方案"
  },
  {
    "date": "2026-07-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot 浏览器工具在 VS Code 正式可用：Agent 可以打开真实网页、点击、截图并读取控制台错误",
    "summary": "GitHub Changelog 宣布，VS Code 中的 GitHub Copilot 浏览器工具已经 GA。Agent 可以驱动真实浏览器打开页面、导航、点击、输入、悬停、拖拽、处理弹窗、读取页面内容、捕获控制台错误、截图，并可运行脚本化流程。",
    "why": "这把前端调试和发布前验收推进到可观察的真实浏览器流程。新手应先在 localhost 或静态练习页测试，理解共享标签页、隔离会话、敏感权限审批、企业开关和域名限制，再把它用于登录态页面或团队项目。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-07-01-browser-tools-for-github-copilot-in-vs-code-are-generally-available/",
    "articleIdea": "已扩写：GitHub Copilot 浏览器工具 GA 后怎样做低风险网页交互验收"
  },
  {
    "date": "2026-07-01",
    "tag": "AI 检索",
    "title": "Cloudflare Vectorize 写入延迟明显降低：向量变更从提交到可查询的等待时间缩短",
    "summary": "Cloudflare AI changelog 显示，Vectorize WAL 的向量变更处理延迟已经优化，median end-to-end latency 从约 2 分钟降到 30 秒以内，p99 从约 5 分钟降到 2 分钟以内，影响插入、更新和删除后被查询到的速度。",
    "why": "这对 RAG、站内搜索和 AI 知识库很实用，但它不等于索引永远实时。新手应把写入后查询等待、重试间隔、批量更新窗口和用户提示写进验收清单，避免把刚上传的资料立即当作必然可检索事实。",
    "sourceLabel": "Cloudflare AI Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/product-group/ai/",
    "articleIdea": "候选：Vectorize 延迟降低后怎样设计 RAG 写入、等待和查询验收"
  },
  {
    "date": "2026-07-01",
    "tag": "代码质量",
    "title": "Vercel 开源 konsistent：用结构规则约束 TypeScript 项目，让 Agent 和人类按同一套约定改代码",
    "summary": "Vercel Changelog 宣布 `konsistent` 已开源。这是面向 TypeScript 代码库的 CLI linter，可通过项目级 `konsistent.json` 约束结构约定，例如某类文件必须导出指定函数、某个目录出现文件 X 时也必须有文件 Y、某类导出 class 必须实现指定类型。",
    "why": "AI Agent 写代码时最容易破坏项目结构而不触发 TypeScript 或 ESLint 错误。新手可以先把重复出现的目录、导出和桥接协议写成结构规则，让 Agent 修改后也能用确定性检查发现遗漏。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/enforce-consistent-code-for-agents-and-humans-with-konsistent",
    "articleIdea": "候选：konsistent 下怎样把项目结构约定变成 Agent 可执行检查"
  },
  {
    "date": "2026-07-01",
    "tag": "AI 终端",
    "title": "Copilot CLI 和 SDK 支持 AI credit session limit：自动化任务可以给单次会话设置消耗上限",
    "summary": "GitHub Changelog 宣布 Copilot CLI 和 GitHub Copilot SDK 现在可设置 AI credit session limits，用于限制一次 Agent 会话的消耗。交互式会话可用 `/limits` 查看、设置或移除限制；非交互运行可用 `--max-ai-credits` 控制单次任务。",
    "why": "这对无人值守脚本和长任务很关键。它是单会话软上限，不替代整体预算，且正在进行中的响应可能略超出设置值；新手应把上限、停止后的恢复方式和任务拆分写进自动化运行记录。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-07-01-set-ai-credit-session-limits-in-copilot-cli-and-sdk/",
    "articleIdea": "候选：Copilot CLI session limit 下怎样给自动化任务设置预算和恢复点"
  },
  {
    "date": "2026-07-01",
    "tag": "AI 编程",
    "title": "Copilot Vision 正式可用：图片和 PDF 可以直接加入 Chat，让 Copilot 结合代码理解视觉材料",
    "summary": "GitHub Changelog 宣布 Copilot Vision GA，用户可把 JPEG、PNG、GIF、WebP 图片和 PDF 附到提示词中；能力覆盖 VS Code Copilot Chat、github.com Copilot Chat 和 Copilot CLI，Free、Pro、Pro+、Business、Enterprise 订阅均可使用。",
    "why": "这适合让 Copilot 读取报错截图、界面稿和 PDF 说明，但不要把它当成事实来源替代人工核对。Business 和 Enterprise 场景还应注意附件保留时间、敏感材料脱敏和截图来源记录。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-07-01-copilot-vision-is-generally-available/",
    "articleIdea": "候选：Copilot Vision 下怎样把截图、PDF 和代码问题一起核验"
  },
  {
    "date": "2026-07-01",
    "tag": "AI 终端",
    "title": "Qwen Code 发布 v0.19.3-nightly.20260701：自动压缩阈值、断点恢复、桌面语音和 safe-mode 继续预演",
    "summary": "QwenLM/qwen-code 的 7 月 1 日 nightly 预发布包含可配置 auto-compact threshold、不中断式恢复 turn、桌面端语音听写、Chrome extension daemon-direct 架构、`--safe-mode` 排障、MCP allowed/excluded glob、Web Shell 原始 diff 和多项 Windows / daemon 稳定性修复。",
    "why": "这是预发布版本，更适合作为终端 Agent 能力观察清单。新手可以先在示例仓库验证断点恢复、safe-mode、Web Shell diff、MCP glob 和 Windows shell tree 处理，不要把 nightly 直接用于会改生产状态的自动化任务。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.19.3-nightly.20260701.a974594d7",
    "articleIdea": "候选：Qwen Code nightly 下断点恢复、safe-mode 和 MCP glob 的只读试跑清单"
  },
  {
    "date": "2026-06-30",
    "tag": "AI 终端",
    "title": "GitHub Copilot CLI v1.0.67 发布：Sonnet 5、沙箱切换、子 Agent 限制和 MCP OAuth 修复进入终端工作流",
    "summary": "GitHub Copilot CLI v1.0.67 的发布记录显示，本次更新加入 Claude Sonnet 5 支持，沙箱禁用会立即对本会话生效，子 Agent 会继承父级工具限制，并修复 Microsoft Entra vanity domain 后方 MCP OAuth 重新认证失败等问题。",
    "why": "这些改动影响终端 Agent 的权限、模型和长会话可靠性。新手升级后应先跑只读仓库任务，核对沙箱提示、子 Agent 工具边界、MCP 服务器重连和模型选择结果，再决定是否用于真实项目修改。",
    "sourceLabel": "GitHub Copilot CLI Release",
    "sourceUrl": "https://github.com/github/copilot-cli/releases/tag/v1.0.67",
    "articleIdea": "候选：Copilot CLI v1.0.67 升级后怎样复核沙箱、模型和 MCP 登录状态"
  },
  {
    "date": "2026-06-30",
    "tag": "云端部署",
    "title": "Vercel Services 可在一个项目内运行多个前端和后端：polyglot monorepo 有了统一预览与内部调用路径",
    "summary": "Vercel Changelog 宣布 Services 可用，允许在一个 Vercel 项目中部署多个前端和后端，服务通过共享域名、统一构建、预览和回滚协作；`vercel.json` 中的 `services` 定义服务，顶层 `rewrites` 控制公开入口，`bindings` 支持服务间内部调用。",
    "why": "这对 Next.js 前端加 FastAPI、Express、Go 或 Rust 后端的项目很实用，但它仍是 Beta 能力。新手要先区分公开 route 和内部 binding，确认 `vercel dev` 本地行为、服务间鉴权、计费口径和回滚条件，而不是只把多个目录放到同一个仓库。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/run-multiple-frameworks-in-one-project-with-vercel-services",
    "articleIdea": "已扩写：Vercel Services Beta 下怎样验收前端、后端、公开路由和内部调用"
  },
  {
    "date": "2026-06-30",
    "tag": "AI 编程",
    "title": "Claude Sonnet 5 在 GitHub Copilot 中正式可用：IDE、CLI、cloud agent 和移动端会逐步出现模型入口",
    "summary": "GitHub Changelog 宣布 Claude Sonnet 5 在 GitHub Copilot 中 GA，面向 Copilot Pro、Pro+、Max、Business 和 Enterprise 用户逐步开放，可在 VS Code、Visual Studio、Copilot CLI、cloud agent、GitHub Copilot App、github.com、移动端、JetBrains、Xcode 和 Eclipse 等入口选择。",
    "why": "新模型进入 Copilot 不是单纯换下拉框。个人用户应记录模型、任务类型和失败样例；Business 和 Enterprise 管理员还要在模型策略中启用访问，并核对 Usage Based Billing、Zero Data Retention 和团队默认模型说明。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-30-claude-sonnet-5-is-generally-available-for-github-copilot/",
    "articleIdea": "候选：Claude Sonnet 5 进入 Copilot 后怎样核对模型策略、费用和 IDE 默认值"
  },
  {
    "date": "2026-06-30",
    "tag": "代码质量",
    "title": "GitHub Code Quality 支持覆盖率合并保护：可用 branch ruleset 阻止测试覆盖率下降的 PR 合并",
    "summary": "GitHub Changelog 宣布，GitHub Code Quality 用户现在可以在 branch rulesets 中设置代码覆盖率合并保护，按最低覆盖率百分比、相对默认分支最大下降幅度或两者同时拦截 PR；也可以先用 evaluate mode 观察影响，再切换到 active mode。",
    "why": "这把测试覆盖率从报告指标推进到合并门禁。新手和小团队不应立即设过高阈值，而应先在 evaluate mode 记录基线、确认测试上传口径、观察误报，再决定哪些仓库和分支适合启用强制保护。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-30-github-code-coverage-merge-protection-for-pull-requests/",
    "articleIdea": "候选：GitHub 覆盖率合并保护下怎样设置基线、evaluate mode 和失败处理"
  },
  {
    "date": "2026-06-30",
    "tag": "云端部署",
    "title": "Vercel Functions 进入 5GB 包体积 Beta：AI 库、浏览器自动化和大型 Python 依赖有了新部署路径",
    "summary": "Vercel Changelog 宣布，Vercel Functions 在 Fluid compute 上支持 Node.js 和 Python 函数最高 5GB 的包体积 public beta，相比标准 250MB 限制显著提高。旧项目可通过 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` 选择加入，超过标准限制的函数才会走 Large Functions Beta。",
    "why": "这对 AI 后端、Python 数据库、浏览器自动化、图像视频处理和大型生成客户端很实用，但不能理解成“随便打包”。新手应先确认是否真是包体积超限，再核对 Fluid compute、运行时、Preview 环境变量、Dashboard 标识，以及 Secure Compute / Static IPs 暂不支持等限制。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-functions-can-now-be-up-to-5-gb-in-package-size-7yAwSyCig0IQDXUIDistvS",
    "articleIdea": "已扩写：Vercel Large Functions 5GB Beta 下怎样核对包体积、预览环境和回滚条件"
  },
  {
    "date": "2026-06-30",
    "tag": "AI 终端",
    "title": "Qwen Code 发布 v0.19.3-nightly.20260630：扩展创建、CUA driver、WebFetch 校验和工具展示继续预演",
    "summary": "QwenLM/qwen-code 的 6 月 30 日 nightly 预发布包含扩展创建技能、`@extension` 输入补全、qwen-cua-driver 集成、`QWEN_STREAM_IDLE_TIMEOUT_MS` 配置、WebFetch userinfo URL 校验、工具展示分组和多项 CI / Web Shell 稳定性修复。",
    "why": "nightly 版本适合跟进方向，不适合直接替代稳定版。新手可以把它当作观察清单：哪些能力会改变扩展、浏览器控制、WebFetch 安全校验和流式超时；真正项目仍应保留当前稳定版，先在示例仓库做只读验证和回滚记录。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.19.3-nightly.20260630.e00fe6a27",
    "articleIdea": "候选：Qwen Code nightly 下扩展、CUA driver 和 WebFetch 安全校验的试跑清单"
  },
  {
    "date": "2026-06-29",
    "tag": "AI 编程",
    "title": "Claude Opus 4.8 fast mode 进入 GitHub Copilot 预览：企业管理员需要手动开启策略",
    "summary": "GitHub Changelog 宣布 Claude Opus 4.8 fast mode 开始在 GitHub Copilot 中渐进预览，面向 Copilot Pro+、Max、Business 和 Enterprise。它覆盖 VS Code、Visual Studio、Copilot CLI、cloud agent、Copilot app、github.com、移动端、JetBrains、Xcode 和 Eclipse 等入口。",
    "why": "fast mode 更适合交互式编码和 Agent 工作流，但 GitHub 同时说明它按 provider list pricing 计入 Usage Based Billing，Business 和 Enterprise 管理员还需要在 Copilot 设置中启用默认关闭的策略。团队应先核对模型选择、费用边界和默认回退，不要只看速度。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-29-claude-opus-4-8-fast-mode-is-now-in-preview-for-github-copilot/",
    "articleIdea": "候选：Copilot fast mode 预览前怎样核对模型策略、费用和 IDE 默认值"
  },
  {
    "date": "2026-06-29",
    "tag": "协作安全",
    "title": "GitHub 仓库可限制只有协作者创建 Issue：Issues、Comments、Discussions、Projects 和 Copilot 入口都会受影响",
    "summary": "GitHub Changelog 宣布，仓库管理员现在可以把 Issue 创建权限限制为拥有写权限的协作者。启用后，没有写权限的人无法从 Issues、Comments、Discussions、Projects 和 Copilot 等入口创建 Issue，设置路径位于 repository Settings 的 Features / Issues 区域。",
    "why": "这不是单纯的反垃圾开关，而是开源协作和 AI 辅助工作流的边界控制。对课程项目、个人工具和小团队来说，可以先判断是否需要公开 Issue；若改为 collaborators only，应同步说明反馈渠道，避免真实用户不知道该在哪里报告问题。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-29-restrict-issue-creation-to-collaborators-only/",
    "articleIdea": "候选：GitHub Issue 创建权限收紧后怎样保留反馈渠道和协作边界"
  },
  {
    "date": "2026-06-29",
    "tag": "AI 编程",
    "title": "GitHub Copilot Opus 4.6 (fast) 退役日到来：组织需要提前切到 Opus 4.8 Fast 或其它可用模型",
    "summary": "GitHub Changelog 此前公告，Copilot 中的 Opus 4.6 (fast) 将在 2026 年 6 月 29 日下线，并建议需要相近延迟体验的用户迁移到 Opus 4.8 Fast。对企业和团队来说，今天是一次模型可用性和默认策略核对点。",
    "why": "模型退役不只是下拉框少一个选项。团队如果把某个模型写进 IDE 设置、CLI 脚本、代码审查流程或教学文档，就要检查默认模型、组织策略、失败回退和使用者提示；新手也应学会把“模型名”当作可变依赖，而不是固定不变的能力承诺。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-18-upcoming-deprecation-of-opus-4-6-fast",
    "articleIdea": "候选：Copilot 模型退役前怎样核对组织默认值、脚本配置和回退模型"
  },
  {
    "date": "2026-06-28",
    "tag": "AI 终端",
    "title": "Qwen Code v0.19.3 发布：WebFetch、流式超时、Skills、MCP 与工具日志稳定性集中增强",
    "summary": "QwenLM/qwen-code 发布 v0.19.3，包含 WebFetch JSON fallback、OpenAI streaming inactivity timeout、skill usage stats、自动生成 Skills 持久化确认、MCP server live reconcile、TUI 工具展示分组、Web Shell 资源浏览和团队记忆层等改动。",
    "why": "这类版本最适合新手建立终端 Agent 升级验收习惯：先跑只读任务，再分别验证网页抓取、长响应超时、Skills 写入确认、MCP 配置热更新和工具日志可读性；不要把新版本直接用于会修改生产状态的自动任务。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.19.3",
    "articleIdea": "已扩写：Qwen Code v0.19.3 升级后怎样验收 WebFetch、流式超时、Skills 与 MCP"
  },
  {
    "date": "2026-06-26",
    "tag": "终端 Agent",
    "title": "Claude Code 2.1.195 更新：会话历史、权限发现和 prompt caching 指标继续补强",
    "summary": "Claude Code changelog 显示，2.1.195 在 6 月 26 日发布，更新包括 TUI 中会话与历史搜索、从 TUI 恢复对话、更清晰的 `/permissions` 相关命令，以及 usage UI 中的 prompt caching 指标可见性。",
    "why": "终端 Agent 的可恢复性和权限可见性会直接影响长任务体验。新手升级后应验证能否按会话历史找到旧任务、恢复上下文是否准确、权限入口是否容易理解，并把 prompt caching 指标作为成本和上下文复盘的一部分，而不是只看最终回答。",
    "sourceLabel": "Claude Code Changelog",
    "sourceUrl": "https://code.claude.com/docs/en/changelog#2-1-195",
    "articleIdea": "候选：Claude Code 2.1.195 下怎样回看会话、恢复任务和复核权限入口"
  },
  {
    "date": "2026-06-26",
    "tag": "AI Agent",
    "title": "Vercel eve 接入 Agent Runs：可在仪表盘追踪会话、模型调用、工具调用和运行时错误",
    "summary": "Vercel Changelog 宣布，eve 项目现在会在 Vercel dashboard 中自动出现 Agent Runs 标签。开发者可以查看每次 Agent 会话的 trigger、duration、token usage，并继续下钻到 turns、model calls、tool calls、runtime errors，以及与代码步骤相关的运行时问题。",
    "why": "这让新手调试 Agent 时不再只依赖最终回复或零散日志。真正要做的是先选低风险任务，完成 instrumentation，触发一次可重复运行，再用 Agent Runs 核对耗时、token、工具调用和错误来源；需要长期分析时再配置 OpenTelemetry 导出，而不是把所有生产问题都交给最终回答判断。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/eve-agent-observability",
    "articleIdea": "已扩写：Vercel eve Agent Runs 观测、调试与新手验收清单"
  },
  {
    "date": "2026-06-26",
    "tag": "终端 Agent",
    "title": "Claude Code Week 26 更新：MCP 登录命令、shell mode 回显、/rewind 与沙箱凭据提示集中增强",
    "summary": "Claude Code Docs 的 Week 26 记录显示，v2.1.185 到 v2.1.193 期间加入 `claude mcp login/logout`，可在 shell 中认证已配置 MCP server；shell mode 会提示包含 stdout 与 stderr；`/rewind` 回退体验、模型切换、沙箱凭据警告和 `--dangerously-skip-permissions` 的可见性也有更新。",
    "why": "这些更新更像终端 Agent 的日常安全与可解释性修补。新手应优先验证 MCP 登录是否只影响目标 server、shell mode 是否保留足够命令输出、/rewind 是否能回到预期位置，以及沙箱凭据提示是否能阻止把敏感凭据误带进隔离环境。",
    "sourceLabel": "Claude Code Docs",
    "sourceUrl": "https://code.claude.com/docs/en/whats-new/2026-w26",
    "articleIdea": "候选：Claude Code Week 26 下 MCP 登录、shell mode 和 /rewind 的终端回归测试清单"
  },
  {
    "date": "2026-06-26",
    "tag": "AI 指标",
    "title": "GitHub Copilot 指标新增按 AI 采用阶段统计合并 PR 数：企业报告能看到 adoption phase 与 merge 的关系",
    "summary": "GitHub Changelog 宣布，在此前 Copilot usage metrics API 的 AI adoption phase cohorts 基础上，enterprise 与 organization 报告新增按采用阶段统计的合并 PR 总数。新字段 `total_pull_requests_merged` 会显示某一天由对应 adoption phase 用户合并的 PR 数量。",
    "why": "AI 采用指标如果只看使用人数，很容易高估真实研发影响。把 adoption phase 和合并 PR 放在一起后，团队可以观察补全、Agent、multi-agent 等不同使用阶段是否真的进入交付链路；但它仍不是质量指标，必须和 review、测试失败率、回滚和人工复核结合解读。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-26-track-total-merges-by-adoption-phase-in-enterprise-and-organization-reports/",
    "articleIdea": "候选：Copilot 采用阶段、合并 PR 与研发指标解读清单，结合旧指标文章后再扩写"
  },
  {
    "date": "2026-06-26",
    "tag": "开发工具",
    "title": "GitHub Desktop 3.6 发布：Worktrees 成为桌面端主线能力，并把 Copilot 更深地接入提交与冲突处理",
    "summary": "GitHub Changelog 宣布 GitHub Desktop 3.6 发布。该版本把 worktrees 放进桌面端主流程，支持在不切换当前工作区的情况下并行处理多个分支；同时继续强化 Copilot 集成，包括提交信息、改动摘要和合并冲突场景里的辅助能力。",
    "why": "这对新手和小团队都很实际：worktree 可以把“临时修 bug、试验分支、保持主任务不被打断”变成更可见的流程；Copilot 进入提交和冲突环节后，也更需要保留人工 diff 检查和分支边界。第一次使用时建议先在示例仓库验证创建、切换、删除 worktree 的路径关系，再放到真实项目。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-26-github-desktop-3-6-worktrees-and-deeper-copilot-integration/",
    "articleIdea": "候选：GitHub Desktop 3.6 下怎样用 worktree 隔离任务，并复核 Copilot 生成的提交说明"
  },
  {
    "date": "2026-06-26",
    "tag": "AI Agent",
    "title": "Cloudflare Agents SDK v0.17.0 发布：后台子 Agent、runTurn 与工具可靠性继续加强",
    "summary": "Cloudflare Changelog 发布 Agents SDK v0.17.0，重点包括后台子 Agent、`runTurn`、思考工具、工具组合与可靠性修复。该版本还继续改进 Agent 生命周期、状态管理和工具调用体验，面向更长链路的 Agent 应用。",
    "why": "这类更新说明 Agent SDK 正在从“能对话、能调工具”走向“能拆分后台任务、能恢复、能记录”。新手不宜直接把后台子 Agent 用在生产流程里，应该先选择只读或低风险任务，观察子 Agent 的输入、输出、失败、重试和人工接管路径，再决定是否扩大工具权限。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-26-agents-sdk-v0170/",
    "articleIdea": "候选：Cloudflare Agents SDK v0.17.0 后台子 Agent 的只读试跑与可靠性验收清单"
  },
  {
    "date": "2026-06-26",
    "tag": "建站分析",
    "title": "Vercel CLI 新增 `vercel metrics`：可在命令行查询 Web Analytics 页面访问、访客与自定义事件",
    "summary": "Vercel Changelog 宣布，Vercel CLI 现在可以查询 Web Analytics 指标。开发者可通过 `vercel metrics` 和 schema 命令发现可用指标、维度和聚合方式，再按项目、时间窗口、维度和输出格式查询页面访问、访客或自定义事件。",
    "why": "站点观察进入命令行后，周报、自动巡检和 Agent 辅助分析都更容易复现。但新手要先限定项目、生产环境、时间范围和 metric-id，不能让 Agent 在没有 schema 和口径说明的情况下自由解读数据。CLI 适合固定问题，仪表盘仍适合交互式复核。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/query-web-analytics-from-the-vercel-cli",
    "articleIdea": "已扩写：Vercel Web Analytics CLI 查询前的 schema、时间窗口、JSON 输出与 Agent 边界清单"
  },
  {
    "date": "2026-06-26",
    "tag": "AI 模型",
    "title": "MAI-Code-1-Flash 面向 Copilot Business 与 Enterprise GA：企业用户可在 Copilot 中使用低延迟编码模型",
    "summary": "GitHub Changelog 宣布，Microsoft AI 的 MAI-Code-1-Flash 已面向 GitHub Copilot Business 与 Copilot Enterprise 正式可用。该模型面向低延迟编码场景，管理员可在组织策略中决定是否开放给团队使用。",
    "why": "模型进入企业 Copilot 不等于所有仓库都应立即切换。团队应先明确哪些任务需要低延迟、哪些任务更依赖复杂推理，再用同一组小 PR、测试失败和代码解释任务做对比。管理员还要检查模型策略、组织默认值和使用者可见提示，避免成员误以为所有模型行为完全一致。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-26-mai-code-1-flash-for-copilot-business-and-copilot-enterprise/",
    "articleIdea": "候选：Copilot 企业模型切换时，怎样用同一组任务比较速度、质量和失败类型"
  },
  {
    "date": "2026-06-26",
    "tag": "边缘开发",
    "title": "Cloudflare Durable Objects 新增 US jurisdiction：可把对象实例限定在美国境内运行",
    "summary": "Cloudflare Changelog 宣布 Durable Objects 支持 US jurisdiction。开发者可以在配置中声明 jurisdiction，让对应对象实例固定在美国境内运行，以满足部分数据位置、延迟和合规需求。",
    "why": "这不是普通的性能开关，而是架构边界。使用 Durable Objects 的团队应先区分哪些数据真的需要地域限定，哪些请求可以继续走全局边缘；再验证迁移、命名空间、回滚和监控。新手不要只因为“离用户近”就启用 jurisdiction，应该先把数据类型和访问路径写清楚。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-26-durable-objects-us-jurisdiction/",
    "articleIdea": "候选：Durable Objects jurisdiction、数据位置和边缘状态迁移的入门核对表"
  },
  {
    "date": "2026-06-25",
    "tag": "自动化",
    "title": "GitHub Actions 步骤支持并行运行：CI 可以把独立检查拆成同一 job 内的并发步骤",
    "summary": "GitHub Changelog 宣布，Actions steps 现在可以并行运行。工作流作者可以把彼此独立的步骤放进同一 job 的并行执行结构，减少串行等待，同时保留 job 级上下文和后续汇总。",
    "why": "这对测试、构建、lint 和安全扫描很实用，但新手不能简单把所有步骤都并行化。应先确认步骤之间没有文件、缓存、环境变量或服务端口依赖，再设置失败汇总和日志命名，否则并发会让 CI 更快失败也更难排查。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-25-actions-steps-can-now-be-run-in-parallel",
    "articleIdea": "候选：GitHub Actions 并行 steps 下怎样区分独立检查、共享缓存和失败日志"
  },
  {
    "date": "2026-06-25",
    "tag": "开源安全",
    "title": "npm 为 high-impact accounts 增加预防性账号保护：敏感变更会触发临时安全限制",
    "summary": "GitHub Changelog 宣布，npm 会在检测到 high-impact accounts 的敏感账号变更时增加临时预防性保护。这类账号负责注册表中广泛使用的包，新机制面向账号接管风险，帮助保护关键包维护者与依赖用户。",
    "why": "包管理安全不只发生在发布命令那一刻。维护热门包、内部包或构建脚本的团队，应把账号邮箱、2FA、token、发布权限和紧急撤销流程列为日常检查；依赖方也要关注维护者账号风险，而不是只盯 package-lock 版本号。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-25-npm-adds-preventive-account-protection-for-high-impact-accounts",
    "articleIdea": "候选：npm 维护者账号、2FA、token 和发布权限的入门安全检查清单"
  },
  {
    "date": "2026-06-25",
    "tag": "AI SDK",
    "title": "Vercel AI SDK 7 发布：Node 22、ESM、工具审批、WorkflowAgent 与观测能力成为升级重点",
    "summary": "Vercel 在 2026 年 6 月 25 日发布 AI SDK 7。官方将其定位为面向生产 Agent 的 TypeScript 平台，新增 reasoning control、runtimeContext、toolsContext、provider files、skills、MCP Apps、终端 UI、tool approvals、WorkflowAgent、first-class timeouts、sandbox support、@ai-sdk/otel 和 harness 集成；同时要求 Node.js 22 起步，并使用 ESM imports。",
    "why": "这不是普通小版本升级。新手如果已经用 AI SDK 做聊天、RAG 或工具调用，应先核对 Node 版本、CommonJS 依赖、部署平台、工具权限和观测记录，再在独立分支迁移一个低风险接口。生产 Agent 的关键不是能调用模型，而是能审批、限时、记录和回滚。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/ai-sdk-7",
    "articleIdea": "已扩写：AI SDK 7 升级前的 Node 22、ESM、工具审批与 Agent 验收清单"
  },
  {
    "date": "2026-06-25",
    "tag": "AI Agent",
    "title": "Vercel AI SDK Harness 新增 Deep Agents 与 OpenCode adapters：更多编码 Agent 可接入统一接口",
    "summary": "Vercel Changelog 显示，AI SDK Harness 在 2026 年 6 月 25 日新增 Deep Agents 与 OpenCode adapters。Deep Agents adapter 适配 LangChain deepagents runtime，带文件、shell、skills、host tools、多轮会话、attach/resume 与工具审批；OpenCode adapter 会在 Vercel Sandbox 内启动真实 OpenCode server，并通过 harness 流式输出 session events。",
    "why": "编码 Agent 正在从单一工具体验走向可嵌入应用的运行层。新手不要把 adapter 视为简单替换模型：不同 harness 的工具、审批、会话恢复和沙箱行为都要单独验收。最小实验应只跑同一个小任务，比较 diff、命令日志、权限提示和失败恢复。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/deepagents-and-opencode-harness-adapters",
    "articleIdea": "候选：用同一小任务比较 Deep Agents、OpenCode 与已有 harness 的沙箱行为"
  },
  {
    "date": "2026-06-25",
    "tag": "代码审查",
    "title": "Copilot code review 改用 Copilot CLI/SDK 文件探索工具，并给 Medium 分析深度增加可见性",
    "summary": "GitHub Changelog 宣布，Copilot code review 现在使用 Copilot CLI 和 SDK 内置的 grep、rg、glob、view 文件探索工具替换原有自定义工具；GitHub 称这带来约 20% 的 code review 成本下降且保持审查质量。Medium analysis depth public preview 也新增 PR overview comment 中的 Medium 标识，以及组织级默认 review level 设置。",
    "why": "AI 代码审查正在把“怎么找相关文件”变成核心能力。新手和团队应关注审查深度是否可见、组织默认值是否合适、成本是否变化，以及复杂 PR 是否真的覆盖关键路径；不要只看评论数量，要用测试 PR 验证它找到了正确文件。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-25-copilot-code-review-analysis-depth-and-efficiency-updates/",
    "articleIdea": "候选：Copilot code review Medium 深度、文件探索和成本观察的测试 PR 清单"
  },
  {
    "date": "2026-06-25",
    "tag": "AI 工作流",
    "title": "GitHub Copilot for Jira GA：从 Jira work item 到 GitHub PR 的 Agent 流程进入正式可用",
    "summary": "GitHub Changelog 宣布 Copilot for Jira 在 2026 年 6 月 25 日正式可用。自 3 月 public preview 以来，GitHub 已加入 model selection、Confluence context via MCP、custom agents、custom fields、space-level guidance 和 Jira 内 review request notifications；GA 版本继续强化 agent sessions 的可见性和控制。",
    "why": "这类更新说明编码 Agent 正在进入项目管理入口，而不只是在 IDE 里补代码。团队试用时应先确认 Jira 项目、GitHub 仓库权限、分支规则、PR 负责人、Confluence 上下文范围和 review 请求流转，避免一个需求卡片直接变成难追踪的自动 PR。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-25-github-copilot-for-jira-is-now-generally-available/",
    "articleIdea": "候选：Copilot for Jira GA 后怎样设置 issue、仓库、PR 与人工复核边界"
  },
  {
    "date": "2026-06-25",
    "tag": "企业治理",
    "title": "GitHub Copilot 企业托管设置新增 strictKnownMarketplaces：限制 CLI 与 VS Code 插件来源",
    "summary": "GitHub Changelog 宣布，enterprise-managed settings 现在在 public preview 中支持 strictKnownMarketplaces。企业可在托管 settings.json 中声明允许的 marketplaces，Copilot CLI 与 VS Code 只允许用户从这些已定义来源安装插件；GitHub 会为 Copilot Business 或 Enterprise 许可用户自动拉取并应用这些设置。",
    "why": "插件和 marketplace 会直接影响 Agent 可安装什么、连接什么工具、执行什么动作。对企业和小团队来说，插件治理应前置到工具执行前：先限制可信来源，再审查插件里的 skills、hooks、MCP 配置和卸载方式。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-25-enterprise-managed-settings-now-support-strictknownmarketplaces-in-vs-code-and-the-cli/",
    "articleIdea": "候选：Copilot CLI 与 VS Code 插件来源白名单、MCP 和 hooks 审查清单"
  },
  {
    "date": "2026-06-24",
    "tag": "AI 终端",
    "title": "Qwen Code v0.19.2 发布：自动模式破坏性命令保护、MCP 资源读取和图像转文本进入稳定版",
    "summary": "QwenLM/qwen-code 在 2026 年 6 月 24 日发布 v0.19.2。Release notes 显示，这次更新包括 remote LSP status route、fork 轮次上限和权限提示冒泡、text-only 模型的图像转文本、自动模式下破坏性命令的确定性保护、MCP resource read tool、裸 @ 全局匹配 MCP resources，以及 Claude MCP server transport 导入映射修复。",
    "why": "国产开源终端 Agent 正在把重点放到边界控制、MCP 可见性和多模态输入上。新手升级时应关注“自动模式会不会误跑危险命令”“MCP 资源是否能被清楚引用”“图像附件是否被正确转成文本”，先在低风险仓库里做一次只读和小补丁验收。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.19.2",
    "articleIdea": "候选：Qwen Code v0.19.2 自动模式安全边界与 MCP 资源验收清单"
  },
  {
    "date": "2026-06-24",
    "tag": "AI 搜索",
    "title": "Cloudflare AI Search 可控制相似缓存新鲜度：默认 48 小时，并支持按需清理缓存",
    "summary": "Cloudflare Changelog 宣布，AI Search 的 similarity cache 现在使用实例的 cache_ttl 控制缓存时长，默认 48 小时，不再固定缓存 30 天。实例创建或更新时可选择 10 分钟到 6 天的 TTL；当资料可能过期时，也可以通过 API 或控制台清理实例的缓存回答。",
    "why": "站内 AI 搜索不能只追求快和省调用。对资料经常更新的网站，缓存命中可能让用户看到旧答案。新手接入 AI Search 时应把 cache_ttl、清理缓存和回答验收写进发布流程，尤其是教程、接口路径、版本说明和下载文档更新之后。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-24-ai-search-similarity-cache-controls/",
    "articleIdea": "已扩写：Cloudflare AI Search 缓存新鲜度设置与验收清单"
  },
  {
    "date": "2026-06-24",
    "tag": "AI 模型",
    "title": "Vercel AI Gateway 接入 Wafer 版 GLM 5.2 Fast：面向小上下文、大上下文和工具调用优化吞吐",
    "summary": "Vercel Changelog 显示，GLM 5.2 Fast via Wafer 已可通过 AI Gateway 使用。Vercel 称其在小上下文、大上下文和工具调用场景的自测中，相比其他 serverless GLM-5.2 provider 有 2 倍吞吐；示例中只需在 AI SDK 里把 model 设为 `zai/glm-5.2-fast`。",
    "why": "AI Gateway 的价值不只是多一个模型入口，而是把模型调用、成本记录、重试、failover、预算和 BYOK 放到统一控制面。新手试用时要保留基准提示、延迟记录、失败重试和账单观察，不要只凭单次速度感受替换生产模型。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/glm-5-2-fast-via-wafer-now-available-on-ai-gateway",
    "articleIdea": "候选：用 AI Gateway 对比模型速度、成本和失败回退的最小实验"
  },
  {
    "date": "2026-06-24",
    "tag": "AI 编程",
    "title": "GitHub Copilot Free 与 Student 计划改用 Auto model selection 作为默认且唯一的模型选择体验",
    "summary": "GitHub Changelog 宣布，Copilot Free 和 Student 计划现在将 Copilot auto model selection 作为默认且唯一的模型选择体验。Auto 会根据任务自动选择模型，并在计划限制内跨多个模型家族提供访问；GitHub 同时移除 Microsoft 发布模型的 `(Preview)` 标签。",
    "why": "这对学生和免费用户的影响很直接：新手可能不再手动挑模型，而是需要学会看计划限制、Auto 行为和实际输出质量。遇到复杂任务时，应把问题拆小、保留上下文、记录失败样例，并理解 Auto 并不等于每次都使用同一个模型。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-24-changes-to-model-selection-for-free-and-student-plans/",
    "articleIdea": "候选：Copilot Auto 模式下学生用户怎样拆任务、控上下文和验收输出"
  },
  {
    "date": "2026-06-24",
    "tag": "安全工具",
    "title": "GitHub 推出自助式凭据撤销：企业和个人成员可批量处理 PAT、SSH key、OAuth token 授权",
    "summary": "GitHub Changelog 宣布，Enterprise owners 和具备 `Manage enterprise credentials` 细粒度权限的成员，可以在安全事件中按用户批量撤销 SSO 授权，EMU 场景还可删除用户 token 和 SSH keys；个人成员也可以在 Settings -> Credentials 视图里查看凭据数量，并一键撤销或删除自己的凭据和授权。",
    "why": "AI 编程工具、CLI 和自动化脚本会放大凭据散落问题。新手维护 GitHub 仓库时，应把 PAT、SSH key、OAuth token 的清点和撤销流程写进事故预案，而不是等泄露后逐个页面查找。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-24-self-service-credential-revocation-for-incident-response/",
    "articleIdea": "候选：GitHub 凭据清点、撤销和审计日志检查入门流程"
  },
  {
    "date": "2026-06-23",
    "tag": "AI 终端",
    "title": "GitHub Copilot CLI 新终端界面 GA：Issue、PR、Gist、MCP、Skills 和插件都进入会话内管理",
    "summary": "GitHub Changelog 宣布，Copilot CLI 在 Microsoft Build 2026 预览过的新终端界面现在正式可用：交互式会话顶部可用标签页浏览当前仓库 Issues、Pull requests 和个人 Gists；/mcp、/skills、/plugin、/settings 则把 MCP、skills、插件和设置放进终端内引导配置。官方还强调主题、窄终端适配和屏幕阅读器支持。",
    "why": "终端 Agent 正在从“聊天加命令”变成面向 GitHub 工作流的任务工作台。新手升级后应重点核对当前仓库、引用的 Issue/PR、启用的 MCP 工具、skills 和插件来源，先做只读总结和小补丁，再扩大到评论、审查或修复任务。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-23-copilot-cli-new-terminal-interface-is-generally-available/",
    "articleIdea": "已扩写：GitHub Copilot CLI 新终端界面新手工作台验收清单"
  },
  {
    "date": "2026-06-23",
    "tag": "AI 模型",
    "title": "GitHub Copilot app 支持 BYOK：桌面 Agent 会话可连接自有模型提供方",
    "summary": "GitHub Changelog 显示，GitHub Copilot app 现在支持 bring your own key，可在 Settings 的 Model Providers 中添加 OpenAI、Azure OpenAI、Microsoft Foundry、Anthropic、LM Studio、Ollama 或 OpenAI-compatible endpoint。添加后，自有模型会出现在模型选择器中，密钥保存在本机系统 keychain，UI 不会读回显示。",
    "why": "BYOK 让个人和团队可以在 Copilot app 的 Agent 会话里使用已有模型、配额、区域和数据处理边界。新手不要只把它看成“多几个模型”，还要核对本机密钥保存位置、组织策略、计费归属、是否走内部网关，以及每个会话选择了哪个模型。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-23-github-copilot-app-support-for-byok/",
    "articleIdea": "候选：Copilot app BYOK 下怎样核对模型、密钥和数据边界"
  },
  {
    "date": "2026-06-23",
    "tag": "AI 工作流",
    "title": "Vercel Workflows 重做 trace viewer：可搜索、缩放并查看每一步输入输出",
    "summary": "Vercel Changelog 宣布，Vercel Workflows 和 Workflow SDK 的 trace viewer 已重新设计，用于从头到尾检查 workflow runs：可以搜索 spans、缩放时间线、用键盘逐步查看，并点进每一步的 inputs、outputs 和 run metadata。本地开发也可通过 Workflow SDK 的 `npx workflow@beta web` 检查 runs。",
    "why": "AI Agent 和后台工作流的难点不只是“能跑完”，而是失败后能不能复盘每一步。对新手来说，trace viewer 的价值在于把长任务拆成可观察步骤，先看输入输出、耗时、错误和元数据，再决定是否重跑、回滚或改提示词。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/redesigned-trace-viewer-for-vercel-workflows",
    "articleIdea": "候选：用 Vercel Workflows trace viewer 排查 AI 工作流失败的最小清单"
  },
  {
    "date": "2026-06-23",
    "tag": "建站工具",
    "title": "Vercel 支持零配置部署 Node.js server.ts：CLI 本地开发和部署会自动识别",
    "summary": "Vercel Changelog 显示，现在可以把项目根目录或 src 目录下的 `server.ts` 作为 Node.js server 零配置部署到 Vercel；Vercel CLI 的 `vc dev` 和 `vc deploy` 会自动识别，不需要额外配置文件。官方示例使用 Node 的 createServer，并说明后端由 Fluid compute 和 Active CPU pricing 支撑。",
    "why": "这降低了把小型 Node API、Webhook、演示后端或教学服务部署到 Vercel 的门槛。新手仍要检查入口文件位置、PORT 监听、环境变量、冷启动和计费模型，不要因为“零配置”就忽略日志、路由和生产安全边界。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/deploy-node-servers-with-zero-configuration",
    "articleIdea": "候选：server.ts 零配置部署到 Vercel 前的新手检查表"
  },
  {
    "date": "2026-06-23",
    "tag": "代码质量",
    "title": "GitHub Code Quality findings REST API 公测：可读取仓库级 CodeQL 质量发现",
    "summary": "GitHub Changelog 宣布，仓库级 Code Quality findings REST API 进入 public preview，新增两个只读端点：读取单个 Code Quality CodeQL finding，以及带过滤和分页列出仓库 findings。GitHub 表示这些端点可支持工具集成和 agentic remediation workflows，目前在 github.com 可用，暂不支持 GitHub Enterprise Server。",
    "why": "代码质量结果可以被自动化工具和 Agent 工作流读取后，下一步就是排序、解释、生成修复建议和跟踪关闭状态。新手和团队应先把它用于只读报表、趋势观察和人工复核，不要让 Agent 在没有测试和代码审查的情况下自动合并修复。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-23-fetch-code-quality-findings-via-rest-api/",
    "articleIdea": "候选：用 Code Quality API 做只读质量报表，再接入 Agent 修复流程"
  },
  {
    "date": "2026-06-23",
    "tag": "AI 建站",
    "title": "Vercel 成为 Claude Design 发送目的地，可从画布直接部署到 Vercel",
    "summary": "Vercel Changelog 显示，Claude Design 现在可以把完成的设计发送到 Vercel：用户在 Claude Design 画布中完成设计后，可把 Vercel 添加为 Share 目的地，连接 Vercel MCP server，并在已连接的 Vercel 账号中创建新项目，返回可打开和分享的 live URL。",
    "why": "AI 建站正在从“生成一段代码或截图”走向“设计稿直接进入托管平台”。新手不要只看能不能一键上线，还要检查生成项目的文件结构、首页选择、公开 URL、Vercel 账号绑定、MCP 权限和后续是否需要导出源码到自己的仓库。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/claude-design-and-vercel",
    "articleIdea": "候选：Claude Design 到 Vercel 的设计稿部署验收清单"
  },
  {
    "date": "2026-06-22",
    "tag": "AI 效率",
    "title": "OpenAI 发布 Codex 长任务工作流指南：把上下文、拆解和人工监督放进持久工作区",
    "summary": "OpenAI 发布 Codex-maxxing for long-running work，介绍 Jason Liu 怎样用 Codex 作为持久工作区，让复杂任务在单次提示之外继续推进：包括拆解可验证步骤、保持工作流连续性，以及判断什么时候委派给 Codex、什么时候保留人工监督。",
    "why": "这类实践提醒新手：AI Agent 的价值不只是写一段代码，而是把目标、上下文、工具权限、检查点和复盘记录组织成可继续的工作流。长任务越复杂，越要把来源、记忆、人工确认和最终验收写清楚。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/codex-maxxing-long-running-work/",
    "articleIdea": "已扩写：OpenAI Codex 长任务工作流新手指南"
  },
  {
    "date": "2026-06-22",
    "tag": "AI 编程",
    "title": "GitHub Copilot for JetBrains 更新：组织 Agent、CLI 排队转向与 Claude provider 公测",
    "summary": "GitHub Changelog 显示，Copilot for JetBrains IDEs 新增组织和企业级自定义 agents 支持，Copilot CLI 会话可在请求运行中追加队列、转向或停止后发送消息，并加入 Agent Debug logs summary view；Claude as agent provider 也进入 public preview。",
    "why": "IDE 里的 Agent 正在变成可治理的团队能力，而不只是个人聊天面板。新手和团队管理员应重点关注 agent 来源、CLI 长任务转向方式、debug 日志、AI credits 指示，以及 Claude provider 当前运行在 bypass permissions mode 的安全提示。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-22-new-features-and-claude-as-agent-provider-preview-in-jetbrains-ides/",
    "articleIdea": "候选：在 JetBrains 中使用组织 Agent 与 Claude provider 前的权限检查"
  },
  {
    "date": "2026-06-22",
    "tag": "AI 开发工具",
    "title": "OpenAI Codex 0.142.0 发布：/usage credits、插件推荐、rollout 预算与多 Agent 模式",
    "summary": "openai/codex rust-v0.142.0 在 GitHub 发布，新增 `/usage` 使用限制 reset credits 展示与兑换、远程插件分区和推荐安装、可配置 rollout token budgets、线程/turn 级 multi-agent delegation 控制、受限 indexed web-search mode，以及 UTC 时间提醒和当前时间查询能力。",
    "why": "这次更新集中在“长任务怎样被约束和审计”：预算、插件、web search、时间提醒和多 Agent 委派都会影响 Agent 能看什么、装什么、花多少、何时停止。新手升级前应先核对配置和预算提醒，再让它进入真实仓库。",
    "sourceLabel": "OpenAI Codex GitHub Release",
    "sourceUrl": "https://github.com/openai/codex/releases/tag/rust-v0.142.0",
    "articleIdea": "候选：Codex 0.142.0 下怎样给长任务设置预算、插件和多 Agent 边界"
  },
  {
    "date": "2026-06-22",
    "tag": "建站安全",
    "title": "Vercel CLI 5.14.5 支持 Blob signed URL：一条命令生成短期上传/读取链接",
    "summary": "Vercel Changelog 显示，Vercel CLI 新增 `vercel blob presign` 与 `vercel blob signed-token` 能力，可为 Vercel Blob 生成 scoped URL：限定单个操作、单个 pathname 和最长 7 天有效期，并支持内容类型、大小限制、JSON 输出和 delegation token。",
    "why": "个人网站和小工具经常需要临时上传图片、下载私有文件或让前端直传对象存储。signed URL 的重点不是“省一个后端接口”，而是把长期读写 token 留在服务器侧，只把短期、单用途、可过期的链接交给浏览器或 Agent。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-cli-now-supports-signing-blob-urls",
    "articleIdea": "候选：Vercel Blob signed URL 在个人站上传与私有下载中的安全用法"
  },
  {
    "date": "2026-06-21",
    "tag": "AI 编程",
    "title": "Qwen Code v0.18.5 发布：集中修复终端 Agent 的边界、配置与 MCP 资源展示",
    "summary": "QwenLM/qwen-code v0.18.5 在 2026 年 6 月 21 日发布，更新包含工作区 shell 目录边界、安装路径与临时路径边界、dot-prefixed ignore 文件、LSP socket 端口、环境变量严格解析、Windows 文件 mention、MCP resources 与 prompts 展示等大量修复。",
    "why": "终端 AI Agent 已经能读写文件、运行命令、接入 MCP 和 provider；升级时最值得关注的不是模型名，而是边界是否清楚、错误输入是否被拒绝、资源是否可见可审计。新手可以借这次更新建立升级前试跑清单：只读总结、小补丁、MCP 资源列举、环境变量边界和回退记录。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.18.5",
    "articleIdea": "已扩写：Qwen Code v0.18.5 终端 AI Agent 升级前安全检查"
  },
  {
    "date": "2026-06-21",
    "tag": "AI 终端",
    "title": "opencode v1.17.9 发布：修复 step limit、Devstral 识别与 Copilot 请求 headers",
    "summary": "opencode v1.17.9 在 2026 年 6 月 21 日发布，核心修复包括遵守配置的 agent step limits、provider ID 大小写不一致时的 Devstral 模型检测、向 Copilot model requests 传递自定义 headers，并新增 GLM-5.2 high/max thinking variants。",
    "why": "这类更新提醒新手：终端 Agent 的稳定性经常来自“任务到步数上限时怎样收尾”“provider 名称怎样匹配”“请求头是否按配置透传”这些细节。做自动化任务时，应给 Agent 设置明确步数、最终文本响应和日志检查，不要让任务在中途失败后只留下半截输出。",
    "sourceLabel": "opencode GitHub Release",
    "sourceUrl": "https://github.com/anomalyco/opencode/releases/tag/v1.17.9",
    "articleIdea": "候选：用 opencode step limits 做长任务收尾与失败记录检查"
  },
  {
    "date": "2026-06-21",
    "tag": "AI 安全",
    "title": "Checkmarx One 3.60 GA：MCP Server 与 AI Supply Chain scanner 进入代码安全工作流",
    "summary": "Checkmarx One 3.60 发布 MCP Server 与 AI Supply Chain scanner：前者让开发者和 AppSec 团队可从 Claude、Cursor、Windsurf、Kiro、Copilot Chat 等 AI 助手或 IDE 聊天界面进入安全工作流，后者可在代码仓库集成项目中识别模型、AI SDK、AI Agent、MCP client/server 等 AI 资产并触发扫描。",
    "why": "AI 编程工具的风险已经从“某个包有没有漏洞”扩展到“仓库里有哪些模型、Agent、MCP 入口和自动修复权限”。新手可以把这次更新当成 AI-BOM 和最小权限接入的提醒：先盘点资产、确认仓库触发范围，再让聊天助手参与查询和修复建议，不要直接把安全治理交给未复核的自动化。",
    "sourceLabel": "Checkmarx Docs",
    "sourceUrl": "https://docs.checkmarx.com/en/34965-281369-multi-tenant-current.html",
    "articleIdea": "已扩写：Checkmarx AI Supply Chain 与 MCP Server 新手安全盘点清单"
  },
  {
    "date": "2026-06-20",
    "tag": "AI 编程",
    "title": "Cline CLI v3.0.29 发布：修复 Z.ai metadata，并回退模型显示方式",
    "summary": "Cline CLI v3.0.29 在 2026 年 6 月 20 日发布，隐藏 Cline free models 的成本显示，修复通过 Cline provider 访问 Z.ai models 时的 model metadata resolution，并回退 v3.0.28 的 model-name-only 显示变化，让 model picker、selector 和 status bar 回到此前行为。",
    "why": "模型选择器、状态栏和 provider metadata 看似只是 UI 细节，但会影响新手判断自己正在调用哪个模型、是否产生费用、是否选错 provider。升级 Cline CLI 后，建议先核对模型列表、状态栏显示和免费模型成本提示，再跑真实项目任务。",
    "sourceLabel": "Cline GitHub Release",
    "sourceUrl": "https://github.com/cline/cline/releases/tag/cli-v3.0.29",
    "articleIdea": "候选：AI 编程 CLI 升级后怎样核对模型选择、费用提示和 provider metadata"
  },
  {
    "date": "2026-06-20",
    "tag": "AI 编程",
    "title": "Qoder CN 1.3.0 统一个人版 credits，并开放内置专家 Agent 与自定义子 Agent 配置",
    "summary": "阿里云 Qoder CN release notes 显示，1.3.0 将个人版用量整合为统一 credits 池，覆盖 Qoder CN IDE、JetBrains 插件、QoderWork CN、Qoder CN CLI、QoderWake CN、移动端与 Cloud Agents；同时新增内置专家 Agent 自定义提示词，以及自定义 subagent 指定模型能力。",
    "why": "国产 AI 编程套件也在从单一 IDE 插件走向账号、CLI、桌面协作、移动端和云 Agent 的统一工作流。对新手来说，重点不是追额度活动，而是学会把专家 Agent、子 Agent 模型、记忆、skills 和代码索引放进同一套账号与数据保留边界里管理。",
    "sourceLabel": "阿里云帮助文档",
    "sourceUrl": "https://help.aliyun.com/en/lingma/product-overview/qoder-cn-update-log",
    "articleIdea": "候选：Qoder CN 统一 credits 后，个人开发者怎样管理 IDE、CLI、Agent 与数据迁移边界"
  },
  {
    "date": "2026-06-20",
    "tag": "AI 终端",
    "title": "Claude Code 2.1.185/2.1.183 调整等待提示，并强化 destructive 命令与自动模式安全",
    "summary": "Claude Code changelog 显示，2.1.185 将流式响应停顿提示改为更准确的等待与重试文案，并把触发阈值从 10 秒调到 20 秒；2.1.183 还强化 auto mode safety，阻止未明确要求时的 git reset、git clean、git stash drop、terraform destroy 等破坏性操作，并修复子 Agent WebSearch、Windows Terminal TUI、headless/SDK MCP auth-stub 暴露等问题。",
    "why": "终端 Agent 的体验不只看模型能力，还要看等待反馈、权限边界、子 Agent 稳定性和 Windows 终端可靠性。新手升级这类工具时，应重点回归测试自动模式、破坏性命令拦截、MCP 鉴权和长任务输出，而不是只看版本号。",
    "sourceLabel": "Claude Code Docs",
    "sourceUrl": "https://code.claude.com/docs/en/changelog",
    "articleIdea": "候选：Claude Code 2.1.183 安全改动下，怎样回归测试终端 Agent 的自动模式"
  },
  {
    "date": "2026-06-19",
    "tag": "AI 建站",
    "title": "Cloudflare 推出 AI Agent 临时账号，支持先部署 Worker 再认领",
    "summary": "Cloudflare 发布 Temporary Accounts for Agents：当 Agent 使用 Wrangler 部署 Worker 但没有 Cloudflare 凭据时，可以按 CLI 提示改用 `wrangler deploy --temporary`，先部署到临时预览账号，拿到 60 分钟内可认领的 claim URL，再由人决定是否转为正式账号。",
    "why": "这让 Agent 可以完成“写代码、部署、访问验证”的闭环，同时避免一开始就暴露正式 API token。新手应把它用于原型、演示和可丢弃预览，并保留人工认领、验收和正式 CI/CD 的边界。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/temporary-accounts/",
    "articleIdea": "已扩写：Cloudflare 临时账号下，AI Agent 怎样先部署、再认领和验收 Worker"
  },
  {
    "date": "2026-06-19",
    "tag": "AI 编程管理",
    "title": "GitHub Copilot usage metrics API 新增 per-user AI credit 用量字段",
    "summary": "GitHub Changelog 宣布 Copilot usage metrics API 在企业和组织级用户报表中加入 `ai_credits_used` 字段，可在单日和 28 日用户级报告中查看每个用户消耗的 AI credits；官方强调它是用量分析信号，不是最终账单明细。",
    "why": "AI 编程工具进入用量计费后，团队不能只看席位数量，还要看哪些工作流真正消耗 credits、是否需要预算阈值和采用率分析。新手管理员应先把它用于趋势观察，不要把单一字段误当成模型或功能级成本归因。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-19-ai-credits-consumed-per-user-now-in-the-copilot-usage-metrics-api/",
    "articleIdea": "候选：怎样用 Copilot usage metrics API 观察 AI credit 用量，而不把它误当账单"
  },
  {
    "date": "2026-06-18",
    "tag": "AI 团队管理",
    "title": "OpenAI 为 ChatGPT Enterprise 增加 credit usage analytics 与 spend controls",
    "summary": "OpenAI 发布 ChatGPT Enterprise 新用量分析和支出控制，Global Admin Console 可按用户、产品和模型查看 ChatGPT 与 Codex credit 消耗，并通过统一 Cost API 接入内部系统；管理员还可设置默认限制、分组限制和个人例外。",
    "why": "Codex 等 AI 开发工具在企业内扩散后，治理重点会从“能不能用”转向“谁在用、花在哪里、怎样给高价值工作留额度”。这类功能适合团队建立透明预算和培训信号，但不应被简化成压低使用量的单一指标。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/chatgpt-enterprise-spend-controls/",
    "articleIdea": "候选：研发团队怎样用 credit analytics 观察 Codex/ChatGPT 使用，而不是只做成本控制"
  },
  {
    "date": "2026-06-18",
    "tag": "AI 安全",
    "title": "Cloudflare 拆解自动化漏洞发现 harness：从单次提示走向持续扫描流水线",
    "summary": "Cloudflare Blog 发布 Build your own vulnerability harness，拆解多阶段漏洞发现与自动化 triage 架构，强调不要把未来寄托在单一模型、单个提示或一次性 agent session 上，而要用可替换模型、跨模型验证、状态控制和误报压缩来形成持续扫描流水线。",
    "why": "对安全和平台团队来说，AI 漏洞发现的关键不是“换一个更强模型就够了”，而是把发现、验证、去重、跨仓依赖和人工修复队列设计成可审计系统。新手可先借鉴 harness 思路做只读扫描和结果复核，不要直接接入生产修复动作。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/build-your-own-vulnerability-harness/",
    "articleIdea": "候选：怎样把 AI 漏洞扫描从一次性 prompt 改成可复核的 harness"
  },
  {
    "date": "2026-06-18",
    "tag": "AI Agent",
    "title": "Google 回顾 A2A 一周年：多 Agent 协作开始从概念走向工程交接",
    "summary": "Google Developers Blog 介绍 A2A 协议一周年进展，强调专门 Agent 可以通过共同协议安全接手任务，帮助主 Agent 避免上下文污染，并把生命科学、支付、实时数据、DevOps 和受监管网络等场景拆给专业能力处理。",
    "why": "这提示新手不要把多 Agent 理解成“更多聊天窗口”，而要关注交接边界、最小输入、输出验收和审计记录。A2A 适合处理需要专门能力、独立状态或敏感边界的任务，不适合把所有普通工具调用都复杂化。",
    "sourceLabel": "Google Developers Blog",
    "sourceUrl": "https://developers.googleblog.com/how-a2a-is-building-a-world-of-collaborative-agents/",
    "articleIdea": "已扩写：Google A2A 协作 Agent 新手交接、边界和验收清单"
  },
  {
    "date": "2026-06-18",
    "tag": "AI 编程",
    "title": "MAI-Code-1-Flash 扩展到更多 GitHub Copilot 使用入口",
    "summary": "GitHub 宣布 Microsoft 的小型编码模型 MAI-Code-1-Flash 现在可用于 Copilot CLI、GitHub Copilot app、GitHub.com Copilot Chat、Visual Studio、GitHub Mobile、JetBrains IDE、Eclipse 和 Xcode；Free、Student、Pro、Pro+ 与 Max 计划逐步开放。",
    "why": "小模型进入更多 Copilot 入口后，日常补全、轻量问答和低延迟任务可能会有更多默认选择。新手应把它当作“适合小而快任务的候选模型”，并用自己的仓库任务对比质量、速度和是否支持团队策略。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-18-mai-code-1-flash-available-on-more-copilot-surfaces/",
    "articleIdea": "候选：怎样在 Copilot 多入口里评估小型编码模型的速度、质量和适用任务"
  },
  {
    "date": "2026-06-18",
    "tag": "代码审查",
    "title": "Copilot code review 支持仓库根目录 AGENTS.md，并改进草稿 PR 请求入口",
    "summary": "GitHub Changelog 说明 Copilot code review 现在会读取仓库根目录的 AGENTS.md，并把相关说明用于审查反馈；同时草稿 PR 可以更直接地通过 reviewer picker 请求 Copilot，时间线中的部分 Copilot review 事件也会折叠显示。",
    "why": "这让团队约定、代码风格和审查重点更容易进入 AI 代码审查流程。新手应先把 AGENTS.md 写成可执行规则，而不是口号，并用草稿 PR 检查 Copilot 是否真的按仓库约定给出反馈。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-18-copilot-code-review-agents-md-support-and-ui-improvements/",
    "articleIdea": "候选：AGENTS.md 怎样写，才能让 AI 代码审查更贴近仓库约定"
  },
  {
    "date": "2026-06-17",
    "tag": "Agent 安全",
    "title": "Vercel Connect 公测：让 Agent 按任务获取短期外部服务 token",
    "summary": "Vercel 发布 Connect 公测，应用和 Agent 可以通过 connector 访问 Slack、GitHub、Salesforce、自定义 API 和 MCP server 等外部服务，并在运行时请求短期、可收窄范围的 token，减少在环境变量中保存长期 provider secret 的需求。",
    "why": "Agent 接外部服务时最容易出问题的是长期密钥、权限过宽和环境混用。Vercel Connect 把 connector、scoped token、环境绑定、撤销和触发器放到同一套流程里，适合新手学习最小权限接入。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-connect-secure-access-to-external-services-for-your-agents",
    "articleIdea": "已扩写：Vercel Connect 公测后，Agent 怎样安全访问 Slack、GitHub 和外部服务"
  },
  {
    "date": "2026-06-17",
    "tag": "AI Agent",
    "title": "Vercel 发布 eve 公测，把 Agent 定义成可读的文件目录",
    "summary": "Vercel 宣布 eve open-source agent framework 进入 public preview。eve 采用 filesystem-first 方式组织 Agent，目录中可以包含模型配置、instructions、tools、skills、subagents、channels 和 schedules，并内置 durable execution、sandboxed compute、human-in-the-loop approvals 与 evals。",
    "why": "这与近期 Flue、Agents SDK、Copilot agent finder 的方向一致：Agent 正从单个提示词走向可版本化、可审查、可运行的工程单元。新手可以先观察文件结构和审批边界，再决定是否把真实渠道接进去。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/introducing-eve-an-open-source-agent-framework",
    "articleIdea": "候选：filesystem-first Agent 框架怎样帮助团队审查 tools、skills、channels 和 schedules"
  },
  {
    "date": "2026-06-17",
    "tag": "AI Agent",
    "title": "GitHub Copilot agent finder 上线，开始按任务发现 MCP、skills 与 agents",
    "summary": "GitHub 发布 Copilot agent finder：开发者用自然语言描述任务后，Copilot 会在指定 registry 中搜索 AI resources，返回排序后的候选，并按需拉取相关 MCP servers、skills、agents、canvases 或 tools；官方说明它实现了开放的 ARD 规范。",
    "why": "这能减少“把所有工具都预加载进上下文”的做法，但也把资源来源、registry 信任、权限审批和安装记录变成新的基础工作。新手应先用只读任务验证候选，再决定是否长期保留。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-17-agent-finder-for-github-copilot-now-available/",
    "articleIdea": "已扩写：GitHub Copilot agent finder 与 ARD 新手接入流程"
  },
  {
    "date": "2026-06-17",
    "tag": "AI Agent",
    "title": "Cloudflare 介绍 Flue 如何把 Agent framework 接到 Agents SDK 运行时",
    "summary": "Cloudflare 介绍 Flue 作为首个构建在 Agents SDK primitives 之上的开放框架，强调 framework、harness、runtime 三层分工，并把 durable execution、dynamic code execution、durable filesystem 和 dynamic workflows 作为生产 Agent 的底座能力。",
    "why": "Agent 从本地演示走向生产时，最容易出问题的是中断恢复、沙箱执行、状态持久化和工具凭据隔离。把这些能力放到运行时层，可以让新手先测试恢复和审批，再扩展到 Slack、GitHub、Linear 等 channel。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/agents-platform-flue-sdk/",
    "articleIdea": "已扩写：Cloudflare Flue 与 Agents SDK 分层、恢复和沙箱验收路线"
  },
  {
    "date": "2026-06-17",
    "tag": "AI 编程",
    "title": "GitHub Copilot app 正式 GA，桌面端成为 agent-driven development 入口",
    "summary": "GitHub 宣布 Copilot app 已在 macOS、Windows 和 Linux 上正式可用，定位为原生 GitHub 的 agent-driven development 桌面入口，可从应用中启动 Copilot 会话并围绕仓库与 pull request 工作。",
    "why": "桌面 Agent 工具会把本地文件、GitHub 登录状态、PR 审查和长任务会话放到同一个入口。团队启用前应检查账户范围、仓库权限、会话日志、可回滚提交和是否需要独立测试仓库。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-17-github-copilot-app-generally-available/",
    "articleIdea": "候选：GitHub Copilot app GA 后，怎样用测试仓库验证桌面 Agent 工作流"
  },
  {
    "date": "2026-06-17",
    "tag": "开发工具",
    "title": "GitHub CLI 新增 gh repo read-file 与 read-dir，可不克隆读取远程仓库内容",
    "summary": "GitHub CLI 增加 `gh repo read-file` 和 `gh repo read-dir`，开发者可以直接从终端读取有权限访问的公开或私有仓库文件与目录；官方示例场景包括快速查看 README、检查配置、自动化脚本和 AI agent workflow。",
    "why": "这对排查、脚本和 Agent 很实用：很多任务只需要读远程配置，不需要完整 clone。新手应先确认 gh 版本、仓库权限和输出记录，避免把只读检查误升级成写入或部署流程。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-17-read-remote-repository-content-with-github-cli/",
    "articleIdea": "候选：怎样用 gh repo read-file / read-dir 做远程仓库只读检查和 Agent 上下文补充"
  },
  {
    "date": "2026-06-17",
    "tag": "AI 编程",
    "title": "Qwen Code v0.18.3 发布，继续修复 CLI 提示、计划模式和提问取消流程",
    "summary": "QwenLM/qwen-code 在 6 月 17 日连续发布 v0.18.2 与 v0.18.3，最新版本包含取消 ask_user_question 后停止、slash suggestion 描述单行截断、release PR 检查、以及 plan mode 中 `exit_plan_mode` 声明等修复。",
    "why": "这类小版本不适合写成大文章，但对日常 Agent CLI 稳定性很关键。使用 Qwen Code 的读者应关注升级后的计划模式、提问取消、提示渲染和团队自动化发布检查是否符合预期。",
    "sourceLabel": "Qwen Code GitHub Releases",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.18.3",
    "articleIdea": "候选：Qwen Code 小版本升级后，怎样回归测试 CLI 交互、计划模式和 release 检查"
  },
  {
    "date": "2026-06-16",
    "tag": "AI Agent",
    "title": "Cloudflare Agents SDK v0.16.1 强化浏览器自动化、Codemode 与恢复能力",
    "summary": "Cloudflare 发布 Agents SDK v0.16.1，Agent 现在可以通过 Browser Run 使用耐久 `browser_execute` 工具操作真实浏览器，通过 Codemode 用 typed connectors 执行外部系统代码，并在部署、Durable Object 回收和连接波动后更可靠地恢复。",
    "why": "这类能力让 AI Agent 更接近真实生产流程，但也带来审批、回放、浏览器会话和审计边界。新手应先从只读页面检查、审批暂停和恢复验证开始，而不是直接让 Agent 操作生产后台。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-16-agents-sdk-v0161/",
    "articleIdea": "已扩写：Cloudflare Agents SDK v0.16.1 新手接入浏览器自动化、Codemode 与恢复机制"
  },
  {
    "date": "2026-06-16",
    "tag": "开发环境",
    "title": "Vercel Sandbox 最长运行时间从 5 小时提高到 24 小时",
    "summary": "Vercel Sandbox 现在可运行最长 24 小时的不间断会话，面向大规模数据处理、端到端测试流水线和长时间 agentic workflow；官方建议可与 persistent sandboxes 搭配使用，让扩展运行期间保留状态。",
    "why": "更长沙箱适合 AI 代理跑测试、构建和批处理，但也更需要停止条件、日志、资源上限和状态清理。把超时调长前，应先确认任务是否真的需要 24 小时以及失败后怎样恢复。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-sandbox-can-now-run-for-up-to-24-hours",
    "articleIdea": "候选：Vercel Sandbox 24 小时会话下，怎样给长测试和 AI 代理任务设置停止条件"
  },
  {
    "date": "2026-06-16",
    "tag": "Codex",
    "title": "OpenAI Codex 将桌面控制、Chrome 扩展和记忆能力扩展到 EEA、英国与瑞士",
    "summary": "OpenAI Codex changelog 显示，EEA、英国和瑞士用户开始获得更多 Codex app 能力：macOS 与 Windows Computer Use、Codex Chrome extension、可选 Memories，以及面向 ChatGPT Pro macOS 用户的 Chronicle 研究预览。",
    "why": "这说明本地应用控制、已登录浏览器任务和长期偏好记忆正在覆盖更多地区。团队启用前仍要检查区域默认值、记忆是否开启、浏览器登录上下文和敏感操作审批。",
    "sourceLabel": "OpenAI Codex Changelog",
    "sourceUrl": "https://developers.openai.com/codex/changelog?type=codex-app#month-2026-06",
    "articleIdea": "候选：Codex 区域功能扩展后，怎样检查 Computer Use、Chrome 扩展和记忆默认值"
  },
  {
    "date": "2026-06-16",
    "tag": "代码质量",
    "title": "GitHub Code Quality 将在 2026 年 7 月 20 日进入 GA 并改为付费产品",
    "summary": "GitHub 宣布 Code Quality 将在 2026 年 7 月 20 日从 public preview 转为 GA，可购买使用；定价包含每月每活跃提交者 10 美元基础订阅，以及 Copilot code review、AI-assisted detection、Copilot Autofix 等 AI 能力的用量计费。",
    "why": "代码质量门禁、覆盖率规则和 AI 审查会直接影响团队成本与合并流程。管理员应在 7 月 20 日前确认哪些仓库启用、哪些质量阈值会阻止合并，以及是否需要关闭不再使用的仓库配置。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-16-github-code-quality-generally-available-july-20-2026",
    "articleIdea": "候选：GitHub Code Quality GA 前，怎样盘点仓库启用范围、质量门禁和 AI 用量成本"
  },
  {
    "date": "2026-06-16",
    "tag": "AI 模型",
    "title": "Vercel AI Gateway 接入 GLM 5.2，模型上下文窗口升级到 100 万 token",
    "summary": "Vercel AI Gateway 新增 `zai/glm-5.2`，官方称它面向长周期工程任务，能在单个任务中保留项目级上下文，并把上下文窗口从 GLM 5.1 的 20 万 token 提高到 100 万 token。",
    "why": "大上下文模型适合长代码库分析和多文件修改，但也更容易放大提示、成本和验证难度。新手应先用小仓库对比输出质量、调用费用、重试行为和是否真的需要 100 万 token。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/glm-5-2-now-available-on-ai-gateway",
    "articleIdea": "候选：GLM 5.2 接入 AI Gateway 后，怎样评估大上下文模型是否适合工程任务"
  },
  {
    "date": "2026-06-15",
    "tag": "建站工具",
    "title": "Vercel Functions 的 Node.js 与 Python 运行时可设置最长 30 分钟",
    "summary": "Vercel Functions 现在支持在 Pro 和 Enterprise 团队中把 Node.js、Python 运行时的执行时间设置到 30 分钟，适合长 LLM 推理、几分钟流式响应、文档和媒体处理、OCR、网页抓取、浏览器自动化、Workflow 步骤和 Queue handler。",
    "why": "更长时长能减少 AI 长任务被硬超时截断的情况，但官方明确说明超过 800 秒仍处于 beta，并要求 Fluid Compute。站长应只给必要路径设置 `maxDuration`，同时验证成本、日志、幂等重试和失败提示。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-functions-can-now-run-up-to-30-minutes",
    "articleIdea": "选题：Vercel 30 分钟 Functions 入门，怎样给 AI 长任务设置超时、队列和验收边界"
  },
  {
    "date": "2026-06-15",
    "tag": "开发安全",
    "title": "Claude Code v2.1.178 增加参数级权限规则，并强化嵌套 Skills 与 subagent 检查",
    "summary": "新版增加 `Tool(param:value)` 权限匹配和通配符，支持在嵌套 `.claude/skills` 中加载目录级 skill，并让最近目录的 agent、workflow、output-style 在冲突时优先生效；自动模式下 subagent 启动前也会先经过分类器检查。",
    "why": "这些改动直接影响 monorepo、团队模板、subagent 权限和远程控制排错。升级后不能只看版本号，应回归测试允许/拒绝规则、同名 skill、project-scope workflow 保存位置和后台会话状态。",
    "sourceLabel": "Claude Code GitHub Release",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.178",
    "articleIdea": "选题：Claude Code v2.1.178 升级后怎样回归测试权限、嵌套 Skills、subagent 与远程控制"
  },
  {
    "date": "2026-06-15",
    "tag": "AI 管理",
    "title": "Copilot 使用指标引入服务端遥测，活跃用户统计会更接近账单与活动日志",
    "summary": "GitHub Copilot usage metrics API 现在会把服务端确认的活跃用户补进单日和 28 天企业报告，使部分过去因客户端遥测缺失而没有出现在报表里的已活跃、已计费用户被统计进 DAU。",
    "why": "团队可能看到顶层活跃用户数上升，但这些新增用户暂时不会带来 IDE、功能、模型或代码行等细分维度。管理者应把它看成指标口径变化，并重新解释采用率、成本归因和缺失明细。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-15-copilot-usage-metrics-now-include-more-of-your-active-users/",
    "articleIdea": "候选：Copilot 活跃用户统计口径变化后，怎样重读 DAU、明细缺口与成本报表"
  },
  {
    "date": "2026-06-15",
    "tag": "Web 开发",
    "title": "Auth0 加入 Vercel Marketplace，可为 Next.js 项目自动配置登录能力",
    "summary": "Vercel Marketplace 新增 Auth0 集成，支持为 Vercel 项目自动创建 Auth0 application，面向 Next.js 应用提供 Auth0 Next.js SDK、用户管理、sessions、roles，并在 Development、Preview、Production 环境之间同步认证配置。",
    "why": "身份系统常常是原型走向生产的第一道门槛。Marketplace 集成可以减少手工复制回调地址和环境变量的错误，但仍要核对环境隔离、角色权限、回调 URL、密钥管理和预览环境登录行为。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/auth0-joins-the-vercel-marketplace",
    "articleIdea": "候选：Next.js 项目第一次接入 Auth0 时，怎样检查环境、回调地址和角色边界"
  },
  {
    "date": "2026-06-15",
    "tag": "前端体验",
    "title": "WebKit 提醒 Customizable Select 不能只用图标或色块替代选项文本",
    "summary": "Safari 27 将支持 Customizable Select，开发者可以样式化原生 `＜select＞`，但 WebKit 强调每个 `option` 必须保留文本内容或可访问文本属性；图标、色块和插图只能增强选项，不能替代含义。",
    "why": "只用视觉元素会同时破坏普通用户理解、屏幕阅读器输出和不支持新特性的浏览器回退。前端新手应把文字当作基线，再用 `@supports (appearance: base-select)` 增强样式。",
    "sourceLabel": "WebKit Blog",
    "sourceUrl": "https://webkit.org/blog/18117/the-golden-rule-of-customizable-select/",
    "articleIdea": "候选：Customizable Select 新特性下，怎样同时保留文字、可访问性和渐进增强"
  },
  {
    "date": "2026-06-15",
    "tag": "建站工具",
    "title": "Vercel 将 Hobby 用户可创建的 Blob store 上限从 5 个提高到 100 个",
    "summary": "Vercel Hobby 用户现在最多可以创建 100 个 Blob store，适合按项目、环境或区域拆分对象存储；官方同时提醒，存储容量、操作次数和传输量限制仍然适用。",
    "why": "更多 store 能改善原型和多个小站之间的隔离，但不代表免费容量同步扩大。站长仍应记录每个 store 的用途、访问方式和清理责任，并在拆分前检查用量与费用限制。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/increased-blob-store-limit-for-hobby-users",
    "articleIdea": "候选：多个个人站怎样划分 Blob store，并避免把数量上限误当成容量上限"
  },
  {
    "date": "2026-06-13",
    "tag": "Web 开发",
    "title": "Vercel Workflow SDK 在 Nitro v3 原生运行，步骤可直接使用服务器端 API",
    "summary": "Workflow SDK 与 Nitro v3 的原生集成进入 beta，`use step` 函数现在与应用其余部分运行在同一打包运行时，可直接调用 Nitro `useStorage()` 等服务器 API；开发服务器还会在 `/_workflow` 提供工作流检查与调试界面。",
    "why": "原生集成减少了独立 bundle 与运行时之间的割裂，依赖追踪和 tree-shaking 也有助于缩小构建输出；但 beta 阶段仍应先验证存储、重试、长任务和部署行为，再迁移关键工作流。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/workflow-sdk-now-runs-natively-in-nitro-v3",
    "articleIdea": "候选：Nitro v3 原生 Workflow SDK 入门，怎样编写、观察和调试第一个持久化步骤"
  },
  {
    "date": "2026-06-13",
    "tag": "开发工具",
    "title": "Claude Code v2.1.176 修补模型白名单绕过，并集中修复远程控制与 Windows 后台会话",
    "summary": "新版阻止模型别名通过 `ANTHROPIC_DEFAULT_*_MODEL` 环境变量跳转到白名单外模型，`/fast` 也会拒绝切换到禁止模型；同时修复远程控制静默切换模型、Windows 后台服务只读目录、后台会话恢复和 hooks 路径条件等问题。",
    "why": "这是 v2.1.175 模型治理更新后的关键补丁，说明白名单、别名、快捷切换和远程会话必须一起验证。使用后台 Agent 或远程控制的团队应升级后复测实际模型、目录、账号切换与 daemon 状态。",
    "sourceLabel": "Claude Code GitHub Release",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.176",
    "articleIdea": "候选：Claude Code 升级后怎样回归测试模型白名单、Remote Control 与 Windows 后台服务"
  },
  {
    "date": "2026-06-12",
    "tag": "建站工具",
    "title": "Vercel Drop 支持把文件、文件夹或 ZIP 直接拖进浏览器发布",
    "summary": "Vercel Drop 不要求 Git、CLI 或本地配置，可直接上传静态站或框架项目并发布到生产网址；框架项目会自动检测和构建，静态站顶层没有 `index.html` 时可以手动选择根页面。",
    "why": "它适合原型、一次性站点和首次上线验证，但每次拖拽都会创建新项目，也不会随代码提交自动部署。需要持续更新时应连接 Git，并重新核验根页面、资源路径、构建结果和敏感文件边界。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-drop",
    "articleIdea": "选题：Vercel Drop 拖拽发布入门，怎样先上线原型，再迁移到 Git 持续部署"
  },
  {
    "date": "2026-06-12",
    "tag": "AI 运维",
    "title": "Cloudflare AI Gateway 日志新增 User-Agent 记录与筛选",
    "summary": "AI Gateway 日志现在会记录发起请求的客户端 User-Agent，并支持等于、不等于和包含筛选，可区分 `openai-python`、自定义应用或 Cloudflare Worker 等流量来源。",
    "why": "多 SDK、多应用共用网关时，客户端标识能帮助定位异常请求、迁移影响和成本来源；但 User-Agent 可以缺失或被修改，仍应结合 API key、项目标签、请求元数据和实际日志判断。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-12-user-agent-logging/",
    "articleIdea": "候选：AI Gateway 多客户端排查清单，怎样结合 User-Agent、密钥与元数据定位请求"
  },
  {
    "date": "2026-06-12",
    "tag": "国产 AI",
    "title": "Qwen Code v0.18.0 发布稳定版，整合 Skills、记忆、后台 Agent 与计划审批",
    "summary": "Qwen Code v0.18.0 把此前 nightly 中的大批能力带入稳定版，包括 `/skills` 选择器、用户级自动记忆、`/fork` 后台 Agent、`/stats` 跨会话统计、`/compress-fast`、Plan Approval Gate、默认 loop/cron 工具，以及桌面应用和 ACP 集成改进。",
    "why": "稳定版让终端 Agent 的长期指令、复用流程、后台任务和上下文管理更容易组合，但功能面明显扩大后，权限、定时触发、自动记忆与实验性 Agent Team 都需要分层启用，并以实际 diff、测试和日志验收。",
    "sourceLabel": "Qwen Code GitHub Release",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.18.0",
    "articleIdea": "选题：Qwen Code v0.18.0 稳定版入门，怎样组合 Skills、记忆、计划审批与后台任务"
  },
  {
    "date": "2026-06-12",
    "tag": "开发安全",
    "title": "Claude Code v2.1.175 强化托管模型白名单，Default 也不能绕过组织限制",
    "summary": "新版新增 `enforceAvailableModels` 托管设置：启用后，`availableModels` 白名单会同时约束 Default 模型；如果 Default 解析到禁止模型，会回退到第一个允许模型，用户或项目设置也不能扩大托管列表。",
    "why": "模型选择会影响费用、合规、数据范围和结果复现，仅隐藏选择器选项并不足够。管理员应在测试设备验证 Default、子 Agent、advisor 与错误配置行为，并通过 `claude doctor` 检查策略后再分批部署。",
    "sourceLabel": "Claude Code GitHub Release",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.175",
    "articleIdea": "选题：Claude Code 模型白名单治理入门，怎样验证 Default 回退与组织策略边界"
  },
  {
    "date": "2026-06-12",
    "tag": "开发工具",
    "title": "Claude Code v2.1.174 增加细分用量归因，并修复后台会话继承错误 Provider 环境",
    "summary": "VS Code 的 Account & usage 对话框现在可按缓存未命中、长上下文、子 Agent、Skill、Agent、插件与 MCP 查看最近 24 小时或 7 天用量；新版还修复后台会话错误继承启动 daemon 的 `ANTHROPIC_*` Provider 环境变量等问题。",
    "why": "细分归因有助于定位成本和上下文膨胀来源，Provider 环境隔离修复则降低后台任务使用错误网关、请求头或模型别名的风险；升级后仍应检查实际路由、账单与关键后台任务日志。",
    "sourceLabel": "Claude Code GitHub Release",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.174",
    "articleIdea": "候选：Claude Code 用量归因与后台会话排查清单，怎样定位成本和 Provider 配置漂移"
  },
  {
    "date": "2026-06-12",
    "tag": "AI 模型",
    "title": "Anthropic 暂停所有客户访问 Claude Fable 5 与 Mythos 5，其他 Claude 模型不受影响",
    "summary": "Anthropic 表示已遵从美国政府的出口管制指令，暂停所有客户对 Fable 5 与 Mythos 5 的访问，并正在争取恢复；官方明确说明其他 Anthropic 模型不受影响。",
    "why": "依赖单一前沿模型的应用可能突然失去可用性。团队应把模型可用性视为运行风险，准备可验证的替代模型、路由切换、质量回归与用户提示，而不是只在模型发布时更新配置。",
    "sourceLabel": "Anthropic",
    "sourceUrl": "https://www.anthropic.com/news/fable-mythos-access",
    "articleIdea": "候选：前沿模型突然不可用时，怎样准备路由回退、质量回归与用户沟通"
  },
  {
    "date": "2026-06-12",
    "tag": "国产 AI",
    "title": "Moonshot AI Kimi K2.7 Code 上线 Workers AI，支持长上下文、视觉与多轮工具调用",
    "summary": "Cloudflare 上线代码优化模型 Kimi K2.7 Code：采用 1T 总参数、每 token 激活 32B 的 MoE 架构，提供 262.1k token 上下文、视觉输入、多轮工具调用和 JSON Schema 结构化输出，并称其较 K2.6 少用 30% 推理 token。",
    "why": "长上下文和多轮工具调用适合持续编码与 Agent 任务，且从 K2.6 迁移时 API 参数无需变化；实际采用前仍要用自己的代码库评估质量、延迟和费用，并把官方 benchmark 视为供应方测试结果。",
    "sourceLabel": "Cloudflare Changelog",
    "sourceUrl": "https://developers.cloudflare.com/changelog/post/2026-06-12-kimi-k2-7-code-workers-ai/",
    "articleIdea": "候选：Kimi K2.7 Code 新手评测清单，怎样验证长上下文、工具调用与推理成本"
  },
  {
    "date": "2026-06-12",
    "tag": "AI Agent",
    "title": "Vercel AI SDK 7 引入 HarnessAgent，用统一接口运行 Claude Code、Codex 与 Pi",
    "summary": "实验性的 `HarnessAgent` 把 Claude Code、Codex 与 Pi 等成熟 agent harness 接入同一 API，统一处理 skills、沙箱、会话、权限流程、上下文压缩、运行配置和子 Agent，并支持 AI SDK 风格的 `generate()` 与 `stream()` 结果。",
    "why": "统一接口让团队更容易切换和比较 harness，也能复用现有 AI SDK 界面；但当前 adapters 位于 canary release，官方明确提示可能出现破坏性变化，首次实验应限制在可销毁沙箱和可验证任务中。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/program-agent-harnesses-with-ai-sdk",
    "articleIdea": "选题：AI SDK HarnessAgent 入门，怎样在沙箱中统一运行并比较不同编码 Agent"
  },
  {
    "date": "2026-06-12",
    "tag": "AI 代码审查",
    "title": "Copilot Code Review 新增组织级 Runner、内容排除与更完整自定义指令",
    "summary": "GitHub 现在允许组织管理员为 Copilot Code Review 设置并锁定默认 runner；代码审查开始遵守仓库、组织和企业级内容排除规则，同时移除了 `.github` 自定义指令文件原有的 4000 字符读取上限。",
    "why": "三项变化分别控制审查在哪里运行、可以读取什么、应遵循哪些规则，适合多仓库统一治理；团队仍需通过测试 PR 验证实际行为，并保留权限控制、测试、分支保护和人工复核。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-12-copilot-code-review-new-configurations-and-controls/",
    "articleIdea": "选题：Copilot Code Review 新控制项入门，怎样设置 runner、内容排除与仓库指令"
  },
  {
    "date": "2026-06-12",
    "tag": "CI/CD",
    "title": "GitHub Actions 公布自托管 Runner 最低版本与强制升级时间表",
    "summary": "自托管 runner 重新注册必须达到 `2.329.0` 或更高版本，并要在每次新版本发布后 30 天内升级才能继续接收任务；Data Residency 环境将在 7 月 31 日全面执行，GitHub Enterprise Cloud 将在 9 月 25 日全面执行。",
    "why": "只升级到一次性最低版本并不足够，关闭自动更新的 runner、旧镜像和缓存模板都可能在 brownout 或正式执行后停止接单；团队应尽快盘点版本、更新镜像与安装脚本，并监控运行时注释。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-12-github-actions-minimum-version-enforcement-timeline-for-self-hosted-runners/",
    "articleIdea": "候选：GitHub Actions 自托管 Runner 升级清单，怎样避免 CI 在强制执行日停摆"
  },
  {
    "date": "2026-06-11",
    "tag": "AI Agent",
    "title": "GitHub Agentic Workflows 进入公测，可用 Markdown 定义推理型工程自动化",
    "summary": "GitHub Agentic Workflows 允许开发者用自然语言 Markdown 定义 issue 分类、CI 失败分析和文档更新等任务，再编译为标准 Actions YAML，复用现有 runner group 与策略约束。",
    "why": "Agent 现在可以进入熟悉的 Actions 工作流，但公测阶段更应从只读、小范围、可审查任务开始。官方提供只读默认权限、沙箱、防火墙、safe outputs 和 threat detection，团队仍需检查生成的 YAML、日志、测试与最终差异。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-11-github-agentic-workflows-is-now-in-public-preview/",
    "articleIdea": "选题：GitHub Agentic Workflows 进入公测：新手怎样用 Markdown 安全自动化 issue、CI 与文档任务"
  },
  {
    "date": "2026-06-11",
    "tag": "AI 编程",
    "title": "OpenAI 宣布拟收购 Ona，为 Codex 增加客户可控的持久云端执行环境",
    "summary": "OpenAI 宣布拟收购 Ona，并计划把其安全云端执行与编排技术带入 Codex，让 Agent 可在客户自己的云环境中持续工作，在笔记本关闭后仍保留工具、系统与上下文。",
    "why": "长时间 Agent 任务不仅需要模型能力，也需要明确的运行位置、凭据范围、活动日志和审查流程。该交易仍需满足惯常交割条件与监管批准，在完成前两家公司保持独立。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/openai-to-acquire-ona/",
    "articleIdea": "候选：长时间 AI Agent 为什么需要持久环境、最小权限与可审查日志"
  },
  {
    "date": "2026-06-11",
    "tag": "开发工具",
    "title": "GitHub Copilot CLI 新增 /settings，把分散配置集中到统一入口",
    "summary": "新的 `/settings` 命令支持全屏搜索界面、行内设置、重置默认值和脚本调用，可管理原本分散在独立命令或配置文件中的选项，并在写入前执行 schema 校验。",
    "why": "统一入口能减少新手猜键名、写错值类型和破坏配置文件的概率，也便于记录与回退单项修改；但会话同步、实验功能和其他敏感设置仍需按团队政策逐项判断。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-11-copilot-cli-configure-everything-from-one-place-with-settings/",
    "articleIdea": "选题：Copilot CLI 新增 /settings：新手怎样统一管理自动更新、会话同步与实验设置"
  },
  {
    "date": "2026-06-11",
    "tag": "开发安全",
    "title": "GitHub Agentic Workflows 可使用内置 GITHUB_TOKEN，不再需要长期 PAT",
    "summary": "组织仓库中的 Agentic Workflow 现在可使用 GitHub Actions 内置 `GITHUB_TOKEN`，并通过 `copilot-requests: write` 权限把 AI credits 直接计入组织；官方同时提供 cost center 与单次运行费用控制。",
    "why": "减少长期 PAT 能降低密钥存储、轮换和泄露风险，但内置令牌仍应遵循最小权限。组织级计费不会参考用户级推理预算，启用前必须配置成本归属、运行上限和审查流程。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-11-agentic-workflows-no-longer-need-a-personal-access-token/",
    "articleIdea": "候选：Agentic Workflow 不再需要 PAT 后，怎样同时收紧权限与费用边界"
  },
  {
    "date": "2026-06-11",
    "tag": "CI/CD",
    "title": "github-actions[bot] 创建的 PR 经人工批准后可运行 CI/CD",
    "summary": "由 `github-actions[bot]` 创建的 PR 现在可在拥有仓库写权限的用户批准后运行 CI/CD，解决机器人改动可能在未经过 CI 的情况下被误合并的问题。",
    "why": "人工批准既让自动生成的改动可以接受正常测试，也防止未经审查的代码自动运行可能访问敏感信息的工作流。团队仍应把必需检查与分支保护配置为合并前门槛。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-11-bot-created-pull-requests-can-run-workflows-if-approved/",
    "articleIdea": "候选：机器人 PR 可以跑 CI 后，怎样设置审批与分支保护"
  },
  {
    "date": "2026-06-10",
    "tag": "开发安全",
    "title": "GitHub Copilot CLI 增加实验性 /security-review，支持提交前检查本地改动",
    "summary": "Copilot CLI 的新命令会分析当前本地代码改动，返回按严重性和置信度整理的安全发现与修复建议，重点覆盖注入、跨站脚本、不安全数据处理、路径遍历和弱加密等风险。",
    "why": "把安全检查放到提交前能更早发现常见漏洞，但该命令仍是 public preview 中的实验功能，只报告高置信度发现。开发者仍需检查 diff、运行测试，并结合 CodeQL、依赖与密钥扫描。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-10-dedicated-security-review-command-now-available-in-copilot-cli/",
    "articleIdea": "选题：Copilot CLI 加入 /security-review：新手怎样把 AI 安全审查放到提交前"
  },
  {
    "date": "2026-06-10",
    "tag": "AI 模型",
    "title": "Google 发布实验性 DiffusionGemma，以并行文本扩散探索更快本地生成",
    "summary": "DiffusionGemma 是基于 Gemma 4 的 26B MoE 开放模型，推理时激活 3.8B 参数，通过并行生成和迭代优化 256-token 区块，在专用 GPU 上可实现最高约 4 倍的文本生成速度。",
    "why": "并行生成适合低并发、本地和强调响应速度的交互流程，也能利用双向上下文进行自我修正；但 Google 明确说明它是实验模型，整体输出质量低于标准 Gemma 4，量化运行仍需要约 18GB VRAM。",
    "sourceLabel": "Google Developers Blog",
    "sourceUrl": "https://developers.googleblog.com/diffusiongemma-the-developer-guide/",
    "articleIdea": "候选：DiffusionGemma 新手实验路线：先理解速度、显存与输出质量取舍"
  },
  {
    "date": "2026-06-10",
    "tag": "AI Agent",
    "title": "Copilot Chat 可查看进行中的 Agent 状态，并搜索和追问历史会话",
    "summary": "GitHub 改进网页端 Copilot Chat 与 Copilot cloud agent 的交接：Chat 现在会显示进行中会话状态，并可读取 Agent 日志、按主题、标题或时间搜索历史会话，再继续追问或启动新任务。",
    "why": "Agent 长任务如果只有最终 PR，很难理解过程、验证内容和决策原因。会话日志与搜索能改善交接和复盘，但团队仍应以代码差异、测试结果和可审计记录作为最终依据。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-10-copilot-chat-now-sees-your-agent-sessions",
    "articleIdea": "候选：怎样用 Agent 日志和会话搜索复盘 AI 编程任务"
  },
  {
    "date": "2026-06-09",
    "tag": "供应链安全",
    "title": "npm v12 预告收紧安装默认值，将阻止未批准脚本与远程依赖",
    "summary": "预计 2026 年 7 月发布的 npm v12 将默认关闭依赖安装脚本，并默认禁止 Git 与远程 URL 依赖。npm 11.16.0 或更高版本已提供警告与 `npm approve-scripts` 迁移工具。",
    "why": "新默认值能缩小安装阶段执行恶意代码的风险，也可能让原生模块、Git 依赖和现有 CI 突然失败。项目应先审核脚本和依赖来源、建立最小允许列表，再在干净环境验证安装与构建。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12",
    "articleIdea": "选题：npm v12 将默认阻止依赖脚本与远程依赖：新手升级前检查清单"
  },
  {
    "date": "2026-06-09",
    "tag": "AI 安全",
    "title": "GitHub 为第三方编码 Agent 默认启用自动安全验证",
    "summary": "GitHub 的第三方编码 Agent 安全验证进入 GA。Claude、OpenAI Codex 等 Agent 创建代码后，GitHub 会用 CodeQL、Advisory Database 和 secret scanning 检查漏洞、新依赖与敏感信息，并让 Agent 尝试修复。",
    "why": "不同 Agent 生成的代码现在可以进入统一的仓库安全检查流程，而且不要求 GitHub Advanced Security 许可证；但自动修复仍需人工复核，仓库设置、权限边界和业务风险也不能只交给 Agent 判断。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-09-security-validation-for-third-party-coding-agents/",
    "articleIdea": "候选：第三方编码 Agent 安全验证上线后，团队还要人工检查什么"
  },
  {
    "date": "2026-06-09",
    "tag": "开发者大会",
    "title": "Apple WWDC26 发布会开启，开发者更新集中落在 AI、Xcode 27 与 Swift",
    "summary": "Apple WWDC26 于北京时间 6 月 9 日开启。官方大会入口汇总 Keynote、Platforms State of the Union 和超过 100 场开发者视频；首批开发者重点包括 Xcode 27 的 Agent 工作流、Swift 6.4 与新平台 SDK。",
    "why": "发布会本身适合用来建立更新全景，但真正影响开发工作的细节通常藏在 release notes 和技术视频中。新手应先看总览，再按 Xcode、Swift、AI 和目标平台拆分学习，不要只依据发布会演示升级生产项目。",
    "sourceLabel": "Apple Developer WWDC26",
    "sourceUrl": "https://developer.apple.com/wwdc26/",
    "articleIdea": "总览：Apple WWDC26 发布会后，开发者怎样按 Xcode、Swift、AI 与平台更新安排学习顺序"
  },
  {
    "date": "2026-06-09",
    "tag": "AI 编程",
    "title": "Claude Code 2.1.169 增加安全模式与 /cd，并修复多项 Windows 问题",
    "summary": "Claude Code 2.1.169 新增 `--safe-mode`，可临时禁用 CLAUDE.md、插件、skills、hooks 和 MCP server；同时加入 `/cd`，修复 Windows 上 `claude -p` 启动缓慢、Git 凭据弹窗与插件缓存问题。",
    "why": "终端 Agent 的自定义项越多，越难判断故障来自核心程序还是配置。安全模式提供了可重复的最小诊断入口，但定位后仍应逐项恢复并修复冲突，而不是长期绕过团队规则。",
    "sourceLabel": "Claude Code GitHub Releases",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.169",
    "articleIdea": "选题：Claude Code 2.1.169 增加安全模式：新手怎样排查插件、skills 和 MCP 冲突"
  },
  {
    "date": "2026-06-08",
    "tag": "开发工具",
    "title": "Apple 发布 Xcode 27 beta，把 Agent 计划、模拟器操作与截图验证放进编辑器",
    "summary": "Xcode 27 beta 让 Agent 计划以可编辑 Markdown 工件展示，支持在编辑器中管理会话；Agent 还能启动模拟器、安装和运行 App、合成触摸事件、截图验证，并通过插件接入 skills、MCP 与 ACP。",
    "why": "Agent 从写代码进一步进入计划、运行和界面验证流程，能减少工具切换，但也扩大了权限和误操作范围。Xcode 27 仍是 beta，只支持 Apple silicon Mac，重要项目要保留稳定工具链与人工验收。",
    "sourceLabel": "Apple Xcode 27 Beta Release Notes",
    "sourceUrl": "https://developer.apple.com/documentation/xcode-release-notes/xcode-27-release-notes",
    "articleIdea": "选题：Xcode 27 把 Agent 放进编辑器：新手怎样先审计划、再验证界面"
  },
  {
    "date": "2026-06-08",
    "tag": "编程语言",
    "title": "Swift 6.4 扩展跨平台能力，并加强测试、并发与高性能代码支持",
    "summary": "Apple WWDC26 的 Swift 更新介绍了 Swift 6.4 的日常语法改进、并发任务警告和跨平台 FilePath；Swift Testing 增加失败重试等能力，Subprocess 进入 1.0，Swift 也继续扩展到 Web、Android 与嵌入式环境。",
    "why": "Swift 不再只围绕 Apple App 开发演进，跨平台、测试与系统工具能力正在增强。新手可以先关注测试和 Subprocess 等直接可用改进，高级性能属性和所有权类型则应在基准测试后采用。",
    "sourceLabel": "Apple Developer WWDC26：What’s new in Swift",
    "sourceUrl": "https://developer.apple.com/videos/play/wwdc2026/262/",
    "articleIdea": "候选：Swift 6.4 新手更新路线：先学测试、Subprocess 和跨平台能力"
  },
  {
    "date": "2026-06-08",
    "tag": "开发安全",
    "title": "GitHub EMU 命名空间 IP allow list 进入 GA",
    "summary": "GitHub Enterprise Cloud 的 Enterprise Managed Users 现在可在用户命名空间仓库中强制执行原生 IP allow list；Web UI、Git 协议与 API 均受限制，PAT、App token 和 SSH key 等凭据也纳入策略。",
    "why": "企业用户拥有的仓库如果不受统一网络策略约束，会形成治理缺口。GA 更新让访问路径覆盖更完整，但管理员仍需验证允许地址、自动化出口和紧急访问流程，避免合法开发任务被意外阻断。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-08-ip-allow-list-coverage-for-emu-namespaces-in-general-availability/",
    "articleIdea": "候选：GitHub 企业 IP allow list 上线前检查：Web、Git、API 与自动化出口"
  },
  {
    "date": "2026-06-08",
    "tag": "AI 编程",
    "title": "Qwen Code 6 月 8 日 nightly 加强安装包校验，并回退 ACP 记忆命令",
    "summary": "Qwen Code 6 月 8 日官方 nightly release 延续 `/skills` 选择器、独立自动更新和用户提示词扩展 hooks，并增加 release assets 校验；同时回退了 ACP 模式中的 `/remember`、`/forget` 与 `/dream` 支持。",
    "why": "nightly 版本既能提前看到国产开源终端 Agent 的新能力，也会出现功能回退。安装包校验值得关注，但该版本明确标注为 pre-release，仍适合观察和测试，不应直接替换稳定生产环境。",
    "sourceLabel": "Qwen Code GitHub Releases",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.17.1-nightly.20260608.aea34fa2c",
    "articleIdea": "观察项：Qwen Code nightly 的安装校验、skills 选择器和功能回退，稳定版发布后再扩写"
  },
  {
    "date": "2026-06-07",
    "tag": "开发工具",
    "title": "Anthropic Python SDK 0.107.1 修复 Microsoft Foundry API Key 认证请求",
    "summary": "Anthropic Python SDK 0.107.1 修复了使用 API Key 连接 Microsoft Foundry 时未发送 `x-api-key` 请求头的问题；0.107.0 同期更新了 Managed Agents 相关类型。",
    "why": "SDK 的认证修复看似很小，却会直接决定集成是否能运行。使用 Foundry 的开发者应升级并重新验证认证，同时避免把 API Key 写入代码或日志。",
    "sourceLabel": "Anthropic Python SDK GitHub Releases",
    "sourceUrl": "https://github.com/anthropics/anthropic-sdk-python/releases/tag/v0.107.1",
    "articleIdea": "候选：AI SDK 小版本升级清单：认证修复、凭据保护和回归测试"
  },
  {
    "date": "2026-06-06",
    "tag": "AI 编程",
    "title": "Claude Code 2.1.166 增加最多三个回退模型并加强跨会话权限",
    "summary": "Claude Code 2.1.166 可通过 `fallbackModel` 按顺序配置最多三个回退模型，并加强 deny 规则和跨会话消息权限；更新还修复了 Windows PowerShell 命令验证可能长时间挂起的问题。",
    "why": "模型回退能减少长任务因服务不可用而中断，但模型切换会影响质量、成本和工具行为。跨会话权限收紧也提醒开发者，Agent 之间传递消息不应自动继承用户授权。",
    "sourceLabel": "Claude Code GitHub Releases",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.166",
    "articleIdea": "选题：Claude Code 2.1.166 增加回退模型：新手怎样兼顾可用性和权限安全"
  },
  {
    "date": "2026-06-05",
    "tag": "AI 工具",
    "title": "Cloudflare AI Gateway 增加按美元计算的费用上限",
    "summary": "Cloudflare AI Gateway spend limits 进入 open beta，可按模型、提供商和自定义属性设置固定或滚动的日、周、月预算；达到上限后可阻止请求或通过 Dynamic Routes 切换备用模型。",
    "why": "AI 应用和 Agent 容易因共享密钥、昂贵模型或循环任务产生意外费用。预算限制能把成本控制前移，但模型降级仍需验证质量、工具支持和失败处理。",
    "sourceLabel": "Cloudflare Blog",
    "sourceUrl": "https://blog.cloudflare.com/ai-gateway-spend-limits/",
    "articleIdea": "选题：Cloudflare AI Gateway 增加费用上限：新手怎样给模型、团队和 Agent 控制预算"
  },
  {
    "date": "2026-06-05",
    "tag": "建站工具",
    "title": "Wrangler 4.98 支持用 glob 查找嵌套目录中的 D1 migrations",
    "summary": "Cloudflare Workers SDK 发布 Wrangler 4.98，D1 database binding 新增 `migrations_pattern`，可让 `wrangler d1 migrations apply` 和 `list` 查找 ORM 生成的嵌套 migration 文件。",
    "why": "不少 ORM 会把每次数据库迁移放进独立子目录，旧的单层匹配方式需要手动整理文件。升级后可以直接用相对配置文件的 glob 匹配，但仍要先检查实际命中文件和执行顺序。",
    "sourceLabel": "Cloudflare Workers SDK GitHub Releases",
    "sourceUrl": "https://github.com/cloudflare/workers-sdk/releases/tag/wrangler%404.98.0",
    "articleIdea": "候选：Wrangler D1 migrations_pattern 入门：怎样安全执行 ORM 生成的嵌套迁移"
  },
  {
    "date": "2026-06-05",
    "tag": "开发工具",
    "title": "Google 发布 Colab CLI，让本地脚本和 AI Agent 调用远程 GPU",
    "summary": "Google 6 月 5 日发布 Colab CLI，可从终端申请 CPU、GPU 或 TPU，远程执行本地 Python 与 Notebook，下载产物并导出日志；官方还附带了供终端 Agent 使用的 Colab skill。",
    "why": "Colab 从浏览器 Notebook 扩展成可编程的远程执行工具，更适合自动化和 Agent 工作流。当前版本只支持 Linux 和 macOS，且仍需管理凭据、资源释放与产物回收。",
    "sourceLabel": "Google Developers Blog",
    "sourceUrl": "https://developers.googleblog.com/introducing-the-google-colab-cli/",
    "articleIdea": "选题：Google Colab CLI 发布：新手怎样让本地脚本和 AI Agent 使用远程 GPU"
  },
  {
    "date": "2026-06-05",
    "tag": "AI 编程",
    "title": "GitHub Copilot 企业托管插件扩展到 VS Code public preview",
    "summary": "GitHub 6 月 5 日 Changelog 宣布，企业管理员现在可以让 VS Code 和 Copilot CLI 自动拉取统一插件设置，集中分发 custom agents、skills，并配置始终启用的 hooks 与 MCP。",
    "why": "AI 编程代理进入团队使用后，配置一致性、插件来源和权限治理会直接影响上手速度与安全边界。把规则版本化并集中审查，比让每个人手动安装更可靠。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-05-enterprise-managed-plugins-in-vs-code-in-public-preview/",
    "articleIdea": "选题：GitHub Copilot 企业托管插件进入 VS Code：团队怎样统一 agents、skills 和 MCP 配置"
  },
  {
    "date": "2026-06-05",
    "tag": "开发工具",
    "title": "skills.sh API 开放，可查询超过 60 万个开源 AI skills",
    "summary": "Vercel 6 月 5 日宣布 skills.sh API 可用，支持搜索 skill、读取详情与文件树、查看官方精选和安全审计；Vercel 项目可通过短期 OIDC token 认证。",
    "why": "AI skills 数量快速增长后，开发者需要可编程的发现、审计和更新检测流程。短期 OIDC 凭据也能减少长期 API Key 泄露风险。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/the-skills-sh-api-is-now-available",
    "articleIdea": "选题：skills.sh API 开放：新手怎样用 OIDC 搜索、审计和管理 AI skills"
  },
  {
    "date": "2026-06-05",
    "tag": "AI Agent",
    "title": "Vercel Sandbox Drives 进入 private beta，让代理工作区跨沙箱保留",
    "summary": "Vercel 6 月 5 日宣布 Sandbox Drives private beta。Drive 生命周期独立于 sandbox，可挂载到后续运行中，适合保留代理工作区、克隆仓库、依赖缓存和构建产物。",
    "why": "一次性沙箱更容易隔离任务，但重复下载依赖和重建上下文会浪费时间。Drive 把计算生命周期与数据生命周期分开，同时仍需注意 private beta、单读写挂载和非生产数据限制。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/drives-for-vercel-sandbox-in-private-beta",
    "articleIdea": "候选：Vercel Sandbox Drives 新手指南：持久工作区和一次性沙箱怎样配合"
  },
  {
    "date": "2026-06-05",
    "tag": "AI 编程",
    "title": "GitHub Copilot 弃用 GPT-5.2 和 GPT-5.2-Codex",
    "summary": "GitHub 6 月 5 日宣布，GPT-5.2 与 GPT-5.2-Codex 已在多数 Copilot 体验中弃用，建议分别迁移到 GPT-5.5 与 GPT-5.3-Codex；GPT-5.2 仍可用于 Copilot code review。",
    "why": "模型弃用会影响固定模型的提示词、自动化和团队策略。开发者需要检查模型选择器、企业策略与集成配置，并为模型切换准备回归测试。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-05-gpt-5-2-and-gpt-5-2-codex-deprecated/",
    "articleIdea": "候选：Copilot 模型弃用时怎么迁移：提示词、策略和回归测试清单"
  },
  {
    "date": "2026-06-05",
    "tag": "代码安全",
    "title": "CodeQL 2.25.6 支持 Swift 6.3.2，并完善 C# 14 与 .NET 10 覆盖",
    "summary": "GitHub 6 月 5 日发布 CodeQL 2.25.6，新增 Swift 6.3.2 支持，完成 C# 14 和 .NET 10 覆盖，并改进 GitHub Actions、敏感数据检测与多语言查询准确性。",
    "why": "静态扫描规则和语言支持会持续变化。升级后既可能发现更多真实问题，也可能让已关闭告警重新出现；团队需要复核新告警，而不是只看数量变化。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-05-codeql-2-25-6-adds-swift-6-3-2-support-and-improves-c-coverage/",
    "articleIdea": "候选：CodeQL 升级后新告警怎么处理：从规则变化到人工复核"
  },
  {
    "date": "2026-06-04",
    "tag": "AI 编程",
    "title": "GitHub Copilot 支持更大上下文窗口和可配置推理等级",
    "summary": "GitHub 6 月 4 日 Changelog 宣布 Copilot 支持 one-million-token context windows 和 configurable reasoning levels，可在 VS Code、Copilot CLI 和 GitHub Copilot app 中用于更大的代码库、长文档和复杂多文件项目。",
    "why": "AI 编程工具正在从“当前文件补全”进入“跨项目理解和深度推理”阶段。新手需要同时理解上下文、推理深度、速度和 AI Credits 成本，而不是默认把所有任务都开到最高档。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-04-larger-context-windows-and-configurable-reasoning-levels-for-github-copilot/",
    "articleIdea": "选题：GitHub Copilot 支持百万 token 上下文和推理等级：新手怎么判断什么时候该开大模型能力"
  },
  {
    "date": "2026-06-04",
    "tag": "效率工具",
    "title": "OpenAI 推出更强的 ChatGPT memory dreaming 架构",
    "summary": "OpenAI 6 月 4 日发布 memory dreaming 更新，称新系统面向 freshness、continuity 和 relevance，帮助 ChatGPT 更好地综合用户偏好、项目背景和长期上下文。Plus 和 Pro 美国用户当天开始推出，后续扩展到更多地区和用户。",
    "why": "个性化 AI 正在变成长期工作流的一部分。对写作、学习、编程和内容运营来说，记忆能减少重复交代背景，但也需要管理、删除、临时聊天和隐私边界。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/chatgpt-memory-dreaming/",
    "articleIdea": "选题：ChatGPT memory dreaming 更新：新手怎么理解长期上下文、偏好和隐私边界"
  },
  {
    "date": "2026-06-04",
    "tag": "AI Agent",
    "title": "GitHub Copilot agent tasks REST API 进入 public preview",
    "summary": "GitHub 6 月 4 日 Changelog 宣布，Copilot Pro、Pro+ 和 Max 用户可以通过 Agent tasks REST API 以编程方式启动和跟踪 Copilot cloud agent 任务，用于批量重构、内部开发者门户和每周发布准备等自动化场景。",
    "why": "AI 代理开始进入 API 化和平台化阶段。对开发者来说，关键不只是能发起任务，还要理解令牌权限、仓库范围、PR 产物、进度跟踪和人工审查。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-04-agent-tasks-rest-api-now-available-for-copilot-pro-pro-and-max/",
    "articleIdea": "候选：Copilot agent tasks REST API 新手指南：怎样把云端代理接进自己的自动化"
  },
  {
    "date": "2026-06-04",
    "tag": "建站工具",
    "title": "Vercel 更新法律条款，明确 AI Functionality 和 Third-Party Tools 的责任边界",
    "summary": "Vercel 6 月 4 日发布 Terms 更新，说明 agentic workflows 让开发者经常授权 AI 工具访问基础设施，因此新增 AI Functionality 和 Third-Party Tools 概念，并强调设置范围、授权审查、输出评估和成本责任。",
    "why": "AI 代理接入云平台后，权限、账单和责任会变成建站基础问题。新手在给第三方代理 API Key 或让 AI 操作部署平台前，必须先看清账户范围和费用边界。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/updates-to-legal-terms-june-2026",
    "articleIdea": "候选：AI 代理接入云平台前，新手要先写清楚哪些账号和成本边界"
  },
  {
    "date": "2026-06-04",
    "tag": "AI 工具",
    "title": "Vercel AI Gateway 接入 Nvidia Nemotron 3 Ultra",
    "summary": "Vercel 6 月 4 日 Changelog 宣布 Nemotron 3 Ultra 已可通过 AI Gateway 使用。官方称它是面向长时间代理工作流的开放 MoE reasoning model，具备 1M token context window，适合规划、工具调用、子代理委派和错误恢复。",
    "why": "AI Gateway 正在承载更多长上下文、代理式模型。对站长和工具开发者来说，统一调用、用量成本、失败重试和 BYOK 管理会成为多模型应用的基础设施。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/nemotron-3-ultra-now-available-on-ai-gateway",
    "articleIdea": "候选：Nemotron 3 Ultra 进入 Vercel AI Gateway：长上下文代理模型怎么服务建站工作流"
  },
  {
    "date": "2026-06-03",
    "tag": "AI 编程",
    "title": "GitHub Copilot in VS Code 汇总 5 月更新：Agents window、BYOK 和终端安全继续增强",
    "summary": "GitHub 6 月 3 日 Changelog 汇总 VS Code v1.120 到 v1.123 的 Copilot 更新：Agents window 进入 Stable 预览，远程代理、AHP、会话同步、/chronicle、BYOK、终端风险提示和集成浏览器截图等能力继续完善。",
    "why": "VS Code 正在从编辑器里的 AI 聊天，走向能组织代理会话、控制模型、运行命令和验证网页的完整工作台。新手学习 AI 编程时，需要同时看工作区、模型和安全边界。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-03-github-copilot-in-visual-studio-code-may-releases/",
    "articleIdea": "选题：GitHub Copilot in VS Code 5 月更新：新手怎么理解 Agents window、BYOK 和终端安全"
  },
  {
    "date": "2026-06-03",
    "tag": "AI 工具",
    "title": "Vercel AI Gateway 接入 Grok Imagine Video 1.5，可用 AI SDK 串联图像到视频生成",
    "summary": "Vercel 6 月 3 日 Changelog 宣布 Grok Imagine Video 1.5 已可通过 AI Gateway 使用。该模型可从输入图片生成带同步音频的视频，并通过 AI SDK 与图像生成流程串联。",
    "why": "AI Gateway 正在从文本和代码模型扩展到多媒体生成模型。对站长和内容型网站来说，未来的视频素材生成、成本观察、失败重试和 BYOK 管理可能会进入同一套建站工具链。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/grok-imagine-video-1-5-on-ai-gateway",
    "articleIdea": "候选：Vercel AI Gateway 视频模型入门：图片到视频生成怎样进入网站内容工作流"
  },
  {
    "date": "2026-06-02",
    "tag": "建站工具",
    "title": "Vercel Blob 推出 signed URLs，上传下载删除都能按路径和时限收窄权限",
    "summary": "Vercel 6 月 2 日 Changelog 宣布 Blob signed URLs 可用。开发者可以生成有时限的 URL，用于 put、get、head 或 delete 单个 pathname；上传支持浏览器直传，删除还可配合 ifMatch 条件。",
    "why": "文件上传和资源下载是个人站常见功能，signed URLs 能减少长期 Token 暴露，让浏览器、函数和 AI 代理只拿到当前任务需要的临时权限。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/signed-urls-are-now-available-for-vercel-blob",
    "articleIdea": "选题：Vercel Blob signed URLs：新手怎么给上传、下载和删除操作收窄权限"
  },
  {
    "date": "2026-06-02",
    "tag": "AI Agent",
    "title": "GitHub Copilot cloud agent 支持按计划或仓库事件自动跑任务",
    "summary": "GitHub 6 月 2 日 Changelog 宣布 Copilot cloud agent 的 automations 功能，可按 hourly、daily、weekly 间隔，或在 issue、pull request 事件触发时运行，并能限制可用工具、模型和仓库作用域。",
    "why": "AI 代理正在从人工点击执行，走向定时检查、问题分流、夜间修测试和自动草拟 release notes。新手要把它当成有权限、账单和审查边界的自动化流程，而不是普通提醒。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-02-schedule-and-automate-tasks-with-copilot-cloud-agent/",
    "articleIdea": "候选：Copilot cloud agent automations 新手指南：哪些任务适合每天交给代理跑"
  },
  {
    "date": "2026-06-02",
    "tag": "代码审查",
    "title": "Copilot code review 支持 team skills、MCP 和 Medium 分析层级",
    "summary": "GitHub 6 月 2 日 Changelog 宣布 Copilot code review 新增两项 public preview：可用 agent skills 与 MCP 引入团队上下文，并提供 Medium analysis tier，让复杂 PR 使用更高推理能力的模型。",
    "why": "AI 代码审查正在从通用建议走向团队标准、内部系统和成本分层。新手和团队要理解：更深的审查可能更有价值，但也会消耗更多 AI Credits，需要按仓库和变更风险配置。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-02-shape-copilot-code-review-around-your-team/",
    "articleIdea": "候选：Copilot code review 如何接入团队标准：skills、MCP 和审查深度怎么选"
  },
  {
    "date": "2026-06-02",
    "tag": "AI 工具",
    "title": "OpenAI Codex 发布角色插件、Sites 预览和 annotations",
    "summary": "OpenAI 6 月 2 日发布 Codex 更新，宣布面向数据分析、创意生产、产品设计、销售、公开股票投资和投行等场景的角色插件，并介绍可分享互动网站和应用的 Sites 预览，以及可在结果上直接给反馈的 annotations。",
    "why": "Codex 正在从写代码工具扩展到知识工作和轻量应用生产，新手需要理解插件、可分享结果和人工反馈如何组成一条完整工作流。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/codex-for-every-role-tool-workflow/",
    "articleIdea": "选题：OpenAI Codex 新增角色插件、Sites 和注释：新手怎么看 AI 从写代码走向做完整工作"
  },
  {
    "date": "2026-06-02",
    "tag": "AI 编程",
    "title": "GitHub Copilot 本地和云端 sandboxes 进入 public preview",
    "summary": "GitHub 6 月 2 日 Changelog 宣布，Copilot 可在本地受限沙箱和 GitHub 托管的临时 Linux 云端沙箱中执行工具和命令。本地会话可用 `/sandbox enable`，云端任务可通过 `copilot --cloud` 启动。",
    "why": "AI 代理开始运行命令、改文件和访问网络后，隔离、策略、身份和日志会变成基础设施问题；新手试用代理前应先理解权限边界。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-02-cloud-and-local-sandboxes-for-github-copilot-now-in-public-preview/",
    "articleIdea": "选题：GitHub Copilot 沙箱公测：新手怎么让 AI 代理在更可控的环境里运行命令"
  },
  {
    "date": "2026-06-02",
    "tag": "开发工具",
    "title": "GitHub Copilot SDK 正式 GA，可把代理运行时嵌入自己的工具",
    "summary": "GitHub 6 月 2 日 Changelog 宣布 Copilot SDK general availability，支持 Node.js/TypeScript、Python、Go、.NET、Rust 和 Java，可通过稳定 API 调用 Copilot 的规划、工具调用、文件编辑、流式输出和多轮会话能力。",
    "why": "开发者工具正在从“接一个模型 API”转向“嵌入完整代理运行时”，做内部工具、CI/CD 助手和客户侧 AI 功能时，需要关注认证、MCP、OpenTelemetry 和自定义工具。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-02-copilot-sdk-is-now-generally-available/",
    "articleIdea": "候选：GitHub Copilot SDK GA 新手指南：什么时候需要代理运行时，而不是普通模型调用"
  },
  {
    "date": "2026-06-02",
    "tag": "AI 编程",
    "title": "GitHub Copilot CLI 刷新终端体验，加入 rubber duck、定时提示和语音输入",
    "summary": "GitHub 6 月 2 日 Changelog 介绍 Copilot CLI 在 Build 2026 的更新：rubber duck、prompt scheduling 和 voice input 已可用，新的实验性终端界面支持 issue、pull request 和 gist 标签页，并改进可访问性。",
    "why": "AI 编程工具正在靠近真实终端工作流：不只是回答问题，还会复查方案、安排重复任务、接受语音输入，并在同一界面查看仓库上下文。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-02-copilot-cli-improved-ui-rubber-duck-prompt-scheduling-and-voice-input/",
    "articleIdea": "候选：Copilot CLI 新终端体验怎么用：从 rubber duck 到定时提示的入门清单"
  },
  {
    "date": "2026-06-02",
    "tag": "代码安全",
    "title": "Anthropic 扩大 Project Glasswing，让更多关键基础设施组织试用 Claude Mythos Preview",
    "summary": "Anthropic 6 月 2 日宣布扩大 Project Glasswing，约 150 个新组织将在满足安全要求后获得 Claude Mythos Preview 访问权限。官方称早期约 50 个伙伴已用该模型扫描代码库，并发现超过 10,000 个高危或严重安全缺陷。",
    "why": "AI 代码安全正在进入“发现漏洞更快，验证和修复更难”的阶段。对开发者和站长来说，自动扫描结果必须配合披露、复现、修复和人工安全流程。",
    "sourceLabel": "Anthropic",
    "sourceUrl": "https://www.anthropic.com/news/expanding-project-glasswing",
    "articleIdea": "候选：AI 漏洞扫描新手观察：为什么发现问题后，验证和修复才是关键"
  },
  {
    "date": "2026-06-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot 用量计费全面生效，并加入用户级预算控制",
    "summary": "GitHub 6 月 1 日 Changelog 说明，Copilot 各计划开始按 GitHub AI Credits 计量；Copilot code review 也会消耗 Actions minutes。组织和企业现在可以设置用户级预算，现有 Student、Pro、Pro+ 用户也可以升级到 Copilot Max。",
    "why": "AI 编程工具正在从“功能更新”进入“成本和权限治理”阶段，新手需要同时理解模型用量、runner 资源、预算提醒和计划差异。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-01-updates-to-github-copilot-billing-and-plans/",
    "articleIdea": "候选：GitHub Copilot usage-based billing 新手检查清单：预算、AI Credits 和 runner 怎么看"
  },
  {
    "date": "2026-06-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot auto 会向个人非企业用户提供 evaluation models",
    "summary": "GitHub 6 月 1 日 Changelog 表示，个人非企业用户可以访问 evaluation models，并且这些模型可能被 Copilot auto model selection 选中；如果不想在 auto 中使用 evaluation models，可以到 Copilot settings 关闭。",
    "why": "模型自动选择越来越常见，新手不能只看“auto”两个字，还要知道模型来源、实验性质、设置入口和关闭方式。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-06-01-evaluation-models-in-auto-for-individual-plans/",
    "articleIdea": "候选：Copilot auto model selection 新手指南：什么时候信任自动选择，什么时候手动指定模型"
  },
  {
    "date": "2026-06-01",
    "tag": "AI 工具",
    "title": "Vercel AI Gateway 接入 Alibaba Qwen 3.7 Plus",
    "summary": "Vercel 6 月 1 日 Changelog 宣布，Qwen 3.7 Plus 已可通过 AI Gateway 使用。官方描述它统一视觉和语言能力，覆盖 GUI、CLI、编码、效率工作流、全模态输入和视觉代理任务，并可在 AI SDK 中调用。",
    "why": "国内模型继续进入海外开发平台的统一网关，新手可以借这条更新理解多模型调用、成本观察、重试和代理任务编排。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/qwen-3-7-plus-now-available-on-ai-gateway",
    "articleIdea": "选题：Vercel AI Gateway 接入 Qwen 3.7 Plus：新手怎么看多模态代理模型进入建站工作流"
  },
  {
    "date": "2026-06-01",
    "tag": "建站工具",
    "title": "Vercel Blob 支持 OIDC authentication，新项目默认减少长期 Token 依赖",
    "summary": "Vercel 6 月 1 日 Changelog 宣布 Blob 支持 OIDC authentication，新连接项目默认使用短期、自动轮换的 Vercel-issued OIDC token；升级后，Vercel CLI 也能读取相同环境变量来访问私有 store。",
    "why": "AI 代理、CLI 和函数都可能接触存储服务，短期凭据与自动轮换能降低长期 Token 泄露风险，是新手建站安全的实用更新。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/vercel-blob-now-supports-oidc-authentication",
    "articleIdea": "选题：Vercel Blob 支持 OIDC：新手为什么要少用长期 Token，让函数和代理更安全"
  },
  {
    "date": "2026-06-01",
    "tag": "部署工具",
    "title": "Vercel Elastic Build Machines 会自动保护接近 OOM 的构建",
    "summary": "Vercel 6 月 1 日 Changelog 表示，Elastic Build Machines 会监控构建内存使用：内存密集但速度快的构建不会被降级，接近 OOM 时可自动升级到更高 tier，OOM 失败后的下一次部署也会自动使用更高 tier。",
    "why": "现代前端项目、AI 生成页面和大依赖构建很容易碰到内存瓶颈，新手要把部署失败看成资源配置和构建画像问题，而不只是代码错了。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/elastic-build-machines-now-protect-against-out-of-memory-builds",
    "articleIdea": "候选：Vercel 构建 OOM 排查清单：怎么判断是代码、依赖还是机器规格问题"
  },
  {
    "date": "2026-06-01",
    "tag": "AI 编程",
    "title": "GitHub Copilot Code Review 今日起同时计入 AI Credits 和 Actions minutes",
    "summary": "GitHub 4 月 27 日提前公告的计费变化在 2026 年 6 月 1 日生效：每次 Copilot code review 都会计入 Copilot AI Credits；私有仓库使用 GitHub-hosted runners 运行审查时，还会消耗 GitHub Actions minutes。公共仓库 Actions minutes 仍免费。",
    "why": "AI 代码审查从功能尝鲜进入真实成本管理，新手和团队需要把 agentic review 当成有 runner、预算和权限的自动化流程。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-04-27-github-copilot-code-review-will-start-consuming-github-actions-minutes-on-june-1-2026/",
    "articleIdea": "选题：GitHub Copilot Code Review 开始消耗 Actions minutes：新手怎么读懂 AI 代码审查成本"
  },
  {
    "date": "2026-06-01",
    "tag": "开发大会",
    "title": "Microsoft Build 2026 将在 6 月 2 日开场，官方直播聚焦 AI 开发工具和平台",
    "summary": "Microsoft News 的 Build 2026 页面显示，微软将在太平洋时间 6 月 2 日 9:30 开始官方 live blog，介绍面向开发者及更广泛用户的 AI-powered tools and platforms 更新。",
    "why": "接下来 24 小时内，Microsoft、GitHub、Azure、Windows 相关 AI 开发工具可能集中发布，适合作为本周建站、AI 编程和开发工具专题的重点观察入口。",
    "sourceLabel": "Microsoft News",
    "sourceUrl": "https://news.microsoft.com/build-2026/",
    "articleIdea": "选题：Microsoft Build 2026 新手关注清单：AI 开发工具更新应该先看什么"
  },
  {
    "date": "2026-05-31",
    "tag": "国内开源",
    "title": "Qwen Code v0.17.0 与 5 月 31 日 nightly 继续补齐终端代理工作流",
    "summary": "QwenLM/qwen-code 的 GitHub Releases 显示，v0.17.0 包含飞书 Channel adapter、遥测基础能力、open-computer-use MCP 零配置内置、上下文压缩重构等更新；5 月 31 日 nightly 继续修复 rewind 场景下的 compressed turn 误报。",
    "why": "国内开源 AI 编程代理正在把终端、协作渠道、桌面操作和长会话上下文管理串起来，新手可以借它理解代理不是单一聊天窗口，而是一套持续迭代的开发工作流。",
    "sourceLabel": "Qwen Code GitHub Releases",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases/tag/v0.17.0",
    "articleIdea": "选题：Qwen Code v0.17.0 新手观察：终端 AI 编程代理如何补齐协作、桌面能力和上下文压缩"
  },
  {
    "date": "2026-05-31",
    "tag": "AI 编程",
    "title": "Claude Code v2.1.159 确认无用户侧变化，v2.1.158 的 Auto mode 上云仍是重点",
    "summary": "Claude Code 5 月 31 日 v2.1.159 只写明是内部基础设施改进、没有用户侧变化；前一版 v2.1.158 则把 Auto mode 扩展到 Bedrock、Vertex 和 Foundry 上的 Opus 4.7/4.8，需要通过 CLAUDE_CODE_ENABLE_AUTO_MODE=1 启用。",
    "why": "这类更新提醒新手区分“最新版本”和“值得学习的用户侧能力”：真正要理解的是 Auto mode、托管模型平台和本地工具调用之间的权限边界。",
    "sourceLabel": "Claude Code GitHub Releases",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.159",
    "articleIdea": "选题：Claude Code Auto mode 上云后，新手该怎样理解模型、权限和工具调用"
  },
  {
    "date": "2026-05-29",
    "tag": "AI 工具",
    "title": "OpenAI Codex app 支持 Windows Computer Use 与跨设备远程控制",
    "summary": "OpenAI 在 ChatGPT Release Notes 中更新 Codex：Windows 用户现在可以使用 Codex app 的 Computer Use，也可以从手机或 Mac 远程查看进度、继续线程、接管工作，并用 Profiles 区分不同账户和配置。",
    "why": "AI 编程代理正在从云端任务扩展到本机桌面和跨设备协作，新手需要理解本机权限、远程接管和任务边界，而不是把它当成普通聊天工具。",
    "sourceLabel": "OpenAI Help",
    "sourceUrl": "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
    "articleIdea": "选题：OpenAI Codex 支持 Windows Computer Use 和远程控制：新手怎么把本机代理用稳"
  },
  {
    "date": "2026-05-29",
    "tag": "开发工具",
    "title": "Claude Code 本地 .claude/skills 插件可自动加载",
    "summary": "Claude Code v2.1.157 的发布说明显示，本地 .claude/skills 中的插件现在可自动加载，新增 claude plugin init ＜name＞ 脚手架，并改进 /plugin 自动补全、agents 设置和 worktree 切换体验。",
    "why": "这让重复提示、检查清单和团队流程更容易从聊天记录沉淀成可复用工具，适合扩成 Claude Code skills 与 plugins 的新手入门文章。",
    "sourceLabel": "Claude Code GitHub Releases",
    "sourceUrl": "https://github.com/anthropics/claude-code/releases/tag/v2.1.157",
    "articleIdea": "选题：Claude Code 本地 skills 和插件自动加载：新手怎么把重复工作流沉淀成工具"
  },
  {
    "date": "2026-05-29",
    "tag": "AI 编程",
    "title": "GitHub Copilot usage metrics API 新增 AI 采用阶段",
    "summary": "GitHub Changelog 显示，Copilot usage metrics API 现在会按 28 天滚动窗口把用户划分到 Code first、Agent first、Multi-agent 等 AI 采用阶段，并提供企业和组织级汇总。",
    "why": "这让团队不只看 Copilot 活跃人数，还能判断开发者是否从代码补全进入代理式开发和多智能体协作，适合扩成 AI 编程采用度入门文章。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-29-copilot-usage-metrics-api-adds-cohorts-for-ai-adoption/",
    "articleIdea": "选题：GitHub Copilot 指标新增 AI 采用阶段：新手怎么看团队从补全走向多智能体"
  },
  {
    "date": "2026-05-29",
    "tag": "AI 平台",
    "title": "Claude Managed Agents 的 webhooks、多智能体编排和自托管沙箱登陆 AWS",
    "summary": "Anthropic 的 Claude Platform release notes 显示，Claude Managed Agents 的 webhooks、多智能体编排和 self-hosted sandboxes 现已可在 Claude Platform on AWS 使用，并配套新增 IAM actions 和托管策略。",
    "why": "托管代理正在进入更标准的云权限体系，新手可以借此理解 AI Agent 不只是聊天入口，还涉及 webhooks、沙箱、IAM 和团队治理。",
    "sourceLabel": "Claude Platform Release Notes",
    "sourceUrl": "https://platform.claude.com/docs/en/release-notes/overview",
    "articleIdea": "选题：Claude Managed Agents on AWS：为什么 AI 代理也需要 IAM 和沙箱"
  },
  {
    "date": "2026-05-29",
    "tag": "开发环境",
    "title": "Vercel Sandbox 支持运行 Docker，代理可在隔离环境里启动容器依赖",
    "summary": "Vercel 宣布 Sandbox 支持安装和运行 Docker，代理可以在不触碰宿主机的情况下构建容器、安装系统包、启动 Redis 或 Postgres 等测试依赖。",
    "why": "AI 代理写代码后还需要跑测试和预览，Docker in Sandbox 能把依赖验证放进隔离工作台，很适合新手理解代理开发环境。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/run-docker-containers-inside-vercel-sandbox",
    "articleIdea": "选题：Vercel Sandbox 支持运行 Docker：AI 代理开发环境怎么跑 Redis、Postgres 和容器测试"
  },
  {
    "date": "2026-05-29",
    "tag": "开发环境",
    "title": "Vercel Sandboxes 开放 8080 端口作为 ingress domain",
    "summary": "Vercel Changelog 显示，Sandboxes 现在允许打开并绑定 8080 端口作为 ingress domain，原控制端口已迁移到 23456。",
    "why": "很多新手预览本地 Web 服务默认就会用 8080，沙箱支持该端口后，代理启动临时预览、HTTP 服务和演示应用会更顺手。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/port-8080-is-now-available-in-vercel-sandboxes",
    "articleIdea": "选题：AI 代理预览 Web 服务时，为什么 8080 端口很重要"
  },
  {
    "date": "2026-05-29",
    "tag": "建站工具",
    "title": "Vercel Functions invocation 计费改为按 unit，更适合按实际调用量理解成本",
    "summary": "Vercel 宣布 Pro 和新 Enterprise 客户的 Function invocations 从套餐式计费转向 per-unit pricing，Pro 价格为每次调用 0.0000006 美元，并在当前账期结束后生效。",
    "why": "个人站长和小团队使用 serverless functions 时，调用次数会直接影响成本。把计费单位讲清楚，适合扩成建站成本入门内容。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog",
    "articleIdea": "选题：建站新手怎么看 serverless 调用计费：从 Vercel Functions per-unit pricing 说起"
  },
  {
    "date": "2026-05-29",
    "tag": "国内开源",
    "title": "Qwen Code 连续发布 5 月 28-29 日 nightly，继续打磨终端 AI 编程代理",
    "summary": "QwenLM/qwen-code 的 GitHub Releases 显示，项目在 5 月 28 日和 5 月 29 日连续发布 nightly 版本，包含 TUI、遥测、飞书通道、技能优化等改动。",
    "why": "这是国内开源 AI 编程代理持续迭代的信号，适合后续观察它如何从命令行工具扩展到团队协作和多通道工作流。",
    "sourceLabel": "Qwen Code GitHub Releases",
    "sourceUrl": "https://github.com/QwenLM/qwen-code/releases",
    "articleIdea": "选题：Qwen Code 新手观察：终端里的 AI 编程代理正在补哪些能力"
  },
  {
    "date": "2026-05-28",
    "tag": "开发工具",
    "title": "VS Code 1.122 发布：Agents、离线 BYOK 和浏览器设备模拟继续增强",
    "summary": "VS Code 1.122 发布说明显示，本次更新强化了 Agents 窗口，BYOK 模式可在离线场景使用且不要求 GitHub 登录，并在浏览器工具中加入设备模拟能力。",
    "why": "这直接影响新手写代码、调试网页和尝试 AI 编程工具的入口，适合扩成“VS Code AI 功能怎么逐步上手”的资源文章。",
    "sourceLabel": "Visual Studio Code Release Notes",
    "sourceUrl": "https://code.visualstudio.com/updates/v1_122",
    "articleIdea": "选题：VS Code 1.122 新手指南：Agents 窗口、离线 BYOK 和设备模拟怎么用"
  },
  {
    "date": "2026-05-28",
    "tag": "AI 编程",
    "title": "Microsoft Learn MCP Server 让代理工具直接检索官方文档",
    "summary": "Microsoft ISE 介绍 Microsoft Learn MCP Server，可让 AI 开发工具检索 Microsoft Learn、Azure 和 Microsoft 365 官方文档，并强调不需要安装和认证。",
    "why": "这类 grounding 能减少 AI 代理凭旧知识写过时代码的风险，很适合写成“让 AI 先查官方资料再回答”的新手教程。",
    "sourceLabel": "Microsoft ISE Dev Blog",
    "sourceUrl": "https://developer.microsoft.com/blog/improve-your-agentic-developer-tools-by-grounding-in-microsoft-learn",
    "articleIdea": "选题：让 AI 编程代理先查官方文档：Microsoft Learn MCP Server 新手入门"
  },
  {
    "date": "2026-05-28",
    "tag": "AI 编程",
    "title": "Claude Opus 4.8 在 GitHub Copilot 和 Vercel AI Gateway 中开放",
    "summary": "GitHub Changelog 宣布 Claude Opus 4.8 面向 Copilot Pro+、Business 和 Enterprise 用户逐步开放；Vercel 同日宣布可通过 AI Gateway 使用 anthropic/claude-opus-4.8。",
    "why": "模型选择正在成为 AI 编程工具的日常配置项，新手需要理解入口、权限、计费倍数和 API 网关之间的关系。",
    "sourceLabel": "GitHub Changelog / Vercel Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-28-claude-opus-4-8-is-generally-available-for-github-copilot/",
    "articleIdea": "选题：GitHub Copilot 和 AI Gateway 里怎么选择高阶编程模型"
  },
  {
    "date": "2026-05-28",
    "tag": "代码质量",
    "title": "CodeQL 2.25.5 改进 GitHub Actions 查询准确性",
    "summary": "GitHub 发布 CodeQL 2.25.5，提到 C/C++、Java/Kotlin 和 GitHub Actions 查询准确性改进，并扩展了 poisonable_steps 查询对复合 action metadata 的覆盖。",
    "why": "供应链和 CI 配置正在成为代码安全的一部分，适合给新手解释为什么 workflow、action 和依赖也需要被扫描。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-28-codeql-2-25-5-improves-accuracy-for-github-actions-and-more/",
    "articleIdea": "选题：为什么 GitHub Actions 也要做代码扫描：从 CodeQL 查询说起"
  },
  {
    "date": "2026-05-27",
    "tag": "AI 基建",
    "title": "Arm 强调 agentic AI 时代的开发者软件栈：从云到边缘都要能优化和迁移",
    "summary": "Arm Newsroom 文章提出，AI 工作负载正在变得更分布式、更具代理化特征，开发者需要从硬件、运行时、AI 框架到部署工具都更稳定的基础设施。",
    "why": "这类趋势适合写成“AI 应用为什么不只看模型，也要看运行环境”的入门文章，帮助新手理解云端、边缘端和本地设备的差异。",
    "sourceLabel": "Arm Newsroom",
    "sourceUrl": "https://newsroom.arm.com/blog/arm-empowers-developers-for-agentic-ai",
    "articleIdea": "选题：AI Agent 应用为什么也要关心运行环境和硬件生态"
  },
  {
    "date": "2026-05-27",
    "tag": "今日观察",
    "title": "Google I/O 后，开发者工具正在从“写代码”转向“让智能体完成流程”",
    "summary": "Google 在 I/O 2026 开发者重点中强调 Gemini API、AI Studio、Antigravity 和 Chrome DevTools for agents，说明 AI 工具正在更深地进入本地开发、调试和上线流程。",
    "why": "适合写成一篇“AI 编程工具怎么选”的文章，也能自然连接到本站的 VS Code、Codex、GitHub Pages 教程。",
    "sourceLabel": "Google Developers Blog",
    "sourceUrl": "https://developers.googleblog.com/all-the-news-from-the-google-io-2026-developer-keynote/",
    "articleIdea": "选题：AI 编程代理入门：从提示词到真实开发流程"
  },
  {
    "date": "2026-05-26",
    "tag": "AI 编程",
    "title": "GitHub Copilot Memory 增加删除、仓库级关闭和 CLI 控制能力",
    "summary": "GitHub Changelog 显示，Copilot Memory 现在提供更清晰的删除指引、仓库级关闭开关、Copilot CLI 的 /memory 控制命令，并在保存前提示记忆作用域。",
    "why": "记忆功能会影响 AI 编程工具长期理解项目的方式，很适合扩成“AI 工具会记住什么、怎么管理”的新手指南。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-26-copilot-memory-has-more-controls-for-deletion-scope-and-the-copilot-cli/",
    "articleIdea": "选题：GitHub Copilot Memory 新手指南：记忆会保存什么，什么时候该关闭"
  },
  {
    "date": "2026-05-26",
    "tag": "代码质量",
    "title": "GitHub Code Quality 在 PR 中展示代码覆盖率，测试完整性更容易被看到",
    "summary": "GitHub 宣布 Code Quality 用户可以在 Pull Request 中看到聚合代码覆盖率，并通过现有 CI 上传 Cobertura 报告；相关 Actions 需要 code-quality:write 权限。",
    "why": "适合写成面向新手的“为什么 PR 里要看测试覆盖率”教程，把 CI、测试报告和代码审查串起来。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-26-code-coverage-in-pull-requests-is-now-in-public-preview/",
    "articleIdea": "选题：新手如何理解 PR 代码覆盖率：从测试报告到合并前检查"
  },
  {
    "date": "2026-05-26",
    "tag": "开发环境",
    "title": "Vercel Sandboxes 持久化正式可用，代理任务可以恢复文件系统状态",
    "summary": "Vercel 表示 Sandboxes 现在默认保存并恢复会话之间的文件系统状态，支持用稳定名称创建、获取或恢复 sandbox，也能按需关闭持久化。",
    "why": "这对 AI 代理写代码、安装依赖、跑测试和继续长任务很关键，适合扩成“AI 代理开发环境怎么保存进度”的资源型文章。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/sandbox-persistence-is-now-ga",
    "articleIdea": "选题：Vercel Sandboxes 持久化后，AI 代理开发环境可以怎样保存进度"
  },
  {
    "date": "2026-05-26",
    "tag": "AI 数据",
    "title": "Firecrawl 加入 Vercel Marketplace，给 AI 代理提供结构化网页数据入口",
    "summary": "Vercel Changelog 显示，Firecrawl 现在可在 Vercel Marketplace 使用，支持把网页抓取成 markdown、HTML、结构化数据或截图，并为检索和代理工作流提供网页搜索与动态页面交互能力。",
    "why": "资源站后续做每日热点和资料整理时，网页抓取、检索和结构化整理会变成重要基础能力。",
    "sourceLabel": "Vercel Changelog",
    "sourceUrl": "https://vercel.com/changelog/firecrawl-joins-the-vercel-marketplace",
    "articleIdea": "选题：AI 资料整理为什么需要网页抓取工具：从搜索到结构化数据"
  },
  {
    "date": "2026-05-26",
    "tag": "AI 趋势",
    "title": "DeepMind CEO 称 AI agents 是通往 AGI 的“演练场”",
    "summary": "Demis Hassabis 在 Google I/O 后接受采访时谈到，AI agents 正在成为更强智能系统的实践路径，行业需要提前思考安全、治理和使用边界。",
    "why": "这类话题适合做成“普通人如何理解智能体”的科普文章，帮助新手读者区分聊天机器人、工作流和真正的代理。",
    "sourceLabel": "Axios",
    "sourceUrl": "https://www.axios.com/2026/05/26/deepmind-ceo-demis-hassabis",
    "articleIdea": "选题：AI Agent 到底是什么？新手能用它做哪些真实任务"
  },
  {
    "date": "2026-05-22",
    "tag": "AI 编程",
    "title": "OpenAI Codex 被 Gartner 评为企业 AI 编程代理领导者",
    "summary": "OpenAI 表示 Codex 已被企业用于代码审查、测试覆盖、事件响应和大型仓库理解等场景，AI 编程代理正在从个人效率工具走向团队基础设施。",
    "why": "企业采用信号说明编码 Agent 的价值不只在生成代码，也包括代码审查、测试、事件响应和大型仓库理解；团队仍需用真实任务、权限边界和可验证结果评估效果。",
    "sourceLabel": "OpenAI",
    "sourceUrl": "https://openai.com/index/gartner-2026-agentic-coding-leader/",
    "articleIdea": "选题：个人网站如何用 Codex 做内容维护和代码更新"
  },
  {
    "date": "2026-05-21",
    "tag": "工具更新",
    "title": "Codex 更新 Goal Mode、浏览器标注和远程继续工作能力",
    "summary": "OpenAI 帮助中心更新显示，Codex 的 goal mode 已覆盖 App、IDE extension 和 CLI，并加入更适合前端反馈的浏览器标注能力。",
    "why": "Goal Mode、浏览器标注和远程继续工作让 Agent 更适合处理长任务和前端反馈，但任务目标、验收条件、权限与最终差异仍需要人工确认。",
    "sourceLabel": "OpenAI Developers",
    "sourceUrl": "https://developers.openai.com/codex/changelog",
    "articleIdea": "选题：Goal Mode 可以怎样帮个人站每天更新内容"
  },
  {
    "date": "2026-05-14",
    "tag": "GitHub",
    "title": "GitHub Copilot App 技术预览，把 issue、PR 和代理任务放进同一个桌面工作台",
    "summary": "GitHub Copilot App 技术预览主打从 issue、PR、提示词或历史会话启动开发任务，让开发者在一个桌面界面里跟踪、验证并提交变更。",
    "why": "对个人站长来说，这意味着未来“发现问题、写文章、改页面、发 PR”会越来越像一条自动化流水线。",
    "sourceLabel": "GitHub Changelog",
    "sourceUrl": "https://github.blog/changelog/2026-05-14-github-copilot-app-is-now-available-in-technical-preview/",
    "articleIdea": "选题：GitHub Copilot App 对个人开发者意味着什么"
  }
];
