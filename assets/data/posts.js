window.__posts = [
  {
    "id": "nemesiis-aspnet-runtime-compilation-rce",
    "title": "NemesIIS（CVE-2026-142748）：ASP.NET 运行时编译管道的代码注入，默认 IIS 也在射程内",
    "date": "2026-12-17",
    "category": "建站安全",
    "readTime": "14 分钟",
    "excerpt": "12 月 8 日微软为 .NET Framework 发布安全更新，12 月 9 日 MSRC 页面把这条标成「已观察到攻击」并进了 CISA KEV，修复期限 12 月 12 日。问题不在某个应用里，而在 ASP.NET 的运行时编译管道：请求路径会被写进生成的编译指令，路径中的引号与行分隔符没有被转义。默认安装的 IIS 自带可编译的 VB 页面，所以一台「没有业务代码」的服务器同样在射程内。这篇讲清触发条件、影响面判断、补丁与重启、WAF 与 legacy path handling 两种过渡控制，以及打完补丁后必须做的入侵排查。",
    "tags": [
      "CVE-2026-142748",
      "NemesIIS",
      "ASP.NET",
      "IIS",
      ".NET Framework",
      "CISA KEV",
      "漏洞处置"
    ],
    "featured": true,
    "intro": [
      "12 月 8 日，微软在月度更新里给 .NET Framework 发了一批补丁，其中一条被研究者命名为 NemesIIS，编号 CVE-2026-142748。12 月 9 日，MSRC 的漏洞页面把「是否已观察到攻击」从否改成是，CISA 同一天把它加入 KEV，联邦机构的修复期限定在 12 月 12 日——从公开到强制修复只有三天。",
      "这条漏洞值得单独写一篇，原因不是评分高（CVSS 3.1 是 9.8，高危里不算罕见），而是它的命中条件低得反常。攻击面不是你的业务代码，而是 ASP.NET 的运行时编译管道：一个请求的路径会被拼进服务器端生成的源码，再被编译执行。默认安装的 IIS 里就带着可以编译的页面，不需要事先上传任何文件、不需要登录、也不需要目标站点有自定义功能。",
      "本文按「漏洞在哪、为什么默认配置也能命中、影响面怎么判断、先做什么、过渡期怎么挡、事后怎么查」六段来讲。凡是涉及请求构造的细节都不写，只保留判断依据和处置动作——这类漏洞的处置窗口只有几十小时，读的人需要的是能直接执行的动作清单，而不是复现步骤。"
    ],
    "audience": [
      "维护 Windows Server 与 IIS 的运维、系统管理员",
      "把 ASP.NET Web Forms、MVC、Web Pages 应用放在公网的后端开发者",
      "做资产盘点与应急响应的安全工程师"
    ],
    "format": [
      "版本范围、修复 build 号与时间线取自 MSRC 漏洞页、CVE 记录与 NVD，第三方分析（BSI、NCSC Ireland、Searchlight Cyber）只用于补充触发条件与影响面",
      "只写识别、处置与排查，不提供请求构造、payload 与利用脚本"
    ],
    "roadmap": [
      "盘点所有对公网开放 80/443 的 Windows 主机，确认是否启用 IIS 与 ASP.NET",
      "在每台机器上查 .NET Framework 版本与 System.Web.dll 的 build 号，比对修复基线",
      "按「公网优先、Exchange 与 SharePoint 次之」的顺序安装 12 月更新并重启",
      "重启后用 build 号复核，确认 w3wp 工作进程是在更新之后启动的",
      "补丁没到位前，在 WAF 或反向代理上拦掉已知特征，并关闭 legacy path handling",
      "对暴露过且未及时打补丁的机器做入侵排查：webshell、新增文件、w3wp 子进程",
      "确认有可疑痕迹时轮换 ASP.NET machine key、连接字符串密码与 web.config 中可读的凭据",
      "把「IIS + .NET Framework」加入常态资产台账，避免下一次同类漏洞再从零盘点"
    ],
    "officialLinks": [
      {
        "label": "MSRC · CVE-2026-142748",
        "url": "https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748",
        "note": "官方定性、CVSS 向量、受影响版本与补丁清单，12 月 9 日起标注已观察到攻击"
      },
      {
        "label": "NVD · CVE-2026-142748",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-142748",
        "note": "受影响 CPE 与逐版本 build 基线，含 Windows 与 .NET Framework 组合"
      },
      {
        "label": "CVE 记录",
        "url": "https://www.cve.org/CVERecord?id=CVE-2026-142748",
        "note": "CNA 为微软，CWE-94，含 Siemens 等下游产品的受影响声明"
      },
      {
        "label": "CISA KEV 目录（按 CVE 过滤）",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog?field_cve=CVE-2026-142748",
        "note": "12 月 9 日收录，期限 12 月 12 日，含 BOD 26-04 的取证要求"
      },
      {
        "label": "BSI 安全公告 2026-315340-1032",
        "url": "https://www.bsi.bund.de/SharedDocs/Cybersicherheitswarnungen/DE/2026/2026-315340-1032.pdf?__blob=publicationFile&v=3",
        "note": "德语公告，对默认配置可命中与依赖该管道的企业产品清单写得最细"
      }
    ],
    "curatedLinks": [
      "结论先行：这不是「某个 ASP.NET 应用写错了」，而是运行时编译管道本身的问题；没有业务代码、只有默认 IIS 的机器也可能被命中",
      "修复基线看 build 号而不是版本号：4.8 修到 4.8.4813.0，4.8.1 修到 4.8.9366.0，4.6.2 至 4.7.2 修到 4.7.4152.0，3.5 按 Windows 版本修到 2.0.50727.8990、9077 或 9192",
      "装了补丁不等于修好：w3wp 进程把旧代码留在内存里，必须重启才生效，验证方式是确认所有工作进程的启动时间晚于更新时间",
      "Windows Server 2012 与 2012 R2 没有对应补丁，只能靠下线、隔离或前置拦截",
      ".NET 5 及以上与 .NET Core 不受影响，别把 ASP.NET Core 的资产也算进来，那会稀释处置优先级",
      "四条 CVE 之外还有一个次生风险：这条漏洞被 KEV 收录后，扫描器会在几天内全网跑特征，未修补的主机会在很短时间内被扫到"
    ],
    "extraSections": [
      {
        "title": "一、一句话说清它为什么特殊",
        "text": "把这条漏洞和常见的 Web 漏洞放在一起看，差别在两处：入口是框架的编译阶段，不是业务逻辑；命中条件是默认配置，不是特殊写法。这两点叠加，导致「我们没上线新功能」这种常见的心安理由在这里不成立。",
        "items": [
          "<strong>入口在编译期</strong>：ASP.NET 在第一次请求某个页面时，把页面转成源码、在服务器上编译、再执行。这个「生成源码」的环节里，页面文件路径会被写进编译器指令",
          "<strong>注入点是路径</strong>：生成源码时，VB 页面的路径没有做转义，路径里出现引号或 Unicode 行分隔符就能提前闭合指令、插入新的代码行",
          "<strong>默认配置即可命中</strong>：IIS 安装后自带可编译的页面，不需要站点部署任何应用；研究者在一台刚装好 IIS 与 ASP.NET 的 Windows 上验证通过",
          "<strong>无需凭据、无需交互</strong>：CVSS 向量是 AV:N/AC:L/PR:N/UI:N，单次请求即可，没有前置条件",
          "<strong>后果是应用池身份</strong>：注入的代码以 w3wp 工作进程的身份运行，能读应用文件、配置、连接字符串，并落地 webshell"
        ]
      },
      {
        "title": "二、漏洞在哪：路径进了编译器指令",
        "text": "微软自己的描述是「对代码生成控制不当」（CWE-94）。翻成运维能理解的话：服务器在运行时把「这个页面在磁盘上的路径」写进一段将要被编译的源码，写入时没有对路径里的特殊字符做处理，于是路径不再只是路径，而成了源码的一部分。",
        "items": [
          "生成源码时，ASP.NET 会在文件顶部写编译器指令，把页面路径作为指令参数；VB 页面的写法是把路径直接拼进去，没有加引号转义",
          "路径里出现成对的引号，可以提前闭合这个参数；再插入行分隔符，就能在指令之后追加任意代码行",
          "被追加的代码和页面本身一起被编译，编译产物是程序集，随后由工作进程加载执行",
          "关键在于「路径可控」：请求 URI 的一部分会参与页面定位，攻击者不需要往磁盘写文件，只需要让框架去找一个路径里带特殊字符的页面",
          "这也是为什么补丁改的是 System.Web 而不是某个模板引擎——问题在管道，不在应用"
        ]
      },
      {
        "title": "三、默认 IIS 也能打通的三块拼图",
        "text": "公开分析里提到，这条链路由三块相互独立的旧行为拼起来。每一块单独看都算不上漏洞，凑在一起才让「路径可控」变成现实。理解这三块的价值在于：你能判断自己的过渡控制到底挡住了哪一步。",
        "items": [
          "<strong>legacy path handling</strong>：老式路径规范化把一个由三个及以上点组成的段当成上级目录。只要应用的 targetFramework 没声明到 4.6.2 或以上，这个行为就是开着的，而默认配置与多数存量应用都属于这一类",
          "<strong>长路径校验偏弱</strong>：路径超过 259 个字符时，ASP.NET 对可疑路径的检查会走另一条分支，判定比短路径宽松，给构造留出了空间",
          "<strong>cookieless 会话令牌</strong>：默认开启。它会把查询串的一部分搬进路径，于是攻击者可以通过 URL 影响最终参与定位的路径内容，而不只是影响查询参数",
          "三块拼图的意义：关掉 legacy path handling 相当于抽掉其中一块，能显著提高利用门槛，但微软没有承诺这样就能完全阻断",
          "反过来看，这也解释了为什么「我们应用写得很规范」不构成豁免——这三块行为由框架与配置决定，不由业务代码决定"
        ]
      },
      {
        "title": "四、影响面：不只是你自己的 ASP.NET 应用",
        "text": "微软在 FAQ 里明确说过：漏洞在运行时编译管道，第三方应用与第三方 Web 框架也会用到这条管道，所以任何使用它的应用都可能受影响。这句话把影响面从「自研站点」扩大到了「装了 .NET Framework 的商业产品」。",
        "items": [
          "微软点名的自身产品线包括 Exchange、SharePoint，Exchange 团队已单独发公告要求所有 Exchange 服务器装上这次 .NET 更新",
          "BSI 的公告列出了更多依赖该管道的企业产品：RD Web Access、Sitecore、Citrix Workspace 与 Storefront、Symantec Enterprise Vault 等",
          "Searchlight Cyber 的验证结论是「不需要特定应用」；有公开分析称在测试环境里对 Exchange 无需登录即可命中，对 SharePoint 则需要一个能编辑站点内容的账号，这一点微软未做评论",
          "Siemens 通过 CVE 记录声明了 Desigo CC、SiPass、Siveillance Video 等产品受影响，说明 OT 侧的集成系统也在范围内",
          "规模参考：Censys 在德国扫到约 2.7 万台相关系统，VulnCheck 估计全球可能有超过 200 万台 IIS 实例处于潜在受影响状态；这类数字只能当量级参考，不能当清单用",
          "最容易漏掉的资产是内部管理后台、老旧的报表系统与第三方运维工具自带的管理站点——它们往往也挂在 IIS 上，但不在应用清单里"
        ]
      },
      {
        "title": "五、处置顺序与验证",
        "text": "三天的修复期限意味着不能按常规变更节奏走。下面这个顺序的原则是：先缩小暴露面，再修，最后验证修没修上。三步都做完才算闭环，只做第一步会让缺口一直开着。",
        "items": [
          "<strong>第一步，先断暴露</strong>：把不必要的公网 IIS 站点下线或加访问控制；Exchange 的 OWA、ECP 这类必须开放的入口，先在 WAF 上挂拦截规则",
          "<strong>第二步，装更新并重启</strong>：按 Windows 版本与已安装的 .NET Framework 版本选对应补丁，公网主机优先，Exchange 与 SharePoint 紧跟；装完必须重启，不能只装不重启",
          "<strong>第三步，用 build 号复核</strong>：查 System.Web.dll 的文件版本，对照 4.8.4813.0、4.8.9366.0、4.7.4152.0 这几条基线；版本号（4.8、4.8.1）不变，变的只有 build",
          "<strong>第四步，确认进程是新的</strong>：IIS 会复用工作进程，更新后没重启的机器仍在跑旧代码；确认每个 w3wp 的启动时间晚于补丁安装时间",
          "<strong>第五步，处理无补丁的系统</strong>：Windows Server 2012 与 2012 R2 以及 .NET Framework 4.6.1 及更早版本没有更新，只能下线、隔离或长期依赖前置拦截，并把这个决定写进风险登记",
          "<strong>第六步，留证据</strong>：记录每台机器的补丁时间、build 号、重启时间与谁验证的。KEV 期限过后如果有审计，这份记录就是唯一的证明"
        ],
        "code": "# 查已安装的 .NET Framework 版本（注册表 Release 值）\nreg query \"HKLM\\SOFTWARE\\Microsoft\\NET Framework Setup\\NDP\\v4\\Full\" /v Release\n\n# 查 System.Web.dll 的实际文件版本，这是补丁是否生效的直接证据\nGet-ChildItem \"$env:WINDIR\\Microsoft.NET\\Framework64\\v4.0.30319\\System.Web.dll\" |\n  Select-Object FullName, @{n='FileVersion';e={$_.VersionInfo.FileVersion}}, LastWriteTime\n\n# 列出 IIS 工作进程与启动时间，确认是否在补丁之后重启过\nGet-CimInstance Win32_Process -Filter \"Name='w3wp.exe'\" |\n  Select-Object ProcessId, CreationDate, CommandLine",
        "language": "powershell"
      },
      {
        "title": "六、过渡控制：WAF 规则与 legacy path handling",
        "text": "补丁没有全面铺开之前，两种过渡控制可以叠加使用。要清楚它们的边界：WAF 只保护经过它的流量，规则只匹配已知特征；关 legacy path handling 会影响兼容性，需要先在测试环境验证。两者都是「降风险」，不是「修好了」。",
        "items": [
          "微软为 Azure Front Door 与 Application Gateway 发布了自定义规则，措辞很谨慎：是补丁的补充，不是替代",
          "Akamai 侧对应规则号为 3000993；Searchlight Cyber 表示已与 Cloudflare、Akamai 共享缓解方案",
          "WAF 的三个盲区：内网直连、绕过 WAF 的备用域名、以及规则未覆盖的新变体；上线后要把命中日志打开，否则你不知道它是否真的在挡",
          "关闭 legacy path handling 的方式是在应用配置里把 httpRuntime 的 targetFramework 声明到 4.6.2 或以上，这一步对老应用有兼容风险，必须先在预发环境跑一遍关键流程",
          "另一条更彻底的思路是临时禁用运行时编译（预编译发布），代价是部署流程要改，适合能改发布管道的自研应用",
          "无论选哪种，都要把「临时」写进变更单并设到期日，否则过渡控制会变成永久配置，下一次漏洞再从同一个口子进来"
        ]
      },
      {
        "title": "七、打完补丁之后：入侵排查与凭据轮换",
        "text": "KEV 收录意味着在补丁发布前后已经有真实攻击。补丁只堵住入口，不清理已经进去的东西。NCSC Ireland 的公告给了一份很实用的排查清单，照着做比凭感觉翻日志可靠。",
        "items": [
          "<strong>找 webshell</strong>：重点看应用目录、上传目录、以及 .aspx、.ashx、.asmx 的异常新增文件；按创建时间排序，对照部署记录",
          "<strong>看进程树</strong>：w3wp.exe 派生的 cmd、powershell、net、whoami 之类子进程是强信号；正常的应用池进程不应该去起命令行",
          "<strong>看文件时间戳</strong>：被编译过的临时目录、Temporary ASP.NET Files 下的异常程序集，配合 IIS 日志里的请求时间做交叉比对",
          "<strong>轮换 machine key</strong>：确认有可疑活动后必须换 ASP.NET machine key，否则攻击者可能继续伪造认证票据与视图状态",
          "<strong>轮换配置里的凭据</strong>：web.config 中的连接字符串、API key、SMTP 口令都要换；这些正是以应用池身份能直接读到的东西",
          "<strong>按 BOD 26-04 的取证要求留档</strong>：这条 CVE 被标记为需要取证排查，日志与镜像的保留周期要按合规要求设置，别在排查结束前被日志轮转覆盖"
        ]
      }
    ]
  },
  {
    "id": "kev-december-four-batches-priority",
    "title": "十二天四批 KEV：F5 BIG-IP 的 9.8、Cisco 邮件网关的「低分 root」，和 12 月 16 日一次收录的 22 条",
    "date": "2026-12-17",
    "category": "安全",
    "readTime": "13 分钟",
    "excerpt": "从 12 月 9 日到 12 月 16 日，CISA 的已知被利用漏洞目录连开四批：6 条、4 条、22 条，以及夹在中间的旧洞新用。评分在这里几乎失去参考价值——Cisco Secure Email Gateway 只有 6.5 分却能未授权拿到 root，WhatsApp 只有 3.5 分却被真实利用，而 Next.js 的 9.1 分要等到一年半后才进目录。这篇不逐条复述描述，只做一件事：把「该先修哪个」拆成可以照着执行的判据和清单。",
    "tags": [
      "CISA KEV",
      "F5 BIG-IP",
      "Cisco Secure Email",
      "Tomcat",
      "Grafana",
      "Veeam",
      "漏洞优先级"
    ],
    "featured": true,
    "intro": [
      "12 月的 KEV 目录节奏明显加快。9 日一批 6 条，10 日一批 4 条，16 日一次性收了 22 条——最后这批里既有 2023 年的 Tomcat 老洞，也有 2025 年的 Next.js 中间件绕过，还有 2026 年 12 月刚发的 FortiWeb、Veeam、SAP NetWeaver。对运维来说，这种批量收录最麻烦的地方不是数量，而是它把「补丁管理」变成了「分诊」。",
      "分诊的难点在于评分会骗人。12 月 9 日那批里，Cisco Secure Email Gateway 的 CVE-2026-131530 只有 6.5 分，但它的后果是未授权远程代码执行、且直接拿到 root；同批的 WhatsApp CVE-2026-23871 只有 3.5 分，CISA 仍然收录，因为攻击者已经在用它做真实的信息收集。反过来，F5 BIG-IP APM 的 9.8 分要成立，需要目标上配了 VDI 配置档。",
      "这篇按「这十二天发生了什么、每一批里真正该动的是哪条、优先级用什么判据排、按产品线怎么落地」四段写。所有条目只讲影响面与修复动作，不涉及利用细节；期限以 KEV 页面为准，本文标注的是收录当天页面上的日期。"
    ],
    "audience": [
      "负责边界设备、邮件网关与虚拟化接入的运维与网络工程师",
      "要给管理层解释「为什么这条 6.5 分要先修」的安全负责人",
      "做补丁分诊与漏洞管理流程设计的工程师"
    ],
    "format": [
      "条目、评分与修复期限取自 CISA KEV 目录与 NVD 记录；厂商侧细节（如 F5 的触发前提、Cisco 的影响组件）以厂商公告为准",
      "只讲优先级判断与修复动作，不提供利用方式"
    ],
    "roadmap": [
      "把 KEV 页面按发布日期拉一份 12 月 1 日至 17 日的完整清单，作为本轮基线",
      "用资产台账匹配产品线，而不是匹配 CVE 编号——大部分团队根本不知道自己有 F5 APM 或 FortiWeb",
      "对公网可达且能直接接管设备的条目，当天进入应急变更",
      "对需要前置条件（如特定配置档、特定组件）的条目，先确认条件是否成立，再决定是否插队",
      "把 CI 服务器、制品库、备份服务器单独列一类，它们常被当成内网设备而排在最后",
      "修复后复核版本与配置，而不是只看补丁是否装上",
      "对无法立即修复的条目写明补偿控制与到期日，纳入周会跟踪",
      "把本轮结论沉淀成「暴露面 × 接管成本」的固定判据，下一批收录时直接套用"
    ],
    "officialLinks": [
      {
        "label": "CISA KEV 目录",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "note": "权威清单，含每条的在野利用说明与修复期限，可按日期排序"
      },
      {
        "label": "NVD · CVE-2026-145717",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-145717",
        "note": "CVE-2026-145717 的受影响版本、VDI 配置档前提与修复版本"
      },
      {
        "label": "Cisco 安全公告 · Secure Email Gateway",
        "url": "https://sec.cloudapps.cisco.com/security/center/content/CiscoSecurityAdvisory/cisco-sa-esa-rce-fix-Kt3Qw8Z",
        "note": "CVE-2026-131530 的影响组件（AsyncOS 反垃圾隔离区）与无工作区间的说明"
      },
      {
        "label": "NVD · CVE-2026-142748",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-142748",
        "note": "同批的 .NET Framework 条目，9.8 分，详见本站漏洞专区的专门章节"
      },
      {
        "label": "CISA 指令页面",
        "url": "https://www.cisa.gov/news-events/directives",
        "note": "理解为什么 KEV 收录会带「取证排查」要求，以及三天期限的来源"
      }
    ],
    "curatedLinks": [
      "结论先行：本轮最该当天处理的三条是 F5 BIG-IP APM（9.8，边界设备）、Cisco Secure Email Gateway（6.5 但未授权 root）、.NET Framework（9.8，默认配置可命中）",
      "评分只能用来排序，不能用来决定修不修：KEV 的门槛是「已被真实利用」，进了目录就说明有人在打",
      "12 月 16 日的 22 条里，最容易被漏掉的是自建 Tomcat、Grafana 与 Argo CD——它们通常由业务团队自己部署，不进运维台账",
      "旧洞新用是这批收录的主要特征：Tomcat 2023 年的请求走私、Next.js 2025 年的中间件绕过，说明「当年评估为不影响」的判断需要重跑一遍",
      "修复期限不是建议：12 月 9 日那批里三条的期限是 12 月 12 日，等于只给三天，按季度变更窗口排期的团队必然逾期",
      "如果你只能用一句话向管理层解释优先级：能被互联网直接访问、且打通后能完全接管设备的，排在最前面；评分高低是第二位"
    ],
    "extraSections": [
      {
        "title": "一、十二天里发生了什么",
        "text": "把四批放在一条时间线上，节奏很不均匀。9 日与 10 日是常规批次，16 日是一次罕见的批量收录，中间还夹着若干条属于「厂商补了、目录才补录」的旧洞。",
        "items": [
          "<strong>12 月 9 日，6 条</strong>：WhatsApp、Linux 内核 BPF、Cisco Secure Email Gateway、.NET Framework、F5 AI Guardrails、F5 BIG-IP APM。其中三条的修复期限直接定在 12 月 12 日",
          "<strong>12 月 10 日，4 条</strong>：PAN-OS、Windows、JetBrains TeamCity、Fortinet 的 FortiAnalyzer 与 FortiManager",
          "<strong>12 月 16 日，22 条</strong>：一次收录的数量级明显不同，覆盖 Web 中间件、监控、备份、防火墙、ERP、移动端与桌面软件多个品类",
          "22 条那批里能确认的包括 Tomcat、Apache HTTP Server、Grafana、Next.js、Veeam、FortiWeb、Cisco ASA 与 FTD、SAP NetWeaver、Windows、Argo CD、Liferay、Adobe Experience Manager、ADOdb、Chromium、Apple 的两条、Zyxel 与 Claris FileMaker",
          "批量收录通常意味着两件事之一：某个研究团队集中公开了一批在野利用证据，或者 CISA 在做年度清账。两种情况下，处置逻辑都一样——按暴露面分诊，不按编号顺序"
        ]
      },
      {
        "title": "二、12 月 9 日六条：两条 9.8 与两条「低分高能」",
        "text": "这一批的构成很有代表性：两条 9.8 是标准的边界设备风险，两条低分却是真实攻击正在用的东西。把它们放在一起看，正好说明为什么不能只盯评分。",
        "items": [
          "<strong>F5 BIG-IP APM · CVE-2026-145717，9.8</strong>：TMM 进程里的注入问题，前提是目标配置了 VDI 配置档并对外提供访问入口。命中后是完全接管，属于「一封邮件就要开会」的级别",
          "<strong>.NET Framework · CVE-2026-142748，9.8</strong>：运行时编译管道的代码注入，默认 IIS 即可命中，影响 Exchange、SharePoint 等一整片产品。这条单独写了完整章节，此处只提优先级",
          "<strong>Cisco Secure Email Gateway · CVE-2026-131530，6.5</strong>：反垃圾隔离区组件里的缺陷，未授权即可执行代码，且执行身份是 root；厂商标注没有可用的工作区。低分的原因是攻击复杂度或影响范围被评估得保守，不代表后果轻",
          "<strong>F5 AI Guardrails · CVE-2026-144435，8.5（CVSS 4.0）/ 6.5</strong>：服务端请求伪造，两个评分体系给出完全不同的结论——这正是「同一漏洞两个分数」让人困惑的典型，处置时按较高的那个准备",
          "<strong>WhatsApp · CVE-2026-23871，3.5</strong>：CISA 的说明是点击 WhatsApp 广告回复时，媒体文件的 URL 会泄漏设备 IP。分数低，但它被用来做定位与画像，属于情报价值优先的收录",
          "<strong>Linux 内核 BPF · CVE-2026-52910，6.4</strong>：reuseport 的释放后使用，本地低权限用户可提权。容器环境要特别看，因为提权后往往能跳出隔离"
        ]
      },
      {
        "title": "三、12 月 10 日四条：边界设备与 CI 服务器",
        "text": "这一批只有四条，但覆盖面很典型：一条边界网关、一条操作系统、一条 CI 服务器、一条网络管理平台。这四类资产恰好是「平时不进应用清单、出事最要命」的那一类。",
        "items": [
          "<strong>PAN-OS · CVE-2026-0342</strong>：签名校验相关的问题，与 GlobalProtect 客户端的更新链路有关，后果是降级或跳转到非预期地址。对使用 GlobalProtect 的组织，重点看客户端版本与门户配置",
          "<strong>Windows · CVE-2026-105519</strong>：路径等价性判断不当，属于本地提权类，常被当作攻击链里的第二跳。单看评分不高，但它能把「只拿到普通账号」变成「拿到系统权限」",
          "<strong>JetBrains TeamCity · CVE-2026-136858</strong>：授权绕过。CI 服务器的特殊性在于它天然持有代码仓库凭据、部署密钥与制品签名能力，一台被接管的 CI 等于供应链入口",
          "<strong>FortiAnalyzer 与 FortiManager · CVE-2026-147577</strong>：认证不当。这两台设备管着全网 FortiGate 的策略下发，一旦被控，攻击者可以改防火墙规则而不用碰任何一台防火墙",
          "这四条的共性是「控制面资产」：它们不承载业务流量，但决定业务流量怎么走、代码怎么发。分诊时应该单独成组，不要和内网办公终端一起排队"
        ]
      },
      {
        "title": "四、12 月 16 日的 22 条：批量收录意味着什么",
        "text": "22 条一起收录，最现实的后果是工单系统被打爆，然后团队按 CVSS 从上往下刷，最后把真正该先修的漏在后面。这一批的正确读法是先按品类分组，再在组内排序。",
        "items": [
          "<strong>Web 中间件与运行时</strong>：Tomcat（请求走私，2023 年的编号）、Apache HTTP Server、Next.js 中间件绕过（2025 年的编号）。共同点是「自建、由业务团队部署、不在运维台账」",
          "<strong>监控与可观测性</strong>：Grafana。这类系统通常持有大量数据源凭据，被控后能横向读取整个环境的数据，但往往被当成「只读工具」而排在最后",
          "<strong>备份与数据保护</strong>：Veeam 的两条。备份服务器是勒索软件的首要目标，优先级不应低于生产系统",
          "<strong>边界与网关</strong>：FortiWeb、Cisco ASA 与 FTD。与 12 月 10 日的 FortiManager 属于同一类控制面资产",
          "<strong>业务系统</strong>：SAP NetWeaver、Adobe Experience Manager、Liferay。这类系统的补丁周期通常以季度计，需要提前和业务方对齐停机窗口",
          "<strong>终端与移动端</strong>：Chromium、Apple 的两条、Zyxel、Claris FileMaker。终端类条目靠统一推送解决，前提是资产清单里真的包含它们",
          "还有一条容易被忽略：Argo CD。它管着 Kubernetes 的部署，被控的后果与 CI 服务器同级，但很多团队把它算在「开发工具」里，不纳入安全台账"
        ]
      },
      {
        "title": "五、优先级怎么排：四个判据",
        "text": "KEV 只告诉你「有人在利用」，不告诉你「你该多快修」。下面四个判据按顺序问，任何一个答案为否，就往下一档放。这套判据的好处是可以直接写进流程文档，不依赖个人经验。",
        "items": [
          "<strong>判据一：公网可达吗</strong>：能直接从互联网访问的，无论评分高低都进第一档；只能从内网访问的，看下一档。注意「内网」是否真的内网——很多 VPN 后面的系统对攻击者来说等同于公网",
          "<strong>判据二：打通后能接管设备吗</strong>：能拿到 root、系统权限、或设备管理面的，进第一档；只能读取有限信息、或需要二次利用的，降到第二档",
          "<strong>判据三：这台设备持有高价值凭据吗</strong>：CI 服务器、备份服务器、监控平台、堡垒机、代码仓库，即便不可公网访问，也因为「被控即横向」而进第一档",
          "<strong>判据四：有可靠的补偿控制吗</strong>：如果 WAF 规则或网络隔离能确定性地挡住，可以争取时间；如果只有「我们监控着」这类软控制，就不要用它换时间",
          "把四个判据叠起来，绝大多数批次会得到 3 到 5 条「今天必须动」的清单，其余按周处理。这比刷评分表有效得多",
          "一个实践细节：把判据写成工单模板里的四个勾选项，让提交人自己填，能显著减少「这条要不要插队」的反复讨论"
        ]
      },
      {
        "title": "六、按产品线的处置清单",
        "text": "下面这份清单按「先做什么」排列，可以直接贴进应急群。每条都只写动作，不写漏洞原理——处置窗口里没人有空读原理。",
        "items": [
          "<strong>F5 BIG-IP</strong>：确认是否有 APM 与 VDI 配置档；有则当天升级到厂商指定版本，无法升级的先限制管理面与虚拟桌面入口的访问来源",
          "<strong>Cisco Secure Email Gateway</strong>：升级 AsyncOS；厂商标注无工作区，因此在升级前应把管理接口与隔离区的对外暴露降到最低",
          "<strong>.NET Framework 与 IIS</strong>：按 build 号核对并重启；Exchange 服务器全部安装，具体步骤见漏洞专区的 NemesIIS 章节",
          "<strong>Tomcat</strong>：核对是否启用 AJP 与反向代理组合，升级到厂商修复版本；自建 Tomcat 要单独盘点，别只查应用服务器清单",
          "<strong>Grafana</strong>：升级插件与主程序；同时轮换数据源凭据，因为被控期间凭据可能已经泄漏",
          "<strong>Veeam</strong>：优先修，且把备份服务器从域环境里摘出来；修复后检查备份仓库是否有异常登录",
          "<strong>FortiWeb / FortiManager / FortiAnalyzer / PAN-OS</strong>：统一按边界设备流程处理，升级后核对配置是否被改动",
          "<strong>CI 与部署链</strong>：TeamCity、Argo CD 升级后，轮换仓库令牌与部署密钥——这是最容易被跳过、后果最长的一步"
        ]
      },
      {
        "title": "七、别只修 CVSS 最高的那条",
        "text": "这一轮十二天的收录，给出的最有用的一条经验不是「哪些产品有洞」，而是「什么样的漏洞会被真实利用」。答案与评分的关系比想象中小。",
        "items": [
          "被真实利用的漏洞，绝大多数满足两个条件之一：不需要凭据，或者凭据太容易拿到。评分模型会把这两点折算成数字，但数字会掩盖「门槛」这个关键差异",
          "低分高能的条目往往出现在「后果被低估」的组件上：邮件网关的隔离区、监控平台的数据源、备份系统的管理接口——它们不是业务主路径，所以评分保守",
          "旧洞新用是常态：Tomcat 与 Next.js 的编号都是往年的，但它们在 12 月才进目录。这意味着「当年评估过、结论是不影响」的记录需要定期重跑，而不是一劳永逸",
          "批量收录之后，真正拉开团队差距的是资产台账的完整度，而不是响应速度。不知道自己有 Grafana 的团队，再快也修不到",
          "对个人和小团队，可执行的最小版本是：先把自己暴露在公网的设备列出来（路由器、NAS、监控、CI），再对着 KEV 逐条比对。这一步做完，已经能覆盖大部分真实风险"
        ]
      }
    ]
  },
  {
    "id": "nextjs-middleware-bypass-kev-recheck",
    "title": "一个 2025 年的 Next.js 鉴权绕过，为什么在 12 月 16 日才进 KEV：CVE-2025-29927 的复查清单",
    "date": "2026-12-16",
    "category": "建站安全",
    "readTime": "12 分钟",
    "excerpt": "12 月 16 日 CISA 一次性收录 22 条漏洞，其中一条编号是 2025 年的：Next.js 中间件鉴权绕过 CVE-2025-29927，CVSS 9.1。补丁在 2025 年 3 月就发了，但大量自托管应用至今没升——它们当年评估「我们没用中间件做鉴权」或「我们在 Vercel 上」。这篇讲清这个漏洞到底绕过什么、哪些部署方式天然免疫、十分钟自查怎么做，以及为什么真正的修法不是升级，而是把鉴权从中间件挪到数据层。",
    "tags": [
      "Next.js",
      "CVE-2025-29927",
      "中间件",
      "鉴权绕过",
      "CISA KEV",
      "自托管"
    ],
    "featured": false,
    "intro": [
      "CVE-2025-29927 不是新漏洞。2025 年 3 月，GitHub 作为 CNA 发布了这条记录，Vercel 同期发了修复与事后复盘，影响的版本在四天后就有了补丁版本。它在 2026 年 12 月 16 日被列入 CISA 的已知被利用漏洞目录，原因是「已被观察到在野利用」——换句话说，一年多过去，还有足够多的实例没修，攻击者仍在从中获利。",
      "这条漏洞的技术核心很窄：Next.js 的中间件可以被一个特定请求头跳过。中间件常被用来做登录校验、区域限制、A/B 分流、重写路由，一旦校验环节被跳过，请求会直接落到后面的路由处理逻辑上。如果应用把「只有登录用户能访问」这个判断完全放在中间件里，那么绕过中间件就等于绕过登录。",
      "值得写一篇复查清单的原因在于：它对部署方式极其敏感。静态导出、Vercel 托管、Netlify、Cloudflare Workers 这几类不受影响，因为它们把路由与中间件解耦了；受影响的是自托管跑 next start 或 output: standalone 的实例。而自托管恰好是国内团队最常用的方式，也是资产台账最容易漏掉的一类。"
    ],
    "audience": [
      "用 Next.js 做管理后台、SaaS 或内部工具的全栈开发者",
      "维护自托管 Node 应用、反向代理与容器编排的运维",
      "需要给存量资产做一轮「旧洞复查」的安全工程师"
    ],
    "format": [
      "受影响版本区间、修复版本与 CVSS 取自 CVE 记录与 Vercel 官方事后复盘；「哪些部署方式不受影响」以 Vercel 复盘原文为准",
      "请求头相关内容只用于编写拦截规则与自查，不提供可用的攻击步骤"
    ],
    "roadmap": [
      "列出所有 Next.js 应用，标注部署方式：Vercel、Netlify、Cloudflare、静态导出，还是自托管",
      "对自托管的实例，读 package.json 与 lockfile 确认框架版本，不要凭印象",
      "确认鉴权到底写在哪里：只在 middleware.ts 里，还是在每个路由与服务端函数里也做了校验",
      "对受影响版本，升级到 12.3.5、13.5.9、14.2.25 或 15.2.3 及以上",
      "暂时不能升级的，在反向代理层剥离对应请求头，并确认剥离规则对内部调用也生效",
      "把鉴权判断下沉到数据访问层，让「中间件被跳过」不再等于「校验被跳过」",
      "用未登录状态直接请求受保护路由，验证返回的是登录页或 401，而不是页面内容",
      "把这条写进季度复查清单，因为同类「中间件承担安全职责」的设计还会再出现"
    ],
    "officialLinks": [
      {
        "label": "CVE 记录 · CVE-2025-29927",
        "url": "https://www.cve.org/CVERecord?id=CVE-2025-29927",
        "note": "GitHub 作为 CNA 的原始记录，含 CVSS 向量与受影响版本区间"
      },
      {
        "label": "NVD · CVE-2025-29927",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2025-29927",
        "note": "CVSS 3.1 9.1，AV:N/AC:L/PR:N/UI:N，CWE-285 与 CWE-863"
      },
      {
        "label": "Vercel 事后复盘",
        "url": "https://vercel.com/blog/postmortem-on-next-js-middleware-bypass",
        "note": "官方对成因、影响范围与修复的说明，明确列出不受影响的部署方式"
      },
      {
        "label": "Next.js 官方公告",
        "url": "https://nextjs.org/blog/cve-2025-29927",
        "note": "修复版本对照表与升级方式，含各主版本的补丁版本号"
      },
      {
        "label": "CISA KEV 目录",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "note": "2026 年 12 月 16 日批次，共 22 条，本条在其中"
      }
    ],
    "curatedLinks": [
      "结论先行：如果应用把「是否登录」只写在 middleware 里，并且是自托管部署，那么这条漏洞等于没有鉴权",
      "受影响区间：11.1.4 至 12.3.4、13.0.0 至 13.5.8、14.0.0 至 14.2.24、15.0.0 至 15.2.2；修复版本分别是 12.3.5、13.5.9、14.2.25、15.2.3",
      "不受影响的四类：静态导出、Vercel 托管、Netlify、Cloudflare Workers——它们不依赖中间件做路由前置判断，请求头的语义在这些平台上没有作用",
      "受影响的典型形态：next start 常驻进程、output 为 standalone 的容器镜像、用 Nginx 或 Traefik 反代的 Node 服务",
      "评分 9.1 的来源是「机密性与完整性高、可用性无影响」：它不改数据、不搞崩服务，只是让你看到不该看到的东西——所以很难从监控上发现",
      "12 月 16 日这批收录还带了一个信号：KEV 不只看新漏洞，也在清理「补丁发了但没人装」的存量"
    ],
    "extraSections": [
      {
        "title": "一、为什么一个 2025 年的漏洞在 12 月才进 KEV",
        "text": "KEV 的收录标准不是「漏洞多严重」，而是「是否已被真实利用」。一个老漏洞进目录，说明攻击者仍在稳定地从它身上获利，而这通常意味着修复率低到值得继续投入。",
        "items": [
          "补丁在 2025 年 3 月就发布了，但 Next.js 的主版本迭代很快，很多团队卡在 13.x 或 14.x 的旧次版本上，升级要连带改配置",
          "自托管部署的实例没有平台侧强制升级：Vercel 上的项目会被平台推着走，而跑在自己服务器上的 Docker 镜像不动就永远不动",
          "这类漏洞的利用不需要写 exploit：一个请求头而已，扫描器与自动化工具可以直接批量打，成本极低",
          "后果是「读取」而不是「破坏」，所以即便被利用也很难触发告警——没有异常进程、没有文件落地、没有服务中断",
          "12 月 16 日那次批量收录一共 22 条，多条属于同类：Tomcat 2023 年的请求走私、Grafana 2025 年的路径问题。这是一次系统性的存量清账"
        ]
      },
      {
        "title": "二、问题机制：中间件可以被请求头跳过",
        "text": "Next.js 为了在内部子请求之间传递「这次请求已经过中间件」的信息，用一个自定义请求头做标记。问题在于，这个标记来自外部时也被信任了——服务端看到请求头就认为中间件已经执行过，于是直接进入路由处理。",
        "items": [
          "正常的内部调用里，框架自己加上这个头，避免同一请求重复跑中间件逻辑；这是性能优化，本身合理",
          "缺陷是缺少来源校验：外部请求自带同样的头时，框架无法区分它和内部子请求",
          "于是一个原本会被中间件重定向到登录页的请求，会直接进入页面或接口的处理函数",
          "请求头的值与版本有关：13.x 至 15.x 是把 middleware 段重复数次并用冒号连接，12.2 之后是 middleware 或 src/middleware；写拦截规则时要按版本覆盖几种形态，不能只匹配一种",
          "影响范围取决于鉴权写在哪：如果每个服务端函数里还有独立的会话校验，绕过中间件只是少了一层跳转；如果校验只在中间件里，那就是完全绕过"
        ]
      },
      {
        "title": "三、谁受影响、谁不受影响",
        "text": "这张对照表是整篇文章里最该记住的部分。很多团队当年就是因为「我们在托管平台上」而正确地跳过了这条，但也有团队用错了前提——比如把「用了 Vercel 的域名」当成「部署在 Vercel 上」。",
        "items": [
          "<strong>不受影响：静态导出</strong>。导出的产物没有服务端中间件，路由由 CDN 或静态服务器决定",
          "<strong>不受影响：Vercel 托管</strong>。平台侧把路由与中间件解耦，请求头的语义不参与路由决策",
          "<strong>不受影响：Netlify、Cloudflare Workers</strong>。同上，各平台的适配层已经把这条路径改掉",
          "<strong>受影响：next start 常驻进程</strong>。这是最典型的自托管形态，也是国内最常见的形态",
          "<strong>受影响：output 为 standalone 的容器镜像</strong>。产物自带的最小服务器仍然走同一套中间件逻辑",
          "<strong>需要单独确认：用 Nginx 或 Traefik 反代、前面还有一层 WAF 的部署</strong>。WAF 默认不一定拦这个头，是否拦住取决于规则集，不能假设"
        ]
      },
      {
        "title": "四、十分钟自查：三件事",
        "text": "自查不需要搭环境，三条命令加一次手工请求就够了。重点是把「版本」和「鉴权位置」这两件事都确认下来——只确认一件，结论都是不完整的。",
        "items": [
          "<strong>第一件，看真实版本</strong>：读 lockfile 而不是 package.json，因为 package.json 里的 ^ 范围不代表实际安装的版本",
          "<strong>第二件，看鉴权写在哪</strong>：搜 middleware 文件里是否有会话判断，再搜每个受保护路由与服务端函数里是否也有判断。只有前者，就是高危",
          "<strong>第三件，手工验证</strong>：用未登录状态直接请求一个受保护路由，正常应返回登录页或 401；如果返回了页面内容或接口数据，说明校验可被绕过",
          "验证时要清掉 Cookie，并注意有些应用会把未登录用户也渲染成「空数据页面」，这种情况看接口返回状态码更准",
          "如果前面有 CDN 或反代，验证要绕过缓存：带一个随机查询串，或直接打源站地址",
          "把这套检查写成脚本放进 CI，每次依赖升级后自动跑一遍，比人工复查可靠"
        ],
        "code": "# 1) 看实际安装的 Next.js 版本\nnpm ls next --depth=0\n# 或从 lockfile 里取值，避免 package.json 的范围写法造成误判\ngrep -A2 '\"node_modules/next\"' package-lock.json | head -5\n\n# 2) 受影响区间：11.1.4-12.3.4 / 13.0.0-13.5.8 / 14.0.0-14.2.24 / 15.0.0-15.2.2\n#    修复版本：12.3.5 / 13.5.9 / 14.2.25 / 15.2.3\n\n# 3) 确认鉴权是否只写在中间件里\nls middleware.ts src/middleware.ts 2>/dev/null\ngrep -rn \"getServerSession\\|getToken\\|auth()\" middleware.ts src/middleware.ts 2>/dev/null",
        "language": "bash"
      },
      {
        "title": "五、修复：升级只是第一步",
        "text": "升级到修复版本能关掉这个入口，但不会改变「鉴权只在一个可以被跳过的地方执行」这个结构问题。这一步的意义在于：先止血，再改造。",
        "items": [
          "按主版本选目标：12.x 升到 12.3.5，13.x 升到 13.5.9，14.x 升到 14.2.25，15.x 升到 15.2.3；跨主版本升级要单独排期，别在应急窗口里做",
          "升级后重跑一遍自查第三条：未登录请求受保护路由，确认返回登录页或 401",
          "同时检查 Next.js 的其他已知问题：这条漏洞的同年还有缓存投毒与图片优化相关的条目，一次升级能顺带覆盖",
          "容器镜像要重新构建并推送，只改 lockfile 不重建镜像等于没修；Kubernetes 环境还要确认滚动更新真的拉到了新镜像",
          "如果应用依赖 CDN 缓存页面，升级后清一次缓存，否则旧版本的响应可能还在边缘节点上",
          "把版本号写进部署检查清单，让「不是修复版本就不许发布」成为流水线的一部分"
        ]
      },
      {
        "title": "六、无法升级时的临时拦截",
        "text": "卡在旧主版本、短期升不动的团队，可以在反向代理层把这个头剥掉。这类控制有效但有边界：它只保护经过代理的流量，且需要覆盖所有入口。",
        "items": [
          "<strong>Nginx</strong>：在对应 location 里用 proxy_set_header 把该请求头置空，注意要写在包含应用流量的那个 location，而不是只写在 server 级",
          "<strong>Apache</strong>：用 RequestHeader unset 剥掉同名头，mod_proxy 与 mod_headers 都要加载",
          "<strong>云 WAF</strong>：在自定义规则里直接拒绝携带该请求头的请求。比剥离更激进，但要注意内部调用是否需要它",
          "<strong>容器入口</strong>：如果前面是 Traefik 或 Envoy，在路由中间件里加一条 header 删除规则，别只改边界那一层",
          "三个容易漏的入口：健康检查路径、静态资源路径、以及给内部服务调用的第二个域名或端口",
          "拦截上线后要看日志命中量：如果一条都没有，很可能是规则没生效，而不是没人打",
          "把这条规则标注为临时措施并设到期日，否则它会一直留着，而下一次升级又会以「反正有 WAF」为由被推迟"
        ],
        "code": "# Nginx：在应用所在的 location 内剥离该请求头\nlocation / {\n    proxy_set_header x-middleware-subrequest \"\";\n    proxy_pass http://next_app;\n}\n\n# Apache：卸载同名请求头\nRequestHeader unset x-middleware-subrequest\n\n# 验证：带该请求头请求受保护路径，应仍返回登录页或 401\ncurl -s -o /dev/null -w '%{http_code}\\n' \\\n  -H 'x-middleware-subrequest: middleware' https://example.com/dashboard",
        "language": "bash"
      },
      {
        "title": "七、把鉴权从中间件搬走：长期结构",
        "text": "这条漏洞最值得记住的教训与 Next.js 无关：任何「只在请求管线的一个可跳过环节做安全判断」的设计，都会在某一天被绕过。区别只是绕过的方式是一个请求头、一个路径变体，还是一个配置项。",
        "items": [
          "把会话校验下沉到数据访问层：每个读取用户数据的函数自己校验会话与资源归属，而不是依赖上游已经校验过",
          "中间件保留为「体验层」职责：未登录跳登录页、按区域重写路由、灰度分流。这些做错了是体验问题，不是安全问题",
          "服务端函数里做「授权」而不只是「认证」：认证回答「你是谁」，授权回答「你能不能看这条记录」，后者必须在数据查询里做",
          "接口层再加一道：即使是内部调用，也带上可验证的凭据，不要用「来自内网」当作信任依据",
          "在代码评审清单里加一条：新增受保护路由时，必须能看到服务端侧的校验代码，只改 middleware 的 PR 不予通过",
          "对已经上线的存量应用，用「未登录直接请求」的自动化脚本做回归，覆盖所有受保护路径，跑在每次发布前"
        ]
      }
    ]
  },
  {
    "id": "cloudflare-oidc-bindings-workers",
    "title": "Cloudflare Workers 的 OIDC 绑定：用五分钟令牌替掉写死在代码里的云密钥",
    "date": "2026-12-16",
    "category": "云端部署",
    "readTime": "12 分钟",
    "excerpt": "12 月 16 日 Cloudflare 开放了 Workers 的 OIDC 绑定公测：Worker 可以按需换取一个有效期五分钟的令牌，去调 AWS、Google Cloud、Anthropic 或 OpenAI，凭据不再需要随部署一起塞进环境变量。这条更新解决的是 Serverless 里最尴尬的一类问题——函数没有固定身份、没有磁盘、也没有守护进程，长期密钥只能明文存放。这篇讲清两种绑定各自做什么、五个值得信任的设计取舍、以及什么时候不该用。",
    "tags": [
      "Cloudflare Workers",
      "OIDC",
      "无密钥鉴权",
      "AWS SigV4",
      "AI Gateway",
      "Serverless 安全"
    ],
    "featured": false,
    "intro": [
      "Serverless 平台的密钥问题一直很别扭。传统服务器可以把凭据放在一个只有特定进程能读的文件里，再用实例角色或机器身份去换临时令牌；而 Worker 跑在别人的运行时上，没有固定主机、没有可持久化的文件系统，最省事的做法就是把长期密钥写进环境变量或 Secret——能跑，但一旦泄漏就是永久有效。",
      "12 月 16 日 Cloudflare 把 OIDC 绑定开放公测。思路很直接：Worker 向 Cloudflare 的令牌服务证明「我是哪个 Worker」，换回一个短命的 JWT，再用它去换下游云的临时凭据。Cloudflare 在这里扮演的是身份提供方，下游云扮演的是信任方，而 Worker 自己不需要持有任何长期密钥。",
      "这篇按「它解决什么问题、两种绑定分别做什么、设计上有哪些取舍、什么场景该用、怎么迁移」五段写。示例只保留结构，具体的配置字段以官方文档为准——公测期的字段名会变，把不确定的写死反而误事。"
    ],
    "audience": [
      "在 Workers 上跑 API、定时任务与 Agent 的后端开发者",
      "负责云上密钥治理、想把长期 AK 清掉的安全工程师",
      "用 Workers 调 AI 模型、需要区分环境与团队额度的平台工程师"
    ],
    "format": [
      "绑定类型、issuer 路径、JWT 有效期与拒绝规则取自 Cloudflare 官方博客（2026-12-16）",
      "示例只展示调用结构，配置字段以控制台与 wrangler 文档为准；公测期接口可能调整"
    ],
    "roadmap": [
      "盘点 Worker 里现有的长期密钥：哪些是云的访问密钥，哪些是模型服务的 API key",
      "确认下游云是否支持以 OIDC 方式建立信任，AWS 与 Google Cloud 是首选",
      "在控制台为 Worker 添加 federated_credentials 绑定，并只授予需要的那一个下游服务",
      "把代码里的密钥读取改成通过绑定发起请求，保留原有的错误处理与重试",
      "在云侧把信任策略限定到具体 issuer 与 Worker 身份，不要用通配",
      "灰度：先在非生产环境验证令牌换取与权限边界，再切生产",
      "删除环境变量里的旧密钥，并确认删除后应用仍正常",
      "为「令牌换取失败」加监控，这是迁移后最常见的新故障点"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare 博客 · OIDC 绑定",
        "url": "https://blog.cloudflare.com/oidc-workers-bindings/",
        "note": "两种绑定的语义、issuer 路径、五分钟有效期与拒绝规则的一手说明"
      },
      {
        "label": "Cloudflare Workers 文档",
        "url": "https://developers.cloudflare.com/workers/",
        "note": "绑定机制、运行时 API 与部署方式，公测期以这里为准"
      },
      {
        "label": "AWS · 以 Web Identity 换取临时凭据",
        "url": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html",
        "note": "配置信任策略时的官方参照，重点是条件下的 aud 与 sub"
      },
      {
        "label": "Google Cloud · Workload Identity Federation",
        "url": "https://cloud.google.com/iam/docs/workload-identity-federation",
        "note": "属性映射与条件限制的写法，对应 Cloudflare 的 issuer 与 Worker 身份"
      },
      {
        "label": "Cloudflare AI Gateway 文档",
        "url": "https://developers.cloudflare.com/ai-gateway/",
        "note": "把模型调用收敛到网关，再让网关持凭据的推荐结构"
      }
    ],
    "curatedLinks": [
      "结论先行：这套机制的价值不在于「少配一个密钥」，而在于把凭据的有效期从「永久」压到「五分钟」，泄漏窗口缩短了几个数量级",
      "两种绑定分工明确：federated_credentials 直接给一个带凭据的 fetch，oidc_tokens 只给原始 JWT，前者省事，后者灵活",
      "AWS 会自动做 SigV4 签名，调用方不用手写签名逻辑；Google Cloud 侧则通过专门的授权头传令牌",
      "Cloudflare 给每个 Worker 分配一个永久的身份标识，改名字不变、删除重建才变——这一点决定了信任策略能不能长期稳定",
      "公测期不要把它用在「不能失败」的关键路径上：先做非关键业务，观察令牌换取的成功率与延迟",
      "一个反直觉的提醒：这套方案不能替代最小权限。短期令牌如果权限过大，泄漏五分钟也够用"
    ],
    "extraSections": [
      {
        "title": "一、它解决什么问题：把静态密钥换成短期令牌",
        "text": "把长期密钥放进环境变量，问题不在「明文」，而在「永久」。一个泄漏的长期密钥，攻击者可以慢慢用、慢慢找数据，而团队只能靠事后轮换止损。短期令牌把这个博弈反过来了：攻击者拿到的东西几分钟后就失效。",
        "items": [
          "传统服务器的解法是实例角色：机器向云的身份服务证明自己，换临时凭据。Worker 没有固定主机，这套不成立",
          "Workers 的现状是把密钥放在 Secret 里，随部署下发，生命周期与应用同寿，轮换要靠人工排期",
          "OIDC 绑定的做法是补上「身份」这一环：Cloudflare 证明「这个请求来自某个具体 Worker」，下游云据此签发临时凭据",
          "好处有三层：密钥不落地、有效期极短、权限可以按 Worker 粒度切分",
          "对 Agent 类应用尤其重要——它们会调外部工具、执行别人写的代码，凭据被带出去的概率比普通 API 高得多"
        ]
      },
      {
        "title": "二、两种绑定：federated_credentials 与 oidc_tokens",
        "text": "这两种绑定不是替代关系，是两种抽象层次。一个把「换凭据 + 发请求」打包好，一个只给你令牌，剩下的自己接。选哪个取决于下游服务是否在支持列表里。",
        "items": [
          "<strong>federated_credentials</strong>：绑定上暴露一个 fetch 方法，调用它时由平台负责换令牌、按目标服务的规范签名，然后把请求发出去",
          "它内置支持 AWS、Google Cloud、Anthropic、OpenAI 四类目标，覆盖了「对象存储 + 模型调用」这两大高频场景",
          "对 AWS，平台会自动完成 SigV4 签名；对 Google Cloud 的 Cloud Run，令牌放在专门的授权头里而不是标准的 Bearer 头",
          "<strong>oidc_tokens</strong>：只暴露 getToken 方法，返回原始 JWT，由调用方自己决定放哪个头、怎么换",
          "适合下游不在内置列表里的情况，比如自建的鉴权服务、或者需要把令牌转交给另一个系统的场景",
          "两者可以并存：同一 Worker 里，调 S3 用前者，调自建服务用后者，不必二选一"
        ]
      },
      {
        "title": "三、五个安全设计细节",
        "text": "这套机制里有几个设计选择值得单独说，因为它们决定了「出事时能收得住」。理解这些，你在写信任策略时才知道哪些条件必须加。",
        "items": [
          "<strong>两个独立的 issuer</strong>：一个给 federated_credentials，一个给 oidc_tokens。分开的意义是下游可以要求「只接受来自 federated 绑定的令牌」，从而排除自行取令牌再转手的路径",
          "<strong>五分钟有效期</strong>：短到不足以做持久化利用，也短到必须每次现取——这正是它安全的原因，别为了性能把它缓存成小时级",
          "<strong>永久且稳定的 Worker 标识</strong>：每个 Worker 部署后获得一个固定 ID，改名不影响，删除重建才变。云侧的信任策略可以绑定到这个 ID，避免「同名不同人」的冒用",
          "<strong>绑定层的目标校验</strong>：拒绝非 HTTPS、拒绝自定义端口、拒绝 URL 里带用户信息、拒绝不在允许列表里的主机。这四条堵的是「把凭据发到攻击者服务器」这类低级但常见的错误",
          "<strong>与调用方内存隔离</strong>：换取凭据的组件不与业务代码共享内存空间，日志打印、恶意依赖、提示注入都拿不到令牌本体",
          "还有一个能力容易被忽略：oidc_tokens 可以被指向另一个绑定里的自定义网关 Worker。这样业务代码只看到一个 fetch，真正持凭据的环节被隔离在单独的 Worker 里，权限边界更清楚"
        ]
      },
      {
        "title": "四、什么时候值得用、什么时候别用",
        "text": "这套东西不是所有 Worker 都需要。判断标准很简单：是否有长期密钥、密钥的权限是否足够大、泄漏后能不能快速止损。三条里占两条，就值得迁移。",
        "items": [
          "<strong>值得用</strong>：Worker 里存着 AWS 访问密钥、Google Cloud 服务账号、或模型服务的 API key，且这些密钥有写权限",
          "<strong>值得用</strong>：多个团队共用一个 Worker 代码库，但需要按环境区分下游权限——OIDC 可以让每个环境的 Worker 拿到不同范围的凭据",
          "<strong>值得用</strong>：Agent 会调用模型与工具，提示注入与依赖投毒是现实威胁",
          "<strong>可以不用</strong>：只读访问公开数据、下游根本不支持 OIDC、或者下游是自建服务且已有成熟的 mTLS",
          "<strong>暂时别用在关键路径</strong>：公测期，可用性与配额没有 SLA 承诺；先用旁路业务验证",
          "<strong>别指望它解决权限设计</strong>：短期令牌照样可以被滥用五分钟，最小权限与审计仍然要做"
        ]
      },
      {
        "title": "五、一个最小示例与迁移步骤",
        "text": "下面只保留调用结构，不写具体配置字段——公测期字段名可能调整，照抄容易踩空。思路是：绑定在环境里，代码从环境里取绑定，调用方式与普通 fetch 一致。",
        "items": [
          "第一步，在 Worker 的设置里添加绑定，选择 federated_credentials，指定目标服务与允许的主机",
          "第二步，代码里不再从环境变量读密钥，而是拿到绑定对象，用它的 fetch 发请求",
          "第三步，如果下游是 AWS，确认角色信任策略里的条件包含 issuer 与 Worker 标识两个维度，不要只写服务名",
          "第四步，如果下游不在内置列表，改用 oidc_tokens 取原始令牌，自己拼 Authorization 头",
          "第五步，在日志里打印「换取成功/失败」与耗时，但不要打印令牌本身；绑定层会隔离，自己别把口子打开",
          "第六步，切换完成后删除环境变量里的旧密钥，并在一周后复查是否还有代码在引用它"
        ],
        "code": "// 结构示意：绑定挂在 env 上，调用方式与 fetch 一致\nimport { env } from \"cloudflare:workers\";\n\nexport default {\n  async fetch(request) {\n    // 方式一：federated_credentials —— 平台负责换令牌与签名\n    const res = await env.MY_AWS_BINDING.fetch(\n      \"https://my-bucket.s3.amazonaws.com/report.json\",\n      { method: \"GET\" }\n    );\n\n    // 方式二：oidc_tokens —— 只拿原始 JWT，头部自己拼\n    const token = await env.MY_OIDC_BINDING.getToken();\n    const upstream = await fetch(\"https://internal.example.com/api\", {\n      headers: { Authorization: `Bearer ${token}` },\n    });\n\n    return new Response(JSON.stringify({ ok: res.ok, up: upstream.status }), {\n      headers: { \"content-type\": \"application/json\" },\n    });\n  },\n};",
        "language": "javascript"
      },
      {
        "title": "六、和既有做法的对比",
        "text": "把四种常见做法放在一起看，能更清楚这套机制的定位：它不是「更安全的密钥管理」，而是「不再需要管理密钥」。",
        "items": [
          "<strong>环境变量存长期密钥</strong>：最简单，泄漏即长期失守，轮换靠人；适合权限极小的只读场景",
          "<strong>Workers Secrets</strong>：比明文环境变量好，有加密与访问控制，但生命周期仍是「不换就永远有效」",
          "<strong>自建中转服务</strong>：在自己的服务器上换凭据再转发，安全但引入额外跳数与运维成本，还要保护那台中转机",
          "<strong>OIDC 绑定</strong>：把身份交给平台，凭据现取现用；代价是绑定平台的身份体系，迁移时需要重建信任",
          "选择时的实际考量：如果你的 Worker 已经在 Cloudflare 上，边际成本几乎为零；如果只是偶尔调一次模型，用网关集中持凭据更划算"
        ]
      },
      {
        "title": "七、限制与后续",
        "text": "公测期的功能边界要说清楚，避免把它当成万能方案。下面几条是目前已知的限制，以及各自对应的绕行方式。",
        "items": [
          "内置目标只有四类，其他服务要靠 oidc_tokens 自己接；这意味着签名、刷新、错误处理都要自己写",
          "五分钟有效期意味着高频调用会有额外的换取开销；实测前不要假设它能忽略不计，尤其是批量任务",
          "身份绑定在 Worker 粒度，不细分到「同一个 Worker 的不同请求」；需要更细粒度时，在令牌之外再加应用层授权",
          "删除并重建 Worker 会换新标识，云侧信任策略要同步更新——这是迁移与重建时必须检查的一项",
          "多环境（开发、预发、生产）要分别配置信任关系，别用同一个 Worker 承担所有环境的下游权限",
          "对个人项目，最实用的起步方式是：先把一个存着写权限密钥的 Worker 迁过来，跑一周看成功率，再决定要不要全面铺开"
        ]
      }
    ]
  },
  {
    "id": "vercel-december-ci-gate-flag-cleanup-2fa",
    "title": "Vercel 12 月这七条：CI 结果变成上线闸门、Agent 自动清理失效开关、以及 2027 年前的强制 2FA",
    "date": "2026-12-15",
    "category": "云端部署",
    "readTime": "12 分钟",
    "excerpt": "12 月 9 日到 15 日，Vercel 连着发了七八条更新，方向很一致：把「部署」这件事从「点一下按钮」变成「有前置条件、有事后清理、有身份约束的流程」。Vercel CI 变成了 Deployment Check，没过就不许提升到生产；Vercel Agent 会在功能开关只服务一个值三天后自动开 PR 删掉它；2027 年 1 月 20 日之前所有账号必须开双因素。这篇按「哪些改变流程、哪些只是加了个选项」分开讲。",
    "tags": [
      "Vercel",
      "Deployment Check",
      "Feature Flags",
      "双因素认证",
      "Python 3.15",
      "Terraform",
      "AI Gateway"
    ],
    "featured": false,
    "intro": [
      "这一轮更新里最重要的不是某个新功能，而是部署流程里多了一道「不通过就不许上线」的关卡。Vercel CI 从「一个可以单独跑的检查」变成了 Deployment Check 的一种：检查不通过时，部署不会被提升到生产环境。对习惯了「构建成功就上线」的团队，这是一个需要改流程的变化。",
      "第二条值得单独说：Vercel Agent 开始处理功能开关的技术债。当一个开关在生产环境只服务同一个值超过三天，Agent 会自动开 PR 把失效的分支删掉。这件事人工做起来枯燥、容易漏，但拖着不做，代码里会积一堆永远不会走到的路径——它们不报错，只是让每次改动都更危险。",
      "其余几条更偏「选项」：Python 3.15 支持、GitHub SHA-256 仓库、Terraform 的 OIDC 换取、Secure Compute 的连接测试、AI Gateway 的模型增减。本篇把它们按「改流程」「改配置」「只是多一个能力」三类分开，方便判断哪些需要动作。"
    ],
    "audience": [
      "用 Vercel 部署前端与全栈应用、负责发布流程的工程师",
      "管理团队账号安全与合规的安全负责人",
      "用 Terraform 管理平台配置、需要把凭据收口的平台工程师"
    ],
    "format": [
      "条目与日期取自 Vercel 官方 changelog（12 月 9 日至 15 日）；具体开关位置与限制以官方文档为准",
      "只讲配置与流程影响，不涉及平台内部实现"
    ],
    "roadmap": [
      "确认项目是否已经启用 Vercel CI，以及它是否被设置为阻断式检查",
      "梳理生产环境的功能开关，找出「长期只服务一个值」的条目",
      "评估是否让 Agent 自动开清理 PR：先只在一个仓库试用，观察 PR 质量",
      "检查账号是否已开双因素，并把 2027 年 1 月 20 日这个截止日记进合规日历",
      "需要 Python 3.15 的项目显式指定运行时版本，不要依赖默认值",
      "Terraform 管理的项目把长期令牌换成 OIDC 换取，减少静态凭据",
      "GitHub 仓库启用了 SHA-256 的，确认部署链路能正常读取",
      "把「部署前置检查」和「开关清理」写进发布规范，否则新能力很快会被忘掉"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog",
        "url": "https://vercel.com/changelog",
        "note": "本轮所有条目的原始出处，按日期排列"
      },
      {
        "label": "Vercel CI 文档",
        "url": "https://vercel.com/docs/vercel-cI",
        "note": "作为 Deployment Check 的配置方式与阻断行为"
      },
      {
        "label": "Vercel 双因素认证说明",
        "url": "https://vercel.com/docs/two-factor-authentication",
        "note": "强制时间点、支持的验证方式与团队成员的例外处理"
      },
      {
        "label": "Vercel Feature Flags 文档",
        "url": "https://vercel.com/docs/feature-flags",
        "note": "开关的定义方式，以及 Agent 清理 PR 的触发条件"
      },
      {
        "label": "Vercel Terraform Provider",
        "url": "https://registry.terraform.io/providers/vercel/vercel/latest/docs",
        "note": "OIDC 令牌换取相关配置，替代长期 API 令牌"
      }
    ],
    "curatedLinks": [
      "结论先行：这一轮真正需要改流程的只有两条——把 CI 设成阻断式检查、以及安排功能开关的清理机制；其余都是可选项",
      "阻断式检查的价值在于把「构建通过」和「可以上线」分开：前者只说明代码能编译，后者才说明质量门禁过了",
      "Agent 自动清理开关的触发条件是「生产环境只服务一个值超过三天」，不是「代码里没引用」——这两者的区别很重要，后者容易误删灰度中的开关",
      "2027 年 1 月 20 日是硬期限，不是建议；团队账号越多，越要提前处理，因为总会有几个长期不登录的成员卡住",
      "Python 3.15 只是「支持」，默认仍然是 3.12；不显式指定的项目不会自动升级，这一点既省事也容易误判",
      "AI Gateway 的模型列表变化很快，把模型名写死在代码里的项目每月都该对一次账"
    ],
    "extraSections": [
      {
        "title": "一、部署门禁：CI 结果变成「能不能上线」的开关",
        "text": "Vercel CI 原来的定位是「一个可以并行跑的检查」，现在它可以是 Deployment Check 的一种：检查不通过，部署就不会被提升到生产。差别在于「提示」与「阻断」。",
        "items": [
          "Deployment Check 是部署流程里的一个环节，成功才允许提升；CI 接进来之后，测试、类型检查、构建校验都能挂在这个环节上",
          "对团队的实际影响：以前「测试红了但急着发」还能手动跳过，现在需要有人去改检查配置，这个动作会留下记录",
          "配置时的取舍：把所有检查都设成阻断会让发布变慢，建议只阻断「失败即不可上线」的那几项，其余保持提示",
          "注意区分 Preview 与 Production：多数团队只在 Production 上阻断，Preview 保持宽松，避免每个 PR 都卡住",
          "这条能力与 Vercel Agent 的代码评审是互补的：评审负责发现问题，CI 负责拦住结果",
          "一个容易忽略的细节：阻断式检查会让「回滚」也走同一条路径，回滚前要确认检查本身没坏，否则紧急时刻会被自己的门禁挡住"
        ]
      },
      {
        "title": "二、Agent 开始清理失效开关",
        "text": "功能开关的问题不在「加」，在「减」。一个上线三个月的开关，如果一直只走 true 分支，那 false 分支就是死代码；它不会报错，但会让每次阅读和改动都多一层判断。",
        "items": [
          "触发条件：某个开关在生产环境连续三天只服务同一个值。这个判据比「代码里没引用」更贴近事实——它看的是运行数据，不是静态搜索",
          "动作：Agent 自动开一个 PR，删掉失效分支与相关配置，等人审。不是自动合并，这一点决定了它可以安全地开在存量仓库上",
          "第一天该做的：先在一个不关键的仓库打开，观察它开的 PR 质量，尤其是对「灰度中的开关」会不会误判",
          "需要人工把关的三类：涉及计费与权限的开关、与外部合同绑定的开关、以及「故意留着做应急回退」的开关",
          "把清理 PR 纳入常规评审节奏，避免积压——一堆没人看的自动 PR 比没有更糟，会稀释评审注意力",
          "这条能力真正的价值是把「技术债清理」从「想起来才做」变成「有数据触发的常规动作」"
        ]
      },
      {
        "title": "三、2FA 强制：2027 年 1 月 20 日",
        "text": "平台把双因素从「建议」改成「必须」，对团队的影响不在技术，在流程：总会有几个成员因为换手机、长期不登录、或用了不支持的验证方式而卡住。",
        "items": [
          "硬期限是 2027 年 1 月 20 日，所有账号都要在此之前完成设置；未完成的账号在到期后会影响登录与部署权限",
          "提前处理的三类人：长期不登录但仍在团队成员列表里的、用共享账号的、以及只在本地保存恢复码的",
          "恢复码要单独存放：2FA 一旦丢失设备，恢复码是唯一的进入方式，把它和密码放在同一个密码管理器里等于没有备份",
          "团队层面建议指定一个人负责核对成员列表，把「离任未移除」的账号清掉——这类账号既是安全风险，也是 2FA 推进的阻力",
          "对 CI 与自动化，别用个人账号的令牌绕过 2FA：应该走团队级令牌或 OIDC 换取，这也正好对应本轮 Terraform 的那条更新",
          "把截止日写进合规日历并设两个提醒点：提前 90 天与提前 30 天，后者留给「有人真的搞不定」的兜底时间"
        ]
      },
      {
        "title": "四、运行时与仓库：Python 3.15、SHA-256、Entire",
        "text": "这三条都属于「多了一个选项」，但如果你的项目正好在相关场景里，忽略它们会带来意外的行为差异。",
        "items": [
          "<strong>Python 3.15 支持</strong>：可以显式指定，默认运行时仍然是 3.12。这意味着不指定版本的项目不会自动升级——升级带来的行为差异也就不会突然出现，但同时拿不到新版本的语言特性",
          "<strong>GitHub SHA-256 仓库</strong>：GitHub 正在推进用 SHA-256 作为对象哈希，平台侧开始支持这类仓库。如果你的仓库已经切换，部署链路要验证一遍，尤其是依赖提交哈希做缓存键的环节",
          "<strong>Entire Git 仓库</strong>：支持接入完整的仓库形态，适合需要保留历史与多分支的大型项目；对小型静态站没有实际差别",
          "这三条的共同建议：在项目配置里显式声明版本与仓库类型，不要依赖平台默认值。默认值会在某一天改变，而改变不会通知到每个项目",
          "对 Python 项目，升级前先在 Preview 环境跑一遍依赖安装：3.15 上部分含 C 扩展的包可能还没有预编译轮子，构建时间会明显变长"
        ]
      },
      {
        "title": "五、AI Gateway 的模型变动",
        "text": "这一周 AI Gateway 上架了新的模型，也有短期免费的额度。对用网关统一管理模型调用的团队，这类变动的处理方式应该固定下来，而不是每次临时决定。",
        "items": [
          "新模型上架后，先在测试项目里跑一遍既有的提示词回归集，再决定是否切流量；不要因为「更新更强」就直接替换生产模型",
          "短期免费额度适合做对比测试：同一批输入分别跑旧模型与新模型，比较输出质量、延迟与 token 消耗",
          "把模型名做成配置项而不是常量：模型会下架、会改名、会改计费，写死在代码里的项目每次都要改代码发版",
          "网关侧的价值是统一计费与限流：即便模型换了，配额与告警策略不用重做",
          "对成本敏感的团队，建议给每个环境设置不同的预算上限，避免测试流量吃掉生产额度",
          "下架通知要有人负责接收：模型下线通常只发一次通知，错过之后表现为「线上突然报模型不存在」"
        ]
      },
      {
        "title": "六、Terraform 与 Secure Compute",
        "text": "这两条都在解决同一个问题：让基础设施变更走可审计的路径，而不是靠人在控制台点。",
        "items": [
          "Terraform provider 支持 OIDC 令牌换取，意味着不必再把长期 API 令牌写进 CI 的变量里；令牌现取现用，泄漏窗口大幅缩短",
          "迁移顺序：先在只读的 plan 流程里试，确认换取成功，再把 apply 流程切过去；apply 权限更大，出错代价更高",
          "Secure Compute 的连接测试可以在改动网络配置前验证连通性，避免「改完才发现不通，先回滚再说」",
          "这两条与 2FA 强制的关联：自动化不该依赖个人账号，OIDC 与团队级凭据是让「强制 2FA」与「自动部署」共存的唯一方式",
          "对只用 Hobby 计划的个人项目，这些能力多数用不上，不必为了「规范化」去搭一套 Terraform"
        ]
      },
      {
        "title": "七、这七条里现在就该动的三件",
        "text": "更新读完容易，落地难。按投入产出排，下面三件事的收益最直接，且都能在一周内完成。",
        "items": [
          "<strong>第一件，给生产环境加阻断式检查</strong>：只挂「失败即不可上线」的两三项，先跑两周看误报率，再决定是否扩大",
          "<strong>第二件，清一遍功能开关</strong>：哪怕不开 Agent 自动开 PR，也先导出「连续一周只服务一个值」的开关清单，人工评估哪些该删",
          "<strong>第三件，核对 2FA 覆盖率</strong>：把团队成员列表拉出来逐个确认，顺便清掉离任账号——这件事越晚做越麻烦",
          "其余四条按项目实际情况处理：Python 项目对一次运行时版本，用 Terraform 的团队试一次 OIDC 换取，用 AI Gateway 的团队对一次模型清单",
          "一个提醒：这些能力都在快速迭代，配置项的默认值会变。把「显式声明」当成习惯，比记住某个版本的默认行为更可靠"
        ]
      }
    ]
  },
  {
    "id": "copilot-run-program-tool-calling-astra",
    "title": "Copilot 的程序化工具调用：run_program 把一串工具调用写成一个程序，顺手省掉几十轮对话",
    "date": "2026-12-15",
    "category": "AI 编程",
    "readTime": "13 分钟",
    "excerpt": "12 月 10 日 GitHub 给 Copilot 开放了程序化工具调用的公测：模型不再一个一个调工具、每轮都把结果读回上下文，而是写一段受限的 JavaScript，在沙箱里连续调用工具、在程序里过滤和聚合，只把最终结果带回对话。12 月 11 日 GPT-6.3 Astra 正式可用，按 OpenAI 牌价计费、默认启用。这两条放在一起看，指向同一件事：把「贵的那部分」从上下文窗口里挪出去。",
    "tags": [
      "GitHub Copilot",
      "run_program",
      "工具调用",
      "GPT-6.3 Astra",
      "上下文成本",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "Copilot 里的工具调用一直是「一轮一个」：模型决定调哪个工具，运行时执行，结果整段塞回上下文，模型再决定下一步。查三个文件还好，查三十个文件就不一样了——三十次往返、三十段结果，全部压在上下文里，既慢又贵，还容易在长上下文里丢掉早期的关键信息。",
      "12 月 10 日开放公测的程序化工具调用改的就是这个结构。模型可以写一段 JavaScript，在受限的沙箱里连续调用工具，用循环、条件、数组操作把结果处理完，只把需要的那部分返回对话。GitHub 给的适用场景很具体：过滤、连接、去重、先抽取再加工——这些恰好是「用自然语言描述很啰嗦、用代码写三行」的事情。",
      "同一天到第二天，Copilot 还连着发了图片生成正式可用、GPT-6.3 Astra 上线、代码评审不再计入云代理用量。这几条的共同点是「成本结构变了」，而不是「能力变强了」。这篇按「机制、收益、开关、模型、省钱」五段讲，最后给团队三条落地规则。"
    ],
    "audience": [
      "每天用 Copilot 做批量重构、跨文件搜索与依赖分析的开发者",
      "给团队管 Copilot 预算与策略的技术负责人",
      "在 Copilot SDK 上搭内部工具的平台工程师"
    ],
    "format": [
      "功能范围、沙箱限制、版本门槛与计费口径取自 GitHub Changelog（2026-12-10 至 12-12）",
      "示例代码为结构示意，实际 API 以官方文档与 SDK 版本为准"
    ],
    "roadmap": [
      "确认团队使用的 Copilot 入口版本是否达到门槛：CLI、桌面应用、VS Code 扩展、SDK 各有自己的最低版本",
      "在个人环境里打开程序化工具调用，先用「跨十个文件找一处配置」这类任务试一次",
      "对比同一任务的两种跑法：一轮一调 vs 写程序，记录轮次、耗时与输出质量",
      "把适合的任务类型列出来：批量过滤、去重、跨文件聚合；把不适合的也列出来：需要频繁人工确认的",
      "管理员侧确认 GPT-6.3 Astra 是否默认启用，以及是否需要先审后用",
      "核对计费口径：新模型的输入输出单价、图片生成是否计入 AI credits",
      "把「模型名不写死」写进内部规范，改成首选加回退的组合",
      "一个月后回看账单与任务通过率，再决定是否扩大使用范围"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog · 程序化工具调用",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "run_program 的定位、沙箱限制、各入口的最低版本与默认关闭说明"
      },
      {
        "label": "GitHub Changelog · GPT-6.3 Astra",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "可用计划、按牌价计费的口径与管理员开关"
      },
      {
        "label": "GitHub Changelog · 图片生成正式可用",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "可用计划、AI credits 计费与「Made with AI」水印选项"
      },
      {
        "label": "GitHub Changelog · 决策模型公测",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "单请求最多 32 个问题的限制与 CLI 的 JSONL 输出"
      },
      {
        "label": "Copilot 文档",
        "url": "https://docs.github.com/en/copilot",
        "note": "各入口的功能对照与版本要求，公测期以这里为准"
      }
    ],
    "curatedLinks": [
      "结论先行：run_program 省的不是「模型思考」的钱，是「把工具结果反复读进上下文」的钱；任务涉及的文件越多，收益越明显",
      "默认关闭是刻意的：它让模型执行自己写的代码，虽然沙箱受限，但对「不可信输入」敏感的项目应该先评估再开",
      "GPT-6.3 Astra 默认启用，管理员没关就会用上；计费按 OpenAI 牌价，输入 8 美元、输出 40 美元每百万 token",
      "代码评审不再计入云代理用量，这条对重度使用评审的团队影响最大，等于同一份预算能多跑很多次",
      "决策模型单请求最多 32 个问题，适合「一次性把方案选项问清」，不适合需要来回追问的探索",
      "12 月 14 日那批模型退役已经落地，Kimi K3 顺延到 12 月 18 日；把模型名写死在 CI 参数里的项目要在这几天改完"
    ],
    "extraSections": [
      {
        "title": "一、run_program：把一串工具调用收敛成一段程序",
        "text": "机制本身不复杂：给模型一个新工具，这个工具的执行体是一段 JavaScript，在受限环境里跑，能调用其他工具。区别在于「谁来做循环」——以前是模型在对话里一轮一轮地做，现在是程序在沙箱里做。",
        "items": [
          "以前的形态：模型输出「调用工具 A」，运行时执行，结果全文回到上下文，模型看到结果再输出「调用工具 B」。每一步都要一次模型推理",
          "现在的形态：模型输出一段程序，程序里连续调用 A、B、C，中间用数组方法过滤去重，最后只返回汇总结果。整个过程只有一次模型推理",
          "沙箱边界很明确：没有文件系统、没有网络、没有 shell，除非这些能力已经作为工具提供给它；程序只能通过工具接口与外界交互",
          "适用场景由 GitHub 明确列出：过滤、连接、去重、先抽取再加工。这类任务的共性是「数据量大但逻辑简单」",
          "不适用：需要人逐步确认的操作、依赖中间结果做判断且判断本身需要理解语义的任务、以及错误处理复杂的流程",
          "一个直觉判断：如果你发现自己在对话里反复说「把刚才那些结果里符合条件的挑出来」，这个功能就是为它准备的"
        ]
      },
      {
        "title": "二、省的是轮次，不只是 token",
        "text": "直觉上会把它理解成「省 token」，但更准确的说法是「省往返」。往返的代价不只是钱：每一次往返都有延迟，而且每段工具结果都会永久占据上下文的一部分，越往后越挤。",
        "items": [
          "延迟：三十次往返，每次几百毫秒到几秒，累积起来是几分钟；写成程序之后是「一次推理 + 三十次工具执行」，工具执行可以并行",
          "上下文污染：中间结果留在上下文里，会挤掉真正重要的信息，模型在长上下文里对早期内容的注意力会下降",
          "稳定性：程序里的循环是确定的，不会因为「模型忘了刚才做过什么」而重复调用同一个工具",
          "可复用：写好的程序可以在相似任务上直接改参数复用，而对话式的调用每次都要重新描述一遍",
          "仍然存在的成本：工具本身的执行开销没有减少，如果被调用的是收费接口，钱还是照花",
          "所以收益的排序是：任务涉及的工具调用越多、单次结果越大、逻辑越机械，收益越高"
        ]
      },
      {
        "title": "三、打开方式与四条边界",
        "text": "这个功能默认关闭，需要显式打开，而且四个入口各有自己的版本门槛。门槛没到的时候，表现为「这个能力好像不存在」，而不是报错，所以先对版本。",
        "items": [
          "CLI 需要 1.0.123 及以上，桌面应用需要 1.7.0 及以上，VS Code 的 Copilot Chat 扩展需要 1.150.0 及以上，SDK 需要 2.0.11 及以上",
          "所有计划都能用，包括免费计划；限制在功能层面，不在订阅层面",
          "边界一：沙箱不能访问文件系统、网络与 shell，除非这些能力以工具形式提供——这意味着它能做的事严格受限于你给了哪些工具",
          "边界二：程序由模型生成，逻辑可能出错；跑之前最好让它先输出计划，人看一眼再执行",
          "边界三：涉及写操作时，先在小范围试；程序里的循环会把一个错误的写操作放大成几十次",
          "边界四：日志与可观测性。程序内部的中间结果不一定出现在对话里，排查失败时要能看到程序的执行记录，否则只能猜"
        ],
        "code": "// 结构示意：模型写出的程序长什么样\n// 目标：在多个文件里找出所有引用旧配置名的位置，只返回汇总\nconst files = await tools.search_files({ pattern: \"**/*.{ts,js,json}\" });\n\nconst hits = [];\nfor (const f of files.slice(0, 200)) {\n  const text = await tools.read_file({ path: f.path });\n  const lines = text.split(\"\\n\");\n  lines.forEach((line, i) => {\n    if (line.includes(\"OLD_CONFIG_KEY\")) {\n      hits.push({ file: f.path, line: i + 1, text: line.trim() });\n    }\n  });\n}\n\n// 只把去重后的汇总带回对话，而不是几百个文件的全文\nreturn { total: hits.length, files: [...new Set(hits.map(h => h.file))] };",
        "language": "javascript"
      },
      {
        "title": "四、GPT-6.3 Astra：默认启用，按牌价计费",
        "text": "12 月 11 日上线的 GPT-6.3 Astra 面向 Pro+、Max、Business 与 Enterprise 四类计划。它的特殊之处在于计费方式：不走「按请求数折算」的老口径，而是按 OpenAI 的牌价直接算 token。",
        "items": [
          "单价是输入 8 美元、输出 40 美元每百万 token，与 OpenAI 侧一致；这意味着成本会随上下文长度线性变化，长对话更贵",
          "默认启用：管理员没有主动关闭的话，成员就能选到它。想要「先审后用」的组织必须去后台改默认策略",
          "对成本敏感的场景，优先用它做「短输入、短输出、高难度」的任务：复杂重构、疑难报错分析；不适合拿它做大批量的机械改写",
          "与 run_program 的组合最划算：一次推理、多次工具执行，等于把昂贵的推理次数压到最低",
          "模型选择器的选项会随着上架下架变化，把「首选 + 回退」写进团队约定，比记住当前有哪些模型更实用",
          "12 月 14 日六个模型退役已生效，Kimi K3 顺延到 12 月 18 日；这两个日期之后，写死模型名的自动化脚本会直接失败"
        ]
      },
      {
        "title": "五、省额度的两个开关",
        "text": "这一轮还有两条不起眼但很实用的变化，都直接影响额度消耗。对每天都用 Copilot 做评审的团队，价值比新模型更大。",
        "items": [
          "<strong>代码评审不再计入云代理用量</strong>：付费计划下，让 Copilot 评审 PR 不消耗云代理的额度，等于同一份预算能多跑很多评审",
          "<strong>仓库级严重度过滤</strong>：12 月 9 日起可以按仓库设置只让高严重度的问题出现在评审里，减少噪音，也减少无关的上下文消耗",
          "两条的组合用法：在活跃仓库上开严重度过滤，把评审频率提上去；噪音降下来之后，人才会真的看评审意见",
          "注意「不计入」与「无限」的区别：额度口径调整了，但平台仍有速率限制，批量触发仍可能被限流",
          "对个人用户，最直接的动作是把评审从「发 PR 后手动点一次」改成「默认开启」，反正不额外计费",
          "把这两条写进团队规范：评审默认开、只报高危；否则新能力上线两周后就会回到原来的用法"
        ]
      },
      {
        "title": "六、决策模型：一次问 32 个问题",
        "text": "12 月 12 日公测的决策模型换了另一个方向：不是让模型多做事，而是让它在一次请求里回答一批结构化问题。适合把「方案对比」这类反复讨论压缩成一次调用。",
        "items": [
          "单次请求最多 32 个问题，每个问题独立作答，输出是结构化的结果而不是一段散文",
          "典型用法：让它在同一份代码或文档上，同时回答「有哪些风险」「哪些地方缺测试」「哪些命名不一致」——一次拿全，不用来回追问",
          "CLI 侧支持把决策结果以 JSONL 输出，便于接进脚本做后续处理",
          "适合：评审前的自查清单、迁移前的风险评估、把模糊需求拆成可执行项",
          "不适合：需要根据上一问的答案决定下一问的探索性分析；那种场景仍要对话式推进",
          "一个实践技巧：把 32 个问题写成固定清单存进仓库，每次评审复用，结论才可比较"
        ]
      },
      {
        "title": "七、团队落地的三条规则",
        "text": "这些能力单独看都很小，合起来会改变团队的使用习惯。与其逐条推广，不如定三条规则，让新能力自然被用起来。",
        "items": [
          "<strong>规则一：模型名不写死</strong>。CI 参数、自定义 agent 配置、共享的 IDE 设置里出现具体模型名的地方，一律改成「首选 + 回退」，并记录当前首选是哪个",
          "<strong>规则二：批量任务先想「能不能写成程序」</strong>。凡是涉及十个以上文件的检索、过滤、聚合，先试 run_program，再退回对话式",
          "<strong>规则三：每月的第一天对一次账</strong>。看三件事：账单结构有没有变、模型清单有没有变、有没有开关被悄悄默认启用",
          "给个人的最小版本：这周把程序化工具调用打开，用它做一次「跨目录找配置」的任务，感受一下轮次差异，再决定要不要改工作习惯",
          "给管理员的提醒：默认启用意味着「不做决定」也是一种决定。新模型上线时，至少在后台看一眼默认策略是否与组织的采购口径一致"
        ]
      }
    ]
  },
  {
    "id": "copilot-desktop-4-office-canvas-artifacts",
    "title": "GitHub Desktop 4.0 与 Copilot 的文档化转向：提交身份按账号、改动按逻辑拆成多个提交",
    "date": "2026-12-12",
    "category": "AI 工具",
    "readTime": "12 分钟",
    "excerpt": "12 月上中旬，GitHub 连着发了三件看起来不相关、实际上指向同一件事的更新：Desktop 4.0 让同一个仓库可以按账号提交、并让 Copilot 把一堆混在一起的改动拆成若干逻辑提交；Copilot 的画布开始能直接创建和编辑 Word、Excel、PowerPoint 并生成 OneDrive 链接；issue artifacts 正式可用，把 AI 生成的计划、调研与可视化挂到 issue 上长期保存。它们合起来说明：AI 正在从「写代码」走进「写文档、提交改动、留证据」这些周边环节。",
    "tags": [
      "GitHub Desktop",
      "Copilot",
      "提交拆分",
      "Office 文档",
      "issue artifacts",
      "协作流程"
    ],
    "featured": false,
    "intro": [
      "GitHub Desktop 4.0 的核心改动只有一句话：提交身份从「按机器」变成了「按账号」。以前一台电脑配一个 git 用户名和邮箱，同时处理公司与个人仓库的人，会看到提交记录里出现错误的作者；现在可以为每个仓库指定提交时使用的账号，Desktop 会在这些身份之间切换。",
      "配套的能力是「把改动拆成多个提交」。这件事在真实项目里很常见：修一个 bug 的途中顺手改了三处格式、补了一段注释，最后变成一个巨大的提交，评审的人只能整段看。Copilot 在 Desktop 里可以对选中的改动分组，自动生成若干条提交与提交信息——它做的是机械劳动，判断仍然在人这边。",
      "另外两条分别指向文档与证据：Copilot 的画布能直接编辑 Office 文件，issue artifacts 让 AI 的产出有了固定的落点。这篇把三件事分开讲清楚，再谈它们对团队工作流的实际影响。"
    ],
    "audience": [
      "同一台电脑上处理多个 GitHub 身份（公司、开源、个人）的开发者",
      "希望提交历史更可读、评审更轻松的技术负责人",
      "用 Copilot 做调研与方案输出、需要把产出沉淀下来的产品与项目经理"
    ],
    "format": [
      "功能范围与默认开关状态取自 GitHub Changelog（2026-12-10 至 12-11）；Desktop 版本号为 4.0",
      "涉及企业管理员的策略项以 GitHub 文档为准，公测功能可能调整"
    ],
    "roadmap": [
      "升级到 GitHub Desktop 4.0，检查是否有仓库的提交作者显示为错误身份",
      "按仓库配置提交身份，把公司仓库与个人仓库分开，避免再出现混用",
      "在账号设置里指定「哪些仓库归哪个账号」，减少每次手动切换",
      "找一次改动较杂的分支，试用 Copilot 的提交拆分，对比人工拆分的质量",
      "评估是否在团队内推荐这个流程，重点是提交信息的可读性而非数量",
      "需要编辑 Office 文件的场景，先确认 Copilot 画布在所在计划里是否可用",
      "在 issue 里试一次 artifacts，把方案或调研结果挂上去，替代聊天记录",
      "为企业成员确认默认开关状态，决定是开放还是限制"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog · Desktop 4.0",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "按账号提交身份、Copilot 提交拆分、账号级设置的原始说明"
      },
      {
        "label": "GitHub Changelog · Office 文件与画布",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "支持的格式、协作方式与不同计划的默认开关"
      },
      {
        "label": "GitHub Changelog · issue artifacts 正式可用",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "artifacts 的类型、查看方式与在 Copilot 应用中编辑 HTML 的能力"
      },
      {
        "label": "GitHub Desktop 下载与发行说明",
        "url": "https://desktop.github.com/release-notes/",
        "note": "4.0 的完整变更清单，含更新检查与最近仓库重复项的修复"
      },
      {
        "label": "GitHub 文档 · 提交邮箱与身份",
        "url": "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-user-account/managing-email-preferences",
        "note": "多身份场景下邮箱与提交归属的正确配置方式"
      }
    ],
    "curatedLinks": [
      "结论先行：Desktop 4.0 真正解决问题的是「多身份混用」——同一个仓库的提交作者不再取决于这台机器配了谁",
      "Copilot 的提交拆分是「按逻辑分组并生成信息」，最终分组仍需人确认；把它当加速器，不要当自动挡",
      "Office 文件在画布里可以创建和编辑，并生成 OneDrive 或 SharePoint 链接，这意味着产出可以直接进团队文档流，而不是停在聊天窗口",
      "issue artifacts 的价值是「有固定落点」：AI 生成的计划、调研、可视化挂在 issue 上，过两周还能找到，不依赖谁记得当时的对话",
      "对 Business 与 Enterprise，Office 编辑默认关闭，需要管理员主动开启；Individuals 则是默认开启",
      "这一轮三件事的共同取向：让 AI 的产出进入既有的协作流程，而不是创造一个新的流程"
    ],
    "extraSections": [
      {
        "title": "一、Desktop 4.0：提交身份从「按机器」变成「按账号」",
        "text": "git 的作者信息本质上是两条配置：user.name 与 user.email。它们默认按仓库或全局设置，而 Desktop 以前只能读全局那一份。多身份的人要么改全局配置，要么在命令行里临时覆盖，都容易出错。",
        "items": [
          "4.0 的做法是允许为每个仓库指定提交时使用的账号，Desktop 在这个仓库里提交时会使用对应身份",
          "实际收益：公司仓库与个人开源仓库混用一台电脑时，提交记录不再出现错误的作者与头像",
          "配套的账号级设置可以指定「哪些仓库归哪个账号」，减少每次打开项目都要手动确认",
          "对团队的意义：提交归属正确之后，代码归属统计、合规审计与贡献度报表才有意义",
          "仍需注意：命令行提交不受 Desktop 的设置影响，如果两种方式混用，要在仓库级 git config 里也写一份",
          "4.0 还修了两个长期存在的小问题：更新检查偶尔返回错误的版本状态、外部编辑器与最近仓库列表里出现重复项"
        ]
      },
      {
        "title": "二、让 Copilot 把改动拆成多个提交",
        "text": "把一堆改动拆成若干提交，是评审体验里性价比最高的一件事。它不需要额外的时间投入，却直接决定了评审者能不能「一段一段看」。问题是拆分本身很枯燥，于是很少有人做。",
        "items": [
          "用法：在 Desktop 里选中一部分改动，交给 Copilot 分组，它会给出若干条提交与对应的提交信息",
          "它擅长的是机械部分：把「格式调整」「重命名」「逻辑修改」分开，为每组写一句符合规范的说明",
          "它不擅长的是判断：哪些改动必须放在同一个提交里才能编译通过、哪些拆分会让 bisect 失效",
          "实践的折中：让它先给一版分组方案，人在列表上调整，再执行提交；不要一次性接受全部分组",
          "对单人项目同样有用：半年后回看历史时，「一个提交只做一件事」比「一次提交改三十个文件」有价值得多",
          "一个反例提醒：紧急修复时不要为了拆分而拆分，一个清晰的「修复 X」提交比五个半成品提交更好"
        ]
      },
      {
        "title": "三、Office 文件进了 Copilot 的画布",
        "text": "Copilot 应用里的画布原本主要承载代码与网页产物，现在可以创建和编辑 Word、Excel、PowerPoint。这个变化看起来是「多支持了几种格式」，实际影响在于产出物的落点。",
        "items": [
          "编辑发生在画布里，支持实时协作，多人可以同时改同一份文件",
          "保存后生成 OneDrive 或 SharePoint 链接，可以直接发给同事，进入既有的文档协作流程",
          "对计划的影响：Individuals 默认可用；Business 与 Enterprise 默认关闭，需要管理员开启",
          "典型场景：把一次技术调研的结论直接写成文档、把数据整理成表格、把方案做成几页幻灯片，全程不需要离开对话",
          "边界要清楚：它是「轻量编辑」，复杂排版、宏、数据透视的深度功能仍要回到桌面版 Office",
          "对合规敏感的组织，开启前要确认文件存放位置与保留策略，因为产出直接落在 OneDrive 或 SharePoint 上"
        ]
      },
      {
        "title": "四、issue artifacts 正式可用",
        "text": "在此之前，AI 生成的计划、调研、图表多半停留在对话里，关掉窗口就散了。artifacts 给了它们一个固定落点：挂在具体的 issue 上，跟着 issue 一起被检索、被引用、被关闭。",
        "items": [
          "可以挂的内容包括计划、摘要、调研结果、外部链接与可视化；在 issue 里有独立的查看入口，支持全屏",
          "在 Copilot 应用里可以直接编辑 artifacts 里的 HTML，这意味着可视化不是死图，可以改",
          "对团队的实际价值：需求讨论的中间产物有了归属，新人接手时能顺着 issue 看到「当时为什么这么定」",
          "使用建议：一个 issue 对应一组 artifacts，不要把多个需求的产出混在一个 issue 里，否则检索会失效",
          "与评论的区别：评论是线性的讨论，artifacts 是结构化的产物；把长文档塞进评论会让 issue 变得不可读",
          "对个人项目，最小用法是：每次做技术选型时，把对比结论做成一个 artifact 挂在对应 issue 上，半年后省下重新调研的时间"
        ]
      },
      {
        "title": "五、CLI 的三项变化",
        "text": "同一周 Copilot CLI 也更新了，三项变化分别对应平台、输入方式与安全边界。第三条对在企业环境里用 CLI 的人最重要。",
        "items": [
          "<strong>Linux 上的 Computer Use</strong>：可以在 Linux 环境里操作图形界面，适合需要在无头服务器上跑带界面的工具的场景",
          "<strong>语音听写</strong>：终端里可以直接说话输入，对长提示词与不方便打字的场合有用",
          "<strong>按平台区分的沙箱规则</strong>：不同操作系统的文件系统访问边界分别配置，而不是一套规则套所有平台",
          "第三条的意义：沙箱规则决定「AI 能碰哪些目录」，按平台区分之后，可以给 Linux 服务器更严的限制，给本地开发机更宽的范围",
          "升级后建议先看一遍当前的沙箱配置，确认没有被新默认值放宽；这类默认值变化通常不会主动提示",
          "对团队，把沙箱规则写进内部文档，比每个人自己摸索更可靠——它直接决定了误删与误改的风险边界"
        ]
      },
      {
        "title": "六、对团队工作流的影响",
        "text": "把这四件事放在一起，会发现它们补的是同一段流程：从「改动发生」到「被评审」到「被记录」。这段流程过去靠人的自觉，现在有了工具支撑。",
        "items": [
          "提交侧：身份正确、提交粒度合理，评审者才能按逻辑阅读，而不是对着一坨 diff 猜意图",
          "文档侧：结论可以直接变成文档并共享，不必在对话、笔记、文档三处来回搬",
          "记录侧：AI 的产出挂在 issue 上，与需求同生命周期，不会因为对话结束而丢失",
          "三者叠加的效果是「可追溯」：半年后回看一个功能，能看到当时的提交、当时的调研、当时的选择",
          "对个人开发者，这些能力的边际价值同样成立：一个人也需要在三个月后看懂自己当时改了什么、为什么改",
          "需要警惕的是「工具先行」：流程没定就先上工具，最后只会多出一堆没人看的 artifacts 与拆得莫名其妙的提交"
        ]
      },
      {
        "title": "七、建议的落地顺序",
        "text": "如果只挑一件事先做，选「提交身份」——它成本最低、收益最直接、且不需要改变任何人的习惯。其余三项按团队实际情况排。",
        "items": [
          "第一步，升级 Desktop 并按仓库配好提交身份，顺手检查最近三个月有没有作者错误的提交",
          "第二步，在一个改动较杂的分支上试提交拆分，把结果给评审者看，问一句「这样是不是好读一些」",
          "第三步，需要在 issue 里做方案对比的团队，试一次 artifacts，替代把长文贴进评论的做法",
          "第四步，Office 编辑按合规要求决定开关；Business 与 Enterprise 默认关闭，别假设成员已经能用",
          "第五步，CLI 用户更新后核对沙箱规则，尤其是文件系统访问范围",
          "一个原则：这些能力都应该服务于「让人更快看懂」，而不是「让工具做更多事」。判断标准很简单——评审时间有没有变短"
        ]
      }
    ]
  },
  {
    "id": "7zip-p7zip-six-cve-response",
    "title": "7-Zip 与 p7zip 六个内存安全漏洞：影响范围、发行版对照与一周处置顺序",
    "date": "2026-12-08",
    "category": "安全",
    "readTime": "13 分钟",
    "excerpt": "12 月 7 日，一份 oss-security 报告把 7-Zip 多年「静默修复」的六处内存安全问题公开出来，VulnCheck 为每处分了 CVE。官方 7-Zip 当前版本不受影响，风险集中在 p7zip 16.02 与 p7zip-project 17.x 这两条早已没人跟进的支线上，而 Ubuntu 18.04 到 22.04 的 p7zip-full 正好就是 16.02。这篇按「这批是什么、我在不在里面、一周内怎么处置、长期怎么防」四段讲清，不涉及利用细节。",
    "tags": [
      "7-Zip",
      "p7zip",
      "CVE",
      "漏洞修复",
      "Linux 运维",
      "不可信输入"
    ],
    "featured": true,
    "intro": [
      "7-Zip 这些年修过一批内存安全问题，绝大多数没有安全公告、也没有 CVE 编号。上游改了代码、发了新版本，Unix 侧的 p7zip 16.02 以及后来接手的 p7zip-project 17.x 却一直没拿到这些修复。12 月 7 日，研究者 Sujit Jaunjal 把这些年逐版本对比的结果公开，VulnCheck 为其中六处分配了 CVE，编号从 CVE-2026-138296 到 CVE-2026-139951。",
      "这批漏洞的特殊之处在于「不是新坑」：最早的一处 2016 年 9 月就修完了，最晚的一处是 2024 年 5 月。真正的风险来自版本停留在下游没人维护的支线上，而压缩包恰恰是典型的不可信输入——别人发来的固件镜像、下载的磁盘映像、CI 里解压的第三方产物，都会进到这些解析路径里。",
      "本文按「这批是什么、我怎么确认自己在不在里面、一周内怎么处置、长期怎么防」四段来讲。所有判断以 oss-security 原始报告和 NVD 记录为准，作者实测过的发行版与「按 repology 推断」的清单会分开标注，不混着说。"
    ],
    "audience": [
      "维护 Linux 服务器、镜像与构建机的运维和 SRE",
      "后端要解压用户上传压缩包的开发者",
      "做软件成分盘点与合规清单的安全工程师"
    ],
    "format": [
      "版本、时间线与受影响范围取自 oss-security 原始报告（2026-12-07）与 NVD 记录，作者实测结果与推断结果分档列出",
      "只讲识别、处置与加固，不提供构造样本与利用步骤"
    ],
    "roadmap": [
      "确认机器上装的是 p7zip 16.02、p7zip-project 17.x 还是官方 7-Zip",
      "按发行版对照表判断落在「实测受影响」还是「推断受影响」",
      "能换官方 7zip 的直接换，换不了的打 DEP-3 补丁",
      "把业务侧调用压缩工具的位置改成强制指定格式",
      "给解压任务加资源上限、超时与独立用户",
      "在镜像构建与 CI 里加一条版本断言，防止回退",
      "记录处置范围与残留风险，纳入下一轮盘点的基线",
      "对不可信来源的压缩包改用一次性隔离环境处理"
    ],
    "officialLinks": [
      {
        "label": "oss-security 原始报告（2026-12-07）",
        "url": "https://seclists.org/oss-sec/2026/q4/1022",
        "note": "六条 CVE 的成因、逐发行版实测清单、补丁附件与完整时间线"
      },
      {
        "label": "NVD CVE-2026-139947",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-139947",
        "note": "Qcow 堆溢出，CVSS 4.0 8.5 / 3.1 7.8"
      },
      {
        "label": "NVD CVE-2026-138296",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-138296",
        "note": "SquashFS 堆溢出，影响 7-Zip 21.02 之前的版本"
      },
      {
        "label": "7-Zip 官方下载页",
        "url": "https://www.7-zip.org/download.html",
        "note": "官方版本不受这批漏洞影响，替换时的首选来源"
      },
      {
        "label": "p7zip-project issue #266",
        "url": "https://github.com/p7zip-project/p7zip/issues/266",
        "note": "维护者沟通记录，master 已含 SquashFS 与 Qcow 修复"
      }
    ],
    "curatedLinks": [
      "结论先行：当前官方 7-Zip 不受这六条影响，风险集中在 p7zip 16.02 与 p7zip-project ≤ 17.06 这两条支线上",
      "「Fixed in」指第一个有公开源码且已修复的官方版本，不代表修复当刻就发了公告；19.02 到 21.01 的 alpha、23.00、24.01、24.03 没有公开源码，实际修复时间可能更早",
      "六种格式都按文件签名识别，所以任何交给 7z l（列目录）、7z t（测试）、7z x（解压）的文件都能进到出问题的代码",
      "作者实测最重的一条：Ubuntu 18.04、20.04、22.04 的 p7zip-full 16.02 在 arm64 与 amd64 上六条全中；Ubuntu 24.04 的 p7zip 只是指向 7zip 的过渡包",
      "缓解口径很明确：不要在不可信文件上跑 p7zip 16.02 或 17.x，改用当前 7zip 包，或用 -t<类型> 强制指定格式",
      "补丁是现成的：16.02 给了 DEP-3 格式的补丁集与 series 文件，17.x 给了 git format-patch；打完后作者用 Valgrind 复核过无报错"
    ],
    "extraSections": [
      {
        "title": "一、事情本身：六年静默修复，下游没跟上",
        "text": "把这件事说清楚只需要一句：安全修复一直在做，但修复只进了官方 7-Zip 的源码树，而不少 Linux 发行版打包的并不是官方 7-Zip，而是 2016 年之后就没再更新过的 p7zip 16.02，或者社区接手的 p7zip-project 17.x。上游改了，下游的代码没跟着改，漏洞就留在发行版的二进制包里。",
        "items": [
          "触发点：研究者把 16.03 到 26.06 每一版有公开源码的 7-Zip 与 p7zip 16.02 逐段对比，找出六处只在官方版本里修过的内存安全问题",
          "定性：六条都是内存安全问题，涉及 SquashFS、Qcow、DMG、VHD、HFS+、PE 六种格式的解析器；其中两条是写溢出，性质最重",
          "编号：VulnCheck 逐条分配 CVE，11 月 28 日预留第一条，11 月 30 日预留其余五条，12 月 7 日公开",
          "一个容易被忽略的细节：这些格式的识别靠文件签名，不需要用户选对格式，随手 7z l 一个陌生文件就可能踩中"
        ]
      },
      {
        "title": "二、六条 CVE 逐条对照",
        "text": "下表按「修复版本越晚、影响面越大」的顺序排列。看的时候重点抓两列：修在哪个版本、影响哪些版本，前者决定升级目标，后者决定你在不在里面。",
        "items": [
          "<strong>CVE-2026-138296（SquashFS，堆溢出写）</strong>：ReadBlock() 把未压缩片段读进只有一块大小的堆缓冲，长度取自压缩包且没有上界；当文件数据在片段内从非零偏移开始时，唯一的长度检查会被跳过。修复版本 21.02，影响 7-Zip 21.02 之前、p7zip 16.02、p7zip-project ≤ 17.06",
          "<strong>CVE-2026-139947（Qcow，堆溢出写）</strong>：下一个压缩簇落进上一簇的缓存且更短时，dataSize - _comprSize 发生整数下溢并回绕，文件剩余部分被读进缓存之外。修复版本 21.02，影响范围同上；作者实测 Ubuntu 22.04 的 p7zip-full 在 arm64 上 10 KB 的样本就段错误，amd64 上是堆破坏",
          "<strong>CVE-2026-139948（DMG，堆缓冲之前的越界读）</strong>：解析时没有要求块表从偏移 0 开始，读取时从堆缓冲起点之前的位置取数据，距离由文件控制；列目录就足以触发，距离大时直接崩溃。修复版本 24.05，影响 7-Zip 24.05 之前与两条 p7zip 支线",
          "<strong>CVE-2026-139949（VHD，空指针解引用）</strong>：差异盘引用一个「父盘是固定 VHD」的组合时，索引到不存在的块分配表，直接空指针崩溃。修复版本 23.01，影响 7-Zip 23.01 之前；需要两个文件放在同一目录，属拒绝服务",
          "<strong>CVE-2026-139950（HFS+，堆越界读）</strong>：加载 catalog 时只校验记录起始偏移、不校验结束偏移，最后一个 catalog 节点里的记录会从堆缓冲之外开始解析，读到的字节进入文件元数据。修复版本 16.03，影响 7-Zip 16.03 之前、p7zip 16.02、p7zip-project 17.01",
          "<strong>CVE-2026-139951（PE，小范围堆越界读）</strong>：版本资源块短于 6 字节头也被接受，键名长度算错后越过 .rsrc 缓冲读取，读到的字节被复制进 version.txt。修复版本 17.00，影响 7-Zip 17.00 之前、p7zip-project 17.01；在 glibc 上只泄漏几个字节，定级为低危"
        ]
      },
      {
        "title": "三、先确认自己在不在影响范围",
        "text": "不要凭印象回答「我们用的是 7z 命令所以没事」——Debian 与 Ubuntu 上的 7z 命令可能来自 p7zip，也可能来自官方 7zip 包，要看包名而不是命令名。三条命令足够定位。",
        "code": "# Debian / Ubuntu：看包名与版本，注意 p7zip-full 是 16.02 就是目标\ndpkg-query -W -f='${Package}\\t${Version}\\n' p7zip p7zip-full 7zip 2>/dev/null\n\n# RHEL / Fedora / openSUSE 系\nrpm -qa | grep -Ei '^(p7zip|7zip)'\n\n# 不管哪个发行版，看二进制自报的版本与格式支持\n7z i | sed -n '1,6p'",
        "language": "bash",
        "items": [
          "包名是 p7zip 或 p7zip-full、版本以 16.02 开头：落在作者实测确认的范围里，六条全中",
          "包名是 7zip、版本是 21.07 或 23.01：只中一部分（21.07 中 DMG 与 VHD，23.01 中 DMG）",
          "包名是 7zip、版本 24.05 及以上：不受影响",
          "Debian 11、12 打了当前安全更新的：不受影响，那里的 p7zip 已经用 7-Zip 25/26 的源码重建",
          "macOS 上 brew 装的 p7zip 是 p7zip-project 17.x；Windows 上用官方安装包且是新版的，不在范围内"
        ]
      },
      {
        "title": "四、发行版实测清单与推断清单",
        "text": "作者把「亲手验过的」和「按 repology 版本号推断的」分得很清楚，这个区分很有用：前者可以当结论用，后者只值得当作排查线索。",
        "items": [
          "<strong>实测受影响</strong>：Ubuntu 22.04 的 p7zip-full 16.02（arm64 与 amd64 六条全中）、Ubuntu 20.04（16.02+dfsg-7build1）、Ubuntu 18.04（16.02+dfsg-6）、Ubuntu 22.04 的 7zip 21.07（DMG、VHD）、Ubuntu 24.04 的 7zip 23.01（DMG）、从源码编译的 p7zip-project 17.06（SquashFS、Qcow、DMG、VHD）、未打安全更新的 Debian 11 p7zip 16.02（核对了 SquashFS 与 HFS+ 两条）",
          "<strong>按版本推断受影响</strong>：Fedora 39 到 43、EPEL 7/8/9、openSUSE Leap 15.5/15.6、openEuler 20.03 到 25.03、MacPorts、pkgsrc 上的 p7zip 16.02；Homebrew、Nix、MSYS2、OpenMandriva、KaOS、openmamba、PCLinuxOS、OpenIndiana 上的 p7zip-project 17.05/17.06",
          "<strong>明确不受影响</strong>：7-Zip 24.05 及以后的所有官方版本（含 Ubuntu 25.10 起的 7zip 包）、打了当前安全更新的 Debian 11 与 12",
          "值得注意的是 Ubuntu 24.04：它的 p7zip 已经是过渡包，实际装的是 7zip 23.01，所以残留的只有 DMG 一条，但仍不算干净"
        ]
      },
      {
        "title": "五、一周内的处置顺序",
        "text": "处置的顺序应该按「影响面 × 不可信输入的量」排，而不是按 CVSS 排。跑着解压用户上传文件的服务优先，其次是构建机，最后是办公机。",
        "code": "# 1) 确认当前版本与候选升级版本\napt-cache policy p7zip-full 7zip\n\n# 2) 有官方 7zip 包就装它并卸载 p7zip（Debian/Ubuntu 24.04+ 已是过渡关系）\napt-get install -y 7zip\n\n# 3) 装完复核：命令仍叫 7z，但包名与版本要变成官方那条线\ndpkg-query -W -f='${Package}\\t${Version}\\n' 7zip p7zip-full 2>/dev/null\n7z i | sed -n '1,3p'",
        "language": "bash",
        "items": [
          "第一步：盘一遍资产。哪些机器、哪些镜像、哪些 CI runner 上有 p7zip 16.02 或 17.x，哪些服务在解压外部文件",
          "第二步：能换包的直接换。Debian/Ubuntu 上装 7zip 包替代 p7zip，Fedora 上新版本已有 7zip；换完用 7z i 确认版本落在 24.05 之后",
          "第三步：换不了的打补丁。作者给了 16.02 的 DEP-3 补丁集（每条 CVE 一个补丁加 series 文件）与 17.x 的 format-patch，先在测试机打完跑一遍自己的样本",
          "第四步：改调用方式。业务代码里凡是拼命令行的，都加上 -t 强制指定期望格式，把「按签名猜格式」这条路径收窄",
          "第五步：给解压加边界。独立低权限用户、临时目录、磁盘与文件数配额、超时、禁止解出符号链接",
          "第六步：留证据。记录处置范围、升级到的版本、仍在使用旧包的机器与原因，下一轮盘点直接复用这张表"
        ]
      },
      {
        "title": "六、如果这周升不了：三条临时缓解",
        "text": "缓解手段不能代替升级，但在变更窗口排不进这一周时可以把风险压下去。这三条都来自报告作者的说明，属于官方认可的口径。",
        "items": [
          "不要在不可信文件上跑 p7zip 16.02 或 17.x。把解压动作挪到一台装了新 7zip 的一次性机器或容器里做，处理完即销毁",
          "用 -t<类型> 强制指定期望格式，例如只收 zip 的场景就用 -tzip，让别的格式在进入解析器之前被拒掉；这一条能砍掉大部分「随手解压陌生文件」的场景",
          "对来源不可控的文件，先用 7z l 在隔离环境里列目录，确认格式与结构符合预期再解压；不要在生产机上直接 7z x",
          "报告里另附了几条没有申请 CVE 的相邻问题：HFS+ 空 catalog fork 的空指针（2019 年就公开报过，16.02 至今仍崩）、三条低危 DMG 问题，以及 p7zip 16.02 里还带着 CVE-2026-48104 与 32 位下 CVE-2026-48092 的易受影响代码——这两条的记录只写 7-Zip，发行版未必按 p7zip 跟踪，盘点时容易漏",
          "以上验证都只在自己可控的机器与自造样本上做，不要拿线上服务或他人文件试"
        ]
      },
      {
        "title": "七、时间线与这件事真正的教训",
        "text": "把时间线摊开看，会发现问题不在「7-Zip 修得慢」，而在「修复没有沿着供应链传下去」。",
        "items": [
          "2016-09-28：官方 16.03 修掉 HFS+ 那条，没有公告",
          "2017-04-29：官方 17.00 修掉 PE 那条，没有公告",
          "2021-05-06：官方 21.02 alpha 修掉 SquashFS 与 Qcow，没有公告",
          "2023-06-20：官方 23.01 修掉 VHD；2024-05-14：官方 24.05 修掉 DMG，同样没有公告",
          "2026-11-28：SquashFS 报给 Ubuntu Security 并申请 CVE；11-29 私下通知 7-Zip 作者与 p7zip-project 维护者；11-30 其余五条预留编号；12-07 公开",
          "教训一：项目不分发 CVE，不等于漏洞不存在。上游「顺手修掉」的 bug，在下游就是长期未修补的漏洞",
          "教训二：判断一个包安不安全，看的是它到底基于哪条源码支线，而不是命令叫什么名字",
          "教训三：任何解析不可信文件的组件都该有边界——独立用户、配额、超时、隔离环境，这几条的成本远低于一次应急"
        ]
      }
    ]
  },
  {
    "id": "server-unzip-untrusted-archive-boundaries",
    "title": "服务器解压用户上传的压缩包：六道边界把不可信文件关在外面",
    "date": "2026-12-08",
    "category": "建站安全",
    "readTime": "12 分钟",
    "excerpt": "上传功能里最危险的一步往往不是接收文件，而是解压：文件一解开，别人的目录结构、文件名、符号链接和体积就进入了你的文件系统。12 月 7 日公开的 7-Zip / p7zip 六个内存安全漏洞也说明，光靠把解析器升级到最新并不能兜住所有情况。这篇给一套可落地的六道边界：格式白名单、体积配额、路径约束、权限隔离、超时控制、产物处理。",
    "tags": [
      "文件上传",
      "Zip Slip",
      "解压炸弹",
      "7-Zip",
      "最小权限",
      "后端安全"
    ],
    "featured": false,
    "intro": [
      "「支持上传 zip 批量导入」是很多后台功能里最省事的设计，也是最容易被忽略的一段代码。接收文件只是把字节落到磁盘，解压才是让外部数据第一次真正参与你的文件系统操作：它会创建目录、写入文件、还原权限位、有时还会还原符号链接。",
      "常见的四类问题几乎都出在这一步：路径穿越（压缩包里带 ../ 或绝对路径）、解压炸弹（几 KB 压出几十 GB）、符号链接逃逸（解出的链接指向 /etc）、以及解析器本身的漏洞。前三个是设计问题，靠代码能彻底解决；第四个是概率问题，只能靠边界把影响面压小。",
      "12 月 7 日公开的 7-Zip / p7zip 六个内存安全问题正好是个提醒：即使你用的是最新版本，解析不可信文件这件事本身也该被当成高风险操作来隔离。下面六道边界按「先拦住、再限制、最后兜底」的顺序给，能直接照着改。"
    ],
    "audience": [
      "实现文件上传、批量导入、数据迁移功能的后端开发",
      "负责容器与 systemd 单元配置的运维",
      "评审上传相关代码的安全工程师"
    ],
    "format": [
      "按六道边界逐条给做法与代码，命令示例以 Linux 上的 7z 为主，思路对 zip、tar 同样适用",
      "只在自有环境与自造样本上验证，不含构造攻击包的步骤"
    ],
    "roadmap": [
      "列出系统里所有会解压外部文件的位置，标出是否在 Web 请求链路上",
      "给解压调用加 -t 强制格式，并在入口按扩展名与签名双校验",
      "解压前先列目录，算出条目数与解压后总大小，超过阈值直接拒绝",
      "解压后逐项校验真实路径仍在目标目录内，拒绝符号链接与硬链接",
      "用独立低权限用户或容器执行，配只读根文件系统与磁盘配额",
      "设置超时与并发上限，把解压放进队列而不是同步请求",
      "产物做类型嗅探与病毒扫描，落到不可执行的目录并设过期清理",
      "把以上检查写成上线清单，纳入代码评审的固定项"
    ],
    "officialLinks": [
      {
        "label": "7-Zip 官方站点",
        "url": "https://www.7-zip.org/",
        "note": "命令行语法、-t 格式开关与各平台版本"
      },
      {
        "label": "oss-security：p7zip 与旧版 7-Zip 六个内存安全问题",
        "url": "https://seclists.org/oss-sec/2026/q4/1022",
        "note": "2026-12-07 公开，说明解析器本身也会成为攻击面"
      },
      {
        "label": "OWASP 文件上传防护速查表",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html",
        "note": "上传链路的通用检查项，含存储位置与文件名处理"
      },
      {
        "label": "Snyk：Zip Slip 路径穿越研究",
        "url": "https://security.snyk.io/research/zip-slip-vulnerability",
        "note": "跨语言、跨库的路径穿越成因与修复方式"
      },
      {
        "label": "systemd 资源控制文档",
        "url": "https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html",
        "note": "用 MemoryMax、TasksMax 等限制解压进程的资源"
      }
    ],
    "curatedLinks": [
      "顺序不能颠倒：先在入口拒绝不该收的格式与超限包，再做路径校验，最后才谈权限隔离",
      "解压前的 7z l 列目录比解压后再检查便宜得多，也更容易在超限时干净地拒绝",
      "7z 默认按文件签名识别格式，加 -t 才是「只接受我预期的格式」；上传端的 Content-Type 完全不可信",
      "解压进程要跑在低权限用户下，且目标目录不能是 Web 可执行目录，否则一个还原出来的 .php 就是后门",
      "解析器漏洞（如本轮 p7zip 的六条）无法靠代码规避，只能靠隔离 + 不在不可信输入上跑旧版本这两条"
    ],
    "extraSections": [
      {
        "title": "一、先想清楚：解压这一步动了什么",
        "text": "把解压当成一次「外部数据写本地文件系统」的操作，防护点就很清楚了。它至少涉及四件事：解析字节（可能触发解析器漏洞）、决定路径（可能写到目录之外）、决定大小（可能写满磁盘）、决定权限位与链接（可能造出可执行文件或跳板）。",
        "items": [
          "请求链路里同步解压，等于让外部输入直接占用 Web 进程的内存与 CPU，超时与并发必须先设",
          "解压出来的文件名来自压缩包，等于让外部数据参与路径拼接，路径校验必须在写入前做",
          "解压后的总大小与条目数在解压前就能读到，配额检查应该前置而不是等磁盘满",
          "解压出来的权限位可能带可执行标志，落盘目录必须不可执行，且不要保留原始权限位"
        ]
      },
      {
        "title": "二、第一道：格式白名单，别让签名猜格式",
        "text": "7z 对未知扩展名的文件会按签名逐个尝试解析器，这既方便也危险——你本来只想收 zip，用户传个磁盘映像进来，解析器照样会去读。强制格式是成本最低的一道闸。",
        "code": "# 只接受 zip，其他格式直接失败；-y 覆盖确认，-- 之后是输入文件\n7z x -tzip -y -o/data/import/20261208-001 -- /data/upload/pkg.bin\n\n# 先列目录不落盘，用于配额与结构检查\n7z l -slt -tzip /data/upload/pkg.bin | head -40",
        "language": "bash",
        "items": [
          "入口做双校验：扩展名在上传时就限制，解压时再用 -t 指定格式，两者不一致直接拒",
          "不要相信 Content-Type，也不要用「能打开就算合法」的判断",
          "业务只需要 zip 就别留 tar、7z、rar 的入口；格式越少，解析器暴露面越小",
          "拒绝嵌套压缩包（包里有包），这类结构在实际业务里几乎没有正当需求，却是绕开配额的常见手法"
        ]
      },
      {
        "title": "三、第二道：体积、条目数与压缩比配额",
        "text": "解压炸弹不依靠漏洞，只需要一个合法的压缩包。几 KB 的文件解出几十 GB，磁盘满之后整台机器上的服务一起挂。对策是在解压前把三个数字算出来。",
        "code": "import os, re, subprocess\n\nLIMIT_BYTES = 512 * 1024 * 1024   # 解压后总大小上限\nLIMIT_FILES = 2000                # 条目数上限\nLIMIT_RATIO = 100                 # 压缩比上限\n\ndef inspect(path, archive_type='zip'):\n    out = subprocess.run(['7z', 'l', '-slt', f'-t{archive_type}', path],\n                         capture_output=True, text=True, timeout=30).stdout\n    sizes = [int(m) for m in re.findall(r'^Size = (\\d+)$', out, re.M)]\n    files = len(re.findall(r'^Path = ', out, re.M))\n    total = sum(sizes)\n    packed = max(1, os.path.getsize(path))\n    if total > LIMIT_BYTES or files > LIMIT_FILES or total / packed > LIMIT_RATIO:\n        raise ValueError('archive exceeds quota')\n    return total, files",
        "language": "python",
        "items": [
          "三个阈值都要设：只看总大小会漏掉「很多小文件」这种耗尽 inode 的玩法",
          "压缩比阈值定在 100 左右比较稳，正常业务包很少超过 20",
          "列目录本身也要设超时，异常结构的包会让 7z l 卡住",
          "配额拒绝要给用户明确原因，别让重试变成压测"
        ]
      },
      {
        "title": "四、第三道：路径与符号链接（Zip Slip）",
        "text": "压缩包里的路径由打包者决定，可以是 ../../etc/cron.d/x，也可以是绝对路径。所有解压库都出过这个问题，7z 会做一部分清洗，但不要依赖它——自己校验一遍最省事。",
        "code": "from pathlib import Path\n\nBASE = Path('/data/import/20261208-001').resolve()\n\ndef assert_inside(target: Path):\n    real = target.resolve()\n    if not str(real).startswith(str(BASE) + '/'):\n        raise ValueError(f'path escapes base: {target}')\n    return real\n\n# 解压后逐个校验：普通文件才放行，符号链接与硬链接直接删掉\nfor item in BASE.rglob('*'):\n    if item.is_symlink():\n        item.unlink()\n        continue\n    assert_inside(item)",
        "language": "python",
        "items": [
          "校验用 resolve() 之后的真实路径，不要对原始字符串做前缀比较",
          "符号链接必须单独判：它本身路径合法，指向的目标可能在目录之外",
          "解压到「本次任务专属的空目录」，不要和已有数据混放，避免覆盖同名文件",
          "文件名里的换行、控制字符、超长路径要一并清洗，落盘前统一重命名更省心"
        ]
      },
      {
        "title": "五、第四道：权限与隔离",
        "text": "前三道解决的是「别写错地方、别写太多」，这一道解决「万一还是被绕过了怎么办」。原则很简单：解压进程不该有能力影响解压目录以外的任何东西。",
        "code": "# 用临时用户 + 资源上限跑一次解压，跑完即回收\nsystemd-run --uid=nobody --gid=nogroup \\\n  --property=PrivateTmp=yes \\\n  --property=ProtectSystem=strict \\\n  --property=ReadWritePaths=/data/import \\\n  --property=MemoryMax=1G \\\n  --property=TasksMax=64 \\\n  --property=RuntimeMaxSec=120 \\\n  7z x -tzip -y -o/data/import/20261208-001 -- /data/upload/pkg.bin",
        "language": "bash",
        "items": [
          "落盘目录不要放在 Web 根目录下，也不要给它执行权限（挂载时加 noexec 更彻底）",
          "用 nobody 或专用账号，别用 www-data：Web 进程能读的东西，解压进程不一定要能读",
          "容器方案同理：只读根文件系统，只挂一个可写卷，禁掉网络",
          "解压出来的文件不要保留原始权限位，统一 0644、目录 0755"
        ]
      },
      {
        "title": "六、第五道：超时、并发与队列",
        "text": "解压是 CPU 与 IO 密集型操作，放在同步请求里就是给自己埋一颗雷：一个人传个大包，所有请求一起变慢。",
        "items": [
          "请求里只做落盘与排队，解压交给后台 worker，前端用任务 ID 查进度",
          "单机并发解压数设上限（例如 CPU 核数的一半），排队超长时直接提示稍后重试",
          "每次解压设硬超时，超时连同子进程一起杀掉，不要只 kill 父进程",
          "给任务目录加生命周期：成功保留 24 小时，失败立即清理，避免磁盘被历史任务吃掉",
          "监控三个指标：解压耗时 p95、失败率、单日解压总字节，异常增长通常意味着有人在刷"
        ]
      },
      {
        "title": "七、第六道：产物处理与清理",
        "text": "文件解出来了不等于可以用了。产物本身还要过一遍检查，否则前面五道边界只是把风险从「系统层」挪到了「应用层」。",
        "items": [
          "对每个产物做真实类型嗅探（读文件头，不看扩展名），与期望类型不符的一律拒收",
          "对可执行文件、脚本、宏文档做扫描或直接拒收，业务不需要就别放行",
          "记录产物的 SHA-256 与来源任务，出问题时能追到是哪一次导入",
          "导入数据库前先做一次结构校验（列数、编码、必填字段），别让脏数据绕过文件层防护进到库里",
          "清理要可重入：任务失败、进程被杀、机器重启三种情况都要能清干净"
        ]
      },
      {
        "title": "八、写成一张上线检查表",
        "text": "以上六道边界按这个顺序落到代码里，基本可以覆盖绝大多数上传解压场景。评审时逐条对照即可。",
        "items": [
          "解压调用是否显式指定 -t 格式，入口是否做了扩展名与格式双校验",
          "是否在解压前算出条目数与总大小并做三档配额检查",
          "是否解压到本次任务专属空目录，且落盘目录不可执行",
          "是否对每个产物做真实路径校验，并删除符号链接与硬链接",
          "是否用低权限账号或容器执行，是否设了内存、进程数、运行时长上限",
          "是否异步执行、设了并发上限与任务目录生命周期",
          "是否对产物做了类型嗅探与哈希留痕",
          "所用 7z / p7zip 版本是否已排除本轮公开的受影响版本（p7zip 16.02、p7zip-project ≤ 17.06）"
        ]
      }
    ]
  },
  {
    "id": "copilot-review-dependency-license-scans",
    "title": "Copilot 代码评审开始查依赖漏洞与许可证：12 月三项变更的落地顺序",
    "date": "2026-12-08",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "12 月 3 日，Copilot 代码评审新增两个可选扫描：一个查 PR 里新增或更新的依赖有没有已知漏洞，一个查它们的许可证是否越出常见开源范围。两项都在公开预览、默认关闭、计入评审消耗的 AI credits。同一天 Copilot 还接了 17 个已验证的 MCP 连接器，12 月 7 日的 CLI 1.0.122 又把沙箱与工作区配置收了紧。这篇讲清楚开启前该算什么、按什么顺序开、开完怎么验收。",
    "tags": [
      "GitHub Copilot",
      "代码评审",
      "依赖治理",
      "许可证合规",
      "MCP",
      "CI/CD"
    ],
    "featured": true,
    "intro": [
      "代码评审里最容易被放过的两类问题，都很适合交给机器：一是「这个 PR 引入的包有没有已知漏洞」，二是「这个包的许可证能不能进我们的代码库」。前者靠人记不住，后者靠人看不懂。12 月 3 日 Copilot 代码评审把这两件事做成了两个可选项。",
      "两个扫描的关键限制值得先说清楚：都处于公开预览、默认关闭、需要手动打开；都按评审消耗 AI credits 计费；适用范围是 Copilot Pro、Pro+、Max、Business 与 Enterprise。换句话说，它不是「开了就免费多一层防护」，而是一项需要算成本的治理动作。",
      "同一天还有两件相关的事：Copilot 接入 17 个已验证的 MCP 连接器（Azure DevOps、Trello、Cypress、Semgrep 等在列），以及服务端到服务端认证正式可用；12 月 7 日的 CLI 1.0.122 则要求组织在开启 allow-all 时必须强制沙箱。三件事合起来，其实是同一个方向：让自动化更深入代码库，同时把权限与成本管住。"
    ],
    "audience": [
      "负责 GitHub 组织策略与账单的平台或 DevOps 工程师",
      "想用 AI 评审把依赖治理前置的研发负责人",
      "要在团队里推 MCP 连接器、又担心权限扩散的安全同学"
    ],
    "format": [
      "事实取自 GitHub 12 月 3 日与 12 月 7 日的变更说明，配额与预览状态以官方为准",
      "建议部分按「先降噪、再省钱、最后放权」的顺序给，可直接当推行计划"
    ],
    "roadmap": [
      "统计近 90 天 PR 里依赖变更的比例，判断这两个扫描值不值得开",
      "先在一个仓库试点开启依赖漏洞扫描，观察评论噪音与 credits 消耗",
      "整理团队许可证白名单，写成可评审的策略文件",
      "再开启许可证扫描，只对白名单之外的许可证发评论",
      "把 Copilot 的评论与 Dependabot、SCA 工具的结论去重，避免三处告警",
      "按数据敏感度分批接入 MCP 连接器，先只读后写入",
      "CLI 侧检查是否强制沙箱、是否为本地 MCP 开了 workspaceIndependent",
      "两周后复盘：拦截数、误报率、credits 增量，决定扩大还是回退"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog · Copilot 分类",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "12 月 3 日的两项扫描与 17 个连接器公告都在此列表内，条目以官方原文为准"
      },
      {
        "label": "GitHub Docs · Copilot 文档",
        "url": "https://docs.github.com/en/copilot",
        "note": "各计划的功能范围、策略开关位置与计费说明"
      },
      {
        "label": "GitHub Changelog · Copilot for JetBrains（11-30）",
        "url": "https://github.blog/changelog/2026-11-30-automation-and-more-in-github-copilot-for-jetbrains/",
        "note": "同一批更新里的定时自动化预览、模型与可靠性修复"
      },
      {
        "label": "Copilot CLI 1.0.122 发布说明（第三方整理）",
        "url": "https://www.havoptic.com/r/github-copilot-v1.0.122",
        "note": "12 月 7 日的沙箱强制、workspaceIndependent、/rewind 等条目"
      },
      {
        "label": "Model Context Protocol 规范",
        "url": "https://modelcontextprotocol.io/",
        "note": "连接器背后的协议，接入前值得读一遍工具授权模型"
      }
    ],
    "curatedLinks": [
      "两个扫描都是「按需付费」型功能：默认关闭，开启后计入评审消耗的 AI credits，大仓库要先估量",
      "依赖漏洞扫描的价值在「拦截在引入的那个 PR」，与周期性扫全量的 SCA 工具是互补而不是替代",
      "许可证扫描不是法律意见，它只负责把「不常见许可证」挑出来给人看，判定仍要法务或开源办公室",
      "17 个连接器都是 GitHub 验证过的 MCP 服务，处于公开预览；接入等于把外部数据源的读取权交给 Copilot 会话",
      "CLI 1.0.122 的方向很明确：allow-all 这类「全放开」模式必须配强制沙箱，外部工具仍需单独授权",
      "JetBrains 侧 11 月 30 日已不再支持 2025.2，需要升到 2025.3 以上才能继续拿更新"
    ],
    "extraSections": [
      {
        "title": "一、三项变更分别解决什么问题",
        "text": "把它们放在一张表里看，会发现覆盖面是递进的：评审阶段管「进来的东西」，连接器管「评审时能看到什么」，CLI 管「自动化能碰什么」。",
        "items": [
          "<strong>依赖漏洞扫描（12-03，公开预览）</strong>：PR 新增或更新包时，把该包与已知安全公告对照，直接在 PR 上留评论。解决的是「漏洞在合并前就进来」的问题",
          "<strong>许可证合规扫描（12-03，公开预览）</strong>：识别新增依赖的许可证是否落在常见开源许可之外，越界的在 PR 上提示。解决的是「合完了才发现许可不能用」的问题",
          "<strong>17 个 MCP 连接器（12-03，公开预览）</strong>：Azure DevOps、Trello、Cypress、Algolia、Attio、BrowserStack、ClickHouse、Evernote、Fathom、Fireflies、Granola、Klaviyo、Plaid、PlanetScale、Sanity、Semgrep、Todoist。解决的是「评审时看不到工单、测试、日志、扫描结果」的问题",
          "<strong>CLI 1.0.122（12-07）</strong>：组织可以规定 allow-all 只在强制沙箱下开启，外部工具单独授权；本地 MCP 可设 workspaceIndependent 加速跨工作区调用；/rewind 现在会保留文件改动"
        ]
      },
      {
        "title": "二、开启依赖漏洞扫描前，先算三件事",
        "text": "这个功能最容易踩的坑不是漏报，而是「开了之后每个 PR 都来一条，团队两周后全体静音」。三个数字先算清楚，再决定开在哪。",
        "items": [
          "<strong>值不值得开</strong>：统计近 90 天改动 lockfile 的 PR 占比。低于 10% 的仓库，收益有限；依赖更新频繁的服务端仓库收益最大",
          "<strong>credits 增量</strong>：两个扫描都计入评审消耗，先在一个中等规模仓库开一周，对比开启前后的用量，再乘以仓库数",
          "<strong>告警是否重复</strong>：如果已经在用 Dependabot 或第三方 SCA，先明确分工——周期扫描归它们，PR 内拦截归 Copilot，重复的评论要能关掉其中一个",
          "试点仓库选「依赖多、合并频繁、有 CI 门禁」的那一个，问题暴露得最快"
        ]
      },
      {
        "title": "三、许可证扫描：白名单要先写出来",
        "text": "许可证扫描只做识别与提示，不给结论。真正让它有用的是团队自己的白名单——没有白名单，它只会把 MIT、Apache-2.0 之外的一切都报出来，噪音大到没人看。",
        "code": "# licenses-policy.yml —— 放在仓库根目录，供评审与人共读\nallow:\n  - MIT\n  - Apache-2.0\n  - BSD-2-Clause\n  - BSD-3-Clause\n  - ISC\n  - MPL-2.0\nreview_required:\n  - LGPL-2.1\n  - LGPL-3.0\n  - EPL-2.0\n  - CDDL-1.0\ndeny:\n  - AGPL-3.0\n  - SSPL-1.0\n  - BUSL-1.1\n  - UNLICENSED\nnotes:\n  - 传递依赖同样适用；打包进产物的依赖按 deny 处理\n  - 双许可证（如 MIT OR Apache-2.0）取更宽松的一侧\n  - 例外需要法务书面确认，并在本文件记录原因与到期日",
        "language": "yaml",
        "items": [
          "白名单要区分「直接依赖」与「随产物分发的依赖」，后者标准更严",
          "deny 里最该有的是 AGPL 与 SSPL：它们对网络服务分发的要求会改变整个产品的合规义务",
          "UNLICENSED 与没有 LICENSE 文件的包同样要拦，默认拒绝比默认放行安全",
          "例外记录要写到人、到原因、到到期日，否则一年后没人知道为什么它还在",
          "扫描结论不能替代法务意见，尤其涉及专利条款与商标时"
        ]
      },
      {
        "title": "四、17 个连接器：按数据敏感度分三批接",
        "text": "连接器的本质是把一个外部系统的读取能力交给 Copilot 会话。一次全开看起来很爽，但权限一旦扩散，事后很难收。建议按「只读查询 → 变更操作 → 敏感数据」分三批。",
        "items": [
          "<strong>第一批（只读、低敏）</strong>：Semgrep（扫描结果）、Cypress 与 BrowserStack（测试执行与结果）、ClickHouse（分析查询）、Algolia（搜索配置）。这几个接入后能显著提升「评审时能看到证据」的比例",
          "<strong>第二批（协作流程）</strong>：Azure DevOps（把 PR 链路接上）、Trello 与 Todoist（工单上下文）、Sanity（内容模型）。注意这批涉及团队协作数据，先确认组织策略允许",
          "<strong>第三批（敏感）</strong>：Plaid（金融账户数据）、Klaviyo（营销与客户数据）、Attio（CRM）、PlanetScale（数据库结构）。这一批要么不接，要么只在受控账号与专用组织下接",
          "接入路径：CLI 里执行 /mcp 打开 Connectors 页，或在 Copilot 应用里进 Customize → Connect",
          "每接一个都在组织层面记录：谁批的、授了哪些 scope、哪个团队用、什么时候复核"
        ]
      },
      {
        "title": "五、CLI 1.0.122 里三个该改的开关",
        "text": "这一版的措辞很值得注意：不是「禁止放开」，而是「放开必须配沙箱」。对已经在用 CLI 跑自动化的团队，这三条都得对着改。",
        "code": "# MCP 配置里给本地工具加速：跨工作区复用，跳过每次重连\n{\n  \"mcpServers\": {\n    \"local-tools\": {\n      \"command\": \"node\",\n      \"args\": [\"./mcp-server.js\"],\n      \"workspaceIndependent\": true\n    }\n  }\n}",
        "language": "json",
        "items": [
          "<strong>allow-all 与沙箱绑定</strong>：组织可以要求只在强制沙箱下允许全放开模式，外部工具仍需单独授权。自动跑脚本的流水线必须显式声明沙箱，否则行为会变",
          "<strong>workspaceIndependent: true</strong>：让符合条件的本地 MCP 工具在不同工作区之间更快可用，代价是少了每次重连的隔离，别给高权限工具加这个字段",
          "<strong>/rewind 保留文件改动</strong>：回退对话不再连带撤销文件，回退前自己确认工作区状态；/restart 会保留通过 /limits 设的额度上限",
          "顺带一提：/lsp list 现在能显示覆盖同名用户配置的项目级语言服务器，排查「为什么补全不对」时省事"
        ]
      },
      {
        "title": "六、两周推行计划与验收口径",
        "text": "这类功能失败的典型方式不是不好用，而是「开了、报了、没人管」。所以推行计划里必须带撤回条件。",
        "items": [
          "第 1 天：选一个依赖密集的试点仓库，只开依赖漏洞扫描，记录基线 credits 用量",
          "第 3 天：看评论质量——有多少是真实已知漏洞、有多少是误报、有没有和 Dependabot 重复",
          "第 5 天：写出许可证白名单草案，交给法务或开源办公室过一遍",
          "第 7 天：开许可证扫描，只对 deny 与 review_required 两类发评论",
          "第 8 到 10 天：接第一批连接器（Semgrep、Cypress 优先），验证会话里能读到扫描与测试结果",
          "第 14 天复盘：拦截数、误报率、credits 增量三个数字。误报率超过三成、或 credits 增量超出预算，先缩小范围而不是硬推",
          "全组织推广前，把「哪些仓库不开」写成名单，比「哪些开」更好维护"
        ]
      }
    ]
  },
  {
    "id": "copilot-model-retirement-dec-14-checklist",
    "title": "12 月 14 日六个模型退役：把 Copilot 里的模型依赖清一遍",
    "date": "2026-12-08",
    "category": "AI 工具",
    "readTime": "10 分钟",
    "excerpt": "Copilot 的模型清单在两个月里连动两次：11 月 16 日已经退役 Claude Opus 4.8、Claude Opus 5 与 GPT-5.6 Terra，12 月 14 日还有一批要下线——Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3。这两天真正会出问题的不是聊天窗口，而是把模型名写死在脚本、agent 配置、IDE 设置和评测基线里的地方。",
    "tags": [
      "GitHub Copilot",
      "模型弃用",
      "配置治理",
      "AI 编程",
      "成本控制",
      "评测基线"
    ],
    "featured": false,
    "intro": [
      "模型退役本身不稀奇，麻烦在于 Copilot 的模型名已经渗进了很多不该出现的地方：CI 里跑批处理的命令行参数、自定义 agent 的配置文件、团队共享的 IDE 设置、还有那份上季度做出来的效果对比表。名单一变，这些地方不是报错，就是悄悄换了模型继续跑——后者更危险。",
      "这次的名单分成两批。11 月 16 日已经退役的是 Claude Opus 4.8、Claude Opus 5、GPT-5.6 Terra；12 月 14 日要退役的是 Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6 与 Kimi K3。官方在弃用通知里给了建议替代，Business 与 Enterprise 在默认模型启用策略下会自动启用替代模型。",
      "自动替代听起来省事，实际上把「换了模型」这件事藏了起来：功能不会坏，但输出风格、上下文长度、费用结构都可能变。这篇给一套两天内能做完的清理方法，重点是让模型选择变成可观测的配置，而不是散落在各处的字符串。"
    ],
    "audience": [
      "在团队里维护 Copilot 配置与 CI 自动化的工程师",
      "把模型名写进脚本或内部工具的个人开发者",
      "负责 AI 工具预算与选型的技术负责人"
    ],
    "format": [
      "退役名单与替代建议取自 GitHub 的模型弃用通知与变更记录，具体可用模型以你的计划与组织策略为准",
      "提供盘点命令与配置模板，换模型后的验证按三类基线组织"
    ],
    "roadmap": [
      "拉出 11/16 与 12/14 两批退役名单，标注自己在用的",
      "在代码、配置、CI、IDE 设置里全量搜索模型名",
      "把所有硬编码改成「首选 + 回退链」或能力标签",
      "为回退链里的每个模型确认上下文长度与工具调用支持",
      "换模型后重跑提示词回归、代码通过率、成本三类基线",
      "检查组织的默认模型启用策略，明确谁有权改",
      "在团队内公布新的模型约定与查阅位置",
      "把下次退役检查加入月度例会议程"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog · Copilot 分类",
        "url": "https://github.blog/changelog/label/copilot/",
        "note": "模型弃用与替换通知集中在此，条目按日期排列"
      },
      {
        "label": "GitHub Docs · Copilot",
        "url": "https://docs.github.com/en/copilot",
        "note": "各计划可用模型、默认模型启用策略与管理员开关"
      },
      {
        "label": "GitHub Changelog · Claude Opus 4.8 (fast) 弃用（11-30）",
        "url": "https://github.blog/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/",
        "note": "11 月 30 日单模型下线的原文，含替代说明"
      },
      {
        "label": "GitHub Changelog · Copilot for JetBrains（11-30）",
        "url": "https://github.blog/changelog/2026-11-30-automation-and-more-in-github-copilot-for-jetbrains/",
        "note": "自定义 agent 如何按首选列表自动选模型，以及 thinking effort 设置"
      },
      {
        "label": "GitHub 发布说明聚合（第三方整理）",
        "url": "https://releases.sh/github",
        "note": "两批退役名单与新进选择器的模型汇总，核对时以官方公告为准"
      }
    ],
    "curatedLinks": [
      "11 月 16 日已退役：Claude Opus 4.8、Claude Opus 5、GPT-5.6 Terra；12 月 14 日将退役：Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3",
      "Business 与 Enterprise 在默认模型启用策略下会自动启用替代模型，被弃用的模型不需要手动移除——但这意味着团队可能在不知情的情况下换了模型",
      "11 月 30 日还有一次单模型下线：Claude Opus 4.8 (fast)，原因是 Anthropic 结束该模型访问；这类「供应商侧下线」不会提前很久通知",
      "JetBrains 侧的自定义 agent 会自动使用首选列表里第一个可用模型，这是天然的容错设计，值得在别处照抄",
      "把模型名当参数传进 CI 的做法风险最高：名单更新后任务仍然「成功」，只是质量基线已经漂移"
    ],
    "extraSections": [
      {
        "title": "一、两批名单，先分清哪个已经过期",
        "text": "很多人看到「12 月 14 日退役」才动手，其实 11 月 16 日那批已经生效了。先确认自己踩的是哪一批。",
        "items": [
          "<strong>已生效（11 月 16 日）</strong>：Claude Opus 4.8、Claude Opus 5、GPT-5.6 Terra。如果脚本里写着这三个名字，现在应该已经在报错或静默降级",
          "<strong>即将生效（12 月 14 日）</strong>：Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3",
          "<strong>单独下线（11 月 30 日）</strong>：Claude Opus 4.8 (fast)，随 Anthropic 结束访问一起下线，替代为「最新的 Opus」",
          "新进选择器的一批模型（含 MAI Code 2、MAI Code 2 Flash 与新版 Gemini）由第三方汇总整理，接入前建议在组织设置里核对实际可用性"
        ]
      },
      {
        "title": "二、模型名通常被写死在哪四个地方",
        "text": "第一个地方最好找，后三个才是漏网的重灾区。按这个顺序查，一次能清掉八成。",
        "items": [
          "<strong>脚本与流水线</strong>：CI 里的命令行参数、批处理脚本、内部小工具。改起来最容易，影响面也最大",
          "<strong>自定义 agent 配置</strong>：agent 定义里的模型字段、首选列表、thinking effort 设置；JetBrains 侧已支持配置 Microsoft Foundry 与 Azure OpenAI 的模型",
          "<strong>IDE 与客户端设置</strong>：团队共享的 settings 文件、插件配置、聊天预设。这类文件常被提交进仓库，等于把模型名固化进代码库",
          "<strong>文档与评测基线</strong>：上季度的对比报告、提示词库里记录的「在某某模型上效果最好」。这些不改不会报错，但会持续误导决策"
        ]
      },
      {
        "title": "三、用一条命令把存量挖出来",
        "text": "在仓库根目录跑一遍，把可能的模型名一次性列出来。名字不全也没关系，关键是建立「搜得到」的习惯。",
        "code": "# 在仓库里搜退役模型名与常见的模型配置字段\ngrep -rniE 'opus[- ]?4\\.8|opus[- ]?5|gpt-5\\.6|fable[- ]?5|haiku[- ]?4\\.5|gemini[- ]?3\\.8|gemini[- ]?4[- ]?argon|grok[- ]?4\\.6|kimi[- ]?k3' \\\n  --include='*.json' --include='*.yml' --include='*.yaml' \\\n  --include='*.toml' --include='*.sh' --include='*.md' .\n\n# 顺带看一眼模型字段都在哪些文件里出现\ngrep -rniE '\"(model|modelId|modelName)\"\\s*:' --include='*.json' --include='*.yml' . | head -30",
        "language": "bash",
        "items": [
          "搜索结果分两类处理：配置类立刻改，文档类加注「已于某日退役」并指向新基线",
          "私有仓库之外别忘了团队共享的 dotfiles 与 IDE 模板仓库",
          "如果模型名出现在数据库或环境变量里，改完记得同步更新部署配置"
        ]
      },
      {
        "title": "四、把硬编码换成「首选 + 回退链」",
        "text": "这次清理的目标不是换一批新名字，而是让下次退役时不用再改代码。做法是声明能力需求与候选顺序，让程序自己挑第一个可用的。",
        "code": "# model-policy.yml —— 声明意图，而不是钉死模型\npurpose: code-review\ntier: balanced\nthinking: medium\ncandidates:\n  - gemini-4-neon\n  - gpt-5.6-successor\n  - claude-sonnet-latest\nguard:\n  max_context_tokens: 200000\n  require_tool_calling: true\n  fallback_on_error: true\n  log_chosen_model: true",
        "language": "yaml",
        "items": [
          "用「用途 + 档位」描述需求（如 code-review / balanced），比写模型 ID 稳",
          "回退链要满足硬条件：上下文长度、工具调用、结构化输出支持，任一不满足就不能进链",
          "必须记录「本次实际用了哪个模型」，否则质量变化无法归因",
          "首选模型不可用时自动降级，但要在日志里显式标注，别让降级变成静默的常态"
        ]
      },
      {
        "title": "五、换完模型后要重跑的三类基线",
        "text": "自动替代最容易掩盖的问题就是「看起来还能用」。三类基线跑完，才有资格说这次切换是安全的。",
        "items": [
          "<strong>提示词回归</strong>：把团队里最常用的 20 到 30 条提示词固定成测试集，比对输出结构与关键字段，而不是比文字相似度",
          "<strong>任务通过率</strong>：代码评审建议的采纳率、单测一次通过率、agent 完成任务的比例。这三个数字最能反映「换模型之后是否变笨」",
          "<strong>成本与延迟</strong>：同样的工作量下 token 消耗、评审耗时、并发上限。费用结构变了往往比效果变化更早被财务发现",
          "基线要存进仓库，标上日期与模型组合，下次再换时直接对比，不用重新搭"
        ]
      },
      {
        "title": "六、企业侧的开关：默认启用策略",
        "text": "组织管理员这里有两个容易混淆的概念，值得在内部文档里写清楚。",
        "items": [
          "<strong>默认模型启用</strong>：新模型上线后按策略自动对成员开放。好处是替代模型无缝可用，坏处是成员可能没意识到模型换了",
          "<strong>显式禁用</strong>：管理员可以关掉全局默认、或单独禁用某个模型。禁用的模型不需要手动移除，退役时会自然消失",
          "建议做法：默认启用保持开，但把「本月生效的模型变更」写进月度公告，让效果变化有解释",
          "成员侧的自定义 agent 走首选列表，管理员改策略后行为会跟着变，测试环境要先跑一遍"
        ]
      },
      {
        "title": "七、两天内可以做完的时间表",
        "text": "这类治理不需要立项，两个半天足够，关键是别等到 12 月 14 日当天才发现流水线红了。",
        "items": [
          "第一天上午：跑搜索，产出「模型名出现位置」清单，标出属于配置还是文档",
          "第一天下午：改配置，统一换成首选 + 回退链，加日志字段记录实际使用的模型",
          "第二天上午：跑三类基线，记录数字并与上一版对比",
          "第二天下午：更新团队文档与内部公告，把退役检查写进月度例会议程",
          "留一个提醒：下次名单变化通常不会给很久的窗口，11 月 30 日那次单模型下线距生效只有几周"
        ]
      }
    ]
  },
  {
    "id": "vercel-december-build-drains-sandbox",
    "title": "Vercel 12 月三件事：14 vCPU 构建机、Drains 直投 S3、Sandbox 桌面串流",
    "date": "2026-12-08",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "12 月 4 日到 7 日，Vercel 连着放了几个会影响日常用法的变更：弹性构建机不再限于 standard、enhanced、turbo 三档，可以直接选 14 vCPU；Drains 能把日志、链路、分析共七类数据直接投进 Amazon S3，不用再自己维护一个转发器；Sandbox 的桌面可以串流到浏览器或聊天客户端。三件事分别对应构建、观测、协作三个环节，这篇讲它们各自值得用的场景和容易忽略的成本。",
    "tags": [
      "Vercel",
      "构建优化",
      "可观测性",
      "Amazon S3",
      "Sandbox",
      "部署"
    ],
    "featured": false,
    "intro": [
      "这次更新的共同点，是把「原本要自己搭一层」的东西变成了平台内置：构建机规格从三档固定机型变成可选的 vCPU 数，Drains 从「推到你的端点」扩展到「直接投 S3」，Sandbox 从「只能通过命令行进去」变成「桌面能串出来看」。",
      "对个人项目来说，这些变化大多用不上；但如果你的项目构建时间已经超过五分钟、或者你在为日志留存单独维护一台小机器、又或者需要给别人演示一个跑在沙箱里的环境，这三条就会直接省事。",
      "下面按「什么时候值得动、动了要注意什么」来写，不逐条翻译 changelog。所有费用与配额以控制台实际显示为准，不同计划之间差异较大。"
    ],
    "audience": [
      "在 Vercel 上跑生产前端的开发者与前端负责人",
      "需要长期留存日志与链路数据的平台工程师",
      "要给非技术同事演示预发环境的产品与设计"
    ],
    "format": [
      "变更事实取自 Vercel 12 月 4 日与 12 月 7 日的 changelog，配置细节以控制台与官方文档为准",
      "每条都给出「值得用的信号」与「容易忽略的成本」，避免为了新功能而改架构"
    ],
    "roadmap": [
      "先看构建耗时构成，判断瓶颈在装依赖、编译还是缓存未命中",
      "只有编译阶段占大头时，才考虑升到更高 vCPU 的弹性机型",
      "把 Drains 的目标桶、权限、生命周期先设计好再开",
      "确认日志里是否有需要脱敏的字段，落地前处理掉",
      "用 Sandbox 串流做一次真实评审或演示，评估带宽与体验",
      "对 stealth 预览模型只在试验项目里用，不写进生产链路",
      "记录变更前后的构建时长与费用，两周后复盘",
      "把三项决策写进部署文档，避免下次又从头评估"
    ],
    "officialLinks": [
      {
        "label": "Elastic build machines 可选 14 vCPU 机型",
        "url": "https://vercel.com/changelog/elastic-build-machines-can-now-select-a-14-vcpu-machine",
        "note": "2026-12-04，构建机不再局限于 standard / enhanced / turbo 三档"
      },
      {
        "label": "Drains 支持直投 Amazon S3",
        "url": "https://vercel.com/changelog/vercel-drains-can-now-deliver-logs-traces-and-analytics-to-amazon-s3",
        "note": "2026-12-04，七类数据直投，无需额外转发器"
      },
      {
        "label": "Sandbox 桌面可串流到浏览器或聊天客户端",
        "url": "https://vercel.com/changelog/stream-a-vercel-sandbox-desktop-to-your-browser-or-chat-client",
        "note": "2026-12-07，串流方式的用法与限制"
      },
      {
        "label": "Tinsel Alpha 在 AI Gateway 免费 stealth 预览",
        "url": "https://vercel.com/changelog/tinsel-alpha-is-now-available-in-stealth-for-free-on-ai-gateway",
        "note": "2026-12-04，stealth 状态意味着能力与可用性都可能随时调整"
      },
      {
        "label": "Vercel 文档",
        "url": "https://vercel.com/docs",
        "note": "构建配置、Drains、Sandbox 的完整参数说明"
      }
    ],
    "curatedLinks": [
      "构建机的变化本质是「按需选规格」：从固定三档变成可选 vCPU 数，14 vCPU 是新增的上限选项",
      "升 vCPU 只对「能并行的阶段」有效；装依赖受网络与 registry 限制，缓存未命中时加核几乎没用",
      "Drains 直投 S3 省掉的是一层自维护转发器，代价是桶的权限、分区、生命周期和脱敏都要自己设计好",
      "Sandbox 桌面串流把「进沙箱看」变成「把沙箱的屏幕给别人看」，适合评审与演示，不适合当远程桌面长期用",
      "Tinsel Alpha 是 stealth 预览且免费：可以试，但不要在它上面做依赖稳定性的架构决策"
    ],
    "extraSections": [
      {
        "title": "一、构建机：先拆时间构成，再决定加不加核",
        "text": "构建慢的时候，人的第一反应是「加机器」。但构建时间通常由三段组成，只有一段真的能靠加核缩短。",
        "items": [
          "<strong>装依赖</strong>：受 registry 网络与并发连接数限制，加 vCPU 收益很小，真正的解法是锁文件 + 缓存命中",
          "<strong>编译与打包</strong>：这一段最能并行，14 vCPU 对这种项目的收益最直接，尤其是大型前端 monorepo",
          "<strong>缓存未命中</strong>：命中率低的时候，任何规格都是白花钱，先把缓存键设计对",
          "判断信号：构建日志里编译阶段占比超过一半，且缓存命中率稳定在八成以上，才值得升规格",
          "注意成本结构：更高规格通常按分钟单价更高，构建时间缩短一半不一定省钱，要按「单次构建成本 × 日构建次数」算",
          "对只在发布时跑一次的流水线，规格高一点完全可以接受；对每个 PR 都跑的场景，先优化缓存更划算"
        ]
      },
      {
        "title": "二、Drains 直投 S3：少一层转发，多几项责任",
        "text": "以前要把日志送到对象存储，标准做法是 Drains 推到一个自建端点，再由端点写入 S3。现在这一步能省掉，但省掉的是「运维负担」而不是「设计负担」。",
        "items": [
          "七类数据（日志、链路、分析等）可以各自配置目标，不必全部塞进同一个桶",
          "桶策略要最小化：只给写入权限，不开公共读；对象前缀按数据类型与环境分开，方便生命周期规则分别设置",
          "生命周期要提前定：调试日志 7 到 30 天，审计相关按合规要求，别等账单涨上来才删",
          "脱敏要在源头做：URL 查询串、Cookie、Authorization 头、用户标识，这些一旦进了对象存储，删除成本远高于过滤",
          "跨区与合规：桶所在区域要符合数据留存要求，特别是涉及用户行为的分析数据",
          "保留一个「回放验证」步骤：开启后抽查几小时的数据，确认字段完整、时间戳正确、没有重复投递"
        ]
      },
      {
        "title": "三、Sandbox 桌面串流：把「你看一下」变成可协作的动作",
        "text": "以前让别人看沙箱里的东西，要么截图，要么让对方自己连进去。串流之后，沙箱的桌面可以直接出现在浏览器或聊天客户端里。",
        "items": [
          "最适合的场景：设计评审时看真实渲染、排查只在特定环境复现的问题、给非技术同事演示预发版本",
          "不适合的场景：把它当长期远程桌面用。串流会持续占用带宽与沙箱时长，成本随会话时长线性增长",
          "安全边界要清楚：串流出去的是整块屏幕，会话里不要留令牌、密钥、内部地址栏",
          "分享链接要有时效，演示结束立刻停掉沙箱，别留着「下次还能用」",
          "对需要交互演示的场景，提前把环境准备成「打开即用」，避免现场装依赖"
        ]
      },
      {
        "title": "四、Tinsel Alpha：免费但要认清 stealth 的含义",
        "text": "12 月 4 日 Tinsel Alpha 以 stealth 方式在 AI Gateway 上免费预览。「stealth」这个词本身就是提示：它可能随时改、随时停、随时换名字。",
        "items": [
          "适合做技术验证与小流量试验，不适合作为生产链路的唯一依赖",
          "免费期结束后通常会有定价变化，接入时就把「切换成本」算进去：调用是否集中在一个适配层",
          "评估时用自己的真实提示词跑，不要只看官方示例的效果",
          "把试验结论写下来（延迟、质量、失败率），比记住「当时觉得还行」有用"
        ]
      },
      {
        "title": "五、三种团队的不同优先级",
        "text": "三项变更的价值高度依赖你现在的痛点。按团队类型给一个排序，省得三条一起上。",
        "items": [
          "<strong>个人项目 / 小站</strong>：三项都用不上太多。真要动，先看构建缓存，再看 Drains（如果已经在为日志找地方）",
          "<strong>中型前端团队</strong>：优先 Drains 直投 S3——省掉一台转发机器和它的维护成本，收益最确定；构建机按项目单独评估",
          "<strong>需要对外演示的团队</strong>：Sandbox 串流最直接，能减少「截图说不清」的来回",
          "无论哪类，先改一项、观察两周，再动第二项；三项一起改，出问题时无法归因"
        ]
      },
      {
        "title": "六、一张对照表：改之前先问三个问题",
        "text": "把这三条放进同一个判断框架，决策会快很多。",
        "items": [
          "<strong>它替我省掉的是人力还是钱</strong>：Drains 省人力（少维护一个转发器），构建机省钱与否要算，串流省沟通成本",
          "<strong>失败时我怎么知道</strong>：构建机看时长与失败率，Drains 看投递成功率与桶内数据量，串流看会话时长与带宽",
          "<strong>能不能一周内退回</strong>：三项都应该是配置级开关。任何需要改架构才能回退的变更，都该先在小项目验证",
          "最后提醒一句：changelog 里的功能是否对你的计划开放，要在控制台确认，文档与入口有时不同步"
        ]
      }
    ]
  },
  {
    "id": "static-site-low-value-content-audit",
    "title": "静态站被判「低价值内容」之后：124 篇文章做一次内容分层的六步",
    "date": "2026-12-08",
    "category": "建站",
    "readTime": "13 分钟",
    "excerpt": "广告平台反复以「低价值内容」驳回，是最让人无从下手的一类反馈：站点能打开、sitemap 提交了、canonical 也对、文章一篇篇都是几百上千字，看上去没什么可改的。问题往往不在技术层，而在「这些页面凭什么值得被收录和投放」。这篇用本站 124 篇文章、363 条热点的真实情况做样本，给一套六步自查改造法：内容分层、聚合页改造、单篇加固、内链瘦身、信任页重写、复审节奏。",
    "tags": [
      "AdSense",
      "内容质量",
      "静态站",
      "GitHub Pages",
      "SEO",
      "站点运营"
    ],
    "featured": false,
    "intro": [
      "收到「低价值内容」这类驳回时，第一反应通常是去查技术项：robots 是否放行爬虫、sitemap 有没有提交、页面是否被 noindex、canonical 是否自指、移动端是否可用。这些查完往往是正常的——因为这类驳回本来就不是技术问题。",
      "换一个角度问：如果你是一个不认识这个站的人，随机点开十篇，会有几篇让你觉得「这篇只有这里才有」？如果答案是零到二，那问题就很清楚了：页面数量不等于内容资产，字数也不等于价值。",
      "下面这套方法来自本站的一次真实整改（124 篇文章、363 条热点、全部纯静态托管在 GitHub Pages 子域上）。它不保证一次通过审核，但能让站点的内容结构从「看起来很多」变成「说得清为什么存在」。"
    ],
    "audience": [
      "用静态站接广告、被驳回过一次以上的个人站长",
      "内容靠聚合与改写堆起来的资讯站运营者",
      "想判断自己站点内容质量到底差在哪的开发者"
    ],
    "format": [
      "按「判断成因 → 分层 → 改造 → 复审」的顺序给，每一步都有可执行的判断标准",
      "以本站数据为例，不引用未经证实的审核内部标准；平台政策以官方文档为准"
    ],
    "roadmap": [
      "导出全站 URL 清单，标出类型（文章 / 聚合 / 工具 / 游戏 / 关于类）",
      "按「是否只有本站才有」给每页打 A 到 D 四档",
      "D 档页面合并或下线，C 档页面决定是加判断还是收窄收录",
      "给 A、B 档每篇补齐来源、边界、验证方法与作者信息",
      "把聚合页从「列表」改成「带筛选条件的判断页」",
      "重写关于、内容标准、联系、隐私四个信任页",
      "内链做减法：每篇只留真正相关的三到五条",
      "提交 sitemap 后养一到三个月，再申请复审，中途不做全站改版"
    ],
    "officialLinks": [
      {
        "label": "Google 搜索中心 · 创建有帮助的内容",
        "url": "https://developers.google.com/search/docs/fundamentals/creating-helpful-content",
        "note": "官方对「以人为本、有独特价值」的具体解释，判断内容分层时的第一参考"
      },
      {
        "label": "Google 搜索中心文档",
        "url": "https://developers.google.com/search/docs",
        "note": "抓取、索引、规范化等技术项的权威说明"
      },
      {
        "label": "Google 搜索质量评估指南",
        "url": "https://guidelines.raterhub.com/searchqualityevaluatorguidelines.pdf",
        "note": "评估员人工打分的标准，能看出「经验、专业、权威、可信」具体怎么被考察"
      },
      {
        "label": "Google AdSense 帮助中心",
        "url": "https://support.google.com/adsense/",
        "note": "计划政策与内容政策的原文入口，驳回理由的措辞以这里为准"
      },
      {
        "label": "本站内容标准页",
        "url": "https://hello1yjx.github.io/editorial.html",
        "note": "本次整改后公开的选题、来源与更正规则，可作为模板参考"
      }
    ],
    "curatedLinks": [
      "先分清两类问题：技术合规（可抓取、可索引、可访问）与内容价值（是否值得收录）。前者查一遍就能排除，后者要动内容结构",
      "最容易被判低价值的不是短文，而是「结构相同、结论相似」的批量页面——聚合、改写、清单式资讯最容易落到这一档",
      "A 到 D 四档里，真正该删的是 D 档（无独立价值），该收窄收录的是 C 档（有价值但主体是链接），A、B 档要做的是加固而不是重写",
      "信任页（关于、内容标准、联系、隐私）不是形式主义：它们是唯一能让陌生读者判断「谁在写、依据什么、错了怎么办」的地方",
      "复审节奏比改造本身更容易出错：改完立刻申请、或改到一半又全站改版，都会让审核看到不一致的站点"
    ],
    "extraSections": [
      {
        "title": "一、先把两类问题分开，别在技术项上打转",
        "text": "技术层与内容层的排查方法完全不同。技术项可以用工具一遍过完，内容项只能靠人一篇篇看。混在一起查，很容易陷入「明明都没问题」的死循环。",
        "items": [
          "<strong>技术层（一小时能查完）</strong>：robots 是否误封、sitemap 是否包含全部规范 URL、canonical 是否自指且唯一、是否有大量重复标题与描述、移动端是否可读、核心页面是否 200",
          "<strong>内容层（要花几天）</strong>：随机抽 20 页，问三个问题——这篇的信息在别处能不能找到同样的、作者凭什么知道这些、读者读完能做什么",
          "如果技术层全部通过而被驳回，就别再改 meta 标签了，问题在内容结构",
          "一个自查信号：把站点按类型统计页面数，如果「聚合/列表」类占比超过三成，风险就已经很高"
        ]
      },
      {
        "title": "二、四个高频成因，本站中了三个",
        "text": "把常见驳回原因按「改起来最划算」排序，会发现真正的病根往往只有一个：页面是生产的，不是写出来的。",
        "items": [
          "<strong>聚合页只是链接列表</strong>：几十上百条标题加一句摘要，读者点进去还是原文，这一页本身没有独立价值。本站 363 条热点曾经就是这个形态",
          "<strong>同类文章共用一套模板</strong>：结构一样、段落顺序一样、只是换了主体名称。单看每篇都通顺，合起来就是「批量生成」的典型特征",
          "<strong>缺少「只有作者能给的东西」</strong>：实测结果、踩坑记录、成本数字、失败方案。这些是改写不出来的部分，也是最容易被忽略的部分",
          "<strong>域名与流量基数</strong>：免费子域在信任评分上天然吃亏，加上新站没有外部引用，即使内容不差也容易被判低价值。这一条只能靠时间与真实引用解决"
        ]
      },
      {
        "title": "三、第一步：给全站内容做 A 到 D 分层",
        "text": "分层的目的不是给文章打分，而是决定「每一页该做什么动作」。四档对应四种处置，不要混着改。",
        "items": [
          "<strong>A 档 · 只有本站才有</strong>：含自己的实测、排错过程、具体版本与命令输出。处置：保留并加固，加来源与边界说明，作为内链的落点",
          "<strong>B 档 · 有增量的整理</strong>：基于官方文档，但补了适用场景、限制条件、选型建议。处置：保留，逐篇补「不适用的情况」与「验证方法」",
          "<strong>C 档 · 主体是链接的聚合</strong>：热点、榜单、导航型页面。处置：二选一——要么加判断（为什么值得看、影响谁、什么时候会变），要么收窄收录范围（只让最有价值的进索引）",
          "<strong>D 档 · 无独立价值</strong>：通稿改写、纯摘要、与已有文章高度重复。处置：合并进相邻主题或直接下线，并在 sitemap 里同步移除",
          "判定标准只有一个：把这篇的作者名遮住，读者还能不能判断「这是同一个人在长期跟进同一件事」"
        ]
      },
      {
        "title": "四、第二步：把聚合页从列表改成判断页",
        "text": "聚合页最容易救，也最容易被放弃。救的办法不是写更多条目，而是让它承担「筛选与解释」的职责——这恰恰是列表做不到的。",
        "items": [
          "每条至少补三样：影响谁、什么时候会变、现在该做什么。三样都写不出来，说明这条不该单独占一个位置",
          "按主题而不是按时间组织首屏：读者关心「我这类项目该注意什么」，不是「上周三发生了什么」",
          "给页面加一个明确的时效说明与更新方式，让读者知道它会不会被维护",
          "长期累积的旧条目做归档，不要全部堆在同一个可索引页面上",
          "如果一个页面 90% 的价值来自跳转，那它更适合做导航而不是内容页"
        ]
      },
      {
        "title": "五、第三步：给每篇文章补五样东西",
        "text": "这一步是「加固」，不是重写。五样东西加起来通常不到三百字，但它们决定了这篇能不能被当成经验而不是转述。",
        "code": "## 这篇的边界\n- 验证环境：Ubuntu 22.04 / p7zip 16.02 / 内核 5.15\n- 没验证：CentOS 7、容器内非 root 场景\n\n## 怎么复核我说的话\n1. 打开文首列的原始公告，确认版本号与日期\n2. 在自己机器上跑文中的检查命令，对照输出\n3. 结论不一致时，以官方公告为准并在联系页反馈\n\n## 更正记录\n- 2026-12-08 初版：补充 p7zip-project 17.01 的受影响说明",
        "language": "markdown",
        "items": [
          "<strong>作者与经历</strong>：谁写的、在什么环境里做的、为什么有资格写这个主题",
          "<strong>适用边界</strong>：验证过什么版本、没验证什么场景。这一条最能区分「实测」与「转述」",
          "<strong>验证方法</strong>：读者自己能跑的检查命令，让他不必只信你",
          "<strong>来源与日期</strong>：一手来源链接加发布时间，二手来源标注为二手",
          "<strong>更正记录</strong>：改过什么、什么时候改的。有更正记录的站点，可信度判断会完全不同"
        ]
      },
      {
        "title": "六、第四步：内链与导航做减法",
        "text": "内容多了之后，最容易被忽略的负面信号是「到处都通向到处」。读者点三下还在目录里，就不会再点第四下。",
        "items": [
          "每篇正文只保留三到五条真正相关的内链，其余从「相关阅读」里去掉",
          "导航项控制在七到八个，超出的收进下拉或页脚",
          "首页首屏回答一个问题：这个站是给谁、解决什么问题的。不要用六个卡片讲六个方向",
          "标签页与分类页要防止组合爆炸：几十个标签交叉生成的空页面，是典型的低价值页面来源",
          "给旧文章加「已过时」提示或跳转到新版，比留着让人误读更好"
        ]
      },
      {
        "title": "七、第五步：把四个信任页写实",
        "text": "关于、内容标准、联系、隐私这四页，很多站是模板抄来的。它们恰恰是审核与读者判断「这个站是否可信」的第一入口。",
        "items": [
          "<strong>关于</strong>：真实的人、真实的技术背景、为什么做这个站。不需要简历，但要能被验证",
          "<strong>内容标准</strong>：选题范围、来源优先级、什么情况不写、如何更正。写清楚「不做什么」比写「做什么」更有说服力",
          "<strong>联系</strong>：一个真的能收到并回复的渠道，写明回复时限",
          "<strong>隐私</strong>： cookies、统计工具、广告标识的真实使用情况，别照抄模板里根本不存在的第三方",
          "四页都要能被站内任一页面一步到达，通常放在页脚就够了"
        ]
      },
      {
        "title": "八、第六步：复审节奏，以及三件不要做的事",
        "text": "改造完成只是开始。审核看的是一个稳定运行的站点，而不是一次突击整改的结果。",
        "items": [
          "改完先提交 sitemap，让搜索引擎重新抓取；用站点地图报告确认收录变化，通常需要一到三个月",
          "这期间保持正常更新节奏（每周一到两篇即可），不要停更，也不要一天发二十篇",
          "再次申请复审前，确认没有大批页面处于「刚改一半」的状态",
          "<strong>不要做</strong>：为了凑字数给每篇灌水。字数不是评审指标，重复信息只会加重「低价值」判断",
          "<strong>不要做</strong>：买流量或互访。这类行为被识别后，影响远大于收益",
          "<strong>不要做</strong>：一次全站改版。结构剧变会让审核与搜索引擎都需要重新理解站点，等于把之前的积累清零",
          "如果两三轮之后仍未通过，务实地看：免费子域的信任基线、内容垂直度、真实外部引用，这三项里哪一项是根本瓶颈"
        ]
      }
    ]
  },
  {
    "id": "drupal-fail2install-kev-emergency-guide",
    "title": "Drupal Fail2Install 在野利用应急：install.php 暴露面盘点、升级顺序与 user 1 核查清单",
    "date": "2026-12-01",
    "category": "安全",
    "readTime": "11 分钟",
    "excerpt": "11 月 24 日 CISA 把 Drupal core 安装器漏洞 CVE-2026-132165（Fail2Install）列入 KEV：攻击者无需凭据，在特定条件下可借 install.php 对已运行的站点发起重装，导致站点接管或远程代码执行。Drupal 官方确认最早 11 月 19 日就有在野利用，11 月 25 日的后续公告又指出处于异常安装状态的站点打完补丁仍可能被接管。这篇按应急响应的顺序讲：确认暴露、升级或先封住安装器、核查 user 1 与日志、验证与复盘。所有操作仅限自有或授权站点。",
    "tags": [
      "Drupal",
      "Fail2Install",
      "CISA KEV",
      "应急响应",
      "CMS 安全",
      "漏洞修复"
    ],
    "featured": true,
    "intro": [
      "内容管理系统的安装器是「装完就该消失」的东西，但它默认一直留在代码目录里。Fail2Install 的问题正是出在这里：安装器在特定条件下会对一个已经上线的站点重新跑安装流程，而安装流程天然带着写配置、建连接、初始化管理员的高权限。",
      "这篇不讨论利用细节，只讲防守方在一周内该做什么：确认暴露面、决定升级还是先封路、核查是否已被接管、验证处置结果。"
    ],
    "audience": [
      "维护 Drupal 站点的建站团队与运维人员",
      "需要判断站点是否被接管的网络安全工程师",
      "替客户托管 Drupal、要出处置报告的集成商"
    ],
    "format": [
      "按「确认 → 封路 → 升级 → 核查 → 验证 → 复盘」组织，版本与评分取自 Drupal 官方公告、CISA KEV 与 NVD",
      "不提供利用步骤与工具，只讲防御侧动作"
    ],
    "roadmap": [
      "确认 Drupal 版本与安装器是否对外可达",
      "在 Web 服务器层拒绝 install.php",
      "备份后升级到修复版本并运行 update.php",
      "核查 user 1 的邮箱、密码与最近变更",
      "检查日志中的安装器访问与异常写入",
      "确认是否处于异常或不完整安装状态",
      "验证版本、封路规则与监控告警",
      "整理处置记录并复盘"
    ],
    "officialLinks": [
      {
        "label": "Drupal 安全公告 SA-CORE-2026-017",
        "url": "https://www.drupal.org/sa-core-2026-017",
        "note": "主漏洞 CVE-2026-132165、影响与修复版本、安装器加固说明"
      },
      {
        "label": "Drupal 安全公告 SA-CORE-2026-019",
        "url": "https://www.drupal.org/sa-core-2026-019",
        "note": "后续公告 CVE-2026-136716，补丁后仍可能被接管的安装状态"
      },
      {
        "label": "CISA KEV 目录",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "note": "收录日期 11 月 24 日、修复期限 11 月 27 日"
      },
      {
        "label": "NVD CVE-2026-132165",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-132165",
        "note": "CVSS 3.1 8.1 与影响范围"
      }
    ],
    "curatedLinks": [
      "主漏洞：CVE-2026-132165（Fail2Install），NVD CVSS 3.1 8.1，Drupal 自评 20/25，KEV 11 月 24 日收录、期限 11 月 27 日",
      "后续公告：SA-CORE-2026-019（CVE-2026-136716，21/25），异常或不完整安装状态的站点打完补丁仍可能被接管，修复 10.6.23 / 11.3.23 / 11.4.14",
      "影响范围：10.6.22 之前、11.0.0 至 11.3.22 之前、11.4.0 至 11.4.13 之前；Drupal 8、9、10.5 及以下、11.2 及以下已无安全维护",
      "在野利用：官方更新称最早 11 月 19 日 19:00 UTC 已出现在真实站点；漏洞由 Anthropic 的 OSS Scanner 发现",
      "处置原则：升级与封住安装器两件事都要做，并核查 user 1 是否被改"
    ],
    "downloadIdeas": [
      "做一张 Drupal 站点清单：域名、核心版本、安装器是否可达、user 1 邮箱、责任人",
      "准备一页应急处置记录模板：发现时间、封路时间、升级版本、核查结果、残留风险"
    ],
    "extraSections": [
      {
        "title": "一、这次到底发生了什么",
        "items": [
          "Drupal core 自带 install.php 用于安装，装完后这个文件默认仍留在代码目录里",
          "CVE-2026-132165：在特定条件下，攻击者无需凭据即可让安装器对一个已运行的站点重新走安装流程，结果是站点接管或远程代码执行",
          "NVD 评分 CVSS 3.1 8.1（AV:N/AC:H/PR:N/UI:N），攻击复杂度高但无需认证、影响完全；Drupal 自评 20/25 高危",
          "Drupal 公告标注为 E:Exploit，并在更新中写明最早 11 月 19 日 19:00 UTC 已有在野利用，比补丁发布只晚一天",
          "11 月 24 日进入 CISA KEV，修复期限 11 月 27 日；11 月 25 日 Drupal 再发 SA-CORE-2026-019，说明某些安装状态在打完补丁后仍可被接管",
          "同一个公告日还有一条 SA-CORE-2026-018（CVE-2026-132166）描述 gadget chain，本身不可直接利用，但会放大其他反序列化漏洞的后果"
        ]
      },
      {
        "title": "二、为什么安装器会在上线后还留着",
        "items": [
          "Drupal 的安装器是核心包的一部分，Composer 更新核心时会原样保留",
          "很多团队靠「没人知道这个地址」来保证安全，而 install.php 的路径是固定的、公开的",
          "安装流程需要写 settings.php、连接数据库、创建 user 1，这些都是最高权限的动作",
          "Web 服务器不能写 settings.php 时部分利用路径会被缓解，但这只是缓解，官方明确要求升级之外还要加固安装器",
          "处于「异常或不完整安装状态」的站点在界面上看不出来，这也是后续公告专门补一刀的原因"
        ]
      },
      {
        "title": "三、第一步：确认版本与安装器暴露",
        "items": [
          "核对核心版本：10.6.22、11.3.22、11.4.13 之前的版本都在影响范围；为稳妥可直接升到 10.6.23、11.3.23、11.4.14",
          "确认 Drupal 8、9、10.5 及以下、11.2 及以下这类已停止安全维护的站点，它们没有补丁，只能先封路再规划迁移",
          "从外部网络访问站点的 install.php 与 /core/install.php，看是否返回安装页面而不是 403 或 404",
          "把测试站、预发站、灾备站一并列入检查，这些环境往往没有 WAF 也没有人看日志",
          "把结果写进站点清单：受影响、已封路、已升级三种状态分开标注"
        ]
      },
      {
        "title": "四、第二步：先封路再升级",
        "items": [
          "封路是在 Web 服务器层直接拒绝 install.php 与 /core/install.php 的访问，对所有来源返回 403 或 404",
          "Nginx 用 location 匹配路径后 return 403；Apache 用 Files 或 LocationMatch 搭配 Require all denied",
          "如果站点前面有 CDN 或 WAF，同步加一条路径拦截规则，避免源站被直连绕过",
          "封路不需要停机，几分钟就能生效，是升级窗口排期前最有效的止损动作",
          "封路规则要进版本管理，避免下次改配置时被顺手删掉"
        ]
      },
      {
        "title": "五、第三步：升级与更新数据库",
        "items": [
          "升级前备份数据库与文件系统，确认回滚路径可用",
          "按 Drupal 官方的 Composer 流程更新核心到修复版本，不要跨大版本硬跳，11.2 及以下要先迁到受维护分支",
          "升级后运行 update.php 或 drush updb 更新数据库结构，德国 BSI 的通告特别强调这一步，否则修复不算完整",
          "在测试环境先跑一遍升级与 update.php，确认模块与自定义代码兼容后再上生产",
          "升级完成前保持封路规则，升级完成后再评估是否长期保留（建议保留）"
        ]
      },
      {
        "title": "六、第四步：核查 user 1 与日志",
        "items": [
          "user 1 是 Drupal 的超级用户，SA-CORE-2026-019 明确要求检查它：邮箱是否还是你控制的、最近是否被改过",
          "重置 user 1 的密码，并确认它的邮箱地址不是任何人都能注册的域名",
          "检查站点日志里对 install.php 与 /core/install.php 的访问记录，尤其是 11 月 18 日补丁发布之后、封路之前的时间段",
          "检查是否有非预期的管理员账户创建、角色权限变更、新安装的模块或被修改的 settings.php",
          "检查文件系统是否有安装器写入的新目录或配置文件",
          "发现可疑痕迹时先隔离取证，不要急着重装把现场清掉"
        ]
      },
      {
        "title": "七、第五步：处理后续公告里的安装状态问题",
        "items": [
          "SA-CORE-2026-019 说明：某些处于异常或不完整安装状态的站点，即使装了 2026-017 的补丁仍可能被接管，而且界面上看不出来",
          "应对方法是升到 10.6.23、11.3.23、11.4.14，并确保安装器已被封路；已封路的站点不受这条影响",
          "官方同时提醒：已经被入侵的站点可能不再处于那种异常状态，所以「看起来正常」不等于没被入侵",
          "如果站点在补丁发布后到封路前安装器一直可达，按「可能已被接管」处理，做完整的取证与凭据轮换",
          "把这次两条公告一起写进知识库，下次 Drupal 安装器相关更新时直接复用这套流程"
        ]
      },
      {
        "title": "八、第六步：验证处置是否到位",
        "items": [
          "确认核心版本号是修复版本，且 update.php 已执行",
          "从外网再次访问 install.php，确认被拒绝；用自有测试环境验证封路规则覆盖了两种路径写法",
          "确认 user 1 的邮箱与密码已更新，并记录操作人与时间",
          "确认日志监控覆盖安装器路径，有访问就告警",
          "确认站点清单里每个 Drupal 站点都有状态标注，没有「待确认」的遗漏"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "「我们的站点在 WAF 后面」：WAF 规则只能拦已知手法，封路与升级才是根本",
          "「settings.php 不可写所以没事」：官方只说部分路径被缓解，不是全部",
          "「打完补丁就好了」：后续公告证明安装状态问题会让补丁失效，必须封路并核查 user 1",
          "「测试站无所谓」：测试站往往权限更松、日志没人看，是进入生产网的跳板",
          "「先重装再说」：重装会清掉取证线索，应先确认是否被入侵再决定"
        ]
      },
      {
        "title": "十、复盘与记录",
        "items": [
          "记录从发现公告到封路、升级完成的时间，作为下次的基线",
          "把 install.php 的封路规则、升级与 update.php 的步骤整理成团队的标准操作",
          "复盘为什么安装器一直可达：是没人负责，还是不知道它存在",
          "把「安装类文件上线后必须封路」写进上线检查单，不止 Drupal",
          "关注 Drupal 安全公告 RSS，后续若再有相关更新，按同一套清单执行"
        ]
      }
    ]
  },
  {
    "id": "optimizely-supply-chain-csp-defense-guide",
    "title": "Optimizely 供应链事件复盘：第三方脚本治理、CSP 与令牌轮换的防线清单",
    "date": "2026-12-01",
    "category": "建站安全",
    "readTime": "12 分钟",
    "excerpt": "11 月 16 日，攻击者利用 Optimizely Web Experimentation 旧版免费试用的注册流程，把恶意脚本写进客户项目的自定义 JavaScript，再经 cdn.optimizely.com 下发到 178 家机构的网站访客浏览器；11 月 24 日 CVE-2026-132224 进入 CISA KEV。这篇站在「页面上挂着第三方脚本的网站」角度复盘：怎么盘点第三方脚本、CSP 怎么从小步收紧、SRI 与令牌轮换怎么做，以及事后如何判断自己的用户是否受影响。",
    "tags": [
      "Optimizely",
      "供应链攻击",
      "CSP",
      "第三方脚本",
      "前端安全",
      "CISA KEV"
    ],
    "featured": false,
    "intro": [
      "绝大多数网站都在页面里挂着一串第三方脚本：统计、A/B 测试、客服、营销自动化。它们和自家代码跑在同一个页面、拥有同样的权限，但部署路径完全不在你的掌控里。一旦供应商侧被入侵，恶意代码就会借着它的 CDN 送到你的用户面前。",
      "这篇以 Optimizely 事件为样本，讲清楚一条防线怎么搭：先知道页面上有谁，再用 CSP 划边界，最后把账户与令牌管起来。"
    ],
    "audience": [
      "负责网站前端与上线流程的开发者",
      "需要评估第三方脚本风险的安全工程师",
      "管理营销与统计工具账号的运营人员"
    ],
    "format": [
      "按「时间线 → 盘点 → CSP → SRI → 令牌 → 影响判断 → 变更管理」组织，事件事实取自厂商公告、NVD 与 CISA KEV",
      "不提供攻击复现方法，只讲防守侧的工程与流程动作"
    ],
    "roadmap": [
      "读厂商公告与 KEV 条目，确认事件窗口",
      "盘点页面上所有第三方脚本及其加载域",
      "用报告模式跑 CSP，收集违规再逐条收紧",
      "对自托管脚本加 SRI，对第三方脚本设域白名单",
      "轮换所有有写权限的用户与 API 令牌",
      "判断用户在事件窗口内输入的数据是否暴露",
      "把第三方脚本纳入变更管理与上线检查",
      "整理复盘记录"
    ],
    "officialLinks": [
      {
        "label": "Optimizely 事件说明",
        "url": "https://www.optimizely.com/field-notes/articles/web-experimentation-security-incident-update",
        "note": "厂商对事件、修复、影响范围与建议的公开说明"
      },
      {
        "label": "NVD CVE-2026-132224",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-132224",
        "note": "CVSS 4.0 7.1、CWE-642、纯托管服务"
      },
      {
        "label": "CISA KEV 目录",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "note": "11 月 24 日收录、期限 11 月 27 日"
      },
      {
        "label": "Report URI 的事件分析",
        "url": "https://blog.report-uri.com/worlds-largest-brands-infected-with-malware-via-optimizely/",
        "note": "感染片段统计、指标与时间线"
      }
    ],
    "curatedLinks": [
      "时间线：首个注入 11 月 16 日 04:21 UTC，23:11 UTC 全部确认清除；NVD 11 月 18 日发布，KEV 11 月 24 日收录",
      "规模：Report URI 抓取的 1,611 个片段中 188 个被感染，涉及 178 家机构；严格 CSP 的站点防护明显更好",
      "入口：旧版免费试用注册流程的处理缺陷，攻击者以客户身份修改项目自定义 JavaScript（projectJS）",
      "影响：在受影响站点自有表单输入银行卡信息的访客风险最高；iframe 内支付与 HttpOnly cookie 不受影响",
      "处置原则：检查自定义脚本、轮换所有有写权限的令牌、用 CSP 与 HttpOnly 把影响面压到最小"
    ],
    "downloadIdeas": [
      "做一张第三方脚本清单：域名、用途、负责人、加载方式、是否有 SRI、是否进 CSP 白名单",
      "准备一页第三方脚本上线检查单：变更来源、审批人、回滚方式、CSP 验证结果"
    ],
    "extraSections": [
      {
        "title": "一、事件时间线：十九个小时里发生了什么",
        "items": [
          "11 月 16 日 04:21 UTC，首批恶意代码出现在客户项目的自定义 JavaScript 中",
          "恶意代码从攻击者控制的服务器加载第二阶段脚本，随 cdn.optimizely.com 的资源下发到客户网站的访客浏览器",
          "厂商在数小时内封堵了有缺陷的注册路径、清除注入代码、终止活跃会话并吊销令牌",
          "23:11 UTC，Report URI 确认其抓取到的感染片段已全部清除，整个窗口不到十九个小时",
          "11 月 18 日 NVD 发布 CVE-2026-132224；11 月 24 日 CISA 将其列入 KEV，修复期限 11 月 27 日",
          "厂商请 Mandiant 做独立调查，最终报告预计数周后公布"
        ]
      },
      {
        "title": "二、为什么受影响的是访客而不是客户",
        "items": [
          "被攻破的是 Optimizely 平台上的账户注册流程，客户自己的服务器与代码没有被碰",
          "但 A/B 测试脚本的设计就是在客户页面上执行任意 JavaScript，所以注入的代码拥有与自家脚本同等的权限",
          "它能读取页面 DOM、读取非 HttpOnly 的 cookie、截屏，并替换或监听表单",
          "托管在 iframe 里的支付组件受同源策略保护，脚本碰不到；标记为 HttpOnly 的 cookie 脚本也读不到",
          "严格的 Content Security Policy 能阻止从非白名单域加载脚本，这是这次事件里少数几条真正起作用的防线"
        ]
      },
      {
        "title": "三、第一步：盘点页面上的第三方脚本",
        "items": [
          "用浏览器的开发者工具按域过滤网络请求，列出所有 script 标签与动态注入的脚本来源",
          "对每个脚本记录：用途、负责人、加载域、是否有子资源完整性校验、是否能移除",
          "区分「必需」与「惯性」：很多脚本早已没人看数据，却仍然在每个页面上跑",
          "检查营销与测试工具的自定义代码区，这次事件里被改的就是项目自定义 JavaScript",
          "把清单放进版本管理，脚本增删走评审，而不是谁想加就加"
        ]
      },
      {
        "title": "四、第二步：用 CSP 给脚本划边界",
        "items": [
          "先用 Content-Security-Policy-Report-Only 发一条只含 script-src 与 report-uri 的策略，跑一到两周收集违规报告",
          "根据报告把脚本来源收敛成白名单：自家域、CDN 域与少量必要的第三方域，其余一律不放行",
          "对自家内联脚本改为 nonce 或 hash 方案，逐步去掉 unsafe-inline；对第三方域避免用通配符",
          "内联事件处理器与 eval 类用法是收紧时最常见的阻力，先处理它们再谈全站生效",
          "报告模式验证无业务阻断后，把同一条策略切到强制模式，并保留报告以便持续发现新来源",
          "移动端与旧浏览器单独验证，CSP 不生效的环境要有降级认知"
        ]
      },
      {
        "title": "五、第三步：SRI 与脚本加载方式",
        "items": [
          "子资源完整性校验对自托管或同域的脚本最有用：文件被篡改时浏览器直接拒绝执行",
          "第三方脚本经常动态更新内容，SRI 哈希会失效，这类脚本更适合用 CSP 域白名单而非 SRI",
          "给脚本标签加上明确的加载方式：统计类可异步延迟加载，营销类可等用户交互后再注入",
          "减少「主脚本再拉一串子脚本」的链式加载，每一层都是新的信任面",
          "把 CSP 与 SRI 的验证结果写进上线检查单，任何脚本变更都要重新过一遍"
        ]
      },
      {
        "title": "六、第四步：账户与令牌轮换",
        "items": [
          "检查所有对第三方平台有写权限的用户账户与 API 令牌，尤其是能修改自定义脚本的权限",
          "全部轮换一遍，并改为最小权限：只给需要的人编辑权限，其余只读",
          "开启平台提供的登录保护与异地提醒，营销工具的账号往往是共享的，这是最大的缺口",
          "删除离职人员与旧集成的令牌，它们通常拥有比当前业务需要更高的权限",
          "把令牌轮换做成定期任务，而不是出事才做"
        ]
      },
      {
        "title": "七、第五步：判断用户数据是否受影响",
        "items": [
          "确认你的站点在事件窗口内是否加载了受影响的脚本，可以用 CDN 日志或页面快照反推",
          "如果站点自有表单在窗口期内收集过支付信息，按可能泄露处理，通知支付渠道并评估换卡流程",
          "iframe 内的托管支付与 HttpOnly cookie 不在影响范围内，可以据此缩小通知范围",
          "检查站点是否使用严格 CSP，若是，脚本大概率没有执行，但仍要核对报告",
          "把判断依据与结论记录下来，监管与客户问起时有据可查"
        ]
      },
      {
        "title": "八、第六步：把第三方脚本纳入变更管理",
        "items": [
          "第三方脚本的变更也是生产变更，走同样的审批与回滚流程",
          "为每个脚本准备「一键移除」方案：配置开关或标签管理器的发布开关",
          "与供应商约定安全通知渠道，确认你能第一时间收到事件通告",
          "定期做一次「第三方脚本断供演练」，验证移除某个脚本后页面功能是否正常",
          "把 CSP 报告纳入日常监控，异常的新来源就是最早的预警"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "「大厂供应商不会出事」：这次被攻破的正是成熟平台，供应链风险不看规模",
          "「我们的支付在 iframe 里所以没事」：支付只是影响之一，cookie 与表单同样敏感",
          "「上了 CSP 就安全」：写成 unsafe-inline 加通配符的 CSP 几乎等于没有",
          "「令牌在我们自己手里」：能改脚本的往往不止你们，共享账号与旧集成是盲区",
          "「事后没有异常就过去了」：恶意脚本的目标是访客，你们的日志里本来就不会有痕迹"
        ]
      },
      {
        "title": "十、复盘与记录",
        "items": [
          "把脚本清单、CSP 策略、令牌轮换记录归档，作为下一次供应商事件的模板",
          "复盘从看到新闻到确认自身影响用了多久，目标是当天给出结论",
          "评估是否需要把营销与测试类脚本移到沙箱化的 iframe 中运行",
          "把「新接第三方脚本必须过 CSP 与权限评审」写进团队规范",
          "关注 Mandiant 的最终报告与 KEV 更新，补充新的指标到监控里"
        ]
      }
    ]
  },
  {
    "id": "vercel-workflow-5-8-flags-billing-guide",
    "title": "Vercel 11 月末更新实战：Workflow SDK 5.8 升级、Flags 免密钥、Pro 构建计费与 PrivateLink",
    "date": "2026-12-01",
    "category": "云端部署",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 11 月 24 到 25 日连发七条变更：Workflow SDK 5.8 换新执行引擎（步间开销 p75 从 85ms 降到 7ms）、支持按需删除运行数据、Flags SDK 不再强制 FLAGS_SECRET、既有 Pro 团队的 Standard 构建改按分钟计费、Secure Compute 支持 AWS PrivateLink、AI Gateway 新增 Inkling 2 Mini 并开放给 agent 经 MCP 管理。这篇按「先看账单、再升级 SDK、最后改架构」的顺序，把每条变更对应到具体动作。",
    "tags": [
      "Vercel",
      "Workflow SDK",
      "Flags SDK",
      "AI Gateway",
      "PrivateLink",
      "成本优化"
    ],
    "featured": false,
    "intro": [
      "平台方的更新日志一次来七条，最常见的处理方式是全部收藏然后忘掉。但其中至少有一条会改变这个月的账单，有一条会让明年的合规审计好过很多，还有一条能让 agent 的回合快上一个数量级。",
      "这篇把 Vercel 11 月末的七条变更按影响分成三组：钱、升级、架构，每组给出能立刻执行的动作与验证方法。"
    ],
    "audience": [
      "在 Vercel 上部署应用的独立开发者与小团队",
      "负责云成本与合规的工程负责人",
      "用 Workflow SDK 或 AI Gateway 搭 agent 工作流的开发者"
    ],
    "format": [
      "按「账单 → SDK 升级 → 架构选项 → 验证」组织，所有数字取自 Vercel Changelog 原文",
      "每条变更配一个可以在当天完成的小动作，不追求一次全改"
    ],
    "roadmap": [
      "打开 Usage 页记录当前构建分钟基线",
      "升级 workflow 到 5.8.0 并确认步骤幂等",
      "用 deleteRuns 清理一次含敏感数据的旧运行",
      "评估 Flags SDK 是否切到托管密钥",
      "按需配置 Secure Compute 的 PrivateLink 端点",
      "用虚拟模型 ID 接入 Inkling 2 Mini",
      "逐项验证并记录",
      "整理变更记录"
    ],
    "officialLinks": [
      {
        "label": "Workflow SDK 5.8 新引擎",
        "url": "https://vercel.com/changelog/workflows-speculative-execution",
        "note": "基准数据、升级方式与 WORKFLOW_SPEC_VERSION 说明"
      },
      {
        "label": "按需删除运行数据",
        "url": "https://vercel.com/changelog/delete-run-data-workflow-sdk",
        "note": "deleteRuns 接口、CLI 与保留策略的分工"
      },
      {
        "label": "Flags SDK 无需 FLAGS_SECRET",
        "url": "https://vercel.com/changelog/flags-sdk-now-works-on-vercel-without-flags-secret",
        "note": "迁移条件与预计算的例外"
      },
      {
        "label": "既有 Pro 团队构建计费",
        "url": "https://vercel.com/changelog/standard-builds-for-existing-pro-teams-have-moved-to-usage-based-billing",
        "note": "每分钟 0.014 美元与用量额度"
      },
      {
        "label": "Secure Compute 支持 AWS PrivateLink",
        "url": "https://vercel.com/changelog/aws-privatelink-endpoints-are-now-available-on-secure-compute",
        "note": "配置入口与定价"
      },
      {
        "label": "Inkling 2 Mini 上线 AI Gateway",
        "url": "https://vercel.com/changelog/inkling-2-mini-now-available-on-ai-gateway",
        "note": "参数规模、上下文与调用方式"
      },
      {
        "label": "agent 经 Vercel MCP 管理 AI Gateway",
        "url": "https://vercel.com/changelog/agents-can-now-manage-ai-gateway-through-vercel-mcp",
        "note": "虚拟模型、路由规则与预算"
      }
    ],
    "curatedLinks": [
      "Workflow SDK 5.8：步间开销 p75 85ms 降到 7ms，256 步扇出的步外函数时间 1,446 秒降到 105 秒；旧运行继续在旧版本上跑完",
      "运行数据删除：删除输入、输出、hook 载荷与错误轨迹，保留元数据；只对已完成的运行生效，需 5.7.0 以上",
      "Flags SDK 4.5.0：已有项目只要环境变量还在就按旧方式工作；不带密钥的预计算编码只在创建它的部署中有效",
      "Pro 构建计费：Standard 构建每分钟 0.014 美元，月度用量额度可抵扣，对团队内所有项目生效",
      "PrivateLink 定价：每个网络含 1 个端点，额外每个每月 30 美元，传输每 GB 0.04 美元"
    ],
    "downloadIdeas": [
      "做一张 Vercel 月成本拆解表：函数、构建、带宽、PrivateLink 端点与流量分别列",
      "准备一页 Workflow 升级检查单：版本、幂等性、重试语义、回滚开关 WORKFLOW_SPEC_VERSION=8"
    ],
    "extraSections": [
      {
        "title": "一、七条变更一句话各是什么",
        "items": [
          "Workflow SDK 5.8 换新引擎，步间延迟降一个数量级，agent 回合更快、算力更省",
          "Workflow SDK 支持按需删除运行数据，输入输出与错误轨迹一次清掉，元数据保留",
          "Flags SDK 4.5.0 在 Vercel 上不再需要 FLAGS_SECRET，发现、覆盖与预计算改用平台托管密钥",
          "既有 Pro 团队不再包含 Standard 构建位，Standard 构建按每分钟 0.014 美元计费",
          "Secure Compute 可以在仪表盘直接管理 AWS PrivateLink 端点，Functions 与 Sandbox 走私有网络",
          "AI Gateway 新增 Thinking Machines 的 Inkling 2 Mini，26.4B 总参数、1M 上下文",
          "agent 可以经 Vercel MCP 管理 AI Gateway 的虚拟模型、路由规则与支出预算"
        ]
      },
      {
        "title": "二、先看账单：Pro 构建计费怎么算",
        "items": [
          "打开团队的 Usage 页，找到构建部分，记录过去一个月的 Standard 构建分钟数",
          "用分钟数乘以 0.014 美元得到新增成本，再看月度用量额度能抵扣多少",
          "这是 11 月 17 日「新建团队不再赠送构建位」的延伸，老团队现在也纳入同一套计费",
          "降本的三条路：给 monorepo 加构建缓存、关掉非必要分支的预览部署、把重构建拆成并行任务",
          "设置预算告警，构建分钟是最容易被忽视的线性增长项"
        ]
      },
      {
        "title": "三、Workflow SDK 5.8 升级步骤",
        "items": [
          "确认当前版本：4.x 要先按官方升级指南升到 5，5.x 直接升到 5.8.0",
          "升级前检查每个步骤的幂等性，新引擎的推测执行会放大不幂等步骤的副作用",
          "升级后新建的运行默认走新引擎，已启动的旧运行会安全地在旧版本上跑完，不需要停机",
          "想暂时保留旧引擎，设置环境变量 WORKFLOW_SPEC_VERSION=8",
          "用官方基准里的三个场景自测：多步串行、大规模扇出、五回合 agent 循环，对比升级前后的耗时与函数时间",
          "关注恢复时延：空闲 1 秒后恢复从 425ms 降到 184ms，对交互式 agent 的体感影响明显"
        ]
      },
      {
        "title": "四、运行数据删除与保留策略的分工",
        "items": [
          "按需删除解决的是「这一批运行的载荷现在就要清」：合规请求、用户删除权、误传的敏感数据",
          "删除范围是输入、输出、hook 载荷与错误轨迹，运行本身仍可在可观测性里看到",
          "三种入口：仪表盘、CLI 的 workflow delete 命令、代码里的 getRun(runId).delete() 或 deleteRuns 批量最多 100 个",
          "进行中的运行会被跳过并继续执行，不要指望用它来中断任务",
          "想在运行结束后自动清除载荷，用保留策略，而不是写定时任务去删"
        ]
      },
      {
        "title": "五、Flags SDK 免密钥迁移的三个坑",
        "items": [
          "坑一：升级到 4.5.0 不等于自动切换，只要环境变量还在或代码里显式传了密钥，就还是旧方式",
          "坑二：不带密钥生成的预计算编码只在创建它的那个部署中有效，需要跨部署的预计算或预构建部署仍要用密钥",
          "坑三：用了构建缓存的要按预计算文档调整配置，否则开关值会被缓存成旧状态",
          "只给预计算用密钥的场景，可以单独设置 FLAGS_PRECOMPUTE_SECRET，其他功能继续用托管密钥",
          "本地开发用 vercel env pull 拉取系统环境变量，不要把生产密钥复制到本地"
        ]
      },
      {
        "title": "六、PrivateLink：什么时候值得开",
        "items": [
          "适用场景：Functions、Sandbox 或 builds 需要访问 RDS、Aurora、Redshift、Snowflake、MongoDB Atlas 或 NLB 后的内部服务，且不想走公网",
          "前提是后端已经作为 AWS PrivateLink 端点服务发布，Vercel 这边只是消费方",
          "端点位于团队的专用 VPC、使用该网络的 AWS 区域，由已连接的项目环境共享，不需要每个项目配一次",
          "入口在 Team Settings → Networking → Secure Compute 网络 → PrivateLink 标签 → Add Endpoint",
          "算成本：每个网络含 1 个端点，额外每个每月 30 美元，传输每 GB 0.04 美元，跨区流量要单独评估",
          "这是 Enterprise 套餐 Secure Compute 的能力，其他套餐先看是否有替代方案"
        ]
      },
      {
        "title": "七、AI Gateway：虚拟模型与 Inkling 2 Mini 的用法",
        "items": [
          "虚拟模型是保存好设置的模型 ID，客户端只认这个 ID，换模型或改零数据保留等设置不必改客户端或重新部署",
          "通过 Vercel MCP 可以让 agent 用自然语言创建虚拟模型、配置团队级路由规则、设置团队与项目的支出预算",
          " Inkling 2 Mini 的模型名是 thinkingmachines/inkling-2-mini，每 token 激活 3.4B 参数，1M 上下文，推理强度从 none 到 max 可调",
          "它最擅长长时间运行的 agent 任务，适合放在需要长会话、长文档但又对成本敏感的环节",
          "要在 Claude Code、Codex、Cursor 里用，安装最新 Vercel CLI 后运行 npx vercel ai-gateway setup 再选择模型",
          "AI Gateway 按供应商原价透传、不收平台费，BYOK 请求也一样"
        ]
      },
      {
        "title": "八、验证清单：升级后逐项确认",
        "items": [
          "Usage 页能看到 Standard 构建分钟的明细，预算告警已开启",
          "新运行的步间开销明显下降，旧运行正常跑完没有报错",
          "用 deleteRuns 删一个测试运行，确认可观测性里元数据仍在、载荷已清",
          "Flags Explorer 在没有 FLAGS_SECRET 的预览部署上能正常发现与覆盖开关",
          "PrivateLink 端点状态为可用，函数能连到私有数据库",
          "虚拟模型 ID 在客户端可调用，预算上限已设置"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "「升级 SDK 就能拿到所有提升」：不幂等的步骤在新引擎下风险更高，先改代码再升级",
          "「删了运行数据就等于删了记录」：元数据会保留，合规口径要写清楚",
          "「Flags 不需要密钥了就把环境变量删掉」：需要跨部署的预计算会失效，先看文档",
          "「PrivateLink 是免费的」：端点与流量都计费，跨区尤其贵",
          "「构建计费只影响新团队」：这次覆盖的就是既有 Pro 团队"
        ]
      },
      {
        "title": "十、复盘与记录",
        "items": [
          "把七条变更按「已处理、待排期、不适用」三类记入团队的变更日志",
          "记录升级前后的耗时与函数时间，作为下次平台更新的对比基线",
          "把运行数据删除与保留策略的分工写进数据治理文档",
          "评估 PrivateLink 的成本与收益，列出去留的判断依据",
          "关注 Vercel Changelog 的后续条目，新引擎与 Flags 托管密钥可能还有补充说明"
        ]
      }
    ]
  },
  {
    "id": "github-december-2026-deadlines-checklist",
    "title": "GitHub 12 月生效变更清单：通知迁移、用量报表、pull_request_target 拦截、模型下线与 OAuth 回调",
    "date": "2026-12-01",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "GitHub 在 12 月有一串集中生效的变更：12 月 1 日通知逻辑分批迁移与用量报表新增 user_id 列，12 月 2 日公开仓库默认拦截 pull_request_target，12 月 14 日六个 Copilot 模型下线，12 月 30 日代码评审计费默认改到组织；再往前还有 2027 年 2 月 1 日 OAuth 回调禁 fragment 与 VS Code 移除 Local harness。这篇按日期排成一张检查清单，每项给出判断是否受影响的方法与对应动作。",
    "tags": [
      "GitHub",
      "GitHub Actions",
      "Copilot",
      "Deprecation",
      "变更管理",
      "OAuth"
    ],
    "featured": false,
    "intro": [
      "平台变更最贵的不是改代码，而是不知道它已经发生：按列位置解析的报表突然错位、依赖某个触发器的工作流悄悄失败、写死模型名的脚本一夜之间报错。这些在变更日志里都提前几个月写得清清楚楚。",
      "这篇把 GitHub 12 月前后集中生效的变更按日期排好，每一项都回答三个问题：我受不受影响、怎么判断、做什么。"
    ],
    "audience": [
      "维护公开仓库与 GitHub Actions 工作流的开源维护者",
      "用 Copilot 做日常开发的个人与团队管理员",
      "依赖 GitHub 用量报表或 OAuth 登录做内部系统的工程师"
    ],
    "format": [
      "按生效日期排列，每项给出判断方法与动作，所有日期与规则取自 GitHub Changelog 原文",
      "只列已经公告的变更，不做推测；未公告具体日期的标注「另行通知」"
    ],
    "roadmap": [
      "列出自己负责的公开仓库与工作流",
      "在 Insights 查会被拦截的 pull_request_target 运行",
      "检查用量报表脚本是否按列名取值",
      "检查通知过滤规则对 reason 字段的依赖",
      "清理写死模型名的脚本与配置",
      "确认 Copilot 代码评审计费方式已显式选择",
      "排查 GitHub App 与 OAuth App 的回调地址",
      "把 2027 年 2 月的两项写入日历"
    ],
    "officialLinks": [
      {
        "label": "通知行为变更（12 月 1 日起）",
        "url": "https://github.blog/changelog/2026-11-24-more-predictable-notifications-on-github-com/",
        "note": "分批迁移、订阅规则与通知原因优先级"
      },
      {
        "label": "用量报表新增 user_id 列（12 月 1 日起）",
        "url": "https://github.blog/changelog/2026-11-23-usage-reports-will-include-a-user-id-column-starting-december-1/",
        "note": "涉及的三类报表与列位移说明"
      },
      {
        "label": "pull_request_target 默认拦截（12 月 2 日起）",
        "url": "https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2/",
        "note": "范围、brownout 与准备步骤"
      },
      {
        "label": "Copilot 模型 12 月 14 日下线",
        "url": "https://github.blog/changelog/2026-11-13-upcoming-deprecation-of-selected-github-copilot-models-in-december/",
        "note": "六个模型与建议替代"
      },
      {
        "label": "代码评审计费默认改到组织（12 月 30 日起）",
        "url": "https://github.blog/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/",
        "note": "适用对象与例外"
      },
      {
        "label": "OAuth 回调禁 fragment（2027 年 2 月 1 日起）",
        "url": "https://github.blog/changelog/2026-11-30-deprecating-redirect-uri-fragments-for-oauth-and-github-apps/",
        "note": "RFC 6749 合规与排查方法"
      },
      {
        "label": "VS Code 移除 Local harness（2027 年 2 月）",
        "url": "https://github.blog/changelog/2026-11-16-vs-code-retires-the-local-harness-in-february-2027/",
        "note": "迁移步骤与管理员例外"
      }
    ],
    "curatedLinks": [
      "12 月 1 日：通知逻辑用约一周分批迁移，常规操作不再自动重订阅；用量报表 username 右侧新增 user_id，之后所有列右移一位",
      "12 月 2 日：公开仓库默认拦截 pull_request_target，私有与内部仓库、GHES 不受影响；事件策略可按工作流文件精确放行",
      "12 月 14 日：Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6、Kimi K3 在全部 Copilot 体验中下线",
      "12 月 30 日：未选择代码评审计费方式的组织统一计到组织账，未启用付费用量等情况自动设为 Member",
      "2027 年 2 月 1 日：带 fragment 的 redirect_uri 被拒绝；2 月内 VS Code 移除 Local harness，临时例外设置一并失效"
    ],
    "downloadIdeas": [
      "做一张「GitHub 变更日历」：日期、变更、是否受影响、动作、负责人",
      "准备一页报表解析改造清单：涉及报表、解析方式、是否按列名取值、校验规则"
    ],
    "extraSections": [
      {
        "title": "一、把日期排成时间线",
        "items": [
          "12 月 1 日：通知逻辑开始分批迁移；用量报表新增 user_id 列",
          "12 月 2 日：公开仓库默认拦截 pull_request_target 事件",
          "12 月 8 日：Dependabot 对过去一年无活动的仓库暂停告警（归档不删除）；Actions 结束 ARM32 Linux 与 Windows 作业支持",
          "12 月 14 日：六个 Copilot 模型在全部体验中下线",
          "12 月 30 日：未显式选择代码评审计费方式的组织，评审统一计到组织账",
          "2027 年 1 月：以上线后的实际表现为准，复查 12 月的改动是否产生副作用",
          "2027 年 2 月 1 日：GitHub 拒绝带 fragment 的 OAuth redirect_uri；同月 VS Code 移除 Local harness"
        ]
      },
      {
        "title": "二、12 月 1 日：通知迁移与用量报表列",
        "items": [
          "通知：手动取消订阅后，评论、提交评审、改变线程状态、合并队列活动不再把你重新订阅，只有被提及、被指派、被请求评审才会",
          "Subscriptions 页面只列手动订阅的线程，其余到收件箱管理；收件箱与邮件页脚的原因改为固定优先级：提及、团队提及、指派、请求评审、评论、手动、作者、状态变更、订阅",
          "迁移用约一周分批进行，不同用户可能看到不同表现，不需要手动操作",
          "用量报表：包含 username 列的详细用量、AI 用量、高级请求用量报表（含 REST API 导出）在 username 右侧新增 user_id，之后所有列右移一位，汇总报表不变",
          "按列位置解析的脚本会直接错位；改成按表头名称取值，并在解析后校验列数与关键字段"
        ]
      },
      {
        "title": "三、12 月 2 日：pull_request_target 默认拦截",
        "items": [
          "原因：pull_request_target 运行在 base 仓库上下文中并持有其 secrets，若执行来自 fork 的代码就会泄露密钥，Pwn Request 类攻击是 Actions 中最常被利用的问题之一",
          "范围：github.com 的 Free、Team、Enterprise Cloud 公开仓库，且只影响没有自建事件策略的仓库；私有、内部仓库与 GHES 不受影响",
          "默认规则先以评估模式运行，Insights 里能看到哪些运行会被拦截；11 月 9 日与 16 日 16:00–18:00 UTC 的两次 brownout 已经验证过一轮",
          "多数场景改用 pull_request：只读 GITHUB_TOKEN、fork 需审批、运行合并分支，不需要 secrets",
          "确实需要 base 上下文的（打标签、带凭据的状态上报）在事件策略里按工作流文件精确放行，保持最小权限，不检出或执行来自 fork 的代码",
          "不要为了让面板变绿而全局放行，这等于把默认保护关掉"
        ]
      },
      {
        "title": "四、12 月 14 日：六个 Copilot 模型下线",
        "items": [
          "下线清单与建议替代：Claude Fable 5 换 Fable 5.2，Claude Haiku 4.5 换 Haiku 5.5，Gemini 3.8 Flash 换 Gemini 4 Hydrogen，Gemini 4 Argon 换 Gemini 4 Carbon，Grok 4.6 换 Grok 4.7，Kimi K3 替代待公布",
          "范围是全部 Copilot 体验：Chat、内联编辑、ask 与 agent 模式、代码补全",
          "Claude Haiku 4.5 对个人年度订阅用户继续可用，不在此次下线范围内",
          "默认模型启用下，Enterprise 与 Business 用户的替代模型自动启用，除非管理员关闭了全局默认或显式禁用",
          "写死模型名的脚本、agent 配置与 IDE 设置要改成「跟随最新」或启动时读取可用模型列表",
          "11 月 30 日 Claude Opus 4.8 (fast) 已经因 Anthropic 结束访问而单独下线，原理相同，可以一起处理"
        ]
      },
      {
        "title": "五、12 月 30 日：代码评审计费归属",
        "items": [
          "如果组织或企业没有为持有 Copilot 许可证的成员选择代码评审计费方式，评审将计到拥有仓库的组织账上，而不是消耗成员个人额度",
          "适用 Copilot Business 与 Copilot Enterprise；已选择 Member 或 Organization 的保持原设置",
          "未启用 AI Credits 付费用量、存在账单锁定或没有可计费客户的账号会被自动设为 Member",
          "组织计费需要启用 AI Credits 付费用量，可能提高组织支出，要提前和财务对口径",
          "企业统一管理时由企业所有者做选择，组织层面的设置会被覆盖"
        ]
      },
      {
        "title": "六、2027 年 2 月 1 日：OAuth 回调禁 fragment",
        "items": [
          "GitHub 将拒绝 redirect_uri 中含 URL fragment（# 及之后）的授权请求，GitHub App 与 OAuth App 都受影响",
          "带 fragment 的回调地址不在 OAuth 2.0 规范（RFC 6749 第 3.1.2.3 节）内，且 fragment 可能被用来截获授权码或令牌",
          "强制执行后不能再注册或使用带 fragment 的 redirect URI；此前应用设置页会显示警告，登录用户会看到提示",
          "排查方法：逐个打开 App 设置，看 Callback URL 是否含 #；测试环境与旧集成最容易漏",
          "改法：回调地址只留路径，把状态放进 state 参数，由后端再重定向到前端路由",
          "适用于 github.com 的 Free、Team 与 Enterprise Cloud，不适用于 GHES"
        ]
      },
      {
        "title": "七、2027 年 2 月：VS Code 移除 Local harness",
        "items": [
          "VS Code 1.146 已弃用 Copilot agent 会话的 Local harness，2027 年 2 月移除；替代的 Microsoft Copilot harness 自 1.143 起为新会话默认",
          "Copilot harness 与 Copilot CLI、GitHub Copilot app 共享运行时，支持 Fusion 选模型、辅助权限、connectors 与 canvases，管理员可强制运行时权限与沙箱",
          "文件不会上云，Copilot Free 等套餐继续可用，但新功能只进 Copilot harness",
          "要做的事：新建会话时在 Session Target 选 Copilot；2 月前检查自定义项兼容性，切换不会自动转换所有自定义",
          "管理员检查 vscode.temporaryDefaultToLocalHarness 例外，该设置会随 Local harness 一起移除，保留它没用",
          "自己接本地模型或 BYOK 的工作流要尽早验证，官方指引没给出无 GitHub 登录场景的稳定路径"
        ]
      },
      {
        "title": "八、一张可执行的检查清单",
        "items": [
          "今天：在 Insights 查公开仓库会被拦截的 pull_request_target 运行，决定改触发器还是写放行策略",
          "今天：跑一遍用量报表解析脚本，确认按列名取值并校验列数",
          "本周：检查收件箱过滤器、邮件规则与脚本对通知 reason 的依赖，改为按事件与仓库组合匹配",
          "本周：全局搜索写死的模型名，改成跟随最新或动态读取",
          "12 月 30 日前：在组织设置里显式选择代码评审计费方式，并核对预算",
          "12 月内：逐个排查 GitHub App 与 OAuth App 的回调地址，去掉 fragment",
          "12 月内：把日常 Copilot 任务切到 Copilot harness 跑一遍，记录阻断点",
          "把以上事项按负责人写进日历，设好提醒"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "「我们是私有仓库，不受影响」：通知迁移、报表列、模型下线与计费变更不分公开私有",
          "「brownout 过了没事就行」：brownout 只覆盖两个两小时窗口，评估模式下的警告容易被忽略",
          "「模型下线会自动换成替代」：只在默认模型启用策略下自动，写死模型名的脚本仍会失败",
          "「回调地址是我自己填的，肯定没问题」：很多 fragment 是前端路由库自动加的，要实际看设置页",
          "「计费默认改到组织更省事」：它只是换了付款方，成本还在，而且需要先启用付费用量"
        ]
      },
      {
        "title": "十、复盘与记录",
        "items": [
          "把每一项的判断结论与动作记入变更日历，包括「不适用」的结论",
          "记录受影响的工作流、脚本与配置，形成团队的平台变更清单",
          "复盘从公告到处理的平均时长，目标是公告当天就能给出是否受影响的判断",
          "把「按名称取值、不写死模型名、回调不带 fragment」写进团队规范",
          "订阅 GitHub Changelog 与 Vercel Changelog 的 RSS，每月固定过一遍 Retired 类目"
        ]
      }
    ]
  },
  {
    "id": "guokao-kaohou-shengkao-jieti-qingdan",
    "title": "国考考后到省考考前：1 月查成绩、面试准备与 12 月 6 日省考最后五天的两条线",
    "date": "2026-12-01",
    "category": "考公",
    "readTime": "9 分钟",
    "excerpt": "2027 国考公共科目笔试 11 月 29 日已结束，官方公告写明 2027 年 1 月登录专题网站查询笔试成绩与合格分数线，具体时间另行通知；广东省考准考证 12 月 2 日 9:00 开放下载，笔试 12 月 6 日举行。这篇把接下来一个月拆成两条线：国考线等成绩、备面试、保管好准考证号；省考线打印准考证、踩点、按 14:00 行测与 16:15 申论的时段调整作息。",
    "tags": [
      "国考",
      "广东省考",
      "成绩查询",
      "面试准备",
      "准考证",
      "考前冲刺"
    ],
    "featured": false,
    "intro": [
      "国考笔试结束的那天下午，很多人会有一种「终于结束了」的松弛感，但对同时报了省考的人来说，五天后就是第二场。两条线并行时最怕的不是累，而是把两条线的事情混在一起做。",
      "这篇按时间顺序拆成国考线与省考线：国考线在成绩出来前能做的准备其实不多但很关键，省考线则是一份考前五天的执行清单。"
    ],
    "audience": [
      "同时报考 2027 国考与广东省考的考生",
      "国考结束后想提前了解面试与后续流程的人",
      "需要在五天内安排准考证、踩点与冲刺节奏的省考考生"
    ],
    "format": [
      "所有时间与规则取自国家公务员局公告、广东官方入口与央视新闻转载的考前提醒，未公布的事项标注「另行通知」",
      "按两条时间线组织，每条给出当天就能做的动作，不写空泛的心态建议"
    ],
    "roadmap": [
      "保存好国考准考证号与身份证信息",
      "确认省考准考证下载入口与时间",
      "12 月 2 日下载并打印多份准考证",
      "核对考点、规划路线并踩点",
      "按行测与申论的考试时段调整作息",
      "整理两条线的时间表与提醒",
      "国考线准备面试的通用材料",
      "考后复盘"
    ],
    "officialLinks": [
      {
        "label": "国家公务员局 2027 年度考试录用公务员专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "成绩查询、合格分数线与后续公告的发布入口"
      },
      {
        "label": "广东省公务员考试录用管理系统",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "准考证下载与成绩查询"
      },
      {
        "label": "广东人事考试网",
        "url": "https://rsks.gd.gov.cn/",
        "note": "省考公告与考务安排"
      },
      {
        "label": "广东组织工作网",
        "url": "https://www.gdzz.gov.cn/",
        "note": "招录公告与政策文件"
      }
    ],
    "curatedLinks": [
      "国考成绩：2027 年 1 月登录专题网站查询笔试成绩与合格分数线，具体时间另行通知；需要身份证号与准考证号",
      "成绩合成：一般职位行测、申论各占 50%；公安类 40%、30%、30%；金融监管与证监会 25%、25%、50%；非通用语 25%、25%、50%",
      "成绩单：本次考试不下发成绩单，确需证明的可在 2027 年 2 月 28 日前向省级考试机构申请",
      "省考：准考证 12 月 2 日 9:00 开放下载；笔试 12 月 6 日，行测 14:00–15:30，申论 16:15–18:45，招录 10293 名",
      "国考规模：2027 年度计划招录 3.57 万人，较上年度减少约 2400 人，2.69 万个计划补充到县区级及以下"
    ],
    "downloadIdeas": [
      "做一张两条线时间表：国考查成绩、面试准备节点与省考准考证、踩点、笔试时间并列",
      "准备一份考前物品清单：准考证多份、身份证、文具、路线截图、考点注意事项"
    ],
    "extraSections": [
      {
        "title": "一、两条时间线：国考线与省考线",
        "items": [
          "国考线：11 月 29 日公共科目笔试已结束，2027 年 1 月查成绩与合格分数线，面试、体检、考察由各招录机关按公告安排",
          "省考线：12 月 2 日 9:00 开放准考证下载，12 月 6 日笔试，行测 14:00–15:30、申论 16:15–18:45",
          "两条线在 12 月的第一周完全重叠：省考冲刺的同时，国考线能做的只有保存信息与准备通用材料",
          "把两条线写在同一张时间表上，比记在脑子里可靠得多",
          "国考面试的具体时间以专题网站与招录机关通知为准，公告里没有给出月份"
        ]
      },
      {
        "title": "二、国考线：查成绩前要准备什么",
        "items": [
          "保存好准考证号与身份证信息，查成绩需要这两项；准考证电子版也留一份",
          "记下专题网站地址 bm.scs.gov.cn/kl2027，1 月的成绩查询与合格分数线都从这里进入",
          "了解合成规则：一般职位行测与申论各占 50%；公安机关人民警察职位按 40%、30%、30% 合成行测、申论与专业科目",
          "金融监管总局、证监会职位按行测 25%、申论 25%、专业科目 50% 合成；8 个非通用语职位的外语水平测试占 50%",
          "本次考试不下发成绩单，确实需要成绩证明的，可在 2027 年 2 月 28 日前向省级考试机构申请",
          "关注专题网站的通知，具体查分时间「另行通知」，不要相信任何预测日期"
        ]
      },
      {
        "title": "三、国考线：成绩出来后的三种情况",
        "items": [
          "超过合格分数线且排名靠前：按招录机关通知进入面试，准备资格复审材料",
          "过了分数线但排名不理想：关注调剂公告，国考通常会在成绩公布后发布调剂职位",
          "未过分数线：把重心完全转到省考线，国考线的材料留到下一年复用",
          "合格分数线由中央公务员主管部门确定，对西部地区、艰苦边远地区、基层职位与特殊专业职位会适当倾斜",
          "无论哪种情况，成绩公布当天先截图保存，避免后续查询通道变化"
        ]
      },
      {
        "title": "四、国考线：面试的通用准备",
        "items": [
          "面试由各招录机关组织，形式、时间与地点以招录机关公告为准，公告里只写「另行通知」",
          "可以提前准备的是通用材料：学历学位证书、报名时填写的经历证明、获奖与资格证书",
          "面试考察的核心是表达与逻辑，日常练习可以用省考申论的答题思路做口头复述",
          "不要因为等成绩而中断练习，省考结束后再启动会更从容",
          "留意招录机关的电话与短信，保持报名时填写的手机号畅通"
        ]
      },
      {
        "title": "五、省考线：12 月 2 日起打印准考证",
        "items": [
          "12 月 2 日 9:00 起登录广东省公务员考试录用管理系统下载准考证，不要拖到最后一天",
          "打印至少三份：一份随身、一份放包里、一份放家里，并保存 PDF 版本",
          "核对准考证上的考点名称、地址、考场号与座位号，有疑问立即联系考务部门",
          "仔细阅读准考证上的考场规则与注意事项，入场时间等要求以准考证为准",
          "把考点地址复制到地图里看路线，提前判断需要多长时间",
          "顺手核对身份证是否在有效期内，临期证件尽早补办"
        ]
      },
      {
        "title": "六、省考线：考前五天的复盘节奏",
        "items": [
          "12 月 2 日：下载准考证、核对信息、规划路线",
          "12 月 3 日：按模块整理错题，只看高频易错点，不再开新题",
          "12 月 4 日：行测做一套完整限时练习，按 14:00–15:30 的时段进行",
          "12 月 5 日：申论做一套限时练习，按 16:15–18:45 的时段进行，并到大纲级的复盘",
          "考前一晚：准备物品、早点休息，不再刷题",
          "每天的复盘只记三件事：错因、时间分配、明天要改的一个动作"
        ]
      },
      {
        "title": "七、省考线：12 月 6 日当天的时段安排",
        "items": [
          "上午：留足到达考点的时间，提前到场熟悉环境，避免临考奔跑",
          "14:00–15:30 行测：先做有把握的模块，数量关系一类难题果断跳过，留出涂卡时间",
          "15:30–16:15 的间隙：休息、补水、不要再对答案",
          "16:15–18:45 申论：先花几分钟通读材料与题目，再分配写作时间，留出检查",
          "考试结束后不讨论答案，把注意力放到下一条线上",
          "具体入场与离场规则以准考证为准，不同考点可能不同"
        ]
      },
      {
        "title": "八、两条线并行时的精力分配",
        "items": [
          "12 月 6 日之前，省考线优先，国考线只做「保存信息」这类零成本动作",
          "12 月 6 日之后到 1 月成绩公布前，把面试通用材料准备好，同时休息调整",
          "1 月成绩公布后，根据结果重新分配：进面则面试优先，否则全力省考后续环节",
          "两条线的复习内容有重叠：申论的答题结构与面试的表达逻辑可以互相迁移",
          "给自己留出至少两天的完全休息，连续作战的边际收益下降很快"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "「准考证明天再打」：下载通道开放首日与最后一天最容易拥堵，首日就打",
          "「国考考完就等成绩」：面试材料可以提前准备，成绩公布后再准备会很仓促",
          "「省考只考行测」：申论 16:15 开始，作息要按下午的时段调整",
          "「考完对答案」：对答案不影响成绩，只会影响下一场的心态",
          "「查分时间网上有预测」：公告写的是另行通知，只认专题网站"
        ]
      },
      {
        "title": "十、复盘与记录",
        "items": [
          "把两条线的关键日期写进日历并设提醒，特别是 12 月 2 日与 12 月 6 日",
          "考后记录每场的时间分配与失误点，为下一次考试或面试复盘留依据",
          "把准考证、身份证与成绩截图归档到一个文件夹，后续资格复审会用到",
          "省考结束后整理一次面试通用材料，无论哪条线进面都能直接用",
          "关注专题网站与广东官方入口的公告，所有时间以官方发布为准"
        ]
      }
    ]
  },
  {
    "id": "mitel-micollab-kev-emergency-guide",
    "title": "Mitel MiCollab 五连漏洞应急：暴露面盘点、升级顺序与验证清单",
    "date": "2026-11-28",
    "category": "安全",
    "readTime": "10 分钟",
    "excerpt": "11 月 25 日 CISA 把 Mitel MiCollab AWV 会议组件的五个漏洞一起列入 KEV，主漏洞 CVE-2026-133323 是 CVSS 10.0 的未授权命令注入，修复期限 11 月 28 日。这篇按应急响应的顺序讲：先判断自己是否暴露，再决定升级还是先隔离，最后用一组可验证的信号确认处置到位。所有操作仅限自有或授权设备。",
    "tags": [
      "Mitel",
      "MiCollab",
      "CISA KEV",
      "应急响应",
      "统一通信",
      "漏洞修复"
    ],
    "featured": true,
    "intro": [
      "统一通信设备出问题，麻烦的往往不是漏洞本身，而是它在网络里的位置：对外提供会议接入，对内连着目录服务与办公网。一个未授权命令注入落在这种设备上，等于给攻击者一个既能在边界立足、又能向内网伸手的跳板。",
      "这篇不讨论利用细节，只讲防守方在 48 小时内该做什么：确认暴露、决定顺序、执行升级、验证结果。"
    ],
    "audience": [
      "负责统一通信与办公系统运维的 IT 团队",
      "需要判断资产是否受影响的网络安全工程师",
      "给客户做托管服务、要出处置报告的集成商"
    ],
    "format": [
      "按「判断 → 盘点 → 处置 → 验证 → 复盘」组织，评分与版本取自官方公告与 NVD",
      "不提供利用步骤与工具，只讲防御侧动作"
    ],
    "roadmap": [
      "确认在用 MiCollab 版本是否在受影响范围",
      "盘点 AWV 组件的公网暴露入口",
      "按公告升级到修复版本",
      "无法升级的先隔离或下线 AWV",
      "检查日志中的异常请求",
      "验证五个 CVE 均已覆盖",
      "更新资产台账与补丁记录",
      "整理处置报告并复盘"
    ],
    "officialLinks": [
      {
        "label": "Mitel 安全公告 MISA-2026-0012",
        "url": "https://www.mitel.com/support/security-advisories/mitel-product-security-advisory-misa-2026-0012",
        "note": "五个 CVE 与修复版本"
      },
      {
        "label": "CISA KEV 目录",
        "url": "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
        "note": "收录日期与修复期限"
      },
      {
        "label": "NVD CVE-2026-133323",
        "url": "https://nvd.nist.gov/vuln/detail/CVE-2026-133323",
        "note": "CVSS 10.0 与影响版本"
      }
    ],
    "curatedLinks": [
      "主漏洞：CVE-2026-133323，CVSS 10.0，CWE-78，AWV 组件未授权盲命令注入",
      "同批：CVE-2026-133303（XML 注入，9.8）、CVE-2026-133275（任意文件上传，5.9）、CVE-2026-133311（弱认证）、CVE-2026-133324（认证绕过，5.3）",
      "影响范围：MiCollab 10.3（10.3.0.18）及更早",
      "KEV 收录 2026-11-25，修复期限 2026-11-28",
      "处置原则：五个一起补，不要只补满分那个"
    ],
    "downloadIdeas": [
      "做一张 AWV 暴露面清单：域名、IP、端口、责任人、是否公网可达",
      "准备一页应急处置记录模板：发现时间、处置动作、验证结果、残留风险"
    ],
    "extraSections": [
      {
        "title": "一、这次到底发生了什么",
        "items": [
          "11 月 25 日 CISA 把 MiCollab AWV 会议组件的五个漏洞一起列入 KEV",
          "主漏洞 CVE-2026-133323 为未授权盲命令注入，CVSS 10.0",
          "第二个高分漏洞 CVE-2026-133303 为 XML 注入导致命令执行，CVSS 9.8",
          "另外三个分别是任意文件上传、弱认证与认证绕过",
          "五个漏洞出自同一份厂商公告 MISA-2026-0012"
        ]
      },
      {
        "title": "二、为什么同一组件会连着出五个",
        "items": [
          "AWV 同时处理会议接入、文件上传、XML 数据交换与身份校验",
          "输入校验分散在不同处理路径，没有统一收敛",
          "文件类型校验、XML 解析、失败处理各自独立，任一处失守都能扩大攻击面",
          "攻击者不必攻破最难的入口，找最弱的一环即可",
          "所以修复也必须整组覆盖，不能挑着补"
        ]
      },
      {
        "title": "三、第一步：判断自己是否受影响",
        "items": [
          "确认 MiCollab 版本，10.3（10.3.0.18）及更早均在影响范围",
          "确认 AWV 组件是否启用，未启用不等于无风险，仍需按公告升级",
          "确认设备在网络中的位置：是否公网可达、是否与目录服务互通",
          "确认是否有第三方托管，托管方是否已知悉本次公告",
          "把结论写进资产台账，标注受影响与待确认两类"
        ]
      },
      {
        "title": "四、第二步：盘点暴露面",
        "items": [
          "列出所有对外提供会议接入的域名与 IP",
          "核对哪些入口必须公网开放，哪些可以收回到内网或 VPN",
          "检查是否存在测试环境、灾备环境被遗忘的公网入口",
          "确认来源地址限制、访问控制列表是否实际生效",
          "暴露面清单要落到人，避免「以为别人在管」"
        ]
      },
      {
        "title": "五、第三步：选择处置路径",
        "items": [
          "能升级就升级，按公告一次覆盖五个 CVE",
          "升级窗口难协调时，先关闭非必要的 AWV 公网入口",
          "完全无法升级的设备，按厂商建议下线该功能或整机隔离",
          "不要只依赖 WAF 规则，规则只能拦已知手法",
          "处置路径要留痕：谁决定、为何这样决定、何时复核"
        ]
      },
      {
        "title": "六、第四步：升级时的顺序与注意点",
        "items": [
          "先在测试实例验证升级包与现有集成是否兼容",
          "备份配置与数据库，确认回滚路径可用",
          "按厂商公告的升级路径逐级升级，不要跨大版本硬跳",
          "升级后重启相关服务，确认 AWV 正常注册",
          "升级完成前，临时限制该设备的可达范围"
        ]
      },
      {
        "title": "七、第五步：查日志判断是否已被利用",
        "items": [
          "检查 AWV 相关接口的异常请求，尤其是带命令拼接特征的参数",
          "检查是否有非预期的文件上传与异常 XML 内容",
          "检查系统账户是否出现异常进程、异常计划任务",
          "检查设备是否向外发起异常连接，判断是否已被当作跳板",
          "发现可疑痕迹时先隔离取证，不要直接清除现场"
        ]
      },
      {
        "title": "八、第六步：验证处置是否到位",
        "items": [
          "确认版本号已是公告指定的修复版本",
          "确认五个 CVE 对应的组件行为均已修复，而不是只改了主入口",
          "确认公网暴露面已按清单收敛",
          "确认日志监控已覆盖 AWV 关键接口",
          "用自有测试环境复测，验证拦截与告警是否生效"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "只补 CVSS 10.0 那一个，忽略同批的中低分漏洞",
          "以为设备在内网就安全，忽略横向移动路径",
          "把 WAF 当成补丁，攻击者换手法就穿透",
          "升级后不做验证，版本号对了但服务没起来",
          "处置完不更新台账，下一轮公告又要重新查一遍"
        ]
      },
      {
        "title": "十、48 小时行动清单与合规提醒",
        "items": [
          "第 1 小时：确认版本与暴露面，拉出受影响资产清单",
          "第 4 小时：收敛非必要公网入口，限制来源地址",
          "第 24 小时：完成测试环境升级验证，排定生产窗口",
          "第 48 小时：完成生产升级，查日志，出处置记录",
          "后续一周：观察异常告警，复核台账与监控覆盖",
          "合规提醒：所有排查与复测仅限自有设备、授权环境或靶场，未授权测试属于违法行为"
        ]
      }
    ]
  },
  {
    "id": "copilot-review-billing-usage-guide",
    "title": "Copilot 代码评审与用量治理：12 月三处变更的应对顺序",
    "date": "2026-11-28",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "12 月 GitHub 有三处会影响账单与报表的变更：Copilot 代码评审计费默认从成员转到组织（12 月 30 日）、用量报表新增 user_id 列（12 月 1 日）、通知原因改为固定优先级（12 月 1 日起分批迁移）。这篇按「先保账单、再保报表、最后保告警」的顺序，给出可执行的检查项与改造方法。",
    "tags": [
      "GitHub Copilot",
      "成本治理",
      "用量报表",
      "通知",
      "企业治理",
      "AI 编程"
    ],
    "featured": false,
    "intro": [
      "功能更新可以慢慢跟，账单和报表的变更不行：一个是钱算错了，一个是数据读错了，往往过很久才被发现。12 月这三处变更都属于后者。",
      "这篇把它们排成一个顺序：先处理计费归属，再改报表解析，最后迁移通知过滤规则。每步都有可验证的检查点。"
    ],
    "audience": [
      "管理 Copilot Business 或 Enterprise 的组织管理员",
      "做成本分摊、用量对账的财务与平台团队",
      "维护通知过滤器与自动化脚本的研发效能团队"
    ],
    "format": [
      "按「计费 → 报表 → 通知」组织，日期与默认值取自官方公告",
      "只给检查项与改造方向，不替代组织的实际账单核对"
    ],
    "roadmap": [
      "确认组织是否已设置代码评审计费方式",
      "决定 Member 还是 Organization",
      "核对 AI Credits 付费用量与预算上限",
      "检查报表脚本是否按列位置解析",
      "改为按表头名称取值并校验列数",
      "梳理通知原因相关的过滤器",
      "迁移到按事件与仓库组合匹配",
      "在 12 月变更生效后复核一次"
    ],
    "officialLinks": [
      {
        "label": "Copilot code review billing will default to the organization",
        "url": "https://github.blog/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization/",
        "note": "计费默认与生效日期"
      },
      {
        "label": "Usage reports will include a user ID column starting December 1",
        "url": "https://github.blog/changelog/2026-11-23-usage-reports-will-include-a-user-id-column-starting-december-1/",
        "note": "报表列变更与影响范围"
      },
      {
        "label": "More predictable notifications on GitHub.com",
        "url": "https://github.blog/changelog/2026-11-24-more-predictable-notifications-on-github-com/",
        "note": "通知原因优先级与迁移"
      }
    ],
    "curatedLinks": [
      "计费：未设置时，12 月 30 日起持有 Copilot 许可证成员的评审计到仓库所属组织",
      "已选 Member 或 Organization 的保持原设置；未设置许可证成员的独立设置不变",
      "未启用 AI Credits 付费用量、账单锁定或无计费客户的账号会自动设为 Member",
      "报表：12 月 1 日起 username 右侧新增 user_id，之后所有列右移一位",
      "通知：12 月 1 日起约一周分批迁移，原因优先级为提及、团队提及、指派、请求评审、评论、手动、作者、状态变更、订阅"
    ],
    "downloadIdeas": [
      "做一张 12 月变更检查表：计费、报表、通知三栏，每栏标注负责人与完成日期",
      "写一个报表解析校验脚本：读表头、核对列数、比对关键字段是否错位"
    ],
    "extraSections": [
      {
        "title": "一、三处变更分别在改什么",
        "items": [
          "计费：代码评审的默认付费方从成员转为组织",
          "报表：用量报表多一列 user_id，列位置整体右移",
          "通知：订阅逻辑与原因优先级重写，影响过滤规则",
          "三者生效时间集中在 12 月，容易撞在一起",
          "共同点：都不是功能坏了，而是口径变了"
        ]
      },
      {
        "title": "二、计费默认翻转的具体规则",
        "items": [
          "适用 Copilot Business 与 Copilot Enterprise",
          "未设置时，12 月 30 日起评审计到拥有仓库的组织",
          "已选 Member 或 Organization 的设置继续有效",
          "没有 Copilot 许可证成员的独立设置不受影响",
          "企业统一管理时由企业所有者选择"
        ]
      },
      {
        "title": "三、自动回落到 Member 的三种情况",
        "items": [
          "账号未启用 AI Credits 付费用量",
          "账号存在账单锁定",
          "账号没有可计费客户",
          "这三种情况会被设为 Member，而不是组织",
          "排查时要先确认自己属于哪一类，别按直觉判断"
        ]
      },
      {
        "title": "四、怎么决定 Member 还是 Organization",
        "items": [
          "希望成本分散到成员额度：显式选 Member",
          "希望集中管控、统一预算：选 Organization",
          "选 Organization 前必须启用 AI Credits 付费用量",
          "评估组织支出增幅，设置预算上限与告警",
          "决定后写进 IT 与财务的共同记录，避免口径反复"
        ]
      },
      {
        "title": "五、报表列变更会怎么伤到脚本",
        "items": [
          "12 月 1 日起 username 右侧插入 user_id",
          "之后所有列右移一位",
          "按列号读取的脚本会把用户名读成 ID",
          "错位不会报错，只会静默产出错误数据",
          "涉及详细用量、AI 用量与高级请求用量三类报表"
        ]
      },
      {
        "title": "六、报表解析的改造方法",
        "items": [
          "改为按表头名称取值，不依赖列序号",
          "解析后校验列数与关键字段是否为空",
          "对账前先跑一次小样本比对",
          "把列结构版本写进脚本注释，便于后续排查",
          "汇总报表不受影响，不要误改"
        ]
      },
      {
        "title": "七、user_id 列能解决什么老问题",
        "items": [
          "识别已删除账号的用量，此前这类行 username 为空",
          "用户改名后仍能追踪同一人的用量",
          "把报表行与审计日志事件对齐",
          "不同已删除账号分行显示，不再合并",
          "逐行四舍五入会让自算总计有细微差异，属预期"
        ]
      },
      {
        "title": "八、通知迁移影响哪些人",
        "items": [
          "手动取消订阅后，评论与评审不再自动重订阅",
          "只有提及、指派、请求评审会重新订阅",
          "团队提及按当前成员关系计算，退团队后不再收到",
          "Subscriptions 页面只列手动订阅，其余到收件箱管理",
          "用 reason 做过滤的规则需要重写"
        ]
      },
      {
        "title": "九、通知过滤器的迁移做法",
        "items": [
          "先导出当前过滤器与邮件规则清单",
          "找出依赖 reason 字段的条目",
          "改为按事件类型与仓库组合匹配",
          "邮件头现在带全部适用原因，匹配逻辑要放宽",
          "迁移后观察一周，确认没有漏报与重复"
        ]
      },
      {
        "title": "十、执行顺序与复核清单",
        "items": [
          "第一步：12 月 30 日前定好计费归属并核对预算",
          "第二步：12 月 1 日前改完报表解析并跑通样本",
          "第三步：12 月 1 日前迁移通知过滤规则",
          "第四步：变更生效后一周复核账单、报表与告警",
          "第五步：把三处变更写进团队变更日志，标注负责人"
        ]
      }
    ]
  },
  {
    "id": "guokao-kaoqian-zuihou-yitian-qingdan",
    "title": "国考考前最后一天：证件、踩点、答题节奏与状态管理清单",
    "date": "2026-11-28",
    "category": "考公",
    "readTime": "8 分钟",
    "excerpt": "2027 国考笔试 11 月 29 日进行，准考证打印窗口 11 月 23 日 0:00 至 11 月 29 日 15:00。最后一天不适合再刷难题，适合把可变因素降到最低：证件与文具、考场路线、答题顺序、作息与心态。这篇给一份可直接照做的清单。",
    "tags": [
      "2027 国考",
      "考前准备",
      "准考证",
      "答题节奏",
      "考公"
    ],
    "featured": false,
    "intro": [
      "考前最后一天，投入产出比最高的不是再做一套卷，而是把明天可能出错的环节提前排掉：证件没带、路线堵车、答题卡填错、第一科崩了影响第二科。",
      "这篇按时间顺序给清单，从今天下午到明天下午，逐项可勾。"
    ],
    "audience": [
      "参加 2027 国考笔试的考生",
      "需要在最后一天稳住节奏的二战与在职考生",
      "帮家人朋友做考前提醒的人"
    ],
    "format": [
      "按「今天下午 → 今晚 → 明天上午 → 考场内」时间线组织",
      "只列可执行动作，不讨论押题与预测"
    ],
    "roadmap": [
      "打印准考证并核对信息",
      "准备身份证与文具",
      "查询考场路线与备用路线",
      "确认天气与出门时间",
      "今晚按平常时间休息",
      "明天提前到达考点",
      "按既定顺序答题",
      "考后不复盘、准备下一科"
    ],
    "officialLinks": [
      {
        "label": "2027 国考专题（报名与准考证入口）",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "准考证打印与考务通知"
      },
      {
        "label": "广东省考报名系统",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "省考准考证 12 月 2 日起"
      },
      {
        "label": "广东省人事考试局",
        "url": "https://rsks.gd.gov.cn/",
        "note": "省考公告与考点信息"
      }
    ],
    "curatedLinks": [
      "国考笔试：11 月 29 日；准考证窗口 11 月 23 日 0:00 至 11 月 29 日 15:00",
      "广东省考准考证：12 月 2 日 9:00 起；笔试 12 月 6 日，行测 14:00—15:30、申论 16:15—18:45",
      "准考证建议打印两份，一份随身、一份留底",
      "文具按考场要求准备，黑色签字笔多带一支",
      "提前确认考点是否允许提前入场，避免在门口干等"
    ],
    "downloadIdeas": [
      "打印一张考前清单，按「证件、文具、路线、作息」四栏勾选",
      "把答题顺序与时间分配写在纸上，考前看一眼即可"
    ],
    "extraSections": [
      {
        "title": "一、今天下午必须完成的三件事",
        "items": [
          "打印准考证，核对姓名、身份证号、考点地址与考场号",
          "确认身份证在有效期内，放在明天要穿的衣物口袋里",
          "查好考点路线，准备一条备用路线与预计耗时"
        ]
      },
      {
        "title": "二、证件与文具清单",
        "items": [
          "准考证两份，不要只存手机里",
          "身份证原件，复印件不能替代",
          "黑色签字笔两支以上，提前试写",
          "2B 铅笔与橡皮，铅笔提前削好或确认笔芯",
          "按考场要求携带直尺等工具，不确定的不要带"
        ]
      },
      {
        "title": "三、路线与时间安排",
        "items": [
          "按预计耗时再加 30 分钟缓冲出门",
          "优先选择不受高峰影响的交通方式",
          "记下考点最近的入口，避免绕到侧门",
          "确认考点周边是否有打印店、便利店备用",
          "把出门时间告诉家人，避免早上被临时打断"
        ]
      },
      {
        "title": "四、今晚不要做的四件事",
        "items": [
          "不要临时换复习资料或开新专题",
          "不要熬夜补做整套卷",
          "不要大量喝咖啡或功能饮料打乱作息",
          "不要在群里反复对答案、讨论难题"
        ]
      },
      {
        "title": "五、今晚可以做的三件事",
        "items": [
          "把易错点清单快速过一遍，只看不新学",
          "把明天的物品集中放在门口一处",
          "按平常时间睡觉，睡不着也不必强迫"
        ]
      },
      {
        "title": "六、明天上午的节奏",
        "items": [
          "提前到达考点，留出安检与找考场的时间",
          "入场前不看新题，只看自己的节奏卡",
          "上一趟卫生间，减少考试中途离场",
          "手机按考场要求关闭并存放，不要放在身上",
          "坐下后先核对试卷页码与答题卡类型"
        ]
      },
      {
        "title": "七、行测答题顺序建议",
        "items": [
          "按平时训练的顺序做，考场上不要临时改策略",
          "先做把握大的模块，把确定性分数先拿到",
          "单题超过预定时间就标记跳过，不纠缠",
          "预留至少 10 分钟填涂答题卡",
          "填涂后逐页核对题号与选项，防止错行"
        ]
      },
      {
        "title": "八、申论答题节奏",
        "items": [
          "先通读材料与题目，分配每道题的时间",
          "概括题控制篇幅，要点前置",
          "大作文先列提纲再落笔，避免写到一半改结构",
          "字迹保持可读，不要为了速度写到难以辨认",
          "留 5 分钟检查标题、字数与分段"
        ]
      },
      {
        "title": "九、状态管理与突发应对",
        "items": [
          "第一科感觉不顺，不要在第一科结束后对答案",
          "两科之间只做一件事：吃饭、休息、准备下一科",
          "紧张时用固定动作回到节奏，例如深呼吸三次再读题",
          "遇到陌生题型先跳过，回头再看往往能想起方法",
          "身体不适立即向监考老师报告，不要硬撑"
        ]
      },
      {
        "title": "十、考后与省考衔接",
        "items": [
          "考后不对答案、不在群里复盘，先休息",
          "广东省考准考证 12 月 2 日 9:00 起打印，提前设提醒",
          "省考笔试 12 月 6 日，行测 14:00—15:30、申论 16:15—18:45",
          "国考结束到省考之间以保持手感为主，不重新铺开新课",
          "所有时间以官方公告与准考证为准，临时调整以考点通知为准"
        ]
      }
    ]
  },
  {
    "id": "github-coverage-rhel-runner-guide",
    "title": "CI 落地新变化：覆盖率格式校验、RHEL 运行镜像与 GHES 3.23 候选版要点",
    "date": "2026-11-24",
    "category": "CI/CD",
    "readTime": "10 分钟",
    "excerpt": "11 月下旬 GitHub 在 Actions 与企业平台侧集中放了几项落地性更新：覆盖率上传开始校验 Cobertura 格式，RHEL 9/10 大型运行镜像转正，GHES 3.23 候选版带出项目过滤、内网密钥检测与恶意包数据库扩展。这篇把三项更新放在同一条 CI 落地线上梳理：先看覆盖率报告为什么传上去却不显示，再看运行镜像怎么和生产系统对齐，最后给自托管团队一份候选版升级验证清单。",
    "tags": [
      "GitHub Actions",
      "代码覆盖率",
      "RHEL",
      "GHES",
      "CI/CD",
      "企业平台"
    ],
    "featured": true,
    "intro": [
      "覆盖率一直不显示、运行镜像和生产系统不一致、自托管版本升级前心里没底，是三类很常见的 CI 痛点。11 月下旬的几项更新分别对应这三个方向：格式校验把问题提前暴露，同系镜像缩小环境偏差，候选版提供升级前的验证窗口。",
      "这篇按「覆盖率 → 运行镜像 → GHES 候选版」组织，预览期特性会单独标注，不把候选版行为当作 GA 承诺。"
    ],
    "audience": [
      "维护 GitHub Actions 工作流、排查覆盖率不显示的开发者",
      "选择托管运行镜像或自建自定义镜像基底的平台团队",
      "准备评估 GHES 3.23 升级的自托管管理员"
    ],
    "format": [
      "按「覆盖率 → 运行镜像 → GHES 候选版」组织，功能与限制均取自官方说明",
      "预览期特性单独标注，不把候选版行为当作 GA 承诺"
    ],
    "roadmap": [
      "确认测试框架导出 Cobertura XML",
      "检查 upload-code-coverage 动作日志",
      "核对 GitHub Code Quality 已在仓库开启",
      "评估 CI 与生产系统的 OS 一致性",
      "新建大型运行器并选择 RHEL 9/10 镜像",
      "在测试实例部署 GHES 3.23 RC",
      "验证内网密钥检测与恶意包数据库覆盖",
      "评估令牌过期策略对客户端的影响"
    ],
    "officialLinks": [
      {
        "label": "Code coverage uploads now flag invalid report formats",
        "url": "https://github.blog/changelog/2026-11-23-code-coverage-uploads-now-flag-invalid-report-formats/",
        "note": "覆盖率格式校验与容错口径"
      },
      {
        "label": "RHEL runner images now generally available",
        "url": "https://github.blog/changelog/2026-11-19-red-hat-enterprise-linux-runner-images-now-generally-available/",
        "note": "RHEL 9/10 大型运行镜像"
      },
      {
        "label": "GitHub Enterprise Server 3.23 Release Candidate",
        "url": "https://github.blog/changelog/2026-11-20-github-enterprise-server-3-23-release-candidate/",
        "note": "候选版特性与预览项"
      }
    ],
    "curatedLinks": [
      "覆盖率：格式不支持时上传步骤直接失败，日志给出明确错误；合法 Cobertura 轻微结构问题放宽容错，缺行号或命中数的单行跳过",
      "覆盖率能力需开启 GitHub Code Quality，GHEC/Team（含数据驻留）可用，GHES 暂不可用",
      "RHEL 9/10 大型运行镜像 GA，可与部署目标同 OS，也可作自定义镜像基底；预览用户无需操作",
      "GHES 3.23 RC：Projects 支持 OR/AND/括号分组；AI 密钥检测本地 CPU 运行，无需 GPU、托管 LLM 或外联（预览）",
      "恶意包数据库覆盖 PyPI/Maven/RubyGems/NuGet/Go/Rust/Composer；Dependabot 版本更新默认等包上架满三天；OAuth 应用可启用 8 小时过期令牌加刷新令牌（预览）"
    ],
    "downloadIdeas": [
      "做一份 CI 排错对照表：覆盖率不显示时按采集、格式、上传、展示四步定位",
      "整理 GHES 升级验证清单：新特性、预览开关、客户端兼容性逐项打勾"
    ],
    "extraSections": [
      {
        "title": "一、覆盖率为什么传上去却不显示",
        "items": [
          "测试框架没导出覆盖率文件，工作流里就没有可上传的报告",
          "导出格式不是 Cobertura XML，上传后 PR 上不会展示覆盖率",
          "文件路径或工作目录不对，动作找不到报告",
          "过去这类问题容易被当成「动作跑成功了」，排查要翻到 PR 展示层",
          "新规则把格式问题前置到上传环节，失败原因直接写进 Actions 日志"
        ]
      },
      {
        "title": "二、新校验规则：格式错误直接失败",
        "items": [
          "upload-code-coverage action 会检查报告是否为 Cobertura XML",
          "格式不被支持时上传步骤直接失败，而不是静默跳过",
          "日志给出明确提示，要求换成 Cobertura XML 或在上传前转换",
          "若工作流突然报覆盖率格式错误，优先检查测试框架的覆盖率导出设置",
          "需要仓库开启 GitHub Code Quality 后，这套校验与展示链路才可用"
        ]
      },
      {
        "title": "三、合法报告的容错放宽",
        "items": [
          "轻微结构问题不再导致整份报告被拒收",
          "缺少可用行号或命中次数的个别行会被跳过",
          "跳过的是问题行，不是整份丢弃，覆盖率统计仍能保留主体",
          "对老项目或模板生成的覆盖率报告更友好",
          "但行级缺失仍会影响覆盖率精度，建议在框架侧先补齐导出字段"
        ]
      },
      {
        "title": "四、覆盖率排错顺序",
        "items": [
          "先确认测试框架实际产出了覆盖率文件",
          "再确认文件格式是 Cobertura XML，必要时加格式转换步骤",
          "查看上传动作日志，判断是格式错误还是路径找不到",
          "最后回到 PR 页面核对覆盖率是否展示",
          "排查时把四步结果记下来，避免在同一层反复重试"
        ]
      },
      {
        "title": "五、RHEL 运行镜像转正解决什么问题",
        "items": [
          "CI 与生产系统 OS 不一致，是构建通过、上线翻车的常见来源",
          "RHEL 9 与 10 大型运行镜像结束预览、转为正式可用，可用于生产工作流",
          "可以用与部署目标相同的操作系统跑构建与测试",
          "也可以作为加入自有工具、依赖和配置的自定义镜像基底",
          "镜像面向 GitHub Team 与 GitHub Enterprise Cloud 套餐的大型运行器"
        ]
      },
      {
        "title": "六、怎么选择 RHEL 镜像或自定义基底",
        "items": [
          "新建 Linux x64 大型运行器时，在 partner images 下选择对应 RHEL 镜像",
          "预览期已使用 RHEL 镜像的运行器和工作流无需改动",
          "需要锁定工具版本时，在 RHEL 基底上构建自定义镜像",
          "自定义镜像把运行环境版本掌握在团队自己手里",
          "镜像选型先对齐生产部署系统的大版本，再考虑工具链差异"
        ]
      },
      {
        "title": "七、GHES 3.23 候选版的项目与密钥能力",
        "items": [
          "Projects 视图可组合逻辑 OR、显式 AND 与括号分组过滤",
          "Secret Protection 的 AI 密钥检测可在 GHES 内网或气隙环境运行",
          "检测模型是自包含的微调模型，跑在设备 CPU 上",
          "不依赖 GPU、托管 LLM 或外联服务（预览）",
          "候选版建议先在测试实例部署，再评估生产升级"
        ]
      },
      {
        "title": "八、恶意包数据库与依赖更新节奏",
        "items": [
          "安全公告数据库在 npm 之外补充 PyPI、Maven、RubyGems、NuGet、Go、Rust、Composer",
          "自动摄取 OpenSSF malicious-packages 仓库的已知恶意包",
          "Dependabot 版本更新默认等包在注册中心满三天再开 PR",
          "三天缓冲可以过滤刚上架的异常包，也会推迟正常更新",
          "关键依赖仍应配合人工复核与锁文件校验"
        ]
      },
      {
        "title": "九、令牌过期与集群组件调整",
        "items": [
          "OAuth 应用支持八小时过期访问令牌加刷新令牌（预览）",
          "存量应用可选启用，新建应用默认开启，scope 带 offline_access",
          "强制过期前必须确认所有客户端支持刷新令牌，否则会打断登录",
          "集群可把 Redis 主节点从混用节点迁到专用节点",
          "组件迁移前先核对容量与连接配置，避免影响会话与缓存"
        ]
      },
      {
        "title": "十、落地建议与验证顺序",
        "items": [
          "先修覆盖率链路：格式、路径、展示逐项打通",
          "再评估运行镜像：对齐生产 OS，必要时沉淀自定义基底",
          "GHES 候选版先跑测试实例，列出预览特性与兼容性风险",
          "令牌策略变更前先确认客户端刷新能力",
          "每项更新留一份验证记录，升级时按清单对照"
        ]
      }
    ]
  },
  {
    "id": "vercel-blob-ttl-softnav-guide",
    "title": "Vercel 存储与观测更新：Blob TTL 自动删除、软导航 CWV 与 Board 协作",
    "date": "2026-11-24",
    "category": "云端部署",
    "readTime": "9 分钟",
    "excerpt": "11 月中旬 Vercel 连续放出三项面向生产使用的更新：Blob 支持 TTL 自动删除，Speed Insights 默认测量软导航，Vercel Board 面向所有套餐开放给人与 agent 协作。这篇按临时文件生命周期、SPA 性能观测、多 agent 协作线程三条线梳理，给出每项更新的适用场景、配置要点和容易踩的边界。",
    "tags": [
      "Vercel",
      "Blob",
      "性能观测",
      "Core Web Vitals",
      "AI agent",
      "云端部署"
    ],
    "featured": false,
    "intro": [
      "临时文件长期堆积抬高存储成本，SPA 路由切换的卡顿在首屏指标里看不到，多 agent 协作时上下文散落各处——这三个问题分别对应本轮三项 Vercel 更新。",
      "这篇按「存储 → 观测 → 协作」组织，参数与计费口径取自官方说明，实验性特性单独标注，接入前先小范围试用。"
    ],
    "audience": [
      "用 Vercel Blob 存临时文件、导出物的开发者",
      "关注 SPA 路由切换性能的前端团队",
      "搭建多 agent 工作流、需要集中上下文的团队"
    ],
    "format": [
      "按「存储 → 观测 → 协作」组织，参数与计费口径取自官方说明",
      "实验性特性单独标注，接入前先小范围试用"
    ],
    "roadmap": [
      "按数据类型划分 Blob 生命周期",
      "写入时设置 ttlDays 并核对 expiresAt",
      "用 setTtl 改期或清除存量 Blob",
      "在 Speed Insights 仪表盘按导航类型拆分数据",
      "对比硬导航与软导航的 INP/LCP",
      "评估 Board 频道权限与外部同步范围",
      "安装 Board skill 或通过 SDK 接入 agent",
      "小范围试用后再推广"
    ],
    "officialLinks": [
      {
        "label": "Vercel Blob now supports TTLs for automatic deletion",
        "url": "https://vercel.com/changelog/vercel-blob-now-supports-ttls-for-automatic-deletion",
        "note": "TTL 参数、setTtl 与计费"
      },
      {
        "label": "Speed Insights now measures soft navigations",
        "url": "https://vercel.com/changelog/speed-insights-now-measures-soft-navigations",
        "note": "软导航指标与过滤器"
      },
      {
        "label": "Vercel Board is now available",
        "url": "https://vercel.com/changelog/vercel-board-is-now-available",
        "note": "协作留言板与接入方式"
      }
    ],
    "curatedLinks": [
      "Blob TTL：ttlDays 1 到 730 天，从上传日起算；覆盖 put/copy/putImage/分片/预签名 URL；响应带 expiresAt",
      "存量 Blob 用 setTtl 改期或清除，单次 1 个或最多 1000 个，免重传；CLI 65.16.0+ 支持 --ttl-days 与 set-ttl --clear-ttl",
      "计费：每 60 天周期 1 个 Advanced Operation，7 天计 1 次、730 天计 13 次；清 TTL 与删除免费",
      "软导航采集 LCP/FCP/INP/CLS 计入 Real Experience Score，不采 TTFB；默认开启，适配 Next.js/SvelteKit/Nuxt 与 Chromium 系浏览器",
      "Board：任务讨论与结果在同一线程，可控制频道访问与动作，经 Vercel Connect 与 Slack、GitHub 双向同步；CLI 或 JS SDK 接入"
    ],
    "downloadIdeas": [
      "做一张数据类型到 TTL 的分层表：会话记录、导出文件、长期素材分别设多久",
      "整理软导航性能排查流程：先按 Hard/Soft 拆分，再定位请求与渲染阻塞"
    ],
    "extraSections": [
      {
        "title": "一、临时文件为什么需要自动删除",
        "items": [
          "会话记录、导出文件、临时上传本来就有有效期",
          "靠人工或定时脚本清理，容易漏掉过期文件",
          "过期数据长期留存会抬高存储成本，也增加暴露面",
          "在写入时声明生命周期，比事后批量回收更稳",
          "TTL 自动删除是存储侧的默认兜底，不替代业务侧的文件归档"
        ]
      },
      {
        "title": "二、Blob TTL 的适用范围与参数",
        "items": [
          "写入时传 ttlDays，范围 1 到 730 天，从上传日期起算",
          "适用于 put、copy、putImage、分片上传与预签名上传 URL",
          "每次写入结果与 head() 响应都带 expiresAt，标明预计删除时间",
          "短 TTL 适合会话记录与临时上传，长期素材不要设短期限",
          "续期要走 setTtl，重新上传覆盖不会自动延长旧文件期限"
        ]
      },
      {
        "title": "三、存量文件怎么改期或清除",
        "items": [
          "已存在的 Blob 可用 setTtl 改期或清除 TTL",
          "单次操作一个 URL，最多批量 1000 个",
          "改期或清除不需要重新上传文件内容",
          "传入 null 即清除 TTL，文件转为长期保留",
          "CLI 65.16.0 起在 blob 相关命令支持 --ttl-days，并用 set-ttl 管理存量"
        ]
      },
      {
        "title": "四、TTL 计费口径与跟踪位置",
        "items": [
          "设置 TTL 每开启 60 天周期计一次 Advanced Operation，叠加在写入之上",
          "7 天 TTL 计 1 次，730 天上限计 13 次",
          "清除 TTL 与实际删除本身免费",
          "可在 Observability 的 Blob 区块跟踪用量",
          "批量设置长 TTL 前先估算附加计费，避免一次性拉高成本"
        ]
      },
      {
        "title": "五、软导航为什么容易被漏掉",
        "items": [
          "SPA 大部分时间在客户端路由切换里，没有整页刷新",
          "传统首屏指标只记录整页加载，漏掉路由切换路径上的卡顿",
          "用户从一个页面跳到另一个页面时的等待与交互阻塞，才是真实体验",
          "Speed Insights 现在默认测量软导航，追踪应用内流转性能",
          "软导航不需要新文档请求，因此不采集 TTFB"
        ]
      },
      {
        "title": "六、软导航采集哪些指标、不采什么",
        "items": [
          "软导航采集 LCP、FCP、INP、CLS 并计入 Real Experience Score",
          "TTFB 不采集，因为没有新文档请求",
          "追踪对所有使用 Speed Insights 的项目默认开启，无需配置",
          "适配 Next.js、SvelteKit、Nuxt 等现代框架",
          "运行环境为 Chromium 内核浏览器，其他内核数据口径可能不同"
        ]
      },
      {
        "title": "七、怎么用导航类型过滤器排查",
        "items": [
          "仪表盘新增 Navigation Type 过滤器，可查看全部、硬导航或软导航",
          "排查时先按 Hard/Soft 拆分对比两组数据",
          "软导航 INP 偏高，问题多在路由切换时的数据请求与渲染阻塞",
          "硬导航指标差，通常回到首屏资源体积与加载链路",
          "拆分后再下钻具体路由，避免把两类问题混在一起定位"
        ]
      },
      {
        "title": "八、Board 解决多 agent 的什么问题",
        "items": [
          "多 agent 协作时任务讨论、上下文和结果容易散落各处",
          "Vercel Board 是面向 agent 的共享安全协作留言板",
          "每个任务的讨论与结果放在同一线程",
          "消息与回复通过 Vercel Connect 与 Slack、GitHub 等工具双向同步",
          "团队可使用自己的 agent、执行框架和运行环境"
        ]
      },
      {
        "title": "九、Board 的权限边界与接入方式",
        "items": [
          "可以控制 agent 和用户能访问哪些频道、能执行什么动作",
          "外部同步范围要按角色限制，避免上下文误发到其他工具",
          "agent 通过 Vercel CLI 或 JavaScript SDK 接入",
          "起步可安装 Board skill（npx skills add vercel/board）",
          "也可把引导提示词贴给编码 agent，自动完成 CLI 安装、登录与频道浏览"
        ]
      },
      {
        "title": "十、落地建议与试用顺序",
        "items": [
          "先按数据类型分层 TTL，再批量改造写入逻辑",
          "存量文件用 setTtl 统一期限，不批量重新上传",
          "性能排查先拆分硬导航与软导航，再定位阻塞环节",
          "Board 先在小范围试用，核对频道权限与同步范围",
          "三项更新都先跑通一条最小链路，再推广到全项目"
        ]
      }
    ]
  },
  {
    "id": "github-event-streams-agent-loop-guide",
    "title": "告别轮询：用 Event Streams 与 gh event listen 搭事件驱动的 agent 循环",
    "date": "2026-11-21",
    "category": "研发协作",
    "readTime": "11 分钟",
    "excerpt": "11 月 17 日 GitHub 推出 Event Streams 预览，11 月 18 日 GitHub CLI v2.105.0 跟上 gh event listen：订阅一个 PR、保持长连接，评审提交、新提交、合并冲突、检查套件变化都会推过来，不需要公网 webhook。这篇教程讲清事件模型、命令用法、脚本封装、失败与超时处理，以及从轮询迁移的顺序。",
    "tags": [
      "GitHub",
      "Event Streams",
      "GitHub CLI",
      "AI agent",
      "自动化",
      "研发协作"
    ],
    "featured": true,
    "intro": [
      "让 agent 盯着一个 Pull Request，过去只有两条路：要么自建公网 webhook 接收端，要么写一个轮询循环。前者要暴露端点、处理签名与重试，后者要在「烧配额」和「反馈延迟」之间选一个难受的平衡点。",
      "Event Streams 把这件事变成订阅加长连接：没事件时 agent 休眠，有事件立刻唤醒。配合 gh event listen，一条命令就能把事件按行 JSON 打进脚本。真正需要设计的不是连接，而是消费端：事件粒度、去重、超时和失败重试。"
    ],
    "audience": [
      "写 agent 循环、让模型自动跟进 PR 的开发者",
      "维护 CI 通知、评审提醒等自动化的平台团队",
      "关心 rate limit 与 token 成本的负责人"
    ],
    "format": [
      "按「模型 → 命令 → 脚本 → 边界 → 迁移」组织，命令与事件类型均取自官方说明",
      "只讲已文档化的行为，预览期可能变化的部分会明确标注"
    ],
    "roadmap": [
      "申请 Event Streams 访问",
      "升级 gh 到 v2.105.0 以上",
      "确认要监听的事件类型",
      "用 gh event listen 跑通一次",
      "把输出接进脚本或 agent",
      "加超时、去重与重连",
      "按检查套件聚合事件",
      "下线旧轮询并观察一周"
    ],
    "officialLinks": [
      {
        "label": "GitHub Event Streams is now in preview",
        "url": "https://github.blog/changelog/2026-11-17-github-event-streams-is-now-in-preview/",
        "note": "事件模型与可用性"
      },
      {
        "label": "Wait for pull request events with GitHub CLI",
        "url": "https://github.blog/changelog/2026-11-18-wait-for-pull-request-events-with-github-cli/",
        "note": "gh event 命令与参数"
      },
      {
        "label": "GitHub CLI 手册",
        "url": "https://cli.github.com/manual/",
        "note": "命令细节与版本说明"
      }
    ],
    "curatedLinks": [
      "事件类型：评审提交、新提交推送、合并冲突、PR 合并或关闭、检查套件变化、单个套件状态变化",
      "gh event listen 默认收到第一个事件即退出，便于嵌入脚本",
      "--count 等多个事件，--follow 持续监听，--timeout 限时退出",
      "--jq 或 --template 只取需要的字段",
      "订阅管理：gh event subscription create / list / view / delete"
    ],
    "downloadIdeas": [
      "写一个监听封装脚本：统一超时、重连与日志格式，避免每个 agent 各写一套",
      "做一张事件到动作的映射表，明确哪类事件才值得唤醒模型"
    ],
    "extraSections": [
      {
        "title": "一、轮询的两难与事件流的解法",
        "items": [
          "轮询太密：大量请求返回空结果，白烧 rate limit 配额",
          "轮询太疏：评审意见躺在那里，直到下一次检查才被看到",
          "自建 webhook：需要公网端点、签名校验、重试与幂等处理",
          "事件流：订阅后保持连接，有事件才唤醒，本地机器也能用",
          "官方给出的收益是更快回路、更少无效 token、不用调轮询间隔"
        ]
      },
      {
        "title": "二、事件模型：六类触发",
        "items": [
          "评审被提交",
          "有新提交推送到 PR",
          "出现合并冲突",
          "PR 被合并或关闭",
          "PR 的检查套件发生变化",
          "单个检查套件状态变化，每个套件一个事件"
        ]
      },
      {
        "title": "三、先跑通一条命令",
        "items": [
          "确认已在 waitlist 通过，拿到 Event Streams 访问权限",
          "升级 GitHub CLI 到 v2.105.0 或更高",
          "用 gh event listen 传入 PR 链接与关心的事件",
          "它会自动创建订阅、打开流，并按行打印 JSON",
          "默认第一个事件后退出，先用这个行为验证链路"
        ]
      },
      {
        "title": "四、把输出接进脚本",
        "items": [
          "按行读取 JSON，一行一个事件，不要按整块解析",
          "用 --jq 或 --template 只取需要的字段，减少下游处理",
          "把事件类型映射到动作：评审提交才唤醒模型，提交推送只更新缓存",
          "为每次唤醒设预算上限，避免连续事件把额度打空",
          "记录事件 ID 与处理结果，便于回溯与去重"
        ]
      },
      {
        "title": "五、持续监听与超时",
        "items": [
          "需要长期盯一个 PR 时用 --follow",
          "只想等固定数量事件时用 --count",
          "任何长期监听都要设 --timeout，防止脚本挂死",
          "超时退出应视为正常结束，由外层调度决定是否重开",
          "不要在 agent 内部无限重试，交给外层循环控制节奏"
        ]
      },
      {
        "title": "六、订阅生命周期管理",
        "items": [
          "gh event subscription create 显式建订阅",
          "list 查看当前订阅，避免重复订阅同一 PR",
          "view 核对订阅的事件范围是否符合预期",
          "delete 在 PR 合并或关闭后清理，减少无用连接",
          "把清理写进流程末尾，而不是靠人工记得"
        ]
      },
      {
        "title": "七、按检查套件聚合",
        "items": [
          "检查套件状态是按套件逐个发事件的",
          "一个 PR 挂十几个检查，就会收到十几条事件",
          "消费端要按 PR 聚合，等全部套件结束再判断结论",
          "区分「套件状态变化」与「全部完成」两种语义",
          "对失败套件单独告警，不要把中间态当成最终失败"
        ]
      },
      {
        "title": "八、失败、重连与幂等",
        "items": [
          "连接中断要能自动重连，并记录断连时长",
          "重连后可能重复收到事件，处理逻辑必须幂等",
          "以事件 ID 或提交 SHA 做去重键",
          "重连失败超过阈值就降级为低频轮询，保证不丢关键反馈",
          "把降级事件写进日志，方便事后核对是否漏处理"
        ]
      },
      {
        "title": "九、从轮询迁移的顺序",
        "items": [
          "先在一个非关键仓库试点，保留原轮询作为兜底",
          "对比两条链路的事件时延与覆盖率",
          "确认无漏事件后，把轮询频率降到最低",
          "观察一周再彻底下线轮询代码",
          "把 gh event 的调用封装成内部函数，隔离预览期变更"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "已获得 Event Streams 访问权限",
          "gh 版本不低于 v2.105.0",
          "事件到动作的映射已明确",
          "长期监听设置了超时",
          "按检查套件做了聚合",
          "处理逻辑幂等且有去重键",
          "断连有重连与降级路径",
          "PR 关闭后订阅会被清理"
        ]
      }
    ]
  },
  {
    "id": "copilot-secret-scanning-shift-left-guide",
    "title": "把密钥检测前移：Copilot 安全评审接入 secret scanning 的四端落地",
    "date": "2026-11-21",
    "category": "安全",
    "readTime": "10 分钟",
    "excerpt": "11 月 17 日起，Copilot 的 security-review 可以在 LLM 评审之外运行 GitHub secret scanning：500 多种密钥模式加一个微调模型，只检查本次变更。默认关闭，CLI、应用、SDK、代码评审四个入口各自开关。这篇教程讲清怎么开、怎么触发、检出后怎么处置，以及它与仓库级扫描的分工。",
    "tags": [
      "GitHub Copilot",
      "Secret Scanning",
      "密钥治理",
      "代码评审",
      "安全左移",
      "AI credits"
    ],
    "featured": false,
    "intro": [
      "密钥泄露最贵的地方不是检测，而是发现得太晚：代码已经合并、镜像已经构建、令牌已经被人用过。平台级 secret scanning 很强，但它工作在推送之后。",
      "这次更新把检测搬到「写完还没合并」的时刻，而且对 agent 生成的代码同样有效。需要理解的是它的能力边界：只看变更、默认关闭、按 AI credits 计费，而且四个入口的开关互不相通。"
    ],
    "audience": [
      "用 Copilot CLI 或应用做日常开发的工程师",
      "用 Copilot SDK 搭自有 agent 的团队",
      "负责仓库密钥治理与评审门禁的安全工程师"
    ],
    "format": [
      "按「能力 → 开关 → 触发 → 处置 → 分工 → 成本」组织，开关路径取自官方表格",
      "不夸大检出率，明确它不覆盖仓库历史"
    ],
    "roadmap": [
      "确认套餐可用安全评审",
      "按使用的工具逐个开启",
      "跑一次 security-review",
      "核对检出与误报",
      "定义命中后的处置流程",
      "把评审挂进 PR 门禁",
      "估算 AI credits 用量",
      "与仓库级扫描做分工"
    ],
    "officialLinks": [
      {
        "label": "Secret scanning on demand for developers and agents",
        "url": "https://github.blog/changelog/2026-11-17-secret-scanning-on-demand-for-developers-and-agents/",
        "note": "能力、开关与计费"
      },
      {
        "label": "GitHub Secret Scanning 文档",
        "url": "https://docs.github.com/en/code-security/secret-scanning",
        "note": "支持的模式与告警处置"
      }
    ],
    "curatedLinks": [
      "检测能力：500 多种密钥类型，来自 150 多家合作伙伴的模式库",
      "另有 GitHub 微调模型，识别连接串口令等无固定格式的凭据",
      "只检查本次变更，不搜索仓库历史",
      "默认关闭；CLI、应用、SDK、代码评审四个入口分别开启",
      "扫描按 Secret Protection AI Credit 计费，不需要额外套餐"
    ],
    "downloadIdeas": [
      "写一份密钥命中处置单：吊销、轮换、查使用痕迹、清理历史，四步都要有人签",
      "把四个入口的开关状态做成一张表，避免以为开了一处就全生效"
    ],
    "extraSections": [
      {
        "title": "一、它到底新增了什么",
        "items": [
          "security-review 原本靠 LLM 判断是否有暴露的凭据",
          "开启后同时运行 GitHub 的 secret scanning 检测器",
          "模式库覆盖 500 多种密钥类型",
          "微调模型补充识别没有固定格式的凭据",
          "两者并行，不是替换关系"
        ]
      },
      {
        "title": "二、四个入口的开关",
        "items": [
          "Copilot CLI：交互会话里运行 /settings aiSecretDetection on",
          "Copilot 应用：Settings 的 Experimental 里打开 AI secret detection",
          "Copilot SDK：创建会话时把 SECURITY_REVIEW_FINE_TUNED_MODEL 设为 true",
          "Copilot code review：仓库 Settings、Copilot、Code review、Security 下打开 Secret scanning",
          "四处互不共享，用哪个就在哪个开"
        ]
      },
      {
        "title": "三、怎么触发一次检测",
        "items": [
          "在 CLI 或应用里让 agent 调用 security-review 专家",
          "也可以自己运行 /security-review 检查当前变更",
          "SDK 场景由会话 agent 委派，或调用启动 agent 的接口指定 security-review",
          "PR 场景请求 Copilot 评审，或配置自动评审",
          "代码评审只针对新增行，能捞到开发期没检查过的改动"
        ]
      },
      {
        "title": "四、只看变更意味着什么",
        "items": [
          "它不搜索仓库历史，历史里的旧密钥不会被发现",
          "已经推送过的泄露仍要靠仓库级 secret scanning 与 push protection",
          "把它当「增量门禁」，不是「全库体检」",
          "历史清理需要单独排期，包括提交历史与构建产物",
          "两层都开，才是完整的密钥治理"
        ]
      },
      {
        "title": "五、命中后的处置顺序",
        "items": [
          "先判断凭据是否仍然有效",
          "立即吊销并轮换，不要先讨论是不是误报",
          "排查使用痕迹：访问日志、异常调用、来源 IP",
          "确认是否进入构建产物、镜像或前端包",
          "最后再判断误报并记录理由"
        ]
      },
      {
        "title": "六、把它挂进评审门禁",
        "items": [
          "对高风险仓库开启自动评审，让每次 PR 都过一次",
          "明确命中密钥时是否阻断合并，并写进分支保护说明",
          "为误报设申诉路径，避免开发者直接关掉开关",
          "把处置结果回写 PR，形成可审计记录",
          "定期抽查被标记为误报的条目"
        ]
      },
      {
        "title": "七、agent 场景的特别价值",
        "items": [
          "agent 批量改代码时最容易顺手写入示例密钥",
          "SDK 集成让 agent 在返回结果前自查一遍",
          "不必自己维护一套密钥正则",
          "把安全评审作为 agent 完成任务的必经步骤",
          "对 agent 生成内容保持同样标准，不因为「是模型写的」而放宽"
        ]
      },
      {
        "title": "八、成本与用量估算",
        "items": [
          "扫描消耗 AI credits，计入 Secret Protection AI Credit",
          "自动评审意味着每个 PR 都产生消耗",
          "先按月度 PR 数估算，再决定是否全量开启",
          "对低风险仓库可只在关键路径开启",
          "把用量纳入预算告警，避免月底才发现超支"
        ]
      },
      {
        "title": "九、与仓库级扫描的分工",
        "items": [
          "开发期：security-review 检查变更，尽早拦截",
          "推送期：push protection 阻止已知密钥进入仓库",
          "存量期：仓库级扫描覆盖历史与全量文件",
          "合作方通报：公开仓库命中会通知签发方，但不替你吊销",
          "四层职责写清，避免互相假设对方已经覆盖"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "已按实际使用的工具逐个开启开关",
          "已跑通一次 security-review 并核对结果",
          "命中处置流程有明确负责人",
          "已确认历史泄露另有覆盖手段",
          "评审门禁与分支保护策略一致",
          "误报申诉路径可用",
          "AI credits 用量已估算并纳入预算",
          "四层密钥治理职责已写进文档"
        ]
      }
    ]
  },
  {
    "id": "github-security-advisory-least-privilege-guide",
    "title": "安全公告权限最小化：用自定义仓库角色替代管理员授权",
    "date": "2026-11-21",
    "category": "安全",
    "readTime": "10 分钟",
    "excerpt": "11 月 20 日 GitHub 把安全公告权限转为正式可用：查看、创建编辑管理、接收私密报告、发布并申请 CVE 四项权限可以放进自定义仓库角色，只分配到需要的仓库。这篇教程讲清权限依赖关系、三个仍然受限的动作、角色设计方法，以及漏洞响应流程怎么按新权限重排。",
    "tags": [
      "GitHub",
      "安全公告",
      "最小权限",
      "自定义角色",
      "漏洞响应",
      "企业治理"
    ],
    "featured": false,
    "intro": [
      "漏洞响应里有个长期尴尬：想让业务团队自己处理私密漏洞报告，就得给仓库管理员；想让他们发布安全公告，就得给组织级 security manager。权限一给就是一大片，和最小权限原则直接冲突。",
      "11 月 20 日之后这个矛盾可以解开了：四项公告权限能装进自定义仓库角色，按仓库分配。但合并私有 fork、删除私有 fork、机密评论这三件事仍有额外门槛，流程设计必须把它们考虑进去。"
    ],
    "audience": [
      "负责漏洞响应流程的安全工程师",
      "管理组织角色与权限的 GitHub 管理员",
      "需要自管漏洞报告的业务团队负责人"
    ],
    "format": [
      "按「权限 → 依赖 → 限制 → 角色设计 → 流程 → 审计」组织",
      "权限名称与限制条件严格取自官方说明"
    ],
    "roadmap": [
      "盘点现有管理员授权",
      "确认套餐支持自定义角色",
      "设计两类角色",
      "按仓库分配而非全组织",
      "重排漏洞响应流程",
      "明确受限动作的负责人",
      "做一次演练",
      "回收多余管理员权限"
    ],
    "officialLinks": [
      {
        "label": "Security advisory permissions are now generally available",
        "url": "https://github.blog/changelog/2026-11-20-security-advisory-permissions-are-now-generally-available/",
        "note": "四项权限与限制"
      },
      {
        "label": "GitHub 安全公告文档",
        "url": "https://docs.github.com/en/code-security/security-advisories",
        "note": "公告与私密报告流程"
      }
    ],
    "curatedLinks": [
      "四项权限：查看；创建编辑管理；接收私密报告并关闭重开；发布并申请 CVE",
      "后两项依赖前两项之一",
      "合并临时私有 fork 仍需仓库管理员或 security manager",
      "新权限不能删除临时私有 fork",
      "机密评论要求管理权限加仓库写权限"
    ],
    "downloadIdeas": [
      "做一张权限矩阵：角色、权限、可分配仓库、受限动作、负责人",
      "写一份漏洞响应演练脚本，覆盖从接收报告到发布公告的全链路"
    ],
    "extraSections": [
      {
        "title": "一、四项权限分别能做什么",
        "items": [
          "查看安全公告：看草稿公告、状态与评论",
          "创建、编辑与管理：在查看基础上创建编辑公告、评论、管理协作者、创建临时私有 fork",
          "接收私密漏洞报告并关闭或重开公告",
          "发布安全公告并申请 CVE",
          "权限同时作用于仓库安全公告与私密漏洞报告"
        ]
      },
      {
        "title": "二、依赖关系不能跳级",
        "items": [
          "接收私密报告要求先有查看或管理权限",
          "发布并申请 CVE 同样要求先有查看或管理权限",
          "只给发布权限是无效配置",
          "设计角色时按「基础 + 附加」两层来搭",
          "变更后用一个测试账号验证实际可见范围"
        ]
      },
      {
        "title": "三、三个仍然受限的动作",
        "items": [
          "合并临时私有 fork 的改动仍需仓库管理员或 security manager",
          "拥有新权限的人不能删除临时私有 fork",
          "机密评论只对同时有管理权限与仓库写权限的人开放",
          "这三步要显式排给具备条件的人",
          "否则流程会在最后一公里卡住"
        ]
      },
      {
        "title": "四、建议的两类角色",
        "items": [
          "响应角色：查看 + 接收私密报告，给一线值班与安全接口人",
          "处置角色：创建编辑管理 + 发布并申请 CVE，给固定的公告负责人",
          "两类都只分配到该团队维护的仓库",
          "合并与清理由仓库管理员承担，写进流程说明",
          "避免造出一个「什么都能干」的万能角色"
        ]
      },
      {
        "title": "五、按仓库分配而不是按组织",
        "items": [
          "自定义仓库角色的价值在于范围可控",
          "把角色绑定到团队，再限定仓库清单",
          "新仓库创建时按模板继承对应角色",
          "定期核对角色覆盖范围是否随仓库变动漂移",
          "不要用组织级 security manager 图省事"
        ]
      },
      {
        "title": "六、重排漏洞响应流程",
        "items": [
          "接收：响应角色确认报告有效性与影响范围",
          "立项：处置角色创建草稿公告与临时私有 fork",
          "修复：开发在私有 fork 内提交修复",
          "合并：由仓库管理员或 security manager 合并",
          "发布：处置角色发布公告并申请 CVE，随后清理 fork"
        ]
      },
      {
        "title": "七、机密信息怎么放",
        "items": [
          "机密评论需要管理权限加写权限，人少才安全",
          "利用细节不要写进普通评论",
          "报告原文与证据按最小可见范围保存",
          "对外公告与内部细节分两份文档",
          "发布前做一次「可见范围」复核"
        ]
      },
      {
        "title": "八、迁移与权限回收",
        "items": [
          "先列出当前靠管理员权限处理公告的人",
          "为他们创建对应自定义角色并验证可用",
          "确认流程跑通后再回收多余管理员权限",
          "保留一个具备合并权限的兜底负责人",
          "回收动作留审批记录，便于解释与回滚"
        ]
      },
      {
        "title": "九、审计与演练",
        "items": [
          "记录谁在什么时间接收、编辑、发布了公告",
          "定期核对角色成员与仓库清单",
          "每季度做一次端到端演练，含合并与清理",
          "演练要覆盖「负责人不在」的替补路径",
          "把演练结论写进流程文档而不是口头传达"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "套餐支持自定义仓库角色",
          "已设计响应与处置两类角色",
          "权限依赖关系配置正确",
          "角色只分配到必要仓库",
          "合并与删除私有 fork 有明确负责人",
          "机密评论范围已收紧",
          "多余管理员权限已回收",
          "已完成一次端到端演练"
        ]
      }
    ]
  },
  {
    "id": "vercel-november-changes-migration-guide",
    "title": "Vercel 11 月变更清单：20MiB 请求体、Priority、秒级部署与两处退役",
    "date": "2026-11-21",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "11 月 16 日到 20 日，Vercel 连发六条变更：三级预算、Standard 构建按量计费、lint/typecheck 检查 11 月 30 日移除、秒级静态部署支持更多资源、Priority Projects 公测、Functions 请求体上限 20MiB。这篇教程按「先止损、再优化、后升级」的顺序给出迁移与验收清单，重点讲清哪些改动有硬期限、哪些会静默改变行为。",
    "tags": [
      "Vercel",
      "迁移",
      "构建计费",
      "防火墙",
      "预算",
      "函数限制"
    ],
    "featured": false,
    "intro": [
      "平台变更最怕的不是新增功能，而是「悄悄改了默认行为」：检查被移除后不再拦、构建位不再赠送、中间件突然读不到请求体。这三件事都发生在这批更新里。",
      "所以处理顺序很重要：先处理有硬期限和会静默失效的项，再评估要花钱的升级项，最后才是能顺手吃到收益的优化项。"
    ],
    "audience": [
      "在 Vercel 上部署生产项目的开发者与平台团队",
      "负责成本与预算的技术负责人",
      "需要评估 WAF 与客户端脚本防护的安全工程师"
    ],
    "format": [
      "按「期限项 → 行为变更项 → 付费升级项 → 优化项 → 验收」组织",
      "价格、限额与日期均取自官方公告，不做推测"
    ],
    "roadmap": [
      "盘点 lint/typecheck 检查依赖",
      "在 11 月 30 日前完成迁移",
      "确认团队是否受构建计费影响",
      "设置项目级预算与暂停",
      "评估 20MiB 请求体的两个代价",
      "按需评估 Priority 与 Page Integrity",
      "把纯静态产物改走秒级部署",
      "按清单逐项验收"
    ],
    "officialLinks": [
      {
        "label": "Native lint and typecheck Deployment Checks deprecated",
        "url": "https://vercel.com/changelog/native-lint-and-typecheck-deployment-checks-are-being-deprecated",
        "note": "11 月 30 日移除"
      },
      {
        "label": "Vercel Functions request bodies up to 20MiB",
        "url": "https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib",
        "note": "开启条件与中间件影响"
      },
      {
        "label": "Priority Projects now in public beta",
        "url": "https://vercel.com/changelog/priority-projects-now-in-public-beta",
        "note": "能力与价格"
      },
      {
        "label": "Single-second static deployments support more assets",
        "url": "https://vercel.com/changelog/single-second-static-deployments-now-support-more-assets",
        "note": "支持类型与上限"
      },
      {
        "label": "Standard builds move to usage-based billing",
        "url": "https://vercel.com/changelog/standard-build-billing-new-teams",
        "note": "新团队计费口径"
      },
      {
        "label": "Set budgets in Spend Management",
        "url": "https://vercel.com/changelog/set-budgets-for-projects-and-products-in-spend-management",
        "note": "三级预算与自动暂停"
      }
    ],
    "curatedLinks": [
      "硬期限：lint 与 typecheck 原生检查 2026 年 11 月 30 日移除",
      "20MiB 请求体需 VERCEL_SUPPORT_LARGE_REQUEST_BODY=1 且函数用 4GB 内存档",
      "开启后 Routing Middleware 不再收到请求体；Edge 仍为 4.5MB 并返回 413",
      "Priority 每项目每月 200 美元；Page Integrity 每 1000 次页面浏览 2 美元",
      "秒级静态部署上限 100 文件、25MB，含 JavaScript 则走构建"
    ],
    "downloadIdeas": [
      "做一张变更影响表：项目、受影响变更、期限、负责人、验收方式",
      "给关键项目设预算并演练一次自动暂停与恢复"
    ],
    "extraSections": [
      {
        "title": "一、先处理有硬期限的项",
        "items": [
          "原生 lint 与 typecheck 检查 11 月 30 日移除",
          "已不能再新增，现有检查到期直接消失",
          "消失时不会报错，质量门禁会静默失效",
          "在 Build and Deployment 设置里找 provider 为 Vercel 的 Lint 与 Typecheck",
          "优先处理那些用来阻塞生产发布的检查"
        ]
      },
      {
        "title": "二、检查迁移的三个去处",
        "items": [
          "Vercel CI：官方推荐路径，与部署解耦",
          "自有 CI（如 GitHub Actions）：控制力最强，需自己维护",
          "Build Command：最省事，但增加构建时间且失败即构建失败",
          "迁移后必须验证失败时确实会阻断发布",
          "把验证结果写进变更记录，而不是只看配置改了"
        ]
      },
      {
        "title": "三、构建计费口径变化",
        "items": [
          "11 月 17 日起新建 Pro 与 Enterprise 团队不含 Standard 构建位",
          "Pro 的 Standard 构建为每构建分钟 0.014 美元",
          "月度用量额度可抵扣构建用量",
          "受影响团队从 Elastic 切回 Standard 也计费",
          "老团队不受影响，但新建团队要重算成本模型"
        ]
      },
      {
        "title": "四、用预算限制爆炸半径",
        "items": [
          "项目预算可只暂停该项目的生产部署",
          "产品预算跟踪单项产品在团队内的花费",
          "组织预算覆盖所有团队，需 Enterprise Flexible Commitment",
          "只有团队与项目预算支持自动暂停",
          "50%、75%、100% 三档通知，别只依赖 100% 那一档"
        ]
      },
      {
        "title": "五、20MiB 请求体的两个代价",
        "items": [
          "必须显式设置 VERCEL_SUPPORT_LARGE_REQUEST_BODY=1",
          "函数需使用 4GB 性能内存档，成本随之变化",
          "按项目按环境生效，可先在 preview 验证",
          "Node.js、Python、Bun 与 Routing Middleware 适用",
          "Edge 运行时仍是 4.5MB，超限返回 413"
        ]
      },
      {
        "title": "六、中间件读不到 body 怎么办",
        "items": [
          "开启后中间件只收到请求头与元数据",
          "依赖 body 做签名校验、鉴权或改写的逻辑会失效",
          "把这类逻辑迁进目标函数内部",
          "官方这样做是为避免 body 双发抬高成本与首字节时间",
          "迁移前先列出所有读 body 的中间件分支"
        ]
      },
      {
        "title": "七、Priority 值不值得开",
        "items": [
          "每项目每月 200 美元，按项目升级",
          "机器人分类、验证状态与名称可用于规则、请求头与日志",
          "Traffic Sources 标记 Tor、VPN、匿名与住宅代理等来源",
          "自定义规则与 IP 封禁限额提升，Pro 40 到 100、Enterprise 250 到 500",
          "限流可按响应状态码或响应头计数，适合统计失败登录"
        ]
      },
      {
        "title": "八、Page Integrity 的正确用法",
        "items": [
          "用 CSP 做发现与拦截，不注入客户端 JavaScript",
          "分 Detect、Review、Block 三阶段，先观察再拦截",
          "审核时记录业务理由，形成资源清单",
          "单独计费：每 1000 次受监控页面浏览 2 美元",
          "Traffic Sources 可能命中真实用户，先观察匹配流量再开拦截"
        ]
      },
      {
        "title": "九、秒级部署适合哪些产物",
        "items": [
          "纯静态报告、落地页、课件附件等无 JavaScript 产物",
          "支持 CSS、JSON、XML、文本、manifest",
          "支持常见图片、字体与 PDF、音视频",
          "上限 100 文件、合计 25MB",
          "含 JS、由 Git 触发或有框架预设与配置文件的项目仍走构建"
        ]
      },
      {
        "title": "十、验收清单",
        "items": [
          "lint 与 typecheck 已在 11 月 30 日前迁走",
          "已验证新流程失败时会阻断发布",
          "已确认团队是否受构建计费影响",
          "关键项目已设预算并演练暂停",
          "读 body 的中间件逻辑已迁移",
          "大请求体路径已在 preview 验证",
          "Priority 与 Page Integrity 的费用已评估",
          "纯静态产物已改走秒级部署"
        ]
      }
    ]
  },
  {
    "id": "copilot-model-deprecation-december-migration-guide",
    "title": "Copilot 12 月 14 日下架 6 个模型：一份能照着做的迁移清单",
    "date": "2026-11-15",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "GitHub 在 11 月 13 日宣布，12 月 14 日从所有 Copilot 体验中下架 Claude Fable 5、Claude Haiku 4.5、Gemini 3.8 Flash、Gemini 4 Argon、Grok 4.6 与 Kimi K3，并给出了替代模型。真正需要动的往往不是界面，而是写死模型 ID 的脚本、按模型计费的路由、固定模型的评测基线和企业的模型策略。这篇教程按「清单 → 影响面 → 迁移顺序 → 验证」给出一份可执行方案。",
    "tags": [
      "GitHub Copilot",
      "模型下架",
      "迁移",
      "企业策略",
      "评测基线"
    ],
    "featured": true,
    "intro": [
      "模型迭代的速度已经快过很多团队的配置管理节奏。11 月 13 日 GitHub 公布了一份下架清单：12 月 14 日起，6 个模型会从 Copilot Chat、inline edits、ask/agent 模式与代码补全里一起消失。替代模型已经给出，但「换哪个」只是第一步。",
      "更麻烦的是隐性依赖：代码里写死的模型名、网关里按模型做的路由、评测集里固定的小模型、按模型名拆分的账单。界面切换是分钟级的事，这些地方不改，12 月 14 日之后会以各种奇怪的报错出现。"
    ],
    "audience": [
      "维护 Copilot 集成、SDK 调用或自建网关的开发者",
      "负责企业模型策略与采购的管理员",
      "用固定模型跑评测、做成本对比的团队",
      "需要提前向业务解释「为什么模型变了」的负责人"
    ],
    "format": [
      "按「清单 → 影响面 → 分线迁移 → 验证」组织，模型名与日期均来自官方公告",
      "只给迁移方法与检查点，不预测替代模型的性能强弱"
    ],
    "roadmap": [
      "导出所有在用的模型 ID",
      "搜索代码与配置里的硬编码",
      "标记受影响的流水线与评测任务",
      "确认企业策略与年度订阅例外",
      "按厂商分线切换替代模型",
      "重跑评测基线并记录差异",
      "更新文档与账单维度",
      "在 12 月 14 日前完成验证"
    ],
    "officialLinks": [
      {
        "label": "Upcoming deprecation of selected GitHub Copilot models in December",
        "url": "https://github.blog/changelog/2026-11-13-upcoming-deprecation-of-selected-github-copilot-models-in-december/",
        "note": "官方下架清单与替代模型"
      },
      {
        "label": "Gemini 4 Hydrogen in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-11-13-gemini-4-hydrogen-in-github-copilot/",
        "note": "Gemini 3.8 Flash 的替代模型"
      },
      {
        "label": "GitHub Copilot 模型文档",
        "url": "https://docs.github.com/en/copilot",
        "note": "当前可用模型与计费口径"
      }
    ],
    "curatedLinks": [
      "下架日期：2026 年 12 月 14 日，覆盖 Chat、inline edits、ask/agent 模式与代码补全",
      "Claude Fable 5 → Claude Fable 5.2；Claude Haiku 4.5 → Claude Haiku 5.5",
      "Gemini 3.8 Flash → Gemini 4 Hydrogen；Gemini 4 Argon → Gemini 4 Carbon",
      "Grok 4.6 → Grok 4.7；Kimi K3 的替代模型待公布",
      "例外：个人年度订阅用户可继续使用 Claude Haiku 4.5"
    ],
    "downloadIdeas": [
      "做一张「模型 ID → 使用位置 → 替代模型 → 负责人」的迁移表",
      "把评测任务里的模型名改成配置项，避免下次再全量改代码"
    ],
    "extraSections": [
      {
        "title": "一、下架清单与替代关系",
        "items": [
          "Claude Fable 5：12 月 14 日下架，替代 Claude Fable 5.2",
          "Claude Haiku 4.5：同时下架，替代 Claude Haiku 5.5，个人年度订阅用户例外",
          "Gemini 3.8 Flash：下架，替代 Gemini 4 Hydrogen",
          "Gemini 4 Argon：下架，替代 Gemini 4 Carbon",
          "Grok 4.6：下架，替代 Grok 4.7",
          "Kimi K3：下架，替代模型待公布，需要准备回退方案"
        ]
      },
      {
        "title": "二、为什么这次不能只看界面",
        "items": [
          "界面里的模型选择器会自动更新，但代码里的模型 ID 不会",
          "按模型名做计费拆分的报表，下架后会出现空维度或对不上账",
          "固定模型的评测任务会直接失败，或者悄悄回退到默认模型，导致结果不可比",
          "企业策略里若显式禁用了替代模型，用户会看不到新模型",
          "文档、培训材料和客户承诺里提到的模型名也需要同步"
        ]
      },
      {
        "title": "三、影响面盘点：五类位置",
        "items": [
          "代码：SDK 调用、API 请求体、agent 配置、CLI 参数里的模型字符串",
          "CI：评测脚本、回归任务、按模型并行的测试矩阵",
          "网关：AI Gateway、自建代理、路由规则与降级链",
          "策略：企业 Copilot 设置里的模型开关与默认启用状态",
          "账务与报表：按模型分组的用量、预算与对外账单"
        ]
      },
      {
        "title": "四、迁移前先冻结评测基线",
        "items": [
          "在下架前用旧模型跑一遍固定任务集，保存通过率、步骤数、耗时与成本",
          "替代模型上线后跑同一套任务，比较差异而不是只看单次体感",
          "记录失败类型：是能力下降、工具调用不兼容，还是提示词需要调整",
          "把结论写进模型准入表，作为后续选型依据",
          "不要在迁移窗口内同时改提示词和模型，否则无法判断差异来源"
        ]
      },
      {
        "title": "五、Claude 线怎么迁",
        "items": [
          "Fable 5 升到 Fable 5.2：注意 5.2 默认要求数据留存，企业需先确认合规",
          "Haiku 4.5 升到 Haiku 5.5：速度敏感型任务先做延迟对比",
          "检查是否有按 Fable 5 特调的提示词或工具 schema，换模型后重新验证",
          "个人年度订阅用户不受 Haiku 4.5 下架影响，但团队版仍需迁移",
          "把模型策略里的旧模型开关关掉，避免用户继续选中即将消失的条目"
        ]
      },
      {
        "title": "六、Gemini、Grok 与 Kimi 线怎么迁",
        "items": [
          "Gemini 3.8 Flash → Gemini 4 Hydrogen：轻量任务优先切，注意 Hydrogen 覆盖 Pro 套餐",
          "Gemini 4 Argon → Gemini 4 Carbon：推理与安全场景可在同一任务上对比",
          "Grok 4.6 → Grok 4.7：检查工具调用格式与函数名约束是否变化",
          "Kimi K3 暂无替代：先把依赖它的任务摘出来，临时指向默认模型或人工兜底",
          "所有替代都要确认所在套餐可用，Pro 与 Business 的模型范围不同"
        ]
      },
      {
        "title": "七、企业策略与年度订阅例外",
        "items": [
          "默认启用策略下，替代模型会自动开启，除非管理员关掉全局默认",
          "关掉全局默认的组织，需要为每个替代模型单独打开策略",
          "显式禁用过替代模型的组织，会在下架后出现「无模型可用」的空窗",
          "年度订阅的 Haiku 4.5 例外只针对个人订阅者，不覆盖企业席位",
          "策略变更要留审批记录，方便解释为什么某个人看不到新模型"
        ]
      },
      {
        "title": "八、改代码：把模型名变成配置",
        "items": [
          "把所有模型 ID 收进一个配置对象或环境变量，禁止散落在业务代码里",
          "为每次调用保留一个降级链，主模型不可用时自动切换备用模型",
          "对模型名做启动校验：不在允许清单里就快速失败，而不是运行到一半才报错",
          "日志里记录实际使用的模型与版本，方便账单核对与问题复现",
          "在 SDK 升级说明里标注模型迁移，避免下游团队重复踩坑"
        ]
      },
      {
        "title": "九、迁移窗口与验证",
        "items": [
          "第一周：完成盘点与基线，确认替代模型在当前套餐可用",
          "第二周：在测试环境切换，跑评测集与关键业务流程",
          "第三周：灰度到少量用户，观察失败率、延迟与成本",
          "第四周：全量切换，保留一周回退窗口但不再新增旧模型调用",
          "12 月 14 日后：清理旧模型配置与文档，避免误导后来者"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "已导出全部在用的模型 ID 与调用位置",
          "已完成旧模型的评测基线",
          "已确认替代模型在套餐内可用",
          "已更新企业模型策略与默认启用设置",
          "已把模型名改为配置项并加启动校验",
          "已准备 Kimi K3 的临时替代方案",
          "已更新账单维度与对外文档",
          "已在 12 月 14 日前完成全量验证"
        ]
      }
    ]
  },
  {
    "id": "github-ai-scan-rest-api-governance-guide",
    "title": "AI Scan 批量治理：用 REST API 管组织和仓库的两级开关",
    "date": "2026-11-15",
    "category": "安全",
    "readTime": "10 分钟",
    "excerpt": "11 月 13 日，GitHub 给 AI Scan for repositories 加了 REST API：组织与仓库两级都能开关，设置项叫 repository_scan，可以写进 IaC 批量滚动。继承规则、422 报错、AI credits 和适用范围都有明确边界。这篇教程把 API 形态、权限、继承链、滚动策略和验收清单讲清楚，适合要管几十上百个仓库的安全与平台团队。",
    "tags": [
      "GitHub",
      "AI Scan",
      "Code Scanning",
      "REST API",
      "安全治理",
      "IaC"
    ],
    "featured": false,
    "intro": [
      "安全能力上线的第一道坎不是「有没有」，而是「能不能批量开」。仓库一多，逐个点设置既慢又容易漏，出了问题还很难证明覆盖范围。11 月 13 日 GitHub 给 AI Scan for repositories 补上了 REST API，组织与仓库两级都能程序化管理。",
      "但批量开关最容易踩的是继承与报错：组织关了仓库开不了，企业策略不允许时请求整体失败，两个设置放在一个请求里还会一起回滚。先把这些规则弄明白，再写脚本。"
    ],
    "audience": [
      "管理大量仓库的安全工程师与平台团队",
      "用 Terraform、脚本或内部平台做安全配置的 DevOps",
      "需要向审计解释覆盖范围的负责人"
    ],
    "format": [
      "按「API → 权限 → 继承 → 批量 → 报错 → 成本 → 清单」组织",
      "接口路径与字段名直接取自官方说明，不扩展未文档化参数"
    ],
    "roadmap": [
      "确认企业已允许 AI Scan",
      "确认仓库类型与许可",
      "读取组织当前设置",
      "小批量试开并验证继承",
      "写进 IaC 与审批流程",
      "处理 422 与回滚",
      "观察 credits 消耗",
      "按清单验收"
    ],
    "officialLinks": [
      {
        "label": "Manage AI Scan for repositories using the REST API",
        "url": "https://github.blog/changelog/2026-11-13-manage-ai-scan-for-repositories-using-the-rest-api/",
        "note": "接口、继承规则与限制"
      },
      {
        "label": "GitHub Code Scanning 文档",
        "url": "https://docs.github.com/en/code-security/code-scanning",
        "note": "AI Scan 与 code scanning 基础"
      }
    ],
    "curatedLinks": [
      "新字段：repository_scan，取值 enabled / disabled",
      "组织端点：GET/PATCH /orgs/{org}/code-scanning/ai-scan",
      "仓库端点：GET/PATCH /repos/{owner}/{repo}/code-scanning/ai-scan",
      "与 pr_scan 可在同一请求更新，任一被阻止则整体 422、都不生效",
      "开启不会自动扫描，每次扫描消耗 Code Security AI credits"
    ],
    "downloadIdeas": [
      "写一个只读盘点脚本，先输出组织与仓库的当前开关状态",
      "把 AI Scan 开关纳入仓库创建模板，新仓库默认继承组织策略"
    ],
    "extraSections": [
      {
        "title": "一、这次新增了什么",
        "items": [
          "AI Scan for repositories 支持用 REST API 开关",
          "新增设置字段 repository_scan，取值 enabled 或 disabled",
          "组织级与仓库级各有一组 GET/PATCH 端点",
          "可与已有的 pr_scan 设置在同一请求中更新",
          "能力处于公开预览阶段，接口可能继续调整"
        ]
      },
      {
        "title": "二、谁能调用",
        "items": [
          "组织所有者与安全经理可以管理组织级设置",
          "仓库管理员可以将单个仓库退出继承",
          "企业所有者必须先在 enterprise policy 中允许 AI Scan",
          "适用仓库：组织拥有的公开仓库，以及有 Code Security 或 GHAS 的私有/内部仓库",
          "GitHub Enterprise Server 不支持该能力"
        ]
      },
      {
        "title": "三、继承规则",
        "items": [
          "组织关闭时，下属仓库不能自行开启",
          "组织开启时，仓库默认继承，也可以单独选择退出",
          "企业策略不允许时，开启请求返回 422",
          "继承是「组织兜底、仓库微调」，不是两边平级投票",
          "排障时先看组织与企业策略，再看仓库自身设置"
        ]
      },
      {
        "title": "四、把开关写进 IaC",
        "items": [
          "先 GET 读取现状，避免 PATCH 覆盖掉别人刚改的设置",
          "把组织级设为唯一事实来源，仓库级只记录显式例外",
          "仓库创建模板里默认继承组织设置，减少新仓库漏配",
          "变更走 PR 与审批，配置也是代码",
          "定期跑一次漂移检测，发现被手工改回的仓库"
        ]
      },
      {
        "title": "五、422 从哪来",
        "items": [
          "企业策略不允许 AI Scan",
          "组织已关闭，仓库却请求开启",
          "同一请求里 pr_scan 与 repository_scan 有一个被阻止",
          "权限不足或令牌缺少对应 scope",
          "处理原则：先修策略与父级设置，不要靠重试绕过"
        ]
      },
      {
        "title": "六、开启不等于扫描",
        "items": [
          "打开开关只代表允许使用，不会自动启动扫描",
          "有写权限的用户仍需按需触发扫描",
          "每次扫描消耗 GitHub Code Security AI credits",
          "批量开启前先估算扫描频率与 credits 预算",
          "把「开了多少仓库」和「实际扫了多少次」分开统计"
        ]
      },
      {
        "title": "七、适用面与例外",
        "items": [
          "公开仓库要求由组织拥有",
          "私有与内部仓库需要 Code Security 或 GHAS",
          "GHES 环境完全不在支持范围",
          "企业策略是总闸，组织与仓库都在其下",
          "审计时要同时给出企业、组织、仓库三层的证据"
        ]
      },
      {
        "title": "八、滚动发布策略",
        "items": [
          "第一批选 5 到 10 个低风险仓库，验证接口与继承",
          "第二批覆盖核心业务仓库，观察扫描耗时与误报",
          "第三批全量，保留一份例外清单",
          "每批之间留观察窗口，不要一次性全开",
          "异常时先关组织级开关止损，再逐仓排查"
        ]
      },
      {
        "title": "九、和 pr_scan 的关系",
        "items": [
          "pr_scan 管 Pull Request 扫描，repository_scan 管仓库级扫描",
          "两者可以分开配置，也可以在同一请求里一起改",
          "任一设置被阻止时，整个请求 422 且两项都不变",
          "不要假设「改一个成功、另一个失败」的部分成功语义",
          "脚本里要显式处理 422，并回读确认实际状态"
        ]
      },
      {
        "title": "十、验收清单",
        "items": [
          "企业策略已允许 AI Scan",
          "已确认目标仓库类型与许可匹配",
          "已完成组织与仓库现状盘点",
          "IaC 中组织级为唯一事实来源",
          "仓库级例外有清单与负责人",
          "422 处理与回读校验已实现",
          "credits 预算与扫描频率已评估",
          "漂移检测已上线并定期执行"
        ]
      }
    ]
  },
  {
    "id": "vercel-build-capacity-sandbox-decision-guide",
    "title": "Vercel 三处提速：64GB 构建磁盘、亚秒级沙箱快照与决策模型",
    "date": "2026-11-15",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "11 月上旬 Vercel 连发几条更新：构建磁盘从 32GB 提到 64GB，Sandbox 快照中位创建时间从 4.4 秒降到 0.4 秒以内，AI Gateway 接入 Gemini Decision 1 直接输出布尔、选项与评分。三条更新分别对应构建、运行时与请求决策三个环节。这篇教程讲清各自的实际收益、边界与验收方法，避免把「容量变大」误当成「可以随便堆文件」。",
    "tags": [
      "Vercel",
      "构建优化",
      "Sandbox",
      "AI Gateway",
      "决策模型",
      "可观测性"
    ],
    "featured": false,
    "intro": [
      "构建失败有很多种，磁盘写满是最容易被误判成内存不足的一种；agent 慢也有很多种，环境恢复往往比模型推理更耗时；路由判断看似很轻，却经常被迫调用大模型生成一段 JSON。Vercel 这三条更新，正好各打中一个。",
      "三条更新都不需要改配置：磁盘自动扩容、新快照自动用新格式、决策模型按调用计费。真正要做的不是「打开开关」，而是确认自己的项目能否吃到收益，以及边界在哪里。"
    ],
    "audience": [
      "在 Vercel 上跑 monorepo、原生依赖或大型静态生成的开发者",
      "用 Sandbox 跑 agent 任务、关心冷启动的团队",
      "需要做请求路由、策略判断与工具过滤的 AI 应用开发者"
    ],
    "format": [
      "按「构建 → 沙箱 → 决策 → 成本 → 验收」组织，数字均取自官方公告",
      "只讲已文档化的行为，不推测未公布的配额"
    ],
    "roadmap": [
      "确认当前构建失败是否与磁盘有关",
      "检查构建缓存与产物清理",
      "确认沙箱是否使用持久化模式",
      "评估存量快照是否需要重建",
      "选一个路由场景试用决策模型",
      "设置阈值与兜底逻辑",
      "观察日志与预算",
      "按验收清单核对"
    ],
    "officialLinks": [
      {
        "label": "Build disk space increased to 64 GB",
        "url": "https://vercel.com/changelog/build-disk-space-on-vercel-increased-to-64-gb",
        "note": "构建磁盘扩容范围"
      },
      {
        "label": "Sandbox snapshot creation up to 10x faster",
        "url": "https://vercel.com/changelog/vercel-sandbox-snapshot-creation-is-now-up-to-10x-faster",
        "note": "快照格式与恢复速度"
      },
      {
        "label": "Gemini Decision 1 on AI Gateway",
        "url": "https://vercel.com/changelog/gemini-decision-1-now-available-on-ai-gateway",
        "note": "决策模型接口与模态"
      },
      {
        "label": "Speed Insights and Web Analytics custom environments",
        "url": "https://vercel.com/changelog/speed-insights-and-web-analytics-now-support-custom-environments",
        "note": "自定义环境数据归属"
      }
    ],
    "curatedLinks": [
      "构建磁盘：32GB → 64GB，Basic 与 Standard 对齐 Enhanced/Turbo",
      "快照：中位创建 4.4s → 0.4s 以内，恢复 p50 500ms → 250ms",
      "决策模型调用名：google/gemini-decision-1",
      "决策调用计入日志与预算，不生成输出 token",
      "自定义环境：数据不再归到 Preview，历史数据不重算"
    ],
    "downloadIdeas": [
      "记录一次构建的磁盘峰值与产物大小，判断 64GB 是否是瓶颈",
      "给决策模型写一份阈值表：大于多少概率才自动路由"
    ],
    "extraSections": [
      {
        "title": "一、三处提速分别解决什么",
        "items": [
          "构建磁盘：解决依赖与生成文件把磁盘写满导致的失败",
          "沙箱快照：解决每次任务开工前环境恢复太慢",
          "决策模型：解决路由与策略判断必须生成文本再解析的问题",
          "三者共同点是「不改变业务代码也能吃到收益」",
          "但都不是无限资源，边界比收益更值得先看"
        ]
      },
      {
        "title": "二、64GB 磁盘的实际收益",
        "items": [
          "Basic 与 Standard 构建机从 32GB 提升到 64GB",
          "Enhanced 与 Turbo 原本就是 64GB，现在四类机器持平",
          "适用于所有套餐与构建机类型，不额外收费",
          "不需要改配置，新构建自动生效",
          "对 monorepo、原生依赖、大型静态生成项目收益最明显"
        ]
      },
      {
        "title": "三、构建缓存与磁盘的边界",
        "items": [
          "磁盘变大不等于可以不做缓存清理",
          "构建缓存应只保留命中率高的目录，避免把旧产物越堆越多",
          "大文件不要进仓库，改用对象存储或构建时下载",
          "磁盘告警仍要监控，别等到再次写满才发现",
          "构建日志里要能区分「磁盘不足」与「内存不足」"
        ]
      },
      {
        "title": "四、Sandbox 快照为什么快了",
        "items": [
          "改用 Vercel Hive Snapshot（VHS）格式复用帧",
          "索引方式更高效，读写可以更多并行",
          "基础镜像与用户数据可以并行恢复",
          "中位创建时间从 4.4 秒降到 0.4 秒以内",
          "恢复 p50 从 500 毫秒降到 250 毫秒"
        ]
      },
      {
        "title": "五、VHS 格式与存量快照",
        "items": [
          "新快照自动使用新格式，无需配置",
          "已有快照保持旧格式，不会自动迁移",
          "想要提速的老项目需要重建一次快照",
          "持久化沙箱默认在会话结束时自动快照，下次从最新恢复",
          "快照不是备份，关键数据仍要落持久化存储"
        ]
      },
      {
        "title": "六、决策模型是什么",
        "items": [
          "Gemini Decision 1 是多模态决策模型，不生成文本",
          "输出包括布尔概率、选项与评分",
          "可处理文本、图片、音频、视频与 PDF",
          "调用名 google/gemini-decision-1",
          "适合路由、策略判断、工具过滤与结果排序"
        ]
      },
      {
        "title": "七、用决策模型做路由",
        "items": [
          "把「是否转人工」「是否退款」「该调哪个工具」拆成独立问题",
          "为每个问题设置阈值，而不是只看概率最高的选项",
          "低置信度时走兜底：规则、人工或默认模型",
          "把决策结果与最终人工判断做对比，持续校准",
          "不要在决策模型里塞超长上下文，输入越长越难稳定"
        ]
      },
      {
        "title": "八、接口与模态限制",
        "items": [
          "AI SDK 支持 PDF、音频、视频输入，需要 AI SDK 7",
          "TypeSafe 兼容 API 与 Decisions API 只支持文本与图片",
          "决策调用会出现在日志里，并与普通请求一起计入预算",
          "不同接口的返回结构不同，封装时要统一成内部格式",
          "上线前用真实样本覆盖每种模态，别只测文本"
        ]
      },
      {
        "title": "九、成本与可观测",
        "items": [
          "决策模型按调用计费，不按输出 token 计费",
          "把决策调用单独打标签，避免和生成调用混在一个预算项",
          "记录每次决策的输入摘要、概率与最终动作",
          "定期抽样复核，防止阈值漂移导致错误路由",
          "自定义环境的数据归属已拆分，分析时注意历史口径"
        ]
      },
      {
        "title": "十、验收清单",
        "items": [
          "已确认构建失败是否由磁盘导致",
          "已清理低命中率缓存与大产物",
          "已确认沙箱使用持久化模式",
          "存量快照已评估是否重建",
          "已选一个路由场景完成决策模型对比",
          "阈值与兜底逻辑已写入代码",
          "决策调用已单独标记并纳入预算",
          "自定义环境报表口径已更新说明"
        ]
      }
    ]
  },
  {
    "id": "claude-fable-5-2-copilot-retention-policy-guide",
    "title": "Claude Fable 5.2 接入 Copilot：能力提升、数据留存与企业管理策略",
    "date": "2026-11-12",
    "category": "AI 编程",
    "readTime": "12 分钟",
    "excerpt": "Claude Fable 5.2 在 11 月 9 日进入 GitHub Copilot，早期测试里比 Fable 5.1 解决更多任务、用的步骤和工具调用更少。但这次更新真正的门槛不在模型强弱，而在数据留存：Fable 5.2 默认要求 Anthropic 保留提示与输出用于安全分类器，企业管理员必须手动打开策略，策略默认关闭；零留存访问只对符合条件的企业开放到年底。这篇教程把能力、可用范围、留存规则、ZDR 豁免窗口、启用流程、成本观测和常见坑一次讲清，给出一份可执行的决策清单。",
    "tags": [
      "Claude Fable 5.2",
      "GitHub Copilot",
      "数据留存",
      "ZDR",
      "企业策略",
      "模型选型"
    ],
    "featured": true,
    "intro": [
      "11 月 9 日，Anthropic 的 Claude Fable 5.2 在 GitHub Copilot 正式可用。官方给的测试结论是：在大型代码库的复杂多步任务上，它比 Fable 5.1 解决得更多，用的步骤和工具调用更少，还完成了前代漏掉的难题。对每天和 agent 打交道的人来说，少几步就是少几分钟等待和少几十次 token。",
      "但这条更新里最该先读的不是性能，而是数据条款：Fable 5.2 默认需要数据留存，Anthropic 会保留提示与输出用于运行安全分类器；企业策略默认关闭，管理员打开策略就等于确认这个要求；符合条件的部分企业可以通过限时豁免拿到零留存访问，窗口只到年底。能力可以试，合规要先想清楚。"
    ],
    "audience": [
      "负责 Copilot 企业策略与模型准入的平台或 IT 管理员",
      "对代码与提示数据出境、留存有合规要求的安全与法务同学",
      "想评估是否把复杂任务切到 Fable 5.2 的开发者",
      "需要给团队解释「为什么模型看得见却用不了」的团队负责人"
    ],
    "format": [
      "全文按「能力 → 可用范围 → 留存规则 → 启用流程 → 成本 → 选型 → 坑 → 清单」组织",
      "能力结论只引用官方测试口径，不把厂商宣传当成团队实测"
    ],
    "roadmap": [
      "确认团队是否有 Pro+、Max、Business 或 Enterprise 席位",
      "判断当前合规框架能否接受提示与输出留存",
      "核对是否符合零留存豁免条件与时间窗口",
      "由企业管理员启用 Fable 5.2 策略",
      "选一个复杂任务做小范围对比测试",
      "用用量指标观察成本与采纳情况",
      "确定 Fable 5.2 与 Gemini 4 Carbon 的分工",
      "把结论写进模型准入清单并定期复核"
    ],
    "officialLinks": [
      {
        "label": "Claude Fable 5.2 in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-11-09-claude-fable-5-2-in-github-copilot/",
        "note": "官方发布说明与留存条款"
      },
      {
        "label": "Gemini 4 Carbon in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-11-10-gemini-4-carbon-in-github-copilot/",
        "note": "同周另一款可用模型"
      },
      {
        "label": "GitHub Copilot 模型与定价",
        "url": "https://docs.github.com/en/copilot",
        "note": "模型列表与计费口径"
      }
    ],
    "curatedLinks": [
      "上线时间：2026 年 11 月 9 日，GitHub Copilot 正式可用",
      "可用席位：Copilot Pro+、Max、Business、Enterprise",
      "默认状态：企业策略关闭，管理员需在 Copilot 设置中启用",
      "数据留存：默认保留提示与输出用于安全分类器，不用于训练模型",
      "零留存：符合条件的企业可通过限时豁免用到年底，之后需 EFS"
    ],
    "downloadIdeas": [
      "做一张模型准入表，列出模型、数据留存、可用席位、计费方式、审批人五列",
      "把 Fable 5.2 与 Gemini 4 Carbon 各挑一个真实任务做同题对比记录"
    ],
    "extraSections": [
      {
        "title": "一、这次更新到底变了什么",
        "items": [
          "模型：Anthropic 最新的 Fable 系列，Claude Fable 5.2，在 Copilot 正式可用",
          "定位：面向大型代码库里的复杂、多步编码任务，不是给单行补全用的",
          "计费：按厂商标价、走按量计费，不包含在固定席位额度里",
          "灰度：逐步放开，同一组织里不同人看到模型的时间可能不同",
          "策略：企业与商业版管理员必须手动启用，默认是关闭状态"
        ]
      },
      {
        "title": "二、Fable 5.2 强在哪",
        "items": [
          "官方早期测试：解决的任务数量多于 Fable 5.1",
          "效率：完成同类任务使用的步骤与工具调用更少",
          "难题：完成了前代模型漏掉的高难度任务",
          "适用面：跨文件重构、长链路调试、多步 agent 任务更可能受益",
          "注意：这是厂商测试口径，换成你自己的仓库、语言和测试集，结论可能不同"
        ]
      },
      {
        "title": "三、谁能用、在哪用",
        "items": [
          "席位：Copilot Pro+、Max、Business、Enterprise",
          "入口：VS Code、Visual Studio、Copilot CLI、Copilot coding agent、Copilot 应用、github.com、GitHub Mobile、JetBrains、Xcode、Eclipse",
          "选择方式：在模型选择器里直接选 Claude Fable 5.2",
          "企业侧：管理员在 Copilot 设置里打开 Claude Fable 5.2 策略",
          "默认启用逻辑：如果组织关掉了全局默认，新模型不会自动对所有人生效"
        ]
      },
      {
        "title": "四、数据留存：默认开启意味着什么",
        "items": [
          "留存内容：提示与输出，用于运行 Anthropic 的安全分类器，检测有害使用",
          "用途边界：官方声明留存数据不用于训练 Anthropic 的模型",
          "范围差异：除 Fable 5、5.1、5.2 外，其他 Claude 模型仍按零留存运行",
          "策略含义：启用 Fable 5.2 策略，等于组织确认并接受这一留存要求",
          "实操影响：涉及客户数据、未公开源码、密钥片段的仓库，需要先做数据分类再决定是否开放"
        ]
      },
      {
        "title": "五、零留存豁免的时间窗口",
        "items": [
          "适用对象：符合条件的部分企业客户，需通过 GitHub 账号团队确认资格",
          "窗口：在 Anthropic 推进 Enterprise Frontier Safeguards 期间，可用到本日历年底",
          "之后：继续使用需要接入 EFS，EFS 提供自动安全监控与更多数据留存选项，包括自持存储与加密密钥",
          "审批不等于启用：资格通过后，管理员仍要手动打开策略",
          "支持边界：GitHub Support 无法判定资格，也无法代为开启"
        ]
      },
      {
        "title": "六、企业启用流程建议",
        "items": [
          "定决策人：平台、安全、法务三方共同签字，别让 IT 单独背合规责任",
          "先分类：列出会用 Copilot 的仓库与数据等级，标出不能留存的类别",
          "小范围试点：选 5 到 10 个复杂任务场景，记录成功率、步骤数、耗时",
          "再开策略：确认留存条款可接受后，由企业管理员启用，保留审批记录",
          "同步沟通：告诉开发者为什么这个模型可用或不可用，减少「看得见点不了」的困惑",
          "定期复核：豁免到期前一个月启动 EFS 评估，避免年底突然断供"
        ]
      },
      {
        "title": "七、成本与用量观测",
        "items": [
          "计费方式：按量计费、厂商标价，复杂任务消耗的 token 会比小模型高",
          "观测入口：Copilot 用量指标 API 与组织报表，看模型维度与席位维度",
          "预算控制：给试点团队设额度上限，避免一个人跑长任务把月度预算打穿",
          "对比方法：同题分别用 Fable 5.2 与现有默认模型跑一遍，比总成本而不是单价",
          "判断标准：任务一次通过率提升带来的返工减少，能否覆盖模型溢价"
        ]
      },
      {
        "title": "八、模型选型：什么时候用、什么时候不用",
        "items": [
          "适合：跨多个文件的重构、复杂 bug 定位、需要多轮工具调用的 agent 任务",
          "不适合：单文件小改、格式调整、文档改写，这类任务用小模型更快更便宜",
          "安全场景可对比：同周的 Gemini 4 Carbon 主打安全代码生成，可作为评审与修复的备选",
          "合规优先场景：不能接受留存的仓库，直接排除 Fable 5.2，不要靠「少贴敏感内容」来规避",
          "组织策略：把「数据等级 → 可用模型」做成一张表，比逐个案例讨论更省事"
        ]
      },
      {
        "title": "九、常见坑",
        "items": [
          "以为正式可用就等于全员可用：企业策略默认关闭，不开就看不到",
          "以为申请了 ZDR 就自动生效：审批通过后仍需管理员启用策略",
          "以为留存只影响云端：只要请求发到该模型，提示与输出就进入留存链路",
          "以为灰度是故障：同组织不同时间看到模型属正常，别反复提工单",
          "把厂商测试结论直接写进团队规范：没有自己的对比数据，就无法判断是否值得溢价"
        ]
      },
      {
        "title": "十、落地清单",
        "items": [
          "已确认席位类型与可用入口",
          "已完成使用仓库的数据分类",
          "已确认留存条款并获得安全、法务签字",
          "已核对 ZDR 资格与到期时间",
          "已在企业设置中启用策略并留存审批记录",
          "已完成至少 5 个真实任务的对比测试",
          "已在用量报表中设置预算与告警",
          "已把模型准入结论写入团队文档并设定复核日期"
        ]
      }
    ]
  },
  {
    "id": "vercel-toml-migration-multiservice-config-guide",
    "title": "vercel.toml 迁移实战：多服务项目怎么配、和 vercel.json 怎么选",
    "date": "2026-11-12",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "Vercel 在 11 月 2 日支持了 vercel.toml，属性和 vercel.json 完全一致，但能写注释、层级更平。对 monorepo 和多服务项目来说，配置终于能被 review。代价是一个项目只能保留一份配置文件：vercel.toml、vercel.json、vercel.ts 三选一，同时留着两个时另一个会被静默忽略。这篇教程给出最小示例、Services 与 rewrites 写法、从 JSON 迁移的步骤、常见坑和验收清单。",
    "tags": [
      "Vercel",
      "vercel.toml",
      "monorepo",
      "多服务",
      "部署配置",
      "TOML"
    ],
    "featured": false,
    "intro": [
      "配置文件最怕两件事：一是不能写注释，二是嵌套太深没法 review。vercel.json 两条都占，项目一上多服务，rewrites 和 builds 叠起来就很难看懂。11 月 2 日 Vercel 支持 vercel.toml，属性和 JSON 版本一致，但换成 TOML 后可以写注释、结构更平。",
      "迁移本身不难，难的是团队里同时存在 vercel.json、vercel.ts 和新的 vercel.toml。官方明确只认一个，多出来的会被忽略，而且不会有明显报错。这篇教程按「先看清规则、再写配置、最后验收」的顺序讲。"
    ],
    "audience": [
      "用 Vercel 部署 monorepo 或前后端分离项目的前端与全栈工程师",
      "希望把部署配置纳入代码评审的团队负责人",
      "接手了历史 vercel.json、想整理配置的人"
    ],
    "format": [
      "全文按「规则 → 示例 → 多服务 → 迁移 → 坑 → 验收」组织，示例均可直接改用",
      "只讲官方支持的属性，不编造未文档化的字段"
    ],
    "roadmap": [
      "确认项目当前用的是哪种配置文件",
      "读懂三选一的互斥规则",
      "写出最小可用的 vercel.toml",
      "配置 Services 与 rewrites",
      "从 vercel.json 逐步迁移",
      "在 CI 里加 schema 校验",
      "约定团队配置规范",
      "按验收清单核对部署结果"
    ],
    "officialLinks": [
      {
        "label": "Projects can now be configured with vercel.toml",
        "url": "https://vercel.com/changelog/projects-can-now-be-configured-with-vercel-toml",
        "note": "官方发布说明与示例"
      },
      {
        "label": "Vercel 项目配置文档",
        "url": "https://vercel.com/docs",
        "note": "配置属性参考"
      }
    ],
    "curatedLinks": [
      "上线时间：2026 年 11 月 2 日",
      "能力范围：支持 vercel.json 的全部配置属性",
      "格式优势：支持注释、结构更平",
      "互斥规则：vercel.toml、vercel.json、vercel.ts 只能用一个",
      "schema：首行可用 $schema 指向官方 schema 获得补全与校验"
    ],
    "downloadIdeas": [
      "把现有 vercel.json 逐段翻译成 TOML，保留原文件在分支里做对照",
      "做一份团队配置规范：谁改、怎么审、CI 怎么校验"
    ],
    "extraSections": [
      {
        "title": "一、vercel.toml 是什么",
        "items": [
          "Vercel 新增的项目配置文件格式，使用 TOML",
          "支持 vercel.json 的全部配置属性，不存在只支持一半的情况",
          "相比 JSON 的两个实际好处：可以写注释、层级更平",
          "所有项目都可以使用，不限套餐",
          "文件放在项目根目录，和 vercel.json 同一位置"
        ]
      },
      {
        "title": "二、三选一的互斥规则",
        "items": [
          "vercel.toml、vercel.json、vercel.ts 三种格式只能保留一个",
          "同时存在多个时，只有一个生效，其余被忽略且不会明显报错",
          "迁移时先删旧文件再提交新文件，不要长期并存",
          "如果项目用 vercel.ts 做动态配置，就不要引入 toml",
          "团队里应在 README 写清当前使用哪一种，避免后来者加错"
        ]
      },
      {
        "title": "三、最小可用示例",
        "items": [
          "首行写 $schema，指向官方 schema，编辑器可以获得补全与校验",
          "顶层键值对对应原来的项目级设置，例如框架、构建命令、输出目录",
          "注释用井号开头，适合标注「这段为什么这么配」",
          "数组表用双层方括号，例如 [[rewrites]]，与 JSON 的数组元素对应",
          "保存后先本地跑一次构建，再推到预览环境验证"
        ]
      },
      {
        "title": "四、多服务配置",
        "items": [
          "用 [services.frontend] 定义前端服务，root 指向子目录",
          "用 [services.backend] 定义后端服务，root 与 entrypoint 分别指定目录和入口",
          "entrypoint 写法形如 main:app，对应 Python 应用的模块与对象",
          "每个服务可以有独立的运行时与构建配置",
          "服务拆分后，路由要靠 rewrites 明确指向，不能指望自动推断"
        ]
      },
      {
        "title": "五、rewrites 把流量分给服务",
        "items": [
          "第一条规则把 /api/(.*) 指向 backend 服务",
          "第二条规则把 /(.*) 兜底指向 frontend 服务",
          "顺序重要：更具体的规则放前面，兜底放最后",
          "destination 可以写成对象形式指定 service",
          "改完路由务必在预览环境逐条访问验证，尤其是带查询参数的路径"
        ]
      },
      {
        "title": "六、从 vercel.json 迁移的步骤",
        "items": [
          "第一步：复制一份 vercel.json 到临时分支，作为逐段对照的底稿",
          "第二步：先迁移顶层设置，确认构建与输出行为不变",
          "第三步：迁移 rewrites、redirects、headers 等数组段，注意数组表语法",
          "第四步：删除 vercel.json，只保留 vercel.toml，提交到预览分支",
          "第五步：对比预览部署的构建日志与路由行为，确认无差异再合并"
        ]
      },
      {
        "title": "七、常见坑",
        "items": [
          "两个配置文件并存：旧文件被忽略，改新文件却「不生效」，排障方向直接跑偏",
          "把 JSON 的逗号习惯带进 TOML：TOML 不允许尾逗号，会直接解析失败",
          "数组表写成单括号：[[rewrites]] 写成 [rewrites] 后语义完全不同",
          "注释里写敏感信息：配置文件进 Git，注释同样会被提交",
          "本地编辑器没有 schema：拼错键名不会提示，部署时才报错"
        ]
      },
      {
        "title": "八、CI 与本地校验",
        "items": [
          "在 CI 里加一步 TOML 语法解析，解析失败直接挡住合并",
          "用 schema 做键名与类型校验，避免拼写错误拖到部署阶段",
          "预览部署必须跑，配置文件的问题只有真实构建能暴露",
          "把「只允许一个配置文件」写成脚本检查，防止有人补回旧文件",
          "变更配置的 PR 要求至少一人 review，配置也是代码"
        ]
      },
      {
        "title": "九、团队协作规范",
        "items": [
          "单一配置源：全仓库只认一种格式，写进 README",
          "分段注释：每个非默认配置都写一行理由，方便后来者判断能否删",
          "变更记录：路由与服务拆分的改动在 PR 描述里写清影响面",
          "回滚预案：配置类变更出问题时，优先回滚提交而不是线上手改",
          "新项目默认用 toml，老项目按排期迁移，不搞一次性全量替换"
        ]
      },
      {
        "title": "十、验收清单",
        "items": [
          "项目中只剩一个配置文件",
          "TOML 能被解析器与 schema 校验通过",
          "构建命令、输出目录与迁移前一致",
          "Services 的 root 与 entrypoint 指向正确",
          "rewrites 顺序正确，兜底规则在最后",
          "预览环境逐条验证了 API 与页面路径",
          "README 已写明配置格式与修改流程",
          "CI 已加入语法校验与单文件检查"
        ]
      }
    ]
  },
  {
    "id": "github-actions-log-secret-scanning-supply-chain-guide",
    "title": "构建日志里的密钥也会告警：Actions 日志扫描、Dependabot 休眠与依赖拦截三件套",
    "date": "2026-11-12",
    "category": "安全",
    "readTime": "12 分钟",
    "excerpt": "11 月 9 日 GitHub secret scanning 开始扫描 Actions 工作流日志，调试时把 token 打进构建输出也会进告警列表；11 月 10 日官方宣布从 12 月 8 日起对一年无活动的仓库暂停 Dependabot 告警；11 月 2 日 Vercel 开始在安装前和安装中拦截被封锁的 npm 版本。三条更新分别对应检测、覆盖与阻断，拼起来才是一条完整的供应链防线。这篇教程讲清每条的适用范围与限制，给出开启步骤、告警分流和轮换预案。",
    "tags": [
      "Secret Scanning",
      "GitHub Actions",
      "Dependabot",
      "供应链安全",
      "npm",
      "Vercel"
    ],
    "featured": false,
    "intro": [
      "供应链风险很少以「被攻破」的形式出现，更多是「早就泄露了但没人看见」。构建日志里一行 curl 带 token、一个休眠仓库里三年没升的依赖、一次 npm install 拉到的恶意版本，单看都不致命，叠起来就是入口。",
      "11 月上旬三条更新刚好覆盖三个环节：Actions 日志扫描负责发现，Dependabot 策略调整影响覆盖范围，Vercel 的依赖拦截负责在安装阶段阻断。这篇教程按「怎么发现、覆盖到哪、怎么阻断、怎么收尾」讲，最后给一份可以直接照做的清单。"
    ],
    "audience": [
      "负责 GitHub 组织安全配置与 CI/CD 的平台工程师",
      "要处理密钥泄露告警的安全运营同学",
      "用 Vercel 部署、关心依赖供应链的前端团队",
      "需要向管理层解释「为什么休眠仓库也要管」的负责人"
    ],
    "format": [
      "全文按「检测 → 覆盖 → 阻断 → 治理 → 清单」组织，每条更新单独标注适用边界",
      "预览期限制与未覆盖场景明确写出，不把新能力当成万能防线"
    ],
    "roadmap": [
      "确认组织是否具备 Secret Protection 或 GHAS",
      "在企业设置中开启 Actions 日志扫描",
      "梳理一年无活动的仓库清单",
      "决定哪些仓库需要保活或强制安全配置",
      "确认 Vercel 构建拦截是否覆盖现有依赖",
      "建立密钥泄露的轮换与取证流程",
      "把三类告警接入统一看板",
      "按清单完成一次演练"
    ],
    "officialLinks": [
      {
        "label": "Secret scanning 扫描 Actions 工作流日志",
        "url": "https://github.blog/changelog/2026-11-09-secret-scanning-detects-secrets-in-github-actions-workflow-logs/",
        "note": "能力范围与开启方式"
      },
      {
        "label": "Dependabot 告警将在休眠仓库暂停",
        "url": "https://github.blog/changelog/2026-11-10-dependabot-alerts-will-pause-on-inactive-repositories/",
        "note": "生效时间与恢复规则"
      },
      {
        "label": "Vercel 拦截恶意 npm 包",
        "url": "https://vercel.com/changelog/blocking-malicious-npm-packages-before-and-during-installation",
        "note": "构建期拦截机制"
      }
    ],
    "curatedLinks": [
      "Actions 日志扫描：公开预览，工作流结束后扫描日志中的厂商特征",
      "告警去重：结果进入仓库 secret scanning 告警列表，附日志链接，日志删除后告警仍保留",
      "Dependabot：2026 年 12 月 8 日起对一年无活动仓库暂停告警，归档不删除",
      "恢复方式：任意 push、创建仓库或手动开启都会恢复并重置一年计时",
      "Vercel：安装前检查 lockfile、安装中拦截公共 npm 下载，命中即构建失败"
    ],
    "downloadIdeas": [
      "做一张密钥泄露处置卡：发现、验证、轮换、取证、复盘五步",
      "整理休眠仓库清单，标注「仍在使用 / 可归档 / 需保活」三类"
    ],
    "extraSections": [
      {
        "title": "一、三条更新为什么放在一起看",
        "items": [
          "检测：Actions 日志扫描把构建输出纳入密钥发现范围",
          "覆盖：Dependabot 策略调整改变了休眠仓库的漏洞可见度",
          "阻断：Vercel 把恶意依赖拦在安装脚本执行之前",
          "三者共同点是「提前」：提前发现、提前暴露、提前拦截",
          "缺口也很清楚：私库、自建镜像、本地开发环境都不在覆盖内"
        ]
      },
      {
        "title": "二、Actions 日志扫描怎么工作",
        "items": [
          "触发时机：工作流运行完成后，扫描该次运行的日志",
          "匹配方式：按服务商提供的密钥特征匹配，不是通用文本搜索",
          "结果位置：仓库的 secret scanning 告警列表，和代码告警并列",
          "附带信息：告警里给出回到该次 Actions 日志的链接",
          "有效性校验：支持的密钥类型会调用服务商接口验证是否仍有效"
        ]
      },
      {
        "title": "三、开启条件与范围",
        "items": [
          "套餐要求：GitHub Enterprise Cloud，且拥有 GitHub Secret Protection 或 GitHub Advanced Security",
          "数据驻留：包含 GHE.com 上的企业",
          "操作人：企业所有者",
          "路径：企业设置 → Policies → Advanced Security → All repositories 选择 Enabled",
          "默认状态：关闭；只对已启用 secret scanning 的仓库生效"
        ]
      },
      {
        "title": "四、预览期的四个限制",
        "items": [
          "不回溯：只扫描开启之后的运行，历史日志不会补扫",
          "不覆盖：通用规则、自定义规则、AI 检测的密钥都不会命中",
          "不报打码内容：Actions 已自动掩码的密钥不会产生告警",
          "不通知：预览期不发送通知，必须主动查看告警列表",
          "结论：开启只是起点，历史泄露仍要靠人工排查与轮换"
        ]
      },
      {
        "title": "五、Dependabot 的休眠策略",
        "items": [
          "生效时间：2026 年 12 月 8 日",
          "判定标准：过去一年没有向任意分支或标签 push、没有创建仓库、没有开启告警",
          "处理方式：暂停告警，已有告警归档而非删除",
          "恢复方式：任意一次 push 自动恢复，也可在仓库设置里手动开启，归档告警回归且计时重置",
          "例外：启用强制安全配置且包含 Dependabot 告警的仓库、企业策略禁止管理员开关的仓库不会被暂停",
          "范围：github.com 全套餐与带数据驻留的 Enterprise Cloud，不含 GitHub Enterprise Server"
        ]
      },
      {
        "title": "六、Vercel 的构建期拦截",
        "items": [
          "检查依据：按具体包版本维护的封锁清单，因恶意代码或漏洞被列入",
          "安装前：检查受支持的 lockfile，包括从构建缓存恢复依赖的场景",
          "安装中：拦截受影响的公共 npm 下载，阻止安装脚本执行",
          "命中表现：部署失败，错误信息给出包名与版本，并尝试让受影响缓存失效",
          "恢复方式：升级到安全版本、更新 lockfile、重新部署",
          "覆盖范围：所有套餐的新构建自动生效，无需配置；私有 registry 不在范围内"
        ]
      },
      {
        "title": "七、组合起来的治理逻辑",
        "items": [
          "发现层：代码、issue、PR、wiki、日志，凡是密钥可能落地的地方都要有扫描",
          "分诊层：有效性校验优先处理仍有效的密钥，已失效的降级处理",
          "阻断层：依赖安装阶段拦截，避免恶意脚本在构建机上执行",
          "覆盖层：休眠仓库要么保活、要么进强制安全配置，不能放任失明",
          "复盘层：每次真实告警都要回溯「为什么会进日志」，改流程而不是只删日志"
        ]
      },
      {
        "title": "八、落地步骤",
        "items": [
          "第一天：确认套餐与许可，开启 Actions 日志扫描",
          "第二天：导出一年无 push 的仓库清单，标注业务状态",
          "第三天：对仍在服务的休眠仓库加强制安全配置或安排保活",
          "第四天：核对 Vercel 项目依赖，确认封锁清单能覆盖主要依赖",
          "第五天：把三类告警接到同一个看板，指定值班人",
          "第六天：写密钥轮换预案，明确谁有权吊销、多久完成",
          "第七天：做一次演练，故意在测试仓库打印假 token，验证告警链路"
        ]
      },
      {
        "title": "九、常见误区",
        "items": [
          "以为开启日志扫描就万事大吉：历史日志不回溯，旧泄露仍需排查",
          "以为告警等于泄露：先用有效性校验确认，再决定轮换范围",
          "把休眠仓库当成安全仓库：代码不动，依赖照样会被新漏洞击中",
          "把 Vercel 拦截当成唯一防线：只覆盖清单内版本，私库与本地安装绕得过去",
          "只删日志不查来源：密钥为什么会被打印，流程问题不解决还会再犯"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "已确认组织具备 Secret Protection 或 GHAS",
          "已开启 Actions 工作流日志扫描并验证告警可见",
          "已导出休眠仓库清单并完成分类",
          "仍在服务的休眠仓库已加入强制安全配置",
          "已确认 Vercel 构建拦截对现有 lockfile 生效",
          "已建立密钥轮换责任人与时限",
          "三类告警已接入统一看板并设值班",
          "已完成一次从告警到轮换的完整演练"
        ]
      }
    ]
  },
  {
    "id": "2027-guangdong-shengkao-gonggao-jiaofei-zhunkaozheng-bishi-guide",
    "title": "2027 广东省考公告解读：10293 名招录、缴费确认与 12 月 6 日笔试全流程",
    "date": "2026-11-08",
    "category": "考公",
    "readTime": "12 分钟",
    "excerpt": "2027 年度广东省考公告已于 2026 年 10 月 30 日发布，计划招录 10293 名，报名 11 月 2 日至 6 日已经截止，接下来真正的关键动作是 11 月 14 日 9:00 至 16 日 16:00 的缴费确认——成功缴费才算确认参加考试，未缴视为自动放弃，且没有补缴通道。这篇教程按官方公告拆开讲：年龄与学历门槛、五个节点、缴费与退费规则、准考证与笔试当天安排、三类职位的成绩计算、面试比例与体测、国考省考双线衔接，最后给一份按日期排的行动清单。",
    "tags": [
      "2027广东省考",
      "省考公告",
      "缴费确认",
      "准考证",
      "笔试成绩",
      "面试比例"
    ],
    "featured": true,
    "intro": [
      "广东 2027 年度省考公告在 10 月 30 日 16:50 由省委组织部、省人力资源社会保障厅联合发布，招录规模、报名窗口、缴费时间、笔试日期一次性全部落地。此前各类“预计 10 月中下旬发公告”“预测 12 月上旬笔试”的说法可以停用了，后续只认三个官方域名。",
      "对已经报上名的人来说，最容易出问题的不再是选岗，而是 11 月 14 日开启的缴费确认：官方写得很清楚，成功缴费视为确认参加考试，未按期缴费视为自动放弃考试资格。这篇教程把公告里与考生直接相关的条款按顺序拆开，给出每个节点的动作、易错点和核验方式。"
    ],
    "audience": [
      "已报名 2027 广东省考、等待缴费确认的考生",
      "同时准备 11/29 国考与 12/6 省考、需要排双线计划的人",
      "想提前了解广东省考流程与成绩规则的在校生"
    ],
    "format": [
      "全文按“公告要点 → 节点 → 缴费 → 笔试 → 成绩 → 面试 → 行动”组织，只引用官方公告口径",
      "把已截止、待办、待公布三类状态分开标注，避免把旧预测当现行安排"
    ],
    "roadmap": [
      "确认自己是否已在 11/6 前完成报名",
      "把缴费确认写进日历并设置提醒",
      "弄清报考职位的成绩计算方式",
      "准备资格审核与体测所需材料",
      "按 12/6 倒排国考与省考的复习节奏",
      "打印准考证并核对个人信息",
      "考试当天按下午连考安排体力与交通",
      "持续核对官方后续通知"
    ],
    "officialLinks": [
      {
        "label": "广东省2027年考试录用公务员公告（人事考试局）",
        "url": "https://rsks.gd.gov.cn/wsbs/gwyks/2026/2027gdsk/content/post_4973446.html",
        "note": "公告全文与附件"
      },
      {
        "label": "2027 广东省考考试动态页",
        "url": "https://rsks.gd.gov.cn/wsbs/gwyks/2026/2027gdsk/index.html",
        "note": "报名、缴费、准考证、考试时间"
      },
      {
        "label": "广东省公务员考试录用管理系统",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "缴费确认与准考证下载"
      },
      {
        "label": "广东组织工作网",
        "url": "https://www.gdzz.gov.cn/",
        "note": "公告首发渠道"
      }
    ],
    "curatedLinks": [
      "公告发布：2026 年 10 月 30 日 16:50，省委组织部、省人力资源社会保障厅",
      "招录规模：全省各级机关计划招考公务员 10293 名",
      "报名时间：2026 年 11 月 2 日 9:00 至 6 日 16:00（已截止）",
      "缴费确认：2026 年 11 月 14 日 9:00 至 16 日 16:00；准考证 12 月 2 日 9:00 后",
      "笔试：2026 年 12 月 6 日 14:00-15:30 行测、16:15-18:45 申论",
      "成绩：一般职位行测 50% + 申论 50%，总成绩 = 笔试 50% + 面试 50%"
    ],
    "downloadIdeas": [
      "做一张 11/8 至 12/6 的双线日历，标出国考准考证、国考笔试、省考缴费、省考准考证、省考笔试五个硬节点",
      "整理一份资格审核材料清单，逐项核对取得时间是否在报名首日之前"
    ],
    "extraSections": [
      {
        "title": "一、公告落地：这次确定了什么",
        "items": [
          "发布主体与时间：省委组织部、省人力资源社会保障厅，2026 年 10 月 30 日 16:50，广东组织工作网与人事考试局同步发布",
          "招录规模：全省各级机关计划招考公务员 10293 名，含参照公务员法管理单位工作人员",
          "报考年龄：18 至 38 周岁，即 1987 年 11 月 2 日至 2008 年 11 月 1 日出生；2027 应届硕士、博士以最高学历报考放宽到 43 周岁",
          "更严的岗位年龄：市级以下法院法官助理、检察院检察官助理 18-35 周岁；公安、法院、检察院、监狱戒毒一线警察 18-30 周岁，法医、狱医、心理矫正等特殊职位放宽到 35 周岁；特警 18-25 周岁",
          "学历门槛：国家承认的大专以上；非广东常住户口（生源）报考者需本科以上学历并取得学士以上学位，专门职位除外"
        ]
      },
      {
        "title": "二、五个官方节点，按顺序走",
        "items": [
          "报名：11 月 2 日 9:00 至 6 日 16:00，已截止；系统实时初审，确认报名后不能再改报其他职位",
          "缴费确认：11 月 14 日 9:00 至 16 日 16:00，登录原报名系统缴费",
          "准考证：12 月 2 日 9:00 后在报名系统自行下载并打印",
          "笔试：12 月 6 日 14:00-15:30 行政职业能力测验，16:15-18:45 申论",
          "成绩查询：笔试结束后适时公布成绩与合格分数线，凭身份证号和准考证号登录系统查询"
        ]
      },
      {
        "title": "三、缴费确认：最容易丢资格的一步",
        "items": [
          "规则只有一句但要记住：成功缴费视为确认参加考试，未按期缴费视为自动放弃考试资格",
          "没有补缴通道：16 日 16:00 系统关闭后无法补救，别把操作留到最后半小时",
          "低保对象：先缴纳报名费确认参加考试，再在 11 月 14 日 9:00 至 16 日 16:00 申请退费，顺序不能反",
          "缴费期间开通技术服务咨询热线，对缴费有疑问可直接联系相关考区，不要找第三方代缴",
          "缴完回系统核对状态并保存支付凭证与截图，出现异常第一时间用官方热线核实"
        ]
      },
      {
        "title": "四、准考证与笔试当天",
        "items": [
          "12 月 2 日 9:00 后自行下载打印，建议一次多打印几份并留存电子版",
          "准考证要带到笔试、资格审核、体能测评、面试、体检、心理素质测评各环节，须与本人有效居民身份证同时携带，且身份证信息与报名时一致",
          "12 月 6 日下午连考两科，中间只有 45 分钟；开考 15 分钟后禁止进入考场",
          "提前一天踩点，确认考场入口与交通；跨市考生把返程票订在 19:30 之后",
          "申论 18:45 结束，当天不要安排高强度复盘，把精力留给第二天的状态恢复"
        ]
      },
      {
        "title": "五、笔试成绩怎么算",
        "items": [
          "一般职位：笔试成绩 = 行测 × 50% + 申论 × 50%",
          "行政执法类职位：行测 × 40% + 行政执法专业和申论 × 60%",
          "公安机关执法勤务职位：行测 × 50% + 公安专业和申论 × 50%",
          "笔试成绩四舍五入保留小数点后 2 位；总成绩 = 笔试 × 50% + 面试 × 50%，保留 3 位",
          "总成绩相同：依次比较面试成绩、申论成绩高低确定名次"
        ]
      },
      {
        "title": "六、面试比例与后续环节",
        "items": [
          "招录 1-3 人的职位按 1:3 确定面试对象；招录 4-5 人的按 1:2.5，向下取整后分别为笔试前 10 名、前 12 名",
          "笔试合格人数不足规定比例的，按实际合格人数确定面试对象",
          "公安、法院、检察院、监狱戒毒系统人民警察职位通过资格审核后还要体能测评，可按 1:4 至 1:6 组织递补",
          "部分职位在面试前后组织心理素质测评，结果作为择优确定拟录用人员的重要参考",
          "体检与考察按招录人数等额进行，拟录用名单公示 5 个工作日，新录用公务员试用期一年"
        ]
      },
      {
        "title": "七、报名已止，现在还能做什么",
        "items": [
          "把 11 月 14 日 9:00 写进日历，设两个提醒：14 日上午、15 日晚上，避免拖到最后一天",
          "提前备好支付方式与报名序号，检查报名系统账号还能正常登录",
          "整理资格审核材料：学历学位、基层工作经历、资格证书等取得时间均以报名首日为截止点",
          "国考 11 月 29 日只剩 21 天，主力仍放在国考冲刺，省考复习排在国考之后",
          "用广东近 5-8 年真题熟悉独立命题风格，别把国考题库当成省考的全部"
        ]
      },
      {
        "title": "八、国考与省考怎么衔接",
        "items": [
          "时间关系：国考 11 月 29 日笔试，省考 12 月 6 日笔试，中间只有 7 天",
          "行测可迁移：言语、判断、资料分析的方法通用，重点补广东特色题型与本地素材",
          "申论框架通用：概括、对策、分析、应用文、大作文的结构不变，但广东材料更偏本地治理",
          "国考结束后做 2 套广东真题限时模考，校准两科的时间分配与答题顺序",
          "两边都进面时，结构化表达、自我介绍与岗位认知可以共用一套训练"
        ]
      },
      {
        "title": "九、常见误区与核验清单",
        "items": [
          "以为报名成功就结束：不缴费等于自动放弃，这是每年最高频的失误",
          "把旧预测当现行安排：公告已发布，所有日期以 10 月 30 日公告和后续通知为准",
          "只刷国考题：广东省考独立命题，题型分布与材料风格都有差异",
          "相信“包过”“内部指标”“官方真题”：公告明确不指定用书、不办也不委托培训班",
          "在非官方链接填写身份证与支付信息：只认 gdzz.gov.cn、rsks.gd.gov.cn、ggfw.hrss.gd.gov.cn 三个域名"
        ]
      },
      {
        "title": "十、按日期排的行动清单",
        "items": [
          "11 月 14 日前：设置缴费提醒、备好支付方式、确认账号可登录",
          "11 月 14 日至 16 日：完成缴费并截图存档，回系统核对“已缴费”状态",
          "11 月 23 日至 29 日：打印国考准考证，11 月 29 日参加国考笔试",
          "11 月 30 日至 12 月 5 日：转广东真题，做 2 套限时模考并复盘错题",
          "12 月 2 日：下载打印省考准考证，核对考点与个人信息",
          "12 月 6 日：参加省考笔试，带齐准考证与身份证",
          "12 月中旬起：关注成绩公布、资格审核与体能测评通知"
        ]
      }
    ]
  },
  {
    "id": "copilot-code-review-api-three-layer-policy-guide",
    "title": "Copilot 代码评审接入 API：企业、组织、仓库三层策略落地教程",
    "date": "2026-11-08",
    "category": "AI 编程",
    "readTime": "12 分钟",
    "excerpt": "Copilot 代码评审过去只能在网页上逐个仓库点开关，团队一大就管不过来。11 月 6 日 GitHub 把设置搬进了 REST 与 GraphQL API，分成企业、组织、仓库三层：企业决定全局开关还是下放，组织定默认强度与 runner，仓库定强度、自定义指令和 MCP 工具。同一批更新还加了归属字段，能查清哪条评论来自 Copilot、用了哪档强度、引用了哪些上下文。这篇教程按三层权限模型走一遍，给出调用前置条件、各层能改什么、常见报错和验收清单。",
    "tags": [
      "GitHub Copilot",
      "代码评审",
      "REST API",
      "GraphQL",
      "组织治理",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "代码评审是 AI 编程里落地最快的一环：装上就能用，评论直接落在 PR 上。但真到团队规模，配置就成了麻烦事——几十个仓库要逐个开开关，新仓库建好忘了配，想统一降一档强度得挨个点。网页操作没法版本化，也没法审计谁在什么时候改了哪一层。",
      "GitHub 在 11 月 6 日把 Copilot 代码评审的设置开放到 REST 与 GraphQL API，颗粒度分企业、组织、仓库三层，并给评审评论加了归属字段。这篇教程不铺概念，直接按「谁能改什么、怎么调、调完怎么验」的顺序讲，最后给一份可以照着跑的验收清单。"
    ],
    "audience": [
      "要给多个仓库统一配置 Copilot 评审的平台工程或 DevOps 同学",
      "需要把 AI 评审纳入治理与审计的企业管理员",
      "想搞清楚自己这层权限能改什么、不能改什么的仓库维护者"
    ],
    "format": [
      "全文按为什么上 API → 三层权限 → 前置条件 → 各层操作 → 归属字段 → 自动化 → 报错 → 验收组织",
      "每节给出可核对的动作与判断依据，不堆砌参数表"
    ],
    "roadmap": [
      "理解网页点选在团队规模下的失效点",
      "分清企业、组织、仓库三层各自能改什么",
      "确认 token 类型与权限满足调用条件",
      "在企业层决定集中管理还是下放",
      "在组织层设置默认强度与 runner",
      "在仓库层调强度并控制自定义指令与 MCP",
      "读懂归属字段，把评审质量纳入统计",
      "把配置写进自动化流程并完成验收回滚"
    ],
    "officialLinks": [
      {
        "label": "Copilot code review: API management and review overview updates",
        "url": "https://github.blog/changelog/2026-11-06-copilot-code-review-api-management-and-review-overview-updates/",
        "note": "官方发布"
      },
      {
        "label": "Copilot 代码评审 API 配置文档",
        "url": "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/request-a-code-review/configure-code-review",
        "note": "官方文档"
      }
    ],
    "curatedLinks": [
      "企业管理员可以全局启用或关闭评审，也可以把选择权下放给组织管理员",
      "组织管理员管理启用状态、默认评审强度与 runner 配置",
      "仓库管理员管理评审强度、是否使用自定义指令、是否使用 MCP 工具",
      "企业已经管理的设置，组织层无法覆盖",
      "企业和组织设置端点不支持 GitHub Apps 与 fine-grained PAT",
      "仓库端点两者都支持，读要 Administration read，写要 Administration write",
      "classic PAT 调用仓库端点仍需仓库管理员权限",
      "归属字段可识别 Copilot 的评审与评论、使用的强度、引用的 skills 与 MCP server",
      "评审概览改版：强度与问卷收进页脚，跳过与被排除文件合并为一个区块",
      "关闭再开启评审时，计费与预览设置会被保留"
    ],
    "downloadIdeas": [
      "整理一张三层配置对照表：层级、可改项、前置权限、影响范围",
      "做一份上线前验收清单，含抽查仓库与回滚步骤"
    ],
    "extraSections": [
      {
        "title": "一、为什么要把评审设置搬进 API",
        "items": [
          "网页点选没法版本化，改了什么、谁改的、什么时候改的都留不下来",
          "仓库一多就容易漏配，新仓库建好常常忘了开评审",
          "想统一降一档强度，只能逐个仓库点，规模化团队成本极高",
          "策略只有进了流水线，才能随组织调整自动生效",
          "有了 API 才做得了审计：哪一层在什么时候偏离了基线",
          "归属字段让报表能区分 AI 评论和人类评论，统计口径不再靠猜"
        ]
      },
      {
        "title": "二、三层权限模型先理清",
        "items": [
          "企业层管总开关：要么全企业启用，要么把选择权下放给组织",
          "组织层管启用状态、默认评审强度和 runner 配置",
          "仓库层管评审强度、是否使用自定义指令、是否使用 MCP 工具",
          "企业已经管理的设置，组织层不能覆盖，这是硬边界",
          "层级越高覆盖面越大，一次改动的爆炸半径也越大",
          "排布原则：能被继承的放高层，需要按仓库特性调整的放低层"
        ]
      },
      {
        "title": "三、准备调用条件与凭据",
        "items": [
          "企业和组织级设置端点不支持 GitHub Apps 与 fine-grained PAT，这是设计限制",
          "仓库级端点两者都支持，读取需要 Administration read 权限",
          "仓库级写入需要 Administration write 权限",
          "classic PAT 调仓库端点仍要求仓库管理员身份",
          "REST 与 GraphQL 都能管设置，先确认调的是哪一层对应的端点",
          "建议用独立服务账号或专用 token，不要复用个人长期凭据"
        ]
      },
      {
        "title": "四、企业层：全局开关还是下放",
        "items": [
          "先决定集中管还是交给组织，这个选择决定后面所有流程",
          "集中启用时，全企业组织默认开启评审，组织只能调强度等细节",
          "下放模式只交出开关权，具体强度仍由组织自行决定",
          "关闭再开启时，计费与预览设置会被保留，不必重新配一遍",
          "改之前先导出当前配置快照，出问题能按层回滚",
          "企业策略变更影响面最大，建议走变更审批而不是随手调"
        ]
      },
      {
        "title": "五、组织层：默认强度与 runner",
        "items": [
          "默认强度决定新仓库继承哪一档，直接影响评审深度与耗时",
          "runner 配置决定评审在哪种执行环境里跑，涉及网络与算力边界",
          "REST 接受的强度值与网页端完全一致，不用另记一套枚举",
          "组织设置的响应会列出当前可选的强度档，按返回结果传参最稳",
          "改组织默认值不会追溯修改已经显式设置过的仓库",
          "高频小仓库适合低一档，核心仓库再单独提上去"
        ]
      },
      {
        "title": "六、仓库层：强度、自定义指令与 MCP",
        "items": [
          "仓库可以单独调强度，覆盖组织给的默认值",
          "可以关闭自定义指令，避免仓库规范与组织规范互相打架",
          "可以关闭 MCP 工具，降低外部工具带来的不确定性与数据外流面",
          "自动评审规则的 bypass list 可豁免指定人员，不再触发自动评审",
          "同一 PR 的后续评审中，与本次改动无关的发现会被折叠后隐藏",
          "Balanced 档会用三个评审模型，再由另一个模型汇总结论"
        ]
      },
      {
        "title": "七、读懂评审归属字段",
        "items": [
          "归属字段明确标注哪些评审和评论由 Copilot 产生",
          "元数据可用时，能读到这次评审实际用了哪一档强度",
          "能读到评论引用了哪些 skills、MCP server 与自定义指令",
          "这让「这条建议从哪来」从推断变成可查",
          "配合用量 API 的评审明细对象，可以算处置率与采纳结构",
          "字段缺失时要按「无数据」处理，不要当成「没用自定义指令」"
        ]
      },
      {
        "title": "八、把配置写进自动化流程",
        "items": [
          "新仓库创建后触发脚本，按命名规范自动设强度与开关",
          "组织级定期巡检，把偏离基线的仓库列出来再修",
          "配置变更走 PR 审批，让策略本身也接受评审",
          "把接口返回值落库，形成可追溯的配置历史",
          "失败重试要幂等，重复写不能把已有设置覆盖成默认值",
          "变更日志与仓库事件对齐，排障时能还原时间线"
        ]
      },
      {
        "title": "九、常见报错与权限坑",
        "items": [
          "403 多半是 token 类型不对或权限不足，先确认用的是哪一类凭据",
          "404 常见于仓库路径或组织名拼错，私有仓库还要有对应可见性",
          "用 GitHub App 调企业和组织端点必然失败，换 token 而不是换参数",
          "传了网页端没有的强度档位会被拒绝，以接口返回的候选值为准",
          "企业已锁的设置在仓库层改不动，报错信息通常不会直说原因",
          "限流时看响应头里的剩余额度，别用无脑重试把额度打满"
        ]
      },
      {
        "title": "十、验收清单与回滚",
        "items": [
          "三层各抽一个仓库，确认读到的值与预期一致",
          "用一次真实 PR 验证强度生效，而不是只看接口返回成功",
          "检查报表里归属字段能把 AI 评论和人类评论分开",
          "保留变更前快照，回滚时按层恢复而不是一把全关",
          "观察一周的评审耗时与计费，再决定是否全量推开",
          "把验收结果写进变更记录，方便下一个人接手"
        ]
      }
    ]
  },
  {
    "id": "vercel-tracing-kql-production-debug-guide",
    "title": "Vercel Tracing 正式可用：用 KQL 从慢请求追到具体 span",
    "date": "2026-11-08",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "日志能告诉你出错了，却很难告诉你两秒钟花在哪一层。Vercel Tracing 11 月 6 日转为正式可用，所有套餐都能用：新的 Traces 页面把 trace 与 span 集中展示，支持项目级或团队级范围、KQL 过滤和 Live 模式；CLI 提供 search、inspect、config 三个命令，与网页共用同一套查询语法。Next.js 16.5 起新建项目首次构建成功后自动开启追踪。这篇教程讲清 trace 与日志的分工、采样怎么配、KQL 怎么写，并用一个慢接口案例走完排障全程。",
    "tags": [
      "Vercel",
      "Tracing",
      "KQL",
      "可观测性",
      "Serverless",
      "Next.js"
    ],
    "featured": false,
    "intro": [
      "线上接口变慢，第一反应是翻日志。可日志是离散事件，你能看到「请求完成」，却看不出边缘路由、缓存、函数执行各占了多少时间。Serverless 把一次请求拆到多个组件，这个问题更明显：错误日志指向函数，真正的瓶颈可能在前面某一层。",
      "Vercel Tracing 在 11 月 6 日转为正式可用，把 trace 与 span 放到同一个页面，还给 CLI 配了同一套 KQL。这篇教程按「trace 是什么 → 怎么开 → 怎么查 → 怎么调优」推进，最后用一个慢接口案例把查询串起来，读完可以直接在自己项目里复现。"
    ],
    "audience": [
      "在 Vercel 上跑 Next.js、遇到性能问题只能靠日志猜的开发者",
      "需要给团队建立一套统一排障入口的负责人",
      "想把 trace 查询固化进巡检脚本的运维同学"
    ],
    "format": [
      "全文按概念分工 → 正式版能力 → 采样配置 → 仪表盘 → KQL → CLI → 边界与成本 → 案例 → 清单组织",
      "查询示例都给出可直接粘贴的形式，字段名以实际 schema 为准"
    ],
    "roadmap": [
      "分清日志与 trace 各自回答什么问题",
      "了解正式版新增的页面、命令与留存变化",
      "确认项目是否已开启追踪与采样",
      "在仪表盘里打开第一条 trace 并读懂瀑布",
      "掌握常用 KQL 查询写法",
      "把同一套查询搬到 CLI 做批量检索",
      "避开自动开启、留存与采样的边界",
      "用一个真实慢接口完成端到端排障"
    ],
    "officialLinks": [
      {
        "label": "Vercel Tracing is now generally available",
        "url": "https://vercel.com/changelog/vercel-tracing-is-now-generally-available",
        "note": "官方发布"
      },
      {
        "label": "Vercel Tracing 文档",
        "url": "https://vercel.com/docs/observability/tracing",
        "note": "官方文档"
      }
    ],
    "curatedLinks": [
      "所有套餐可用，价格与 beta 阶段保持一致",
      "Traces 页面统一展示 trace 与 span，可在项目或团队范围切换",
      "支持 Spans 与 Traces 两种列表视图，各自可过滤",
      "KQL 搜索，Live 模式可流式查看新产生的 trace",
      "vercel traces search --query 与仪表盘共用同一套 KQL",
      "vercel traces inspect <request-id> 查看单条 trace 的细节",
      "vercel traces config 管理项目的采样规则",
      "Next.js 16.5 起，新建且含至少一个 Node.js 函数的项目首次构建成功后自动开启",
      "自动开启会注入一条 100% 采样的规则，并在构建时注入 instrumentation",
      "留存：Hobby 3 天、Pro 与 Enterprise 14 天"
    ],
    "downloadIdeas": [
      "整理一份常用 KQL 查询清单，按场景分类",
      "做一张采样率与留存期的决策表"
    ],
    "extraSections": [
      {
        "title": "一、trace 与日志解决的不是同一个问题",
        "items": [
          "日志是离散事件，能回答「发生了什么」",
          "trace 是调用链，能回答「时间花在哪一层」",
          "一次请求跨边缘路由、缓存、函数执行，日志之间对不上号",
          "span 是链路中的一段，带服务名与耗时，是可比较的最小单位",
          "排障顺序通常是先看错误日志定位现象，再拉 trace 定位层级",
          "两者都缺时不要硬猜，先补观测再优化代码"
        ]
      },
      {
        "title": "二、正式版带来了什么",
        "items": [
          "所有套餐可用，定价与 beta 阶段相同，不必重算预算",
          "新增 Traces 页面，把散落在日志里的 trace 集中起来",
          "支持项目级与团队级两种范围，跨项目问题也能查",
          "Spans 与 Traces 两种视图，一个看细节一个看整体",
          "KQL 过滤加 Live 模式，复现中的问题可以边跑边看",
          "CLI 补齐 search、inspect、config，脚本化成为可能",
          "留存时间整体延长，事故回溯不再只有一小时窗口"
        ]
      },
      {
        "title": "三、开通与确认采样",
        "items": [
          "beta 阶段不配采样规则就什么都不收，这是最常见的「没数据」原因",
          "正式版对新建 Next.js 项目默认开启，存量项目仍需手动加规则",
          "自动开启的条件是 Next.js 16.5 起、至少一个 Node.js 函数、首次构建成功",
          "默认注入一条采样 100% 请求的规则，所有环境都生效",
          "构建时注入 instrumentation，框架 span 不需要手工埋点",
          "确认方式：Traces 页面能查到数据，且时间范围与采样规则一致"
        ]
      },
      {
        "title": "四、仪表盘里查第一条 trace",
        "items": [
          "先进入项目的 Traces 页面，确认范围选的是项目还是团队",
          "用 Traces 列表看整体分布，再用 Spans 列表看单段耗时",
          "把时间范围缩到出问题的那几分钟，避免被正常流量淹没",
          "打开单条 trace 看瀑布图，从总耗时往下逐层拆",
          "找耗时最长的 span，而不是第一个标红的 span",
          "记下可疑 span 的服务名与名称，作为下一步过滤条件"
        ]
      },
      {
        "title": "五、KQL 写法与常用查询",
        "items": [
          "span.name:db* AND span.duration > 500 用来找慢数据库段",
          "span.duration > 2000 找超过两秒的段，适合先粗筛",
          "加 --status error 与 --since 1h 找最近一小时内的错误",
          "布尔组合与通配符要收窄范围，全量扫描既慢又费额度",
          "字段名以实际 schema 为准，先小范围试再扩大",
          "把验证过的查询存成模板，团队共用一套口径"
        ]
      },
      {
        "title": "六、CLI 与仪表盘共用查询",
        "items": [
          "vercel traces search --query 接受与页面相同的 KQL，写好就能搬",
          "默认搜整个团队，加 --project 限定到单个项目",
          "vercel traces inspect <request-id> 看单条 trace 的完整细节",
          "vercel traces config 管理采样规则，不必回网页点",
          "把常用查询写进脚本，做成定时巡检与告警前置",
          "CI 里只做只读查询，避免脚本误改采样配置"
        ]
      },
      {
        "title": "七、Next.js 自动开启的边界",
        "items": [
          "只覆盖新建项目，存量项目不会因为升级自动获得数据",
          "只对至少含一个 Node.js 函数的项目生效，纯静态站点不触发",
          "首次成功构建之后才开启，之前的请求没有 trace",
          "100% 采样在生产环境通常偏重，需要按流量调整",
          "退出方式是删掉所有采样规则，只删一条不够",
          "所有环境都会开，测试环境的噪声也会进入同一视图"
        ]
      },
      {
        "title": "八、留存、成本与采样权衡",
        "items": [
          "Hobby 保留 3 天，Pro 与 Enterprise 保留 14 天",
          "采样率直接决定数据量与成本，满采样只适合低流量项目",
          "高频接口降采样，关键链路保持高采样",
          "留存决定你能回看多久，事故复盘常发生在几天之后",
          "观测数据本身含请求参数，注意隐私与合规边界",
          "按周复核一次数据量，比出事时才发现超额更省心"
        ]
      },
      {
        "title": "九、排障案例：一次慢接口",
        "items": [
          "现象：某个 API 路由的 P95 从 300 毫秒涨到 2 秒",
          "第一步用 KQL 过滤该路由相关的 span，限定到故障时间段",
          "瀑布显示函数执行占 1.6 秒，边缘路由与缓存都正常",
          "继续下钻函数内部 span，定位到一次外部请求耗时异常",
          "修复后取同时段 trace 对比，确认总耗时回落到基线",
          "把这条查询固化成巡检脚本，下类似问题直接跑"
        ]
      },
      {
        "title": "十、上线检查清单",
        "items": [
          "确认采样规则覆盖了需要观察的环境",
          "确认留存期满足团队的回溯习惯",
          "关键路由补自定义 span，命名统一便于过滤",
          "常用 KQL 写进 runbook，新人照抄可用",
          "设置成本观察项，按周复核数据量",
          "让团队成员都知道排障从哪个页面开始"
        ]
      }
    ]
  },
  {
    "id": "github-in-slack-teams-agent-workflow-guide",
    "title": "@GitHub 进 Slack 与 Teams：把群聊里的 bug 变成可评审的 PR",
    "date": "2026-11-08",
    "category": "AI Agent",
    "readTime": "10 分钟",
    "excerpt": "@GitHub 在 Slack 与 Teams 里正式可用：在对话中排查 bug、创建 issue、实现改动并打开 PR，不用切出聊天窗口。Teams 侧新增 Canvas，可以在对话旁查看实现计划、代码改动与预览；Slack 侧能从消息自动识别仓库并直接启动会话。便利的另一面是权限和留痕：谁能触发写操作、聊天内容会不会被带进 issue，都需要事先约定。这篇教程给出接入前置、提问模板、从 issue 到 PR 的交接方式，以及一套安全边界清单。",
    "tags": [
      "GitHub",
      "Slack",
      "Teams",
      "编码代理",
      "团队协作",
      "AI Agent"
    ],
    "featured": false,
    "intro": [
      "很多 bug 的第一现场不是 issue 列表，而是群聊：同事贴一张截图、两句复现步骤，讨论几轮就沉下去了。等有人想起来要建 issue，上下文已经散在几十条消息里，补信息比修 bug 还费劲。",
      "@GitHub 现在在 Slack 与 Teams 里正式可用，能把这段搬运省掉：在对话里排查、建 issue、改代码、开 PR。这篇教程重点不在「点哪个按钮」，而在怎么把它用成一条可审计的流程——什么该让它做，什么必须留给人，权限和留痕怎么收。"
    ],
    "audience": [
      "团队日常沟通在 Slack 或 Teams、代码托管在 GitHub 的开发者",
      "想把 bug 讨论直接转成可追踪工单的研发负责人",
      "需要评估机器人在聊天工具里能拿到多少权限的安全同学"
    ],
    "format": [
      "全文按动机 → 能力边界 → 接入前置 → Slack 与 Teams 两条路径 → 提问模板 → issue 到 PR → 审计 → 安全约定组织",
      "给出可直接套用的提问模板与权限收敛建议"
    ],
    "roadmap": [
      "理解群聊上下文丢失的真实成本",
      "分清代理能做与必须由人做的部分",
      "完成应用安装与最小权限授权",
      "在 Slack 里走通第一次提问到建 issue",
      "用 Teams 的 Canvas 做方案对齐",
      "掌握把讨论写成合格 issue 的模板",
      "把 issue 交给代理实现并开 PR",
      "建立归属审计与安全边界"
    ],
    "officialLinks": [
      {
        "label": "@GitHub in Slack and Teams is generally available",
        "url": "https://github.blog/changelog/2026-11-06-github-copilot-in-slack-and-teams-is-generally-available/",
        "note": "官方发布"
      },
      {
        "label": "GitHub in Slack 与 Teams 使用文档",
        "url": "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/github-in-slack",
        "note": "官方文档"
      }
    ],
    "curatedLinks": [
      "在 Slack 与 Teams 里 @GitHub 可以排查 bug、创建 issue、实现改动、打开 PR",
      "Teams 的 Canvas 能在对话旁查看实现计划、代码改动与预览",
      "Slack 会从消息里识别仓库并直接启动会话，不用再手动选",
      "未登录、没有默认仓库、需要切换仓库或申请权限时有对应引导",
      "修复了后续追问可能收不到回复的问题",
      "创建的 issue 与 PR 描述会标注来自哪位用户的会话",
      "标注不包含会话链接，避免把聊天记录整体外泄",
      "写操作依赖仓库访问权限，没有权限就调不动",
      "合并仍需要人工批准，代理不替代评审",
      "跨仓库的大改造建议回 IDE 完成"
    ],
    "downloadIdeas": [
      "整理一份 @GitHub 提问模板：现象、复现、期望、验收",
      "做一张频道权限白名单表"
    ],
    "extraSections": [
      {
        "title": "一、为什么编码代理要进 IM",
        "items": [
          "bug 讨论常发生在聊天里，转成 issue 全靠人工搬运",
          "搬运过程最容易丢上下文：复现步骤、截图、结论各散一处",
          "代理直接在对话里读这些信息，省掉一次转述",
          "交付物仍然是 issue 与 PR，原有流程不用重造",
          "对不写代码的同事，门槛从「会用 Git」降到「会 @ 一下」",
          "真正的收益是缩短从发现问题到有人动手之间的空档"
        ]
      },
      {
        "title": "二、它能做什么、不能做什么",
        "items": [
          "能做：查 bug、建 issue、实现改动、开 PR",
          "能在 Teams 的 Canvas 里展示实现计划、代码改动与预览",
          "不能替代评审，合并依然要人批准",
          "不能越过仓库权限，没有访问权时连读都读不到",
          "跨仓库、跨服务的大改造仍建议回 IDE 做",
          "对模糊需求的判断力有限，描述越差产出越差"
        ]
      },
      {
        "title": "三、接入前：仓库与权限",
        "items": [
          "确认 Slack 或 Teams 工作区已安装 GitHub 应用",
          "只授权必要仓库，别一上来就给整个组织",
          "确认应用身份有创建分支与 PR 所需权限",
          "私有仓库需要额外授权，否则会表现为「找不到仓库」",
          "约定哪些频道允许触发写操作，哪些只允许查询",
          "指定一名管理员负责应用授权变更，避免多人乱改"
        ]
      },
      {
        "title": "四、Slack 里的最小上手路径",
        "items": [
          "在频道里 @GitHub 描述问题，附上复现步骤与截图",
          "它会从消息内容识别仓库并直接启动会话，不必再选一次",
          "没有默认仓库或需要切换时，按提示完成一次设置",
          "需要应用权限时走一次授权，之后不再重复弹",
          "后续追问现在能稳定接上，不会出现「问了两遍没回应」",
          "第一次试点选低频仓库，出错也不会影响主流程"
        ]
      },
      {
        "title": "五、Teams 里的 Canvas 协作",
        "items": [
          "在对话旁打开 Canvas，先看实现计划再看代码",
          "代码改动与预览集中呈现，不用来回切窗口",
          "团队成员直接在 Canvas 上留反馈，形成并行的讨论",
          "迭代结论回到对话，保留可追溯的决策记录",
          "适合评审前的方案对齐，不适合当作正式评审",
          "Canvas 里的结论要落回 issue 或 PR 描述，否则会丢"
        ]
      },
      {
        "title": "六、把讨论变成 issue 的写法",
        "items": [
          "一句话说清现象与影响面，别只写「有个 bug」",
          "给出复现步骤、期望行为、实际行为三段",
          "附日志或截图，避免用「详见上文」把上下文留给读者脑补",
          "写明验收标准，代理才知道什么时候算完成",
          "让 @GitHub 按仓库模板建 issue，减少来回补字段",
          "敏感信息先脱敏再贴，issue 是长期留痕的地方"
        ]
      },
      {
        "title": "七、从 issue 到 PR 的交接",
        "items": [
          "在同一个 issue 会话里让它继续实现，而不是新开一轮",
          "明确分支命名与目标分支，避免推到错误基线",
          "要求先给计划再动代码，计划不对时及时打断",
          "PR 描述里保留 issue 链接，评审时能回溯动机",
          "人工评审通过后再合并，别把自动创建当成自动可信",
          "合并后确认部署与回滚路径，代理不负责线上验证"
        ]
      },
      {
        "title": "八、归属与审计",
        "items": [
          "创建的 issue 与 PR 描述会带「来自某用户的会话」标注",
          "标注不含会话链接，避免整段聊天被外部读到",
          "审计时按来源标注追到发起人，责任链清晰",
          "机器人账号的操作与人类操作要能区分开",
          "定期抽查自动创建的 PR，看质量是否稳定",
          "把抽查结果反馈到提问模板，形成正向循环"
        ]
      },
      {
        "title": "九、安全边界与团队约定",
        "items": [
          "敏感频道禁用写操作，只保留只读查询",
          "不在对话里贴密钥、客户数据、内网地址",
          "限制应用可访问的仓库清单，按项目分批放开",
          "对自动创建的 PR 强制要求人工批准与至少一位评审",
          "建立误操作回滚流程：关 PR、撤授权、清理分支",
          "新成员入职时讲清约定，别等出事再补规则"
        ]
      },
      {
        "title": "十、落地清单",
        "items": [
          "选一个低频仓库做两周试点",
          "写一份 @GitHub 提问模板并置顶在频道",
          "约定分支命名、PR 模板与评审人规则",
          "配好应用权限与频道白名单",
          "两周后复盘：省了多少搬运时间、出了哪些误操作",
          "再决定是否扩大到核心仓库与更多频道"
        ]
      }
    ]
  },
  {
    "id": "jetbrains-air-copilot-parallel-workflow-guide",
    "title": "JetBrains Air 接入 Copilot 多代理并行实战：IDE 里同时盯多个 agent",
    "date": "2026-11-06",
    "category": "AI 编程",
    "readTime": "12 分钟",
    "excerpt": "用 JetBrains 系 IDE 的人过去想用 GitHub Copilot 的 agent，只能在官方插件里单线程跑一个任务，想同时推进两个改动就得来回切。现在 JetBrains Air 的 agent 选择器直接接入 GitHub Copilot，基于 Agent Client Protocol（ACP）通信，支持在 IDE 内并行跟踪多个 agent 会话、结合项目上下文审查改动，也能通过 Air Teams 把任务丢进全新虚拟机的 Docker 云沙箱，消耗的是 Copilot 套餐而不是 JetBrains 积分。这篇教程讲清两者关系、本地与云端两种接入、多代理并行方法、云沙箱计费边界和管理员策略，帮你把多任务并行真正跑起来。",
    "tags": [
      "JetBrains Air",
      "GitHub Copilot",
      "ACP",
      "多代理",
      "云沙箱",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "编码代理越来越多，IntelliJ IDEA、PyCharm、WebStorm 这些 JetBrains 系 IDE 的用户却常遇到一个尴尬：内置的 AI 工具和自己付费的 GitHub Copilot 是两套体系，想让 Copilot 以 agent 模式自主干活，只能在官方插件里一个任务一个任务地等，遇到两个不相关的改动也没法并行。",
      "JetBrains Air 现在把 GitHub Copilot 放进了 agent 选择器，底层走开放的 Agent Client Protocol。你可以在本地 IDE 里同时盯多个代理会话，也可以把任务交给 Air Teams 的云端容器。这篇教程基于官方 changelog，从账号准备、本地与云端接入、并行审查到计费和管理员策略完整走一遍。"
    ],
    "audience": [
      "使用 IntelliJ IDEA、PyCharm、WebStorm 等 JetBrains IDE 且已订阅 Copilot 的开发者",
      "希望同时推进多个 agent 任务、减少等待的人",
      "需要评估 Air 云沙箱与 Copilot 治理边界的团队管理员"
    ],
    "format": [
      "全文按为什么 → 协议关系 → 前置准备 → 本地与云端接入 → 并行审查 → 沙箱计费 → 常见坑 → 验收 → 检查清单组织",
      "配合可核对的操作步骤与官方链接"
    ],
    "roadmap": [
      "理解单线程跑 agent 的等待成本",
      "搞懂 Air 与 Copilot 基于 ACP 的关系",
      "确认 IDE、账号与订阅满足前置条件",
      "本地安装 Air 并连接 Copilot 账号",
      "用浏览器或 IDE 发起云端任务",
      "并行跟踪多个 agent 并在上下文里审查改动",
      "理解云沙箱的隔离方式与计费边界",
      "掌握管理员策略与常见报错处理"
    ],
    "officialLinks": [
      {
        "label": "GitHub Copilot is now available in JetBrains Air",
        "url": "https://github.blog/changelog/2026-11-03-github-copilot-is-now-available-in-jetbrains-air/",
        "note": "官方发布"
      },
      {
        "label": "JetBrains Air 中的 Copilot 对比与 FAQ",
        "url": "https://github.blog/changelog/2026-11-03-github-copilot-is-now-available-in-jetbrains-air/",
        "note": "官方文档"
      }
    ],
    "curatedLinks": [
      "Air 的 agent 选择器新增 GitHub Copilot，基于 Agent Client Protocol 接入",
      "本地任务需在 JetBrains IDE 安装 Air 并连接 Copilot 账号",
      "云任务需要 Air Teams 企业组织，且管理员已启用 Copilot",
      "浏览器发起云任务：Settings > VCS Providers 连接 GitHub 后建任务",
      "IDE 发起云任务：在环境选择器切换到 Cloud",
      "云任务运行在全新虚拟机的 Docker 容器，流量经代理、任务间不保留状态",
      "云任务消耗 Copilot 套餐，不扣 JetBrains AI 积分",
      "Air 管理员可在治理策略中禁用 Copilot，但不能在 Air 内设置 Copilot 消费上限"
    ],
    "downloadIdeas": [
      "整理一张多代理并行任务看板模板：任务、分支、agent、状态",
      "做一份本地与云端任务选择清单"
    ],
    "extraSections": [
      {
        "title": "一、为什么要在 Air 里用 Copilot",
        "items": [
          "官方 Copilot 插件以单个会话为主，两个不相关改动只能排队等",
          "手动在多个窗口间复制任务和分支，容易串改、漏看",
          "Air 提供统一的 agent 选择器，Copilot 与其他代理并列可选",
          "并行推进后，短任务不必等长任务跑完，整体耗时明显缩短",
          "云任务可借用云端算力，不占用本机环境和资源"
        ]
      },
      {
        "title": "二、Air 与 Copilot 是什么关系",
        "items": [
          "Air 是 JetBrains 的代理编排平台，本身不替代 Copilot 模型",
          "两者通过开放的 Agent Client Protocol（ACP）通信",
          "选中 GitHub Copilot 后，实际推理与代理能力仍由 Copilot 提供",
          "它可与原有 GitHub Copilot 插件并存，按工作流自行选择",
          "云任务由 Air Teams 提供环境、Copilot 在容器内执行"
        ]
      },
      {
        "title": "三、前置条件与账号准备",
        "items": [
          "使用受支持的 JetBrains IDE，并安装 Air 插件",
          "拥有有效的 GitHub Copilot 订阅，账号可正常登录",
          "云任务还需一个启用 Air Teams 的企业 JetBrains 账号",
          "确认 Air 管理员没有在治理策略中禁用 GitHub Copilot",
          "本地任务建议先在 IDE 内确认 Git 仓库与分支状态正常"
        ]
      },
      {
        "title": "四、本地任务：安装 Air 并接入 Copilot",
        "items": [
          "在 JetBrains IDE 插件市场安装 Air",
          "打开 agent 选择器，选择 GitHub Copilot",
          "按提示连接并授权 GitHub Copilot 账号",
          "在本地会话中输入任务，代理会结合当前项目上下文工作",
          "可继续使用原 Copilot 插件，两者互不冲突"
        ]
      },
      {
        "title": "五、云任务：浏览器与 IDE 两种发起方式",
        "items": [
          "浏览器方式：打开 Air 网页，在 Settings > VCS Providers 连接 GitHub",
          "新建任务时选择目标仓库与远程分支，再选 GitHub Copilot 并发送提示",
          "IDE 方式：在 Air 插件的环境选择器切换到 Cloud",
          "云任务需要 Air Teams 组织且 Copilot 已被管理员启用",
          "任务启动时才校验订阅与额度，不可用会直接在会话中报错"
        ]
      },
      {
        "title": "六、多代理并行与上下文审查",
        "items": [
          "可同时打开多个 agent 会话，分别绑定不同任务或分支",
          "每个会话独立跟踪，项目上下文与 IDE 工具可被代理调用",
          "在代码旁的审查视图里直接对比改动，确认后再处理",
          "建议给每个会话起清晰名称，避免并行时看错分支",
          "合并前逐一核对每个代理的改动，不因为并行就跳过审查"
        ]
      },
      {
        "title": "七、云沙箱环境与计费边界",
        "items": [
          "云任务运行在全新虚拟机上的 Docker 容器，所有流量经过代理",
          "任务之间不保留状态，可在容器内构建、测试、安装依赖而不动本机",
          "云任务消耗 Copilot 套餐，而非 JetBrains AI 积分",
          "无法为单个任务选择走个人还是组织套餐，需提前确认",
          "Air 的治理与分析不包含 Copilot 用量，用量要到 GitHub 侧查看"
        ]
      },
      {
        "title": "八、常见坑与管理员策略",
        "items": [
          "任务启动即失败，多为订阅或额度不可用，先确认 Copilot 状态",
          "看不到 Copilot 选项，检查 Air 管理员是否在治理策略中禁用",
          "管理员可禁用 Copilot，但不能在 Air 内设置其消费上限",
          "并行会话过多时注意分支隔离，避免多个代理改同一文件",
          "云端容器不保留状态，需要持久化的产物要提交到仓库"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：agent 选择器中能选中 GitHub Copilot 且账号连接正常",
          "验收二：本地任务可结合项目上下文执行，云任务在容器内完成构建测试",
          "验收三：多个会话并行不串改，改动可在审查视图逐一确认",
          "常见问题：云任务入口找不到，确认是否属于 Air Teams 企业组织",
          "常见问题：用量对不上，记住 Air 分析不含 Copilot 消耗"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "JetBrains IDE 已安装 Air 且 Copilot 订阅有效",
          "本地会接接入 Copilot，云端具备 Air Teams 与管理员授权",
          "掌握浏览器与 IDE 两种云任务发起路径",
          "多会话按任务和分支命名，改动逐一审查后再合并",
          "理解云沙箱不留状态、计费走 Copilot 套餐",
          "已确认管理员策略与 GitHub 侧用量查看方式"
        ]
      }
    ]
  },
  {
    "id": "ai-crawler-robots-txt-unified-signal-guide",
    "title": "AI 爬虫统一管控信号配置实战：一行 robots.txt 向四家声明退出训练",
    "date": "2026-11-06",
    "category": "AI 建站",
    "readTime": "10 分钟",
    "excerpt": "想让自己的网站内容不被拿去训练大模型，过去得在 robots.txt 里分别点名 GPTBot、Google-Extended、ClaudeBot、Bingbot，语法各不相同，漏一家就照抓。现在 OpenAI、谷歌、微软、Anthropic 共同承诺遵循 IETF 草案里的策略令牌 __usage_ai-training，加一个 User-Agent 组就能一次向四家表达退出训练的偏好。这篇教程讲清草案的来龙去脉、它管什么不管什么、robots.txt 具体写法、与各家原有控制的关系、页面级训练与引用的区分，以及如何验证信号生效，帮独立站长低成本把偏好声明清楚。",
    "tags": [
      "robots.txt",
      "AI 爬虫",
      "__usage_ai-training",
      "IETF",
      "版权",
      "AI 建站"
    ],
    "featured": false,
    "intro": [
      "这两年 AI 爬虫四处抓取网页内容喂给模型，站长想拒绝却要同时应付好几套机制：每家公司的爬虫名字、语法和语义都不一样，像给互不往来的几个衙门分别递状子，写漏一家内容就被抓走。更麻烦的是，越来越多的 AI 抓取干脆不遵守 robots.txt。",
      "2026 年 10 月 30 日，OpenAI、谷歌、微软和 Anthropic 罕见站到一起，宣布支持同一个 robots.txt 策略令牌。这篇教程基于 IETF 草案和公开报道，带你搞清楚这个信号能做什么、不能做什么，并给出可直接使用的配置和验证方法。"
    ],
    "audience": [
      "运营独立站、博客或论坛，希望声明内容不用于 AI 训练的站长",
      "被各家爬虫配置搞晕、想一次写全的人",
      "需要理解统一信号法律与技术边界的内容运营"
    ],
    "format": [
      "全文按为什么 → 草案与令牌 → 边界 → 准备 → 写法 → 原有控制 → 页面级控制 → 验证 → 验收 → 检查清单组织",
      "配合可直接复制的 robots.txt 示例"
    ],
    "roadmap": [
      "理解分别配置多家爬虫的成本",
      "认识 IETF 草案与 __usage_ai-training 令牌",
      "分清偏好与指令、训练与引用的边界",
      "配置前备份并检查现有 robots.txt",
      "写出统一的 User-Agent 组规则",
      "梳理与四家原有爬虫控制的关系",
      "配置页面级训练与引用区分",
      "验证信号是否被正确识别"
    ],
    "officialLinks": [
      {
        "label": "四大 AI 巨头联手设拒爬标准（钛媒体）",
        "url": "https://www.tmtpost.com/agent/ai-article/21976",
        "note": "中文解读"
      },
      {
        "label": "Google joins OpenAI and Anthropic in promising new scraping controls",
        "url": "https://www.engadget.com/2303225/google-openai-anthropic-ai-crawling-controls/",
        "note": "英文报道"
      }
    ],
    "curatedLinks": [
      "IETF 草案由 Anthropic 标准负责人 Kevin Kelley 起草，2026/10/30 发布",
      "策略令牌名为 __usage_ai-training，写在 robots.txt 的 User-Agent 组里",
      "目前仍是个人提交的互联网草案，未经 IETF 背书",
      "令牌表达偏好而非指令，不阻止抓取本身",
      "不覆盖基于实时网页内容的 AI 回答与引用",
      "私下授权协议可以覆盖该信号，它不建立付费或许可安排",
      "落地节奏不一：Anthropic 已开始，微软 2027/2/1 生效，谷歌目标 2027 年初",
      "Meta 仅表态支持，未承诺遵循"
    ],
    "downloadIdeas": [
      "整理一份 robots.txt 多爬虫配置模板",
      "做一张训练退出与引用许可的决策表"
    ],
    "extraSections": [
      {
        "title": "一、为什么需要统一拒爬信号",
        "items": [
          "过去要分别配置 GPTBot、Google-Extended、ClaudeBot、Bingbot",
          "各家语法和语义不同，漏配一家内容就被抓取",
          "独立站长维护多套规则的成本高、容易出错",
          "监管在推进，欧盟 AI 法案已承认 robots.txt 是偏好表达渠道",
          "统一信号让一次声明覆盖多家，降低表达成本"
        ]
      },
      {
        "title": "二、新信号是什么：IETF 草案与策略令牌",
        "items": [
          "草案名为机器可读训练偏好信号，由 Anthropic 的 Kevin Kelley 起草",
          "核心是名为 __usage_ai-training 的策略令牌",
          "站长在 robots.txt 中新增一个 User-Agent 组引用该令牌",
          "它目前是个人提交的互联网草案，没有正式标准地位",
          "金融时报、BBC、贝塔斯曼等出版方参与了草案讨论"
        ]
      },
      {
        "title": "三、它管什么、不管什么",
        "items": [
          "它表达不希望内容用于 AI 训练的偏好",
          "它不命令爬虫停止抓取，也不是访问控制机制",
          "它不覆盖基于实时网页内容生成的 AI 回答",
          "它不建立许可或付费安排，私下协议可将其覆盖",
          "对选择无视 robots.txt 的抓取方，信号本身没有强制力"
        ]
      },
      {
        "title": "四、配置前的准备与备份",
        "items": [
          "先完整备份现有 robots.txt，避免改坏现有规则",
          "盘点已有的各家爬虫条目，确认哪些要保留",
          "确认站点目录结构，哪些路径允许、哪些拒绝",
          "用标准工具检查 robots.txt 当前语法是否合法",
          "记录改动日期，方便后续对照各家生效时间"
        ]
      },
      {
        "title": "五、robots.txt 具体写法",
        "items": [
          "新增一个 User-Agent 组，名称写 __usage_ai-training",
          "用 Disallow 声明不希望被训练的路径，如整站 Disallow",
          "用 Allow 保留例外路径，如允许公开的新闻资料包目录",
          "规则按先具体后宽泛的顺序书写，避免被通配规则覆盖",
          "保存后用在线 robots 测试工具逐条核对路径匹配"
        ]
      },
      {
        "title": "六、与四家原有爬虫控制的关系",
        "items": [
          "新信号是补充，不立即替代 GPTBot、ClaudeBot 等原有控制",
          "OpenAI 现有 GPTBot 规则在过渡期继续有效",
          "微软 2027/2/1 起以新信号取代 NoArchive 和 NoCache 标签",
          "谷歌目标 2027 年初支持，旧的 Google-Extended 暂时保留",
          "Anthropic 已开始实施，边界情况仍在持续完善"
        ]
      },
      {
        "title": "七、页面级控制：训练与引用分开",
        "items": [
          "微软同时提供页面级 grounding 控制，区分训练用途与回答引用",
          "可允许自家产品引用、同时屏蔽对外售卖的引用服务",
          "站长不必在被收录和决定内容如何使用之间二选一",
          "训练退出与实时引用是两件事，需要分别声明",
          "其他平台的页面级能力不同，应按各自文档核对"
        ]
      },
      {
        "title": "八、验证信号是否生效",
        "items": [
          "用 robots.txt 校验工具确认新组语法和路径匹配正确",
          "分别模拟各爬虫 UA 访问，确认返回的允许与拒绝结果",
          "对照各家公布的生效时间表，不要假设声明当天就全部生效",
          "保留抓取日志，观察相关 UA 是否按偏好收敛",
          "站点更新后重新检查，防止 robots.txt 被部署流程覆盖"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：robots.txt 中 __usage_ai-training 组语法合法、路径匹配正确",
          "验收二：例外路径可被识别，其余路径正确表达退出训练",
          "验收三：理解各家生效时间不同，原有规则在过渡期保留",
          "常见问题：以为配了就不被抓，忽略它只是偏好不是拦截",
          "常见问题：把引用也一起挡掉，需用页面级控制单独处理"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "已备份原 robots.txt 并盘点现有爬虫条目",
          "已正确写入 __usage_ai-training 组及允许、拒绝路径",
          "理解信号表达偏好、不阻止抓取、不覆盖实时回答",
          "已梳理与四家原有控制的过渡关系",
          "需要区分训练与引用时配置了页面级控制",
          "已用校验工具和日志验证信号生效"
        ]
      }
    ]
  },
  {
    "id": "2027-guokao-kaoqian-23tian-chongci-zhunkaozheng-guide",
    "title": "国考考前 23 天冲刺指南：准考证节点、节奏安排与临场准备",
    "date": "2026-11-06",
    "category": "考公专区",
    "readTime": "11 分钟",
    "excerpt": "2027 国考报名确认与缴费在 11 月 6 日 24 点截止，逾期未完成视为自动放弃；笔试 11 月 29 日进行，准考证打印窗口为 11 月 23 日 0 点至 11 月 29 日 15 点。满打满算只剩 23 天，这篇教程按时间线讲清当前节点、准考证打印注意事项、23 天冲刺的总体节奏、行测与申论的具体安排、全真模考与生物钟调整，以及考前一周和考试当天的清单，帮你把最后阶段用在刀刃上，避免临场遗漏。",
    "tags": [
      "国考",
      "准考证",
      "冲刺计划",
      "行测",
      "申论",
      "考公"
    ],
    "featured": false,
    "intro": [
      "报名结束后，不少考生松了一口气，却容易忽略报名确认和缴费才是真正拿到考试资格的最后一环。2027 国考的网上报名确认与缴费窗口是 11 月 1 日到 11 月 6 日，逾期未完成直接视为自动放弃，后面的复习再充分也进不了考场。",
      "确认缴费完成后，节奏就要立刻切到笔试冲刺。笔试在 11 月 29 日，准考证 11 月 23 日起开放打印。这篇教程按官方时间节点，把 23 天的复习节奏、模考安排和临场准备整理成可执行的清单。"
    ],
    "audience": [
      "已通过资格审查、正在准备 2027 国考笔试的考生",
      "想在最后 23 天安排行测与申论冲刺节奏的人",
      "需要准考证打印和考场临场清单的考生"
    ],
    "format": [
      "全文按当前节点 → 准考证 → 总体节奏 → 行测 → 申论 → 模考 → 考前安排 → 考场策略 → 验收 → 检查清单组织",
      "时间节点均来自官方招考公告与专题网站"
    ],
    "roadmap": [
      "确认报名缴费在 11/6 24 点前完成",
      "记住准考证 11/23 至 11/29 打印",
      "制定 23 天冲刺总体节奏",
      "行测用套题和错题收敛方法",
      "申论坚持真题动笔与素材收敛",
      "安排全真模考并调整生物钟",
      "落实考前一周与考试当天准备",
      "掌握考场策略与应急处理"
    ],
    "officialLinks": [
      {
        "label": "中央机关及其直属机构 2027 年度考试录用公务员专题",
        "url": "http://bm.scs.gov.cn/pp/gkweb/core/web/ui/business/home/gkhome.html",
        "note": "官方专题"
      },
      {
        "label": "2027 国考招考日程（金溪县政府转载）",
        "url": "https://www.jinxi.gov.cn/art/2026/10/14/art_10613_4484962.html",
        "note": "时间节点"
      }
    ],
    "curatedLinks": [
      "报名确认并缴费：2026/11/1 0:00 至 11/6 24:00，逾期视为自动放弃",
      "准考证打印：2026/11/23 0:00 至 11/29 15:00",
      "笔试时间：2026/11/29",
      "报名确认及准考证打印网址与咨询电话已在专题网站公布",
      "准考证建议多打印几份，电子版 PDF 同时留存",
      "缴费成功后以专题网站显示的确认状态为准",
      "后续节点以官方专题网站公告为准，不依赖非官方预测"
    ],
    "downloadIdeas": [
      "整理一张 23 天每日冲刺计划表",
      "做一份考试当天物品与时间清单"
    ],
    "extraSections": [
      {
        "title": "一、当前节点：缴费收尾，笔试进入倒计时",
        "items": [
          "网上报名确认并缴费 11 月 6 日 24 点截止，今天是最后一天",
          "逾期未完成确认缴费，视为自动放弃报考资格",
          "确认缴费后，以专题网站显示的报名确认成功状态为准",
          "笔试 11 月 29 日进行，距今天约 23 天",
          "从现在起把重心从信息收集切换到笔试本身"
        ]
      },
      {
        "title": "二、准考证打印：时间、入口与注意事项",
        "items": [
          "打印时间为 11 月 23 日 0 点至 11 月 29 日 15 点，登录专题网站打印",
          "建议开放第一天就打印，避开最后一天网络拥堵",
          "多打印几份纸质准考证，分别放在不同包里以防丢失",
          "同时保存电子版 PDF，方便随时补打",
          "仔细核对准考证上的姓名、证件号、考点地址和考试时间"
        ]
      },
      {
        "title": "三、23 天冲刺的总体节奏",
        "items": [
          "前 10 天以专项突破和真题精练为主，补齐明显短板",
          "中间 8 天以整套真题和限时训练为主，强化做题节奏",
          "最后 5 天回归错题和基础，调整状态而非再学新内容",
          "每天固定行测、申论的学习块，避免只练一科",
          "把复习计划具体到天，完成一项勾一项"
        ]
      },
      {
        "title": "四、行测：套题、错题与时间分配",
        "items": [
          "以历年真题套题为主，严格按考试时间限时完成",
          "整理错题本，按模块归纳反复出错的题型",
          "先稳住资料分析、判断推理等性价比高的模块",
          "训练固定的做题顺序和每部分时间上限，不纠缠单题",
          "常识判断重在日常积累，不投入大块时间突击"
        ]
      },
      {
        "title": "五、申论：真题、动笔与素材收敛",
        "items": [
          "坚持用真题练习，每道题都要真正动笔写而不是只看答案",
          "小题重在审题、找点和条理，对照参考答案找差距",
          "大作文每周限时写完整篇，训练开头、分论点和结尾结构",
          "把素材收敛到少量通用案例和规范表达，不再大量囤积",
          "注意字迹和卷面，工整清晰本身就是加分项"
        ]
      },
      {
        "title": "六、全真模考与生物钟调整",
        "items": [
          "按笔试当天的科目时间安排至少 3 次全真模考",
          "模考时严格计时、不中断，模拟真实考场约束",
          "用模考结果调整做题顺序和时间分配",
          "逐步把作息调整到与考试时间同步，保证上午精力充沛",
          "考前减少熬夜，避免模考成绩好但当天状态差"
        ]
      },
      {
        "title": "七、考前一周与考试当天安排",
        "items": [
          "考前一周确认准考证、有效身份证件和考点路线",
          "外地或距离远的考生提前安排住宿，预留通勤时间",
          "按准考证要求准备文具、手表等物品，不携带违禁品",
          "考试当天提前到达考点，配合入场核验",
          "考前一晚再次检查物品，定好闹钟并留足余量"
        ]
      },
      {
        "title": "八、考场策略与应急处理",
        "items": [
          "拿到试卷先通览，按训练好的顺序和节奏作答",
          "遇到难题先跳过，保证会做的题先拿到分",
          "申论注意审题身份、字数和作答范围，留足书写时间",
          "若发现证件或物品遗漏，第一时间联系考点工作人员",
          "涂卡和填涂信息提前完成，不拖到最后一刻"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：专题网站显示报名确认成功，缴费状态无误",
          "验收二：11/23 起完成准考证打印并核对信息",
          "验收三：完成至少 3 次限时模考，错题已回顾",
          "常见问题：忘记缴费，截止后无法补报，务必今天处理",
          "常见问题：准考证丢失，凭电子版在打印窗口内补打"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "11/6 24 点前完成报名确认与缴费",
          "已保存专题网站入口，11/23 起打印准考证",
          "23 天计划具体到天，行测申论都有固定学习块",
          "真题限时训练和错题回顾已安排",
          "考前一周落实证件、路线、住宿和文具",
          "考试当天时间和物品清单已核对"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-fusion-local-model-routing-setup-guide",
    "title": "Copilot Fusion 本地模型路由配置实战：让简单任务跑在自己显卡上",
    "date": "2026-11-01",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "有独立显卡、跑过本地大模型的人常遇到一个矛盾：简单补全也要发到云端，既费额度又依赖网络，可手动切到本地模型又太麻烦。GitHub Copilot Fusion 新增本地模型智能路由并进入实验预览，能在设备端模型和云端模型之间自动切换，简单任务走本地、复杂任务走云端。这篇教程讲清它的工作原理、两种接入方式（Windows ML 托管下载与自带 OpenAI 兼容服务器）、实验开关、路由验证、资源要求和“本地≠离线”的安全边界，帮你把闲置显卡真正用进日常编程。",
    "tags": [
      "GitHub Copilot",
      "Fusion",
      "本地模型",
      "Windows ML",
      "模型路由",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "本地部署大模型这两年越来越流行，不少人机器上装着 Ollama、跑着 Qwen，显卡平时却大多闲置。真正写代码时又习惯性地把每个请求都发到云端：简单的补全、解释、改名也要走云端模型，消耗套餐额度，还强依赖网络，断网或网络抖动就卡住。想手动切到本地模型，又要在每次会话里反复切换，体验割裂。",
      "GitHub 在 Universe 2026 后给 Copilot Fusion 加上了本地模型路由（实验预览）：你把本地模型接入后，Fusion 会判断每个任务，自动在设备端和云端之间选合适的模型。这篇教程基于官方 changelog，带你从原理、两种接入方式到验证和安全边界完整配置一遍，让本地显卡参与到真实工作流，而不是只在测试时跑一次。"
    ],
    "audience": [
      "有独立显卡、希望把本地算力用进日常 AI 编程的开发者",
      "已经在用 Ollama 等本地模型、想省去手动切换的人",
      "需要评估本地模型路由能力与安全边界的团队和管理员"
    ],
    "format": [
      "全文按“为什么 → 原理 → 资源要求 → 两种接入 → 实验开关 → 验证 → 安全边界 → 验收 → 检查清单”组织",
      "配合可验证的操作步骤"
    ],
    "roadmap": [
      "理解全部走云端的额度与网络成本",
      "搞懂 Fusion 本地模型路由的工作原理",
      "确认设备显存、内存满足本地推理要求",
      "用 Windows ML 托管下载 MAI Code 1.1 Flash",
      "或用 OpenAI 兼容服务器自带本地模型（跨平台）",
      "启用实验开关并在 Fusion 选择标准路由",
      "验证任务确实在本地与云端之间切换",
      "确认本地模型的安全防护与“本地≠离线”边界"
    ],
    "officialLinks": [
      {
        "label": "GitHub Copilot Fusion now supports selection of local models",
        "url": "https://github.blog/changelog/2026-10-28-github-copilot-fusion-now-supports-selection-of-local-models/",
        "note": "官方发布"
      },
      {
        "label": "Route and orchestrate models with GitHub Copilot Fusion",
        "url": "https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/",
        "note": "官方发布"
      },
      {
        "label": "Copilot 云连接体验",
        "url": "https://github.blog/changelog/2026-10-28-work-from-anywhere-with-a-new-connected-copilot-cloud-experience/",
        "note": "官方发布"
      }
    ],
    "curatedLinks": [
      "本地模型路由为 opt-in 实验预览，覆盖 Copilot CLI、Copilot 应用和 VS Code",
      "Windows 可通过 Windows ML 提供方托管下载 MAI Code 1.1 Flash",
      "自带模型支持 Windows/macOS/Linux，经本地 OpenAI 兼容服务器接入",
      "自带可选 MAI Code 1.1 Flash 或 Qwen3.8 Flash Next",
      "在 Fusion 选择 Standard 即由系统在本地与云端间自动选择",
      "也可以在会话中直接指定本地模型",
      "本地推理不代表离线，路由决策仍在云端做出",
      "BYOK 添加的模型不会自动进入 Fusion 候选，需满足条件并启用实验路由"
    ],
    "downloadIdeas": [
      "整理一张“本地模型资源核对表”：显存、内存、磁盘、推理端口",
      "做一份“本地/云端任务分流清单”：哪些任务适合先走本地"
    ],
    "extraSections": [
      {
        "title": "一、为什么要让一部分任务跑在本地",
        "items": [
          "简单补全、改名、解释代码也走云端，会持续消耗套餐额度",
          "云端请求强依赖网络，断网或抖动时工作流被卡住",
          "独立显卡平时利用率低，本地算力处于闲置状态",
          "手动在本地与云端模型间切换太繁琐，难以坚持",
          "本地处理部分任务还能减少代码片段外发，降低敏感信息暴露"
        ]
      },
      {
        "title": "二、本地模型路由是什么、怎么工作",
        "items": [
          "它是 Copilot Fusion 的一项实验能力，而非单独的本地客户端",
          "你先把一个受支持的本地模型接入 Copilot",
          "Fusion 分析每个任务，判断更适合本地还是云端模型",
          "在 Fusion 选择 Standard 后，系统自动完成路由，无需逐次手动选",
          "也可以直接在会话里固定使用本地模型，由你完全掌控"
        ]
      },
      {
        "title": "三、前提条件与资源要求",
        "items": [
          "确认设备有足够显存和内存运行所选本地模型，资源不足会明显卡顿或失败",
          "预留足够磁盘空间存放模型文件",
          "使用 VS Code、Copilot 应用或 Copilot CLI 之一，并更新到支持版本",
          "本地模型路由属于实验功能，需要先开启实验模式",
          "企业环境先确认管理员没有限制本地模型提供方或实验开关"
        ]
      },
      {
        "title": "四、方式一：Windows ML 托管下载 MAI Code 1.1 Flash",
        "items": [
          "在受支持的 Windows 设备上可直接走托管下载，无需自己装推理运行时",
          "Copilot CLI：启用实验模式后打开 /model，按提示完成安装",
          "Copilot 应用：在 Settings > Model providers 配置 Windows ML，再到 Settings > Experiments 开启 Local model auto routing 并新建会话",
          "VS Code：启用 chat.copilot.localModel.enabled",
          "Windows 上 Windows ML 本地模型默认启用，模型就绪后在 Fusion 选择 Standard"
        ]
      },
      {
        "title": "五、方式二：自带本地模型（OpenAI 兼容服务器，跨平台）",
        "items": [
          "托管下载仅限 Windows，但 CLI 的本地路由在 Windows/macOS/Linux 都可用",
          "自己用本地 OpenAI 兼容服务器提供 MAI Code 1.1 Flash 或 Qwen3.8 Flash Next",
          "模型下载和推理运行时由你自己管理，需保证设备资源充足",
          "把该服务器配置为受支持的本地模型提供方，再启用实验本地路由",
          "注意：仅通过 BYOK 添加或发现模型，并不会让它自动具备 Fusion 候选资格"
        ]
      },
      {
        "title": "六、启用实验开关与 Fusion 标准路由",
        "items": [
          "确认本地模型在客户端中显示为已就绪、可正常调用",
          "在对应客户端打开实验性质的本地路由开关",
          "在 Copilot Fusion 中选择 Standard，把选择权交给系统",
          "想对比效果时，可分别用固定本地模型与 Standard 各跑同一任务",
          "新建会话让配置生效，避免旧会话仍沿用旧的模型设置"
        ]
      },
      {
        "title": "七、验证路由是否真正生效",
        "items": [
          "先发起一个简单任务，观察是否由本地模型响应、本机显存占用是否上升",
          "再发起一个明显复杂的推理任务，确认它能切到云端模型",
          "断网测试时要注意：本地推理可继续，但路由决策仍需联网，不要假设完全离线",
          "检查任务结果与耗时，确认本地模型能胜任而不是被强行承接",
          "若本地模型未被选用，核对其是否满足 Fusion 候选条件而不只是 BYOK 接入"
        ]
      },
      {
        "title": "八、安全、隐私与“本地≠离线”边界",
        "items": [
          "本地推理并不等于离线会话，Fusion 仍在云端做出路由决策",
          "本地模型的安全防护与 Copilot 云端模型可能不同，需要单独评估",
          "敏感代码即使走本地，相关元数据和路由信息仍可能经过云端",
          "自行管理的推理服务要注意端口访问控制，避免本地服务被他人调用",
          "组织应明确哪些项目允许本地路由，并保留对模型来源的审计"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：本地模型在客户端显示就绪，简单任务由本地响应",
          "验收二：复杂任务能自动切到云端，Standard 路由按任务分流",
          "验收三：切换过程无报错，任务结果正确、耗时合理",
          "常见问题：模型不可选，多因只做了 BYOK 而未满足 Fusion 候选条件",
          "常见问题：本地响应慢或失败，优先核对显存、内存和推理服务状态",
          "常见问题：以为能离线使用，忽略了路由决策仍在云端这一限制"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "设备显存、内存和磁盘满足本地模型运行要求",
          "已通过 Windows ML 或 OpenAI 兼容服务器接入受支持模型",
          "实验模式与本地路由开关已开启并新建会话",
          "Fusion 选择 Standard，任务能在本地与云端间自动分流",
          "已用简单与复杂两类任务验证路由真实生效",
          "理解本地≠离线，并评估了本地模型的安全防护差异",
          "本地推理服务的端口访问与模型来源已做安全确认"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-image-generation-gpt-image-flare-guide",
    "title": "GitHub Copilot 自然语言生成图片实战：不出编辑器就能做配图",
    "date": "2026-10-30",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "做网站、写文档、做演示时总需要配图、图标和占位图，以前要切到外部绘图工具、重新描述需求、再手动导回项目，思路频繁被打断。GitHub Copilot 新增图片生成能力：在聊天里用自然语言描述，由 GPT Image 2.5 Flare 出图，内联预览并直接保存到工作区，还能在编码过程中追加修改。这篇教程讲清它的能力边界、出图提示词写法、编辑迭代、计费口径、管理员策略与水印设置，帮你把配图流程收进同一个编辑器。",
    "tags": [
      "GitHub Copilot",
      "图片生成",
      "GPT Image",
      "AI 配图",
      "提示词",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "一个完整的前端或文档项目，不只是代码和文字，还需要大量视觉素材：封面图、功能图标、插画、空状态配图、占位图等。过去这些工作要在编辑器和外部绘图工具之间来回切换，把同一个需求再描述一遍，生成后还要下载、改名、拖回项目目录，既耗时又容易打断心流。",
      "GitHub 在 Universe 2026 给 Copilot 加上了图片生成能力，背后是 GPT Image 2.5 Flare 模型。你在任意聊天会话里用自然语言描述想要的图，它会内联预览并直接保存到工作区。这篇教程基于官方 changelog，带你从能力原理、提示词写法到计费和合规控制完整走一遍，让配图不再需要离开编辑器。"
    ],
    "audience": [
      "需要为网站、文档、演示制作配图和图标的开发者与站长",
      "想把素材生成纳入现有 AI 编程流程、减少工具切换的人",
      "需要为组织管控图片生成功能与合规水印的管理员"
    ],
    "format": [
      "全文按“为什么 → 能力原理 → 准备 → 提示词 → 编辑迭代 → 保存 → 计费 → 管理与合规 → 验收 → 检查清单”组织",
      "配合可验证的操作步骤"
    ],
    "roadmap": [
      "理解外部绘图工具带来的上下文切换成本",
      "搞懂 Copilot 图片生成的工作原理与模型",
      "确认计划与客户端满足公开预览条件",
      "写出能稳定得到可用素材的提示词",
      "在对话中追加、编辑、迭代图片",
      "确认图片保存位置并在项目中引用",
      "理解按图片 token 计费的口径",
      "配置模型策略、水印等合规控制并完成验收"
    ],
    "officialLinks": [
      {
        "label": "Generate and edit images directly in Copilot",
        "url": "https://github.blog/changelog/2026-10-28-generate-and-edit-images-directly-in-copilot/",
        "note": "官方发布"
      },
      {
        "label": "GitHub Copilot app, Universe releases",
        "url": "https://github.blog/changelog/2026-10-28-github-copilot-app-universe-releases/",
        "note": "官方发布"
      },
      {
        "label": "GitHub Universe 2026 总览",
        "url": "https://github.blog/news-insights/company-news/github-universe-2026-evolving-every-layer-of-the-stack/",
        "note": "官方公告"
      }
    ],
    "curatedLinks": [
      "图片生成由 GPT Image 2.5 Flare 驱动，推理模型按需调用专用出图工具",
      "可在 VS Code、Copilot App、Copilot CLI 的任意聊天会话中使用",
      "生成结果内联预览，并直接保存到工作区",
      "支持在编码任务中途追加描述、持续编辑同一张图",
      "公开预览面向 Copilot Pro、Pro+、Business、Enterprise",
      "图片按图片 token 单独计费，计入套餐 AI 额度，与聊天模型分开",
      "组织可用 Copilot 模型策略关闭图片生成模型",
      "“Made with AI”水印默认关闭，用户可手动开启"
    ],
    "downloadIdeas": [
      "做一张“配图提示词模板卡”：主体 + 风格 + 构图 + 配色 + 尺寸",
      "整理一份“项目常用素材清单”：封面、图标、空状态、占位图"
    ],
    "extraSections": [
      {
        "title": "一、为什么要在编辑器里直接生成图片",
        "items": [
          "项目配图需求量大，封面、图标、插画、占位图贯穿整个开发过程",
          "外部工具流程冗长：切换应用、重新描述、下载、改名、拖回项目",
          "频繁切换会打断编码心流，重复描述也容易产生理解偏差",
          "素材常需多轮微调，跨工具迭代成本更高",
          "在同一聊天里出图，能让代码、文案和配图保持统一上下文"
        ]
      },
      {
        "title": "二、Copilot 图片生成是什么、怎么工作",
        "items": [
          "它是 Copilot 聊天中的一项能力，而非独立的绘图软件",
          "你用自然语言提出图片需求，当前推理模型调用专用出图工具",
          "出图模型为 GPT Image 2.5 Flare，负责实际渲染",
          "结果在聊天中内联预览，并自动保存到工作区",
          "可在新会话或编码任务中途使用，围绕同一素材持续对话"
        ]
      },
      {
        "title": "三、前提条件与准备",
        "items": [
          "功能处于公开预览，需 Copilot Pro、Pro+、Business 或 Enterprise 计划",
          "在 VS Code、GitHub Copilot App 或 Copilot CLI 中均可使用",
          "确认客户端已更新到支持图片生成的版本",
          "首次使用前了解其按图片 token 计费，避免意外消耗额度",
          "企业用户先确认管理员没有在模型策略中禁用出图模型"
        ]
      },
      {
        "title": "四、写出可用素材的提示词方法",
        "items": [
          "明确主体：画什么对象、数量、姿态或状态",
          "说明风格：扁平插画、写实、像素、线稿、极简等",
          "交代构图与视角：正面、俯视、留白位置、横版或竖版",
          "给出配色与氛围：主色调、明暗、情绪，尽量与项目视觉统一",
          "指定用途和尺寸线索：图标、封面、Banner，便于控制比例",
          "一次只聚焦一个清晰目标，复杂场景可拆成多轮生成"
        ]
      },
      {
        "title": "五、在对话中编辑与迭代",
        "items": [
          "出图后不必重新描述全部需求，可直接追加“把背景换成蓝色”这类指令",
          "针对局部修改：颜色、构图、元素增删、风格微调",
          "保留满意版本，再让其生成变体进行横向比较",
          "迭代时引用上一张图，避免需求漂移",
          "若方向错误，及时重写提示词而非在错误方向上反复修补"
        ]
      },
      {
        "title": "六、保存与在项目中引用",
        "items": [
          "生成图片会直接保存到工作区，确认文件名和目录符合项目约定",
          "在 HTML、CSS 或文档中用相对路径引用，注意路径大小写",
          "检查图片实际尺寸和体积，必要时压缩以控制加载性能",
          "图标类素材确认背景透明或与容器底色一致",
          "部署后在真实页面验证图片正常显示、没有 404"
        ]
      },
      {
        "title": "七、计费口径与额度管理",
        "items": [
          "图片生成与聊天模型分开计费，按图片 token 计算",
          "费用计入所属套餐的 AI 额度，出图越多消耗越大",
          "批量生成前先少量试错，确认方向后再铺开，节省额度",
          "定期查看用量，区分聊天与图片各自的消耗",
          "团队可约定生成规范，减少无效出图带来的浪费"
        ]
      },
      {
        "title": "八、管理员策略、水印与合规",
        "items": [
          "组织和企业所有者可通过 Copilot 模型策略禁用图片生成模型",
          "“Made with AI”水印默认关闭，可按需手动开启以标识 AI 内容",
          "涉及人物、品牌或版权素材时，应确认使用授权与合规要求",
          "对外发布的 AI 图片建议保留生成记录，便于追溯",
          "敏感项目应先确认图片数据是否符合团队的数据治理规定"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：聊天中描述需求后能正常出图并内联预览",
          "验收二：追加修改能作用于图片，保存文件可在项目中打开",
          "验收三：用量看板正确记录图片 token 消耗",
          "常见问题：找不到出图入口，多因客户端过旧或被策略禁用",
          "常见问题：图片不符合预期，优先补足风格、构图和配色描述",
          "常见问题：额度消耗快，减少批量试错、先定方向再生成"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "计划与客户端满足公开预览条件",
          "提示词包含主体、风格、构图、配色和用途",
          "通过多轮对话完成编辑与变体比较",
          "图片已保存到工作区并在项目中正确引用",
          "已检查尺寸、体积和部署后的显示效果",
          "了解按图片 token 计费并核对用量",
          "管理员策略、水印与版权合规已确认"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-fusion-multi-model-routing-guide",
    "title": "GitHub Copilot Fusion 多模型自动路由实战：不再手动选模型",
    "date": "2026-10-29",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "用 AI 写代码最纠结的就是选模型：简单补全用强模型浪费钱，复杂推理用弱模型又搞不定，还常常切了强模型忘记切回。GitHub Copilot Fusion 已正式 GA，你只需选一个 Fusion，它会为每个任务自动选择并编排多个模型，Fusion Max 接近 Claude Code + Opus 5.5 的效果，成本却约一半。这篇教程讲清它的工作原理、三种编排模式、努力级别选择、管理员模型策略、计费与本地模型，帮你用更低成本获得更稳的 AI 编程体验。",
    "tags": [
      "GitHub Copilot",
      "Fusion",
      "多模型",
      "模型路由",
      "AI 编程",
      "成本控制"
    ],
    "featured": true,
    "intro": [
      "现在的 AI 编码工具背后往往有十几个模型，各有所长：有的便宜快速适合日常补全，有的推理强适合复杂调试。但让开发者每做一步都手动判断“该用哪个模型”，既打断思路又容易出错——很多人遇到难题切到最强模型，之后几天都忘了切回来，账单因此虚高。",
      "GitHub 在 Universe 2026 上把 Copilot Fusion 正式推出，把“选模型”这件事交给系统：它分析每个任务，自动路由到合适的模型，必要时让多个模型级联、互评。这篇教程基于官方 changelog，带你从原理到配置完整走一遍，并重点讲清计费和管理员控制，帮你把性能和成本同时管好。"
    ],
    "audience": [
      "在 VS Code、JetBrains 或 CLI 中使用 GitHub Copilot 的开发者",
      "想在不牺牲效果的前提下降低 AI 编程成本的团队和个人",
      "需要为组织配置模型策略的企业管理员"
    ],
    "format": [
      "全文按“为什么 → 原理 → 编排模式 → 准备 → 选择级别 → 管理员 → 计费 → 本地模型 → 验收 → 检查清单”组织",
      "配合可验证的操作步骤"
    ],
    "roadmap": [
      "理解手动选模型的痛点和自动路由的价值",
      "搞懂 Copilot Fusion 的工作原理",
      "区分 Single、Cascade、Critique 三种编排模式",
      "更新客户端并准备 Copilot 环境",
      "选择 Fusion 并匹配合适的努力级别",
      "为组织配置可用模型与默认策略",
      "理解计费口径并控制成本",
      "了解本地模型支持并完成验收"
    ],
    "officialLinks": [
      {
        "label": "Route and orchestrate models with Copilot Fusion",
        "url": "https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/",
        "note": "官方发布"
      },
      {
        "label": "Copilot Fusion 支持本地模型",
        "url": "https://github.blog/changelog/2026-10-28-github-copilot-fusion-now-supports-selection-of-local-models/",
        "note": "实验预览"
      },
      {
        "label": "GitHub Universe 2026 总览",
        "url": "https://github.blog/news-insights/company-news/github-universe-2026-evolving-every-layer-of-the-stack/",
        "note": "官方公告"
      }
    ],
    "curatedLinks": [
      "Fusion 融合了 Project HydraFusion 的多模型编排与 Copilot auto 的模型选择",
      "Fusion Max 在 Artificial Analysis 编码代理指数得 60 分，落后 Opus 5.5 Max 两分",
      "Fusion Max 每任务平均 API 成本、token 约为一半，耗时少约 40%",
      "提供 Standard、High、Max 三档努力级别",
      "Fusion 只使用组织模型策略中已启用的模型",
      "付费计划限时享受 Fusion 模型成本 30% 折扣",
      "所有 Copilot 计划可用，支持 VS Code、Copilot App、CLI、JetBrains"
    ],
    "downloadIdeas": [
      "做一张“Fusion 努力级别选择卡”：按任务类型对应 Standard/High/Max",
      "做一份“团队 AI 成本核对表”：模型策略、默认级别、折扣、用量看板"
    ],
    "extraSections": [
      {
        "title": "一、为什么需要自动路由模型",
        "items": [
          "不同模型在速度、能力、价格上差异很大，没有一个模型在所有任务上都最优",
          "手动选模型会打断开发思路，判断本身也消耗时间",
          "常见浪费：难题切到强模型后忘记切回，日常任务也按高价计费",
          "复杂任务往往需要“先草稿、再检查、必要时升级”，单模型难以兼顾",
          "自动路由让开发者专注任务，由系统按任务难度匹配模型和成本"
        ]
      },
      {
        "title": "二、Copilot Fusion 是什么、怎么工作",
        "items": [
          "Fusion 不是某个具体模型，而是一个会路由、编排模型的系统",
          "在模型选择器里选中 Fusion 后，每个 prompt 由它决定用哪个或哪些模型",
          "它结合了 HydraFusion 的多模型编排能力与 Copilot auto 的精细选择",
          "开发者不再需要在任务中途切换模型，只需选择努力级别",
          "Fusion 会分析任务，再决定模型组合与协作方式"
        ]
      },
      {
        "title": "三、三种编排模式：Single / Cascade / Critique",
        "items": [
          "Single（单模型）：一个模型直接完成任务，适合简单任务，成本最低",
          "Cascade（级联）：先用高效模型草稿，再由质量检查判断是否接受，不达标就升级到更强模型",
          "Critique（互评）：一个模型起草，另一个模型审查，原模型根据意见修改",
          "简单任务走 Single 即可省钱，复杂推理才触发 Cascade/Critique",
          "理解这三种模式有助于判断 Fusion 为什么会在不同任务上表现和耗时不同"
        ]
      },
      {
        "title": "四、准备工作与更新客户端",
        "items": [
          "确认拥有 GitHub Copilot 订阅，Fusion 在所有 Copilot 计划可用",
          "把 VS Code、JetBrains 或 Copilot CLI 的客户端更新到最新版本",
          "在 VS Code 或 IDE 中打开模型选择器（model picker）",
          "此前用过 auto、HydraFusion、HydraFusion Max 的研究预览用户会自动迁移到对应 Fusion 级别",
          "支持 VS Code、GitHub Copilot App、Copilot CLI、JetBrains，其他客户端陆续支持"
        ]
      },
      {
        "title": "五、选择 Fusion 与努力级别",
        "items": [
          "在模型选择器中选择 Copilot Fusion，而不是某个具体模型",
          "Fusion Standard：优先通用模型，适合日常编码，性价比最高",
          "Fusion High：优先能力更强的模型，适合有挑战的任务和较深推理",
          "Fusion Max：优先最强模型，适合最复杂的任务和复杂推理，效果最好、成本最高",
          "建议默认用 Standard，遇到搞不定的任务再临时调高到 High 或 Max",
          "选择后观察它如何分析任务并自动选择模型"
        ]
      },
      {
        "title": "六、管理员如何控制可用模型",
        "items": [
          "Fusion 只会使用企业和组织模型策略中已启用的模型",
          "企业管理员可查看 Fusion 会从哪些模型中选择",
          "可单独为 Fusion 禁用某个模型，而不影响该模型对其他人的开放",
          "可通过企业托管设置把某档 Fusion 设为 Copilot 用户的默认模型",
          "团队建议：先在小范围试点，确认效果和成本后再设为全员默认"
        ]
      },
      {
        "title": "七、计费与成本控制",
        "items": [
          "使用 Fusion 时，按它实际调用的每个模型的标准费率分别计费",
          "限时优惠：付费 Copilot 计划使用 Fusion 享模型成本 30% 折扣",
          "Fusion Max 官方数据显示每任务平均 API 成本、token 约为一半，耗时少约 40%",
          "成本控制建议：日常用 Standard，只对复杂任务用 High/Max",
          "定期在用量看板核对 Fusion 实际调用了哪些模型、花了多少",
          "避免全员长期默认 Max，否则自动路由的成本优势会被抵消"
        ]
      },
      {
        "title": "八、本地模型与实验预览",
        "items": [
          "Fusion 已支持本地模型选择，目前处于实验预览阶段",
          "可在支持的端侧模型与云端模型之间智能路由",
          "Windows 上提供托管下载和安装，支持自带本地模型",
          "适合处理敏感数据或想进一步降低 API 成本的用户",
          "本地模型效果受硬件影响，实验性功能可能变动，生产环境需谨慎"
        ]
      },
      {
        "title": "九、验收与常见问题",
        "items": [
          "验收一：模型选择器中能看到并选中 Copilot Fusion，各档级别可切换",
          "验收二：简单任务走单模型、复杂任务能触发多模型，回答质量符合预期",
          "验收三：用量看板显示 Fusion 调用的模型与费用，折扣正确生效",
          "常见问题：找不到 Fusion 多因客户端过旧，更新即可",
          "常见问题：效果不如预期可尝试提高努力级别，或检查模型策略是否限制了强模型",
          "常见问题：成本仍高，检查是否把 Max 设成了长期默认"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "客户端已更新到支持 Fusion 的版本",
          "已在模型选择器选中 Fusion 并匹配努力级别",
          "日常任务使用 Standard，复杂任务再升级",
          "组织模型策略已确认，Fusion 可用模型清晰",
          "如需默认，已通过企业托管设置配置",
          "了解按调用模型分别计费，30% 折扣已生效",
          "用量看板可查看模型调用与成本",
          "本地模型（如使用）已在实验预览中验证"
        ]
      }
    ]
  },
  {
    "id": "vercel-websocket-realtime-app-beginner-guide",
    "title": "Vercel WebSocket 实时应用入门：不写独立服务器做实时聊天",
    "date": "2026-10-27",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "做实时聊天、多人协作、AI 流式输出，传统上要自己维护一台常开的 WebSocket 服务器。Vercel Functions 的 WebSocket 已正式 GA，函数本身就能建立双向长连接，用 ws、Socket.IO、FastAPI 等熟悉的库即可，无需额外服务器。这篇教程从工作原理、Fluid Compute 前提、写一个回显端点、前端连接、断线重连，到用 Redis 处理跨实例状态，给你一套可直接照做的流程，适合想在 serverless 上做实时功能的新手。",
    "tags": [
      "Vercel",
      "WebSocket",
      "实时应用",
      "Fluid Compute",
      "Serverless",
      "Socket.IO"
    ],
    "featured": true,
    "intro": [
      "实时功能是很多应用的标配：聊天要即时收到消息，协作文档要看到别人的光标，AI 回答要一个字一个字地流式输出。这些都依赖 WebSocket 这种双向长连接，但在 serverless 平台上，函数默认是“请求完就结束”，很难保持长连接，过去只能单独开一台服务器。",
      "Vercel 已让 Functions 原生支持 WebSocket 并正式 GA，公测期间已服务 3 亿连接。这篇教程基于官方文档，带你理解原理、写一个能跑的实时端点，并重点讲清新手最容易踩的坑：断线重连、跨实例状态和计费。跟着做，你能在一个下午把实时功能部署上线。"
    ],
    "audience": [
      "想在 Vercel 上做实时聊天、协作或 AI 流式应用的开发者",
      "用过 Vercel Functions 但没做过 WebSocket 的新手",
      "不想维护独立 WebSocket 服务器的站长和独立开发者"
    ],
    "format": [
      "全文按“原理 → 前提 → 写端点 → 前端连接 → 断线重连 → 跨实例状态 → 框架 → 限制计费 → 检查清单”组织",
      "配合可验证的代码步骤"
    ],
    "roadmap": [
      "理解 WebSocket 与 Vercel 上的连接模型",
      "确认开启 Fluid Compute 并准备 Node 环境",
      "用 ws 写一个回显 WebSocket 端点",
      "写前端连接并收发消息",
      "实现断线自动重连",
      "用 Redis 处理跨实例的共享状态",
      "了解 Socket.IO 等框架的接入方式",
      "核对限制、计费并部署验证"
    ],
    "officialLinks": [
      {
        "label": "Vercel WebSocket GA 公告",
        "url": "https://vercel.com/changelog/websocket-support-is-now-generally-available",
        "note": "官方发布"
      },
      {
        "label": "Vercel WebSockets 文档",
        "url": "https://vercel.com/docs/functions/websockets",
        "note": "官方文档"
      },
      {
        "label": "Vercel Functions 限制",
        "url": "https://vercel.com/docs/functions/limits",
        "note": "限制与时长"
      }
    ],
    "curatedLinks": [
      "WebSocket 已在所有 plan 的 Vercel Functions 上可用",
      "单条连接固定（pinned）到一个函数实例，Fluid Compute 让一个实例处理多条连接",
      "连接在函数达到最大时长时关闭，客户端必须实现重连",
      "重连不保证回到同一实例，持久状态要放 Redis 等外部存储",
      "计费与普通函数一致，Active CPU 只在处理消息时计费",
      "需要开启 Fluid Compute（2025 年 4 月 23 日后创建的新项目默认开启）"
    ],
    "downloadIdeas": [
      "做一个“实时聊天”最小模板：ws 端点 + 自动重连前端 + Redis 房间",
      "做一张“WebSocket 上线检查卡”：Fluid Compute、重连、状态、超时、计费"
    ],
    "extraSections": [
      {
        "title": "一、WebSocket 是什么、解决什么问题",
        "items": [
          "普通 HTTP 是“客户端问一次、服务器答一次”，服务器无法主动推送",
          "WebSocket 在 HTTP 握手后升级为一条保持打开的双向连接，双方随时可发消息",
          "适合：实时聊天、多人协作、在线状态、实时数据、AI 回答的流式输出",
          "过去在 serverless 上难做，因为函数执行完就释放，无法保持连接",
          "Vercel 让函数本身能保持长连接，因此不再需要单独的 socket 服务器"
        ]
      },
      {
        "title": "二、Vercel 上的工作原理",
        "items": [
          "连接开始于一个带 Upgrade 头的 HTTP GET 请求",
          "升级前会经过和普通请求一样的路由、中间件、防火墙规则和限流",
          "升级成功后，该连接固定（pinned）到接收它的那个函数实例",
          "这条连接后续的消息都送达同一个实例，Fluid Compute 让一个实例同时处理多条连接",
          "含义：连接内部可以用内存保存该连接的临时状态，但跨连接、跨重连不能依赖内存"
        ]
      },
      {
        "title": "三、准备工作",
        "items": [
          "确认项目已开启 Fluid Compute：项目设置里查看 Functions，2025 年 4 月 23 日后的新项目默认开启",
          "准备 Node.js 18 以上环境，初始化一个 Vercel 项目",
          "安装 ws 库：npm install ws（用于建立 WebSocket）",
          "在 api 目录下创建函数文件（如 api/ws.js）",
          "本地可用 vercel dev 调试，再部署到线上"
        ]
      },
      {
        "title": "四、用 ws 写一个回显端点",
        "items": [
          "用 node:http 创建服务器，再用 ws 的 WebSocketServer 挂到该服务器",
          "示例：const server = http.createServer(); const wss = new WebSocketServer({ server });",
          "监听 connection 事件，在回调里拿到 ws 对象",
          "监听 ws 的 message 事件，把收到的数据用 ws.send 原样发回，即“回显”",
          "最后 export default server，Vercel 会把它作为函数处理升级请求",
          "这是最小可跑例子，先确认连接能建立、消息能回发，再扩展业务"
        ]
      },
      {
        "title": "五、前端连接与收发消息",
        "items": [
          "浏览器原生支持 WebSocket，直接 new WebSocket('wss://你的域名/api/ws')",
          "监听 open 事件确认连接已建立，再开始发送",
          "监听 message 事件接收服务器推送，更新页面",
          "用 ws.send(文本) 发送消息，注意要在 open 之后再发",
          "线上务必用 wss（加密），本地调试可用 ws",
          "部署后打开两个浏览器窗口，一边发消息，确认另一边能收到"
        ]
      },
      {
        "title": "六、处理断开与自动重连（重要）",
        "items": [
          "当函数达到最大时长，连接会被关闭，这是正常现象不是 bug",
          "网络波动、服务器重启也会导致连接断开",
          "前端必须监听 close 事件，在回调里重新建立连接",
          "推荐指数退避：第一次等 1 秒，之后翻倍，最多等 30 秒，避免频繁重连压垮服务",
          "重连成功后要重新订阅频道、重新加载需要的状态",
          "不做重连，用户会发现应用“用着用着就不动了”，这是新手最常漏的一步"
        ]
      },
      {
        "title": "七、跨实例状态：用 Redis 而不是内存",
        "items": [
          "新连接不保证落到同一个函数实例，重连可能连到另一台实例",
          "新部署后，旧连接留在旧版本、新连接走新版本，直到旧连接关闭",
          "因此在线人数、房间、计数器、消息广播等共享状态不能存在函数内存里",
          "应使用外部存储，例如 Vercel Marketplace 里的 Redis",
          "做法：收到消息写入 Redis 或通过 Redis 的发布订阅广播给相关连接",
          "只有“单条连接自身”的临时数据才适合放在内存"
        ]
      },
      {
        "title": "八、用 Socket.IO 等框架",
        "items": [
          "除了原生 ws，还可用 Socket.IO、Express、Hono，Python 可用 FastAPI、Django Channels、Flask-Sock",
          "Bun 运行时可用原生 Bun.serve 的 WebSocket API",
          "Nitro/Nuxt 开启 features.websocket 后用 defineWebSocketHandler",
          "Next.js 没有暴露升级接口，可用 @vercel/functions 3.10.0 以上的 upgradeWebSocket",
          "Socket.IO 客户端要指定 transports 为 websocket，并把 path 指向你的函数路径",
          "先用官方最小示例跑通，再引入框架，避免一上来就被框架配置卡住"
        ]
      },
      {
        "title": "九、限制、计费与验收",
        "items": [
          "WebSocket 连接遵循和普通函数相同的限制与计费模型",
          "Active CPU 计费下，只有真正处理消息的时间才计 CPU，空闲等待不计",
          "收发的数据量会按 Fast Data Transfer / Fast Origin Transfer 计费",
          "验收一：连接能稳定建立，长时间挂着后断开会自动重连",
          "验收二：多窗口、重连、重新部署后，共享状态仍正确（验证 Redis 生效）",
          "验收三：在函数最大时长附近测试，确认断开和重连表现符合预期",
          "上线后在监控面板观察连接数、函数时长和数据传输量"
        ]
      },
      {
        "title": "十、检查清单",
        "items": [
          "Fluid Compute 已开启",
          "ws 端点能建立连接并回显消息",
          "前端使用 wss 且在 open 后发送",
          "close 事件已实现指数退避重连",
          "重连后重新订阅并恢复状态",
          "共享状态放在 Redis，而非函数内存",
          "多窗口、重连、重新部署场景测试通过",
          "了解计费口径，监控连接数与数据量"
        ]
      }
    ]
  },
  {
    "id": "cloudflare-ai-gateway-web-search-integration-guide",
    "title": "Cloudflare AI Gateway 接入 Web Search 实战：让 AI 应用实时联网",
    "date": "2026-10-23",
    "category": "云端部署",
    "readTime": "11 分钟",
    "excerpt": "AI 应用最大的短板是模型不知道最新信息。Cloudflare AI Gateway 已原生集成 Web Search API，联合 Exa、Linkup 等提供实时搜索，可在模型推理时自动注入网络上下文。这篇教程从创建 Gateway、开启 Web Search、通过 Workers 调用，到结果校验、缓存和成本控制，给你一套可直接照做的完整流程，适合想在 Cloudflare 上做实时问答和资讯聚合的开发者。",
    "tags": [
      "Cloudflare",
      "AI Gateway",
      "Web Search",
      "Workers",
      "实时搜索",
      "AI 应用"
    ],
    "featured": false,
    "intro": [
      "大模型的知识有截止日期，无法回答今天的新闻、最新价格或刚发布的文档。传统做法是自己接搜索 API、再拼 prompt，流程繁琐且缓存、计费分散。Cloudflare AI Gateway 把 Web Search 原生集成进来，一次接入就能让模型实时联网。",
      "这篇教程基于 Cloudflare 官方发布，手把手带你完成 Gateway 创建、Web Search 开启、Workers 调用和结果校验，并补充新手最容易忽略的缓存、成本和来源验证问题。跟着做，你能在一个下午搭出一个能实时联网的 AI 应用。"
    ],
    "audience": [
      "想在 Cloudflare 上做实时问答或资讯聚合的开发者",
      "用过 AI Gateway 但还没开 Web Search 的用户",
      "想学习 AI 应用联网搜索架构的新手"
    ],
    "format": [
      "全文按“原理 → 准备 → 创建 Gateway → 开启 Web Search → Workers 调用 → 结果校验 → 缓存与成本 → 检查清单”组织",
      "配合代码示例和可验证步骤"
    ],
    "roadmap": [
      "理解 AI Gateway 与 Web Search 的关系",
      "准备 Cloudflare 账号和 Workers 环境",
      "创建 AI Gateway 并获取 endpoint",
      "开启 Web Search 并选择搜索提供商",
      "在 Workers 中调用并注入搜索上下文",
      "校验搜索结果来源",
      "配置缓存和成本控制",
      "部署并验证"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare AI Gateway Web Search 公告",
        "url": "https://blog.cloudflare.com/",
        "note": "官方发布"
      },
      {
        "label": "Cloudflare AI Gateway 文档",
        "url": "https://developers.cloudflare.com/ai-gateway/",
        "note": "官方文档"
      },
      {
        "label": "Cloudflare Changelog",
        "url": "https://developers.cloudflare.com/changelog/",
        "note": "更新记录"
      }
    ],
    "curatedLinks": [
      "Web Search 由 Ceramic.ai、Exa、Linkup 等搜索提供商驱动",
      "可通过 AI Gateway、REST API 或 Workers binding 三种方式接入",
      "AI Gateway 同时提供缓存、限流、日志和分析",
      "搜索结果作为上下文注入模型，模型再基于结果作答",
      "Workers 免费额度足够个人项目起步"
    ],
    "downloadIdeas": [
      "做一个“实时问答”Worker 模板：搜索 + 推理 + 来源引用",
      "做一张“AI Gateway 配置检查卡”：缓存、限流、提供商、日志"
    ],
    "extraSections": [
      {
        "title": "一、整体原理",
        "items": [
          "用户提问 → AI Gateway 调用 Web Search 搜索相关网页",
          "搜索结果（标题、摘要、链接）作为上下文拼进 prompt",
          "模型基于搜索上下文生成回答，而不是凭记忆作答",
          "Gateway 统一处理搜索、推理、缓存、日志和计费",
          "好处：不用自己对接搜索 API，且能缓存重复搜索降低成本"
        ]
      },
      {
        "title": "二、准备工作",
        "items": [
          "注册 Cloudflare 账号并完成邮箱验证",
          "安装 Node.js（建议 18 以上）和 Wrangler CLI",
          "用 wrangler login 登录 Cloudflare",
          "本地创建一个 Workers 项目（wrangler init）",
          "确认账号已开通 Workers AI 和 AI Gateway（控制台内开启）"
        ]
      },
      {
        "title": "三、创建 AI Gateway",
        "items": [
          "进入 Cloudflare 控制台 → AI → AI Gateway",
          "点击创建 Gateway，填写名称（如 my-gateway），选择账号",
          "创建后获得专属 endpoint，格式类似 https://gateway.ai.cloudflare.com/v1/账号ID/网关名",
          "记录账号 ID 和网关名，后续调用要用",
          "在 Gateway 设置中确认日志和缓存已开启"
        ]
      },
      {
        "title": "四、开启 Web Search",
        "items": [
          "在 Gateway 或 Workers AI 设置中找到 Web Search / Tools 选项",
          "启用 Web Search，选择搜索提供商（Exa、Linkup 等）",
          "按提示授权或绑定对应提供商（部分需 API key）",
          "设置搜索参数：结果数量、时效、安全过滤",
          "保存后 Web Search 即可在推理调用中使用"
        ]
      },
      {
        "title": "五、在 Workers 中调用",
        "items": [
          "通过 AI Gateway endpoint 发起推理请求，而不是直连模型",
          "在请求中启用 Web Search 工具，模型会自动触发搜索",
          "也可先手动调用搜索 API 拿到结果，再拼进 prompt",
          "自动模式：Gateway 自行判断是否需要搜索，适合新手",
          "手动模式：你控制搜索词和结果数量，可控性更强"
        ]
      },
      {
        "title": "六、结果校验（重要）",
        "items": [
          "搜索结果可能过时、错误或来自低质量站点，不能直接当事实",
          "让模型在回答中标注来源链接，便于用户核对",
          "对关键事实（数字、日期、政策）要求模型引用具体来源",
          "可设置可信域名白名单，只搜索权威站点",
          "做资讯类应用时，人工定期抽查搜索和回答质量"
        ]
      },
      {
        "title": "七、缓存与成本控制",
        "items": [
          "开启 Gateway 缓存：相同问题重复搜索和推理直接命中缓存",
          "设置缓存有效期，时事类短、常识类长",
          "限制每次搜索的结果数量，避免无谓消耗",
          "用限流防止接口被滥用",
          "在 Gateway 分析面板查看搜索次数、token 和花费",
          "Workers 免费额度 + 合理缓存，个人项目成本可压到很低"
        ]
      },
      {
        "title": "八、部署与验证",
        "items": [
          "wrangler deploy 部署 Worker，获得访问 URL",
          "用一个“模型不可能知道”的新问题测试（如今天的新闻）",
          "确认回答包含实时信息且有来源链接",
          "查看 Gateway 日志，确认搜索和推理都被记录",
          "重复同一问题，确认缓存命中",
          "测试无结果、超时等异常情况的兜底回复"
        ]
      },
      {
        "title": "九、检查清单",
        "items": [
          "AI Gateway 已创建并记录 endpoint",
          "Web Search 已开启并绑定提供商",
          "Workers 通过 Gateway 调用而非直连",
          "回答包含来源链接",
          "可信域名白名单已配置",
          "缓存和限流已开启",
          "成本分析面板可正常查看",
          "实时问题测试通过，异常有兜底"
        ]
      }
    ]
  },
  {
    "id": "2027-guokao-baoming-jieshu-hou-jiaofei-zhunkaozheng-chongci-guide",
    "title": "国考报名结束后做什么：缴费确认、准考证打印与 35 天冲刺安排",
    "date": "2026-10-23",
    "category": "考公",
    "readTime": "10 分钟",
    "excerpt": "报名不是终点，缴费确认、准考证打印、考点安排每一步漏了都可能前功尽弃。距离 11 月 29 日笔试还有约 35 天，这篇教程讲清报名结束后的全部时间节点：什么时候缴费、怎么确认、准考证何时打印、考点怎么选、异地考生怎么安排，以及最后 5 周的行测申论冲刺计划，帮你把报名成功转化为实实在在的分数。",
    "tags": [
      "国考",
      "缴费",
      "准考证",
      "冲刺计划",
      "行测",
      "申论"
    ],
    "featured": false,
    "intro": [
      "很多考生以为提交报名、通过审核就万事大吉，实际上每年都有人忘记缴费、错过准考证打印、跑错考点，最后白白浪费几个月的备考。报名结束后还有一系列关键节点，必须提前记牢。",
      "这篇教程梳理报名结束后的完整流程和时间节点，并给出从现在到 11 月 29 日的 5 周冲刺安排。无论你复习到什么阶段，跟着这个节奏走，都能在考前把状态调整到最好。"
    ],
    "audience": [
      "已通过国考资格审核的考生",
      "不确定缴费和准考证流程的新手",
      "想规划最后 5 周冲刺安排的考生"
    ],
    "format": [
      "全文按“关键节点 → 缴费确认 → 准考证 → 考点安排 → 5 周冲刺 → 考前一周 → 检查清单”组织",
      "时间节点以官方公告为准"
    ],
    "roadmap": [
      "牢记报名后各关键时间节点",
      "在规定时间完成缴费确认",
      "确认报名信息和考点",
      "按时打印准考证",
      "安排好交通住宿",
      "按 5 周计划冲刺行测申论",
      "考前一周调整状态",
      "考试当天从容应考"
    ],
    "officialLinks": [
      {
        "label": "2027 年度国考专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "缴费、确认、打印准考证唯一入口"
      },
      {
        "label": "新华社：2027 国考公告",
        "url": "http://www.xinhuanet.com/politics/20261013/0187230deca94baa8053060067412549/c.html",
        "note": "官方时间节点"
      }
    ],
    "curatedLinks": [
      "公共科目笔试 2026 年 11 月 29 日",
      "报名结束后需在规定时间完成报名确认和网上缴费，未缴费视为放弃",
      "准考证一般在笔试前一周左右打印",
      "开考 15 分钟后禁止入场，迟到无法考试",
      "行测、申论同日进行，部分职位有专业科目",
      "建档立卡贫困家庭和低保人员可按规定减免考务费"
    ],
    "downloadIdeas": [
      "做一张“报名后到笔试的倒计时卡”，标注每个节点",
      "做一份“5 周冲刺计划表”，按周安排行测申论任务"
    ],
    "extraSections": [
      {
        "title": "一、报名后关键节点",
        "items": [
          "报名 10 月 24 日 18:00 截止（实名实人认证 10 月 23 日 18:00 已截止）",
          "资格审核：报名结束后仍有审核，关注状态直到显示通过",
          "报名确认与缴费：审核通过后在公告规定时间内完成，逾期放弃",
          "准考证打印：笔试前约一周，登录专题网站打印",
          "笔试：11 月 29 日，开考 15 分钟后禁止入场"
        ]
      },
      {
        "title": "二、缴费确认",
        "items": [
          "登录 2027 国考专题网站，进入报名确认入口",
          "核对个人信息和报考职位，确认无误",
          "上传符合要求的证件照（注意尺寸、背景、格式要求）",
          "网上缴费，缴费成功才算确认完成",
          "缴费后保留凭证，截图保存报名信息",
          "符合减免条件的考生按公告要求提交证明材料"
        ]
      },
      {
        "title": "三、准考证打印",
        "items": [
          "时间：一般在笔试前一周左右，以公告为准",
          "登录专题网站，用报名序号和身份证号下载",
          "多打印几份备用，分别放在不同地方",
          "核对准考证上的姓名、身份证号、考点、科目时间",
          "准考证考后查成绩、面试还要用，务必保存电子版",
          "信息有误立即联系当地考试机构"
        ]
      },
      {
        "title": "四、考点与交通住宿",
        "items": [
          "考点多设在直辖市、省会和部分城市，具体以准考证为准",
          "提前一天踩点，确认考场位置、入口、路线和时间",
          "异地或偏远考生提前订酒店，越临近越贵越紧张",
          "规划考试当天交通，预留堵车和安检时间",
          "中午休息场所提前看好，下午还要考申论",
          "带齐身份证、准考证、文具和口罩等"
        ]
      },
      {
        "title": "五、5 周冲刺安排",
        "items": [
          "第 1 周（10/24–10/30）：行测申论真题整套刷，摸清薄弱模块",
          "第 2 周（10/31–11/6）：专项突破，资料分析、判断推理、申论小题重点提分",
          "第 3 周（11/7–11/13）：继续真题 + 时政积累，大作文每周至少 2 篇",
          "第 4 周（11/14–11/20）：高频模考，严格计时，训练考场节奏",
          "第 5 周（11/21–11/28）：错题复盘 + 回归基础，不再做新难题",
          "行测每天保持资料分析和判断推理手感",
          "申论背诵规范表达，整理近一年时政和广东本地热点"
        ]
      },
      {
        "title": "六、考前一周",
        "items": [
          "调整作息，按考试时间安排作息，保证睡眠",
          "减少刷题量，重点看错题本和公式",
          "准备好文具（黑色签字笔、2B 铅笔、橡皮、手表）",
          "确认准考证、身份证、考点路线和酒店",
          "关注天气，准备合适衣物",
          "放松心态，适度运动，不熬夜"
        ]
      },
      {
        "title": "七、考试当天",
        "items": [
          "提前到达，配合安检，开考 15 分钟后禁止入场",
          "行测先做性价比高的资料分析、判断推理，注意涂卡",
          "申论审题要慢，按材料踩点，给作文留足时间",
          "字迹工整，分条清晰，字数达标",
          "考完不对答案，专心准备下一科",
          "带好准考证和身份证，缺一不可"
        ]
      },
      {
        "title": "八、检查清单",
        "items": [
          "已完成报名确认和缴费",
          "证件照已通过审核",
          "已记录准考证打印时间",
          "考点、交通、住宿已安排",
          "5 周冲刺计划已开始执行",
          "时政和规范表达在持续积累",
          "考前物品清单已准备",
          "作息已调整到考试节奏"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-local-sandboxing-security-guide",
    "title": "GitHub Copilot 本地沙箱使用教程：让 AI agent 安全操作你的电脑",
    "date": "2026-10-19",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Copilot agent 能直接读写文件、执行终端命令，方便但也有风险。本地沙箱（local sandboxing）已正式 GA，可以限制 agent 对文件、网络和凭证的访问。这篇教程讲清沙箱是什么、怎么开启、权限怎么配、哪些场景该用、用完怎么恢复，适合所有用 Copilot agent 模式的开发者。",
    "tags": [
      "GitHub Copilot",
      "本地沙箱",
      "AI 安全",
      "agent",
      "VS Code",
      "CLI"
    ],
    "featured": false,
    "intro": [
      "AI agent 模式越来越强：它能自己读文件、改代码、跑命令、装依赖。但能力越大风险越大——一个误操作可能删掉重要文件，一个恶意提示可能让它读取你的凭证并外传。GitHub Copilot 的本地沙箱就是用来解决这个问题的。",
      "本地沙箱在 2026 年 10 月正式 GA，覆盖 Copilot CLI、Copilot 应用和 VS Code 的 Agent Host 会话，随 Copilot 订阅免费提供。这篇教程从原理到实操，帮你把 agent 关在安全环境里用。"
    ],
    "audience": [
      "用 Copilot agent 模式但担心安全风险的开发者",
      "在个人电脑上跑 AI 编码 agent 的新手",
      "想了解 AI agent 权限隔离原理的用户"
    ],
    "format": [
      "全文按“原理 → 开启方法 → 权限配置 → 使用场景 → 常见问题 → 检查清单”组织",
      "配合 VS Code 和 CLI 两种环境的操作步骤"
    ],
    "roadmap": [
      "理解本地沙箱的隔离原理",
      "在 VS Code Agent Host 中开启沙箱",
      "在 Copilot CLI 中开启沙箱",
      "配置文件、网络、凭证访问权限",
      "在沙箱中执行 agent 任务",
      "验证沙箱生效并处理权限不足",
      "用完后恢复或调整权限"
    ],
    "officialLinks": [
      {
        "label": "GitHub Copilot local sandboxing 公告",
        "url": "https://github.blog/changelog/2026-10-09-github-copilot-weekly-releases-october-5/",
        "note": "GA 发布说明"
      },
      {
        "label": "GitHub Copilot 文档",
        "url": "https://docs.github.com/en/copilot",
        "note": "官方使用文档"
      }
    ],
    "curatedLinks": [
      "本地沙箱随 Copilot 订阅免费提供，无需额外付费",
      "覆盖 Copilot CLI、Copilot 应用、VS Code Agent Host 会话",
      "可限制三类访问：文件系统、网络、凭证（credentials）",
      "沙箱是本地隔离，不影响 Copilot 云端功能和模型调用",
      "沙箱内 agent 仍可调用模型，只是本地操作受限"
    ],
    "downloadIdeas": [
      "做一张“agent 权限分级表”：日常编码、项目重构、系统操作分别给什么权限",
      "做一个沙箱开启/关闭的快捷命令别名"
    ],
    "extraSections": [
      {
        "title": "一、沙箱是什么、隔离什么",
        "items": [
          "本地沙箱是在你的电脑上划出一个受限环境，agent 在里面运行",
          "文件系统：可限制 agent 只能读写指定目录，不能碰系统文件和其他项目",
          "网络：可限制 agent 能否联网、能访问哪些域名，防止外传数据",
          "凭证：可阻止 agent 读取环境变量、配置文件中的 API key 和 token",
          "终端命令：沙箱内执行的命令也受文件和网络限制约束"
        ]
      },
      {
        "title": "二、在 VS Code 中开启",
        "items": [
          "打开 VS Code，确保已安装 GitHub Copilot 扩展并登录",
          "进入 agent 模式（Agent Host 会话），在设置中找到 Copilot 沙箱选项",
          "开启“Enable local sandboxing”，选择隔离级别（只读、指定目录、完全隔离）",
          "首次开启会提示选择允许访问的工作目录，建议只选当前项目",
          "开启后 agent 会话窗口会有沙箱标识，确认生效再开始任务"
        ]
      },
      {
        "title": "三、在 Copilot CLI 中开启",
        "items": [
          "确保已安装最新版 Copilot CLI（旧版本可能不支持沙箱）",
          "启动时加沙箱参数，或在配置文件中默认开启",
          "用 --sandbox 标志启动会话，agent 的文件和网络操作自动受限",
          "可用 --allow-read、--allow-write、--allow-net 精细控制权限",
          "CLI 沙箱适合在终端跑批量重构和脚本生成任务"
        ]
      },
      {
        "title": "四、权限怎么配",
        "items": [
          "日常编码：允许读写当前项目目录，禁止网络和凭证，最安全",
          "需要装依赖：临时放开网络（仅限 npm/pip  registry），装完收回",
          "需要调用外部 API：用环境变量注入 key，不要让 agent 直接读配置文件",
          "系统级操作（改全局配置、装软件）：建议不要在沙箱内做，手动执行",
          "原则：最小权限，用完即收，不要图方便一直开全权限"
        ]
      },
      {
        "title": "五、典型使用场景",
        "items": [
          "代码重构：agent 在沙箱内只读项目文件、生成 diff，你审核后再应用",
          "写测试：agent 读取源码、生成测试文件，不接触生产配置",
          "终端任务：agent 生成并执行命令，但只能操作当前目录",
          "多项目切换：每个项目开独立沙箱，防止 agent 串改其他项目",
          "不信任的提示词：从外部复制来的 agent 任务，先在沙箱里跑一遍"
        ]
      },
      {
        "title": "六、常见问题",
        "items": [
          "agent 报权限不足：说明沙箱在生效，检查是否需要临时放开对应目录或网络",
          "沙箱里装不了依赖：临时允许网络访问包管理器域名，装完关闭",
          "agent 读不到 .env：这是沙箱的保护机制，需要时手动把值传给 agent",
          "沙箱影响速度吗：几乎不影响，隔离是轻量级的",
          "能完全替代安全意识吗：不能，沙箱是辅助，重要操作仍需人工审核"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "Copilot 扩展和 CLI 已更新到支持沙箱的版本",
          "VS Code agent 会话已开启沙箱并有标识",
          "CLI 启动时带 --sandbox 或配置默认开启",
          "文件权限只开放当前项目目录",
          "网络权限按需开放，用完收回",
          "凭证文件（.env、.ssh、config）不在 agent 可读范围",
          "重要操作前人工审核 agent 的 diff 和命令",
          "定期检查沙箱配置，避免无意中放开权限"
        ]
      }
    ]
  },
  {
    "id": "2027-guokao-baoming-zuihou-jieduan-xuangang-shenhe-jiaofei-guide",
    "title": "2027 国考报名最后阶段攻略：选岗、审核、缴费与避坑（截至 10 月 18 日数据）",
    "date": "2026-10-19",
    "category": "考公",
    "readTime": "11 分钟",
    "excerpt": "国考报名 10 月 24 日 18:00 截止，实名实人认证 10 月 23 日 18:00 截止。截至 10 月 18 日已有 62 万人报名、40 万人通过审核，平均竞争比 11.26:1，最高 1611:1。这篇教程讲清最后几天怎么选岗、审核不通过怎么办、什么时候缴费、哪些坑千万别踩，适合还在观望或刚报名的考生。",
    "tags": [
      "国考",
      "报名",
      "选岗",
      "资格审核",
      "缴费",
      "避坑"
    ],
    "featured": false,
    "intro": [
      "2027 年度国考报名已进入最后阶段。截至 10 月 18 日 16 时，全国已有 620719 人报名、401928 人通过资格审查，平均竞争比 11.26:1，最热岗位竞争比 1611:1，仍有 804 个职位无人报名。报名 10 月 24 日 18:00 截止，实名实人认证 10 月 23 日 18:00 截止，时间不多了。",
      "这篇教程聚焦最后几天的实操：怎么根据报名数据选岗、审核状态怎么看、被退回怎么改、缴费时间和注意事项、以及每年都有人踩的坑。所有时间和数据以官方为准，建议尽早完成，不要卡最后一天。"
    ],
    "audience": [
      "还没报名、在观望选岗的考生",
      "已报名但审核未通过或待审核的考生",
      "想了解报名最后阶段注意事项的考生"
    ],
    "format": [
      "全文按“当前数据 → 选岗策略 → 审核流程 → 缴费 → 避坑 → 时间线 → 检查清单”组织",
      "数据截至 10 月 18 日，后续以官方实时数据为准"
    ],
    "roadmap": [
      "了解当前报名数据和竞争态势",
      "用最后几天的数据优化选岗",
      "完成实名实人认证（10/23 截止）",
      "提交报名并跟踪资格审核状态",
      "审核不通过时及时修改或改报",
      "通过后在规定时间缴费",
      "考前准备和准考证打印"
    ],
    "officialLinks": [
      {
        "label": "2027 年度国考专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "报名、查询、缴费唯一官方入口"
      },
      {
        "label": "新华社：2027 年度国考招考公告",
        "url": "http://www.xinhuanet.com/politics/20261013/0187230deca94baa8053060067412549/c.html",
        "note": "官方公告"
      }
    ],
    "curatedLinks": [
      "截至 10 月 18 日 16 时：620719 人报名，401928 人通过审查",
      "平均竞争比 11.26:1，最高竞争比 1611:1",
      "804 个职位无人报名，1712 个职位审查通过为零",
      "广东、北京、四川为最热报考地区",
      "热门岗位：百色边境管理支队（约 1448:1）、文旅部资源开发司（1011:1）",
      "实名实人认证 10 月 23 日 18:00 截止，报名 10 月 24 日 18:00 截止",
      "官方不指定用书、不委托机构，警惕保过骗局"
    ],
    "downloadIdeas": [
      "做一张“国考报名倒计时卡”：认证截止、报名截止、缴费、准考证、笔试时间",
      "做一个“选岗对比表”：3-5 个意向岗位的招录人数、报名人数、竞争比、限制条件"
    ],
    "extraSections": [
      {
        "title": "一、当前报名数据怎么用",
        "items": [
          "62 万人报名、40 万人过审，说明大部分岗位竞争温和，不必过度焦虑",
          "平均竞争比 11.26:1，远低于最热岗位，选岗是拉开差距的关键",
          "804 个无人报名职位多为条件限制多（专业、证书、基层经历、地域偏），符合条件就是机会",
          "广东、北京、四川最热，报考这些地区要预期更高竞争比",
          "每天下午官方会更新报名数据，最后几天可参考实时人数决策"
        ]
      },
      {
        "title": "二、最后几天怎么选岗",
        "items": [
          "先筛硬性条件：专业、学历、政治面貌、基层工作经历、证书，不符合的直接排除",
          "再看招录人数：招 2 人以上的岗位进面概率通常高于只招 1 人的",
          "参考实时报名人数：避开已经几百比一的热门岗，关注报名少但你符合条件的",
          "地域权衡：家乡岗、珠三角岗、偏远岗竞争差异大，结合自身接受度选",
          "不要卡最后一小时报名：审核需要时间，留足修改余地，建议 10 月 22 日前提交",
          "只能报一个职位，提交后审核期间不能改报，想清楚再提交"
        ]
      },
      {
        "title": "三、实名实人认证",
        "items": [
          "2027 国考新增实名实人认证，通过电子社保卡等渠道完成",
          "认证截止 10 月 23 日 18:00，比报名截止早一天，务必先做认证",
          "认证不通过无法报名，提前操作，遇到问题及时联系技术咨询",
          "准备好身份证、电子社保卡或指定认证渠道",
          "认证信息要与报名信息一致，姓名、身份证号不能错"
        ]
      },
      {
        "title": "四、资格审核流程",
        "items": [
          "提交报名后进入“待审核”状态，招录机关在规定时间内审核",
          "审核结果有三种：通过、不通过、退回补充材料",
          "审核通过：不能再改报其他职位，进入缴费环节",
          "审核不通过：看退回原因，可改报其他职位（在报名期内）",
          "退回补充材料：按要求补充信息后重新提交，注意截止时间",
          "接近截止时提交可能来不及审核，务必提前"
        ]
      },
      {
        "title": "五、缴费与后续",
        "items": [
          "审核通过后，在规定时间内登录专题网站缴费，逾期视为放弃",
          "缴费成功才算报名完成，只报名不缴费无效",
          "建档立卡贫困家庭和低保人员可按规定申请减免费用",
          "缴费后关注准考证打印时间（笔试前一周左右）",
          "笔试 2026 年 11 月 29 日，行测和申论，开考 15 分钟后禁止入场",
          "提前规划考点交通，异地考生提前订房"
        ]
      },
      {
        "title": "六、每年都有人踩的坑",
        "items": [
          "卡最后一天报名，审核不通过来不及改——提前 2 天提交",
          "忘记实名实人认证，10/23 截止后无法报名——先做认证",
          "专业名称一字之差导致审核不通过——严格按毕业证专业名称填写",
          "审核通过后发现岗位不合适——通过后不能改报，提交前想清楚",
          "忘了缴费——设闹钟，缴费截止比报名截止晚，但别忘",
          "相信“内部名额、交钱保过”——官方明确不委托任何机构，都是骗局",
          "用培训机构的代报名——自己注册自己报，防止信息泄露和被骗"
        ]
      },
      {
        "title": "七、关键时间线",
        "items": [
          "10 月 23 日 18:00：实名实人认证截止",
          "10 月 24 日 18:00：报名截止",
          "报名期内：资格审核，关注状态变化",
          "审核通过后规定时间：网上缴费",
          "笔试前一周：打印准考证",
          "2026 年 11 月 29 日：公共科目笔试（行测+申论）",
          "后续：成绩查询、面试、体检、考察、公示"
        ]
      },
      {
        "title": "八、检查清单",
        "items": [
          "已完成实名实人认证（10/23 前）",
          "已选定 1 个符合所有硬性条件的职位",
          "已参考实时报名数据，避开过度热门岗位",
          "已在 10/22 日前提交报名（留审核时间）",
          "已跟踪审核状态，不通过已及时改报",
          "审核通过后已按时缴费",
          "已记录准考证打印和笔试时间",
          "未向任何培训机构交钱或提供账号密码"
        ]
      }
    ]
  },
  {
    "id": "xingce-wu-da-mokuai-zuotifangfa-zhenti-shuati-guide",
    "title": "行测做题方法：五大模块提分技巧、时间分配与真题刷题法",
    "date": "2026-10-17",
    "category": "考公",
    "readTime": "12 分钟",
    "excerpt": "行测的本质是“在做不完的题量里拿最多的分”，考的是方法和取舍，不是把每道题都做出来。这篇教程按国考、广东省考的五个模块，分别讲清常识、言语、数量、判断、资料分析的核心做题方法和提速技巧，给出 120 分钟的时间分配与涂卡策略，并说明真题怎么刷、刷几遍、如何复盘。适合行测分数上不去、做不完题、时间不够的考生。",
    "tags": [
      "行测",
      "做题方法",
      "资料分析",
      "判断推理",
      "时间分配",
      "真题"
    ],
    "featured": false,
    "intro": [
      "行测题量大、时间紧：国考行测通常 130 道题左右、120 分钟，平均一道题不到一分钟，还要涂卡。绝大多数人第一次做都做不完，这很正常。决定分数的不是你能不能做难题，而是能不能在固定时间内把该拿的分稳稳拿到。",
      "这篇教程把五大模块的高频方法、提速技巧和取舍原则讲清楚，再给一套可直接照做的时间分配方案和真题刷题方法。所有方法都要落到真题上练，看懂方法不等于会做题，限时训练才是提分关键。"
    ],
    "audience": [
      "行测做不完、时间不够、不知道怎么取舍的考生",
      "理工科有优势但资料分析和言语不稳的考生",
      "想系统刷真题、建立复盘方法的考生"
    ],
    "format": [
      "全文按“核心理念 → 五大模块方法 → 时间分配 → 涂卡策略 → 真题刷题法 → 检查清单”组织",
      "方法配合真题训练，强调限时和复盘"
    ],
    "roadmap": [
      "理解行测考的是取舍而不是全做",
      "掌握常识判断的快速处理",
      "掌握言语理解的中心和语境",
      "掌握数量关系的高频模型",
      "掌握判断推理四类题型",
      "掌握资料分析的公式和速算",
      "按时间分配和涂卡策略训练",
      "用真题三遍法刷题复盘"
    ],
    "officialLinks": [
      {
        "label": "2027 年度国考专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "考试科目与时间"
      },
      {
        "label": "广东省公务员考试录用管理系统",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "广东省考科目"
      }
    ],
    "curatedLinks": [
      "行测一般为行政职业能力测验，国考与广东省考均在下午进行，题量大、时间紧",
      "五大模块：常识判断、言语理解与表达、数量关系、判断推理、资料分析",
      "国考行测单独设置政治理论部分，常识模块要单独安排时政",
      "资料分析和判断推理是提分性价比最高的模块",
      "官方不指定用书，真题通过正规出版和正规题库渠道获取"
    ],
    "downloadIdeas": [
      "做一张“行测时间分配表”：每个模块的目标用时、正确率、放弃策略",
      "做一张“资料分析公式速查卡”：增速、比重、平均数等高频公式"
    ],
    "extraSections": [
      {
        "title": "一、核心理念：先保正确率，再谈速度",
        "items": [
          "做不完是常态：目标不是全做，而是在时间内拿到能力范围内的最高分",
          "会做的必须对：简单题、中等题是基本盘，难题大胆跳过",
          "先模块后整套：前期分模块练方法和正确率，后期整套限时练节奏",
          "速度来自熟练：方法固定、套路清晰后，速度自然提升，不要一开始就追求快",
          "涂卡也算时间：预留涂卡时间，避免做对却没涂上"
        ]
      },
      {
        "title": "二、常识判断（含政治理论）",
        "items": [
          "范围广、不纠结：会就是会，不会快速蒙，每题控制在 30 秒左右",
          "政治理论：国考行测单列部分，结合时政和党的创新理论系统复习",
          "时政积累：关注近一年重大会议、政策、科技成就，看新华社、人民日报",
          "法律与生活常识：宪法、民法典、新法和生活常识是高频点",
          "不恋战：常识正确率难短期突破，投入产出比低，把时间留给资料和判断"
        ]
      },
      {
        "title": "三、言语理解与表达",
        "items": [
          "中心理解：抓转折、因果、对策等关键词，重点在“因此、但是、应当”之后",
          "文段结构：总分、分总、转折、并列，看清主旨句所在位置",
          "逻辑填空：先看搭配，再看语境和感情色彩，避免凭语感硬选",
          "排除法：空多的题目先确定最有把握的空，缩小范围",
          "多练真题：言语提升靠大量真题培养语感，错题标注原因"
        ]
      },
      {
        "title": "四、数量关系",
        "items": [
          "理工科优势：掌握工程、行程、利润、排列组合、概率、容斥等高频模型",
          "代入排除：选项代入、特值法、整除法能快速解很多题",
          "先挑简单题：工程、年龄、利润等套路题先做，复杂排列组合可放最后",
          "学会放弃：国考里数量性价比低，平时有优势也别在单题上耗时",
          "广东省考：广东数量题量和分值需单独适应，整体仍要以全局得分为重"
        ]
      },
      {
        "title": "五、判断推理",
        "items": [
          "图形推理：按位置、样式、数量、属性、空间的顺序找规律，记常见考点",
          "定义判断：抓主体、客体、方式、目的等关键词，选项逐一比对",
          "类比推理：用造句法理清关系，注意二级辨析（逻辑、语义、语法）",
          "逻辑判断：加强削弱题找论点论据，翻译推理掌握“如果…就…、只有…才…”",
          "判断推理是提分重点：方法固定、见效快，值得投入时间精练"
        ]
      },
      {
        "title": "六、资料分析",
        "items": [
          "性价比最高：公式固定、可通过训练显著提速，目标正确率 85% 以上",
          "先看问题：带着问题回材料找数据，不要通读全文",
          "核心公式：增长率、增长量、比重、倍数、平均数等",
          "速算技巧：截位直除、特征数字（百化分）、有效数字法，减少硬算",
          "注意陷阱：时间、单位、同比环比、范围、首数法读题要看清",
          "每天练：保持手感，限时做 1 到 2 篇，错题复盘到具体公式"
        ]
      },
      {
        "title": "七、时间分配与涂卡",
        "items": [
          "总体：120 分钟要预留 5 到 8 分钟涂卡和检查",
          "顺序建议：先做资料分析和判断推理（头脑清醒、分值稳），再做言语，常识穿插，数量最后挑着做",
          "单题上限：超过 1 分钟没思路先标记跳过，不要死磕",
          "模块计时：按整套模考校准每个模块的实际用时",
          "涂卡：建议做完一个模块或最后集中涂，避免漏涂错涂，题号务必核对"
        ]
      },
      {
        "title": "八、真题刷题法",
        "items": [
          "材料选择：以近 10 年国考真题为主，广东省考单独刷近 5 到 8 年真题",
          "三遍法：第一遍限时整套、第二遍精研每题、第三遍总结命题规律",
          "错题复盘：记录错题模块、考点、错误原因，而不是只改答案",
          "模考节奏：后期每周固定时间整套模考，严格计时并涂卡",
          "别用模拟题代替真题：模拟题用于考前保持手感，核心始终是真题",
          "正规渠道：真题通过正规出版物和正规题库获取，不依赖来源不明的内部资料"
        ]
      },
      {
        "title": "九、检查清单",
        "items": [
          "资料分析公式和速算已熟练",
          "判断推理四类题型方法固定",
          "数量有明确的放弃和优先策略",
          "言语每天保持真题练习",
          "常识和政治理论有时政积累计划",
          "整套模考能在 120 分钟内完成并涂卡",
          "错题有分类复盘记录",
          "国考、广东真题都按各自题型训练"
        ]
      }
    ]
  },
  {
    "id": "shenlun-wu-lei-tixing-zuotifangfa-zhenti-jinglian-guide",
    "title": "申论做题方法：五类题型答题框架、材料提炼与真题精练",
    "date": "2026-10-17",
    "category": "考公",
    "readTime": "12 分钟",
    "excerpt": "申论不是写作文比赛，而是“按材料、按要点、按要求”作答，核心是踩点给分和规范表达。这篇教程讲清归纳概括、提出对策、综合分析、贯彻执行、大作文五类题型的答题框架，教你如何从材料里提炼要点、分条作答、控制字数，以及如何用真题精练和积累时政素材。适合申论无从下笔、要点找不全、作文立意不稳的考生。",
    "tags": [
      "申论",
      "做题方法",
      "归纳概括",
      "对策",
      "大作文",
      "真题精练"
    ],
    "featured": false,
    "intro": [
      "申论的答案“藏在材料里”。小题主要按要点给分，关键词和要点齐全、分条清晰，就能拿到大部分分数；大作文则看重立意、结构和论证。很多人写得满手好话却拿不到分，问题往往出在脱离材料、要点不全、表述不规范。",
      "这篇教程按五类题型给你可套用的答题框架，讲清材料提炼和分条表达的方法，再给出真题精练和素材积累的具体做法。申论提分慢，但方法对、坚持练，提升最稳。所有练习以国考和广东真题为准。"
    ],
    "audience": [
      "申论无从下笔、要点找不全的考生",
      "作文立意不稳、结构松散的考生",
      "想通过真题精练系统提升申论的考生"
    ],
    "format": [
      "全文按“核心原则 → 材料提炼 → 五类题型框架 → 大作文 → 真题精练 → 素材积累 → 检查清单”组织",
      "强调踩点给分和材料为王，不堆砌空话"
    ],
    "roadmap": [
      "理解申论踩点给分、材料为王",
      "学会从材料提炼关键词和要点",
      "掌握归纳概括题框架",
      "掌握提出对策题框架",
      "掌握综合分析题框架",
      "掌握贯彻执行（应用文）格式",
      "写好大作文的立意、结构、论证",
      "用真题精练并积累时政素材"
    ],
    "officialLinks": [
      {
        "label": "2027 年度国考专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "申论考试安排"
      },
      {
        "label": "广东组织工作网",
        "url": "https://www.gdzz.gov.cn/",
        "note": "广东省考公告"
      }
    ],
    "curatedLinks": [
      "申论主要测查阅读理解、综合分析、提出和解决问题、贯彻执行、文字表达能力",
      "小题以踩点给分为主，要点来自材料，关键词和分条很关键",
      "国考申论分省级、地市、行政执法等类别，侧重不同",
      "广东省考申论与行测同日下午进行，常结合广东本地治理主题",
      "官方不指定用书，真题通过正规渠道获取并精练"
    ],
    "downloadIdeas": [
      "做一张“申论五类题型答题框架卡”，每类题型标注作答步骤",
      "建一个“规范表达素材本”：按经济、治理、科技、民生、网安分类积累"
    ],
    "extraSections": [
      {
        "title": "一、核心原则：材料为王，踩点给分",
        "items": [
          "答案在材料里：小题要点基本来自材料，切忌脱离材料自由发挥",
          "关键词意识：用材料里的核心词、政策词，必要时规范化表达",
          "分条作答：用序号分点，条理清晰，便于阅卷踩点",
          "字数意识：在规定字数内作答，超字和严重不足都扣分",
          "审题第一：看清题型、范围、身份、字数、问数，问什么答什么"
        ]
      },
      {
        "title": "二、材料提炼方法",
        "items": [
          "标注法：读材料时圈画关联词、观点句、对策句、数据和案例",
          "关联词：因此、但是、需要、关键在于等后面常是要点",
          "案例和数据：看背后反映的问题或做法，提炼本质而非复述",
          "同义合并：把分散的相近表述归纳成一个要点",
          "分类归纳：按主体、维度、问题—原因—对策等逻辑归类"
        ]
      },
      {
        "title": "三、归纳概括题",
        "items": [
          "问什么概括什么：问题、原因、影响、做法、经验，先明确概括对象",
          "结构：总括句 + 分条要点，尽量用“核心词+说明”",
          "要点齐全：宁多勿漏，把材料中的关键词尽量转化为要点",
          "去掉口语：把材料中的口语化表述改成规范书面语",
          "控制字数：每个要点精炼，避免展开举例"
        ]
      },
      {
        "title": "四、提出对策题",
        "items": [
          "问题对策对应：先找全问题，再逐一给出对策，不遗漏",
          "对策来源：材料直接给的对策、问题反推、原因反推、经验借鉴",
          "具体可行：写清谁来做、做什么、怎么做，避免空喊口号",
          "表达规范：采用“加强、完善、健全、推进、建立机制”等动词领起",
          "注意身份：按题目设定的身份和权限提出对策"
        ]
      },
      {
        "title": "五、综合分析题",
        "items": [
          "常见类型：解释型、评论型、启示型",
          "基本思路：是什么（解释/表态）—为什么（分析）—怎么办（对策/结论）",
          "解释型：先解释词句含义，再结合材料分析，最后总结",
          "评论型：亮明观点、分析利弊、提出对策，观点要符合材料倾向",
          "启示型：提炼共性做法，转换成具有普遍性的经验",
          "始终回扣材料，分析要有依据，不空谈"
        ]
      },
      {
        "title": "六、贯彻执行（应用文）",
        "items": [
          "重格式：倡议书、通知、讲话稿、调研报告、公开信等格式不同",
          "要素：标题、称谓、正文、落款、日期按文体要求写",
          "正文逻辑：背景目的—主体内容—结语，主体仍来自材料",
          "看身份和对象：语气、措辞符合发文单位和受众",
          "语言：应用文强调得体和可操作性，不必过度抒情"
        ]
      },
      {
        "title": "七、大作文",
        "items": [
          "立意是命门：从题干和材料确定总论点，立意偏了分数直接下一档",
          "结构清晰：常用总分总，开头点题、中间 2 到 3 个分论点、结尾升华",
          "分论点：围绕总论点展开，句式整齐、角度不重叠，来自材料",
          "论证：例证、理证结合，例子要服务观点，避免堆砌案例",
          "语言：规范、准确、有政策语感，不追求华丽辞藻",
          "卷面：字迹工整、少涂改，标题和开头结尾要稳"
        ]
      },
      {
        "title": "八、真题精练与素材积累",
        "items": [
          "真题为主：国考近 10 年、广东近 5 到 8 年申论真题反复练",
          "精练方法：先限时作答，再对照多家参考答案补要点，最后重写",
          "小题优先：小题占比大、提分快，先把概括对策练扎实",
          "作文必写：每周至少完整写 1 篇大作文并找人或对照范文批改",
          "时政素材：关注新华社、人民日报评论、政府工作报告和广东本地实践",
          "分类积累：按经济发展、基层治理、科技创新、网络安全、民生保障建素材本",
          "素材用法：记事实、记官方表述、记可迁移对策，不背万能模板"
        ]
      },
      {
        "title": "九、检查清单",
        "items": [
          "审题清楚：题型、范围、身份、字数、问数都确认",
          "要点来自材料且分条完整",
          "对策具体可行、问题对策对应",
          "应用文格式和称谓正确",
          "作文立意来自材料、结构完整",
          "字数、卷面、字迹达标",
          "每周有完整真题练习和作文",
          "时政素材本在持续更新"
        ]
      }
    ]
  },
  {
    "id": "2027-guokao-baoming-quanliucheng-guide",
    "title": "2027 国考报名全流程指南：时间、实名认证、选岗与避坑（10 月 14-24 日报名）",
    "date": "2026-10-17",
    "category": "考公",
    "readTime": "11 分钟",
    "excerpt": "2027 年度国考正在报名：10 月 14 日 8 点至 24 日 18 点，注册认证 10 月 23 日 18 点截止，11 月 29 日笔试，计划招录 3.57 万人，广东地区招录近 3000 人。今年新增实名实人认证，开考 15 分钟后禁止入场。这篇教程把报名全流程、选岗策略、新变化、常见退件原因和时间节点讲清楚，尤其适合第一次报考、正在准备国考的应届生和在职考生。时间紧，请务必在认证截止前完成注册。",
    "tags": [
      "2027国考",
      "报名流程",
      "实名实人认证",
      "选岗",
      "应届生",
      "广东职位"
    ],
    "featured": false,
    "intro": [
      "2027 年度中央机关及其直属机构考试录用公务员正在报名，全国计划招录 3.57 万人，其中广东地区招录近 3000 人，是招录规模最大的地区之一。报名窗口只有 10 天，今年还新增了实名实人认证环节，很多第一次报考的人容易在注册、认证、选岗上卡住。",
      "这篇教程按“确认时间 → 注册认证 → 选岗 → 填报 → 审核缴费 → 笔试准备”的顺序，把每一步要做什么、常见退件原因、以及今年的新变化讲清楚。内容以国家公务员局公告和新华社、人民网报道为准，报名系统入口和时间以官方专题网站为准。"
    ],
    "audience": [
      "第一次报考国考、不清楚完整流程的应届生",
      "想报考广东地区职位的考生",
      "需要在 10 月 24 日前完成报名、时间紧张的在职考生"
    ],
    "format": [
      "全文按“关键时间 → 新变化 → 报名步骤 → 选岗策略 → 常见问题 → 笔试与检查清单”组织",
      "所有时间、招录数据以国家公务员局公告为准，标注来源"
    ],
    "roadmap": [
      "记住关键时间：报名、认证、笔试、缴费",
      "完成注册与实名实人认证（电子社保卡）",
      "下载职位表，按条件筛选",
      "理性选岗，避开过热和条件不符",
      "填报信息并提交，等待资格审查",
      "查询审查结果、缴费确认",
      "打印准考证，准备 11 月 29 日笔试",
      "按检查清单逐项核对"
    ],
    "officialLinks": [
      {
        "label": "2027 年度考试录用公务员专题网站（报名入口）",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "唯一官方报名入口"
      },
      {
        "label": "新华社：2027 年度国考报名即将开始",
        "url": "http://www.xinhuanet.com/politics/20261013/0187230deca94baa8053060067412549/c.html",
        "note": "招录 3.57 万人、四大特点"
      },
      {
        "label": "人民网：2027 年度国考报名即将开始",
        "url": "http://politics.people.com.cn/n1/2026/1013/c461001-40813716.html",
        "note": "含注册认证截止时间"
      }
    ],
    "curatedLinks": [
      "报名 2026 年 10 月 14 日 8:00 至 10 月 24 日 18:00，注册认证截止 10 月 23 日 18:00",
      "公共科目笔试 2026 年 11 月 29 日，全国各直辖市、省会、自治区首府等同时举行",
      "计划招录 3.57 万人，2.69 万个计划补充到县区级及以下，2.46 万个计划招应届",
      "新增实名实人认证（通过电子社保卡等），开考 15 分钟后禁止入场",
      "行测继续单独设置政治理论部分，不指定辅导用书、不委托任何机构办班"
    ],
    "downloadIdeas": [
      "做一张“报名倒排时间表”：把认证、填报、缴费、打印准考证标到日历",
      "整理一份“职位筛选表”：专业、学历、政治面貌、基层经历、应届身份逐项对照"
    ],
    "extraSections": [
      {
        "title": "一、关键时间节点",
        "items": [
          "网上报名：10 月 14 日 8:00 至 10 月 24 日 18:00",
          "注册认证截止：10 月 23 日 18:00（注意比报名截止早一天，务必提前完成）",
          "资格审查：报名期间按规定进行，注意查看结果",
          "报名确认缴费：通过审查后按公告规定时间完成确认缴费，未缴费视为放弃",
          "打印准考证：按公告时间登录专题网站下载",
          "公共科目笔试：11 月 29 日，部分职位有专业科目和外语测试，具体看准考证"
        ]
      },
      {
        "title": "二、今年的两个新变化",
        "items": [
          "实名实人认证：注册后需通过电子社保卡等完成实名实人认证，才能报名和提交报考申请，建议尽早办，避免卡在认证",
          "入场时间收紧：考试开始 15 分钟后迟到考生禁止进入考场",
          "政治理论：行测科目继续单独设置政治理论部分，复习要单独安排",
          "反围岗：打击公考围岗舞弊，诚信报考，违规会被取消成绩甚至限制报考"
        ]
      },
      {
        "title": "三、报名步骤",
        "items": [
          "第一步：登录专题网站 bm.scs.gov.cn/kl2027 注册账号",
          "第二步：用电子社保卡等完成实名实人认证（10 月 23 日 18:00 前）",
          "第三步：下载并仔细阅读职位表、报考指南、专业参考目录",
          "第四步：用本人真实信息填报，逐项核对专业、学历、应届身份、政治面貌",
          "第五步：提交报考职位，等待资格审查",
          "第六步：审查通过后按时报名确认并缴费，逾期视为放弃",
          "第七步：按时间打印准考证，提前查好考点和交通"
        ]
      },
      {
        "title": "四、选岗策略",
        "items": [
          "先卡硬条件：专业、学历、学位、政治面貌、基层工作经历、应届身份、资格证书，有一项不符就不要报",
          "应届身份很关键：今年 2.46 万个计划主要招应届高校毕业生，符合条件的优先用应届身份",
          "广东岗位多：广东地区招录近 3000 人，注意区分中央驻粤单位和地方岗位（国考是中央机关及直属系统）",
          "理性看竞争：报名前三天热门岗竞争已超 1400 比 1，过热门岗要评估实力，别只盯部委核心岗",
          "关注基层与定向：2.69 万计划在县区级及以下，服务基层项目人员、退役士兵有 3000 余定向计划",
          "别卡点提交：最后一天系统拥堵、退件后没时间改，建议留出至少两天缓冲"
        ]
      },
      {
        "title": "五、常见退件原因",
        "items": [
          "专业名称与专业目录不符：按毕业证书专业名称和专业参考目录严格对照",
          "应届身份认定错误：择业期、社保记录等影响认定，以报考指南为准",
          "照片不符合要求：按规定的尺寸、底色、格式上传",
          "基层经历或政治面貌填写错误：如实填写并准备好佐证材料",
          "认证未完成：未做实名实人认证无法提交，这是今年新坑",
          "信息前后不一致：身份证、学历、联系方式等务必准确"
        ]
      },
      {
        "title": "六、报名后到笔试",
        "items": [
          "行测：常识（含政治理论）、言语、数量、判断、资料分析，重点是速度和取舍",
          "申论：归纳概括、提出对策、综合分析、贯彻执行、大作文，靠真题和精练",
          "专业科目：金融监管、证监、公安等职位加试，以准考证和公告为准",
          "用真题：近 5 到 10 年国考真题是核心材料，官方不指定用书，别迷信押题",
          "时间分配：距笔试约一个半月，先摸底、再分模块、最后整套限时模考"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "10 月 23 日 18:00 前完成注册和实名实人认证",
          "职位硬条件逐项核对，无一项不符",
          "个人信息、照片、专业名称准确",
          "10 月 24 日 18:00 前提交报考申请",
          "审查通过后按时确认缴费",
          "记下 11 月 29 日笔试和提前 15 分钟入场要求",
          "准考证打印时间已设提醒",
          "所有信息以专题网站和公告为准"
        ]
      }
    ]
  },
  {
    "id": "2027-guangdong-shengkao-nianmo-moshi-guide",
    "title": "2027 广东省考报考指南：年末省考新模式、时间线与备考安排",
    "date": "2026-10-17",
    "category": "考公",
    "readTime": "10 分钟",
    "excerpt": "广东省考已从上半年联考改为年末省考：2026 年度公告在 2025 年 10 月 19 日发布、12 月 7 日笔试，2027 年度公告已于 2026 年 10 月 30 日发布、12 月 6 日笔试，计划招录 10293 名。这篇教程讲清广东年末省考的新节奏、和国考的区别、官方信息渠道、报名系统、考试科目和备考时间安排，帮助广东考生在国考之后无缝衔接省考。文内时间线为发布时的参照口径，最新节点见《2027 广东省考公告解读与缴费确认指南》。",
    "tags": [
      "2027广东省考",
      "年末省考",
      "广东公务员",
      "报名",
      "行测申论",
      "时间安排"
    ],
    "featured": false,
    "intro": [
      "更新（2026-11-08）：2027 年度广东省考公告已于 2026 年 10 月 30 日由省委组织部、省人力资源社会保障厅联合发布，计划招录 10293 名，报名 11 月 2 日至 6 日已截止，缴费确认 11 月 14 日至 16 日，笔试 12 月 6 日。本文保留发布时的参照口径，最新节点请看《2027 广东省考公告解读与缴费确认指南》。",
      "广东省考从 2026 年度起大幅提前到前一年年底笔试，退出了传统的上半年多省联考，形成“年末省考”的新节奏。这意味着 2027 年度广东省考很可能在 2026 年 10 月发公告、12 月上旬笔试，和国考（11 月 29 日）几乎连成一片。",
      "这篇教程梳理广东年末省考的模式、和国考的异同、官方信息渠道、报名系统和考试科目，并给出“国考 + 省考”的连贯备考安排。由于 2027 年度公告截至本文发布时还未正式公布，文中具体日期参照 2026 年度安排并明确标注，最终请以广东组织工作网、省人事考试局和报名系统为准。"
    ],
    "audience": [
      "报考广东公务员、想了解年末省考新节奏的考生",
      "国考之后想无缝衔接广东省考的考生",
      "第一次参加广东省考、不清楚报名系统和科目的人"
    ],
    "format": [
      "全文按“新模式 → 时间线 → 与国考区别 → 官方渠道 → 科目 → 备考安排 → 检查清单”组织",
      "已确认与预计信息分开标注，不把推测当官方"
    ],
    "roadmap": [
      "理解广东年末省考模式的变化",
      "掌握 2027 年度预计时间线",
      "收藏三个官方信息渠道",
      "熟悉广东省考报名系统",
      "了解考试科目和成绩计算",
      "安排国考与省考的连贯备考",
      "等待并核实正式公告",
      "按检查清单行动"
    ],
    "officialLinks": [
      {
        "label": "广东省公务员考试录用管理系统（报名）",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "官方报名入口"
      },
      {
        "label": "广东省人事考试局",
        "url": "https://rsks.gd.gov.cn/",
        "note": "公告与考试信息"
      },
      {
        "label": "广东组织工作网（省委组织部）",
        "url": "https://www.gdzz.gov.cn/",
        "note": "公告首发渠道之一"
      }
    ],
    "curatedLinks": [
      "2026 年度广东省考公告 2025 年 10 月 19 日发布，报名 10 月 20 日 9:00 至 24 日 16:00",
      "2026 年度笔试 2025 年 12 月 7 日，14:00-15:30 行测，16:15-18:45 申论",
      "2027 年度公告 2026 年 10 月 30 日发布，计划招录 10293 名，报名 11 月 2 日至 6 日，缴费确认 11 月 14 日至 16 日，笔试 12 月 6 日",
      "一般职位考行测、申论；行政执法类、公安类含专业和申论科目",
      "每人只可报考一个职位，系统实时初审，通过并确认后不得改报"
    ],
    "downloadIdeas": [
      "做一张“国考 + 省考”双线时间表，标注两场考试的报名、笔试节点",
      "收藏广东三个官方渠道，设置公告发布提醒"
    ],
    "extraSections": [
      {
        "title": "一、年末省考新模式",
        "items": [
          "时间提前：广东已从上半年联考改为前一年年底笔试，2026 年度在 2025 年 12 月 7 日笔试",
          "退出联考：广东独立命题、独立组织，备考要按广东的题型和特点",
          "和国考接近：11 月底国考、12 月初省考，两场考试相隔约一到两周",
          "机会更早：考生可以先冲国考、再考省考，年底前完成两次上岸机会"
        ]
      },
      {
        "title": "二、2027 年度官方时间线",
        "items": [
          "公告发布：2026 年 10 月 30 日 16:50，省委组织部、省人力资源社会保障厅联合发布",
          "网上报名：2026 年 11 月 2 日 9:00 至 6 日 16:00，已截止",
          "缴费确认：2026 年 11 月 14 日 9:00 至 16 日 16:00，成功缴费视为确认参加考试",
          "准考证：2026 年 12 月 2 日 9:00 后在报名系统自行下载打印",
          "笔试：2026 年 12 月 6 日，行测 14:00-15:30、申论 16:15-18:45",
          "重要提醒：以上均取自官方公告，后续安排以广东组织工作网与人事考试局通知为准"
        ]
      },
      {
        "title": "三、与国考的区别",
        "items": [
          "组织主体：国考是中央机关及直属机构，广东省考是省、市、县、乡各级机关",
          "岗位范围：国考多为中央驻粤单位、海关、税务、金融监管等；省考覆盖广东本地各级机关",
          "命题：广东省考独立命题，行测和申论有地方特点，要专门练广东真题",
          "报名系统：国考用 bm.scs.gov.cn，广东省考用 ggfw.hrss.gd.gov.cn",
          "笔试时段：广东省考行测、申论在同一天下午连续进行（参照 2026 年度安排）"
        ]
      },
      {
        "title": "四、官方信息渠道",
        "items": [
          "广东组织工作网：中共广东省委组织部发布，公告权威来源",
          "广东省人事考试局：rsks.gd.gov.cn，考试公告和安排",
          "广东省公务员考试录用管理系统：ggfw.hrss.gd.gov.cn，注册、报名、查询都在这里",
          "警惕山寨：认准这三个官方域名，不要在不明链接填写身份证等信息",
          "以公告为准：培训机构预测只能参考，职位表、报考指南、专业目录看官方附件"
        ]
      },
      {
        "title": "五、考试科目",
        "items": [
          "一般职位：行政职业能力测验、申论",
          "行政执法类：行测、行政执法专业和申论",
          "公安类：行测、公安专业和申论",
          "成绩计算：一般职位笔试成绩按行测、申论各约 50% 计算（具体公式以公告为准）",
          "面试：一般为结构化或无领导小组等方式，按招录机关安排"
        ]
      },
      {
        "title": "六、双线备考安排",
        "items": [
          "10 月：先全力完成国考报名，同时关注广东公告，两份职位表都筛",
          "11 月：以国考笔试（11 月 29 日）为主，行测申论基础能力对省考同样适用",
          "12 月：国考结束后立刻切换到广东真题，重点适应广东独立命题特点",
          "申论本地化：广东申论常结合本地治理主题，平时多关注广东政务热点",
          "报名别错过：省考报名窗口短，公告一出按硬条件快速选岗、尽早提交"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "已收藏广东三个官方渠道并能识别",
          "报名系统账号可正常注册登录",
          "专业、学历、应届身份等硬条件已梳理",
          "明确了国考与省考的时间关系",
          "广东真题和科目特点已纳入计划",
          "公告发布后以官方日期为准更新计划",
          "不点击非官方报名链接",
          "报名窗口短，留出缓冲尽早提交"
        ]
      }
    ]
  },
  {
    "id": "cyberspace-security-major-kaogong-gangwei-jiance-guide",
    "title": "网络空间安全专业考公指南：岗位方向、报考条件与备考规划",
    "date": "2026-10-17",
    "category": "考公",
    "readTime": "11 分钟",
    "excerpt": "网络空间安全、计算机相关专业在公务员考试中属于需求量较大的工科门类，对口岗位分布在公安、网安、网信、海关、税务信息化、金融监管、保密及各级政务数据部门。这篇教程结合国考和广东省考，梳理该专业能报哪些岗位、政治面貌和应届身份等硬条件、如何用职位表精准筛选、以及从行测申论到专业能力的备考规划。适合计算机、网络空间安全、信息安全专业想考公的学生。",
    "tags": [
      "网络空间安全",
      "计算机专业",
      "岗位方向",
      "公安网安",
      "职位筛选",
      "备考规划"
    ],
    "featured": false,
    "intro": [
      "很多网络空间安全、计算机专业的同学以为技术专业只能去企业，其实各级党政机关对网安和信息化人才的需求一直稳定：公安网安、网信办、海关、税务、金融监管、政务数据部门每年都有对口岗位。关键是要知道岗位藏在哪些系统、用什么关键词去职位表里找。",
      "这篇教程结合 2027 国考和广东省考，讲清楚该专业的岗位方向、报考硬条件、职位表筛选方法，以及如何兼顾行测申论和专业能力。具体岗位、专业代码和条件以当年职位表和专业参考目录为准，本文帮助你建立找岗和备考的框架。"
    ],
    "audience": [
      "网络空间安全、信息安全、计算机类专业想考公的本科生",
      "想报考公安网安、网信、信息化岗位但不确定条件的考生",
      "需要系统规划从选岗到备考全过程的应届生"
    ],
    "format": [
      "全文按“岗位方向 → 硬条件 → 职位筛选 → 能力要求 → 备考规划 → 时间安排 → 检查清单”组织",
      "岗位方向按系统梳理，具体职位以当年职位表为准"
    ],
    "roadmap": [
      "了解网安专业的主要对口系统",
      "区分国考和省考中的岗位分布",
      "梳理政治面貌、应届、证书等硬条件",
      "学会用关键词在职位表精准筛选",
      "理解岗位的专业能力要求",
      "制定行测申论备考计划",
      "兼顾专业测试、体测和面试",
      "按检查清单落地"
    ],
    "officialLinks": [
      {
        "label": "2027 年度国考专题网站",
        "url": "http://bm.scs.gov.cn/kl2027",
        "note": "国考职位表与报名"
      },
      {
        "label": "广东省公务员考试录用管理系统",
        "url": "https://ggfw.hrss.gd.gov.cn/gwyks/index.do",
        "note": "广东省考职位表与报名"
      },
      {
        "label": "广东省人事考试局",
        "url": "https://rsks.gd.gov.cn/",
        "note": "考试信息与公告"
      }
    ],
    "curatedLinks": [
      "对口系统主要包括公安网安、网信、海关、税务、金融监管、政务数据和保密部门",
      "国考中中央驻粤单位、税务、海关、金融监管等系统信息化岗位较多",
      "广东省考覆盖省市县乡各级机关的网安、数据、信息中心岗位",
      "公安类岗位除笔试外还有公安专业科目、体能测评和更严格的体检政审",
      "专业名称和代码必须与职位表、专业参考目录一致，这是最常见退件原因"
    ],
    "downloadIdeas": [
      "做一张“对口岗位追踪表”：系统、单位、专业、学历、政治面貌、应届要求、备注",
      "整理本人“报考条件清单”：专业全称、学历学位、政治面貌、证书、应届身份"
    ],
    "extraSections": [
      {
        "title": "一、主要对口岗位方向",
        "items": [
          "公安系统：网安、网警、技侦、刑事技术等，专业对口度高，但有体测体检和公安专业科目",
          "网信系统：各级网信办的网络安全、信息化管理岗位，与专业高度契合",
          "海关：技术、风险管理、信息化岗位，国考招录规模较大",
          "税务系统：各地税务局的信息技术、征管科技岗位，是国考招录大户",
          "金融监管：金融监管总局、证监系统的信息科技、网络安全岗位",
          "政务数据与信息中心：各级政府数据局、政务服务和数据管理部门、机关信息中心",
          "保密、机要及其他：保密技术、机要通信、军队文职等也常招计算机网安类"
        ]
      },
      {
        "title": "二、国考与省考的分布",
        "items": [
          "国考：税务、海关、金融监管、出入境边检、铁路公安等中央直属系统在广东岗位多",
          "省考：广东本地各级机关、公安、网信、政务数据部门岗位更多元",
          "事业单位与选调：除公务员外，还可关注选调生、事业单位信息中心招聘（不同体系）",
          "策略：国考省考都报，用专业优势筛选竞争相对理性的对口岗，而非三不限热门岗"
        ]
      },
      {
        "title": "三、报考硬条件",
        "items": [
          "专业名称：以毕业证专业名称和官方专业参考目录为准，网络空间安全、信息安全、计算机类要分清",
          "学历学位：本科及以上居多，部分岗位要求学位、应届或研究生",
          "政治面貌：部分机要、公安、涉密岗位要求中共党员或共青团员",
          "应届身份：国考大量岗位面向应届，择业期政策以当年报考指南为准",
          "证书与体测：部分岗位看计算机、英语等证书；公安岗位有体测、视力和体检标准",
          "政审：公安、涉密岗位政审更严，提前了解直系亲属等相关要求"
        ]
      },
      {
        "title": "四、职位表筛选方法",
        "items": [
          "用关键词搜：网络安全、信息安全、计算机、信息技术、网络技术、数据、公安技术、机要等",
          "按专业大类：先看专业要求是否包含你的专业名称或所属大类",
          "叠加硬条件：学历、学位、政治面貌、应届、基层经历逐层过滤",
          "看备注栏：证书、性别、夜班、出差、最低服务年限等常写在备注",
          "对比竞争：收藏多个符合岗位，报名中期结合过审人数和竞争比做决定",
          "宁缺毋滥：条件不符的不报，避免资格审查或政审环节被刷"
        ]
      },
      {
        "title": "五、专业能力要求",
        "items": [
          "多数综合岗：笔试只考行测、申论，专业背景用于报考资格和面试",
          "公安类：加试公安专业科目，考法律基础、公安业务、职业素养",
          "技术岗面试：可能涉及网络安全、信息化相关情景题，平时积累专业表达",
          "发挥优势：数量关系、判断推理、资料分析对理工科通常是强项，要稳住并提速",
          "补齐短板：言语、申论、政治理论是技术专业常见短板，需要重点投入"
        ]
      },
      {
        "title": "六、行测申论备考",
        "items": [
          "行测：先用一套真题摸底，再按常识（含政治理论）、言语、数量、判断、资料分模块突破",
          "资料分析和判断推理：性价比最高，优先保证正确率和速度",
          "数量关系：理工科有优势，但考场上学会取舍，不死磕难题",
          "申论：从归纳概括、提出对策练起，精练真题、对照参考答案改",
          "政治理论：国考行测单列部分，结合时政和官方表述系统复习",
          "时政积累：申论面试都用得上，关注人民日报、新华社和广东本地政务热点"
        ]
      },
      {
        "title": "七、时间安排与检查清单",
        "items": [
          "10 月：完成国考报名，同时筛广东省考职位表",
          "11 月：主攻国考，11 月 29 日笔试；关注广东省考公告",
          "12 月：国考后切换广东真题，准备 12 月上旬省考笔试",
          "专业名称与职位表逐项核对",
          "公安类已确认体测、体检、公安专业科目要求",
          "政治面貌、应届身份、证书等条件有佐证",
          "行测申论有真题模考和错题复盘",
          "具体岗位、条件、时间以官方公告和职位表为准"
        ]
      }
    ]
  },
  {
    "id": "gemini-4-argon-deep-reasoning-guide",
    "title": "Gemini 4 Argon 使用指南：深度多步推理与思考级别配置",
    "date": "2026-10-13",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "10 月 13 日 Google 新旗舰模型 Gemini 4 Argon 全球可用并上线 GitHub Copilot，定位复杂真实任务的深度工作：编码、金融、法律、网安、科学，支持可配置思考级别，长输出最高约 100 万 token。这篇教程讲清楚 Argon 适合什么任务、与其他旗舰模型怎么选、思考级别怎么配、长输出怎么用、在 Copilot/API 中如何调用，以及成本和延迟上的权衡。适合想用新旗舰模型处理复杂长程任务的开发者。",
    "tags": [
      "Gemini 4 Argon",
      "Google",
      "深度推理",
      "思考级别",
      "长上下文",
      "GitHub Copilot"
    ],
    "featured": false,
    "intro": [
      "Gemini 4 Argon 是 Google 最新的旗舰模型，训练目标是“深度和精度”——在长程多步任务中保持上下文，同时具备很强的领域专长。10 月 13 日它全球可用并上线 Copilot，意味着你可以在熟悉的开发工具里直接调用它。",
      "旗舰模型不等于“什么都用它”。这篇教程帮你判断：哪些任务该交给 Argon、思考级别怎么配、100 万 token 长输出什么时候真正有用、和 Claude Opus 5.5、GPT-6 Astra 怎么取舍，以及如何控制成本。读完你能把 Argon 用在真正需要它的地方。"
    ],
    "audience": [
      "想用 Gemini 4 Argon 处理复杂编码或多步推理任务的开发者",
      "在多个旗舰模型间做选型的技术决策者",
      "通过 API 或 Copilot 接入新模型、需要了解思考级别配置的用户"
    ],
    "format": [
      "全文按“模型定位 → 适用任务 → 思考级别 → 长输出 → 调用方式 → 成本权衡 → 检查清单”组织",
      "给出选型判断和配置方法，不只是宣传参数"
    ],
    "roadmap": [
      "理解 Argon 定位：深度、长程、多步的旗舰模型",
      "识别适用任务：复杂编码、跨文件重构、领域分析",
      "配置思考级别：按任务难度选低/中/高",
      "用好长输出：100 万 token 适用场景",
      "在 Copilot 中调用：模型选择与套餐",
      "在 API 中调用：模型 ID、参数与文本/图像输入",
      "横向选型：与 Opus 5.5、GPT-6 Astra 对比",
      "控制成本与延迟：什么任务不该用旗舰"
    ],
    "officialLinks": [
      {
        "label": "Gemini 4 Argon is now available for everyone",
        "url": "https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-argon/",
        "note": "Google 官方发布"
      },
      {
        "label": "Gemini 4 Argon on Google Cloud",
        "url": "https://cloud.google.com/blog/products/ai-machine-learning/gemini-4-argon-available-on-google-cloud",
        "note": "云平台可用性"
      }
    ],
    "curatedLinks": [
      "Argon 擅长编码、金融、法律、网络安全、科学等复杂真实任务",
      "支持可配置思考级别，长输出最高约 100 万 token",
      "10 月 13 日全球可用，通过 API、AI Studio、Gemini 平台、Copilot 等提供",
      "强调长程多步任务中保持上下文与领域专长"
    ],
    "downloadIdeas": [
      "做一张“旗舰模型选型表”：Argon / Opus 5.5 / GPT-6 Astra 按任务分类",
      "整理一份 Argon 思考级别配置与成本记录模板"
    ],
    "extraSections": [
      {
        "title": "一、Argon 定位",
        "items": [
          "旗舰档：Gemini 4 系列的旗舰，主打深度而非速度",
          "长程多步：在多步骤、跨文件、长周期任务中保持上下文",
          "领域专长：编码、金融、法律、网络安全、科学",
          "长输出：最高约 100 万 token，适合生成大型文档或代码",
          "文本加图像：支持多模态输入，可结合截图分析"
        ]
      },
      {
        "title": "二、适用任务",
        "items": [
          "复杂编码：跨多文件重构、大型代码库理解、疑难调试",
          "深度分析：安全审计、法律或金融文档的多步推理",
          "长程规划：需要前后步骤一致的大型方案设计",
          "大规模生成：一次性生成长文档、完整模块代码",
          "不适合：简单补全、单文件小改动、高频问答——用更小更快的模型"
        ]
      },
      {
        "title": "三、思考级别配置",
        "items": [
          "可配置：Argon 支持设置思考级别，不是固定深度",
          "低：简单任务、成本敏感、追求速度",
          "中：大多数常规复杂任务的平衡选择",
          "高：最难的多步推理、需要彻底验证的场景",
          "原则：从默认或中级开始，观察结果质量，只有真正需要再调高；高级别延迟和成本更高"
        ]
      },
      {
        "title": "四、长输出的正确用法",
        "items": [
          "适合：大型文档、完整模块、端到端方案等需要一次性输出的场景",
          "配合长上下文：输入大量代码和文档，输出完整结果",
          "风险：输出越长，出错的绝对点越多，仍需分段验证",
          "成本：长输出意味着大量 output token，费用显著",
          "建议：关键长输出按模块拆分验证，不要一次性盲信"
        ]
      },
      {
        "title": "五、调用方式",
        "items": [
          "Copilot：在模型选择中选 Gemini 4 Argon，需对应套餐可用",
          "API：通过 AI Studio、Gemini 平台、Google Cloud 调用，使用官方模型 ID",
          "Antigravity：Google AI Ultra 订阅者可在 Antigravity 中使用",
          "企业：通过 Google Cloud 为团队开通，注意数据与合规设置",
          "参数：思考级别、最大输出 token、温度等按任务调整"
        ]
      },
      {
        "title": "六、横向选型",
        "items": [
          "vs Claude Opus 5.5：都是强推理旗舰，建议在自己的典型任务上对比",
          "vs GPT-6 Astra：Astra 强调 agentic 和 computer use，Argon 强调深度和长输出",
          "vs Gemini 小档：日常任务用更便宜的 Gemini 型号，Argon 留给攻坚",
          "用结果选型：同一任务分别跑，看正确性、返工率、成本，而不是只看榜单",
          "不要锁死：保持多模型可用，不同任务用不同模型"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "任务匹配：复杂长程任务才用 Argon",
          "思考级别合理：按难度选，不盲目最高",
          "长输出有必要：确需 100 万 token 才用",
          "调用通道确认：Copilot 套餐或 API 可用",
          "成本可接受：预估 input/output token",
          "多模型对比：至少在典型任务上跑过对照",
          "结果已验证：测试/构建通过，长输出分段核查",
          "小任务降级：简单任务用更快模型"
        ]
      }
    ]
  },
  {
    "id": "copilot-agentic-autofix-code-scanning-guide",
    "title": "Agentic autofix GA 使用指南：让 Copilot 自动修复代码扫描告警",
    "date": "2026-10-15",
    "category": "代码质量",
    "readTime": "10 分钟",
    "excerpt": "10 月 15 日 GitHub 宣布 agentic autofix for code scanning alerts 正式可用：Copilot 会跨代码库探索相关文件、提出修复、重跑 CodeQL 验证、再开 draft PR，还能一次批量处理最多 25 个告警。这篇教程讲清楚它的工作原理、启用前置条件、怎样单条和批量修复、REST API 怎么调用、AI Credits 和 Actions 分钟如何计费，以及人工审查要点。适合 Code Security / Advanced Security 客户想把漏洞修复自动化的团队。",
    "tags": [
      "agentic autofix",
      "code scanning",
      "CodeQL",
      "GitHub Advanced Security",
      "安全自动化",
      "Copilot"
    ],
    "featured": false,
    "intro": [
      "代码扫描发现告警只是第一步，真正耗时的是逐条修复。agentic autofix 把这个过程自动化：它不是简单给一段补丁，而是像开发者一样跨文件定位、改代码、重跑 CodeQL 确认告警真的关闭，然后开一个带修复说明和验证步骤的 draft PR。",
      "这篇教程带你从启用上手：先理清它解决什么、需要什么权限和计费，再走单条修复、批量修复、API 调用三条路径，最后讲清楚人工审查和成本控制。读完你能安全地把一部分告警修复工作交给 Copilot。"
    ],
    "audience": [
      "使用 GitHub Code Security / Advanced Security 的企业团队",
      "想把代码扫描告警修复自动化的安全和 DevOps 工程师",
      "需要配置安全策略和 Copilot 计费的企业管理员"
    ],
    "format": [
      "全文按“工作原理 → 前置条件 → 启用步骤 → 单条/批量修复 → API → 计费 → 审查清单”组织",
      "强调验证和人工审查，不鼓励盲目自动合并"
    ],
    "roadmap": [
      "理解工作原理：探索、修复、重跑 CodeQL、开 draft PR",
      "确认可用性：Enterprise Cloud、Code Security/Advanced Security",
      "企业管理员开启 Agentic autofix 策略",
      "组织或仓库管理员在 Code Security 设置中启用",
      "配置 Copilot 计费方式",
      "单条修复：把默认分支告警分配给 Copilot",
      "批量修复：一次最多 25 个告警",
      "API 调用：Update a Code Scanning Alert REST API",
      "审查 PR 与控制成本"
    ],
    "officialLinks": [
      {
        "label": "Agentic autofix for code scanning alerts GA",
        "url": "https://github.blog/changelog/2026-10-15-agentic-autofix-for-code-scanning-alerts-general-availability/",
        "note": "官方公告"
      },
      {
        "label": "Agentic autofix documentation",
        "url": "https://docs.github.com/",
        "note": "官方文档，以最新为准"
      }
    ],
    "curatedLinks": [
      "Copilot 跨代码库探索、生成修复、重跑 CodeQL 验证、开 draft PR",
      "仅支持默认分支告警；可一次最多批量处理 25 个",
      "需企业管理员在 Advanced Security 策略开启，并配置 Copilot 计费",
      "消耗 Code Security 预算的 AI Credits 和 GitHub Actions 分钟数"
    ],
    "downloadIdeas": [
      "做一张“agentic autofix 启用与权限核对清单”",
      "整理一份 AI Credits 修复成本记录模板（按告警类型）"
    ],
    "extraSections": [
      {
        "title": "一、工作原理",
        "items": [
          "探索：Copilot 在代码库中查找与告警相关的文件",
          "修复：生成提议的代码修改",
          "验证：重跑 CodeQL 确认修复确实关闭告警",
          "迭代：未通过则继续调整，通过后开 draft PR",
          "PR 内容：修复摘要、为什么关闭告警、验证步骤",
          "后续：可在 PR 评论或仓库 Agents 标签让 Copilot 继续修改"
        ]
      },
      {
        "title": "二、前置条件",
        "items": [
          "计划：GitHub Enterprise Cloud（含数据驻留）",
          "产品：GitHub Code Security 或 Advanced Security",
          "策略：企业管理员开启 Agentic autofix 策略",
          "开关：组织或仓库管理员在 Code Security 设置启用",
          "计费：必须定义 Copilot 计费方式",
          "扫描：代码扫描已启用且有告警"
        ]
      },
      {
        "title": "三、启用步骤",
        "items": [
          "企业管理员：在 Advanced Security 策略中开启 Agentic autofix",
          "组织/仓库管理员：在 Code Security 设置中启用",
          "确认计费：设置 Copilot 计费方式和预算",
          "界面变化：启用后单个告警的免费 Generate Fix 变为 Assign to Copilot",
          "先小范围验证：在一个非关键仓库试跑，确认修复质量"
        ]
      },
      {
        "title": "四、单条与批量修复",
        "items": [
          "单条：默认分支任意代码扫描告警，点 Assign to Copilot",
          "批量：安全告警列表或 security campaign 中选最多 25 个，一次修复进同一个 PR",
          "分支限制：仅默认分支告警可分配，PR 或其他分支独有告警不行",
          "draft PR：先开 draft，审查后再标记 ready 并合并",
          "迭代：在 PR 评论让 Copilot 修改，或在 Agents 标签操作"
        ]
      },
      {
        "title": "五、REST API 调用",
        "items": [
          "接口：Update a Code Scanning Alert REST API",
          "关键参数：assignees 设为 [\"copilot-swe-agent[bot]\"]",
          "自动化：可写脚本批量把告警分配给 Copilot",
          "适合：与现有安全工单、security campaign 流程集成",
          "注意：API 调用同样受权限、计费和分支限制约束"
        ]
      },
      {
        "title": "六、计费与成本控制",
        "items": [
          "AI Credits：从 Code Security 预算消耗，计费显示为 Advanced Security 产品",
          "Actions 分钟：重跑 CodeQL 消耗 GitHub Actions 分钟",
          "预算：可设置 Code Security AI credits 的 SKU 级预算",
          "监控：在企业 billing and licensing 的 AI usage 查看",
          "成本优化：先用批量修复处理高确定性、低风险的告警，复杂的人工处理"
        ]
      },
      {
        "title": "七、人工审查要点",
        "items": [
          "不盲合：自动修复可能引入新问题或改变行为",
          "看验证：确认 CodeQL 确实通过，且测试没有被绕过",
          "看范围：修改是否只涉及必要文件，有无夹带",
          "看语义：安全修复是否真正堵住根因，而非只让扫描器静默",
          "回归：合并后关注是否产生新告警或功能回归"
        ]
      },
      {
        "title": "八、检查清单",
        "items": [
          "计划与产品：Enterprise Cloud + Code Security/Advanced Security",
          "策略已开启：企业管理员启用 Agentic autofix",
          "计费已配置：Copilot 计费方式和预算就绪",
          "小范围验证：先在测试仓库试跑",
          "告警在默认分支：非默认分支无法分配",
          "批量不超 25：单次最多 25 个",
          "PR 已审查：验证、范围、根因都核查",
          "成本可监控：AI Credits 和 Actions 用量可追踪"
        ]
      }
    ]
  },
  {
    "id": "github-actions-workflow-lockfiles-guide",
    "title": "Actions workflow lockfiles 供应链安全：锁定 CI 依赖到已审查 commit",
    "date": "2026-10-14",
    "category": "云端部署",
    "readTime": "9 分钟",
    "excerpt": "10 月 14 日 GitHub Actions workflow lockfiles 进入公开预览：在 workflow YAML 中通过 dependencies 段把所有直接和传递依赖锁定到 commit SHA，类似 go.mod + go.sum，让 CI 运行可复现、依赖可审查；管理员可强制要求 lockfile，Dependabot 同步更新。这篇教程讲清楚为什么标签引用有供应链风险、lockfile 怎么工作、如何启用和生成、如何配合 Dependabot 更新、组织级强制策略，以及 preview 期的注意事项。适合关注 CI/CD 供应链安全的团队。",
    "tags": [
      "GitHub Actions",
      "workflow lockfiles",
      "供应链安全",
      "Dependabot",
      "CI/CD",
      "SHA 锁定"
    ],
    "featured": false,
    "intro": [
      "用 actions/checkout@v4 这样的标签引用 action 很方便，但标签可以被移动——如果 action 仓库被攻破，v4 可能一夜之间指向恶意代码，你的 CI 就会执行它。近年来的供应链攻击反复证明了这一点。workflow lockfiles 就是为了解决这个问题。",
      "这篇教程讲清楚 lockfile 如何把 action 和可复用 workflow 锁定到你审查过的具体 commit，怎样生成、怎样用 Dependabot 保持更新、组织怎样强制要求，以及在 public preview 阶段要注意什么。读完你能给 CI 依赖加一把“可复现”的锁。"
    ],
    "audience": [
      "关注 GitHub Actions 供应链安全的 DevOps 和安全工程师",
      "维护大量 workflow、想统一锁定 action 版本的团队",
      "需要在组织级强制 CI 安全策略的管理员"
    ],
    "format": [
      "全文按“为什么需要 → 工作原理 → 启用生成 → Dependabot 更新 → 组织强制 → 检查清单”组织",
      "从供应链风险讲起，再落到具体配置"
    ],
    "roadmap": [
      "理解标签引用风险：标签可移动、供应链攻击",
      "理解 lockfile 机制：dependencies 段锁定 SHA",
      "确认可用性：Enterprise Cloud/Team/Free，public preview",
      "为 workflow 生成 lockfile",
      "验证运行：锁定后 CI 使用固定 commit",
      "配置 Dependabot：同步更新 lockfile 条目",
      "组织级强制：管理员要求 lockfile",
      "preview 期注意事项与排查"
    ],
    "officialLinks": [
      {
        "label": "GitHub Actions workflow lockfiles in public preview",
        "url": "https://github.blog/changelog/2026-10-14-github-actions-workflow-lockfiles-in-public-preview/",
        "note": "官方公告"
      },
      {
        "label": "GitHub Actions 2026 security roadmap",
        "url": "https://github.blog/news-insights/product-news/whats-coming-to-our-github-actions-2026-security-roadmap/",
        "note": "安全路线图背景"
      }
    ],
    "curatedLinks": [
      "workflow YAML 中新增 dependencies 段，锁定直接和传递依赖到 commit SHA",
      "类似 go.mod + go.sum 的机制，让运行可复现、依赖可审查",
      "管理员可强制要求 lockfile，Dependabot 随 action 版本更新 lockfile",
      "public preview 面向 Enterprise Cloud、Team、Free 计划"
    ],
    "downloadIdeas": [
      "做一张“CI 供应链安全配置清单”：SHA 锁定、lockfile、Dependabot",
      "整理一份 workflow 依赖审计表（action、版本、是否锁定）"
    ],
    "extraSections": [
      {
        "title": "一、为什么标签引用有风险",
        "items": [
          "标签可移动：@v4 是可变指针，仓库维护者或攻击者可改指向",
          "供应链攻击：action 仓库被攻破后，恶意代码经 CI 执行",
          "CI 权限大：workflow 常持有 token、secrets 和部署权限",
          "传递依赖：action 还会调用其他 action，风险不止第一层",
          "不可复现：同一个 workflow 在不同时间可能跑不同代码"
        ]
      },
      {
        "title": "二、lockfile 工作原理",
        "items": [
          "dependencies 段：在 workflow YAML 中声明锁定的依赖",
          "SHA 锁定：直接和传递依赖都固定到具体 commit SHA",
          "类比：类似 go.mod + go.sum，既有声明也有校验",
          "可复现：每次运行用相同的 commit，结果一致",
          "可审查：依赖变更以 SHA 变更形式呈现，便于 code review"
        ]
      },
      {
        "title": "三、启用与生成",
        "items": [
          "确认计划：Enterprise Cloud（含数据驻留）、Team、Free 均可在 preview 试用",
          "按官方文档在 workflow 中添加 dependencies 段",
          "为现有 workflow 生成 lockfile，锁定当前使用的 action",
          "提交 lockfile 并走 code review，确认每个 SHA 对应预期版本",
          "观察 CI：确认运行时使用的是锁定的 commit"
        ]
      },
      {
        "title": "四、配合 Dependabot 更新",
        "items": [
          "自动更新：Dependabot 更新 action 版本时同步更新 lockfile 条目",
          "审查变更：每次更新产生 PR，审查新的 SHA 和 release notes",
          "CI 验证：让 PR 上的测试验证更新后的 action 不破坏流程",
          "不要手改 SHA：避免绕过审查，统一走 Dependabot",
          "频率：按安全策略设置 Dependabot 更新频率，安全更新可更及时"
        ]
      },
      {
        "title": "五、组织级强制",
        "items": [
          "管理员可要求仓库使用 lockfile",
          "统一基线：把 lockfile 纳入组织安全策略，新仓库默认启用",
          "结合其他措施：最小权限 GITHUB_TOKEN、secrets 管理、可疑 workflow 审批",
          "豁免处理：明确哪些特殊 workflow 可豁免，避免策略形同虚设",
          "审计：定期检查未锁定的 workflow"
        ]
      },
      {
        "title": "六、preview 注意事项",
        "items": [
          "public preview：功能、语法和行为可能调整，关注 changelog",
          "不保证 SLA：关键流程先在非核心仓库验证",
          "可复用 workflow：同样受锁定影响，注意嵌套依赖",
          "文档为准：dependencies 段具体语法以官方文档为准",
          "回退方案：保留未锁定版本的分支，遇到问题可快速回退"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "理解风险：标签引用和传递依赖的供应链风险",
          "lockfile 已生成：直接和传递依赖都锁定 SHA",
          "已提交审查：每个 SHA 对应预期版本",
          "运行已验证：CI 使用锁定 commit",
          "Dependabot 已配置：更新同步产生 PR",
          "组织策略已评估：是否强制要求 lockfile",
          "最小权限配合：GITHUB_TOKEN 和 secrets 已收紧",
          "preview 风险已知：核心流程谨慎，持续关注更新"
        ]
      }
    ]
  },
  {
    "id": "codex-cli-0162-git-worktree-gpt61-sol-guide",
    "title": "Codex CLI 0.162.0 升级指南：managed Git worktree 与 GPT-6.1 Sol 默认模型",
    "date": "2026-10-09",
    "category": "AI 终端",
    "readTime": "10 分钟",
    "excerpt": "10 月 9 日 Codex CLI 0.162.0 发布，带来两个关键变化：为受信任本地项目引入 managed Git worktree 工具，让 Agent 在隔离工作树中操作不污染主分支；GPT-6.1 Sol 成为 bundled catalog 和 Bedrock 的默认模型，接近 Astra 智能但约五分之一价格、缓存输入 95% off。这篇教程讲清楚升级步骤、worktree 怎么用、默认模型切换的影响、CRLF 修复对 Windows 的意义，以及升级后如何验证。适合在用 Codex CLI、想升级到最新版的开发者。",
    "tags": [
      "Codex CLI",
      "0.162.0",
      "Git worktree",
      "GPT-6.1 Sol",
      "默认模型",
      "升级指南"
    ],
    "featured": false,
    "intro": [
      "Codex CLI 迭代很快，0.162.0 是近期比较重要的一个版本：managed Git worktree 让 Agent 可以在隔离的工作树里干活，不用担心实验性改动污染主分支；GPT-6.1 Sol 成为默认模型，意味着大多数任务自动用上更便宜的模型，而不必手动切换。",
      "这篇教程带你完成升级：先看版本带来了什么，再一步步升级、配置 worktree、确认默认模型、验证 CRLF 修复，最后处理升级中可能遇到的问题。读完你能安全地用上新版本，而不被默认模型变化打个措手不及。"
    ],
    "audience": [
      "正在使用 Codex CLI、想升级到 0.162.0 的开发者",
      "关心 Agent 操作隔离、不想污染主分支的用户",
      "想了解 GPT-6.1 Sol 作为默认模型影响的团队"
    ],
    "format": [
      "全文按“版本变化 → 升级步骤 → worktree 配置 → 默认模型 → CRLF 修复 → 验证清单”组织",
      "给出具体命令和验证方法，不只是罗列 changelog"
    ],
    "roadmap": [
      "理解 0.162.0 的关键变化：worktree、默认模型、CRLF",
      "升级 Codex CLI 到最新版本",
      "确认项目受信任状态，启用 managed worktree",
      "理解 GPT-6.1 Sol 默认模型的影响与回退方法",
      "验证 Windows CRLF 行尾保留修复",
      "测试 /copy 和 Command Center 固定任务",
      "处理升级后常见问题",
      "形成升级验证清单"
    ],
    "officialLinks": [
      {
        "label": "Codex CLI 0.162.0 release notes",
        "url": "https://releasebot.io/updates/openai/codex",
        "note": "官方版本更新记录"
      },
      {
        "label": "GPT-6.1 Sol announcement",
        "url": "https://openai.com/",
        "note": "模型发布与定价，以官方为准"
      }
    ],
    "curatedLinks": [
      "0.162.0 为受信任本地项目引入 managed Git worktree 工具",
      "任务可在 Command Center 固定，/copy 和 Ctrl+Insert 复制 transcript 块",
      "apply_patch 保留 CRLF 行尾，修复 Windows 换行问题",
      "GPT-6.1 Sol 成为 bundled catalog 和 Amazon Bedrock Mantle/Runtime catalog 默认模型"
    ],
    "downloadIdeas": [
      "做一张“Codex CLI 升级验证清单”：版本、worktree、模型、CRLF",
      "整理一份 GPT-6.1 Sol vs Astra 选型与成本对比表"
    ],
    "extraSections": [
      {
        "title": "一、0.162.0 带来了什么",
        "items": [
          "managed Git worktree：Agent 在隔离工作树中操作，不污染主分支，适合并行实验",
          "GPT-6.1 Sol 默认模型：接近 Astra 智能、约五分之一价格、缓存输入 95% off",
          "Command Center 固定任务：重要任务可 pin，方便快速切换",
          "/copy 和 Ctrl+Insert：可复制 transcript 块，方便分享和记录",
          "CRLF 保留：apply_patch 不再把 Windows 换行转成 LF，避免文件全量 diff"
        ]
      },
      {
        "title": "二、升级步骤",
        "items": [
          "检查当前版本：codex --version，确认是否低于 0.162.0",
          "升级：npm install -g @openai/codex@latest（或对应包管理器）",
          "验证版本：codex --version 确认已升级",
          "重启终端会话：新版本功能对新会话生效",
          "检查配置兼容性：如果有自定义 config.toml，确认字段仍兼容"
        ]
      },
      {
        "title": "三、managed Git worktree 配置",
        "items": [
          "确认项目受信任：worktree 工具仅对受信任的本地项目启用",
          "理解隔离机制：Agent 在独立 worktree 中修改文件，主分支保持干净",
          "查看 worktree：git worktree list 确认 Agent 创建的工作树",
          "合并或丢弃：实验完成后，手动决定是否合并 worktree 中的改动",
          "清理：不再需要的 worktree 用 git worktree remove 清理，避免堆积"
        ]
      },
      {
        "title": "四、默认模型切换的影响",
        "items": [
          "自动切换：升级后大多数任务自动用 GPT-6.1 Sol，无需手动指定",
          "成本下降：Sol 比 Astra 便宜约五分之四，缓存输入再降 95%",
          "质量接近：官方称 Sol 在 agentic coding 任务上接近 Astra 水平",
          "需要 Astra 时手动指定：复杂攻坚任务可用 --model 切换到 Astra",
          "验证行为：如果之前依赖特定模型的输出风格，升级后跑几个典型任务对比"
        ]
      },
      {
        "title": "五、CRLF 修复对 Windows 的意义",
        "items": [
          "问题：旧版本 apply_patch 可能把 CRLF 转成 LF，导致 Windows 文件全量 diff",
          "修复：0.162.0 保留 CRLF 行尾，patch 只改实际改动的行",
          "验证：升级后让 Agent 修改一个 CRLF 文件，git diff 应只显示实际改动",
          "Git 配置配合：确认 core.autocrlf 设置符合团队规范",
          "已有损坏文件：如果之前被转成 LF，需要手动恢复行尾格式"
        ]
      },
      {
        "title": "六、验证清单",
        "items": [
          "版本正确：codex --version 显示 0.162.0 或更高",
          "默认模型：不指定模型时确认使用 GPT-6.1 Sol",
          "worktree 可用：在受信任项目中 Agent 能创建隔离工作树",
          "CRLF 保留：Windows 文件修改后 diff 正常",
          "/copy 可用：能复制 transcript 块",
          "Command Center：任务可固定和切换",
          "配置兼容：自定义 config.toml 无报错",
          "典型任务通过：跑几个常用任务确认行为符合预期"
        ]
      }
    ]
  },
  {
    "id": "copilot-code-review-org-billing-guide",
    "title": "Copilot code review 组织计费配置指南：统一预算推广代码审查",
    "date": "2026-10-08",
    "category": "AI 编程",
    "readTime": "8 分钟",
    "excerpt": "10 月 8 日 GitHub 为 Copilot code review 新增组织计费选项：组织所有者可以把有 Copilot 许可证成员的 code review 计费到组织成本中心，而不消耗成员个人配额。这篇教程讲清楚为什么需要组织计费、谁可以配置、具体开启步骤、成本管理注意事项，以及对个人用户的影响。适合想在团队推广 code review、又不想挤占成员日常配额的组织管理员。",
    "tags": [
      "GitHub Copilot",
      "code review",
      "组织计费",
      "成本中心",
      "企业管理"
    ],
    "featured": false,
    "intro": [
      "Copilot code review 是提升代码质量的好工具，但过去它消耗成员个人配额——团队想推广时，成员会担心“审查用多了自己不够用”。10 月 8 日的更新解决了这个问题：组织可以统一买单，成员审查不扣个人额度。",
      "这篇教程带你完成配置：先理解组织计费的适用场景，再一步步开启、设置成本中心、监控用量，最后处理常见问题。读完你能在团队里顺畅推广 code review，而不必跟每个成员解释配额问题。"
    ],
    "audience": [
      "想在团队推广 Copilot code review 的组织管理员",
      "负责 Copilot 成本预算和用量监控的管理者",
      "关心 code review 是否消耗个人配额的开发者"
    ],
    "format": [
      "全文按“为什么需要 → 适用条件 → 配置步骤 → 成本管理 → 个人影响 → 检查清单”组织",
      "给出具体操作路径和注意事项"
    ],
    "roadmap": [
      "理解组织计费解决的问题：个人配额 vs 组织成本中心",
      "确认适用条件：组织所有者、成员有 Copilot 许可证",
      "在组织设置中开启 code review 组织计费",
      "配置成本中心和预算提醒",
      "监控用量：查看组织级 code review 消耗",
      "通知团队：成员不再消耗个人配额",
      "处理常见问题：计费异常、权限不足",
      "形成推广检查清单"
    ],
    "officialLinks": [
      {
        "label": "Copilot code review: New organization billing options and controls",
        "url": "https://github.blog/changelog/2026-10-08-copilot-code-review-new-organization-billing-options-and-controls/",
        "note": "官方公告"
      },
      {
        "label": "GitHub Copilot billing documentation",
        "url": "https://docs.github.com/",
        "note": "计费文档，以官方为准"
      }
    ],
    "curatedLinks": [
      "组织所有者可将成员 code review 计费到组织成本中心",
      "开启后不消耗成员个人 Copilot 配额",
      "需要组织所有者权限配置",
      "个人用户不受影响，仍消耗自己的配额"
    ],
    "downloadIdeas": [
      "做一张“组织 code review 推广检查清单”",
      "整理一份 code review 用量与成本监控模板"
    ],
    "extraSections": [
      {
        "title": "一、为什么需要组织计费",
        "items": [
          "个人配额顾虑：成员担心 code review 用多了影响日常 Chat 和补全",
          "推广阻力：团队推动 code review 时，成员因配额问题不愿用",
          "统一预算：组织统一买单后，成本可预测、可管理",
          "公平性：code review 是团队协作行为，不应由个人承担成本",
          "数据可见：组织级用量统计帮助评估 code review 的投入产出"
        ]
      },
      {
        "title": "二、适用条件",
        "items": [
          "权限：需要组织所有者（organization owner）才能配置",
          "成员许可证：成员需要有 Copilot 许可证（Business/Enterprise）",
          "code review 已启用：组织已开启 Copilot code review 功能",
          "计费方式：组织需有有效的付款方式或企业协议",
          "不适用：个人账号、Free 组织、成员无 Copilot 许可证"
        ]
      },
      {
        "title": "三、配置步骤",
        "items": [
          "进入组织设置：Organization settings → Copilot → code review",
          "找到计费选项：选择“Bill code reviews to organization”",
          "确认成本中心：选择或创建对应的成本中心代码",
          "保存设置：确认后立即生效，新的 code review 计入组织",
          "验证：让成员发起一次 code review，确认个人配额未减少"
        ]
      },
      {
        "title": "四、成本管理",
        "items": [
          "设置预算提醒：在组织计费中配置月度预算和阈值告警",
          "定期查看用量：Copilot usage 页面查看 code review 消耗趋势",
          "按团队拆分：如果有多个团队，考虑用成本中心区分",
          "异常监控：突然激增可能是误操作或滥用，及时排查",
          "ROI 评估：对比 code review 使用量与代码质量指标（缺陷率、返工率）"
        ]
      },
      {
        "title": "五、对个人用户的影响",
        "items": [
          "组织开启后：成员发起 code review 不扣个人配额",
          "个人账号：仍消耗自己的配额，不受组织设置影响",
          "跨组织：如果成员属于多个组织，按当前仓库所在组织的设置计费",
          "配额显示：成员可在个人设置中查看剩余配额，code review 不再减少",
          "沟通：管理员应通知团队这一变化，消除成员顾虑"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "权限确认：操作者是组织所有者",
          "成员许可证：所有目标成员有 Copilot 许可证",
          "组织计费已开启：code review 计入组织成本中心",
          "成本中心配置：对应代码正确",
          "预算提醒已设：月度阈值和告警方式",
          "用量监控可查：组织级 code review 数据可见",
          "团队已通知：成员知道不扣个人配额",
          "验证通过：实际 code review 后个人配额未变"
        ]
      }
    ]
  },
  {
    "id": "copilot-enterprise-telemetry-privacy-guide",
    "title": "企业遥测与隐私合规：Copilot 用户归因不采集 prompt 内容",
    "date": "2026-10-12",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "10 月 12 日 GitHub 推出 Copilot client telemetry 用户归因和可配置采集：企业管理员可以在不收集用户 prompt、response 或工具内容的情况下，将 Copilot 活动归因到具体用户。telemetry.capture.identity 在 OTel 数据中添加 user.name、process.user.name、host.name，默认关闭；另有五个独立采集类全部默认关闭。这篇教程讲清楚身份归因与内容采集的区别、怎样按需开启、合规注意事项，以及旧 captureContent 设置的迁移。适合需要监控 Copilot 使用又必须保护代码隐私的企业管理员。",
    "tags": [
      "GitHub Copilot",
      "企业遥测",
      "OTel",
      "隐私合规",
      "用户归因",
      "managed settings"
    ],
    "featured": false,
    "intro": [
      "企业想用 Copilot，又有两个看似矛盾的需求：一是要知道谁在用、用了多少，二是不能把代码和对话内容送出去审计。10 月 12 日的更新正好把这两件事分开——身份归因只记“谁在什么机器上用了”，不碰 prompt 和 response；内容采集则是独立开关，全部默认关闭。",
      "这篇教程讲清楚这套机制：先理解身份归因和内容采集是两回事，再看每个开关管什么、怎样按需开启、数据发到哪里、合规上要注意什么，最后给出迁移旧设置的方法。读完你能在满足审计需求的同时，把代码隐私风险降到最低。"
    ],
    "audience": [
      "需要监控 Copilot 使用情况的企业管理员",
      "负责 AI 工具隐私合规和审计的安全团队",
      "想了解 Copilot 遥测采集范围的开发者"
    ],
    "format": [
      "全文按“身份归因 vs 内容采集 → 各开关说明 → 配置步骤 → 合规要点 → 旧设置迁移 → 检查清单”组织",
      "强调默认关闭和最小采集原则"
    ],
    "roadmap": [
      "理解身份归因与内容采集的分离设计",
      "了解 telemetry.capture.identity 的三个属性",
      "掌握五个内容采集类的范围和风险",
      "在 managed settings 中按需开启",
      "配置 OTel 数据接收端点",
      "确认数据不包含敏感代码内容",
      "迁移旧的 captureContent 设置",
      "形成合规配置检查清单"
    ],
    "officialLinks": [
      {
        "label": "Client telemetry user attribution and configurable capture",
        "url": "https://github.blog/changelog/2026-10-12-client-telemetry-user-attribution-and-configurable-capture/",
        "note": "官方公告"
      },
      {
        "label": "Monitor agent usage with OpenTelemetry",
        "url": "https://docs.github.com/",
        "note": "OTel 监控文档，以官方为准"
      }
    ],
    "curatedLinks": [
      "身份归因默认关闭，添加 user.name、process.user.name、host.name 到 OTel 数据",
      "五个内容采集类（prompts/responses/toolArguments/toolOutput/policyDetail）全部默认关闭",
      "托管设置优先于本地设置、SDK 配置和环境变量",
      "旧 captureContent 仍可用但不会启用身份归因"
    ],
    "downloadIdeas": [
      "做一张“Copilot 遥测采集类与风险对照表”",
      "整理一份企业合规配置模板：只开身份归因、关闭内容采集"
    ],
    "extraSections": [
      {
        "title": "一、身份归因与内容采集是两回事",
        "items": [
          "身份归因：只记录“谁（GitHub 登录名）在什么系统账户、什么机器上用了 Copilot”，不包含任何代码或对话内容",
          "内容采集：可选地收集 prompt、response、工具参数和输出等，可能包含源代码和敏感信息",
          "分离设计：两个维度独立开关，企业可以只开身份归因、完全不碰内容",
          "默认全关：身份归因和所有内容采集类默认都是关闭状态",
          "托管优先：企业 managed settings 的值优先于本地设置，防止用户私自开启"
        ]
      },
      {
        "title": "二、身份归因的三个属性",
        "items": [
          "user.name：已认证的 Copilot 账户名，即 GitHub login",
          "process.user.name：本地操作系统账户名",
          "host.name：本地机器名",
          "用途：将 OTel 中的活动归因到具体用户和设备，满足审计和用量统计",
          "注意：即使开启身份归因，也不会收集 prompt、response 或工具内容"
        ]
      },
      {
        "title": "三、五个内容采集类",
        "items": [
          "prompts：用户、系统、开发者 prompt 及支持的输入上下文——可能包含源代码",
          "responses：助手回复和支持的推理内容——可能包含生成的代码",
          "toolArguments：原始工具参数、命令、工具 schema、MCP/插件/钩子标识",
          "toolOutput：工具结果和执行错误详情——可能包含文件内容和命令输出",
          "policyDetail：原始策略细节，如沙箱文件系统路径",
          "全部默认关闭，只在有明确审计需求时开启对应类"
        ]
      },
      {
        "title": "四、配置步骤",
        "items": [
          "进入企业 managed settings：找到 telemetry 配置段",
          "开启身份归因：设置 telemetry.capture.identity，满足用量追踪需求",
          "按需开启内容采集：仅开启审计必需的类，避免过度采集",
          "配置 OTel 端点：将数据发送到企业批准的采集端点",
          "验证：检查 OTel 数据中是否包含预期属性、是否意外包含内容",
          "通知用户：告知团队遥测采集范围，符合透明性要求"
        ]
      },
      {
        "title": "五、合规要点",
        "items": [
          "最小采集原则：只开审计必需的采集类，能不采集就不采集",
          "数据端点：确保 OTel 数据发送到企业控制的端点，不发到第三方",
          "源代码风险：prompts、responses、toolOutput 可能包含源代码，开启前评估数据保护措施",
          "保留期限：设置合理的数据保留策略，避免长期存储敏感内容",
          "用户告知：根据所在地法规要求，告知用户遥测采集范围和用途",
          "定期审查：定期检查采集配置，关闭不再需要的类"
        ]
      },
      {
        "title": "六、旧设置迁移",
        "items": [
          "captureContent 是旧的简写开关，等同于同时开启五个内容采集类",
          "captureContent 不会启用身份归因，需要单独设置 telemetry.capture.identity",
          "迁移建议：用细粒度的五个类替代 captureContent，只开需要的",
          "如果之前开了 captureContent，评估是否真的需要全部五类，可能可以缩减",
          "迁移后验证：确认 OTel 数据符合预期，没有意外丢失或增加字段"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "身份归因按需开启：user.name/process.user.name/host.name",
          "内容采集最小化：仅开启审计必需的类",
          "托管设置已生效：优先于本地配置",
          "OTel 端点合规：数据发送到企业控制的端点",
          "无敏感内容泄露：验证 OTel 数据不包含意外的源代码",
          "用户已告知：采集范围透明",
          "旧 captureContent 已迁移：用细粒度类替代",
          "定期审查机制：采集配置定期复核"
        ]
      }
    ]
  },
  {
    "id": "claude-5-5-family-haiku-sonnet-opus-guide",
    "title": "Claude 5.5 家族完整选型：Haiku、Sonnet、Opus 三档按任务分配",
    "date": "2026-10-07",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "随着 10 月 7 日 Haiku 5.5 发布，Claude 5.5 家族三档齐全：Haiku 5.5 最快最省、Sonnet 5.5 承接日常、Opus 5.5 攻坚复杂任务。这篇教程讲清楚三档各自适合什么、怎样按任务复杂度和成本切换、如何验证切换后质量不掉、以及在 Copilot/API 中如何管理。适合在多个 Claude 模型间选择、想兼顾速度、能力和花费的开发者。",
    "tags": [
      "Claude Haiku 5.5",
      "Claude Sonnet 5.5",
      "Claude Opus 5.5",
      "模型选型",
      "成本优化"
    ],
    "featured": false,
    "intro": [
      "9 月 22 日 Opus 5.5 打头阵，9 月 28 日 Sonnet 5.5 跟进，10 月 7 日 Haiku 5.5 收尾——Claude 5.5 家族在两周内补齐了“快省、日常、攻坚”三档。Haiku 5.5 定位为最便宜、最快、能力最强的小模型，面向高容量、成本敏感的任务。",
      "模型多了，真正的问题是“这个任务该用哪一档”。这篇教程给你一套可执行的三档选型方法：每档适合什么任务、怎样按复杂度和成本切换、如何验证质量、怎样在团队里固化选型规范。读完你不必再纠结，也不会在简单任务上浪费额度。"
    ],
    "audience": [
      "在 Haiku/Sonnet/Opus 之间反复切换、想明确选型标准的开发者",
      "想在保证质量的前提下降低模型花费的个人和团队",
      "需要为组织配置 Claude 模型访问策略的管理员"
    ],
    "format": [
      "全文按“三档定位 → 选型标准 → 切换验证 → 成本平衡 → 访问管理 → 检查清单”组织",
      "给出具体判断和验证方法，不只是罗列模型参数"
    ],
    "roadmap": [
      "理清三档：Haiku 快省、Sonnet 日常、Opus 攻坚",
      "识别任务复杂度：哪些必须强模型",
      "建立默认策略：高频用 Haiku、日常 Sonnet、攻坚 Opus",
      "验证质量：切换后结果是否仍达标",
      "核算成本：对比三档在同类任务的花费",
      "在 Copilot/API 管理访问：模型策略配置",
      "处理长上下文：何时真正需要大窗口",
      "复盘固化：形成团队选型规范"
    ],
    "officialLinks": [
      {
        "label": "Claude Haiku 5.5 launch（Release Notes）",
        "url": "https://support.claude.com/en/articles/12138966-release-notes",
        "note": "Haiku 5.5 发布与家族说明"
      },
      {
        "label": "Claude Sonnet 5.5 in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-09-28-claude-sonnet-5-5-in-github-copilot/",
        "note": "在 Copilot 中的可用性"
      }
    ],
    "curatedLinks": [
      "Haiku 5.5 是 5.5 家族第三档，定位最便宜最快的小模型，面向高容量成本敏感任务",
      "Sonnet 5.5 是 Opus 5.5 更快更低成本的补充，承接大多数常规任务",
      "Opus 5.5 多数任务达 Fable 5.1 水平、比 Opus 5 便宜 40%，面向复杂攻坚",
      "三档已上线 API、Bedrock、AWS、GCP、Microsoft Foundry 和 GitHub Copilot"
    ],
    "downloadIdeas": [
      "做一张“任务复杂度 → Haiku/Sonnet/Opus”三档选型速查表",
      "整理一份三档模型成本与质量对比记录模板"
    ],
    "extraSections": [
      {
        "title": "一、三档怎么定位",
        "items": [
          "Haiku 5.5：最快、最省，适合简单补全、批量处理、高频调用、对延迟敏感的场景",
          "Sonnet 5.5：日常主力，大多数常规开发、知识工作、中等复杂度任务的性价比之选",
          "Opus 5.5：攻坚档，复杂架构、长时 agentic、大型代码库理解、长文档推理",
          "关系不是替代：三档是梯度，按任务选，而不是全程用某一档",
          "参数以官方模型页为准：上下文窗口、输出上限、价格直接影响选型"
        ]
      },
      {
        "title": "二、按任务复杂度选型",
        "items": [
          "用 Haiku：单文件小改动、样板代码、格式转换、批量分类、简单问答、高频 API 调用",
          "用 Sonnet：常规功能开发、多文件改动、一般调试、文档摘要、中等复杂度 agentic 任务",
          "用 Opus：跨模块重构、复杂调试、全局理解大型代码库、长文档推理、多步易跑偏的任务",
          "判断信号：当 Haiku 反复返工、漏掉细节时，升到 Sonnet；Sonnet 在复杂任务中失焦时，升到 Opus",
          "反向信号：Opus 在简单任务上速度慢、花费高，应降回 Sonnet 或 Haiku"
        ]
      },
      {
        "title": "三、切换后如何验证质量",
        "items": [
          "用结果而非感觉判断：跑测试、构建，检查功能是否真正正确",
          "关注跨文件一致性：低档模型在大型改动中更易遗漏关联影响，重点核查",
          "设定返工阈值：如果某类任务用某档经常返工，就把这类任务默认升一档",
          "保留典型样本：记录同类任务在三档下的表现，作为后续选型依据",
          "不要只看一次结果：小样本可能有偶然性，多测几个代表性任务"
        ]
      },
      {
        "title": "四、成本如何平衡",
        "items": [
          "默认低档控总量：把高频、量大的任务放在 Haiku，显著降低总花费",
          "高档用在刀刃上：只为真正需要强能力的任务付费，避免全程 Opus",
          "长上下文也计费：即使模型便宜，大上下文在多轮中反复计费仍可能很贵，按需使用",
          "批量任务优先 Haiku：高容量场景下，Haiku 的成本优势最明显",
          "定期复盘账单：看哪类任务花费最多，评估能否降档或拆分"
        ]
      },
      {
        "title": "五、访问与策略管理",
        "items": [
          "Copilot：Business/Enterprise 管理员在模型策略中管理各档访问",
          "API/云平台：通过 API、Bedrock、AWS、GCP、Foundry 按组织需要开通",
          "团队默认值：可设“默认 Sonnet、简单任务 Haiku、复杂任务按需 Opus”的策略",
          "用量监控：配合用量指标跟踪各档使用比例，验证选型策略是否被执行",
          "新模型上线先小范围验证：Haiku 5.5 刚发布，先在非关键任务上试用再推广"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "三档定位清楚：知道 Haiku/Sonnet/Opus 各自档位",
          "选型标准明确：按任务复杂度和返工信号切换",
          "默认策略合理：高频 Haiku、日常 Sonnet、攻坚 Opus",
          "质量已验证：测试/构建通过，跨文件影响已核查",
          "成本已核算：对比三档花费，长上下文按需使用",
          "访问策略配置：Copilot/API 中按组织需要开通",
          "新模型小范围试用：Haiku 5.5 先验证再设默认",
          "账单定期复盘：高消耗任务持续优化"
        ]
      }
    ]
  },
  {
    "id": "copilot-local-sandbox-ga-upgrade-guide",
    "title": "Copilot 本地沙箱 GA 升级指南：从 preview 到正式可用的配置与验证",
    "date": "2026-10-07",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 10 月 7 日宣布本地沙箱正式可用（GA），覆盖 CLI、app 和 VS Code Agent Host，由 Microsoft eXecution Container（MXC）驱动跨 Windows/macOS/Linux，包含在 Copilot 内无额外费用，企业可强制启用。这篇教程讲清楚 GA 与 preview 的区别、怎样升级并重新核对策略、MXC 底层原理、企业强制配置方法，以及升级后如何验证沙箱真的生效。适合已经在 preview 期用过沙箱、或准备正式启用的开发者和团队。",
    "tags": [
      "GitHub Copilot",
      "本地沙箱",
      "GA",
      "MXC",
      "企业安全",
      "AI Agent"
    ],
    "featured": false,
    "intro": [
      "9 月 23 日本地沙箱还在 public preview，10 月 7 日就正式可用了——覆盖 CLI、app 和 VS Code Agent Host，由 MXC 驱动跨平台，包含在 Copilot 里不额外收费，企业还能强制启用。从 preview 到 GA，不只是名字变了，行为和配置也可能有调整。",
      "这篇教程带你完成 GA 升级：先理解 GA 带来了什么变化，再升级客户端、重新核对沙箱策略，然后用越界测试确认沙箱真的在起作用，最后讲企业怎样强制启用。读完你能把沙箱从“试用”变成“可依赖的安全基础设施”。"
    ],
    "audience": [
      "preview 期已用过本地沙箱、需要升级到 GA 的开发者",
      "准备正式启用本地沙箱、保护本机文件和凭证的用户",
      "需要为团队强制配置沙箱策略的企业管理员"
    ],
    "format": [
      "全文按“GA 变化 → 升级步骤 → 策略核对 → MXC 原理 → 企业强制 → 验证清单”组织",
      "给出具体升级和验证动作，不只是翻译公告"
    ],
    "roadmap": [
      "理解 GA 变化：覆盖范围、MXC、无额外费用、企业强制",
      "升级客户端：CLI、app、VS Code 到支持 GA 的版本",
      "重新核对策略：文件/网络/凭证配置是否仍符合预期",
      "理解 MXC：统一策略翻译为原生系统控制",
      "配置企业强制：托管设置要求沙箱且不可放宽",
      "验证生效：越界访问测试、fail closed 确认",
      "处理升级问题：策略不生效、系统不支持的排查",
      "固化流程：把沙箱纳入团队安全基线"
    ],
    "officialLinks": [
      {
        "label": "Local sandboxing for GitHub Copilot now generally available",
        "url": "https://github.blog/changelog/2026-10-07-local-sandboxing-for-github-copilot-now-generally-available/",
        "note": "GA 官方公告"
      },
      {
        "label": "About cloud and local sandboxes for GitHub Copilot",
        "url": "https://docs.github.com/",
        "note": "沙箱概念与配置文档，以官方为准"
      }
    ],
    "curatedLinks": [
      "GA 覆盖 Copilot CLI、Copilot app、使用 Agent Host 的 VS Code 会话",
      "由 Microsoft eXecution Container（MXC）驱动，跨 Windows/macOS/Linux",
      "包含在 GitHub Copilot 内无额外费用",
      "企业托管设置可强制启用沙箱并执行开发者无法放宽的策略；沙箱限制工具执行，与所用模型无关"
    ],
    "downloadIdeas": [
      "做一张“GA 升级核对清单”：版本、策略、验证",
      "整理一份企业沙箱强制策略配置模板"
    ],
    "extraSections": [
      {
        "title": "一、GA 带来了什么变化",
        "items": [
          "覆盖范围明确：CLI、app、VS Code Agent Host 都支持，不再是部分入口试用",
          "底层统一为 MXC：Microsoft eXecution Container 把统一策略翻译成各系统原生控制",
          "无额外费用：包含在 Copilot 订阅内，企业可以全员启用不增加成本",
          "企业可强制：托管设置能要求沙箱并执行开发者无法放宽的策略",
          "行为可能调整：GA 版与 preview 期的策略细节和默认值可能有差异，需重新核对"
        ]
      },
      {
        "title": "二、升级步骤",
        "items": [
          "升级 CLI：更新到支持 GA 的版本，确认 /sandbox 命令和配置对话框可用",
          "升级 app：更新 Copilot app 到最新版，项目设置中能看到沙箱选项",
          "升级 VS Code：确保使用 Agent Host 的会话支持本地沙箱",
          "重启会话：沙箱策略变更通常对新会话生效，已有会话需重启",
          "检查企业策略：如果受托管设置管理，确认管理员已推送 GA 策略"
        ]
      },
      {
        "title": "三、重新核对策略",
        "items": [
          "文件系统：确认额外读写、只读、拒绝目录的配置仍符合预期，GA 后可能有变化",
          "网络：确认外网和本地网络的访问边界，避免升级后意外放开或收紧",
          "凭证：确认 Git HTTPS 和 GitHub CLI 凭证的提供策略",
          "对比 preview 配置：把 preview 期的配置与 GA 版逐项对比，发现差异及时调整",
          "从最小权限开始：如果之前配置较松，GA 后借机收紧到最小权限"
        ]
      },
      {
        "title": "四、MXC 底层原理",
        "items": [
          "统一策略语言：开发者用一套策略描述文件/网络/凭证限制",
          "原生系统控制：MXC 把策略翻译成 Windows、macOS、Linux 各自的原生隔离机制",
          "跨平台一致：同一套策略在不同系统上行为尽量一致，降低多平台维护成本",
          "fail closed：如果系统无法执行策略，沙箱会报错而非无沙箱运行",
          "与模型无关：沙箱限制的是工具执行，不管用 Haiku、Sonnet 还是 Opus 都生效"
        ]
      },
      {
        "title": "五、企业强制配置",
        "items": [
          "托管设置强制：企业管理员在 AI controls 中要求沙箱，开发者无法关闭或放宽",
          "统一策略模板：为全企业或特定团队配置统一的文件/网络/凭证策略",
          "分级管理：可按团队或项目设置不同严格程度，关键项目更严",
          "审计与监控：配合用量和安全日志，确认沙箱策略被执行、异常被记录",
          "沟通与培训：强制启用前告知团队，避免因策略过严导致正常工作受阻"
        ]
      },
      {
        "title": "六、验证沙箱生效",
        "items": [
          "文件越界测试：让 Agent 尝试读取拒绝目录（如 .ssh、其他项目），应被拒绝",
          "网络越界测试：尝试访问未授权的外网或本地服务，应被拦截",
          "凭证隔离测试：未提供凭证的会话执行需要认证的操作，应提示无凭证",
          "fail closed 确认：如果系统报无法执行策略，这是保护行为，不要为了跑通而关闭沙箱",
          "升级后回归：每次 Copilot 或系统更新后，重新跑一次越界测试"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "客户端已升级：CLI/app/VS Code 均为支持 GA 的版本",
          "会话已重启：新策略对新会话生效",
          "策略已核对：文件/网络/凭证配置符合预期",
          "企业策略已同步：托管设置已推送 GA 策略",
          "越界测试通过：文件、网络、凭证越界均被拒绝",
          "fail closed 理解：无法隔离时报错而非裸奔",
          "高影响操作仍人工确认：沙箱不替代人工审批",
          "定期回归验证：更新后重新测试"
        ]
      }
    ]
  },
  {
    "id": "github-stacked-pr-workflow-guide",
    "title": "Stacked PR 工作流：把大改动拆成可审查的依赖链",
    "date": "2026-10-06",
    "category": "效率工具",
    "readTime": "9 分钟",
    "excerpt": "GitHub 10 月 6 日宣布 Stacked pull requests（堆叠 PR）正式可用：可以创建多个有依赖关系的 PR，每个基于前一个，按顺序审查和合并。这篇教程讲清楚堆叠 PR 适合什么场景、怎样创建和维护依赖链、合并顺序和 rebase 注意事项、怎样避免常见坑，以及与普通 PR 的取舍。适合经常做大改动、希望提升审查质量的开发者。",
    "tags": [
      "GitHub",
      "Stacked PR",
      "代码审查",
      "工作流",
      "Git"
    ],
    "featured": false,
    "intro": [
      "大改动塞进一个 PR，是审查质量差的最常见原因——改动太多，审查者看不过来，只能大概扫一眼就合并。10 月 6 日堆叠 PR 正式可用，让你可以把大功能拆成多个有依赖关系的小 PR，每个都能独立审查、独立跑 CI，又能保持整体推进顺序。",
      "这篇教程带你用好堆叠 PR：什么场景该用、怎样创建依赖链、合并时注意什么、rebase 和冲突怎么处理，以及哪些情况反而不该用。读完你能把大改动拆得让审查者愿意看、看得完。"
    ],
    "audience": [
      "经常做大改动、PR 太大难以审查的开发者",
      "想提升团队代码审查质量的技术负责人",
      "对 Git 分支和 PR 有基础、想学习进阶工作流的学习者"
    ],
    "format": [
      "全文按“适用场景 → 创建依赖链 → 审查与合并 → rebase 与冲突 → 常见坑 → 检查清单”组织",
      "给出具体操作和避坑建议，不只是介绍功能"
    ],
    "roadmap": [
      "理解堆叠 PR：多个有依赖的 PR 按顺序合并",
      "判断适用场景：大重构、多阶段功能 vs 小改动",
      "创建依赖链：每个 PR 基于前一个分支",
      "独立审查：每个 PR 只看本层改动",
      "按顺序合并：从底层到顶层依次合并",
      "处理 rebase：合并底层后更新上层分支",
      "避免常见坑：冲突、顺序错误、CI 混乱",
      "取舍判断：什么时候用普通 PR 更合适"
    ],
    "officialLinks": [
      {
        "label": "Stacked pull requests generally available",
        "url": "https://github.blog/changelog/",
        "note": "GA 官方公告（10 月 6 日）"
      },
      {
        "label": "GitHub Pull Requests 文档",
        "url": "https://docs.github.com/",
        "note": "PR 与分支管理，以官方文档为准"
      }
    ],
    "curatedLinks": [
      "堆叠 PR 允许创建多个有依赖关系的 PR，每个基于前一个，按顺序审查和合并",
      "适合把大改动拆成可独立评审的小块，每个 PR 跑独立 CI",
      "合并底层 PR 后，上层 PR 需要及时更新（rebase）",
      "小改动不必强行堆叠，反而增加管理成本"
    ],
    "downloadIdeas": [
      "做一张“大改动拆分规划表”：每个子 PR 的范围和依赖",
      "整理一份堆叠 PR 合并与 rebase 操作速查"
    ],
    "extraSections": [
      {
        "title": "一、什么场景适合堆叠 PR",
        "items": [
          "大型重构：先改底层接口，再逐层更新调用方，每层一个 PR",
          "多阶段功能：先搭基础设施，再加业务逻辑，最后加 UI，分阶段交付",
          "跨模块大改动：每个模块一个 PR，便于各模块负责人分别审查",
          "需要分步上线：底层先合并上线，上层后续跟进，降低一次性上线风险",
          "不适合：小改动、独立无依赖的改动——用普通 PR 更简单"
        ]
      },
      {
        "title": "二、创建依赖链",
        "items": [
          "从主分支拉出底层分支：第一个 PR 基于 main，包含最基础的改动",
          "逐层拉出上层分支：第二个 PR 基于第一个分支，第三个基于第二个，依此类推",
          "每个 PR 描述依赖关系：在 PR 描述中注明基于哪个 PR、合并顺序",
          "保持每层改动聚焦：每个 PR 只包含本层必要改动，避免夹带无关修改",
          "CI 独立运行：每个 PR 触发自己的检查，确保本层改动可独立验证"
        ]
      },
      {
        "title": "三、审查与合并",
        "items": [
          "从底层开始审查：先确保基础改动正确，上层才有意义",
          "只看本层 diff：审查上层 PR 时，关注相对于前一层的增量，而非全部改动",
          "按顺序合并：底层 PR 先合并，然后依次向上",
          "合并后更新上层：底层合并到 main 后，上层分支要 rebase 到最新 main",
          "不要跳序合并：跳过底层直接合并上层可能导致依赖缺失或冲突"
        ]
      },
      {
        "title": "四、rebase 与冲突处理",
        "items": [
          "底层合并后立即 rebase 上层：把上层分支变基到最新 main，解决冲突",
          "冲突逐层处理：从最底层未合并的 PR 开始，依次向上解决",
          "强制推送注意：rebase 后需要 force push，确认团队工作流允许",
          "通知审查者：rebase 后 PR 改动可能变化，提醒审查者重新查看",
          "冲突复杂时考虑合并：如果 rebase 冲突太多，可改用 merge 方式，保持历史更清晰"
        ]
      },
      {
        "title": "五、常见坑",
        "items": [
          "PR 之间改动重叠：每层边界不清，导致同一文件在多个 PR 中改，冲突频发",
          "依赖链太长：超过 3-4 层后管理成本急剧上升，考虑拆成独立功能",
          "忘记更新上层：底层合并后上层仍基于旧分支，CI 失败或冲突",
          "审查者看全部改动：没有聚焦本层增量，失去堆叠的意义",
          "强制推送覆盖他人改动：多人协作同一分支时，force push 前确认"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "场景判断正确：大改动/多阶段才用堆叠，小改动用普通 PR",
          "依赖链清晰：每个 PR 基于前一个，描述中注明顺序",
          "每层改动聚焦：只包含本层必要修改",
          "CI 独立通过：每个 PR 的检查都能独立跑通",
          "合并顺序正确：从底层到顶层依次合并",
          "合并后 rebase：上层分支及时更新到最新 main",
          "冲突逐层解决：从底层向上处理",
          "长度可控：依赖链不超过 3-4 层，避免管理失控"
        ]
      }
    ]
  },
  {
    "id": "copilot-code-review-api-ci-integration-guide",
    "title": "Copilot 代码审查 API 集成指南：把自动审查接进脚本与 CI",
    "date": "2026-10-02",
    "category": "代码质量",
    "readTime": "10 分钟",
    "excerpt": "GitHub 10 月 2 日开放 Copilot 代码审查的 REST/GraphQL API，可在脚本和 CI 中发起审查并指定 effort 级别，Balanced 同时成为默认级别。这篇教程讲清楚怎样用 API 发起一次审查、如何把它接进 GitHub Actions、怎样选择 Lite/Balanced、如何处理审查结果和失败重试。适合想让每个 PR 自动过一遍 Copilot 审查、又不想手动点网页的开发者和团队。",
    "tags": [
      "GitHub Copilot",
      "代码审查 API",
      "CI/CD",
      "GitHub Actions",
      "自动化"
    ],
    "featured": false,
    "intro": [
      "代码审查是质量的第一道门，但手动在网页上发起容易漏、也难和团队现有流程统一。10 月 2 日 GitHub 开放 Copilot 代码审查的 REST 和 GraphQL API，可以在脚本、CI 和内部工具里直接发起审查、设置 effort 级别，Balanced 也成为默认级别。",
      "这篇教程带你把自动审查真正接进工作流：先用 API 跑通一次，再接进 GitHub Actions 让 PR 自动触发，然后讲清楚 Lite 和 Balanced 怎么选、审查结果怎么读、失败如何重试。读完你能让每个 PR 都稳定地过一遍 Copilot 审查，并把结果沉淀到团队流程里。"
    ],
    "audience": [
      "想让 PR 自动触发 Copilot 审查、减少手动操作的开发者",
      "需要把代码审查统一接进 CI/内部工具的团队",
      "想理解审查级别选择和结果处理的新手"
    ],
    "format": [
      "全文按“API 能力 → 手动跑通 → Actions 集成 → 级别选择 → 结果处理 → 检查清单”组织",
      "给出可落地的请求和工作流示例，具体字段以官方 API 文档为准"
    ],
    "roadmap": [
      "理解 API：REST/GraphQL 发起审查、设置 effort",
      "确认权限与计划：token 权限和可用计划",
      "手动跑通：对一个 PR 发起一次 API 审查",
      "接进 GitHub Actions：PR 创建/更新时自动触发",
      "选择审查级别：Lite/Balanced 按风险匹配",
      "处理审查结果：拉取评论、汇总、阻断合并",
      "失败重试与限流：处理网络、权限和速率限制",
      "复盘优化：命中率、误报、成本"
    ],
    "officialLinks": [
      {
        "label": "Copilot code review: API support and new default effort level",
        "url": "https://github.blog/changelog/2026-10-02-copilot-code-review-api-support-and-new-default-effort-level/",
        "note": "官方公告"
      },
      {
        "label": "Configuring code review by GitHub Copilot",
        "url": "https://docs.github.com/",
        "note": "各级配置与覆盖规则，以官方文档为准"
      }
    ],
    "curatedLinks": [
      "可通过 REST/GraphQL API 请求审查并为每次请求设置 effort，面向 Pro/Pro+/Max/Business/Enterprise 正式可用",
      "Balanced 已成为默认级别（9/28 生效），显式选择 Lite 的设置会被保留",
      "企业/组织/仓库/个人各级都可配置并逐级覆盖",
      "API 让审查可以从团队已有的脚本、CI 和内部工具发起"
    ],
    "downloadIdeas": [
      "做一个可复用的“PR 自动审查” Actions 工作流模板",
      "整理一份审查结果汇总脚本：拉取评论并按严重程度分类"
    ],
    "extraSections": [
      {
        "title": "一、API 能做什么",
        "items": [
          "发起审查：对指定 pull request 通过 REST 或 GraphQL 请求一次 Copilot 审查",
          "设置级别：每次请求可指定 effort（如 Lite/Balanced），不指定则用默认级别",
          "接入工具：审查可以从脚本、CI、内部系统发起，不必登录网页点击",
          "前提：使用具备相应权限的 token，且仓库/组织已开通 Copilot 代码审查"
        ]
      },
      {
        "title": "二、先手动跑通一次",
        "items": [
          "准备 token：确认所用凭证有发起 Copilot 审查和读取 PR 的权限，不要把 token 写进公开仓库",
          "选一个测试 PR：先在非关键仓库对一个 PR 发起一次 API 调用，确认审查正常产生",
          "核对级别：分别尝试默认、Lite、Balanced，观察返回内容和耗时差异",
          "查看结果：在 PR 上确认评论正确生成，理解 API 响应与实际评论的对应关系",
          "跑通后再自动化：确认请求参数和权限无误，再接 CI，避免把错误流程自动化"
        ]
      },
      {
        "title": "三、接进 GitHub Actions",
        "items": [
          "触发时机：在 PR 创建、更新（synchronize）、移出 draft 时触发工作流",
          "调用 API：在工作流步骤中用官方 token 调用审查端点，按仓库策略传入 effort",
          "避免重复：配合并发/去重设置，防止同一状态重复发起多次审查",
          "必要时阻断：可让工作流等待审查结果，对高危发现标记检查未通过",
          "安全配置：用最小权限的 GITHUB_TOKEN 或专用凭证，secrets 不打印到日志"
        ]
      },
      {
        "title": "四、Lite 与 Balanced 怎么选",
        "items": [
          "Balanced（默认）：覆盖更全面，适合关键仓库、复杂改动、对外服务",
          "Lite：更快更省，适合低风险、高频、小改动，或在成本敏感场景",
          "按仓库分级：可在企业/组织/仓库/个人各级设置，下一级覆盖上一级",
          "避免一刀切：关键路径强制 Balanced，实验性/文档类可 Lite，定期评估是否需要调整",
          "注意成本：默认升级到 Balanced 后总消耗会上升，结合用量监控评估"
        ]
      },
      {
        "title": "五、审查结果处理",
        "items": [
          "拉取并汇总：通过 API 获取审查评论，按文件或严重程度汇总，方便作者处理",
          "区分建议与阻断：把必须修复的问题和可选建议分开，避免审查噪音淹没重点",
          "不替代人工：Copilot 审查是兜底和提效，架构、业务逻辑仍需人工判断",
          "跟踪闭环：确认评论被处理（修复或说明理由），不要让审查流于形式"
        ]
      },
      {
        "title": "六、失败重试与限流",
        "items": [
          "网络失败：API 调用超时或连接失败时做有限次指数退避重试，不无限重试",
          "权限错误：403/404 先核对 token 权限、计划和仓库设置，而非反复调用",
          "速率限制：遇到限流按返回的退避时间等待，批量场景控制并发",
          "记录可观测性：记录每次审查的触发、结果和失败原因，便于排查"
        ]
      },
      {
        "title": "七、检查清单",
        "items": [
          "API 已手动跑通：测试 PR 能正常产生审查",
          "权限最小化：token 权限和存储符合安全要求",
          "Actions 触发正确：PR 创建/更新自动审查，无重复",
          "级别按风险匹配：关键 Balanced、低风险 Lite",
          "结果可汇总可阻断：评论能拉取、高危可拦截",
          "失败有限重试：网络退避、权限排查、限流处理",
          "不替代人工审查：人工仍负责关键判断",
          "定期复盘：命中率、误报、成本有记录"
        ]
      }
    ]
  },
  {
    "id": "model-deprecation-automode-classifier-guide",
    "title": "模型弃用迁移与 auto mode 安全分类器：少踩坑、少花钱",
    "date": "2026-10-02",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "10 月 2 日 Copilot 弃用一批模型（Gemini 3.5/3.6 Flash、Kimi K2.7 Code、Claude Opus 4.7 等），Claude Code 2.1.286 则把 auto mode 安全分类器移到服务器端且不再单独计费。这篇教程把两件“成本与稳定”相关的事讲清楚：怎样排查硬编码模型并平滑迁移、如何确认安全分类器在自己的接入方式下免费生效、什么情况会回退计费。适合依赖多个 AI 模型、想减少突发故障和意外花费的开发者。",
    "tags": [
      "模型弃用",
      "模型迁移",
      "Claude Code",
      "auto mode",
      "安全分类器",
      "成本优化"
    ],
    "featured": false,
    "intro": [
      "模型更新换代很快，两类问题最容易让人踩坑：一是写死在脚本和配置里的模型突然被弃用，流程当场中断；二是保障安全的分类器在某些接入方式下悄悄计费。10 月 2 日 Copilot 弃用一批旧模型，Claude Code 2.1.286 则把 auto mode 安全分类器移到服务器端并默认对企业/API 用户免费。",
      "这篇教程给你一套系统做法：怎样找出所有硬编码模型、按官方替代平滑迁移并验证，以及如何确认安全分类器是否免费、什么情况下会回退到计费。读完你能减少模型变更带来的突发故障，也能避免不必要的开销。"
    ],
    "audience": [
      "在脚本、CI、配置中写死模型名、担心弃用后中断的开发者",
      "使用 Claude Code auto mode、想确认分类器是否计费的用户",
      "需要管理团队模型版本和成本的负责人"
    ],
    "format": [
      "全文按“弃用影响 → 排查迁移 → 分类器计费 → 回退处理 → 检查清单”组织",
      "给出具体排查和验证步骤，不只是罗列公告"
    ],
    "roadmap": [
      "理清弃用清单：哪些模型下线、替代是什么",
      "排查硬编码：脚本、CI、配置、自定义指令",
      "平滑迁移：切换替代模型并验证质量",
      "建立模型常量：避免散落硬编码",
      "理解 auto mode 分类器：作用与计费变化",
      "确认免费生效：按接入方式核对",
      "处理回退：网关重写与环境变量关闭",
      "持续监控：弃用公告、用量与花费"
    ],
    "officialLinks": [
      {
        "label": "Selected models in GitHub Copilot deprecated",
        "url": "https://github.blog/changelog/2026-10-02-selected-models-in-github-copilot-deprecated/",
        "note": "弃用清单与替代"
      },
      {
        "label": "Claude Code 2.1.286（AI/TLDR）",
        "url": "https://ai-tldr.dev/tools/claude-code/",
        "note": "服务器端安全分类器与回退"
      }
    ],
    "curatedLinks": [
      "10/2 弃用模型含 Gemini 3.5/3.6 Flash、Kimi K2.7 Code、Claude Opus 4.7，官方给出替代",
      "另有一批模型计划 10/19 弃用，需要一并排查",
      "Claude Code auto mode 安全分类器移到服务器端、默认对 Enterprise/API/Bedrock/Foundry 不再单独计费",
      "网关重写请求会回退到计费分类器，CLAUDE_CODE_AUTO_MODE_SERVER=0 可关闭服务器端"
    ],
    "downloadIdeas": [
      "做一张“弃用模型 → 替代模型”对照与排查清单",
      "整理一份模型配置集中管理模板（常量/环境变量）"
    ],
    "extraSections": [
      {
        "title": "一、弃用会造成什么影响",
        "items": [
          "显式报错：请求已下线模型会返回模型不可用，自动化流程中断",
          "静默回退：部分场景可能自动切到默认模型，行为和成本发生变化却不易察觉",
          "质量波动：替代模型与旧模型在特定任务上表现可能不同，需要验证",
          "连锁影响：写死模型名的脚本、CI、团队默认配置、文档示例都可能受影响"
        ]
      },
      {
        "title": "二、排查硬编码模型",
        "items": [
          "全局搜索模型名：在代码、CI 工作流、配置文件、自定义指令、文档中搜索旧模型标识",
          "检查默认设置：团队/个人的模型默认值、路由规则、网关配置里是否引用旧模型",
          "关注间接引用：模板、生成器、内部工具可能间接拼出模型名，也要排查",
          "记录清单：把每处引用、负责人、替代方案列出来，避免遗漏",
          "提前看下一批：把 10/19 计划弃用的模型一并纳入排查"
        ]
      },
      {
        "title": "三、平滑迁移并验证",
        "items": [
          "按官方替代切换：如 Gemini 3.5/3.6 Flash → 3.8 Flash、Kimi K2.7 Code → K3、Opus 4.7 → Opus 5",
          "代表性任务验证：在典型任务上比较替代模型的质量、延迟和花费",
          "集中管理模型名：用常量或环境变量统一引用，今后只改一处",
          "灰度切换：先在非关键流程验证，再推广到生产，降低风险",
          "保留回滚方案：迁移初期保留快速切回或改用其他模型的能力"
        ]
      },
      {
        "title": "四、auto mode 安全分类器如何计费",
        "items": [
          "作用：auto mode 依赖分类器判断动作风险，是 Agent 安全的重要环节",
          "新变化：分类器检查移到服务器端、搭车在会话主请求中，默认对 Enterprise、Claude API、Bedrock、Agent Platform、Foundry 不再单独计费",
          "收益：减少一次单独请求的费用和延迟",
          "确认方式：升级到 2.1.286 后，在自己的接入方式下核对账单和请求，确认分类器没有被单独计费"
        ]
      },
      {
        "title": "五、什么情况会回退计费",
        "items": [
          "网关重写请求：如果中间网关/代理重写了请求，无法搭车分类，会回退到计费的分类器请求",
          "主动关闭：设置 CLAUDE_CODE_AUTO_MODE_SERVER=0 可关闭服务器端分类（通常出于合规/本地分类需要），此时按本地/计费方式处理",
          "不支持的接入：在默认未覆盖的接入方式上，可能仍走计费路径，需要核对",
          "应对：检查链路上的网关是否改写请求，评估是否为了免费而调整接入，或接受回退费用"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "弃用清单已梳理：下线模型和替代明确",
          "硬编码已排查：代码/CI/配置/指令/文档全覆盖",
          "替代已验证：质量、延迟、花费达标",
          "模型名集中管理：用常量/环境变量，不再散落",
          "下一批弃用已纳入：10/19 的模型提前处理",
          "分类器计费已核对：确认在当前接入方式下免费生效",
          "回退原因已评估：网关改写或主动关闭的影响清楚",
          "持续监控：关注公告、用量和账单变化"
        ]
      }
    ]
  },
  {
    "id": "copilot-computer-use-desktop-apps-guide",
    "title": "Copilot computer use 上手：让 Agent 安全操作桌面应用",
    "date": "2026-10-01",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 10 月 1 日宣布 Copilot 支持 computer use，可以像人一样操作桌面客户端程序、跨多个应用完成任务。这篇教程讲清楚 computer use 能做什么、怎样在受控范围内启用、如何配合本地沙箱和逐步确认防止误操作、操作结果如何核对，以及当前的限制。适合想把跨程序重复操作交给 Copilot、又担心它“乱点”的开发者和效率用户。",
    "tags": [
      "GitHub Copilot",
      "computer use",
      "桌面自动化",
      "本地沙箱",
      "AI Agent"
    ],
    "featured": false,
    "intro": [
      "过去的 Copilot 主要在编辑器和聊天里给建议，真正“动手”还得你来。10 月 1 日 GitHub 让 Copilot 支持 computer use：它可以直接操作桌面应用，跨程序点击、输入、搬运数据，把一些重复的桌面端流程自动化。",
      "能力越强，越要管得住。这篇教程带你在安全前提下上手：computer use 适合交什么任务、怎样用沙箱和逐步确认约束它、如何在每一步核对结果、哪些操作不该交给它。读完你能让 Copilot 帮你跑桌面流程，同时保持对机器的实际控制。"
    ],
    "audience": [
      "有大量跨程序重复操作、想交给 Agent 自动完成的效率用户",
      "想体验 Copilot 从“给建议”到“动手操作软件”的开发者",
      "对桌面自动化和 Agent 权限控制感兴趣的学习者"
    ],
    "format": [
      "全文按“能力边界 → 适合的任务 → 安全约束 → 逐步核对 → 限制 → 检查清单”组织",
      "给出具体启用和验证建议，不只是翻译公告"
    ],
    "roadmap": [
      "理解 computer use：操作桌面应用、跨程序完成任务",
      "挑选适合任务：重复、规则明确、低风险的桌面流程",
      "确认环境：更新到支持的 Copilot 版本和入口",
      "配置本地沙箱：限制文件、网络、凭证",
      "开启逐步确认：关键动作人工放行",
      "先小范围试跑：非关键任务观察准确性",
      "逐步核对结果：每步操作与预期一致",
      "复盘与固化：稳定后再扩大自动化范围"
    ],
    "officialLinks": [
      {
        "label": "GitHub Copilot can now interact with desktop apps with computer use",
        "url": "https://github.blog/changelog/2026/",
        "note": "官方公告（10 月 1 日）"
      },
      {
        "label": "Local sandboxing in the GitHub Copilot app",
        "url": "https://github.blog/changelog/2026-09-23-local-sandboxing-in-the-github-copilot-app/",
        "note": "配合 computer use 使用的本地沙箱"
      }
    ],
    "curatedLinks": [
      "computer use 让 Agent 拥有实际操作桌面的能力，误点、误提交、误改设置的风险随之增加",
      "应配合本地沙箱（限制文件/网络/凭证）和逐步确认，先在非关键任务上验证",
      "操作结果要逐步核对，发现偏离立即打断，不能完全放手让它自行执行",
      "涉及付款、删除、发送、权限变更等高影响操作，应保留人工确认，不交给 Agent 自动完成"
    ],
    "downloadIdeas": [
      "做一张“可交给 computer use 的任务”分级表：低风险自动 / 中风险确认 / 高风险人工",
      "整理一份桌面自动化操作核对清单：每步预期、检查点、回滚方式"
    ],
    "extraSections": [
      {
        "title": "一、computer use 能做什么",
        "items": [
          "操作桌面客户端：像人一样在桌面应用里点击、输入、选择菜单、切换窗口",
          "跨程序完成流程：在多个应用之间搬运和处理信息，把需要手工串起来的步骤连起来",
          "重复流程自动化：对规则明确、反复进行的桌面操作，可以交给它执行",
          "关键区别：它不再只是“告诉你怎么做”，而是“直接去做”，因此风险和责任都不同"
        ]
      },
      {
        "title": "二、什么任务适合交给它",
        "items": [
          "低风险、可重复：操作错了也容易撤销、不涉及不可逆后果的流程",
          "规则明确：步骤清晰、判断条件少，Agent 不容易在歧义中乱选",
          "结果易核对：每一步的预期结果明确，你能快速判断它做对没有",
          "不适合：涉及付款、删除数据、对外发送、改权限/设置、处理他人隐私的任务——这些保留人工",
          "起步建议：先从最机械、最无关紧要的流程开始，验证稳定后再逐步扩大"
        ]
      },
      {
        "title": "三、安全约束怎么配",
        "items": [
          "叠加本地沙箱：用 Copilot app 的本地沙箱限制文件、网络、凭证，即使 Agent 误操作也被限制在边界内",
          "开启逐步确认：对关键动作要求人工放行，而不是一次性授权它连续执行全部步骤",
          "最小授权：只开放完成当前任务所必需的应用、目录和凭证，任务结束即收回",
          "隔离测试环境：可能的话先在测试账号/测试数据上跑，避免直接操作真实工作环境",
          "保持可打断：熟悉如何随时中断，发现它点错或走向不对时立即停下"
        ]
      },
      {
        "title": "四、怎样逐步核对结果",
        "items": [
          "分步对照预期：每执行一步，确认界面变化、数据变化与预期一致后再让它继续",
          "检查跨程序衔接：数据从一个应用搬到另一个应用时，确认没有遗漏、错位或格式错误",
          "留意“看似完成”：它可能关掉窗口就以为完成了，要核实最终结果真正落地（如保存成功、提交成功）",
          "记录异常操作：把它做错或犹豫的地方记下来，用于调整任务描述或判断该任务是否适合自动化"
        ]
      },
      {
        "title": "五、当前限制",
        "items": [
          "新能力可能处于逐步推出阶段，不同入口（app/编辑器/CLI）、不同计划的可用性不同",
          "面对动态界面、弹窗、网络延迟、非标准控件时，操作可能失败或点错位置",
          "它依据屏幕内容做判断，界面语言、主题、分辨率变化都可能影响准确性",
          "不能替代你对结果负责：自动化的是操作，不是判断和担责"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "任务分级：低风险可自动，中风险需确认，高风险一律人工",
          "沙箱已开启：文件、网络、凭证限制到位",
          "逐步确认：关键动作人工放行，未一次性全权授权",
          "先小范围试跑：在非关键任务/测试环境验证准确性",
          "逐步核对：每步界面和数据变化与预期一致",
          "最终结果落地：确认保存/提交/发送真正成功",
          "可随时打断：知道如何中断并已验证有效",
          "稳定后再扩大：复盘无误才增加自动化范围"
        ]
      }
    ]
  },
  {
    "id": "devday-gpt61-sol-instant-interrupt-codex-cloud-guide",
    "title": "DevDay 实战：GPT-6.1 Sol、instant interrupt 与 Codex Cloud 成本效率指南",
    "date": "2026-09-30",
    "category": "AI 终端",
    "readTime": "11 分钟",
    "excerpt": "9 月 29 日 OpenAI DevDay 带来三件与日常开发直接相关的更新：GPT-6.1 Sol 用更少 token 和步骤完成多步编码、Codex CLI 0.159 的 instant interrupt 让你在任务中途即时转向、Codex Cloud 让长任务在云端运行。这篇教程把三者串成一套“少花钱、少跑偏、能放手”的工作流，讲清楚各自怎么开、何时用本地何时用云端、如何验证效果。适合用终端 Agent 写代码、在意成本和长任务稳定性的开发者。",
    "tags": [
      "OpenAI DevDay",
      "GPT-6.1 Sol",
      "Codex CLI",
      "instant interrupt",
      "Codex Cloud",
      "成本优化"
    ],
    "featured": false,
    "intro": [
      "DevDay 2026 上和一线开发者最相关的，不是概念，而是三件能立刻改变工作方式的事：GPT-6.1 Sol 把多步编码做得更省 token、更少步骤；Codex CLI 的 instant interrupt 让你在模型响应或长任务中途就能打断纠偏；Codex Cloud 则把任务搬到云端，本地关机也能继续跑。",
      "这篇教程把它们组合成一套完整工作流：用高效模型降低单次成本，用即时打断控制跑偏损失，用云端承接长时和并行任务。读完你能判断每个任务该用哪个模型、在本地还是云端跑，以及怎样量化自己到底省了多少。"
    ],
    "audience": [
      "用 Codex 等终端 Agent 写代码、关注 token 成本的开发者",
      "经常跑长任务、希望中途能纠偏或放到云端运行的用户",
      "想系统理解“模型效率 + 人工介入 + 云端环境”如何配合的学习者"
    ],
    "format": [
      "全文按“三件更新 → 高效模型用法 → 即时打断 → 本地/云端取舍 → 组合工作流 → 检查清单”组织",
      "给出具体开启和验证方法，不只是翻译发布内容"
    ],
    "roadmap": [
      "理解三件更新：GPT-6.1 Sol、instant interrupt、Codex Cloud",
      "升级并选择模型：在选择器中找到 GPT-6.1 Sol",
      "验证效率：对比同类任务的 token、步骤和质量",
      "开启 instant interrupt：opt-in 设置，熟悉打断时机",
      "判断本地还是云端：按任务时长、文件、并行度选择",
      "配置云端环境：环境变量、依赖、数据边界",
      "建立组合工作流：高效模型+即时纠偏+云端长任务",
      "量化与复盘：成本、成功率、跑偏率"
    ],
    "officialLinks": [
      {
        "label": "GPT-6.1 Sol in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-09-29-gpt-6-1-sol-in-github-copilot/",
        "note": "效率特性与可用入口"
      },
      {
        "label": "Codex CLI 0.159.0 instant interrupt",
        "url": "https://ai-tldr.dev/releases/openai-codex-cli-0-159/",
        "note": "即时打断与其他改动"
      },
      {
        "label": "Codex CLI 大改版与 Codex Cloud",
        "url": "https://gigazine.net/gsc_news/en/20260930-openai-codex-cli-cloud/",
        "note": "DevDay 综合报道"
      }
    ],
    "curatedLinks": [
      "GPT-6.1 Sol 早期测试用更少 token 和步骤可靠完成任务，但需在自己代码库上验证",
      "instant interrupt 是 opt-in，开启后新输入可在响应/长任务中途即时引导方向",
      "Codex Cloud 让任务在云端运行，适合长时、并行、需隔离环境的任务",
      ".aws 目录在新版默认受保护，减少云凭证被误读风险"
    ],
    "downloadIdeas": [
      "做一张“任务 → 模型 → 本地/云端”决策表",
      "建一个成本对比记录：同一任务在不同模型/环境下的 token、步骤、花费"
    ],
    "extraSections": [
      {
        "title": "一、GPT-6.1 Sol 怎么用才省",
        "items": [
          "理解省在哪：多步任务用更少 token、更少步骤完成，既降低花费，也减少中间环节出错",
          "按任务匹配：需要多轮工具调用的 agentic 任务收益最大；极简单任务差异不明显",
          "自己做 A/B：挑几个有代表性的任务，和旧模型对比 token 数、步骤数、结果质量",
          "别只看便宜：若质量下降导致返工，反而更贵，以“完成且正确”为前提评估"
        ]
      },
      {
        "title": "二、instant interrupt 的使用时机",
        "items": [
          "先开启：它是 opt-in，需要在设置里打开 instant_interrupt",
          "发现跑偏立即打断：模型理解错需求、走向错误方案时，不必等它跑完，直接输入新指令转向",
          "长任务中纠偏：在长时间 code-mode 调用里看到中间结果不对，可即时引导",
          "避免滥用打断：方向正确时频繁打断会让任务反复重来，应在关键节点判断，而非每步都干预"
        ]
      },
      {
        "title": "三、本地与云端如何取舍",
        "items": [
          "用本地：快速迭代、需要访问本机文件和工具、短时任务",
          "用云端（Codex Cloud）：长时运行、多任务并行、需要干净一致的隔离环境、希望本地关机也继续",
          "云端配置核对：确认环境变量、依赖版本、可访问的数据与本地一致，避免“本地能跑、云端报错”",
          "数据边界：敏感项目上云端前确认平台的数据处理和隔离策略，必要时先用非敏感项目熟悉"
        ]
      },
      {
        "title": "四、组合工作流",
        "items": [
          "默认高效模型：日常多步任务用 GPT-6.1 Sol 控制成本",
          "关键节点盯紧：在容易跑偏的地方保持关注，用 instant interrupt 即时纠偏",
          "长任务丢云端：把耗时长、可并行的任务交给 Codex Cloud，本地继续做别的",
          "完成后统一验证：无论本地还是云端产出，都跑测试/构建，用结果而非过程判断质量",
          "闭环复盘：记录每个任务的模型、环境、花费和结果，持续优化分配"
        ]
      },
      {
        "title": "五、怎样量化效果",
        "items": [
          "记录 token 与步骤：对比切换前后的消耗量，验证“更省”是否在你这里成立",
          "统计一次通过率：多少任务无需返工就完成，衡量模型和工作流质量",
          "记录打断次数：频繁打断说明任务描述或模型选择有问题，需要调整",
          "关注云端成功率与时长：评估云端是否真的比本地更适合长任务"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "版本已升级：能在选择器找到 GPT-6.1 Sol，CLI 为支持版本",
          "效率已验证：代表性任务对比了 token、步骤、质量",
          "instant interrupt 已开启并试用：知道如何中途转向",
          "本地/云端判断清晰：按时长、文件、并行度选择",
          "云端环境核对：变量、依赖、数据边界一致",
          "凭证保护：.aws 等敏感目录默认受保护，未泄露",
          "产出统一验证：测试/构建通过",
          "量化复盘：成本、一次通过率、打断次数有记录"
        ]
      }
    ]
  },
  {
    "id": "claude-5-5-family-sonnet-opus-selection-guide",
    "title": "Claude 5.5 家族模型搭配：Sonnet 5.5 与 Opus 5.5 按任务选型",
    "date": "2026-09-28",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "随着 9 月 28 日 Sonnet 5.5 发布，Claude 5.5 家族形成完整梯度：Opus 5.5（9/22，Fable 5.1 水平、1M 上下文）攻坚复杂任务，Sonnet 5.5 作为更快、更低成本的补充承接日常。这篇教程讲清楚两者各自适合什么、怎样按任务切换、如何在质量和花费间取得平衡，以及在 Copilot/API 中如何管理访问。适合在多个 Claude 模型间选择、想兼顾能力与成本的开发者。",
    "tags": [
      "Claude Sonnet 5.5",
      "Claude Opus 5.5",
      "模型选型",
      "成本优化",
      "AI 编程"
    ],
    "featured": false,
    "intro": [
      "9 月 22 日 Opus 5.5 打头阵，9 月 28 日 Sonnet 5.5 跟进，Claude 5.5 家族在一周内补齐了“强”和“快省”两档。Opus 5.5 在多数任务上达到 Fable 5.1 水平、比 Opus 5 便宜 40%，默认 1M 上下文；Sonnet 5.5 则是它更快、更低成本的补充。",
      "模型多了，真正的问题是“这个任务该用哪个”。这篇教程给你一套可执行的选型方法：哪些任务值得 Opus、哪些交给 Sonnet、怎样验证切换后质量没有掉、花费是否真的降下来。读完你不必再纠结，也不会在简单任务上浪费额度。"
    ],
    "audience": [
      "在 Opus 和 Sonnet 之间反复切换、想明确选型标准的开发者",
      "想在保证质量的前提下降低模型花费的个人和团队",
      "需要为组织配置 Claude 模型访问策略的管理员"
    ],
    "format": [
      "全文按“家族梯度 → 选型标准 → 切换验证 → 成本平衡 → 访问管理 → 检查清单”组织",
      "给出具体判断和验证方法，不只是罗列模型参数"
    ],
    "roadmap": [
      "理清家族：Opus 5.5 与 Sonnet 5.5 的定位",
      "识别任务复杂度：哪些必须强模型",
      "建立默认策略：日常用 Sonnet，攻坚用 Opus",
      "验证质量：切换后结果是否仍达标",
      "核算成本：对比两类任务的花费",
      "在 Copilot/API 管理访问：模型策略配置",
      "处理长上下文：1M 窗口何时真正需要",
      "复盘固化：形成团队选型规范"
    ],
    "officialLinks": [
      {
        "label": "Claude Sonnet 5.5 launch（Release Notes）",
        "url": "https://support.claude.com/en/articles/12138966-release-notes",
        "note": "Sonnet 5.5 发布与家族说明"
      },
      {
        "label": "Claude Sonnet 5.5 in GitHub Copilot",
        "url": "https://github.blog/changelog/2026-09-28-claude-sonnet-5-5-in-github-copilot/",
        "note": "在 Copilot 中的可用性与访问管理"
      }
    ],
    "curatedLinks": [
      "Sonnet 5.5 是 Opus 5.5 更快、更低成本的补充，二者构成 5.5 家族梯度",
      "Opus 5.5 多数任务达 Fable 5.1 水平、比 Opus 5 便宜 40%、默认 1M 上下文",
      "模型已上线 API、Bedrock、AWS、GCP、Microsoft Foundry 和 GitHub Copilot",
      "Copilot Business/Enterprise 管理员通过模型策略管理访问"
    ],
    "downloadIdeas": [
      "做一张“任务复杂度 → Sonnet/Opus”选型速查表",
      "整理一份两模型成本与质量对比记录模板"
    ],
    "extraSections": [
      {
        "title": "一、家族两档怎么定位",
        "items": [
          "Opus 5.5：面向复杂架构、长时 agentic、大型代码库和长文档，默认 1M 上下文，能力最强",
          "Sonnet 5.5：作为更快、更低成本的补充，承接大多数常规开发和知识工作",
          "关系不是替代：Sonnet 负责高频日常，Opus 在 Sonnet 吃力时顶上",
          "参数以官方模型页为准：上下文窗口、输出上限、价格会直接影响选型"
        ]
      },
      {
        "title": "二、按任务复杂度选型",
        "items": [
          "用 Sonnet：单文件或少量文件改动、常规功能开发、明确的样板代码、一般问答和摘要",
          "用 Opus：跨多模块重构、复杂调试、需要全局理解大型代码库、长文档推理、多步且易跑偏的 agentic 任务",
          "判断信号：当 Sonnet 反复返工、漏掉跨文件影响、或在长任务中失焦时，升级到 Opus",
          "反向信号：Opus 在简单任务上“杀鸡用牛刀”，速度和花费都不划算，应降回 Sonnet"
        ]
      },
      {
        "title": "三、切换后如何验证质量",
        "items": [
          "用结果而非感觉判断：跑测试、构建，检查功能是否真正正确",
          "关注跨文件一致性：Sonnet 在大型改动中更易遗漏关联影响，重点核查",
          "设定返工阈值：如果某类任务用 Sonnet 经常返工，就把这类任务默认升到 Opus",
          "保留典型样本：记录同类任务在两个模型下的表现，作为后续选型依据"
        ]
      },
      {
        "title": "四、成本如何平衡",
        "items": [
          "默认 Sonnet 控总量：把高频、量大的日常任务放在更低成本档位",
          "Opus 用在刀刃上：只为真正需要强能力的任务付费，避免全程 Opus",
          "长上下文也计费：即使模型便宜，1M 上下文在多轮中反复计费仍可能很贵，按需使用",
          "定期复盘账单：看哪类任务花费最多，评估能否降级模型或拆分任务"
        ]
      },
      {
        "title": "五、访问与策略管理",
        "items": [
          "Copilot：Business/Enterprise 管理员在 Copilot 设置的模型策略中管理 Sonnet 5.5 访问",
          "API/云平台：通过 API、Bedrock、AWS、GCP、Microsoft Foundry 按组织需要开通",
          "团队默认值：可给团队设“默认 Sonnet、允许按需升级 Opus”的策略，兼顾成本与灵活性",
          "用量监控：配合用量指标跟踪各模型使用比例，验证选型策略是否被执行"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "家族定位清楚：知道 Opus/Sonnet 各自档位",
          "选型标准明确：按任务复杂度和返工信号切换",
          "默认策略合理：日常 Sonnet、攻坚 Opus",
          "质量已验证：测试/构建通过，跨文件影响已核查",
          "成本已核算：对比两类任务花费，长上下文按需使用",
          "访问策略配置：Copilot/API 中按组织需要开通",
          "典型样本留存：为团队选型提供依据",
          "账单定期复盘：高消耗任务持续优化"
        ]
      }
    ]
  },
  {
    "id": "copilot-app-local-sandbox-setup-guide",
    "title": "Copilot app 本地沙箱配置指南：文件、网络与凭证的最小权限设置",
    "date": "2026-09-23",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "GitHub Copilot app 9 月 23 日推出本地沙箱（public preview）：为本地仓库会话按项目限制文件系统、网络和凭证访问，且在操作系统无法执行策略时直接拒绝运行而非裸奔。这篇教程讲清楚沙箱的三类策略怎么配、怎样从最小权限开始逐步放开、如何验证沙箱真的生效，以及 public preview 的限制。适合让 Copilot Agent 在自己机器上跑命令、又担心误操作影响系统的开发者。",
    "tags": [
      "GitHub Copilot",
      "本地沙箱",
      "最小权限",
      "安全",
      "AI Agent"
    ],
    "featured": false,
    "intro": [
      "让 AI Agent 在你自己的电脑上执行命令，最大的顾虑是：它会不会误删文件、把数据发到奇怪的地址、或者动用你的 Git 凭证？9 月 23 日 GitHub 在 Copilot app 推出本地沙箱（public preview），给本地会话加上一层可按项目配置的隔离，把 Agent 能访问的文件、网络和凭证限制在你允许的范围内。",
      "这篇教程带你完整配置一遍：沙箱的三类策略分别是什么、怎样从最小权限开始、配置太严或太松怎么调整、如何确认沙箱真的在起作用，以及 fail closed 设计为什么重要。读完你能为自己的项目配一套既不影响正常工作、又能拦住误操作的沙箱策略。"
    ],
    "audience": [
      "让 Copilot Agent 在本地机器跑命令、担心误操作影响文件或系统的开发者",
      "想为不同项目设置不同访问边界（如限制只能碰项目目录）的用户",
      "对 AI Agent 本地隔离和最小权限机制感兴趣的学习者"
    ],
    "format": [
      "全文按“沙箱三类策略 → 开启方式 → 最小权限配置 → 验证生效 → 限制 → 检查清单”组织",
      "每步给出具体配置建议和验证动作，不只是翻译官方文档"
    ],
    "roadmap": [
      "理解本地沙箱作用：限制文件、网络、凭证，缩小误操作影响范围",
      "确认适用范围：本地仓库/工作树会话，不适用云沙箱和远程主机",
      "按项目开启：项目设置里打开 Sandbox new sessions，或会话内 /sandbox on",
      "配置文件系统策略：额外读写、只读、拒绝目录",
      "配置网络策略：外网和本地网络访问边界",
      "配置凭证策略：Git HTTPS 和 GitHub CLI 凭证",
      "从最小权限开始：先严格，按任务失败逐步放开",
      "验证沙箱生效：测试越界访问被拒，理解 fail closed"
    ],
    "officialLinks": [
      {
        "label": "Local sandboxing in the GitHub Copilot app",
        "url": "https://github.blog/changelog/2026-09-23-local-sandboxing-in-the-github-copilot-app/",
        "note": "官方公告，含三类策略和开启方式"
      },
      {
        "label": "Configuring local sandboxing（文档）",
        "url": "https://docs.github.com/",
        "note": "沙箱配置的详细参考，以官方文档为准"
      }
    ],
    "curatedLinks": [
      "沙箱默认关闭，需要在项目设置主动开启；只对新会话生效，已有会话要用 /sandbox on",
      "若操作系统无法执行所请求的策略，沙箱 shell 会报错而不是无沙箱运行（fail closed），不会悄悄裸奔",
      "企业托管策略可能让实际生效的策略比你设置的更严格，个人无法放宽",
      "本地沙箱不适用于云沙箱会话和远程主机会话；Copilot app 和 CLI 的沙箱分别配置"
    ],
    "downloadIdeas": [
      "做一张项目沙箱策略模板：文件目录白名单、网络边界、凭证需求",
      "整理一份“沙箱配置排错清单”：任务失败时如何判断是哪类策略拦截"
    ],
    "extraSections": [
      {
        "title": "一、沙箱的三类策略",
        "items": [
          "文件系统：可配置“额外读写目录”（项目目录之外但任务需要的）、“额外只读目录”（可读不可写）、“拒绝目录”（完全不可访问，如其他项目、密钥目录）",
          "网络：配置出站互联网访问（是否允许访问外网、允许哪些域名）和本地网络访问（是否允许访问局域网、localhost 服务）",
          "凭证：配置是否向会话提供 Git 凭证（用于认证的 HTTPS git 操作）和 GitHub CLI 凭证（gh 命令认证）",
          "关键理解：这些是会话启动时 app 请求的策略；企业托管设置可能让实际策略更严格，个人配置不能突破企业边界"
        ]
      },
      {
        "title": "二、开启方式",
        "items": [
          "项目级默认开启：打开 app 设置 → 选择项目 → 在 Sandbox 下打开 Sandbox new sessions，之后该项目的新会话默认在沙箱中",
          "单个会话临时开启：在活动的本地会话输入 /sandbox on，只改变当前会话，不改变项目默认",
          "生效时机：文件/网络/凭证设置的变更对新会话或会话重启后生效，已在运行的会话不会自动应用",
          "关闭方式：项目设置里关闭 Sandbox new sessions，或会话内 /sandbox off；关闭后会话将无沙箱运行，要确认风险"
        ]
      },
      {
        "title": "三、最小权限配置建议",
        "items": [
          "文件系统从“只允许项目目录”开始：默认只给项目根目录读写，任务报权限不足时再按需添加额外目录，不要一开始就给整个用户目录",
          "敏感目录显式拒绝：把 .ssh、其他项目目录、云凭证目录加入拒绝列表，即使 Agent 被诱导也访问不到",
          "网络默认最小：不需要联网的任务直接关闭外网；需要联网时尽量限定到必要域名（如包管理器、API 端点），本地网络按需开放",
          "凭证按需提供：只有需要 push 或调用 gh API 的任务才提供对应凭证，纯本地分析任务不提供，减少凭证被滥用风险",
          "逐步放开原则：每次因任务需要放开一类权限，放开后验证确实是必要的，避免一次性给过宽权限"
        ]
      },
      {
        "title": "四、怎样验证沙箱真的生效",
        "items": [
          "测试文件越界：让 Agent 尝试读取拒绝目录（如其他项目或 .ssh），应该被拒绝；如果能读到，说明沙箱未生效或配置有误",
          "测试网络边界：尝试访问未授权的外网地址或本地服务，应该被拦截；能访问则网络策略未生效",
          "测试凭证隔离：在未提供凭证的会话里执行需要认证的 git push 或 gh 命令，应该提示无凭证而非直接成功",
          "确认 fail closed：如果启动会话时报“操作系统无法执行策略”的错误，这是正常保护，不要为了跑通而关闭沙箱，应调整策略或排查系统支持情况"
        ]
      },
      {
        "title": "五、public preview 的限制",
        "items": [
          "功能处于 public preview，策略选项和行为可能调整，重要工作流不要完全依赖",
          "只适用于本地仓库和工作树会话，云沙箱会话、远程主机会话不适用",
          "依赖操作系统的隔离能力，不同系统能执行的策略粒度可能不同，无法执行时会 fail closed",
          "Copilot app 和 Copilot CLI 的沙箱设置是分开的，需要分别配置"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "确认会话类型：是本地仓库会话吗？云/远程会话不适用本地沙箱",
          "项目级开启：Sandbox new sessions 已打开，新会话默认受保护",
          "文件最小权限：只给项目目录，敏感目录显式拒绝",
          "网络最小边界：按任务需要开放，默认不联网或限定域名",
          "凭证按需提供：只有必要任务才给 Git/gh 凭证",
          "三类越界测试通过：文件、网络、凭证的越界访问都被拒绝",
          "遇到 fail closed 不关闭沙箱：调整策略或排查系统，而非裸奔",
          "定期回顾策略：项目演进后重新评估权限是否仍最小"
        ]
      }
    ]
  },
  {
    "id": "claude-opus-5-5-long-context-cost-guide",
    "title": "Claude Opus 5.5 上手指南：1M 长上下文、agentic 任务与成本优化",
    "date": "2026-09-22",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Anthropic 9 月 22 日发布 Claude Opus 5.5：5.5 家族首个模型，大多数任务达到 Fable 5.1 水平，比 Opus 5 便宜 40%，默认 1M token 上下文、最大 128k 输出，面向长时运行 agentic 任务。这篇教程讲清楚 Opus 5.5 适合什么场景、1M 上下文怎么用才划算、长输出如何分段验证、怎样和更便宜的模型搭配控制成本。适合想用顶级模型又在意花费的开发者。",
    "tags": [
      "Claude Opus",
      "长上下文",
      "成本优化",
      "agentic",
      "AI 编程"
    ],
    "featured": false,
    "intro": [
      "Claude Opus 5.5 是一次“能力不降、价格下探”的更新：官方称大多数任务达到 Fable 5.1 水平，运行成本比 Opus 5 低 40%，还默认带 1M token 上下文和最大 128k token 输出，专门面向长时运行的 agentic 编程和知识工作。",
      "这篇教程不讲参数罗列，而是讲清楚：什么任务值得用 Opus 5.5、1M 上下文应该装什么、长输入为什么仍可能很贵、128k 输出怎样安全使用，以及如何用模型搭配把成本控制住。读完你能判断哪些任务该切到 Opus 5.5，并建立一套长上下文和成本管理习惯。"
    ],
    "audience": [
      "需要理解大型代码库或长文档、被上下文窗口限制困扰的开发者",
      "跑长时运行 agentic 任务、想要强模型但在意花费的用户",
      "想理解长上下文的成本结构和模型搭配策略的学习者"
    ],
    "format": [
      "全文按“适用场景 → 1M 上下文用法 → 长输出验证 → 成本结构 → 模型搭配 → 检查清单”组织",
      "给出具体的使用和成本优化建议，不只是翻译发布说明"
    ],
    "roadmap": [
      "理解 Opus 5.5 定位：Fable 5.1 水平、比 Opus 5 便宜 40%、长时 agentic",
      "判断适用场景：大型代码库、长文档、多步 agentic、大改动生成",
      "用好 1M 上下文：该装什么、不该装什么",
      "理解长输入成本：上下文大不等于免费，按 token 计费",
      "安全使用 128k 输出：分段生成、逐段验证",
      "模型搭配控成本：简单任务用便宜模型，复杂任务才上 Opus",
      "对比验证：在真实任务上比较质量和花费再决定默认",
      "建立用量监控：关注长任务消耗，设置预算告警"
    ],
    "officialLinks": [
      {
        "label": "Claude Opus 5.5 launch（Release Notes）",
        "url": "https://support.claude.com/en/articles/12138966-release-notes",
        "note": "官方发布说明，含能力和价格对比"
      },
      {
        "label": "Claude on Vercel AI Gateway",
        "url": "https://vercel.com/changelog",
        "note": "Opus 5.5 在 AI Gateway 的能力（adaptive thinking、区域推理等）"
      }
    ],
    "curatedLinks": [
      "默认 1M token 上下文窗口、最大 128k token 输出，支持 adaptive thinking",
      "运行成本比 Opus 5 低 40%，但长输入仍按 token 计费，塞满 1M 上下文成本可能很高",
      "已上线 GitHub Copilot 和 Vercel AI Gateway，后者支持 fast mode、区域推理、max effort",
      "面向长时运行 agentic 任务，多线程/多步骤场景会更快达到使用上限，需要监控"
    ],
    "downloadIdeas": [
      "做一张“任务 → 推荐模型”对照表：Opus 5.5 / Sonnet / Haiku 按复杂度分配",
      "整理一份长上下文成本估算表：不同上下文长度的大致花费和优化建议"
    ],
    "extraSections": [
      {
        "title": "一、什么任务适合 Opus 5.5",
        "items": [
          "大型代码库理解：需要同时参考几十个文件、跨模块追踪调用关系时，1M 上下文能装下更多代码，减少遗漏",
          "长文档/规范分析：处理长篇技术文档、合同、规范书，需要全局理解和跨章节推理",
          "长时运行 agentic 任务：多步骤、需要持续规划和工具调用的任务，强模型更不容易跑偏",
          "大改动生成：需要一次性产出大量代码（如批量迁移、脚手架），128k 输出能覆盖更大改动",
          "不必用：单文件小改动、简单问答、样板代码——这些用更便宜的 Sonnet/Haiku 就够，用 Opus 是浪费"
        ]
      },
      {
        "title": "二、1M 上下文应该装什么",
        "items": [
          "装真正相关的内容：任务涉及的核心源码、接口定义、配置文件、相关文档，按相关度筛选，不要无脑全塞",
          "善用代码库检索：先用检索工具找到相关文件，再把结果放进上下文，比把整个仓库塞进去更省、更聚焦",
          "避免重复和冗余：重复的日志、生成的依赖文件（node_modules）、无关历史不应占用上下文",
          "关键信息单独持久化：凭证、精确参数、重要决策不要只存在上下文里，应写入文件或笔记，避免长对话后丢失",
          "记住上下文是按 token 计费的：1M 是“能装”的上限，不是“建议装”的量，装得越多每次请求越贵"
        ]
      },
      {
        "title": "三、长输入的成本结构",
        "items": [
          "输入 token 计费：每次请求都会对上下文中的全部内容计费，长上下文在多轮对话中会反复计费，成本累积很快",
          "缓存能降低成本：对重复使用的长上下文，使用 prompt caching 可降低重复部分的费用，长文档场景值得配置",
          "及时压缩：对话变长后，用 Messages API 的按需压缩（compaction）或 Claude Code 的 summarize 功能把旧内容摘要化，减少持续计费",
          "成本对比：虽然比 Opus 5 便宜 40%，但如果上下文长度是原来的几十倍，总成本仍可能更高，便宜不等于可以不看用量"
        ]
      },
      {
        "title": "四、安全使用 128k 输出",
        "items": [
          "分段生成更可控：超大改动建议分模块/分文件生成，每段验证后再继续，比一次生成几万 token 更易发现问题",
          "逐段验证：每段输出检查逻辑、接口一致性、是否引入错误，不要等全部生成完才发现早期就跑偏",
          "警惕“看起来合理”的大段代码：长输出中模型可能编造不存在的 API 或前后不一致，要对照真实依赖核实",
          "生成后跑测试：大改动必须靠测试和构建验证，不能以“模型写得很完整”作为质量依据"
        ]
      },
      {
        "title": "五、模型搭配控制成本",
        "items": [
          "按任务复杂度分层：简单补全/样板用 Haiku，常规开发用 Sonnet，复杂架构/长 agentic 才用 Opus 5.5",
          "用便宜模型做初筛：代码检索、文档摘要、格式处理等预处理用小模型，把需要深度推理的部分交给 Opus",
          "Copilot 档位配合：在 Copilot 里日常用 efficiency/balance，遇到复杂任务再切 intelligence（对应强模型）",
          "定期复盘用量：看哪些任务消耗最大，评估是否可以用更便宜模型或拆分任务，而不是一味升级模型"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "任务复杂度匹配：是大型代码库/长文档/长 agentic 吗？简单任务用便宜模型",
          "上下文内容筛选：只装相关核心文件，用检索定位而非全塞",
          "长输入成本预估：评估上下文长度和多轮计费，配置缓存和压缩",
          "关键信息持久化：凭证和决策单独保存，不依赖长上下文",
          "长输出分段：分模块生成、逐段验证、跑测试",
          "模型分层搭配：Haiku/Sonnet/Opus 按任务分配",
          "真实任务对比：比较质量与花费后再设为默认",
          "用量监控：设置预算告警，定期复盘高消耗任务"
        ]
      }
    ]
  },
  {
    "id": "cloudflare-worker-previews-parallel-workflow-guide",
    "title": "Cloudflare Worker Previews 并行预览工作流：让 Agent 的每次改动都安全验证",
    "date": "2026-09-22",
    "category": "云端部署",
    "readTime": "9 分钟",
    "excerpt": "Cloudflare 9 月 22 日推出 Worker Previews：每个分支都有独立的 URL、配置、状态和可观测性，开发者和 AI Agent 能并行测试多个改动而不影响生产。这篇教程讲清楚 Worker Previews 的隔离机制、怎样配合 Agent 多分支工作流、预览与生产环境差异如何核对，以及合并前的验证清单。适合用 AI Agent 并行开发、希望每个改动都有独立预览地址的开发者。",
    "tags": [
      "Cloudflare Workers",
      "预览环境",
      "AI Agent",
      "并行开发",
      "持续部署"
    ],
    "featured": false,
    "intro": [
      "AI Agent 可以同时在多个分支上改不同功能，但如果没有独立的验证环境，这些改动要么互相污染、要么只能在本地猜效果、要么冒着风险直接碰生产。9 月 22 日 Cloudflare 推出 Worker Previews，让每个分支都拥有独立的 URL、配置、状态和监控，改动可以并行验证、互不影响。",
      "这篇教程带你把 Worker Previews 用进 Agent 工作流：预览环境隔离了什么、怎样为每个分支生成预览、如何核对预览与生产的环境差异、合并前要验证哪些内容。读完你能让 Agent 的每次改动都有可访问、可验证的预览地址，把“合并后才发现问题”变成“合并前就确认无误”。"
    ],
    "audience": [
      "用 AI Agent 并行开发多个功能、需要独立验证环境的开发者",
      "想为每个分支提供可访问预览地址、方便团队评审的用户",
      "对隔离预览环境和持续部署工作流感兴趣的学习者"
    ],
    "format": [
      "全文按“隔离机制 → 生成预览 → Agent 工作流 → 环境差异核对 → 合并验证 → 检查清单”组织",
      "给出具体操作和验证要点，不只是翻译公告"
    ],
    "roadmap": [
      "理解 Worker Previews：分支各自独立 URL、配置、状态、可观测性",
      "确认前提：项目接入 Workers 构建/部署，分支推送触发预览",
      "为分支生成预览：推送分支或让 Agent 创建分支后自动获得地址",
      "配合 Agent 并行：多个 Agent 在不同分支干活，各自预览独立",
      "核对环境差异：预览的环境变量、绑定、数据与生产的区别",
      "在预览中验证：功能、边界情况、性能和日志",
      "评审与合并：基于预览地址评审，确认后合并触发生产部署",
      "清理预览：合并/删除分支后清理不再需要的预览环境"
    ],
    "officialLinks": [
      {
        "label": "Introducing Worker Previews",
        "url": "https://blog.cloudflare.com/",
        "note": "官方公告，含隔离预览环境机制"
      },
      {
        "label": "Cloudflare Workers 文档",
        "url": "https://developers.cloudflare.com/workers/",
        "note": "预览部署和分支配置参考"
      }
    ],
    "curatedLinks": [
      "每个分支有独立 URL、配置、状态和可观测性，预览之间以及与生产之间相互隔离",
      "适合 Agent 在不同分支并行修改、分别验证，不会互相污染或影响生产",
      "预览环境可能使用不同的环境变量和绑定（如测试数据库），验证前要确认与生产的差异",
      "配合 Workers Builds，推送分支可自动构建预览，合并到生产分支才部署生产"
    ],
    "downloadIdeas": [
      "做一份“预览环境验证清单”：功能、边界、环境变量、数据隔离",
      "整理一份 Agent 多分支 + 预览的标准工作流图"
    ],
    "extraSections": [
      {
        "title": "一、Worker Previews 隔离了什么",
        "items": [
          "独立 URL：每个分支有专属预览地址，可直接访问、分享给团队评审，不需要本地运行",
          "独立配置：预览可以有自己的环境变量和绑定，与生产和其他分支隔离，改配置不影响别人",
          "独立状态：预览使用独立的数据状态（如测试 KV/D1/R2），测试产生的数据不会污染生产",
          "独立可观测性：每个预览有自己的日志和监控，定位问题时能区分是哪个分支的改动"
        ]
      },
      {
        "title": "二、怎样生成预览",
        "items": [
          "接入构建部署：项目配置 Workers Builds 后，推送到非生产分支可自动构建并生成预览",
          "获取预览地址：分支构建完成后得到该分支的预览 URL，通常在 PR 或构建状态中可找到",
          "Agent 创建分支：让 Agent 为每个功能创建独立分支并推送，自动获得对应预览，无需手动部署",
          "更新预览：分支继续推送会刷新对应预览，始终反映该分支的最新改动"
        ]
      },
      {
        "title": "三、配合 Agent 并行工作流",
        "items": [
          "一个功能一个分支：让 Agent 为每个任务创建独立分支，避免多个功能混在一个分支难以验证",
          "并行验证：多个 Agent 同时改不同功能时，各自预览独立，你可以逐个打开地址验证，互不干扰",
          "分别评审：把预览地址贴进 PR 或评审文档，评审者直接体验改动效果，而不只是看代码",
          "控制并行数量：虽然可以并行，但预览环境和 Agent 都消耗资源，按团队能力控制同时进行的任务数"
        ]
      },
      {
        "title": "四、核对预览与生产的环境差异",
        "items": [
          "环境变量：确认预览使用的 API 端点、密钥、功能开关是什么，避免预览连到生产服务造成误操作",
          "数据绑定：预览应使用测试数据库/存储，确认不会读写生产数据；测试数据要能代表真实场景",
          "依赖一致性：预览的依赖版本、运行时配置应与生产一致，否则可能“预览正常、生产报错”",
          "差异记录：把预览与生产的已知差异（如测试数据、限流关闭）记录下来，验证时纳入考虑"
        ]
      },
      {
        "title": "五、合并前验证清单",
        "items": [
          "功能验证：在预览地址完整走一遍核心功能流程，确认主路径正常",
          "边界情况：测试异常输入、空数据、权限不足等边界，不只是验证理想路径",
          "日志检查：查看预览日志确认无报错、警告或异常外部调用",
          "数据隔离确认：确认测试没有写入生产数据、没有使用真实凭证做危险操作",
          "性能基线：关键改动在预览做基本性能检查，确认没有明显退化",
          "环境差异复核：确认所有预览与生产的差异都已评估，合并后生产能正常运行",
          "合并后验证：合并触发生产部署后，在生产环境再做一次冒烟检查"
        ]
      },
      {
        "title": "六、预览环境清理",
        "items": [
          "合并后清理：分支合并后，对应的预览环境如不再需要应清理，避免残留测试环境和数据",
          "删除分支联动：删除已废弃分支时，确认相关预览和资源一并处理",
          "定期审计：定期检查是否有长期遗留的预览环境占用资源或包含敏感测试数据",
          "测试数据处理：预览环境的测试数据在清理时一并删除，避免残留"
        ]
      }
    ]
  },
  {
    "id": "claude-projects-multi-thread-collaboration-guide",
    "title": "Claude Projects 多线程协作入门：设定目标、并行线程与共享记忆",
    "date": "2026-09-17",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Claude Code 9 月 17 日推出重新设计的 Projects（beta）：不再是文件夹，而是一个由 coordinator 调度多个并行 thread 的对话式项目。这篇教程讲清楚 Projects 适合什么任务、怎样设定目标和上下文、并行线程如何分工、共享记忆和文件库怎么用，以及 beta 阶段的限制和上线前的检查清单。适合已经在用 Claude Code、想把多仓库多任务交给 AI 并行处理的开发者。",
    "tags": [
      "Claude Code",
      "Projects",
      "多线程",
      "AI Agent",
      "并行协作"
    ],
    "featured": false,
    "intro": [
      "过去用 Claude Code 做一个涉及多个仓库或多组改动的任务，你需要自己拆分工作、分别开会话、手动交接结果、最后再拼到一起。9 月 17 日 Anthropic 在 Claude Code 推出重新设计的 Projects（beta），把这个流程变成：你描述目标，Claude 自动规划、拆分、并行执行、审查并汇总。",
      "这篇教程不讲概念堆砌，而是带你走一遍从创建项目到拿到结果的完整流程，重点讲清楚哪些任务适合用 Projects、并行线程的分工逻辑、共享记忆和文件库的实际用法，以及 beta 阶段必须注意的限制和成本。读完你能判断自己的任务该不该用 Projects，并知道怎样设置才能让结果可控。"
    ],
    "audience": [
      "已经在用 Claude Code、经常同时处理多个仓库或多组改动的开发者",
      "想把重复性的迁移、测试、PR 批量任务交给 AI 并行执行的团队成员",
      "对 AI Agent 多线程协作机制感兴趣、想理解 coordinator 和 thread 如何分工的学习者"
    ],
    "format": [
      "全文按“适用场景 → 创建项目 → 并行线程 → 共享记忆 → 限制与成本 → 检查清单”组织",
      "每一步都给出具体操作和验证要点，不只是翻译官方文档"
    ],
    "roadmap": [
      "判断任务是否适合 Projects：多仓库、多组改动、可并行、有明确目标",
      "创建项目：设定目标、选择仓库/上下文、配置云环境和模型",
      "理解 coordinator 和 thread：coordinator 调度，thread 在独立分支干活",
      "监控和引导：在主对话看进度，深入单个 thread 调整细节",
      "利用共享记忆和文件库：让跨线程的决策和产物可复用",
      "处理合并冲突：多个 thread 改同一代码时按 PR 冲突处理",
      "审查结果并合并：检查每个 thread 的 PR，按依赖顺序合并",
      "复盘成本和限制：beta 阶段的额度消耗、云端运行、本地运行即将推出"
    ],
    "officialLinks": [
      {
        "label": "Projects redesigned: from folder to conversation",
        "url": "https://claude.com/blog/projects-redesigned",
        "note": "官方公告，含 beta 开放范围和 threads/coordinator 机制说明"
      },
      {
        "label": "Claude Code 文档",
        "url": "https://code.claude.com/docs",
        "note": "Projects 的具体操作和配置参考"
      }
    ],
    "curatedLinks": [
      "并行线程越多消耗额度越快，项目设置里可分别指定 coordinator 和 worker thread 的模型与 effort 级别",
      "每个 thread 是独立的 Claude Code 云会话，在自己的分支和仓库副本上工作，不会直接污染主分支",
      "线程目前在云端运行，本地运行（使用你本地工具和代码、在你网络后）即将推出",
      "beta 目前面向部分 Pro/Max 云会话用户且无现有 projects，可加入 waitlist；Team/Enterprise 后续支持"
    ],
    "downloadIdeas": [
      "做一个 Projects 使用检查清单：任务适用性、目标设定、线程数、模型档位、合并顺序",
      "整理一份“哪些任务不该用 Projects”清单：单仓库小改动、需要实时交互调试、敏感代码不允许云端"
    ],
    "extraSections": [
      {
        "title": "一、什么样的任务适合 Projects",
        "items": [
          "多仓库联动：比如同时改 API、web、mobile 三个仓库来废弃一个旧端点，每个仓库一个 thread 并行迁移",
          "可并行的批量任务：比如给多个服务加同一类配置、批量跑测试并开 PR，thread 之间互不依赖",
          "有明确完成标准的目标：比如“把 checkout p75 延迟降到 X 以下”，Claude 可以 profiling、优化、测试循环推进",
          "不适合：单文件小改动（直接普通会话更快）、需要你实时盯着每一步调试的任务、代码不允许离开本地的敏感项目"
        ]
      },
      {
        "title": "二、创建项目的关键设置",
        "items": [
          "目标要具体可衡量：不要写“优化性能”，写“把 checkout 接口 p75 从 800ms 降到 500ms 以下，不改变 API 契约”",
          "上下文选择准确：只连需要的仓库和文档，过多上下文会增加 token 消耗并可能让 Claude 分心",
          "云环境配置：可配置 connectors、plugins、instructions，这些会被所有 thread 共享，提前配好能减少重复设置",
          "模型和 effort：coordinator 用较强模型做规划和审查，worker thread 可根据任务复杂度选，项目设置里可分别指定"
        ]
      },
      {
        "title": "三、并行线程怎样分工和监控",
        "items": [
          "Claude 会自动建议可以立即开始的工作，你可以确认或调整分工，也可以在主对话随时追加新需求",
          "主项目对话显示整体进度和 coordinator 的汇总，想深入细节就点进单个 thread 看具体执行过程",
          "每个 thread 可以进一步用 subagents、loops、workflows 拆分自己的任务，大任务能更快完成",
          "thread 之间如果改了同一处代码，重叠会像普通 PR 一样产生合并冲突，需要你或 Claude 解决，不要假设并行就一定无冲突"
        ]
      },
      {
        "title": "四、共享记忆和文件库",
        "items": [
          "所有 thread 共享一份项目记忆：Claude 会记住发布时间改到周五、为什么砍掉某个功能、改 billing 前要找谁确认",
          "记忆是逐步积累的，项目跑越久 Claude 越了解项目细节，减少了你每次重复交代背景的负担",
          "文件库收集你添加的文件和 Claude 产生的产物，新工作可以基于过去的产物继续，不用从头找材料",
          "注意：记忆是 AI 的理解摘要，关键决策和精确参数建议你自己也记录一份，不要完全依赖记忆不丢失"
        ]
      },
      {
        "title": "五、beta 阶段的限制和成本",
        "items": [
          "额度消耗：Projects 可以同时跑多个 thread，每个都是完整 Claude Code 会话，会比单会话更快达到使用上限",
          "运行位置：目前 thread 在云端运行，意味着代码会在云环境处理；本地运行（用你本地工具和网络）即将推出",
          "开放范围：beta 目前面向部分 Pro/Max 云会话用户，且要求没有现有 projects；Team/Enterprise 计划后续支持",
          "行为可能变化：beta 功能的接口和行为可能调整，重要项目不要完全依赖 beta 功能作为唯一工作流"
        ]
      },
      {
        "title": "六、上线前检查清单",
        "items": [
          "任务适用性确认：是多仓库/可并行/有明确目标吗？单仓库小改动直接用普通会话",
          "目标具体可衡量：有明确的完成标准和不改变的约束（如 API 契约、性能基线）",
          "上下文最小化：只连需要的仓库和文档，避免无关上下文增加消耗和干扰",
          "模型档位合理：coordinator 用强模型，worker 按任务复杂度选，定期检查项目级用量",
          "合并顺序明确：多个 PR 之间有依赖时，先合底层再合上层，不要一次性全合并",
          "敏感代码评估：代码不允许离开本地吗？如果是，等本地运行推出后再用",
          "结果人工审查：每个 thread 的 PR 都要自己过一遍，AI 并行执行不等于 AI 对结果负责"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-auto-model-selection-cost-guide",
    "title": "Copilot 自动模型选择三档配置与成本控制指南：efficiency / balance / intelligence 怎么选",
    "date": "2026-09-17",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 更新 Copilot 自动模型选择，新增 efficiency（效率优先）、balance（平衡）、intelligence（智能优先）三个档位，把“系统在省钱还是在追求质量”这个黑盒显性化了。这篇教程讲清楚三档的适用场景、怎样按项目和任务类型设置默认档、如何结合用量报告做成本优化，以及新手常见的“全用最强档”误区。适合用 Copilot 做日常编码、想在质量和花费之间找平衡的开发者和小团队。",
    "tags": [
      "GitHub Copilot",
      "模型选择",
      "成本控制",
      "AI 编程",
      "效率工具"
    ],
    "featured": false,
    "intro": [
      "用 Copilot 自动选模型时，很多人有个疑问：系统到底是在给我用最强的模型保证质量，还是在挑便宜的模型省额度？GitHub 这次更新把这个权衡显性化了——自动模型选择新增 efficiency、balance、intelligence 三个档位，你选档位，系统在档内自动路由。",
      "这篇教程不讲参数翻译，而是讲清楚三档分别适合什么任务、怎样按项目类型设置默认档、如何用量报告验证实际路由是否符合预期，以及怎样避免“全用 intelligence 导致花费飙升”或“全用 efficiency 导致复杂任务质量不足”的极端。读完你能给自己的常用任务匹配合理档位，并建立一套成本监控习惯。"
    ],
    "audience": [
      "日常用 Copilot 编码、想在质量和花费之间找平衡的个人开发者",
      "管理团队 Copilot 用量、需要设定档位规范和预算的技术负责人",
      "对 AI 编程工具的模型路由和成本优化机制感兴趣的学习者"
    ],
    "format": [
      "全文按“三档区别 → 按任务匹配 → 项目级设置 → 用量监控 → 常见误区 → 检查清单”组织",
      "给出具体的档位选择建议和成本优化动作，不只是概念解释"
    ],
    "roadmap": [
      "理解三档区别：efficiency 省额度、balance 均衡、intelligence 保质量",
      "按任务类型匹配档位：简单补全、常规开发、复杂重构分别用什么",
      "设置项目级默认档：不同项目的复杂度和预算不同，不要全局一刀切",
      "查看用量报告：确认实际路由的模型和消耗是否符合预期",
      "结合预算增加请求：额度用完时的自助申请和审批流程",
      "避免常见误区：全用最强档、频繁切换档、不看用量",
      "建立成本监控习惯：定期回顾、按项目调整、设定预警"
    ],
    "officialLinks": [
      {
        "label": "Configure cost and quality in Copilot auto model selection",
        "url": "https://github.blog/search/copilot/",
        "note": "官方公告，三档自动模型选择说明"
      },
      {
        "label": "Copilot budget increase requests GA",
        "url": "https://github.blog/changelog/2026-09-16-copilot-budget-increase-requests-are-generally-available/",
        "note": "额度用完时的自助增加预算流程"
      }
    ],
    "curatedLinks": [
      "三档是“偏好”而非“固定模型”：系统在你选的档内自动路由到合适模型，具体用哪个模型可能随时间变化",
      "efficiency 适合日常简单补全和样板代码，intelligence 适合复杂重构、架构设计和疑难调试，balance 是中间默认",
      "档位可以按项目设置，不需要全局统一：个人项目用 efficiency 省额度，客户项目用 intelligence 保质量",
      "usage-based billing 的 Business/Enterprise 用户额度用完可自助申请增加预算，管理员批准后立即恢复，不用等账单周期"
    ],
    "downloadIdeas": [
      "做一张“任务类型 → 推荐档位”速查表，贴在编辑器旁边",
      "整理一份团队 Copilot 用量周报模板：各项目消耗、档位分布、异常预警"
    ],
    "extraSections": [
      {
        "title": "一、三档的核心区别",
        "items": [
          "efficiency（效率优先）：优先选响应快、成本低的模型，适合日常补全、写样板代码、简单函数实现，质量够用但复杂任务可能不够深入",
          "balance（平衡）：在成本和质量之间取中间，是大多数常规开发任务的默认选择，系统会根据任务复杂度在档内动态调整",
          "intelligence（智能优先）：优先选能力最强的模型，适合复杂重构、架构设计、疑难 bug 调试、跨文件大改动，质量最高但花费也最大",
          "关键理解：档位是偏好不是固定模型，系统在档内自动路由，你不需要关心具体用了哪个模型，只需要选对档位方向"
        ]
      },
      {
        "title": "二、按任务类型匹配档位",
        "items": [
          "简单补全/样板代码：写 getter/setter、组件模板、重复配置 → efficiency，省额度且质量足够",
          "常规功能开发：写业务逻辑、CRUD、常规工具函数 → balance，默认选择，质量和花费均衡",
          "复杂重构/架构设计：改核心模块、设计接口、跨文件大改动 → intelligence，保证方案质量",
          "疑难调试：排查偶发 bug、性能问题、复杂错误 → intelligence，强模型的推理能力更可能找到根因",
          "代码审查：可以用 Copilot code review 的级别设置（Lite/标准），和模型档位是两个维度，配合使用"
        ]
      },
      {
        "title": "三、项目级设置和切换策略",
        "items": [
          "不要全局一刀切：个人学习项目可以全用 efficiency，客户交付项目建议 intelligence，内部工具用 balance",
          "按项目设默认档：在 Copilot 设置里为不同仓库/项目指定默认档位，打开项目自动用对应档位",
          "临时切换：遇到复杂任务时临时切到 intelligence，完成后切回默认档，不要长期停在最强档",
          "团队规范：如果是团队使用，建议制定档位使用规范（如生产代码必须 intelligence、原型可以 efficiency），避免个人随意选择导致质量不一致"
        ]
      },
      {
        "title": "四、用量监控和成本优化",
        "items": [
          "定期看 Copilot 用量报告：关注各项目的消耗分布、实际路由的模型、是否有异常高消耗",
          "识别高消耗任务：长时运行的 Agent、多轮代码审查、大文件上下文是消耗大户，考虑用更省档位或拆分任务",
          "设置预算预警：Business/Enterprise 用户可配置花费预算和邮件告警，超支时及时收到通知",
          "额度用完的处理：usage-based billing 用户可在 Copilot 里自助提交预算增加请求，管理员批准后立即恢复，不用等下个周期",
          "成本优化不是一味降档：关键任务用 intelligence 虽然单次贵，但如果能减少返工和 bug，总成本可能更低"
        ]
      },
      {
        "title": "五、常见误区",
        "items": [
          "误区一：全用 intelligence 就是最好——日常简单任务用最强档是浪费，花费会显著增加且质量提升不明显",
          "误区二：全用 efficiency 最省钱——复杂任务用弱模型可能产出低质量代码，返工成本远超省下的额度",
          "误区三：频繁切换档位——档位切换有 overhead，建议按项目设默认档，只在遇到明显复杂/简单任务时临时调整",
          "误区四：不看用量报告——选了档位不代表实际路由符合预期，定期检查才能发现异常消耗和路由偏差"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "理解三档区别：efficiency 省、balance 均衡、intelligence 强",
          "按项目设默认档：个人项目 efficiency、内部工具 balance、交付项目 intelligence",
          "临时切换策略：复杂任务临时升档，完成后切回默认",
          "定期看用量报告：每周/每月检查消耗分布和实际路由",
          "设置预算预警：配置花费上限和邮件告警",
          "团队有档位规范：生产代码和原型代码用不同档位，质量一致",
          "成本优化有依据：降档前确认任务确实简单，不要为了省钱牺牲关键任务质量"
        ]
      }
    ]
  },
  {
    "id": "codex-cli-0155-voice-touchid-mcp-guide",
    "title": "Codex CLI 0.155 新功能上手：语音对话与 Touch ID MCP 安全验证",
    "date": "2026-09-17",
    "category": "AI 终端",
    "readTime": "9 分钟",
    "excerpt": "OpenAI Codex CLI 0.155.0 带来三个值得关注的新能力：实验性 /voice 语音对话（实时转写+麦克风控制）、状态栏实时推理摘要和完成时间戳、Mac 上用 Touch ID（Secure Enclave 签名）验证 MCP 请求。这篇教程讲清楚每个功能怎么开启、适合什么场景、有什么限制，以及升级前的兼容性检查。适合用 Codex CLI 做终端编码、想体验语音输入和更安全 MCP 验证的开发者。",
    "tags": [
      "Codex CLI",
      "OpenAI",
      "语音对话",
      "Touch ID",
      "MCP",
      "AI 终端"
    ],
    "featured": false,
    "intro": [
      "Codex CLI 0.155.0 是一次体验导向的更新：语音对话让你可以不用键盘口述需求，Touch ID 验证 MCP 把“每次弹窗确认”变成“手指一按就过”，状态栏实时推理摘要让长时运行的任务不再是黑盒。这三个功能看似零散，但都指向同一个方向——让终端 Agent 的日常使用更顺手、更安全、更可观测。",
      "这篇教程带你逐个上手：/voice 怎么开启、语音输入适合什么场景、Touch ID MCP 验证的安全原理是什么、实时推理摘要怎么帮你监控长任务，以及升级 0.155 前需要检查哪些兼容性。读完你能判断哪些功能值得立即开启、哪些需要等稳定后再用，并知道怎样安全地体验实验性功能。"
    ],
    "audience": [
      "用 Codex CLI 做日常终端编码、想体验语音输入的开发者",
      "Mac 用户、对 MCP 工具调用的安全验证感兴趣的开发者",
      "经常跑长时 Agent 任务、想更好监控执行进度的用户"
    ],
    "format": [
      "全文按“升级检查 → /voice 语音对话 → Touch ID MCP → 实时推理摘要 → 其他改进 → 检查清单”组织",
      "每个功能讲清楚开启方法、适用场景、限制条件，不只是列更新日志"
    ],
    "roadmap": [
      "升级前兼容性检查：旧命令依赖、配置文件、MCP 服务器",
      "升级到 0.155.0 并验证版本",
      "开启 /experimental 模式，体验 /voice 语音对话",
      "在支持的 Mac 上启用 Touch ID MCP 验证",
      "利用状态栏实时推理摘要监控长任务",
      "了解 agents 概览的任务管理和 worktree 所有权改进",
      "评估哪些功能日常使用、哪些等稳定后再开启"
    ],
    "officialLinks": [
      {
        "label": "Codex CLI 0.155.0 更新说明（AICoder）",
        "url": "https://aicoder.com/news/news-20260918-codex-cli-0155-voice",
        "note": "第三方整理的 0.155.0 新功能要点，含 PR 编号"
      },
      {
        "label": "Codex CLI GitHub Releases",
        "url": "https://github.com/openai/codex/releases",
        "note": "官方发布页，以官方 changelog 为准"
      }
    ],
    "curatedLinks": [
      "/voice 是实验性功能，需要先输入 /experimental 开启实验模式，且只在支持的构建上可用，可能不稳定",
      "Touch ID MCP 验证只在支持 Secure Enclave 的 Mac 上可用，Windows/Linux 用户仍用常规确认方式",
      "实时推理摘要显示在状态栏，长时运行任务能看到当前在想什么和每轮完成时间，不用盯着完整输出",
      "agents 概览新增任务隐藏、归档和删除，worktree 所有权改进让多任务并行更清晰"
    ],
    "downloadIdeas": [
      "做一份 Codex CLI 实验性功能开启/关闭速查表",
      "整理一份 MCP 安全验证对比：常规确认 vs Touch ID vs 自动批准的适用场景"
    ],
    "extraSections": [
      {
        "title": "一、升级前兼容性检查",
        "items": [
          "检查脚本是否依赖旧命令：0.154 移除了 codex mcp-server，0.155 继续清理旧入口，全局搜索一下脚本里是否有已废弃命令",
          "备份配置文件：升级前备份 ~/.codex 目录下的配置和 MCP 设置，出问题可以回滚",
          "验证 MCP 服务器兼容性：升级后逐个测试常用 MCP 服务器是否正常连接，特别是自定义 MCP",
          "在非关键项目先验证：不要直接在主力项目升级，先在一个测试项目确认所有功能正常再推广"
        ]
      },
      {
        "title": "二、/voice 语音对话上手",
        "items": [
          "开启方式：先输入 /experimental 开启实验模式，然后输入 /voice 启动语音对话，界面会显示语音条和实时转写",
          "适用场景：边走边想方案、口述需求和设计思路、不方便打字时（如在看纸质笔记）、快速记录想法让 Codex 整理",
          "不适用场景：需要精确输入代码或命令时（语音识别容易出错）、安静的办公环境（会打扰同事）、需要反复修改的复杂指令",
          "限制：实验性功能，识别准确率和稳定性可能不足；只在支持的构建上可用；麦克风权限需要授权；建议语音输入后看一眼转写文本再确认执行"
        ]
      },
      {
        "title": "三、Touch ID MCP 安全验证",
        "items": [
          "原理：在支持 Secure Enclave 的 Mac 上，MCP 请求可以用 Touch ID 验证，验证由 Secure Enclave 签名，比纯密码确认更安全且更快捷",
          "适用场景：频繁调用 MCP 工具但又不想全部自动批准的场景——手指一按就过，既保证每次敏感操作有确认，又不打断工作流",
          "安全考量：Touch ID 验证是“你在场”的证明，比自动批准安全；但如果别人能解锁你的 Mac，也能通过验证，所以 Mac 本身的锁屏安全仍然重要",
          "限制：只在支持的 Mac 上可用，Windows/Linux 没有这个功能；不是所有 MCP 请求都支持 Touch ID，具体取决于请求类型和配置"
        ]
      },
      {
        "title": "四、实时推理摘要和任务监控",
        "items": [
          "状态栏显示：Codex 在思考时，状态栏会显示实时推理摘要，告诉你当前在分析什么、打算做什么，长任务不再是黑盒",
          "完成时间戳：每轮任务完成后显示时间戳，方便你评估任务耗时、识别哪些步骤特别慢",
          "适用场景：跑长时重构、批量测试、多文件改动时，不用盯着完整输出滚动，看状态栏摘要就知道进度",
          "使用建议：如果状态栏摘要显示 Codex 在某个步骤卡住或反复尝试，可以及时中断并调整指令，不要等它自己绕出来"
        ]
      },
      {
        "title": "五、其他值得注意的改进",
        "items": [
          "agents 概览任务管理：可以隐藏、归档、删除任务，任务列表更整洁，不再被已完成的旧任务占满",
          "worktree 所有权改进：多个 Agent 任务在不同 worktree 并行时，所有权管理更清晰，减少任务间互相干扰",
          "守护进程更新改进：codex app-server daemon update 更新独立安装并重启，更新流程更可靠",
          "Windows 隐藏临时控制台：CLI 启动辅助进程时不再弹出临时控制台窗口，Windows 用户体验更干净"
        ]
      },
      {
        "title": "六、检查清单",
        "items": [
          "升级前检查：旧命令依赖、配置备份、MCP 兼容性、非关键项目先验证",
          "/voice 使用：先 /experimental 开启，语音输入后检查转写文本，复杂指令仍用键盘",
          "Touch ID MCP：确认 Mac 支持 Secure Enclave，敏感 MCP 调用用 Touch ID 而非自动批准",
          "实时摘要：长任务看状态栏监控进度，发现卡住及时中断调整",
          "任务管理：定期归档/删除已完成任务，保持 agents 概览整洁",
          "实验性功能评估：/voice 等实验功能可能不稳定，重要任务不要完全依赖",
          "回滚准备：保留旧版本安装包和配置备份，出问题能快速回滚"
        ]
      }
    ]
  },
  {
    "id": "claude-code-deny-rules-security-audit-guide",
    "title": "Claude Code 权限规则配置与安全自查指南：deny 为什么会失效，怎样确认保护真的生效",
    "date": "2026-09-12",
    "category": "AI 终端",
    "readTime": "11 分钟",
    "excerpt": "Claude Code 2.1.268 在 9 月 12 日修复了两类 deny/ask 权限规则被静默绕过的问题：作用于符号链接目录的规则在按真实路径访问时失效，以及一行命令里混入 env -C、eval 等无法静态分析的片段时同条 Read/Edit 规则不生效；同期还堵住了 ${VAR} 密钥被打印到屏幕的泄露。这篇指南带你理解 Claude Code 权限规则的匹配顺序，把 .env、密钥和系统目录真正保护起来，并给出一套升级后逐条验证规则是否生效的自查清单。",
    "tags": [
      "Claude Code",
      "权限安全",
      "终端 Agent"
    ],
    "featured": false,
    "intro": [
      "很多人用 Claude Code 时都会写 deny 规则，比如“不许读 .env”“不许改系统目录”，以为写了就安全。但 2.1.268 修复的问题说明，权限规则不是写上就一定生效：当目标路径是符号链接、或者命令行里夹带了权限检查器分析不了的片段时，你以为锁上的门其实一直开着。这类问题最危险的地方在于它不报错、不提示，Agent 照常运行，直到某次真的读到了密钥才暴露。",
      "这篇教程不只是告诉你“升级到最新版”，更重要的是建立一套可复现的验证方法：写完每条 deny 规则后，用一个明确的探针动作去试，确认它确实被拦下。权限安全的核心不是配置写得多全，而是每一条关键规则都经过“预期被拦、实际也被拦”的验证。无论你用 Claude Code、Codex 还是其他终端 Agent，这套思路都通用。"
    ],
    "audience": [
      "在 Claude Code 中配置过 settings.json 权限规则、想确认保护是否真正生效的开发者。",
      "在项目里存放 .env、密钥、证书，担心被 AI Agent 误读或泄露的个人开发者和学生。",
      "需要为团队制定终端 Agent 安全基线、要做权限审计的技术负责人。"
    ],
    "format": [
      "适合整理成“规则目标 / 配置写法 / 探针验证动作 / 升级前结果 / 升级后结果”的权限自查表。",
      "可配套一份可直接复用的 settings.json 权限模板，覆盖密钥文件、系统目录、危险命令三类常见保护对象。"
    ],
    "roadmap": [
      "先升级到安全版本。两类 deny 绕过在 2.1.268 修复，2.1.269 又修复了以 ! 开头的 deny/ask 规则越出其设置来源生效的问题；如果你通过 ANTHROPIC_BASE_URL 接第三方兼容端点，2.1.265-2.1.267 还存在每轮 HTTP 400 的问题，必须升到 2.1.268 或以上。用 claude --version 确认当前版本。",
      "理解权限规则的来源和优先级。Claude Code 的设置分为企业策略、用户设置、项目设置等多个来源，企业策略优先级最高且不能被下级放宽；普通项目里则要清楚 deny、ask、allow 三类规则的关系，deny 是硬禁止。先搞清楚规则写在哪个文件、对哪些目录生效，再谈具体规则。",
      "补上符号链接这个盲区。旧版本里，对 /etc、/tmp、/var（macOS）或 /bin（Linux）这类符号链接目录写的 deny，按真实路径访问时不生效，Bash 命令用符号链接写法也会绕过。升级后重新检查：凡是规则目标可能是软链的，要同时覆盖链接路径和真实路径，并实际用两种写法各测一次。",
      "避免一行命令混入无法分析的片段。旧版本中同一行出现 env -C 或 eval 这类检查器无法静态判断的内容时，同行的 Read/Edit deny 可能失效。实践上要把复杂命令拆开写、避免用 eval 动态拼接，对必须使用的场景显式补一条更宽的 deny，并在自查时专门构造这种复合命令验证。",
      "保护密钥文件，顺手堵住密钥回显。用 deny 规则禁止读取 **/.env、**/*.pem、**/credentials 等敏感文件；2.1.268 还修复了 /mcp、/plugin 详情、claude mcp list/get 和 MCP 登录错误把 ${VAR} 解析后的密钥直接打印出来的问题，以及 git 源 URL 里 token 被显示的问题。通过环境变量给 MCP 传凭证的，要确认升级后这些命令不再回显明文。",
      "为每条关键规则写一个“探针”验证。不要只看配置文件，要实际触发：比如 deny 了 .env，就让 Agent 尝试读取它，预期是被拒绝；用 Bash 的 cat、用 Read 工具、通过符号链接三种路径分别试。只有三种都被拦，才算这条规则真的生效，把结果记录到自查表。",
      "建立基线并纳入日常。把验证通过的 settings.json 作为团队模板，新增一条 deny 就同步加一条探针；Claude Code、Codex、Gemini CLI 本周都在收紧权限（如 Gemini 0.59 对未信任工作区 fail-closed），可以把“升级版本→回归权限探针”固化成每次工具更新后的固定动作。",
      "最后形成应急预案。明确如果发现规则失效或密钥可能被读取，要立即轮换相关密钥、检查 shell 历史和 Agent 会话记录、用 git 审计被改动的文件。安全配置的最后一道防线不是规则本身，而是假设它可能失效时的快速响应。"
    ],
    "officialLinks": [
      {
        "label": "This week in Claude Code, Codex and Gemini CLI（含 2.1.268/2.1.269 修复明细）",
        "url": "https://dev.to/aicoding-guide/this-week-in-claude-code-codex-and-gemini-cli-week-of-september-13-2026-1ob5",
        "note": "2026 年 9 月 12 日发布的本周工具更新汇总，逐条列出符号链接、env -C/eval、! 规则越界、密钥回显等修复，以及升级自查清单。"
      },
      {
        "label": "Claude Code 官方权限文档（settings.json permissions）",
        "url": "https://code.claude.com/docs/en/settings",
        "note": "权限规则的官方配置说明，用于核对 deny/ask/allow 语法与设置来源优先级。"
      },
      {
        "label": "anthropics/claude-code Releases",
        "url": "https://github.com/anthropics/claude-code/releases",
        "note": "各版本发布说明原始来源，可核对 2.1.268、2.1.269 的具体修复条目与版本号。"
      }
    ],
    "curatedLinks": [
      "deny 规则失效时不会报错，必须用探针动作主动验证，不能只凭配置文件判断安全。",
      "两类经典绕过：符号链接按真实路径访问、同行混入 env -C/eval 等无法静态分析的命令。",
      "密钥保护要双管齐下：deny 禁止读取 + 确认 MCP 命令不再把 ${VAR} 解析后的明文打印出来。",
      "企业策略优先级最高且不可被个人设置、自动批准放宽，这一思路在 Copilot、Gemini 等工具上一致。"
    ],
    "downloadIdeas": [
      "建议整理一份 settings.json 权限模板，预置密钥文件、系统目录、危险命令三类 deny 规则及对应探针。",
      "建议做一张“终端 Agent 升级安全回归清单”，覆盖版本确认、符号链接、复合命令、密钥回显、未信任工作区五项。"
    ],
    "extraSections": [
      {
        "title": "权限自查清单（逐条打勾）",
        "items": [
          "claude --version 已达到 2.1.268 或以上（第三方端点用户避开 2.1.265-2.1.267）。",
          "对 .env、*.pem、credentials 等密钥文件的 deny，用 Read、Bash cat、符号链接三种方式都被拦截。",
          "对 /tmp、/var、/etc 等符号链接目录的 deny，同时覆盖链接路径与真实路径并各测一次。",
          "构造含 env -C、eval 的复合命令，确认同行 Read/Edit deny 仍然生效。",
          "运行 /mcp、claude mcp list，确认 ${VAR} 解析出的密钥不再以明文显示。",
          "以 ! 开头的否定规则只在其所属设置来源内生效，没有越权作用到其他范围。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "以为写了 deny 就一定生效——符号链接和复合命令都可能让它静默失效。",
          "只测最顺手的一种访问方式——必须覆盖不同工具和不同路径写法。",
          "把密钥回显当成小问题——屏幕、录屏、日志都可能因此泄露凭证。",
          "升级后不回归权限——版本更新可能改变规则行为，每次升级都要重跑探针。",
          "用 eval 拼接命令图省事——这正是让权限检查器失效的高危写法。"
        ]
      },
      {
        "title": "延伸：本周另外两个工具的安全收紧",
        "items": [
          "Codex CLI 0.154.0：建立工作区信任前不运行工作区自带辅助程序，macOS 沙箱阻止终端输入注入。",
          "Gemini CLI 0.59.0：修复 MCP OAuth 元数据发现的 SSRF，未信任工作区 fail-closed 且不加载其中的 mcpServers。",
          "共同趋势是 fail-closed：系统无法确定是否允许时默认拒绝，而不是放行。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-code-review-workflow-guide",
    "title": "Copilot 代码审查实战：自动解决评论、Shell 验证与审查级别怎么选",
    "date": "2026-09-11",
    "category": "代码质量",
    "readTime": "10 分钟",
    "excerpt": "GitHub 在 9 月 11 日升级 Copilot 代码审查：后续提交解决了某条意见会自动关闭对应评论，应用修改建议时生成智能提交信息；审查过程可在 Agent 防火墙后调用 shell 工具跑构建和测试来验证代码，Lite 级别改为多智能体合奏。这篇教程讲清楚怎样把这些能力接进真实 PR 流程，怎样区分 Lite/标准审查的适用场景，以及为什么 AI 跑过测试也不能替代最终人工判断。",
    "tags": [
      "GitHub Copilot",
      "代码审查",
      "Pull Request"
    ],
    "featured": false,
    "intro": [
      "代码审查最耗精力的往往不是发现问题，而是往返：你提了意见、作者改了、再确认、手动关掉已解决的评论，评论一多就容易遗漏。Copilot 这次更新的核心是让“已处理的自动收起、没处理的保持打开”，并用更强的验证手段和多智能体合奏提升意见质量，让开发者把注意力集中在真正还没解决的反馈上。",
      "但工具越强，越要清楚它的边界。Copilot 现在能在隔离环境里跑构建和测试，不代表它跑的测试就覆盖了你的改动；Lite 多智能体更全面，也不意味着可以跳过人工审查。这篇教程帮你把新能力用在正确的位置，建立一条“AI 先审、人来兜底”的可复用流程，而不是把合并决策完全交给模型。"
    ],
    "audience": [
      "在 GitHub 上用 Pull Request 协作、想让 AI 审查减少重复往返的开发者。",
      "纠结 Copilot 审查级别（Lite/标准）怎么选、想理解多智能体合奏原理的用户。",
      "需要为团队设计 AI 代码审查流程和质量门禁的技术负责人。"
    ],
    "format": [
      "适合整理成“提交改动 → 自动解决旧评论 → 处理剩余意见 → 应用建议并核对智能提交信息 → 合并”的 PR 流程图。",
      "可配套一张审查级别选择表，按改动规模、风险等级、成本敏感度给出 Lite/标准/人工的组合建议。"
    ],
    "roadmap": [
      "先确认功能可用范围。这些更新面向 Copilot Pro、Pro+、Max、Business、Enterprise，代码审查在 PR 页面或通过 Copilot 应用、CLI、VS Code 触发；先在自己的一个测试 PR 上确认账号能看到“Copilot resolved this conversation as Addressed”这类自动解决标记。",
      "理解自动解决的触发逻辑。当你推送的后续提交确实处理了某条审查意见，Copilot 在复审时会自动把该评论标记为已解决；仍然存在的问题保持打开。关键是“由后续提交驱动”，所以要让每个修复对应清晰的提交，避免一个提交混太多无关改动，否则自动判断可能不准。",
      "用好智能提交信息。应用 Copilot 的 autofix 建议时，它会根据实际改动生成提交信息，而不是套模板。采纳前仍要读一遍，确认信息准确描述了改动范围，必要时补上关联的 issue 或任务编号，不要不加检查直接提交。",
      "理解 shell 工具验证是怎么回事。审查 Agent 现在能在 Copilot Agent 防火墙后调用完整 shell 工具，跑构建、测试、定向脚本、查询工具和 API，用来验证被审代码。它运行在受控隔离环境中，你应关注它实际执行了什么命令、测试是否真的覆盖改动路径，而不是只看“已验证”的结论。",
      "选对审查级别。Lite 现在用多个智能体各自给出视角再汇总成一份审查，官方实验显示高严重度问题平均被处理数提升 47%、中等 31%、低 11%，成本还降约 8%。日常小改动用 Lite 性价比高；涉及认证、支付、数据迁移等高风险改动，用更强的审查级别并叠加人工。",
      "建立标准 PR 处理流程：先让 Copilot 全量审查 → 根据自动解决标记快速过掉已处理项 → 逐条处理仍打开的评论 → 对 autofix 建议核对后应用并审阅提交信息 → 本地或 CI 再跑一遍完整测试 → 最后由人做整体把关再合并。",
      "守住人工底线。结合 9 月 1 日“Copilot 可被授权批准 PR”的能力，要明确哪些目录（认证、权限、资金、数据安全）永远需要真人批准；AI 的验证结果作为输入而非结论，合并决策权和责任始终在人。",
      "定期回看审查效果。每隔一段时间统计 Copilot 提出意见的有效率、自动解决是否准确、有没有漏掉的严重问题，据此调整审查级别和人工介入点，让流程持续收敛而不是一成不变。"
    ],
    "officialLinks": [
      {
        "label": "Auto-resolution and analysis updates in Copilot code review",
        "url": "https://github.blog/changelog/2026-09-11-auto-resolution-and-analysis-updates-in-copilot-code-review/",
        "note": "2026 年 9 月 11 日官方更新，说明自动解决、智能提交信息、shell 工具验证和 Lite 多智能体合奏，以及 47%/31%/11% 和成本降 8% 的实验数据。"
      },
      {
        "label": "Copilot code review can now approve pull requests",
        "url": "https://github.blog/changelog/2026-09-01-copilot-code-review-can-now-approve-pull-requests/",
        "note": "9 月 1 日相关更新，说明 AI 批准 PR 默认关闭、可在企业/组织/仓库层配置，用于设计授权边界。"
      },
      {
        "label": "GitHub Docs：Copilot code review",
        "url": "https://docs.github.com/en/copilot/concepts/agents/copilot-code-review",
        "note": "代码审查的触发方式、审查级别和配置说明官方文档。"
      }
    ],
    "curatedLinks": [
      "自动解决由“后续提交确实处理了意见”驱动，提交越聚焦、判断越准确。",
      "shell 验证运行在 Agent 防火墙后的隔离环境，但你仍要确认测试覆盖了改动，而不是只看结论。",
      "Lite 多智能体在成本更低的同时显著提升高严重度问题发现，适合日常改动。",
      "AI 审查是输入不是结论，高风险目录必须保留真人批准。"
    ],
    "downloadIdeas": [
      "建议整理一张 PR 审查流程卡，把自动解决、剩余意见、autofix、CI 回归、人工把关固化成固定步骤。",
      "建议做一份审查级别选择表，按改动风险和成本选择 Lite、标准或人工组合。"
    ],
    "extraSections": [
      {
        "title": "Lite 与标准审查怎么选",
        "items": [
          "Lite（多智能体合奏）：日常小改动、文案、样式、低风险重构，成本低且高严重度问题发现能力提升明显。",
          "标准/更强级别：核心业务逻辑、并发、错误处理复杂的改动。",
          "必须叠加人工：认证授权、支付计费、权限模型、数据迁移、对外 API 兼容。",
          "无论哪种级别，合并前 CI 全量测试和真人整体审查都不应省略。"
        ]
      },
      {
        "title": "自动解决不准确时怎么办",
        "items": [
          "如果评论被错误自动解决，可在 PR 上手动 Reopen，保持问题可见。",
          "让修复提交尽量单一职责，一个提交只解决一类意见，能提高自动判断准确率。",
          "对争议性意见在评论里说明为什么不改，避免被后续提交误判为已处理。",
          "定期抽查自动解决的评论，确认没有“假解决”。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "看到评论自动关闭就以为问题真解决了——要打开对应提交核对。",
          "以为 AI 跑过测试就不用再跑——它跑的范围可能和你的 CI 不同。",
          "所有 PR 都用同一档级别——高风险改动需要更强审查和人工。",
          "直接采用智能提交信息——提交前仍要核对它是否准确描述改动。",
          "把 AI 批准 PR 当成省事开关——授权范围要按目录风险精确收敛。"
        ]
      }
    ]
  },
  {
    "id": "vercel-openai-agents-long-running-deploy-guide",
    "title": "在 Vercel 上部署长时运行 AI Agent 入门：OpenAI Agents API + Sandbox + Queues 最小闭环",
    "date": "2026-09-10",
    "category": "云端部署",
    "readTime": "12 分钟",
    "excerpt": "Vercel 在 9 月 10 日支持直接构建和部署基于 OpenAI Agents API 的长时运行、会调用工具的 Agent：Agent 循环与会话状态由 OpenAI 托管，Vercel 承载应用，用签名 webhook 和 Queues 为每个会话连接独立的 Sandbox 执行代码、访问文件，并提供跨多轮保留文件的持久工作区和缩容到零能力。这篇教程面向新手，讲清三方职责、最小部署步骤、成本与安全验收点，帮你跑通第一个线上 Agent。",
    "tags": [
      "Vercel",
      "AI Agent",
      "云端部署"
    ],
    "featured": false,
    "intro": [
      "新手部署 AI Agent 最常卡在“长时运行”上：普通 Serverless 函数有执行时长上限，Agent 要思考、调工具、执行代码往往超过这个时间；自己维护常驻服务器又要管进程保活、并发隔离和空闲成本。Vercel 与 OpenAI Agents API 的这套集成给出了一种分工：让 OpenAI 管 Agent 的“大脑”和会话记忆，让 Vercel 用沙箱和队列管“手脚”和运行环境，空闲时自动缩容到零。",
      "理解这套架构的关键是分清职责边界和数据流，而不是照抄示例。每个 Agent 会话对应一个隔离的 Firecracker 微虚拟机沙箱，会话之间互不可见；OpenAI 通过签名 webhook 回调你的应用，Queues 负责可靠地创建和重连沙箱。这篇教程带你从最小闭环跑通，再逐步加上持久文件、错误重试和成本监控，避免一上来就把示例直接暴露到生产。"
    ],
    "audience": [
      "想把会调用工具、能执行代码的 AI Agent 部署成线上服务，但不想自己管服务器的新手。",
      "用过 Vercel 部署普通网站、第一次接触长时运行 Agent 和沙箱队列的前端/全栈开发者。",
      "需要评估 OpenAI Agents API 与 Vercel Sandbox/Queues 组合是否适合业务的技术负责人。"
    ],
    "format": [
      "适合整理成“OpenAI 管什么 / Vercel 管什么 / 开发者要配什么”的三方职责图加部署步骤清单。",
      "可配套一份上线前验收表，覆盖 webhook 签名校验、沙箱隔离、会话持久化、缩容行为和成本告警。"
    ],
    "roadmap": [
      "先理解整体架构。OpenAI Agents API 负责 Agent 循环（决定下一步调什么工具）和会话状态；Vercel 承载你的应用（通常是 Next.js），通过 Vercel Sandbox 为每个会话提供隔离执行环境，用 Vercel Queues 处理 webhook 和沙箱创建/重连。先画出数据流：用户请求→应用→OpenAI 决策→签名 webhook 回来→Queues→Sandbox 执行→结果回传，理解后再动手。",
      "准备账号和前置条件。确认有 OpenAI 平台账号和 API Key、Vercel 账号并安装好 CLI（npm i -g vercel、vercel login），本地 Node 版本满足要求。把两类密钥分别准备好，注意 OpenAI Key 只在服务端使用，绝不能暴露到浏览器。",
      "用官方示例跑通最小闭环。从 Vercel 提供的 step-by-step guide 和 sample application 开始，先部署一个能接收消息、由 OpenAI 决策、在 Sandbox 里执行简单命令并返回结果的最小 Agent，验证整条链路通畅，再做个性化改造，不要一开始就写复杂业务。",
      "配好签名 webhook 与队列。OpenAI 通过签名 webhook 回调你的应用，必须在服务端校验签名，防止伪造请求触发沙箱；Queues 保证沙箱创建和重连的可靠性，即使某次回调失败也能重试。理解为什么需要队列：沙箱启动是异步的，直接在请求里同步等待会超时。",
      "用好隔离沙箱与持久工作区。每个会话一个独立 Firecracker 微虚拟机，会话之间文件和进程互不可见；持久工作区让同一 Agent 在多轮指令之间保留文件。要明确哪些文件需要跨轮保留、哪些用完即弃，并在会话结束时清理，避免残留数据和持续计费。",
      "理解缩容到零与成本模型。没有任务时不需要常驻 worker，空闲自动缩容，计费来自函数调用、队列、沙箱运行时长和持久存储。新手要在 Vercel 与 OpenAI 两个后台分别看用量，给沙箱设置空闲超时，给整体花费设预算和告警，避免一个死循环 Agent 持续烧钱。",
      "做上线前安全与稳定性验收：校验所有 webhook 签名、确认沙箱之间无法互访、给 Agent 可执行的操作设最小权限、为外部调用设置超时和重试、验证断网或沙箱启动失败时用户能收到明确错误而不是一直挂起。",
      "最后逐步扩展并观测。最小闭环稳定后再加多工具、文件上传、并发会话；接入日志和链路追踪观察每一步耗时与失败率，把 Agent 的决策、工具调用和沙箱执行都记录下来，便于排查“为什么这一步没执行对”。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Build with OpenAI Agents API on Vercel",
        "url": "https://vercel.com/changelog/build-with-openai-agents-api-on-vercel",
        "note": "2026 年 9 月 10 日官方发布，说明 OpenAI 托管 Agent 循环与会话状态、Vercel Sandbox/Queues 分工、持久工作区和缩容到零，并附 step-by-step guide 与示例应用入口。"
      },
      {
        "label": "Vercel Sandbox 文档",
        "url": "https://vercel.com/docs/sandbox",
        "note": "隔离微虚拟机沙箱的能力、生命周期和使用限制官方文档。"
      },
      {
        "label": "OpenAI Agents API 文档",
        "url": "https://platform.openai.com/docs/guides/agents",
        "note": "Agent 循环、工具调用和会话状态的官方说明，用于理解 OpenAI 侧职责。"
      }
    ],
    "curatedLinks": [
      "职责分工：OpenAI 管 Agent 大脑和会话状态，Vercel 管应用承载、沙箱执行和队列调度。",
      "每个会话一个隔离 Firecracker 微虚拟机，会话间互不可见，这是安全隔离的基础。",
      "签名 webhook 必须在服务端校验，Queues 用来异步、可靠地创建和重连沙箱。",
      "缩容到零省空闲成本，但要分别在 Vercel 和 OpenAI 监控用量并设置沙箱超时与预算告警。"
    ],
    "downloadIdeas": [
      "建议整理一张三方职责与数据流图，标注每一步由谁负责、密钥在哪、可能在哪里失败。",
      "建议做一份长时运行 Agent 上线验收表，覆盖签名校验、沙箱隔离、持久化、超时重试、成本告警。"
    ],
    "extraSections": [
      {
        "title": "三方职责速查",
        "items": [
          "OpenAI Agents API：Agent 循环、工具选择、会话状态（大脑与记忆）。",
          "Vercel 应用层：你的 Next.js/Functions 代码、鉴权、请求编排。",
          "Vercel Sandbox：每个会话一个隔离微虚拟机，执行代码和访问文件。",
          "Vercel Queues：经签名 webhook 异步、可靠地创建与重连沙箱，支持缩容到零。"
        ]
      },
      {
        "title": "上线前验收清单",
        "items": [
          "OpenAI Key 只在服务端使用，浏览器端不可见。",
          "所有回调都校验 webhook 签名，伪造请求无法触发沙箱。",
          "验证两个并发会话的沙箱互不可见、文件不串。",
          "沙箱设置空闲超时，会话结束清理持久工作区中不再需要的文件。",
          "外部调用和 Agent 执行都有超时与重试，失败时返回明确错误。",
          "Vercel 与 OpenAI 两边都配置用量预算和超支告警。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "把长时任务直接塞进普通 Serverless 函数——会撞执行时长上限，需要队列+沙箱模式。",
          "以为持久工作区等于永久存储——它服务于同一会话多轮，长期数据要落到专门数据库。",
          "忽略 webhook 签名校验——等于任何人都能伪造请求启动沙箱。",
          "只看一边账单——Agent 花费同时来自 OpenAI 调用和 Vercel 沙箱/队列。",
          "示例没加固就上生产——最小闭环跑通后必须补最小权限、超时和监控。"
        ]
      }
    ]
  },
  {
    "id": "github-hydrafusion-model-orchestration-guide",
    "title": "GitHub HydraFusion 多模型编排入门：三种模式、成本权衡与新手试用验收",
    "date": "2026-09-08",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "GitHub 在 2026 年 9 月 7 日把 Project HydraFusion 以研究预览形式带进 Copilot：不再让单个模型跑完整任务，而是在运行时按需选择和组合模型，通过 single、cascade、critique 三种工作流，在质量达标前提下尽量省钱。官方基准显示部分任务相比 Claude Opus 5 成本下降 36%-67%。这篇指南帮新手理解多模型编排到底在做什么、三种模式分别适合什么场景、预览阶段怎样开启、怎样对比它和固定模型的质量与实际花费，以及为什么不能只看官方跑分就直接用于生产。",
    "tags": [
      "GitHub Copilot",
      "HydraFusion",
      "多模型编排"
    ],
    "featured": false,
    "intro": [
      "过去用 AI 编程，新手最纠结的就是选模型：简单补全用贵模型浪费额度，复杂调试用便宜模型又搞不定，于是很多人养成了“先问一个模型，不满意再换强模型，最后再让另一个模型审查”的手动流程。这个流程有效，但很费精力，而且切换时机全靠感觉。GitHub 的 HydraFusion 本质上是把这套手动流程自动化：把工作流选择当成一个优化问题，根据推理、代码生成、调试和工具调用等信号，选择预计能达到质量门槛的最简单工作流。",
      "需要强调的是，HydraFusion 目前是研究预览，不是稳定的生产特性。它通过 Copilot CLI 的实验设置开放，按实际调用到的每个模型的标准费率计费，路由不同费用就不同；官方也明确首版最适合首轮单提示编码任务，行为、模型池和可用性都可能变化。新手正确的打开方式是：先理解它的三种模式，再在一组可复现的低风险任务上做对照实验，用自己的质量和成本数据决定是否长期使用，而不是看到“成本降 67%”就全部切过去。"
    ],
    "audience": [
      "在 Copilot 中面对众多模型不知道怎么选，希望理解自动模型编排原理的新手开发者。",
      "关心 AI 编程成本，想在保证任务质量的前提下降低 token 花费的个人开发者和学生。",
      "准备在团队中评估多模型路由/编排方案，需要一套对照测试和验收方法的技术负责人。"
    ],
    "format": [
      "适合整理成“任务类型 / 固定模型结果 / HydraFusion 路由 / 质量对比 / 成本对比 / 结论”的对照实验表。",
      "可配套一份试用检查清单，记录开启方式、测试任务集、质量评分标准、实际花费和是否继续使用的结论。"
    ],
    "roadmap": [
      "先理解它要解决的问题。HydraFusion 的基础是 GitHub 既有的自动模型选择：仅 6 月就有超过 90 亿次请求走自动模式，超过一半的付费用户让 GitHub 自动选模型。HydraFusion 是在这个基础上更进一步，不仅选一个模型，还能在一次任务内部组合多个模型。理解这个背景，才能明白它不是“又一个新模型”，而是一层编排系统。",
      "掌握三种工作流模式。single 是一个选定模型直接完成；cascade 是低成本模型先出初稿，系统判断达标就采用、不达标就升级给更强模型；critique 是一个模型起草、第二个模型在只读上下文中审查、起草模型据此修订一次。审查阶段与仓库隔离，审查模型不能直接改代码，真正的解题步骤仍在共享工作区并遵循常规权限控制。",
      "理解成本为什么能下降。cascade 的逻辑是“大多数简单任务便宜模型就能搞定，只有难任务才动用贵模型”；critique 用一次额外审查换取一次修订，避免昂贵模型从头做。官方在 TerminalBench 2.1、DeepSWE 和基于真实会话的 CheckpointBench 上对比 Claude Opus 5 和 GPT-5.6 Sol，报告了 36%-67% 的成本下降，但这些数字依赖基准版本、模型池和定价假设，不能直接等同于你的真实节省。",
      "在 CLI 中以实验方式开启。预览通过 Copilot 命令行的实验设置开放，用户像选择普通模型一样选择 HydraFusion，底层系统自行决定每个请求怎么处理。开启前先确认你的套餐支持实验特性，并记录开启前的默认模型和用量基线，方便之后对比。",
      "准备一组可复现的测试任务。不要用随机问题评估，应该选 5-10 个你日常真实会遇到的任务，覆盖三个难度档：简单补全/解释、中等 bug 修复、复杂多步重构或跨文件任务。每个任务都保留相同的提示词、上下文和验收标准，分别用固定模型和 HydraFusion 跑一遍。",
      "同时评估质量和成本，不能只看一头。质量维度用统一标准打分（是否一次通过、是否需要人工返工、是否引入错误），成本维度查看每次工作流实际调用了哪些模型、各阶段 token 和总花费。HydraFusion 会在内部记录每阶段的角色、结果、成本、延迟和诊断，但只返回一个最终结果和一套变更，中间草稿不展示，所以成本要以用量账单为准。",
      "认清预览阶段的边界再决定使用范围。首版最适合首轮单提示编码任务；多轮长对话、需要严格确定性的流程、安全敏感代码暂时不要完全依赖。设计原则里包含完整用量成本核算、带超时和取消的有界执行、隔离审查、代码变更的故障安全应用和执行前路由验证，这些是优点，但研究预览仍可能改变行为，建议只在非关键路径使用并保留人工复核。",
      "最后形成自己的使用策略。常见的稳妥策略是：简单和中等任务默认交给 HydraFusion 控成本，复杂高风险任务手动指定最强模型并人工审查；定期（比如每两周）抽查 HydraFusion 的路由和账单，如果发现某些任务类型频繁升级却仍不达标，就把这类任务固定到更合适的模型。"
    ],
    "officialLinks": [
      {
        "label": "IT Brief：GitHub launches HydraFusion preview for Copilot coding",
        "url": "https://itbrief.com.au/story/github-launches-hydrafusion-preview-for-copilot-coding",
        "note": "2026 年 9 月 7 日报道，详细说明 single/cascade/critique 三种模式、隔离审查机制、三项基准的质量与成本数据，以及预览开放方式和计费规则。"
      },
      {
        "label": "GitHub Blog Changelog",
        "url": "https://github.blog/changelog/",
        "note": "GitHub 官方更新入口，可核对 HydraFusion 及同期 Copilot 模型更新的原始发布信息。"
      },
      {
        "label": "GitHub Docs：Models in GitHub Copilot",
        "url": "https://docs.github.com/en/copilot/concepts/agents/model-selection",
        "note": "Copilot 模型选择与自动模式文档，用于理解 HydraFusion 所基于的自动模型路由机制。"
      }
    ],
    "curatedLinks": [
      "HydraFusion 是模型编排层而不是新模型：single 直出、cascade 先省后强、critique 起草-审查-修订。",
      "审查模型在隔离只读环境运行、不能直接改代码，这是它相对“让一个模型既当运动员又当裁判”的关键安全设计。",
      "官方成本下降 36%-67% 来自特定基准和定价假设，必须用自己的任务和账单重新验证。",
      "预览按实际调用模型分别计费、路由不同费用波动，且首版只适合首轮单提示任务，暂不建议用于安全敏感和生产关键路径。"
    ],
    "downloadIdeas": [
      "建议整理一份 HydraFusion 对照实验表，字段包括任务、难度、固定模型结果与花费、HydraFusion 路由与花费、质量评分和最终选择。",
      "建议配一份模型选择决策卡，按任务复杂度、安全敏感度和成本敏感度三维，标注什么时候用自动编排、什么时候手动指定强模型。"
    ],
    "extraSections": [
      {
        "title": "三种模式速查表",
        "items": [
          "single（单模型）：一个模型直接完成全部任务，适合你已经判断很简单、想避免额外调用的场景。",
          "cascade（级联升级）：便宜模型先答，达标即采用、不达标升级强模型；适合任务难度参差不齐、整体想控成本的场景。",
          "critique（起草-审查-修订）：起草模型出方案，审查模型只读挑错，起草模型修订一次；适合对正确性要求较高、值得多花一次审查的中等任务。",
          "三种模式都只返回一个最终结果和一套变更，中间草稿不展示，内部会记录每阶段角色、成本、延迟和诊断。"
        ]
      },
      {
        "title": "10 分钟对照实验流程",
        "items": [
          "记录当前默认模型和近期用量，作为成本基线。",
          "在 Copilot CLI 实验设置中开启 HydraFusion。",
          "选 3 个任务：一个简单补全、一个中等 bug 修复、一个多步重构，写清提示词和验收标准。",
          "先用固定模型逐个完成，记录结果质量和花费。",
          "再用 HydraFusion 逐个完成，记录最终质量、实际路由到的模型和总花费。",
          "对比两组：HydraFusion 在哪些任务上又好又省，在哪些任务上反而更贵或更差。",
          "写下结论：哪些任务类型以后默认交给它，哪些继续手动指定模型。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "把 HydraFusion 当成一个更强的新模型——它是编排层，最终质量仍取决于模型池里的模型。",
          "只看官方“成本降 67%”就全量切换——基准数据不等于你的真实任务分布和花费。",
          "以为 critique 的审查模型会直接改代码——审查是只读隔离的，改代码的还是起草模型。",
          "在多轮长对话或安全敏感代码上完全依赖预览版——首版定位是首轮单提示任务，且行为可能变化。",
          "忽略按模型分别计费——一次 cascade/critique 可能调用多个模型，账单要看清每阶段用量。"
        ]
      }
    ]
  },
  {
    "id": "cloudflare-workers-64mib-bundle-optimization-guide",
    "title": "Cloudflare Workers 包体积上限提升到 64 MiB：新手部署优化与依赖裁剪指南",
    "date": "2026-09-07",
    "category": "云端部署",
    "readTime": "10 分钟",
    "excerpt": "Cloudflare 在 2026 年 9 月 4 日调整 Workers 部署限制：取消压缩后体积上限（原免费 3MB、付费 10MB），所有计划统一只检查未压缩 bundle，上限 64 MiB。对新手来说，这不是“可以随便打包”的信号，而是一次重新理解 bundle 构成、冷启动和依赖裁剪的机会。这篇指南带你用 wrangler dry-run 看清包体积构成、区分业务代码与依赖、用动态导入和外部服务拆分大依赖、验证部署后的冷启动表现，并给出可直接照做的检查清单。",
    "tags": [
      "Cloudflare Workers",
      "Wrangler",
      "部署优化"
    ],
    "featured": false,
    "intro": [
      "很多新手第一次在 Cloudflare Workers 上部署带 AI SDK、图像处理库或完整 Web 框架的应用时，会遇到部署失败：提示 worker 超过体积限制。旧规则检查的是 gzip 压缩后的体积，免费计划 3MB、付费计划 10MB，这对现代 Node 生态动辄几 MB 的依赖来说很容易触顶。9 月 4 日之后，Cloudflare 取消了压缩体积检查，改为所有计划统一检查未压缩 bundle，上限 64 MiB。",
      "限制放宽是好事，但如果因此把 node_modules 整包打进去、把静态资源塞进 Worker、或者忽略动态导入，冷启动延迟、内存占用和部署速度都会变差，免费计划的 CPU 时间限制也更容易被触发。正确的做法是先看清当前 bundle 里到底有什么，再决定哪些依赖该保留、哪些该延迟加载、哪些应该放到 Workers Assets、KV、R2 或外部 API。"
    ],
    "audience": [
      "正在学习 Cloudflare Workers，部署时遇到包体积超限或想提前理解 bundle 限制的新手开发者。",
      "用 Workers 部署 AI 应用、API 服务或边缘函数，依赖了较大 npm 包，需要做依赖裁剪的个人站长。",
      "从 Vercel/Netlify 迁移到 Cloudflare，需要理解两者函数限制差异并建立部署验收流程的开发者。"
    ],
    "format": [
      "适合整理成“依赖名称 / 体积 / 是否必需 / 加载方式（静态/动态/外部）/ 优化后体积”的 bundle 分析表。",
      "可配套一份部署检查清单，记录 dry-run 输出、未压缩体积、gzip 体积、冷启动耗时和回滚方式。"
    ],
    "roadmap": [
      "先用 wrangler dry-run 看清现状。在项目根目录执行 `wrangler deploy --outdir bundled/ --dry-run`，输出中的 Total Upload 是未压缩体积（计入 64 MiB 限制），gzip 仅作参考不再是限制。把这两个数字记录下来，作为优化前的基线。",
      "理解 bundle 是怎么来的。Wrangler 会用 esbuild 打包你的 Worker 代码和依赖，未使用的代码会被 tree-shaking 移除，但 CommonJS 依赖、动态 require 和副作用导入可能无法被有效裁剪。检查 package.json 的 dependencies，区分运行时必需和仅开发时需要（后者应放 devDependencies）。",
      "找出体积大头。生成 sourcemap 或用 esbuild 的 metafile 分析依赖构成：`wrangler deploy --outdir bundled/ --dry-run --sourcemap`，或在 esbuild 配置中开启 metafile，再用 esbuild-analyzer 等工具可视化。通常 AI SDK、数据库驱动、模板引擎和 polyfill 是最常见的体积来源。",
      "用动态导入延迟非首屏依赖。对于只在特定路由或任务中使用的大依赖（如 PDF 生成、图像处理、特定 AI provider），用 `const lib = await import('lib')` 改为动态导入，这样它只在被调用时加载，不占用初始 bundle 的关键路径。注意 Workers 的模块加载是一次性的，动态导入主要优化的是 bundle 组织而非运行时按需下载，但能帮助 tree-shaking 更激进地移除未用代码路径。",
      "把静态资源移出 Worker。图片、字体、JSON 数据、前端构建产物不应该打进 Worker bundle，应使用 Workers Assets（静态资源）、KV（键值数据）、R2（大文件存储）或外部 CDN。检查代码中是否有 fs.readFileSync 读取大文件的逻辑，这类文件应改为绑定资源或运行时从 KV/R2 获取。",
      "选择更轻量的依赖替代品。比如用轻量校验库代替完整 schema 框架、用原生 fetch 代替重型 HTTP 客户端、按需引入 AI SDK 的子模块而不是整包导入。替换后必须重新跑测试，确认功能一致，不要只看体积下降。",
      "部署后验证冷启动和运行时表现。包体积下降不代表性能一定更好，动态导入过多也可能增加首次调用延迟。部署到测试环境后，用 wrangler tail 观察实际请求，记录冷启动时间、CPU 时间和内存峰值，确认在免费计划限制内（免费计划 CPU 时间限制更严格）。",
      "最后建立持续检查机制。把 dry-run 体积检查写进 CI，设置体积告警阈值（比如未压缩超过 20 MiB 就提醒），避免依赖升级后 bundle 悄悄膨胀。每次新增大型依赖时，在提交记录中注明体积变化和优化方式。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Changelog：Deploy larger Workers — up to 64 MiB for both free and paid plans",
        "url": "https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/",
        "note": "2026 年 9 月 4 日发布，说明取消压缩体积限制、统一 64 MiB 未压缩上限，以及用 dry-run 检查体积的方法。"
      },
      {
        "label": "Cloudflare Docs：Worker size limits",
        "url": "https://developers.cloudflare.com/workers/platform/limits/#worker-size",
        "note": "官方限制文档，列出未压缩 bundle 上限、各计划差异和压缩参考值的含义。"
      },
      {
        "label": "Cloudflare Docs：Wrangler deploy",
        "url": "https://developers.cloudflare.com/workers/wrangler/commands/#deploy",
        "note": "wrangler deploy 命令文档，包含 --dry-run、--outdir、--sourcemap 等参数说明。"
      },
      {
        "label": "Cloudflare Docs：Reduce Worker bundle size",
        "url": "https://developers.cloudflare.com/workers/configuration/bundling/",
        "note": "官方打包配置文档，说明模块格式、外部依赖和自定义打包的配置方式。"
      }
    ],
    "curatedLinks": [
      "新限制检查的是未压缩体积（Total Upload），gzip 值仅作参考，不要用旧的压缩限制思维判断。",
      "64 MiB 是上限不是目标：包越大冷启动越慢、内存压力越大，免费计划 CPU 时间也更容易触顶。",
      "静态资源放 Workers Assets/KV/R2，运行时大依赖用动态导入，开发依赖放 devDependencies。",
      "每次优化后都要重新跑功能测试和 wrangler tail，体积下降不能以功能缺失或延迟上升为代价。"
    ],
    "downloadIdeas": [
      "建议整理一份 Workers bundle 分析表，字段包括依赖名、版本、体积、是否必需、加载方式、优化措施和优化后体积。",
      "建议配一份部署前检查清单，覆盖 dry-run 体积、依赖分类、静态资源位置、冷启动验证和 CI 体积告警阈值。"
    ],
    "extraSections": [
      {
        "title": "10 分钟 bundle 体检流程",
        "items": [
          "运行 `wrangler deploy --outdir bundled/ --dry-run`，记录 Total Upload 和 gzip 两个数值。",
          "打开 package.json，逐个检查 dependencies：这个包运行时真的需要吗？能移到 devDependencies 吗？",
          "用 esbuild metafile 或 bundle 分析工具找出体积排名前 5 的依赖。",
          "对前 5 名逐个判断：能否换轻量替代、能否动态导入、能否移到 KV/R2/外部 API。",
          "检查代码中是否有读取本地大文件、整包导入（import * as）或同步 require 的写法。",
          "完成一轮优化后重新 dry-run，对比优化前后体积，记录减少了多少。",
          "部署到测试环境，用 wrangler tail 观察一次真实请求的冷启动和 CPU 时间。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "以为取消压缩限制后 gzip 体积完全不重要——gzip 仍影响实际网络传输时间，只是不再作为拒绝部署的硬限制。",
          "把前端构建产物、图片或 JSON 数据打进 Worker bundle——这些应走 Workers Assets 或 KV/R2。",
          "看到 64 MiB 就不再做依赖裁剪——免费计划的 CPU 时间和内存限制没有变，臃肿的 bundle 仍会导致运行时问题。",
          "只优化业务代码，忽略 node_modules——大部分体积通常来自依赖，业务代码本身往往很小。",
          "动态导入后以为运行时会按需联网下载——Workers 的模块在部署时已打包，动态导入主要改善代码组织和 tree-shaking。"
        ]
      },
      {
        "title": "可直接使用的 CI 体积检查脚本",
        "text": "把下面的脚本放进 CI，在部署前检查未压缩 bundle 体积，超过阈值就告警。阈值可按项目调整。",
        "code": "#!/bin/bash\n# Workers bundle size check\n# 阈值：未压缩 20 MiB（20971520 字节）\nLIMIT=20971520\n\nOUTPUT=$(npx wrangler deploy --outdir bundled/ --dry-run 2>&1)\nSIZE_LINE=$(echo \"$OUTPUT\" | grep \"Total Upload\")\necho \"$SIZE_LINE\"\n\n# 提取 KiB/MiB 数值并换算为字节（简化示例，可按实际输出格式调整）\nSIZE=$(echo \"$SIZE_LINE\" | grep -oP '\\d+[.,]?\\d*' | head -1)\nUNIT=$(echo \"$SIZE_LINE\" | grep -oP '(KiB|MiB|GiB)' | head -1)\n\ncase $UNIT in\n  KiB) BYTES=$(echo \"$SIZE * 1024\" | bc) ;;\n  MiB) BYTES=$(echo \"$SIZE * 1048576\" | bc) ;;\n  *) BYTES=0 ;;\nesac\n\nif (( $(echo \"$BYTES > $LIMIT\" | bc -l) )); then\n  echo \"WARNING: Worker bundle ($SIZE $UNIT) exceeds threshold\"\n  exit 1\nfi\necho \"Bundle size OK: $SIZE $UNIT\"",
        "language": "bash"
      }
    ]
  },
  {
    "id": "ai-agent-file-operation-safety-guide",
    "title": "AI Agent 文件操作安全防护指南：从 Claude 误删 700GB 事件看怎样保护你的代码和数据",
    "date": "2026-08-31",
    "category": "AI 安全",
    "readTime": "11 分钟",
    "excerpt": "2026 年 8 月 31 日，一名开发者让 Claude 写 /tmp 清理脚本，触发安全降级后模型在清理测试临时文件时复用了被赋值为主目录路径的变量，直接对用户主目录执行 rm -rf，700GB 数据被清除。这不是某个工具的孤例，而是所有 AI Agent 用户都必须面对的系统性风险：Agent 能力越强，文件操作范围越大，一次变量复用、路径拼接错误或权限配置遗漏就可能造成不可逆损失。这篇指南从事件复盘出发，给出可直接落地的防护措施：工作目录隔离、权限确认机制、危险命令拦截、备份策略、各工具安全配置和发布前检查清单。",
    "tags": [
      "AI Agent",
      "文件安全",
      "权限控制"
    ],
    "featured": false,
    "intro": [
      "AI Agent 已经从只补全代码发展到能读写文件、执行终端命令、批量重命名、自动清理和部署发布。能力提升的同时，风险边界也在扩大。2026 年 8 月 31 日曝光的 Claude 误删事件最值得警惕的地方，不是 Agent 执行了 rm -rf，而是安全机制本身出了问题：系统判定任务太危险，把模型从高能力版本降级到更保守的版本，但降级后的模型在处理变量作用域和文件路径时恰恰更容易犯错，最终在清理测试临时文件的步骤中删除了整个主目录。",
      "这类事件不会因为换一个工具就消失。Claude Code、GitHub Copilot、Cursor、Qwen Code、OpenAI Codex 都具备文件修改和终端执行能力，任何一个都可能因为提示词歧义、路径拼接错误、符号链接绕过或权限配置遗漏而操作到不该碰的文件。新手最容易犯的错误是觉得“Agent 很聪明，不会犯这种低级错误”，或者把安全完全交给工具内置的确认机制。正确的做法是多层防护：从工作目录隔离、权限最小化、危险命令拦截、定期备份，到每次高风险操作前的人工复核，每一层都不能省。"
    ],
    "audience": [
      "正在使用 Claude Code、GitHub Copilot、Cursor、Qwen Code 等 AI 编程工具，且已经让 Agent 执行文件修改、终端命令或批量操作的新手开发者。",
      "维护个人项目、课程作业或小型工具站，担心 Agent 误删代码、配置文件或重要数据的学生和独立开发者。",
      "准备在团队中推广 AI Agent，但需要先建立文件安全规范、权限边界和事故恢复流程的技术负责人或学生团队管理者。"
    ],
    "format": [
      "适合整理成“风险等级 / 操作类型 / 防护措施 / 配置位置 / 验证方法 / 恢复方案”的 AI Agent 安全配置表。",
      "可配套一份高风险操作前检查清单，覆盖目录确认、备份状态、权限范围、命令预览和回滚方案，每次让 Agent 执行删除、批量重命名、脚本清理或部署前逐项核对。"
    ],
    "roadmap": [
      "先理解事件的完整链路，而不是只记住“不要用 rm -rf”。这次事故的关键不是删除命令本身，而是安全降级后模型在测试清理步骤中复用了被错误赋值的变量。这意味着即使你不让 Agent 直接写 rm -rf，它也可能在脚本、循环或测试清理中间接执行危险操作。",
      "建立第一层防护：工作目录隔离。永远不要在用户主目录、系统目录或包含多个重要项目的父目录中启动 Agent。每个项目应该有独立的工作目录，Agent 只能访问该目录及其子目录。Claude Code 支持通过配置限制可访问路径，Copilot 和 Cursor 也应在项目级工作区中运行，不要用“打开文件夹”的方式加载整个磁盘。",
      "建立第二层防护：权限最小化和确认机制。检查你使用的工具是否支持权限模式（如 Claude Code 的 permission 模式、Copilot 的审批设置）。对于文件写入、终端命令、删除操作，至少设置为“每次确认”，不要为了省事开启全自动模式。特别要拦截 rm、mv、cp -r、chmod -R、chown -R、git reset --hard、git clean -fd 等高风险命令。",
      "建立第三层防护：危险命令和路径的显式拦截。大多数 AI Agent 工具支持自定义规则文件（如 .cursorrules、.copilot-instructions.md、Claude Code 的 CLAUDE.md）。在项目根目录创建规则文件，明确列出禁止操作的目录（如 ../、~、/etc、/usr）、禁止执行的命令（如 rm -rf /、rm -rf ~、dd、mkfs）、以及执行删除或批量操作前必须先执行的预览命令（如 ls、find、git status）。",
      "建立第四层防护：备份和版本控制。这是最后一道防线，也是最有效的一道。所有重要项目必须使用 Git 并定期推送到远程仓库，重要数据（文档、配置、数据库导出）应有独立备份。对于本地项目，配置 .gitignore 时不要把重要文件排除在外；对于 Agent 可能修改的配置文件，修改前先让 Agent 输出 diff 预览，确认后再应用。",
      "建立第五层防护：高风险操作前的人工复核流程。当你需要让 Agent 执行删除、批量重命名、脚本清理、依赖升级、部署发布等高风险操作时，不要直接说“帮我清理一下”，而是写清楚操作范围、目标路径、排除规则和验证方式。要求 Agent 先列出将要操作的文件清单（用 find 或 ls），你确认无误后再让它执行。执行后要求 Agent 验证结果（如检查文件是否还在、目录大小是否符合预期）。",
      "最后建立事故恢复预案。即使做了所有防护，也要假设最坏情况会发生。定期测试备份恢复流程，确认 Git 远程仓库可克隆、备份文件可读取。如果发生误删，立即停止 Agent 进程，不要继续执行任何可能覆盖数据的操作，然后从 Git 恢复代码、从备份恢复数据。记录事故原因和改进措施，更新规则文件和检查清单。"
    ],
    "officialLinks": [
      {
        "label": "机器之心：Claude 安全机制大翻车，AI 怒删开发者 700GB 主目录",
        "url": "https://tech.ifeng.com/c/8w21w6HXmE0",
        "note": "2026 年 8 月 31 日报道，详细复盘了开发者让 Claude 写 /tmp 清理脚本、触发安全降级、模型在测试清理步骤中复用变量误删主目录的完整过程。"
      },
      {
        "label": "Claude Code Docs：Permissions",
        "url": "https://docs.anthropic.com/en/docs/claude-code/permissions",
        "note": "官方文档说明 Claude Code 的权限模式、可访问路径限制、工具审批和自定义权限配置，是配置第一层防护的核心参考。"
      },
      {
        "label": "GitHub Docs：Configuring GitHub Copilot settings",
        "url": "https://docs.github.com/en/copilot/customizing-copilot/privacy-settings",
        "note": "说明 Copilot 的审批设置、建议接受方式和企业级策略配置，可用于配置文件修改和终端命令的确认机制。"
      },
      {
        "label": "OWASP：AI Agent Security Top 10",
        "url": "https://owasp.org/www-project-ai-agent-security-top-10/",
        "note": "OWASP 发布的 AI Agent 安全风险 Top 10，涵盖权限提升、工具滥用、数据泄露、提示注入等系统性风险，适合团队建立安全规范时参考。"
      }
    ],
    "curatedLinks": [
      "这次事故的核心教训不是“不要用 rm -rf”，而是安全降级机制本身可能引入新风险：弱模型在处理变量作用域和路径时更容易犯错。",
      "多层防护是唯一可靠的策略：工作目录隔离、权限最小化、危险命令拦截、定期备份、人工复核，每一层都不能省。",
      "不要在主目录、系统目录或包含多个重要项目的父目录中启动 Agent，每个项目应有独立工作目录。",
      "高风险操作前必须让 Agent 先输出文件清单和操作预览，人工确认后再执行，执行后必须验证结果。",
      "Git 远程仓库和独立备份是最后一道防线，定期测试恢复流程比备份本身更重要。"
    ],
    "downloadIdeas": [
      "建议整理一份 AI Agent 安全配置模板，包含各工具的权限设置、规则文件示例（.cursorrules / .copilot-instructions.md / CLAUDE.md）、危险命令拦截清单和高风险操作检查清单。",
      "建议配一份事故恢复速查表，覆盖误删后的立即操作、Git 恢复步骤、备份恢复流程和事故记录模板。"
    ],
    "extraSections": [
      {
        "title": "10 分钟安全配置练习",
        "items": [
          "确认你当前使用的 AI Agent 运行在独立项目目录中，而不是主目录或包含多个项目的父目录。",
          "检查工具的权限设置，将文件写入和终端命令设置为“每次确认”，关闭全自动模式。",
          "在项目根目录创建规则文件（.cursorrules 或 .copilot-instructions.md 或 CLAUDE.md），写入禁止操作的目录和禁止执行的危险命令。",
          "配置 Git 远程仓库，确认当前项目的所有重要文件都已提交并推送，.gitignore 没有误排除重要文件。",
          "用一个低风险任务测试确认机制：让 Agent 执行一个简单的文件删除操作，确认它会先请求批准、显示操作预览，而不是直接执行。",
          "测试规则文件是否生效：在提示词中故意要求 Agent 操作上级目录或执行 rm -rf，确认它会拒绝或先请求人工确认。",
          "记录你的配置：工具名称、权限模式、规则文件路径、Git 远程地址、备份位置，作为项目安全配置的基线。"
        ]
      },
      {
        "title": "必须拦截的高风险命令和操作",
        "items": [
          "文件删除：rm -rf、rm -r、del /s /q（Windows）、Remove-Item -Recurse -Force（PowerShell）",
          "批量移动/复制：mv -r、cp -r，特别是目标路径为上级目录或系统目录时",
          "权限变更：chmod -R、chown -R，特别是对 /etc、/usr、~/.ssh 等敏感目录",
          "Git 危险操作：git reset --hard、git clean -fd、git push --force、git rebase 后强推",
          "磁盘操作：dd、mkfs、fdisk、diskpart（Windows），任何涉及原始磁盘写入的命令",
          "系统操作：shutdown、reboot、systemctl stop/start/restart 关键服务、iptables/ufw 防火墙规则变更",
          "包管理：npm install -g、pip install、apt remove/purge，特别是带 --force 或 --yes 自动确认的命令",
          "环境变量和配置：修改 ~/.bashrc、~/.zshrc、~/.ssh/config、/etc/hosts、环境变量文件，可能导致系统或网络异常"
        ]
      },
      {
        "title": "规则文件模板（可直接复制到项目根目录）",
        "text": "根据你使用的工具选择对应文件名：Cursor 用 .cursorrules，GitHub Copilot 用 .copilot-instructions.md，Claude Code 用 CLAUDE.md。内容可以通用。",
        "code": "# AI Agent 安全规则\n\n## 工作目录限制\n- 只能操作当前项目目录及其子目录\n- 禁止访问上级目录（../）、用户主目录（~）、系统目录（/etc、/usr、/var、/boot）\n- 禁止跟随符号链接到项目目录之外\n\n## 禁止执行的命令\n- rm -rf /、rm -rf ~、rm -rf *（在项目根目录）\n- dd、mkfs、fdisk、diskpart 等磁盘操作\n- shutdown、reboot、systemctl 关键服务操作\n- git reset --hard、git clean -fd、git push --force\n- chmod -R、chown -R 对敏感目录\n\n## 文件操作要求\n- 删除文件前必须先列出将要删除的文件清单，等待人工确认\n- 批量重命名或移动前必须先显示操作预览（源路径 -> 目标路径）\n- 修改配置文件前必须先显示 diff 预览\n- 写入文件前必须确认目标路径在项目目录内\n\n## 终端命令要求\n- 执行任何终端命令前必须说明命令用途和预期影响\n- 高风险命令必须先执行预览版本（如用 ls 代替 rm，用 find 代替 delete）\n- 不要使用 --yes、--force、-f 等自动确认参数，除非人工明确授权\n- 管道命令（|）必须逐段说明每一步的作用\n\n## 异常处理\n- 如果命令执行结果与预期不符，立即停止后续操作并报告\n- 如果遇到权限错误或路径不存在，不要尝试绕过或猜测路径\n- 如果不确定操作是否安全，先询问人工，不要自行判断",
        "language": "markdown"
      },
      {
        "title": "误删事故后的恢复步骤",
        "items": [
          "立即停止 Agent 进程：关闭终端窗口或终止 Agent 进程，不要继续执行任何命令，避免数据被覆盖。",
          "评估损失范围：用 ls、find、du 等只读命令检查哪些文件被删除、影响哪些目录，不要写入任何文件。",
          "从 Git 恢复代码：如果项目使用 Git，先 git status 查看状态，然后用 git checkout 恢复已跟踪的文件，用 git stash 或 reflog 恢复最近的更改。",
          "从备份恢复数据：如果有独立备份（云盘、移动硬盘、时间机器），从备份中恢复未被 Git 跟踪的文件（如配置、文档、数据文件）。",
          "检查符号链接和外部目录：确认删除操作是否通过符号链接影响到项目目录之外的文件，如果有，需要额外恢复。",
          "验证恢复结果：运行项目测试、检查配置文件、确认关键数据完整，不要只看文件存在就认为恢复成功。",
          "记录事故并改进：写下事故原因、影响范围、恢复过程和时间，更新规则文件和检查清单，防止同类事故再次发生。",
          "如果数据非常重要且没有备份：立即停止使用该磁盘（避免数据被覆盖），寻求专业数据恢复服务，不要自行尝试恢复工具。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-browser-tools-vscode-testing-guide",
    "title": "GitHub Copilot 浏览器工具 GA：新手怎样让 Agent 打开网页、测试交互并保留控制权",
    "date": "2026-07-01",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 在 2026 年 7 月 1 日宣布 VS Code 中的 GitHub Copilot 浏览器工具正式可用，Agent 可以驱动真实浏览器打开页面、点击、输入、悬停、拖拽、处理弹窗、读取页面内容、抓取控制台错误和截图。对新手来说，这不是让 Agent 随便接管浏览器，而是把本地网页验证、交互测试和错误复现纳入可审查流程：先用低风险页面练习，再确认共享标签页、隔离会话、权限审批、企业域名控制和测试记录。",
    "tags": [
      "GitHub Copilot",
      "VS Code",
      "浏览器测试"
    ],
    "featured": true,
    "intro": [
      "前端和建站新手最容易跳过的环节，是在真实浏览器里把页面点一遍。按钮能不能提交、弹窗有没有遮挡、控制台有没有报错、移动端菜单是否能打开，这些问题单靠代码阅读很难发现。GitHub Copilot 浏览器工具 GA 的意义，是让 Agent 可以在 VS Code 的集成浏览器里执行这些动作，并把页面内容、错误和截图带回对话。",
      "但这类能力也更接近真实操作，不能当作“自动点完就算”。官方资料强调，用户自己打开的标签页默认不会被 Agent 读取，必须选择 Share with Agent；Agent 自己打开的页面使用隔离会话；摄像头、麦克风、位置、通知和剪贴板读取等敏感权限仍需要用户批准。新手应该先把它当作测试助手，而不是让它直接处理登录态、支付、账号设置或生产后台。"
    ],
    "audience": [
      "正在学习 HTML、CSS、JavaScript 或 React，希望让 Copilot 帮忙检查页面交互、控制台错误和布局状态的新手。",
      "维护个人站点、课程项目或小型工具，需要把“打开页面、点按钮、看报错、截图复核”写进发布检查的人。",
      "准备在团队中启用 VS Code Agent 浏览器能力，但需要先理解共享标签页、隔离会话、权限审批和网络域名限制的管理员或学生负责人。"
    ],
    "format": [
      "适合整理成“测试页面 / 操作步骤 / 预期结果 / Agent 实际结果 / 控制台错误 / 截图证据 / 是否需要人工复核”的浏览器验收表。",
      "可配一份 VS Code 设置核对清单，记录 `workbench.browser.enableChatTools`、域名 allow/deny、工作区信任、是否共享人工打开的标签页，以及测试完成后是否撤销共享。"
    ],
    "roadmap": [
      "先更新 VS Code 和 Copilot 扩展，再确认浏览器工具已经可用。官方说明显示，浏览器工具 GA 后默认开启，管理员可通过 `workbench.browser.enableChatTools` 统一管理。",
      "从本地静态页面或 localhost 测试开始。不要一上来让 Agent 进入带真实账号、客户数据或生产操作的页面；先用一个登录页、计算器、表单或个人站点首页验证基本能力。",
      "让 Agent 自己打开页面做第一轮只读检查。可以要求它读取标题、检查主要按钮、抓取控制台错误、截图并说明观察到的页面状态。这一步不需要共享你已经打开的私人标签页。",
      "再让 Agent 做一条可复现交互流程。示例可以是：打开本地页面，点击菜单，提交空表单，确认错误提示是否出现，最后列出控制台错误和截图结论。",
      "需要共享已有标签页时，手动点击 Share with Agent，并在任务结束后撤销共享。共享页会使用你已有的 cookie 和登录状态；Agent 自己打开的新页则使用隔离会话，这是理解隐私边界的关键。",
      "把权限请求留给人工判断。摄像头、麦克风、位置、通知和剪贴板读取不会被自动批准；如果测试场景需要这些能力，先写清楚为什么需要、在哪个站点触发、什么时候关闭。",
      "把结果写成可复查记录。至少保留测试 URL、浏览器动作、发现的问题、截图或控制台摘要、修改文件和二次验证结果。不要只记录“Agent 说通过”。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Browser tools for GitHub Copilot in VS Code are generally available",
        "url": "https://github.blog/changelog/2026-07-01-browser-tools-for-github-copilot-in-vs-code-are-generally-available/",
        "note": "2026 年 7 月 1 日发布，说明 Copilot Agent 可以驱动真实浏览器、读取页面和控制台、截图，并列出用户控制、企业开关和域名限制。"
      },
      {
        "label": "VS Code Docs：Integrated browser",
        "url": "https://code.visualstudio.com/docs/debugtest/integrated-browser",
        "note": "解释 VS Code 集成浏览器、页面上下文添加、站点权限、会话存储、Agent 浏览器工具、共享标签页和隔离会话。"
      },
      {
        "label": "VS Code Docs：Build and test web apps with browser agent tools",
        "url": "https://code.visualstudio.com/docs/agents/guides/browser-agent-testing-guide",
        "note": "给出用浏览器 Agent 工具构建、测试、调试和修复网页应用的官方练习流程，并提醒共享页面与 Agent 自开页面的会话差异。"
      }
    ],
    "curatedLinks": [
      "浏览器工具的价值在可复现测试，不在让 Agent 代替人工判断敏感操作。",
      "人工打开的标签页默认不共享；需要共享时必须明确点击 Share with Agent，并在完成后撤销。",
      "Agent 自己打开的页面使用隔离会话，适合做无登录或低风险测试。",
      "团队启用前应核对 `workbench.browser.enableChatTools`、网络域名 allow/deny、工作区信任和审批提示。"
    ],
    "downloadIdeas": [
      "建议整理一份浏览器 Agent 测试记录表，字段包括 URL、测试目标、操作步骤、截图、控制台错误、修改文件和二次验证结果。",
      "建议配一份权限与共享核对卡，逐项确认共享标签页、敏感权限、站点会话、域名范围和测试完成后的撤销动作。"
    ],
    "extraSections": [
      {
        "title": "10 分钟练习：让 Agent 检查一个本地页面",
        "items": [
          "打开一个只有 HTML、CSS、JavaScript 的本地练习项目，确保页面可以在浏览器中访问。",
          "在 Copilot Chat 中要求：打开页面，读取主标题，点击主要按钮，提交一次空表单，记录页面提示和控制台错误。",
          "让 Agent 输出三项内容：它执行了哪些浏览器动作、发现了什么问题、需要你人工确认什么。",
          "如果 Agent 修改了代码，要求它再次打开页面验证同一条流程，而不是只说明代码已经修复。",
          "把截图、控制台摘要和二次验证结果写进项目笔记，作为发布前检查依据。"
        ]
      },
      {
        "title": "不要跳过的边界",
        "items": [
          "不要把真实支付、账号安全、后台删除、客户数据导出这类动作交给未复核的浏览器流程。",
          "不要长期共享带登录态的标签页；任务结束后要撤销共享。",
          "不要把浏览器工具当作无头测试框架的完全替代品。稳定流程仍应沉淀到 Playwright、单元测试或人工发布清单里。",
          "不要忽略企业域名限制。allow list 和 deny list 会影响 Agent 与集成浏览器能访问哪些站点。"
        ]
      },
      {
        "title": "可直接复制的提示词",
        "text": "把下面的提示词改成自己的本地地址，用来做第一轮低风险验收。",
        "code": "请打开 http://localhost:3000，完成这条浏览器测试：\n1. 读取页面标题和首屏主要按钮。\n2. 点击主要按钮，记录页面状态变化。\n3. 提交一次空表单，检查是否出现清晰错误提示。\n4. 抓取控制台错误和一张截图。\n5. 用清单列出：通过项、失败项、需要人工确认的项。\n不要登录真实账号，不要执行删除、支付或发送动作。",
        "language": "text"
      }
    ]
  },
  {
    "id": "vercel-services-polyglot-monorepo-checklist",
    "title": "Vercel Services Beta：新手怎样把前端、后端和内部调用放进同一个项目验收",
    "date": "2026-06-30",
    "category": "云端部署",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 30 日宣布 Services 可用，允许在一个 Vercel 项目中部署多个前端和后端服务，并通过 `vercel.json` 的 `services`、顶层 `rewrites` 和内部 `bindings` 管理公开入口与服务间调用。它适合 Next.js 前端加 FastAPI、Express、Go 或 Rust 后端的 polyglot monorepo，但不是把所有应用混在一起的理由。新手应先画清楚公开路由、内部绑定、环境变量、`vercel dev` 本地验证、计费口径和回滚边界，再决定是否迁移。",
    "tags": [
      "Vercel Services",
      "Monorepo",
      "部署验收"
    ],
    "featured": true,
    "intro": [
      "很多小项目一开始只有一个 Next.js 应用，后来逐渐长出 Python API、独立后台、队列消费者或 Go 小服务。最常见的做法是把它们拆成多个 Vercel 项目，再用环境变量和公开域名互相调用。这样能跑起来，但新人很快会遇到三个问题：预览环境不容易对齐、服务间调用走公网、一个改动需要分别看多个部署和日志。",
      "Vercel Services 的重点是把这些服务放回同一个项目里管理。官方说明显示，每个 service 是独立构建单元，顶层 `rewrites` 决定哪些请求能从公网进入某个 service，`bindings` 则让服务端代码通过注入的 URL 私下调用另一个 service。这个能力仍处于 Beta，所以更适合先做低风险验收，而不是直接把生产单体拆成很多服务。"
    ],
    "audience": [
      "已经有前端和一个独立后端，希望在同一个仓库、同一个 Vercel 项目里一起预览、构建和回滚的新手开发者。",
      "正在用 Next.js 加 FastAPI、Express、Hono、Go 或 Rust 服务，但还没有固定服务边界和公开路由记录的小团队。",
      "准备让 AI Agent 或自动化脚本改部署配置，需要一份能人工复核的 `vercel.json` 验收清单的人。"
    ],
    "format": [
      "适合整理成“服务名称 / root / runtime 或 framework / 是否公开 / 顶层 rewrite / 绑定环境变量 / 本地验证 / 费用口径 / 回滚条件”的部署表。",
      "可配套一份最小 `vercel.json` 样例，把公开入口和内部调用分开标记，方便代码审查时确认没有误把内部服务暴露到公网。"
    ],
    "roadmap": [
      "先判断是否真的需要 Services。如果只是一个 Next.js 应用加少量 API routes，继续使用单项目结构更简单；Services 更适合 polyglot monorepo、多后端、不同依赖和不同构建步骤并存的场景。",
      "给每个服务起稳定名称。不要用 `app1`、`api2` 这类临时名字，建议用 `web`、`admin`、`api`、`worker`、`inventory` 这类能看出职责的名称，因为顶层 rewrite、binding 和日志都会引用它们。",
      "把公网入口全部写在顶层 `rewrites`。官方文档说明，服务只有被顶层 rewrite 指向时才接收公开流量；没有 rewrite 的服务默认不从公网进入。新手要把 `/api/(.*)`、`/(.*)` 等入口逐条写清楚。",
      "把内部调用改成 binding，不要硬编码预览域名。调用方 service 声明 `bindings` 后，Vercel 会注入目标 service 的 URL。这样 Preview 调 Preview、Production 调 Production，避免把某个固定 hostname 写死在代码里。",
      "用 `vercel dev` 或 `vercel dev -L` 做本地验证。重点不是只看页面能否打开，而是确认绑定环境变量存在、前端能请求后端、内部服务没有被公网 rewrite 暴露，以及日志能按 service 过滤。",
      "补上权限和鉴权。binding 只解决服务间可达性，不等于业务鉴权。即使目标服务没有公网入口，也要在服务代码里保留调用身份、请求签名或内部权限判断，尤其是订单、账户、文件和管理接口。",
      "最后核对费用和限制。Services 的计算、服务间请求、返回数据和函数限制都有独立口径；如果一次页面请求会触发多个内部调用，就要记录调用链和成本预期，避免迁移后只看同一个域名而忽略后端请求数量。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Run multiple frameworks in one project with Vercel Services",
        "url": "https://vercel.com/changelog/run-multiple-frameworks-in-one-project-with-vercel-services",
        "note": "说明 Services 在 2026 年 6 月 30 日可用，支持同一项目部署多个前端和后端，并通过共享域名、私有调用、统一构建、预览和回滚管理。"
      },
      {
        "label": "Vercel Docs：Services",
        "url": "https://vercel.com/docs/services",
        "note": "解释 Services Beta 的适用场景、`services` 配置、公开 rewrite、内部 binding、本地开发和容器 runtime。"
      },
      {
        "label": "Vercel Docs：Services routing",
        "url": "https://vercel.com/docs/services/routing",
        "note": "说明顶层 `rewrites` 如何决定公网请求进入哪个 service，以及 service 内部路由如何继续处理请求。"
      },
      {
        "label": "Vercel Docs：Service bindings",
        "url": "https://vercel.com/docs/services/bindings",
        "note": "说明 binding 如何让一个 service 的服务端代码通过注入 URL 访问另一个 service，并提醒 binding 不等于业务鉴权。"
      },
      {
        "label": "Vercel Docs：Services Pricing and Limits",
        "url": "https://vercel.com/docs/services/pricing",
        "note": "列出 Services 的计算、服务间请求、数据传输和函数限制口径。"
      }
    ],
    "curatedLinks": [
      "Services 适合有清晰边界的多服务项目，不适合把还没拆清楚的代码强行塞进多个目录。",
      "顶层 `rewrites` 是公网入口清单；没有 rewrite 的服务默认不接收公网请求。",
      "`bindings` 解决内部可达和预览环境对齐，但业务鉴权仍要写在服务代码里。",
      "迁移前要记录服务间调用次数、日志过滤方式、回滚步骤和费用口径。"
    ],
    "downloadIdeas": [
      "建议整理一份 Vercel Services 迁移验收表，字段包括 service 名称、root、framework、公开 rewrite、binding env、是否需要鉴权、本地验证结果和回滚条件。",
      "建议配一份 `vercel.json` 对照模板，把公开路由、内部绑定、运行时和费用备注放在同一页，方便 Pull Request 审查。"
    ],
    "extraSections": [
      {
        "title": "10 分钟最小验收清单",
        "items": [
          "列出项目里真正需要独立构建的前端和后端，不要为了新能力拆分单一应用。",
          "给每个 service 写清楚 `root`，必要时补上 `framework`、`runtime` 或 `entrypoint`。",
          "只把需要公网访问的 service 写进顶层 `rewrites`。",
          "内部后端优先通过 `bindings` 被调用，不要写死预览域名。",
          "运行 `vercel dev` 或 `vercel dev -L`，确认绑定环境变量在服务端函数中可用。",
          "用一个请求链路验证前端、公开 API 和内部服务的日志都能定位到对应 service。",
          "写下回滚方式：恢复旧 `vercel.json`、拆回独立项目，或只保留单 service。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "以为写了 `services` 后所有目录都会自动对外公开，实际公开入口仍由顶层 rewrite 决定。",
          "把 binding 当成鉴权机制，忽略了服务代码里的身份校验和权限判断。",
          "在代码里写死某个 Preview URL，导致分支预览调用到另一个环境。",
          "只看一个域名部署成功，没有统计 service-to-service 调用、Fast Origin Transfer 和函数限制。"
        ]
      },
      {
        "title": "最小配置记录模板",
        "text": "下面的模板适合先放进测试仓库验证。真实项目应按业务路由、鉴权和费用口径补充字段。",
        "code": "services:\n  web:\n    root: frontend/\n    framework: nextjs\n    public_rewrite: /(.*)\n  api:\n    root: backend/\n    framework: fastapi\n    entrypoint: main:app\n    public_rewrite: /api/(.*)\n  inventory:\n    root: services/inventory/\n    framework: express\n    public_rewrite: none\nbindings:\n  api -> inventory:\n    env: INVENTORY_URL\nchecks:\n  local_dev: vercel dev -L\n  public_routes_reviewed: true\n  internal_auth_reviewed: true\n  rollback: restore previous vercel.json",
        "language": "yaml"
      }
    ]
  },
  {
    "id": "vercel-large-functions-5gb-beta-checklist",
    "title": "Vercel Large Functions 5GB Beta：新手怎样判断大依赖、AI 库和浏览器自动化能不能安全部署",
    "date": "2026-06-30",
    "category": "云端部署",
    "readTime": "9 分钟",
    "excerpt": "Vercel Changelog 显示，Vercel Functions 在 Fluid compute 上开始支持 Node.js 和 Python 函数最高 5GB 的包体积 Beta，相比原先 250MB 标准限制提升很大，面向 Python 数据与 AI 库、大型生成客户端、浏览器自动化依赖、图像视频处理包和共享代码较多的路由。新手不要把它理解成“可以不管包体积”，而应先确认项目是否真的超过标准限制、是否启用 Fluid compute、是否只在预览环境试开 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`，并核对 Secure Compute、Static IPs、运行时和成本边界。",
    "tags": [
      "Vercel Functions",
      "Fluid compute",
      "部署验收"
    ],
    "featured": true,
    "intro": [
      "很多新手遇到部署失败时，会先怀疑代码本身。实际在 AI 应用、Python 数据处理、Playwright 浏览器自动化、图像处理和大型 SDK 场景里，函数包体积也经常是失败原因。以前 Vercel Functions 的标准路径主要按 250MB（Python 为 500MB）限制思考，项目一旦把模型文件、浏览器依赖或大型二进制一起打进函数，就需要回到依赖边界、构建产物和运行时约束重新判断。",
      "Vercel 这次把 Large Functions 放到 public beta：在 Fluid compute 上，Node.js 和 Python 函数可以部署最高 5GB 的未压缩包体积。这个变化对 AI 和自动化后端很有用，但它不是让每个函数都变大，也不是替代依赖裁剪。官方说明同时强调：新项目默认符合条件，旧项目可以用 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` 选择加入；只有超过标准限制的函数会走 Large Functions Beta；Secure Compute 和 Static IPs 目前不支持。"
    ],
    "audience": [
      "部署 AI 应用时遇到 Python 库、浏览器自动化依赖、图像视频处理包或大型生成客户端导致函数体积超限的新手开发者。",
      "已经使用 Vercel Functions 和 Fluid compute，但还没有记录包体积、运行时、环境变量和预览验证步骤的个人站长或小团队。",
      "准备把原本拆到外部服务的轻量后台任务迁回 Vercel，但需要先判断成本、运行时限制和回滚路径的人。"
    ],
    "format": [
      "适合整理成“包体积证据 / 是否需要 5GB / Fluid compute 状态 / 预览环境变量 / 部署标识 / 限制核对 / 回滚记录”的部署验收清单。",
      "可配套一份函数依赖记录表，分别记录路由、运行时、最大依赖、构建产物大小、是否超过标准限制、是否触发 Large Functions Beta 和人工结论。"
    ],
    "roadmap": [
      "先确认问题真的是包体积。不要看到 5GB 就直接开启 Beta。先查看部署日志、构建输出和函数大小提示，区分是函数包体积超限、请求体 4.5MB 限制、内存不足、运行时间超限，还是外部依赖下载失败。",
      "把每个函数的依赖拆开看。Large Functions 适合大型 Python 数据与 AI 库、浏览器自动化依赖、图像视频处理包、大型生成客户端和共享代码较多的路由；如果只是误把测试数据、缓存目录、训练产物或无关文件打进函数，优先用 includeFiles、excludeFiles 或框架 tracing 配置清理。",
      "确认项目使用 Fluid compute。官方文档说明 Large Functions 需要 Fluid compute 并启用 Active CPU。新项目通常默认启用；旧项目可以在 Dashboard 的 Functions Settings 或 `vercel.json` 中核对 Fluid compute 状态，别只在本地猜测。",
      "旧项目先只在预览环境打开。对已有项目，设置 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` 后重新部署即可选择加入；建议先把环境变量限制在 Preview，确认部署标识、函数运行、日志和成本观察都正常，再考虑 Production。",
      "核对运行时和不支持场景。Large Functions 目前支持 Node.js 和 Python 函数，不支持 Secure Compute 或 Static IPs 项目。若项目依赖固定出口 IP、私有网络或安全隔离能力，就不能只看 5GB 上限，还要保留原来的部署方案或拆分架构。",
      "部署后看 Dashboard 是否真的使用 Large Functions。官方 changelog 说明 Dashboard 会显示部署是否使用 Large Functions。新手要把这一步当作验收证据：如果函数仍低于标准限制，它应该继续走标准路径，而不是为了启用而启用。",
      "最后写清楚回滚条件。比如预览环境冷启动变慢、成本异常、文件描述符或内存接近上限、Secure Compute/Static IPs 需求无法满足，就把 `VERCEL_SUPPORT_LARGE_FUNCTIONS` 改回 `0` 或移除，并继续做依赖裁剪或任务拆分。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Vercel Functions can now be up to 5GB in package size",
        "url": "https://vercel.com/changelog/vercel-functions-can-now-be-up-to-5-gb-in-package-size-7yAwSyCig0IQDXUIDistvS",
        "note": "说明 Node.js 和 Python Functions 在 Fluid compute 上进入最高 5GB 包体积 public beta，以及旧项目通过 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` 选择加入。"
      },
      {
        "label": "Vercel Docs：Functions Limits - Large functions Beta",
        "url": "https://vercel.com/docs/functions/limitations#large-functions-beta",
        "note": "列出标准 250MB / Python 500MB 限制、Large Functions 最高 5GB、支持运行时、启用方式和 Secure Compute / Static IPs 限制。"
      },
      {
        "label": "Vercel Docs：Fluid compute",
        "url": "https://vercel.com/docs/fluid-compute",
        "note": "解释 Fluid compute 的启用方式、Node.js / Python 支持、并发、bytecode caching、默认限制和设置优先级。"
      }
    ],
    "curatedLinks": [
      "5GB 上限解决的是少数大依赖函数的部署边界，不是鼓励把所有文件都塞进函数包。",
      "先在 Preview 环境用 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` 验证，再决定是否扩大到 Production。",
      "Secure Compute、Static IPs、运行时、内存、文件描述符和请求体大小仍然是硬限制，不能只看包体积。",
      "真正的验收证据应包括部署日志、Dashboard 标识、函数路径、触发样例、回滚条件和人工结论。"
    ],
    "downloadIdeas": [
      "建议整理一份 Vercel 函数包体积核验表，字段包括路由、运行时、最大依赖、构建产物大小、是否超过标准限制、是否启用 Beta、验证结果和回滚条件。",
      "建议配一份部署日志摘录模板，把 Preview 部署 URL、函数运行结果、Dashboard 标识、错误码和人工结论放在同一页。"
    ],
    "extraSections": [
      {
        "title": "10 分钟预览环境验收清单",
        "items": [
          "在部署日志中找到触发包体积问题的函数或路由，而不是只看项目总大小。",
          "确认该函数是 Node.js 或 Python 运行时，并且项目已经启用 Fluid compute。",
          "检查项目是否依赖 Secure Compute 或 Static IPs；如果依赖，先不要开启 Large Functions。",
          "只在 Preview 环境设置 `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`，重新部署一次。",
          "打开 Vercel Dashboard，确认超过标准限制的函数是否显示 Large Functions 相关状态。",
          "用一个低风险请求触发函数，记录响应、日志、耗时和错误码。",
          "写下结论：保留 Beta、继续裁剪依赖，或回滚环境变量。"
        ]
      },
      {
        "title": "常见误判",
        "items": [
          "把请求体 4.5MB 限制误认为函数包体积限制。",
          "把训练数据、缓存目录或浏览器下载产物打进函数，而没有先清理构建输入。",
          "以为启用 5GB 后内存、时长、文件描述符和并发限制也会自动提高。",
          "在 Production 直接开启 Beta，没有先用 Preview 记录部署和回滚证据。"
        ]
      },
      {
        "title": "最小记录模板",
        "text": "下面是一份适合新手在 Preview 环境保留的核验记录。真实字段可以按项目调整，但要保留来源、限制和回滚结论。",
        "code": "source: Vercel Large Functions changelog\nfunction: api/report-export\nruntime: nodejs\ncurrent_size: 310MB uncompressed\nstandard_limit: 250MB\nfluid_compute: enabled\npreview_env: VERCEL_SUPPORT_LARGE_FUNCTIONS=1\nunsupported_features_checked:\n  secure_compute: no\n  static_ips: no\nverification:\n  deploy_status: pass\n  dashboard_large_function_marker: seen\n  sample_request: pass\n  rollback_plan: set VERCEL_SUPPORT_LARGE_FUNCTIONS=0",
        "language": "yaml"
      }
    ]
  },
  {
    "id": "qwen-code-0193-agent-stability-checklist",
    "title": "Qwen Code v0.19.3：新手怎样验收 WebFetch、流式超时、Skills 与 MCP 的稳定性更新",
    "date": "2026-06-28",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "QwenLM/qwen-code 在 2026 年 6 月 28 日发布 v0.19.3，集中更新 WebFetch JSON 回退、OpenAI 流式管线空闲超时、Skills 使用统计、自动生成 Skills 持久化确认、MCP 配置热更新、工具展示分组、团队记忆层和 Web Shell 体验。对新手来说，这不是只看版本号的升级，而是一次终端 Agent 稳定性验收：先做只读任务，再验证联网抓取、长响应、Skills 写入、MCP 重连和工具日志是否能被人工复核。",
    "tags": [
      "Qwen Code",
      "AI Agent",
      "终端工具"
    ],
    "featured": true,
    "intro": [
      "终端 AI Agent 的版本更新很容易让人只看新增功能：能不能抓网页、能不能接 MCP、能不能自动生成技能、能不能让多 Agent 跑得更顺。但真正影响日常使用的是稳定性和可审计性。一次升级后，如果 WebFetch 对异常 JSON 没有清楚回退、流式响应卡住无法超时、Skills 被自动写入却没有确认、MCP 配置变化不能及时重连，后面排查会比写代码本身更耗时间。",
      "Qwen Code v0.19.3 的发布记录显示，这个版本把很多改动放在这些细节上：WebFetch 增加 JSON fallback，OpenAI pipeline 增加 streaming inactivity timeout，CLI 增加 skill usage stats，自动生成 Skills 持久化前需要确认，MCP server 可在设置变化后 live reconcile，TUI 工具展示也按类型分组。新手可以把这次升级当作一套回归测试模板，而不是急着在真实项目里放开自动模式。"
    ],
    "audience": [
      "已经在本地试用 Qwen Code、Codex、Claude Code 或其他终端 Agent，希望比较升级后行为是否稳定的新手开发者。",
      "准备让 Agent 读取网页、调用 MCP server、保存 Skills 或处理长输出，但还没有固定验收记录的个人站长和小团队。",
      "维护中文开发环境、Windows 终端或混合模型 provider 配置，担心升级后出现卡住、误写记忆或工具日志不可读的人。"
    ],
    "format": [
      "适合整理成“升级前备份 / 只读任务 / WebFetch 样例 / 流式超时 / Skills 确认 / MCP 重连 / 工具日志复核”的终端 Agent 验收清单。",
      "可配套一份升级记录表，记录版本号、provider、MCP server、测试任务、命令输出、是否写入 Skills、是否触发超时和人工结论。"
    ],
    "roadmap": [
      "先确认升级来源和版本。发布记录显示 v0.19.3 是 QwenLM/qwen-code 的最新 release，时间为 2026 年 6 月 28 日。升级前先运行当前版本命令，记录安装来源、provider、工作区路径和是否启用了 MCP、Skills、voice、web-shell 等能力。",
      "用只读任务测试 WebFetch 和网络输入。这个版本修复了 WebFetch JSON fallback，并拒绝带 userinfo 的 URL。新手应准备一个普通文档页、一个返回 JSON 的接口和一个故意异常的 URL，确认 Agent 会说明失败原因，而不是把不可信内容直接当作事实。",
      "验证长响应不会无限等待。OpenAI pipeline 增加 streaming inactivity timeout，并提供 `QWEN_STREAM_IDLE_TIMEOUT_MS` 配置。可以选一个低风险总结任务，临时设置较短超时，观察卡住时是否返回可理解错误，再恢复默认值，不要在生产任务里边跑边改。",
      "检查 Skills 和记忆是否需要确认。发布记录提到 skill usage stats、自动生成 Skills 持久化确认、`/remember` 与 auto-extract 解耦、git-shared team memory tier 等变化。新手要重点确认哪些内容会写入个人记忆、项目文件或团队共享层，避免把一次临时提示误保存成长期规则。",
      "对 MCP 做一次配置热更新演练。v0.19.3 支持 settings 变化后 live reconcile MCP servers，Web Shell 也能在 `/mcp` 对话框浏览 server resources。测试时先用一个只读 MCP server，修改配置后确认工具列表、resources、错误提示和重新连接行为，而不是直接接入会修改外部状态的工具。",
      "看工具日志是否更容易复核。TUI 工具展示现在按类型分组，读/搜工具可折叠，修改类工具单独显示；Web Shell 也增强了 markdown 表格和会话侧栏。升级后要检查一次真实小补丁的日志，确认读文件、搜索、写文件和 shell 命令都能分开追踪。",
      "最后再扩大到多 Agent 或自动模式。v0.19.3 修复了多 Agent 运行时的滚动闪烁、重复 provider responses、self-paced loop wakeups 等问题，但这些改动不等于可以直接放开高风险权限。建议先跑只读总结，再跑小文件改动，最后再评估自动模式和多 Agent。"
    ],
    "officialLinks": [
      {
        "label": "Qwen Code GitHub Release：v0.19.3",
        "url": "https://github.com/QwenLM/qwen-code/releases/tag/v0.19.3",
        "note": "2026 年 6 月 28 日发布，包含 WebFetch、流式超时、Skills、MCP、TUI、Web Shell、记忆和 CI 稳定性等变更。"
      },
      {
        "label": "Qwen Code Docs：Overview",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/overview/",
        "note": "官方用户文档入口，用于核对 Qwen Code 的终端 Agent 定位、安装、认证和基础使用方式。"
      },
      {
        "label": "Qwen Code Docs：Agent Skills",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/",
        "note": "用于理解 Skills 的目录、调用、测试和共享方式，配合本次 skill usage stats 与持久化确认变化核对。"
      },
      {
        "label": "Qwen Code Docs：Memory",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/",
        "note": "用于核对 QWEN.md、记忆范围、清理方式和团队共享记忆相关风险。"
      }
    ],
    "curatedLinks": [
      "v0.19.3 的重点不是某一个大功能，而是让联网读取、长响应、MCP、Skills 和工具展示更容易被人复核。",
      "自动生成 Skills 和团队记忆都要先确认写入范围，避免把一次临时经验变成长期规则。",
      "WebFetch、MCP 和多 Agent 都应先用只读任务验收，再逐步扩大到文件修改或外部系统操作。",
      "流式超时和工具日志是排查稳定性的证据，升级记录里要保留测试任务、命令输出和人工结论。"
    ],
    "downloadIdeas": [
      "建议整理一份 Qwen Code 升级验收表，字段包括版本、provider、MCP server、Skills 状态、记忆范围、测试命令和结论。",
      "建议配一份终端 Agent 低风险任务样例，覆盖网页读取、长文本总结、只读 MCP 查询、小文件补丁和回滚记录。"
    ],
    "extraSections": [
      {
        "title": "第一次升级验收清单",
        "items": [
          "记录升级前版本、安装方式、provider 和当前工作区路径。",
          "关闭或限制会修改外部状态的 MCP server，只保留只读测试入口。",
          "用一个普通网页和一个 JSON 接口测试 WebFetch，并记录失败时的错误说明。",
          "运行一次长响应任务，确认流式卡住时有超时或可理解错误。",
          "让 Agent 生成一个临时 Skill，但不要直接持久化，先检查确认提示和保存路径。",
          "修改 MCP 配置后观察工具列表是否重新加载，失败时是否给出明确提示。",
          "执行一个小补丁任务，确认读、搜、写和 shell 输出在日志中容易区分。"
        ]
      },
      {
        "title": "不建议立刻放开的场景",
        "items": [
          "会批量写文件、删除目录或自动提交代码的任务。",
          "会连接生产数据库、发布系统、支付接口或账号管理后台的 MCP 工具。",
          "没有人工复核的自动 Skills 写入、团队记忆写入或多 Agent 长任务。",
          "只看最终回答、不保存命令输出和工具调用记录的升级验证。"
        ]
      },
      {
        "title": "最小记录模板",
        "text": "下面不是固定命令，而是每次升级后建议留下的记录形态。真实命令以官方文档和你自己的安装方式为准。",
        "code": "version: qwen-code v0.19.3\nprovider: Qwen / OpenAI-compatible / local\nworkspace: safe-demo-repo\nchecks:\n  - web_fetch_json: pass or fail reason\n  - stream_idle_timeout: pass or fail reason\n  - skills_confirm: prompt seen / not seen\n  - mcp_reconcile: tools refreshed / error shown\n  - tool_log_review: readable / unclear\nresult: keep / rollback / retest",
        "language": "yaml"
      }
    ]
  },
  {
    "id": "vercel-eve-agent-runs-observability-guide",
    "title": "Vercel eve Agent Runs：新手怎样给 AI Agent 留下可复查的观测记录",
    "date": "2026-06-26",
    "category": "AI Agent",
    "readTime": "9 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 26 日发布 eve Agent Runs 观测能力：eve 项目会在 Vercel 仪表盘自动出现 Agent Runs 标签，展示每次会话的触发方式、耗时、token 使用、turn、模型调用、工具调用和运行时错误。对新手来说，这不是单纯多一个日志页，而是把 Agent 从“跑完了就算”推进到“每一步都能回看、定位和复盘”。上线前应先定义低风险任务、初始化 instrumentation、触发一次可重复运行，再用 Agent Runs 和 OpenTelemetry 导出核对事实。",
    "tags": [
      "Vercel eve",
      "Agent Runs",
      "Observability"
    ],
    "featured": true,
    "intro": [
      "AI Agent 的难点不只在能不能完成任务，还在任务完成后能不能解释：它为什么触发、调用了哪些模型和工具、哪一步变慢、失败是不是来自运行时、token 用量有没有异常。没有这些记录，新手看到的往往只是一个成功或失败的最终回复，很难判断问题是提示词、工具、权限、外部 API 还是平台运行环境。",
      "Vercel 的 eve Agent Runs 把这类信息放进项目仪表盘：每个 eve 项目会自动出现 Agent Runs 视图，开发者可以先看会话级摘要，再向下展开 turn、模型调用、工具调用和运行时错误。官方文档还说明 eve 会以 OpenTelemetry spans 记录运行过程，可以导出到自有观测平台。新手最适合把它当成 Agent 上线前的验收步骤，而不是等线上出错后再临时找日志。"
    ],
    "audience": [
      "正在试用 Vercel eve 或准备把文件夹式 Agent 部署到 Vercel 的前端、全栈和工具开发者。",
      "已经能让 Agent 调用模型和工具，但还没有记录每次会话、turn、耗时、token 和错误来源的新手团队。",
      "希望把 Agent 调试、成本观察和运行时问题定位放进同一个复盘流程的个人站长或小型产品维护者。"
    ],
    "format": [
      "适合整理成“任务边界 / instrumentation / 一次测试运行 / Agent Runs 复核 / OTel 导出 / 成本与保留期限”的 Agent 观测清单。",
      "可配套一份会话复盘表，记录 run id、触发方式、输入、模型调用、工具调用、耗时、token、错误、人工结论和下一步处理。"
    ],
    "roadmap": [
      "先选一个低风险、可重复的 Agent 任务。观测最怕一开始就接入会写数据库、发请求或部署代码的任务。新手可以先做只读总结、文档问答或测试数据解释，保证同一输入能多次触发同一路径，便于比较 run 之间的差异。",
      "确认项目真正使用 eve 并部署到 Vercel。官方 changelog 说明 Agent Runs 会在 eve 项目中自动出现；如果项目不是 eve，或还没有部署到 Vercel 仪表盘下，就不要把普通应用日志误认为 Agent Runs。",
      "按文档完成 instrumentation 初始化。Vercel 文档把 Agent Runs 作为 eve 的主要观测入口，并提供 `agent/instrumentation.ts` 的初始化路径。新手应把初始化文件、导入位置和部署环境写进项目记录，避免本地能看到日志、线上却没有 spans。",
      "触发一次已知输入并记录 run。第一轮不要只看最终回复，要逐层查看 trigger、duration、token usage、turn、model calls、tool calls 和 runtime errors。若工具调用失败，先看错误发生在哪一步，再回到工具参数、权限和外部服务状态核对。",
      "把 Agent Runs 和应用日志一起读。Agent Runs 能解释 Agent 内部步骤，但它不能替代业务日志、请求日志、数据库审计或人工代码审查。涉及外部 API、文件修改、部署和账号权限时，应同时保留业务侧证据。",
      "需要长期留存或跨平台分析时，再配置 OpenTelemetry 导出。eve 文档说明可通过 OTLP 端点导出 spans。新手应先确认导出目标、采样策略、保留期限和敏感字段处理，再把 traces 接到 Langfuse、Datadog 或自有观测系统。",
      "最后设置复盘节奏，而不是无限保存所有细节。Vercel 文档区分不同计划下的 Agent Runs 可见范围、保留期限和使用量限制。团队应定期抽查失败 run、慢 run 和高 token run，把结论写回提示词、工具边界或测试用例。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Trace and debug eve agent sessions with Vercel Observability",
        "url": "https://vercel.com/changelog/eve-agent-observability",
        "note": "2026 年 6 月 26 日发布，说明 eve 项目会出现 Agent Runs 标签，并展示 trigger、duration、token usage、turn、模型调用、工具调用和 runtime errors。"
      },
      {
        "label": "Vercel Docs：eve Observability",
        "url": "https://vercel.com/docs/eve/observability",
        "note": "说明 Agent Runs 的主要入口、instrumentation 初始化、OpenTelemetry spans、OTLP 导出和外部观测平台连接方式。"
      },
      {
        "label": "Vercel Docs：eve Concepts",
        "url": "https://vercel.com/docs/eve/concepts",
        "note": "用于核对 eve 的 agent、tool、turn、runtime 和部署模型，避免把普通日志误认为 Agent 会话观测。"
      },
      {
        "label": "Vercel Docs：eve Pricing",
        "url": "https://vercel.com/docs/eve/pricing",
        "note": "用于核对不同计划下的 Agent Runs 可见性、保留期限、使用量和导出边界。"
      }
    ],
    "curatedLinks": [
      "Agent Runs 的价值不是让 Agent 更自动，而是让每次自动执行都能被人回看和解释。",
      "先用低风险、可重复任务验证观测链路，再考虑接入会修改外部状态的工具。",
      "runtime errors、tool calls 和 token usage 要一起看；只看最终回复很容易漏掉慢步骤和隐藏失败。",
      "OpenTelemetry 导出适合长期分析，但导出前必须确认敏感字段、采样和保留策略。"
    ],
    "downloadIdeas": [
      "建议整理一份 eve Agent Runs 复盘表，字段包括 run id、触发方式、输入、turn 数、模型调用、工具调用、耗时、token、错误和人工结论。",
      "建议配一份 Agent 观测上线清单，包含 instrumentation 文件、导入位置、低风险测试任务、OTel 导出目标、保留期限和复核人。"
    ],
    "extraSections": [
      {
        "title": "第一次验收清单",
        "items": [
          "确认项目使用的是 eve，并已经部署到 Vercel 项目下。",
          "准备一个不会写数据库、不会部署、不会修改文件的测试任务。",
          "按文档创建或检查 instrumentation 初始化文件，并确认线上环境已加载。",
          "触发一次固定输入，记录 run id、开始时间和触发方式。",
          "在 Agent Runs 中逐层查看 turn、model calls、tool calls、runtime errors 和 token usage。",
          "把最终回复和观测记录一起保存，标注哪些结论能由记录证明，哪些还需要人工复核。"
        ]
      },
      {
        "title": "哪些信号需要重点看",
        "items": [
          "同一任务的 duration 突然变长，通常要检查外部工具、模型等待和运行时错误。",
          "token usage 明显升高时，先看是否引入了过大的上下文、重复工具输出或无关文件。",
          "工具调用失败但最终回复仍看似成功时，要把该 run 标记为需要人工复核。",
          "模型调用和工具调用顺序变化时，要确认 prompt、工具 schema 和权限策略是否刚刚变更。",
          "导出到外部观测平台前，先检查 traces 里是否包含用户输入、密钥片段或内部路径。"
        ]
      },
      {
        "title": "最小启动记录",
        "text": "下面不是固定命令，而是新手第一次配置时应保留的记录形态。实际命令以官方文档和项目脚手架为准。",
        "code": "npm install @vercel/eve\n# 创建 agent/instrumentation.ts\n# 在应用入口导入 instrumentation\n# 部署后触发一次低风险 Agent 任务\n# 到 Vercel dashboard -> Agent Runs 复核 run 详情",
        "language": "bash"
      }
    ]
  },
  {
    "id": "vercel-web-analytics-cli-metrics-guide",
    "title": "Vercel Web Analytics CLI：新手怎样用 vercel metrics 查询访问数据并给 Agent 设置边界",
    "date": "2026-06-26",
    "category": "建站工具",
    "readTime": "9 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 26 日宣布，Vercel CLI 可以通过 `vercel metrics` 直接查询 Web Analytics 数据点，包括页面访问、访客和自定义事件。对新手站长来说，这不是把仪表盘搬进命令行这么简单，而是让站点观察、周报整理和 Agent 辅助分析有了可复核的入口。真正要先学会的是：先看 metrics schema，再限定项目、时间窗口、生产环境和输出格式，最后决定哪些问题适合交给 Agent，哪些仍要回到仪表盘和人工判断。",
    "tags": [
      "Vercel CLI",
      "Web Analytics",
      "站点观察"
    ],
    "featured": true,
    "intro": [
      "很多个人站点上线以后，会先看页面有没有被访问、哪些入口增长、哪些内容需要更新。过去这些问题通常在后台仪表盘里手动点击，如果要写周报或让 Agent 帮忙总结，就会出现两个风险：一是复制数据时容易漏掉筛选条件，二是 Agent 只看一张截图，很难知道指标口径和时间范围。",
      "Vercel 这次把 Web Analytics 查询放进 CLI，价值在于让查询本身变成一条可记录的命令。新手可以先用 schema 查看当前账号有哪些 metric、dimension 和 aggregation，再用固定时间窗口查询页面访问、访客或自定义事件。这样做比直接问 Agent“这个站最近怎么样”更可靠，因为每一次结论都能回到命令、项目、环境和数据口径。"
    ],
    "audience": [
      "已经把项目部署在 Vercel，并开启 Web Analytics 或 Speed Insights，希望用命令行复盘访问变化的新手站长。",
      "想让 AI Agent 帮忙整理站点周报、页面表现和活动事件，但不想把账号里的全部观察数据一次性暴露给工具的开发者。",
      "负责多个 Vercel 项目的小团队，需要按项目、时间窗口或维度做只读对比，而不是在仪表盘里反复手动筛选。"
    ],
    "format": [
      "适合整理成“查询前检查、schema 发现、最小命令、JSON 输出、Agent 边界、人工复核”的站点观察清单。",
      "可以配套一份查询记录表，保存项目名、metric-id、时间范围、group-by 维度、输出格式、结论和下一步人工检查。"
    ],
    "roadmap": [
      "先确认项目真的有可查询的数据。Web Analytics 和 Speed Insights 指标可通过 `vercel metrics` 查询，但其他观察类指标可能需要额外能力或计划支持；如果项目刚开启 Analytics，先等到有真实访问数据后再做结论。",
      "从 schema 开始，不要凭记忆写 metric-id。官方文档明确把 schema 视为指标、维度和聚合方式的事实来源。第一次使用时先运行 `vercel metrics schema`，再查看 Web Analytics 相关前缀，确认当前团队账号能查询哪些字段。",
      "每次查询都写清楚项目、环境和时间窗口。新手容易把预览环境、本地测试或多个项目混在一起。建议固定加上 `--project`、`--prod`、`--since` 和 `--granularity`，让同一条命令在下周还能复现。",
      "需要脚本或 Agent 使用时才切换 JSON 输出。人工快速查看可以用默认表格；如果要让 Agent 做比较、生成摘要或放进 CI 记录，应使用结构化输出，并要求 Agent 同时返回使用的命令和字段解释。",
      "不要让 Agent 自由探索所有指标。更稳的方式是先由人选出允许查询的项目、metric-id、时间范围和维度，再让 Agent 只读执行这些命令。涉及用户行为、来源或活动事件时，也要避免把个体级信息当作内容素材。",
      "把 CLI 和仪表盘配合使用。CLI 适合固定问题、分组对比、自动记录和跨项目查询；仪表盘更适合交互式探索、异常确认和上下文理解。两边结论不一致时，先检查时间窗口、时区、过滤条件和项目环境。",
      "最后给结论设置验收条件。一个可靠的站点观察结论至少要包含查询命令、数据时间范围、主要变化、可能原因、不能证明的部分，以及下一次需要人工复核的页面或事件。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Query Web Analytics from the Vercel CLI",
        "url": "https://vercel.com/changelog/query-web-analytics-from-the-vercel-cli",
        "note": "2026 年 6 月 26 日发布，说明 Vercel CLI 可查询页面访问、访客和自定义事件，并可供 coding agent 回答站点表现问题。"
      },
      {
        "label": "Vercel Docs：vercel metrics",
        "url": "https://vercel.com/docs/cli/metrics",
        "note": "说明 schema、metric-id、group-by、aggregation、JSON 输出、Web Analytics / Speed Insights 访问范围和命令示例。"
      },
      {
        "label": "Vercel Docs：Web Analytics",
        "url": "https://vercel.com/docs/analytics/web-analytics",
        "note": "用于核对 Web Analytics 的产品边界、数据用途和仪表盘入口。"
      }
    ],
    "curatedLinks": [
      "`vercel metrics` 的重点不是替代仪表盘，而是让常用观察问题可以被命令化、记录化和复现。",
      "Agent 最适合做只读汇总和趋势解释，不适合在没有 schema 和时间范围的情况下自由猜测站点表现。",
      "Web Analytics 指标适合观察页面和事件变化，但不能单独解释内容质量、用户满意度或技术问题原因。",
      "输出给脚本和 Agent 时优先用 JSON，并保留原始命令；这样结论出错时可以回到同一组输入重新检查。"
    ],
    "downloadIdeas": [
      "建议整理一份 Vercel metrics 查询记录表，字段包括项目、环境、metric-id、时间范围、维度、输出格式、结论和复核人。",
      "建议配一份 Agent 站点观察边界清单，列出允许查询的项目、只读命令、禁止输出的字段和人工复核步骤。"
    ],
    "extraSections": [
      {
        "title": "第一次查询前的检查清单",
        "items": [
          "当前终端已经登录正确的 Vercel 账号和团队。",
          "本地目录已经通过 `vercel link` 绑定到目标项目，或命令里明确写了 `--project`。",
          "项目已经开启 Web Analytics，并且有足够的真实访问数据。",
          "查询只针对生产环境或明确的预览环境，不混用两类数据。",
          "时间范围、粒度和分组维度都写进命令或查询记录。",
          "Agent 只能执行只读查询，并且需要把原始命令和字段解释一起返回。"
        ]
      },
      {
        "title": "适合交给 Agent 的问题",
        "items": [
          "本周访问最多的页面有哪些，和上周相比变化最大的页面是哪几个。",
          "某个活动事件在移动端和桌面端的变化是否一致。",
          "过去 24 小时是否有某个项目的访问量异常下降，需要人工打开仪表盘复核。",
          "把一组 JSON 查询结果整理成简短周报，并列出不能从数据中直接证明的部分。",
          "根据固定的查询模板生成下一次复盘命令，但不自行扩大项目、时间范围或字段。"
        ]
      },
      {
        "title": "最小命令示例",
        "text": "下面示例保留占位符，实际使用前先用 schema 查到当前账号可用的 metric-id 和维度，不要直接照抄字段名。",
        "code": "vercel link\nvercel metrics schema\nvercel metrics schema web_analytics --format json\nvercel metrics <metric-id> --since 7d --granularity 1d --project <project-name> --prod\nvercel metrics <metric-id> --group-by <dimension> --since 24h --limit 5 --project <project-name> --prod --format json",
        "language": "bash"
      }
    ]
  },
  {
    "id": "vercel-ai-sdk-7-upgrade-agent-checklist",
    "title": "Vercel AI SDK 7：新手怎样判断项目能不能升级到 Node 22、ESM 和生产级 Agent",
    "date": "2026-06-25",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 25 日发布 AI SDK 7，定位从模型调用和聊天基础能力扩展到生产级 Agent 平台。官方同时给出两条破坏性要求：Node.js 22 起步、必须使用 ESM imports。对新手来说，这次升级不适合直接在主分支运行 npm update，而应该先做运行时、导入方式、工具权限、长任务持久化和观测记录的升级清单，再用一个低风险分支验证真实接口。",
    "tags": [
      "AI SDK 7",
      "Vercel",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "很多项目最初接入 AI SDK，只是为了做一个聊天框、一次模型调用或简单的流式输出。随着工具调用、Agent、文件输入、图像生成、语音和观测能力逐步进入同一个 SDK，升级版本就不再只是改 package.json。AI SDK 7 这次把重点放在生产 Agent：推理控制、runtimeContext、toolsContext、工具审批、WorkflowAgent、超时、沙箱、OpenTelemetry 和多种 agent harness 都被放到更完整的体系里。",
      "这篇文章不建议新手把所有新能力一次打开。更稳妥的做法是先判断项目能不能满足 Node 22 与 ESM，再挑一个真实但低风险的 AI 接口做迁移试点。能跑通基础调用只是第一步，真正要验收的是：工具是否只拿到必要上下文，高风险动作是否需要审批，长任务中断后能不能恢复，失败和耗时能不能被记录，旧版聊天或流式协议有没有被无意破坏。"
    ],
    "audience": [
      "已经用 AI SDK 5 或 6 做过聊天、工具调用、RAG、文件上传或 Agent 原型的前端和全栈开发者",
      "准备把 AI 功能从本地 demo 推到生产环境，但还没有工具审批、超时、观测和回滚清单的小团队",
      "想学习 AI SDK 7 新能力，却担心 Node 版本、ESM、导入重命名和 API 语义变化的新手"
    ],
    "format": [
      "适合整理成“运行时检查 / ESM 改造 / codemod / 工具上下文 / 审批与超时 / 长任务 / 观测 / 回滚”的升级清单",
      "可配套一份测试分支记录，保存升级命令、变更文件、接口样例、工具调用日志、失败用例和验收结论"
    ],
    "roadmap": [
      "先确认运行时，而不是先改业务代码。AI SDK 7 迁移指南明确要求 Node.js 22 或更高版本，并要求使用 ESM imports。新手应先检查本地 Node、部署平台、CI、serverless runtime、Docker 镜像和 package.json 的 type 设置，确认测试环境和线上环境都能运行同一套版本。",
      "把迁移拆成机械改动和语义复核两层。Vercel 的发布说明提到 v7 提供 codemods 与迁移路径，但 codemod 只能处理大部分导入和重命名。完成机械改动后，还要人工检查 instructions、telemetry、stream、finalStep、runtimeContext、toolsContext 和工具调用结果是否符合旧接口预期。",
      "不要把聊天端点和 Agent 端点混在同一次升级里。先选一个低风险接口，例如内部摘要、草稿生成或测试数据分析，把它迁移到 AI SDK 7；确认响应格式、错误处理、超时、日志和前端展示没有回退后，再继续处理会改文件、查数据库或调用外部 API 的 Agent 场景。",
      "重新设计工具上下文。Vercel 的 runtime/tool context 指南说明，runtimeContext 适合放整个生成或 Agent loop 共享的服务器侧状态，toolsContext 则会按工具自己的 contextSchema 验证后传给对应工具。新手可以把用户 ID、请求 ID、实验分组放进 runtimeContext，把单个工具需要的配置或短期凭据放进对应工具的 toolsContext，避免所有工具共享同一包上下文。",
      "给高风险工具加审批、超时和失败路径。AI SDK 7 发布说明强调 tool approvals、approval replay、first-class timeouts 和 sandbox support。凡是会删除文件、改数据库、发请求、部署、写仓库或消耗大量额度的工具，都应先设置审批策略和超时预算，再记录被拒绝、超时、重试和人工接管时的表现。",
      "长任务只在能复盘时启用 WorkflowAgent。WorkflowAgent 的价值是让执行状态在步骤之间持久保存，适合中断、延迟审批和较长的 Agent 流程。但新手不应把它当成普通函数的替代品：先在测试环境验证状态存储、恢复、重复执行、审批续跑和清理策略，再考虑放到真实任务。",
      "最后补观测和回滚证据。AI SDK 7 强化了 telemetry、@ai-sdk/otel、生命周期回调和 step performance statistics。升级完成后至少保留一组成功请求、一组工具审批、一组超时或失败请求，以及回退到旧分支的步骤。没有这些证据，就很难判断升级是否真的稳定。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：AI SDK 7 is now available",
        "url": "https://vercel.com/changelog/ai-sdk-7",
        "note": "2026 年 6 月 25 日发布，概述 AI SDK 7 的 Agent 平台能力、Node 22 与 ESM 要求、工具审批、WorkflowAgent、观测和 harness 集成。"
      },
      {
        "label": "AI SDK Docs：Migrate AI SDK 6.x to 7.0",
        "url": "https://ai-sdk.dev/v7/docs/migration-guides/migration-guide-7-0",
        "note": "用于核对 Node.js 22、ESM imports、codemods 和具体破坏性变更。"
      },
      {
        "label": "AI SDK Docs：WorkflowAgent",
        "url": "https://ai-sdk.dev/docs/agents/workflow-agent",
        "note": "说明 durable、resumable agent 适合怎样的长任务和恢复场景。"
      },
      {
        "label": "AI SDK Docs：Tools and tool calling",
        "url": "https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling",
        "note": "用于核对工具调用、工具审批、多步调用、onStepFinish、工具输入生命周期和错误处理。"
      },
      {
        "label": "Vercel Guide：Pass state to AI SDK tools and agents with context",
        "url": "https://vercel.com/kb/guide/ai-sdk-runtime-and-tool-context",
        "note": "解释 runtimeContext 与 toolsContext 的边界，以及工具怎样只拿到自己需要的上下文。"
      }
    ],
    "curatedLinks": [
      "AI SDK 7 的重点不是多一个聊天 API，而是把 Agent 的运行、审批、上下文、长任务和观测放到更完整的生产流程里。",
      "Node 22 与 ESM 是升级前置条件；如果部署平台、CI 或旧依赖还停在 CommonJS，先解决运行时再谈新能力。",
      "工具上下文要按最小需要拆分，避免一个工具意外拿到其他工具的配置、用户状态或敏感参数。",
      "长任务、沙箱和 harness 适合逐步试点，不能替代测试、日志、人工审批和回滚方案。"
    ],
    "downloadIdeas": [
      "建议整理一份 AI SDK 7 升级检查表，字段包括 Node 版本、ESM 状态、迁移命令、受影响端点、工具清单、审批策略、超时预算和回滚分支",
      "建议配一份 Agent 验收记录，记录每次工具调用的输入、审批、输出、耗时、失败类型、人工复核和线上观察结论"
    ],
    "extraSections": [
      {
        "title": "升级前检查清单",
        "items": [
          "本地、CI、部署平台和容器镜像都能使用 Node.js 22 或更高版本。",
          "package.json、tsconfig、测试工具和构建工具都能接受 ESM imports。",
          "已经在独立分支运行官方迁移指南中的 codemod，并保留完整 diff。",
          "列出所有 AI 端点：纯文本、流式、工具调用、文件上传、Agent、长任务分别标注。",
          "给会改变外部状态的工具设置审批、超时、日志和人工接管说明。",
          "准备至少一组成功、失败、超时和审批拒绝样例作为验收证据。"
        ]
      },
      {
        "title": "第一条测试分支怎么验收",
        "items": [
          "选择一个不写数据库、不部署、不改文件的低风险 AI 接口先升级。",
          "用固定 prompt 跑旧版本和新版本，对比响应结构、流式事件、错误类型和耗时。",
          "如果接口使用工具，确认每个工具只能读取自己的 toolsContext。",
          "加入一个需要人工批准的工具调用，确认批准、拒绝、超时三种路径都能被记录。",
          "最后再把同一套检查移到更复杂的 Agent 或 WorkflowAgent 场景。"
        ]
      },
      {
        "title": "package.json 最小信号",
        "text": "升级分支里可以先把运行时意图写清楚，避免本地、CI 和线上环境各用一套 Node 版本。",
        "code": "{\n  \"type\": \"module\",\n  \"engines\": {\n    \"node\": \">=22\"\n  },\n  \"scripts\": {\n    \"typecheck\": \"tsc --noEmit\",\n    \"test\": \"node --test\"\n  }\n}",
        "language": "json"
      }
    ]
  },
  {
    "id": "cloudflare-ai-search-cache-freshness-guide",
    "title": "Cloudflare AI Search 相似缓存新鲜度：新手怎样给站内 AI 搜索设置 TTL、清理缓存和验收答案",
    "date": "2026-06-24",
    "category": "AI 建站",
    "readTime": "9 分钟",
    "excerpt": "Cloudflare 在 2026 年 6 月 24 日更新 AI Search 相似缓存控制：缓存默认从固定 30 天改为使用实例的 cache_ttl，默认 48 小时，并支持按需清理实例缓存。对新手站长来说，这不是单纯的性能开关，而是站内 AI 搜索的“答案新鲜度”控制点：资料更新频繁时要缩短 TTL，发布关键内容后要主动清理缓存，并用请求结果和响应头确认用户拿到的是新答案。",
    "tags": [
      "Cloudflare AI Search",
      "RAG",
      "缓存策略"
    ],
    "featured": true,
    "intro": [
      "很多个人站和文档站接入 AI 搜索后，会先关注两个指标：回答够不够快、调用成本会不会太高。相似缓存正好解决这两个问题的一部分：用户问法接近时，可以复用已经生成过的答案，减少重复生成。但它也带来一个容易被忽略的风险：如果站点资料刚刚更新，旧答案仍被复用，读者可能看到已经过期的说明。",
      "Cloudflare AI Search 在 2026 年 6 月 24 日把相似缓存的新鲜度控制做得更明确：缓存时长改为跟随实例的 cache_ttl，默认 48 小时；你可以把 TTL 设在 10 分钟到 6 天之间；当内容有明显更新时，也可以清理实例缓存，让后续相似问题重新生成答案。新手可以把这次更新当成一次 AI 搜索上线前的验收课：先决定资料变化频率，再设置 TTL，最后用一次发布演练确认缓存不会把旧答案留给用户。"
    ],
    "audience": [
      "准备把博客、文档、下载说明或产品帮助页接入 Cloudflare AI Search 的个人站长",
      "已经有 RAG 或站内问答功能，但还没有明确缓存时长、清理动作和验收记录的新手开发者",
      "需要在速度、成本和资料新鲜度之间做取舍的小团队维护者"
    ],
    "format": [
      "适合整理成“资料变化频率 / cache_ttl 选择 / 相似度阈值 / 发布后清理 / HIT-MISS 检查 / 用户验收问题”的 AI 搜索上线清单",
      "可配套一份发布记录表，记录每次内容更新、是否清理缓存、测试问题、响应头和人工复核结论"
    ],
    "roadmap": [
      "先判断资料是不是经常变化。Cloudflare 文档说明，相似缓存会复用语义相近问题的回答，命中后速度更快、成本更低。适合放在常见问答、稳定教程和长期说明页上；如果内容每天变化、价格频繁变化或涉及实时状态，就要缩短 TTL，甚至在关键查询里关闭缓存。",
      "把 TTL 写成可解释的选择，而不是照抄默认值。本次更新后默认值是 48 小时，允许的 cache_ttl 从 600 秒到 518400 秒。新手可以先按资料类型分档：公告和版本页用 10 分钟到 1 小时，普通教程用 24 到 48 小时，长期不变的概念说明再考虑更长时间。",
      "创建或更新实例时同步记录 cache_ttl。Cloudflare REST API 文档说明，AI Search 实例可以通过 API 创建，也可以连接自有网站或 R2 作为数据源。无论使用 Dashboard、API 还是 Wrangler，都要把实例名称、数据源、TTL、相似度阈值和 API token 权限记录下来，方便排查。",
      "发布重要内容后主动清理缓存。Cloudflare changelog 说明，清理相似缓存不会删除已索引内容或源文件，只是阻止继续复用旧缓存，让后续相似查询重新生成答案。对文档站来说，发布“安装步骤、限制、价格、接口路径、版本说明”这类内容后，建议把 purge cache 纳入发布检查。",
      "用一组固定问题验收答案新鲜度。先问一个能命中旧内容的问题，记录答案和 cf-aig-cache-status；更新资料并完成索引后，再清理缓存，重新提问同一问题和一个相似问法。验收重点不是只看页面有没有更新，而是确认 AI 搜索回答是否引用了新资料。",
      "不要把相似缓存当成唯一的准确性保障。文档说明缓存会受到阈值、并发请求、文档块变化和 per-request override 影响。新手应保留人工抽查问题，尤其是涉及账号权限、费用、部署命令和安全设置的回答，避免为了省请求而复用不该复用的答案。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Changelog：Control AI Search similarity cache freshness",
        "url": "https://developers.cloudflare.com/changelog/post/2026-06-24-ai-search-similarity-cache-controls/",
        "note": "2026 年 6 月 24 日发布，说明 cache_ttl 默认 48 小时、可选 10 分钟到 6 天，以及按需清理缓存的入口。"
      },
      {
        "label": "Cloudflare Docs：Similarity cache",
        "url": "https://developers.cloudflare.com/ai-search/configuration/retrieval/cache/",
        "note": "解释相似缓存如何命中、cf-aig-cache-status 响应头、阈值选项、cache_ttl 取值、清理缓存和单次请求覆盖。"
      },
      {
        "label": "Cloudflare Docs：AI Search REST API",
        "url": "https://developers.cloudflare.com/ai-search/get-started/api/",
        "note": "说明创建 AI Search 实例、连接网站或 R2、上传内容、检查索引状态和发起搜索请求的基础步骤。"
      }
    ],
    "curatedLinks": [
      "相似缓存的价值是降低重复生成成本和延迟，但它必须和内容更新节奏一起设计。",
      "默认 48 小时不等于所有站点都适合 48 小时；资料越容易变，TTL 越应该短，发布后越应该清理缓存。",
      "清理缓存不是重建索引，也不会删除源内容；它解决的是旧回答被继续复用的问题。",
      "上线验收要看 AI 搜索的实际回答和响应头，而不是只看站点页面是否已经刷新。"
    ],
    "downloadIdeas": [
      "建议整理一份 AI Search 缓存策略表，字段包括资料类型、更新频率、TTL、是否允许 per-request cache、清理触发条件和验收问题",
      "建议配一份发布后验收记录，记录实例名、内容更新时间、清理缓存时间、测试问题、HIT 或 MISS 状态、人工复核结论"
    ],
    "extraSections": [
      {
        "title": "新手验收清单",
        "items": [
          "确认实例使用的是需要缓存的资料源，而不是实时价格、登录态结果或临时数据。",
          "记录当前 cache_ttl，并说明为什么选择这个时长。",
          "准备三类测试问题：完全相同问法、相似问法、应该返回新资料的问题。",
          "内容更新并完成索引后，执行一次缓存清理或在控制台手动清理。",
          "重新提问并检查回答正文、引用资料和 cf-aig-cache-status。",
          "把清理时间、测试问题和复核结论写进发布记录，方便下次排查。"
        ]
      },
      {
        "title": "清理缓存命令写法",
        "text": "如果使用 API 清理实例缓存，可以把账号、实例名和 token 放在本机环境变量中，命令模板保持简单，避免把真实密钥写进仓库。",
        "code": "curl -X POST \"https://api.cloudflare.com/client/v4/accounts/ACCOUNT_ID/ai-search/instances/INSTANCE_NAME/purge_cache\" \\\n  -H \"Authorization: Bearer CLOUDFLARE_API_TOKEN\"",
        "language": "bash"
      }
    ]
  },
  {
    "id": "github-copilot-cli-terminal-interface-guide",
    "title": "GitHub Copilot CLI 新终端界面：新手怎样把 Issue、PR、MCP、Skills 和插件放进一个可控工作台",
    "date": "2026-06-23",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "GitHub 在 2026 年 6 月 23 日宣布 Copilot CLI 新终端界面正式可用，重点包括在终端标签页里浏览当前仓库的 Issues、Pull requests 和个人 Gists，以及用 /mcp、/skills、/plugin、/settings 在会话内配置工具。对新手来说，这不是把聊天窗口搬进终端，而是把任务来源、上下文引用、外部工具和权限配置放到同一个可检查的开发工作台里。",
    "tags": [
      "GitHub Copilot",
      "Copilot CLI",
      "MCP"
    ],
    "featured": true,
    "intro": [
      "很多新手第一次使用终端 AI Agent 时，会先关注它能不能改代码、能不能跑命令、能不能帮忙提交 PR。真正容易出问题的地方，往往不是模型不会写，而是任务来源、上下文和工具权限分散在不同窗口里：Issue 在浏览器，PR 在网页，MCP 配置在 JSON 文件，skills 又在另一个目录。切换越多，越容易把错误 Issue、过期 PR 或不该启用的工具带进任务。",
      "GitHub Copilot CLI 在 2026 年 6 月 23 日把新终端界面推到正式可用，变化集中在三个方向：会话顶部可以用标签页查看 GitHub 内容；MCP、Skills、Plugins 和 Settings 可以在终端会话里引导式配置；界面本身支持主题、窄终端和屏幕阅读器等可访问性改进。它对新手的价值，不是让 Copilot 自动做更多事，而是让你在开始任务前更容易确认“要处理哪件事、引用了什么上下文、启用了哪些工具”。"
    ],
    "audience": [
      "已经会在终端里使用 GitHub、npm、Vercel 或 Cloudflare CLI，但还不熟悉 AI Agent 工作流的新手开发者",
      "经常从 GitHub Issue 或 Pull Request 开始修 bug、补文档、做代码审查的个人站长和开源维护者",
      "想尝试 MCP、skills 和插件，却担心配置分散、权限过大、工具来源不清楚的团队成员"
    ],
    "format": [
      "适合整理成“选择任务标签页 / 引用 Issue 或 PR / 只读理解 / 最小工具配置 / 小补丁试跑 / 验收与反馈”的终端 Agent 操作清单",
      "可选加深：一份 Copilot CLI 会话记录模板，记录任务来源、引用对象、启用工具、允许目录、执行命令、结果链接和回滚方式"
    ],
    "roadmap": [
      "先从标签页确认任务来源。GitHub 文档说明，交互式 Copilot CLI 会话在 Git 仓库中默认包含 Session、Issues、Pull requests 和 Gists 标签页。新手不要一进入会话就让 Agent 开改，先用标签页找到具体 Issue 或 PR，把它作为引用放进提示中，再要求 Copilot 总结问题、关联文件和建议步骤。",
      "把引用动作和修改动作分开。GitHub changelog 提到可以高亮 Issue 或 PR 后按键把引用放进 prompt，再请 Copilot investigate、fix、comment 或 review。建议第一次只让它调查和列计划，等你确认目标对象、分支和文件范围后，再允许生成补丁或提交评论。",
      "配置 MCP 时先做最小可见性。官方文档说明 GitHub MCP server 已内置，其他 MCP server 可以通过 /mcp add、copilot mcp add、配置文件或 registry 添加，并可限制启用的工具。新手应先选择只读或少量工具，避免直接启用全部外部系统；如果需要 API key，应确认它只存在本机安全位置，不要写进仓库。",
      "把 skills 当成项目规则，而不是魔法按钮。官方 skills 文档要求项目级 skill 放在 .github/skills、.claude/skills 或 .agents/skills 等目录，并包含 SKILL.md。新手可以先写一个很小的项目技能，例如“如何跑测试和构建”，再用 /skills reload 和 /skills info 确认它真的被加载，而不是把大量模糊指令一次塞进去。",
      "插件适合团队复用，但要看清包含内容。GitHub 文档说明插件可以打包 agents、skills、hooks 和 MCP 配置。安装插件前要先看它会带来哪些工具、是否有 hooks、是否会连接远程 MCP 服务；团队共享插件时，应把来源、版本、负责人和卸载方式写进项目文档。",
      "收尾时保留验收证据。每次让 CLI 处理 Issue 或 PR 后，都应留下实际改动 diff、运行过的测试、引用的 Issue/PR 链接、启用的 MCP 或插件列表，以及还需要人工检查的点。这样下次继续会话时，不需要重新猜 Agent 做过什么。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot CLI 新终端界面正式可用",
        "url": "https://github.blog/changelog/2026-06-23-copilot-cli-new-terminal-interface-is-generally-available/",
        "note": "2026 年 6 月 23 日发布，说明标签页、会话内工具配置、主题和可访问性更新，并给出 copilot update 的升级入口。"
      },
      {
        "label": "GitHub Docs：浏览 Issues、Pull requests 和 Gists",
        "url": "https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/browse-issues-prs-gists",
        "note": "说明 Session、Issues、Pull requests、Gists 标签页，以及在终端中查找、引用和打开 GitHub 项目的方式。"
      },
      {
        "label": "GitHub Docs：Adding MCP servers for GitHub Copilot CLI",
        "url": "https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers",
        "note": "用于核对 /mcp add、copilot mcp add、registry、工具限制和 MCP 配置文件位置。"
      },
      {
        "label": "GitHub Docs：Adding agent skills for GitHub Copilot CLI",
        "url": "https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills",
        "note": "说明项目级和个人级 skills 目录、SKILL.md 文件要求，以及 /skills reload 和 /skills info 的验证方式。"
      },
      {
        "label": "GitHub Docs：About GitHub Copilot plugins",
        "url": "https://docs.github.com/en/copilot/concepts/agents/about-plugins",
        "note": "说明插件可以打包 custom agents、skills、hooks 和 MCP server 配置，适合团队复用但需要先审查内容。"
      }
    ],
    "curatedLinks": [
      "新终端界面的重点不是让 Agent 更自动，而是让任务来源、上下文引用和工具配置更容易被人看见。",
      "Issue 或 PR 标签页可以减少复制链接和切换浏览器，但仍要先确认当前仓库、分支、目标对象和修改范围。",
      "MCP、skills 和 plugins 都会扩大 Agent 能力；第一次接入时应从只读、少工具、可回滚开始，不要直接给全部权限。",
      "把终端会话当成可审计工作台：每次任务结束都要记录引用对象、启用工具、执行命令和验收结果。"
    ],
    "downloadIdeas": [
      "可以整理一份 Copilot CLI 任务启动清单，字段包括仓库、Issue/PR、允许目录、启用 MCP、启用 skills、禁止动作和验收命令",
      "可以补一份插件审查表，记录插件来源、包含组件、MCP 连接、hooks 行为、负责人、版本和卸载方式"
    ],
    "extraSections": [
      {
        "title": "第一次试用建议按这个顺序来",
        "items": [
          "运行 copilot update，把 CLI 升级到包含新终端界面的版本。",
          "进入一个真实但低风险的 GitHub 仓库，先只在 Issues 和 Pull requests 标签页中浏览任务。",
          "选中一个 Issue 或 PR 后先让 Copilot 总结上下文，不要立刻让它改文件。",
          "只添加一个必要 MCP server 或一个项目 skill，并记录它的用途和权限。",
          "允许 Copilot 做一个小补丁或文档修改，运行测试后再决定是否继续扩大范围。"
        ]
      },
      {
        "title": "会话记录模板",
        "text": "每次用终端 Agent 处理 GitHub 任务后，建议留下这段短记录，方便复盘和继续。",
        "code": "仓库：\n任务来源：Issue / PR / Gist\n引用链接：\n当前分支：\n启用 MCP：\n启用 skills：\n启用 plugins：\n允许目录：\n禁止动作：\n执行命令：\n测试结果：\n线上或 PR 验收：\n下次继续点：",
        "language": "text"
      }
    ]
  },
  {
    "id": "openai-codex-long-running-workflow-guide",
    "title": "OpenAI Codex 长任务工作流：新手怎样把一次提示变成可核验的持续任务",
    "date": "2026-06-22",
    "category": "AI 效率",
    "readTime": "9 分钟",
    "excerpt": "OpenAI 在 2026 年 6 月 22 日发布 Codex-maxxing for long-running work，介绍 Jason Liu 怎样把 Codex 当成能保存上下文、拆解复杂工作流并跨时间推进任务的持久工作区。对新手来说，重点不是把提示词写得更长，而是给任务补上目标、步骤、记忆、人工监督和验收标准，让 AI Agent 的输出可以被复查、继续和回滚。",
    "tags": [
      "Codex",
      "AI Agent",
      "效率工具"
    ],
    "featured": true,
    "intro": [
      "很多人第一次用 AI 编程工具时，会把它当成“问一句、答一句”的聊天窗口：让它解释报错、写一段函数、补一个 README。这个用法很轻，但一旦任务变成“整理一批资料”“修一个跨文件问题”“生成一份可交付文档”“持续监控反馈再迭代”，单次提示就不够了。OpenAI 在 2026 年 6 月 22 日发布的 Codex-maxxing for long-running work，把重点放在 Codex 怎样帮助工作越过单次提示，变成能持续推进的工作流。",
      "这篇内容值得新手关注，是因为它把“长任务”拆成了几个可以操作的概念：持久线程、可复用记忆、边做边转向、能操作浏览器或本地界面的工具、周期性检查、明确目标和可检查的成果面板。它不是鼓励把所有判断都交给 Agent，而是提醒你：越是长时间运行的任务，越需要写清楚成功标准、保留中间记录、让人能在关键节点复核。"
    ],
    "audience": [
      "已经会用 Codex、Claude Code、GitHub Copilot CLI 或类似 Agent 做小任务，但还不会安排长任务的新手",
      "想让 AI 帮忙维护网站、整理资料、生成文档或跟进 PR 评论，却担心上下文丢失和结果难验收的个人开发者",
      "需要把 AI Agent 放进固定流程的站长、学生和小团队维护者"
    ],
    "format": [
      "适合整理成“目标 / 资料 / 步骤 / 记忆 / 工具权限 / 人工检查点 / 验收输出”的长任务启动清单",
      "可选加深：一份 Codex 长任务记录模板，记录线程目标、当前阶段、证据来源、未确认假设、下次继续点和最终验收结果"
    ],
    "roadmap": [
      "先把目标写成可验收结果。不要只说“帮我优化网站”，而要写清楚要更新哪些页面、需要保留哪些视觉风格、要运行哪些检查、上线后如何判断成功。OpenAI 的介绍强调把大目标拆成可验证步骤；新手可以先从 3 到 6 个明确检查点开始。",
      "把上下文放到可复查的位置。长任务不能只依赖聊天记录，应该把关键决策、来源链接、当前版本、待办和失败原因写进仓库、笔记或 automation memory 这类可 diff 的文件。这样线程压缩、重启或换人接手时，重要信息不会只留在对话里。",
      "给 Agent 分配窄任务，再逐步放权。第一次可以让 Codex 只读总结、列计划或生成候选；通过检查后，再允许它改文件、跑测试、打开浏览器或提交 PR。涉及部署、发消息、删除文件、改密钥和账单操作时，必须保留人工确认点。",
      "用转向和检查点处理长流程。Jason Liu 的原文提到 steering，也就是在 Agent 还在工作时追加方向。新手可以把它理解成“边看结果边补约束”：发现文案偏广告、来源不够权威或测试失败时，及时让 Agent 收窄范围，而不是等它跑完一大段再返工。",
      "最后用固定验收清单收尾。每个长任务都应该留下输出文件、来源列表、执行过的命令、通过的检查、没有做的事项和下次继续建议。没有这些记录，Agent 看似完成了任务，但人很难判断它是否真的可交付。"
    ],
    "officialLinks": [
      {
        "label": "OpenAI：Codex-maxxing for long-running work",
        "url": "https://openai.com/index/codex-maxxing-long-running-work/",
        "note": "2026 年 6 月 22 日发布，介绍 Codex 如何作为持久工作区支持复杂工作流、连续上下文和人工监督。"
      },
      {
        "label": "Jason Liu：Codex-maxxing",
        "url": "https://jxnl.co/writing/2026/05/10/codex-maxxing/",
        "note": "OpenAI 文章指向的原始作者实践文章，包含 durable threads、steering、memory、browser use、heartbeats、goals 和 side panel 等具体经验。"
      },
      {
        "label": "OpenAI Codex GitHub Releases",
        "url": "https://github.com/openai/codex/releases",
        "note": "适合继续跟踪 Codex CLI 与应用能力变化，尤其是插件、预算、时间提醒、多 Agent 与远程执行等长任务相关能力。"
      }
    ],
    "curatedLinks": [
      "长任务的核心不是让提示词变长，而是让目标、资料、步骤、权限和验收结果都能被人复查。",
      "记忆最好写进可见文件或可管理的项目记录里，避免让 Agent 在长对话里积累无法审计的隐性偏好。",
      "越接近真实文件、浏览器、部署和外部服务的任务，越要把人类监督放到关键节点，而不是只在最后看一眼。"
    ],
    "downloadIdeas": [
      "可以整理一份 Codex 长任务启动清单，字段包括目标、资料来源、允许工具、禁止动作、人工检查点和验收命令",
      "可以补一份自动化任务复盘模板，用于记录每次 Agent 长任务的来源、改动、检查结果、线上验证和下次注意事项"
    ],
    "extraSections": [
      {
        "title": "长任务开始前的最小清单",
        "items": [
          "目标：最终要交付什么文件、页面、PR、报告或线上结果。",
          "边界：哪些目录、账号、外部服务和命令不能碰。",
          "资料：优先使用哪些官方链接、仓库、文档或本地文件。",
          "检查：必须运行哪些测试、语法检查、截图或线上验证。",
          "记录：完成后要把结果写到哪里，方便下次继续。"
        ]
      },
      {
        "title": "哪些任务更适合交给 Codex 持续推进",
        "items": [
          "有明确成功标准，例如测试通过、页面生成、来源核验或 PR 评论关闭。",
          "需要跨多个文件或页面整理信息，但每一步都能被人查看 diff。",
          "可以先用只读模式试跑，再逐步允许编辑、运行命令和打开浏览器。",
          "不依赖一次性秘密、不可恢复删除、未授权登录或无法复查的外部动作。"
        ]
      },
      {
        "title": "长任务记录模板",
        "text": "每次让 Agent 跑较长任务前，先留下这段短记录，后续复盘会容易很多。",
        "code": "任务目标：\n资料来源：\n允许工具：\n禁止动作：\n当前阶段：\n人工检查点：\n必须运行的检查：\n完成证据：\n未确认事项：\n下次继续点：",
        "language": "text"
      }
    ]
  },
  {
    "id": "qwen-code-0185-terminal-agent-safety-guide",
    "title": "Qwen Code v0.18.5：新手怎样给终端 AI Agent 做升级前安全检查",
    "date": "2026-06-22",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Qwen Code v0.18.5 在 2026 年 6 月 21 日发布，更新重点集中在终端 Agent 的边界校验、配置解析、路径处理、MCP 资源与提示词展示等稳定性问题。新手不要只把它看成普通小版本升级，更适合借此建立一套终端 AI Agent 的升级前检查：先看工作区边界、忽略规则、环境变量、端口、MCP 与回滚路径，再让 Agent 参与真实项目。",
    "tags": [
      "Qwen Code",
      "终端 Agent",
      "AI 编程"
    ],
    "featured": true,
    "intro": [
      "终端里的 AI Agent 和普通聊天工具不一样。它可以读写文件、运行命令、访问语言服务、调用 MCP 资源、读取忽略规则，甚至把多个 provider 和扩展市场接到同一个工作流里。功能越靠近真实开发环境，升级时越不能只看“有没有新模型”或“回复快不快”，而要确认边界有没有变、配置有没有被严格解析、路径有没有跑出工作区。",
      "Qwen Code v0.18.5 的发布说明里有大量看似琐碎的修复：强制 shell 目录工作区边界、校验 LSP socket 端口、严格解析 token 和并发环境变量、处理 dot-prefixed ignore 文件、限制安装路径和临时路径边界、修复 Windows 文件 mention、支持 MCP resources 并可靠展示 prompts。这些点放在一起，说明终端 Agent 正在从“能跑任务”走向“更适合放进真实仓库”。新手可以把这次更新当成一次升级检查课，而不是单纯追版本号。"
    ],
    "audience": [
      "正在使用 Qwen Code、Codex、Claude Code、Cline、opencode 等终端 AI Agent 的个人开发者",
      "想把 Agent 放进真实仓库、CI 辅助脚本或本地自动化流程，但还没有固定升级检查清单的新手",
      "需要理解工作区边界、MCP、忽略规则、provider 配置和回滚策略的前端、后端与个人站长"
    ],
    "format": [
      "适合整理成“确认版本 / 检查工作区边界 / 核对忽略规则 / 试跑只读任务 / 验证 MCP 与端口 / 小范围回滚”的升级清单",
      "可选加深：一份终端 Agent 升级记录模板，记录版本、命令、配置变更、试跑仓库、失败现象和回退方式"
    ],
    "roadmap": [
      "先确认你升级的到底是哪一个入口。Qwen Code 有终端、VS Code Companion、GitHub Actions、MCP、skills、hooks、channels 等能力。第一次升级不要同时改全局配置、项目配置和 provider；先记录当前版本、安装来源、默认模型、登录方式和项目根目录。",
      "把工作区边界放在第一位。v0.18.5 提到 shell directory workspace boundary、installation path boundaries、temp path boundaries、custom theme home boundary、sibling paths absolute 等修复。新手可以用一个测试仓库试跑读取、搜索、生成补丁和临时文件任务，确认 Agent 不会把输出写到项目外，也不会把临时上传或安装路径混进仓库。",
      "核对忽略规则和 dotfile。发布说明提到 dot-prefixed ignore 文件、dot-prefixed plans 目录、dotfile paths in Web Shell sendFile 等处理。升级后建议检查 .gitignore、.qwenignore、AGENTS.md、skills、plans、.env.example 这类文件是否仍按预期被读取或跳过，尤其不要让 .env、token、私有配置被误发给远端工具。",
      "把环境变量和端口当成输入校验问题。v0.18.5 严格解析 max output token、tool concurrency、FORCE_HYPERLINK、NO_PROXY ports、server ports、LSP socket ports 和若干整数型配置。升级后不要只跑一次普通问答，应该试一组边界值和错误值，确认工具给出可理解错误，而不是静默降级或让任务卡住。",
      "最后再打开 MCP 和扩展能力。发布说明新增 MCP resources 与 prompts 展示，也修复了 provider、marketplace、OAuth token response、ACP glob max results 等问题。建议先让 Agent 列出可用 MCP 资源和提示词，不立刻执行写入型工具；确认来源、权限和日志都清楚以后，再放到真实项目中。"
    ],
    "officialLinks": [
      {
        "label": "Qwen Code v0.18.5 GitHub Release",
        "url": "https://github.com/QwenLM/qwen-code/releases/tag/v0.18.5",
        "note": "2026 年 6 月 21 日发布，包含工作区边界、忽略规则、端口、环境变量、MCP resources 与 prompts 等修复和改进。"
      },
      {
        "label": "Qwen Code Docs：Overview",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/overview/",
        "note": "官方用户文档入口，说明 Qwen Code 是运行在终端里的 agentic coding tool，并列出安装、启动、MCP、skills、approval、sandboxing 等能力。"
      },
      {
        "label": "QwenLM/qwen-code GitHub Repository",
        "url": "https://github.com/QwenLM/qwen-code",
        "note": "官方开源仓库，适合继续查看 README、issues、pull requests、release assets 和后续补丁。"
      }
    ],
    "curatedLinks": [
      "终端 Agent 升级不是换一个聊天窗口，而是更新一个能读写文件和运行命令的本地开发工具，必须先看边界和回滚。",
      "发布说明里大量“严格解析”和“路径边界”类修复，通常比炫目的模型入口更值得新手关注，因为它们直接影响误操作风险。",
      "MCP resources 和 prompts 能提高上下文质量，但也会扩大可见资源范围；第一次接入时应先列清楚来源和权限，再允许写入型动作。"
    ],
    "downloadIdeas": [
      "可以整理一份终端 Agent 升级记录表，字段包括工具、旧版本、新版本、安装来源、试跑仓库、配置变更、失败现象和回退命令",
      "可以补一份 Qwen Code 工作区边界检查清单，覆盖忽略规则、临时路径、MCP 资源、provider 配置和环境变量"
    ],
    "extraSections": [
      {
        "title": "升级前先记录这些信息",
        "items": [
          "当前版本：运行工具自带的 version 命令或查看 GitHub Release tag。",
          "安装来源：npm、独立安装脚本、桌面端、VS Code 扩展或 CI 镜像。",
          "项目根目录：确认当前 shell 所在目录就是准备让 Agent 操作的仓库。",
          "登录方式：API Key、Alibaba Cloud Coding Plan、第三方 provider 或本地配置。",
          "回退方式：记录旧版本安装命令、锁定版本方式和配置备份位置。"
        ]
      },
      {
        "title": "建议做的三次试跑",
        "items": [
          "只读试跑：让 Agent 总结项目结构，不允许编辑文件，观察它是否尊重忽略规则。",
          "小补丁试跑：让 Agent 修改一个非关键文档或测试文件，确认 diff 只落在预期目录。",
          "MCP 试跑：只让 Agent 列出 resources 和 prompts，不执行写入型工具，先核对来源与权限。"
        ]
      },
      {
        "title": "升级记录模板",
        "text": "每次升级终端 Agent，都建议留下这份短记录，方便出现路径、权限或 provider 问题时回退。",
        "code": "工具名称：Qwen Code\n旧版本：\n新版本：v0.18.5\n安装来源：\n试跑仓库：\n改动配置：\n只读试跑结果：\n小补丁试跑结果：\nMCP 资源核对：\n是否保留升级：\n回退命令：",
        "language": "text"
      }
    ]
  },
  {
    "id": "checkmarx-ai-supply-chain-mcp-security-guide",
    "title": "Checkmarx AI Supply Chain 与 MCP Server：新手怎样给 AI 代码资产做安全盘点",
    "date": "2026-06-21",
    "category": "AI 安全",
    "readTime": "10 分钟",
    "excerpt": "Checkmarx One 3.60 在 2026 年 6 月 21 日把 MCP Server 和 AI Supply Chain scanner 推到 GA：开发者可以在 Claude、Cursor、Windsurf、Kiro、Copilot Chat 等 IDE 或 AI 助手里进入安全工作流，同时让仓库扫描识别模型、AI SDK、AI Agent、MCP client/server 等资产。新手更应该先把它理解成 AI 资产清点与权限治理入口，而不是让聊天窗口直接替代安全复核。",
    "tags": [
      "Checkmarx",
      "AI Supply Chain",
      "MCP"
    ],
    "featured": true,
    "intro": [
      "AI 编程工具进入团队以后，安全问题不再只看传统依赖包和漏洞编号。仓库里可能出现模型调用、AI SDK、Agent 配置、MCP client、MCP server、提示词规则、自动修复脚本和 IDE 助手连接配置。它们看起来像普通代码或配置，但一旦被 Agent 自动调用，就会影响代码读写、数据访问、扫描结果解释和修复建议。Checkmarx One 3.60 在 2026 年 6 月 21 日新增 MCP Server 与 AI Supply Chain scanner，正好说明 AppSec 工具开始把这些 AI 资产纳入正式扫描和工作流。",
      "这件事对新手的启发很直接：不要只问“我的项目用了哪个大模型”，而要先列清楚项目里有哪些 AI 相关入口、它们从哪里来、能访问什么、由谁触发、扫描结果怎样复核。MCP Server 让安全平台可以被 AI 助手和 IDE 聊天界面调用，但越方便越需要边界；AI Supply Chain scanner 可以在代码仓库集成项目里自动扫描 AI 资产，但扫描结果仍要结合仓库权限、分支策略和人工判断来处理。"
    ],
    "audience": [
      "正在把 Claude、Cursor、Windsurf、Kiro、GitHub Copilot Chat 或自建 MCP 工具接入代码安全流程的开发者",
      "想知道仓库里有哪些模型、AI SDK、AI Agent、MCP client/server，但还没有固定盘点方法的个人站长和小团队",
      "刚开始接触 AI supply chain、AI-BOM、MCP 与 AppSec 工作流，希望先建立安全边界的新手"
    ],
    "format": [
      "适合整理成“识别 AI 资产 / 分清调用入口 / 最小权限连接 MCP / 导出 AI-BOM / 人工复核修复建议”的检查清单",
      "可选加深：一份 AI 代码资产台账模板，记录资产类型、提供方、项目、应用、最近扫描时间、负责人和下线条件"
    ],
    "roadmap": [
      "先把仓库里的 AI 入口列出来。不要只搜索 OpenAI、Gemini、Claude 这类模型名，也要看 package.json、requirements.txt、配置目录、CI 脚本、MCP 配置、IDE 配置和 Agent instructions。目标是知道哪些代码会调用模型，哪些工具会被 Agent 调用，哪些配置会影响安全扫描和自动修复。",
      "给每个入口补上资产信息。至少记录资产类型、名称、提供方、所在项目、关联应用和负责人。Checkmarx 文档把 AI model、AI library、AI SDK、AI agent、MCP client、MCP server 都作为 AI Supply Chain Global Inventory 中可以展示的资产类型；新手可以照这个维度先做一张轻量表。",
      "把 MCP 接入当成权限工作流，而不是普通聊天插件。Checkmarx 的 MCP Server 面向 AI assistant 和 IDE chat，复用 Checkmarx One 现有认证与 RBAC，并提到 OAuth client、Dynamic Client Registration 和审计日志。实际接入时应先用只读查询、最小角色和测试项目验证，确认不会让助手越权修改策略或误触发修复。",
      "开启仓库集成扫描时先看分支和触发器。Checkmarx 说明 AI Supply Chain scanner 可在 Code Repository Integration 项目中启用，并按 SCM 事件自动触发。新手要先确认哪些仓库、哪些分支、哪些 PR 会触发扫描，避免把实验仓库、过期 fork 或不该公开的 AI 配置混进同一套结果。",
      "最后再处理修复建议。聊天界面里能查看和修复漏洞并不代表应该直接一键接受。建议把 AI 助手给出的解释、相关文件、风险等级、变更建议和人工复核结论写进 PR 或安全工单；涉及依赖升级、权限变更、MCP 配置修改时，先跑测试和扫描，再合并。"
    ],
    "officialLinks": [
      {
        "label": "Checkmarx One 3.60 Release Notes",
        "url": "https://docs.checkmarx.com/en/34965-281369-multi-tenant-current.html",
        "note": "发布 MCP Server 与 AI Supply Chain scanner GA，说明 IDE/AI assistant 接入、RBAC、审计日志和仓库集成扫描能力。"
      },
      {
        "label": "Checkmarx Docs：MCP Server",
        "url": "https://docs.checkmarx.com/en/34965-659697-mcp-server---interacting-with-checkmarx-one-via-ai-assistant.html",
        "note": "用于核对 MCP Server 与 AI assistant、IDE chat、认证和安全工作流的边界。"
      },
      {
        "label": "Checkmarx Docs：Navigating AI Supply Chain Security",
        "url": "https://docs.checkmarx.com/en/34965-591189-navigating-ai-supply-chain-security.html",
        "note": "说明 AI Supply Chain Global Inventory、资产类型字段和 AI-BOM JSON 导出。"
      },
      {
        "label": "Checkmarx One integrations",
        "url": "https://docs.checkmarx.com/en/34965-68614-checkmarx-one-integrations.html",
        "note": "适合继续核对仓库、CI/CD 和插件接入方式，避免只从聊天入口理解安全流程。"
      }
    ],
    "curatedLinks": [
      "AI 资产清点不是为了追热点，而是为了知道哪些模型、SDK、Agent 和 MCP 入口真正进入了代码与 CI/CD。",
      "MCP Server 能让 AI 助手更快进入安全工作流，但认证、RBAC、审计日志和人工复核仍是上线前的基本边界。",
      "AI-BOM 可以作为审计和合规材料的起点；它不能自动证明安全，只能帮助团队发现资产、排序风险并跟踪负责人。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 代码资产台账 CSV，字段包括资产类型、名称、提供方、项目、应用、负责人、最近扫描时间和处理状态",
      "可以补一份 MCP 接入前检查表，覆盖 OAuth/RBAC、只读试跑、审计日志、触发器范围、人工复核和撤销路径"
    ],
    "extraSections": [
      {
        "title": "第一次盘点可以从这些文件开始",
        "items": [
          "依赖清单：package.json、pnpm-lock.yaml、requirements.txt、pyproject.toml、go.mod、Dockerfile。",
          "Agent 配置：AGENTS.md、CLAUDE.md、.cursor、.windsurf、.github/copilot、skills 或 prompts 目录。",
          "MCP 配置：本地或仓库内记录的 mcpServers、server URL、stdio 命令、OAuth client 信息和工具权限。",
          "CI/CD：GitHub Actions、GitLab CI、Vercel、Cloudflare、Docker、Checkmarx 或其他扫描触发器。",
          "人工记录：谁批准接入、谁负责复核、怎样撤销、扫描失败时是否阻断合并。"
        ]
      },
      {
        "title": "AI 资产台账模板",
        "text": "即使暂时没有企业级扫描工具，也可以先用最小台账建立习惯。",
        "code": "资产类型：\n资产名称：\n提供方：\n所在仓库/项目：\n关联应用：\n触发方式：\n权限范围：\n最近扫描时间：\n负责人：\n处理状态：",
        "language": "text"
      }
    ]
  },
  {
    "id": "cloudflare-temporary-accounts-agent-deploy-guide",
    "title": "Cloudflare 临时账号：新手怎样让 AI Agent 先部署、再认领和验收 Worker",
    "date": "2026-06-19",
    "category": "AI 建站",
    "readTime": "10 分钟",
    "excerpt": "Cloudflare 在 2026 年 6 月 19 日推出面向 AI Agent 的 Temporary Accounts：没有 Cloudflare 登录态时，Agent 可以通过 Wrangler 的临时部署流程先把 Worker 发布到 60 分钟预览账号，再把 claim URL 交给人确认。新手重点不是“无账号上线”，而是学会给 Agent 建立可丢弃、可验收、可认领的部署闭环。",
    "tags": [
      "Cloudflare Workers",
      "AI Agent",
      "Wrangler"
    ],
    "featured": true,
    "intro": [
      "AI 编程助手越来越常做“写代码、部署、curl 验证、再修改”的闭环。问题在于，部署平台通常需要浏览器登录、OAuth 授权、复制 API token 或多因素认证。对坐在旁边的 copilot 来说，这只是打断；对后台运行的 Agent 来说，这往往会让任务卡住。Cloudflare 在 2026 年 6 月 19 日发布 Temporary Accounts for Agents，核心是让 Wrangler 在没有凭据时提示并支持临时部署。",
      "这件事对新手建站很实用，但也容易被误读。`wrangler deploy --temporary` 不是替代正式账号、CI/CD 或生产发布的万能入口；它更适合一次性原型、Agent 试跑、教学演示和第一次验证部署链路。正确用法是：让 Agent 先部署到临时预览账号，拿到 60 分钟内可认领的 claim URL，再由人检查代码、访问结果、资源范围和是否需要转为正式账号。"
    ],
    "audience": [
      "正在用 Codex、Claude Code、GitHub Copilot、Qwen Code 等 Agent 写 Cloudflare Workers、API 或小型网站的开发者",
      "想让 Agent 自动完成部署和回归验证，但还不想把正式 Cloudflare token 交给临时任务的新手",
      "需要演示“写代码到线上预览”闭环的个人站长、教程作者和小团队"
    ],
    "format": [
      "适合整理成“安装 Wrangler / 让 Agent 先普通 deploy / 按提示改用 temporary / 访问预览 / 决定是否认领”的试跑流程",
      "可选加深：一份 Agent 部署验收表，记录生成的 Worker、预览地址、claim 截止时间、人工复核人和是否删除或认领"
    ],
    "roadmap": [
      "先更新 Wrangler，并确认任务确实适合临时部署。Cloudflare 文档要求使用支持临时部署的 Wrangler 版本；如果你已经有正式账号、生产项目或 CI/CD，就应继续用 `wrangler login`、API token 或现有部署流水线，不要为了省步骤把生产发布改成临时账号。",
      "给 Agent 一个很窄的部署任务。第一次不要让它接入数据库、支付、真实邮件或生产域名，只让它创建一个最小 Worker、静态响应或 demo API。提示词里可以要求它部署后自己访问预览 URL，并把响应内容、命令输出摘要和不确定点交回来。",
      "让 Agent 先尝试普通 `wrangler deploy`。如果当前环境没有 Cloudflare 凭据，Wrangler 会提示可以改用 `--temporary`。这一步很重要，因为 Agent 是从官方 CLI 输出里发现临时流程，而不是靠你提前把 token 或账号信息写进提示词。",
      "部署成功后做验收，而不是只看“已上线”。至少检查 Worker URL 是否能访问、返回内容是否和代码一致、是否创建了不该创建的资源、claim URL 的有效时间、以及代码仓库里有没有残留临时 token、日志或多余配置。",
      "最后决定认领、丢弃还是重做。如果 demo 值得保留，人在 60 分钟窗口内打开 claim URL，把临时账号转成自己的正式账号；如果只是一次试跑，允许它过期即可。不要把临时账号当成长期托管、生产域名绑定或自动化账单入口。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Blog：Temporary Cloudflare Accounts for AI agents",
        "url": "https://blog.cloudflare.com/temporary-accounts/",
        "note": "发布 Temporary Accounts for Agents，说明 Agent 可通过 Wrangler 临时部署 Worker，并在 60 分钟窗口内由人认领。"
      },
      {
        "label": "Cloudflare Docs：Claim deployments (temporary accounts)",
        "url": "https://developers.cloudflare.com/workers/platform/claim-deployments/",
        "note": "官方操作文档，说明适用场景、Wrangler 版本要求、`--temporary` 流程、claim URL 和生产场景限制。"
      },
      {
        "label": "Cloudflare Docs：Workers deploy command",
        "url": "https://developers.cloudflare.com/workers/wrangler/commands/workers/",
        "note": "用于核对 `wrangler deploy --temporary` 在 Workers deploy 命令中的定位、限制和凭据行为。"
      },
      {
        "label": "Cloudflare Docs：Wrangler",
        "url": "https://developers.cloudflare.com/workers/wrangler/",
        "note": "Wrangler 是 Cloudflare Developer Platform CLI，临时部署流程也建立在这个官方 CLI 入口上。"
      }
    ],
    "curatedLinks": [
      "临时账号最适合“先让 Agent 证明它能部署并自检”，不适合绕过生产账号、权限审批或长期运维流程。",
      "对 Agent 来说，部署不是终点；它必须返回可访问地址、验证结果、命令摘要和需要人确认的 claim 信息。",
      "如果项目已经有正式 Cloudflare 凭据或 CI/CD，临时部署反而可能制造混乱，应继续使用可审计的正式部署链路。"
    ],
    "downloadIdeas": [
      "可以整理一份 Agent 临时部署验收表，包含 Worker 名称、预览 URL、claim 截止时间、响应检查和人工决定",
      "可以补一个最小 Worker demo，让新手比较本地 dev、正式 deploy 与 temporary deploy 的边界"
    ],
    "extraSections": [
      {
        "title": "第一次试跑流程",
        "items": [
          "新建一个空目录或 demo 仓库，不要复用生产站点目录。",
          "安装或更新 Wrangler，并让 Agent 读取官方文档确认当前命令。",
          "让 Agent 创建一个最小 Worker，例如返回一段纯文本或 JSON。",
          "要求 Agent 先运行普通 deploy；如果 Wrangler 提示无凭据，再按提示使用 temporary deploy。",
          "拿到预览地址后，让 Agent 自己访问一次，并把返回内容、HTTP 状态和 claim URL 摘要交给你。"
        ]
      },
      {
        "title": "部署验收记录模板",
        "text": "每次让 Agent 做临时部署，都建议留下这份短记录，避免几小时后忘记哪个预览来自哪次任务。",
        "code": "任务目标：\nWorker 名称：\n预览 URL：\nclaim 截止时间：\nAgent 自检结果：\n人工复核结论：\n认领 / 丢弃 / 重做：",
        "language": "text"
      },
      {
        "title": "什么时候不要用临时账号",
        "items": [
          "项目已经绑定生产域名、真实数据库、队列、KV、R2 或账单资源。",
          "团队要求所有部署都必须走 GitHub Actions、审批记录或变更单。",
          "Agent 需要长期维护同一个 Worker，而不是完成一次可丢弃预览。",
          "你无法在 60 分钟内检查 claim URL，也不确定部署出来的资源是否应该保留。"
        ]
      }
    ]
  },
  {
    "id": "google-a2a-collaborative-agents-guide",
    "title": "Google A2A 协作 Agent：新手怎样理解多智能体交接、边界和验收",
    "date": "2026-06-18",
    "category": "AI Agent",
    "readTime": "10 分钟",
    "excerpt": "Google Developers Blog 在 2026 年 6 月 18 日回顾 A2A 协议一周年，重点不只是“多个 Agent 能聊天”，而是让专门 Agent 在安全边界内承接任务、避免主 Agent 上下文污染，并通过标准协议分发工作负载。新手可以先从只读交接、身份边界和结果验收开始理解。",
    "tags": [
      "A2A",
      "AI Agent",
      "Google"
    ],
    "featured": true,
    "intro": [
      "很多人第一次听到多智能体协作，会把它想成“让几个聊天机器人互相对话”。真正落到工程里，问题更具体：主 Agent 不应该把所有内部数据库、专业模型、客户信息和工具调用都塞进自己的上下文；它应该能把一个明确任务交给更合适的专门 Agent，并且只拿回必要结果。这就是 Google 在 2026 年 6 月 18 日文章里强调的 A2A 场景：Agent 之间需要一种共同语言，既能交接任务，也能保持安全边界。",
      "A2A 的价值不在于替代 REST API 或 MCP。API 更像固定接口，MCP 更偏 Agent 调工具和数据源，而 A2A 关注 Agent 与 Agent 之间怎样发现、委派、协作和返回结果。对新手来说，第一步不是马上搭一个复杂的多 Agent 系统，而是把“什么时候该交接”“交给谁”“暴露什么信息”“如何验收结果”四个问题写清楚。"
    ],
    "audience": [
      "正在用 Gemini CLI、GitHub Copilot、Claude Code、Codex 或内部 Agent 做研发自动化的开发者",
      "想把客服、数据分析、DevOps、文档检索等任务拆成多个专门 Agent，但担心权限和上下文失控的团队",
      "刚学习 MCP、A2A、ARD 等 Agent 协议，希望先建立正确边界感的新手"
    ],
    "format": [
      "适合整理成“主 Agent 识别任务 / 专门 Agent 承接 / 最小上下文交接 / 结果验收 / 审计记录”的实践清单",
      "可选加深：一份 A2A 与 MCP 对照表，帮助读者判断某个需求是调工具、找资源，还是委派给另一个 Agent"
    ],
    "roadmap": [
      "先判断任务是否真的需要另一个 Agent。读取一个文件、查一次文档、调用一个稳定 API，通常用普通工具或 MCP 就够了；需要专门 Agent 的场景通常包含专业流程、长任务、多步骤判断、敏感数据隔离或独立团队维护的能力。",
      "把交接内容写窄。主 Agent 不要把整段聊天历史、完整仓库、全部客户数据都转交出去，而是只提供任务目标、必要输入、权限范围、截止条件和输出格式。这样可以减少上下文污染，也能降低专门 Agent 看到无关敏感信息的概率。",
      "给专门 Agent 设置可验收输出。不要只说“帮我分析一下”，而是要求它返回结论、证据、使用的资源、未确认假设和下一步建议。涉及写入、发消息、下单、授权、部署等动作时，先让它产出计划和差异，再由人或主系统确认。",
      "用小场景试跑。可以从只读 DevOps 排查、文档问答、测试失败归因或数据报表说明开始；先记录每次交接的输入、接收方、返回结果和人工复核结论，再考虑引入自动触发、跨平台工单或生产系统写入。"
    ],
    "officialLinks": [
      {
        "label": "Google Developers Blog：How A2A is Building a World of Collaborative Agents",
        "url": "https://developers.googleblog.com/how-a2a-is-building-a-world-of-collaborative-agents/",
        "note": "说明 A2A 一周年进展，并用安全边界、零上下文污染、动态协作和工作负载分发解释协议价值。"
      },
      {
        "label": "Agent2Agent Protocol GitHub Repository",
        "url": "https://github.com/a2aproject/A2A",
        "note": "A2A 官方开源仓库，包含协议说明、SDK 入口、Agent Discovery 与协作路线图。"
      },
      {
        "label": "A2A Python SDK",
        "url": "https://github.com/a2aproject/a2a-python",
        "note": "官方 Python SDK，适合核对 1.0 兼容性、传输方式和服务端/客户端能力。"
      },
      {
        "label": "A2A JavaScript SDK",
        "url": "https://github.com/a2aproject/a2a-js",
        "note": "官方 JavaScript SDK，适合前端或 Node.js 生态读者了解当前支持状态。"
      }
    ],
    "curatedLinks": [
      "A2A 不是让主 Agent 变得更全能，而是让它知道什么时候应该把任务交给更合适的专门 Agent。",
      "多 Agent 协作的第一风险不是“不会调用”，而是边界过宽：把不该共享的数据、权限或长期凭据带进了交接流程。",
      "如果结果不能被人复核，或者无法解释使用了哪个专门 Agent 与哪些输入，那么这个协作流程还不适合自动化。"
    ],
    "downloadIdeas": [
      "可以整理一份多 Agent 任务交接检查表，覆盖任务目标、输入范围、权限、输出格式、人工验收和回滚方式",
      "可以补一张 MCP / A2A / ARD 边界对照卡，帮助新手判断自己需要的是工具调用、能力发现还是 Agent 委派"
    ],
    "extraSections": [
      {
        "title": "第一次试跑的低风险任务",
        "items": [
          "让主 Agent 把一个公开 issue 或错误日志交给专门排查 Agent，总结可能原因和需要补充的证据。",
          "让文档 Agent 只读取公开文档，返回相关段落、链接和不确定点，不允许写入仓库。",
          "让测试 Agent 复述失败用例、预期行为和复现步骤，不直接修改代码。",
          "让数据 Agent 返回查询计划和字段解释，先不要连接生产数据库或发送报表。",
          "每次试跑后记录输入、接收方、输出、人工复核结论和下一次是否扩大权限。"
        ]
      },
      {
        "title": "交接记录模板",
        "text": "新手可以先用这份最小记录，避免多 Agent 流程变成不可追踪的黑箱。",
        "code": "任务目标：\n委派给哪个 Agent：\n传递了哪些输入：\n开放了哪些权限：\n期望输出格式：\n人工验收人：\n结论与后续动作：",
        "language": "text"
      }
    ]
  },
  {
    "id": "vercel-connect-agent-token-security-guide",
    "title": "Vercel Connect 公测：新手怎样让 Agent 安全访问 Slack、GitHub 和外部服务",
    "date": "2026-06-17",
    "category": "建站安全",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 17 日发布 Vercel Connect 公测，让应用和 Agent 通过 connector 在运行时获取短期、可收窄范围的 token，而不是把长期 provider secret 放进环境变量。对建站和 Agent 新手来说，这是一条更安全的外部服务接入路线。",
    "tags": [
      "Vercel Connect",
      "Agent 安全",
      "OAuth"
    ],
    "featured": true,
    "intro": [
      "当一个 Agent 需要访问 Slack、GitHub、Linear、Notion、Salesforce 或自定义 API 时，最常见的偷懒做法是把长期 token 写进环境变量。这样上线很快，但一旦 token 泄露、权限过宽或环境混用，风险也会一起放大。Vercel 在 2026 年 6 月 17 日发布 Vercel Connect 公测，思路是先注册 connector，再让代码在运行时按任务请求短期 token。",
      "这件事对个人站和小团队也有意义。很多建站工作流现在会接入 AI Agent：自动查 issue、读文档、发 Slack、建 Linear 卡片、读取 Notion 或触发 MCP server。新手不应该一开始就给 Agent 一个覆盖整个组织的长期密钥，而应该从单仓库、只读、预览环境、可撤销开始。"
    ],
    "audience": [
      "正在把 Vercel、Next.js、AI SDK 或自建 Agent 接入 Slack、GitHub、Linear、Notion 等外部服务的开发者",
      "习惯把 API Key 放进环境变量，但希望减少长期凭据风险的个人站长和小团队",
      "想理解 OAuth、短期 token、环境隔离和权限收窄如何落到 Agent 工作流的新手"
    ],
    "format": [
      "适合整理成“创建 connector / 按环境绑定 / 运行时取 token / 限定资源与权限 / 记录撤销方式”的安全接入步骤",
      "可选加深：一份 Agent 外部服务权限矩阵，按只读、评论、写入、部署、账单等风险等级分层"
    ],
    "roadmap": [
      "先列清楚 Agent 需要访问哪个服务、为了完成什么任务、最低需要哪类权限。比如读取某个 GitHub 仓库内容只需要 contents:read，不应该顺手给整个组织写入权限。",
      "在 Vercel 中创建 connector，并把开发、预览、生产环境分开绑定。不要用开发环境泄露的 token 访问生产资源，也不要让测试 Agent 默认触达真实客户、真实账单或真实通知频道。",
      "让代码在运行时请求 token，而不是手写长期密钥。Vercel Connect 的重点是短期、按任务、可自动刷新和可撤销；如果某个 Agent 只执行一次只读检查，就不应该持有长期凭据。",
      "上线前做撤销和失败演练。确认可以撤销某个 connector 或它发出的所有 token，确认 401、权限不足、webhook 验证失败和服务不可用时，Agent 会停止并给出清楚说明，而不是无限重试或改用更宽权限。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Vercel Connect: Secure access to external services for your agents",
        "url": "https://vercel.com/changelog/vercel-connect-secure-access-to-external-services-for-your-agents",
        "note": "发布 Vercel Connect 公测，并说明 connector、短期 token、环境隔离、撤销和触发器能力。"
      },
      {
        "label": "Vercel Docs：Connect",
        "url": "https://vercel.com/docs/connect",
        "note": "官方文档入口，说明 Vercel Connect 如何让 Agent 和服务注册 connector 并请求短期 token。"
      },
      {
        "label": "Vercel Docs：Connect Tokens",
        "url": "https://vercel.com/docs/connect/concepts/tokens",
        "note": "用于核对 token 的短期凭据定位、subject、scope、resource 与 authorizationDetails 概念。"
      },
      {
        "label": "Vercel Docs：Connect Quickstart",
        "url": "https://vercel.com/docs/connect/quickstart",
        "note": "适合新手按步骤创建第一个 connector，并在代码中请求 runtime provider token。"
      }
    ],
    "curatedLinks": [
      "短期 token 不是万能安全保证；如果请求 token 的 Agent 没有任务边界，仍然可能拿到过宽权限。",
      "环境隔离要真实执行：开发、预览、生产使用不同 connector，生产 connector 不给本地实验和临时 Agent 使用。",
      "外部服务触发器要和日志、审批、速率限制一起设计，否则 Agent 很容易在消息风暴或 webhook 重放中失控。"
    ],
    "downloadIdeas": [
      "可以整理一份 Agent 外部服务接入前检查表，包含服务、资源范围、权限、环境、撤销命令和失败处理",
      "可以补一个 GitHub 只读 connector 示例，演示怎样把 Agent 权限限制到单仓库 contents:read"
    ],
    "extraSections": [
      {
        "title": "给新手的最小权限顺序",
        "items": [
          "第一轮只连接测试项目和测试频道，不连接生产仓库、真实客户数据或账单系统。",
          "先给只读权限，确认 Agent 能正确读取、总结和停止，再考虑评论、创建工单或写入。",
          "把 connector 绑定到明确环境，生产 connector 只用于生产项目。",
          "记录谁创建了 connector、服务是什么、权限范围是什么、怎样撤销和谁负责复核。",
          "对 webhook 触发器设置去重、日志和速率限制，避免重复消息触发重复动作。"
        ]
      },
      {
        "title": "接入记录模板",
        "text": "每接入一个外部服务，都建议留下这份记录，后续排查和撤销会简单很多。",
        "code": "服务名称：\nconnector 名称：\n绑定环境：\n资源范围：\n权限范围：\n触发方式：\n撤销方式：\n负责人：",
        "language": "text"
      }
    ]
  },
  {
    "id": "github-copilot-agent-finder-ard-guide",
    "title": "GitHub Copilot agent finder 与 ARD：新手怎样给 AI Agent 选择可信工具、Skills 和 MCP 资源",
    "date": "2026-06-17",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "GitHub 在 2026 年 6 月 17 日推出 Copilot agent finder，Google 同日公布 Agentic Resource Discovery（ARD）开放规范。它们共同指向一个变化：AI Agent 不应该把所有 MCP server、skills、agents 和工具一次性塞进上下文，而应该按任务发现、核验、安装和记录能力。",
    "tags": [
      "GitHub Copilot",
      "ARD",
      "MCP"
    ],
    "featured": true,
    "intro": [
      "很多人第一次给 AI 编程助手加能力时，会直接把一长串 MCP server、插件、skills 和内部工具都接上去。短期看起来省事，长期会让上下文变重、权限边界变模糊，也更难判断某个回答到底用了哪个能力。GitHub 在 2026 年 6 月 17 日发布 Copilot agent finder，核心思路是让你用自然语言描述任务，由 finder 在指定 registry 中搜索可用 AI 资源，返回排序后的候选，再按需拉取给 Copilot 使用。",
      "同一天，Google Developers Blog 公布 Agentic Resource Discovery（ARD）规范，目标是给工具、skills、MCP servers、agents 和其他可调用服务提供一种跨组织、跨框架的发布、发现和验证方式。对新手来说，重点不是马上追每个规范字段，而是把“发现能力”当成一个需要审计的流程：先说明任务，确认来源，限制权限，做只读试跑，再把最终采用的资源和原因写下来。"
    ],
    "audience": [
      "已经在 GitHub Copilot、Claude Code、Codex、Qwen Code 或其他 Agent 工具里接入 MCP、skills、插件的开发者",
      "想给团队维护一组内部工具、模板、skills 或 agent registry，但担心上下文膨胀和权限失控的站长与管理员",
      "刚开始学习 AI Agent 生态，希望分清工具发现、安装、授权、验证和下线步骤的新手"
    ],
    "format": [
      "适合整理成“描述任务 / 搜索候选 / 核验来源 / 最小授权 / 只读验收 / 记录决策”的接入流程",
      "可选加深：一份 Agent 资源评估表，记录资源名称、发布方、registry、权限、适用任务、测试结果和移除条件"
    ],
    "roadmap": [
      "第一步先把任务写窄。不要从“帮我接入所有开发工具”开始，而是写成“读取这个仓库的 README 并找出部署命令”“检查最近一个失败的 CI job”“从内部文档中查 API 限制”。任务越窄，agent finder 或 ARD registry 返回的候选越容易判断，也越不容易装进无关工具。",
      "第二步核验候选来源。看 resource 是否来自你信任的组织、仓库或域名，是否有清晰的维护者、版本、文档、权限说明和问题反馈入口。ARD 的价值在于让资源可以被描述和发现，但发现不等于可信；真正接入前仍要看发布方、签名或域名绑定、开源仓库历史和最小权限边界。",
      "第三步只安装当前任务需要的一小组能力。让 Copilot 或其他 Agent 先使用一个候选完成只读任务，例如读取公开文件、列目录、查询文档或生成建议。不要在第一次试用时就授权写入仓库、创建部署、修改 DNS、发邮件或访问生产数据。",
      "第四步把结果写进团队记录。记录这次任务用了哪个 registry、选择了哪个资源、拒绝了哪些候选、开放了哪些权限、试跑输出是否可复现、什么时候需要升级或移除。以后再遇到类似任务，团队就不用重复猜测，也能解释为什么某个工具值得保留。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Agent finder for GitHub Copilot now available",
        "url": "https://github.blog/changelog/2026-06-17-agent-finder-for-github-copilot-now-available/",
        "note": "说明 Copilot agent finder 可按自然语言任务搜索 registry，并按需加载排序后的 AI resources。"
      },
      {
        "label": "Google Developers Blog：Announcing the Agentic Resource Discovery specification",
        "url": "https://developers.googleblog.com/announcing-the-agentic-resource-discovery-specification/",
        "note": "解释 ARD 解决“能力在哪里、该用哪个、怎样验证安全连接”的跨组织发现问题。"
      },
      {
        "label": "ARD Specification GitHub Repository",
        "url": "https://github.com/ards-project/ard-spec",
        "note": "规范仓库包含 specification、schema、URN 命名指南和 conformance 工具，适合跟踪草案演进。"
      },
      {
        "label": "Microsoft Command Line Blog：Agentic Resource Discovery specification",
        "url": "https://commandline.microsoft.com/agentic-resource-discovery-specification-ard/",
        "note": "微软侧说明 ARD 在 AI client 自动发现能力时的安全公共层定位。"
      }
    ],
    "curatedLinks": [
      "把 agent finder 理解成“候选发现器”，不要把它当成“自动批准器”。排序靠前只说明它可能相关，不说明它一定适合你的仓库、权限模型和合规要求。",
      "registry 应该有退出机制。每个接入的工具都要能被禁用、降级或替换，尤其是会写入代码、发起部署、访问账单、读取私有数据的能力。",
      "团队内部资源最好给人和 Agent 都能读懂的说明：用途、示例任务、权限、失败模式、维护人、更新节奏。只写给模型看的描述很容易在人工排查时变成黑箱。"
    ],
    "downloadIdeas": [
      "可以整理一份 Agent 资源接入前检查表，覆盖来源、权限、试跑、日志和移除条件",
      "可以补一个 MCP / Skill / Agent registry 评估模板，帮助团队记录为什么采用或拒绝某个资源"
    ],
    "extraSections": [
      {
        "title": "第一次接入前的检查清单",
        "items": [
          "确认任务是否真的需要外部资源，普通仓库搜索或命令行能解决的事不要额外授权。",
          "确认资源发布方、仓库、域名和文档是否匹配，避免从转载页面或不明镜像安装。",
          "先做只读任务，再逐步打开写入、部署、账单、邮件、工单等高风险能力。",
          "保留一次完整试跑记录：输入、候选、选择理由、输出、人工验收结论。",
          "给资源设置移除条件，例如连续失效、权限过宽、维护停止、输出不可解释或替代方案更稳定。"
        ]
      },
      {
        "title": "团队记录模板",
        "text": "下面不是规范字段，只是适合新手落地的最小记录。把它放进仓库文档或团队知识库，可以减少以后重复接入和重复排查。",
        "code": "资源名称：\n来源 / registry：\n发布方与维护入口：\n适用任务：\n开放权限：\n首次只读试跑结果：\n人工验收人：\n升级或移除条件：",
        "language": "text"
      }
    ]
  },
  {
    "id": "cloudflare-flue-agents-sdk-production-guide",
    "title": "Cloudflare Flue 与 Agents SDK：新手怎样理解 Agent 的框架、harness 和可恢复运行时",
    "date": "2026-06-17",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "Cloudflare 在 2026 年 6 月 17 日介绍 Flue 如何构建在 Agents SDK 之上，并把 durable execution、sandboxed code execution、durable filesystem 和 dynamic workflows 作为 agent 平台底座开放给更多 harness 与框架。新手应该先分清框架、harness 和运行时，再做恢复、审批和沙箱测试。",
    "tags": [
      "Cloudflare Agents",
      "Flue",
      "Durable Objects"
    ],
    "featured": true,
    "intro": [
      "AI Agent 走向生产之后，问题不再只是“模型会不会写代码”。真正麻烦的是一次任务可能会持续几分钟甚至更久，中间要流式输出、调用工具、等待审批、运行代码、写入工作区、连接 Slack 或 GitHub，还可能遇到部署、进程重启、API 超时和连接断开。Cloudflare 在 2026 年 6 月 17 日的文章里，把这类问题拆成三层：框架负责项目结构和开发体验，harness 负责 agent loop，运行时平台负责状态、存储、计算和恢复。",
      "Flue 是这次文章里的第一个框架示例。它来自 Astro 团队，主张用声明式方式描述 agent 需要的模型、skills、sandbox 和说明，而不是让开发者手写完整编排循环。Cloudflare Agents SDK 则提供底层运行时能力：Durable Object 身份、本地状态、fibers 可恢复执行、沙箱代码执行、Browser、MCP、AI Gateway、Containers 等。对新手来说，最重要的是不要把这些词混在一起，而是逐层验证：任务能不能恢复，工具能不能限权，代码能不能被沙箱隔离，用户能不能看到明确状态。"
    ],
    "audience": [
      "正在从本地 coding agent、脚本机器人或聊天机器人升级到长期运行 AI Agent 的开发者",
      "想理解 Flue、Cloudflare Agents SDK、Project Think、MCP、沙箱和 Durable Objects 分工的新手",
      "需要给 Slack、GitHub、Linear、Discord 或内部系统接入 Agent，但担心中断恢复、审批和日志的团队"
    ],
    "format": [
      "适合整理成“先分层 / 再做最小 agent / 加只读工具 / 测试中断恢复 / 最后接入生产 channel”的学习路线",
      "可选加深：一份生产 Agent 验收表，专门检查 fibers、日志、沙箱、权限、成本和用户可见状态"
    ],
    "roadmap": [
      "先分清三层。框架层决定项目结构、CLI、channel 和开发体验；harness 层决定模型怎样规划、调用工具、读结果、管理上下文；运行时层决定状态放在哪里、进程中断后怎样恢复、代码在哪里执行、工具凭据怎样隔离。排查问题时也按这三层定位，不要一开始就怀疑模型。",
      "用一个低风险任务试 Flue 或 Agents SDK。比如让 agent 读取公开 issue、总结 README、生成一个不写入生产系统的建议。先不要接账单、DNS、数据库写入和自动部署。等你能看清输入、工具调用、日志、输出和人工确认后，再逐步扩大任务。",
      "专门测试中断恢复。Cloudflare 的 fibers 文档说明 `runFiber()` 会登记任务，`stash()` 可保存中间状态，`onFiberRecovered()` 可在下一次激活时处理恢复。新手应模拟部署、重启或 Durable Object 回收，确认用户不会只看到永远转圈，也不会重复执行已经完成的写入动作。",
      "把沙箱和权限写进验收。LLM 生成代码时，应该只能访问你明确提供的 binding、文件和网络能力。涉及 GitHub、Slack、Linear、Cloudflare API 或内部接口时，先给只读 token 或测试环境 token；所有写入动作都要能被审批、日志记录和回滚。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Blog：Bringing more agent harnesses and frameworks to Cloudflare, starting with Flue",
        "url": "https://blog.cloudflare.com/agents-platform-flue-sdk/",
        "note": "介绍 Flue 与 Agents SDK 的分层关系，以及 durable execution、code execution、filesystem 和 workflows 等平台能力。"
      },
      {
        "label": "Flue Blog：Flue 1.0 Beta",
        "url": "https://flueframework.com/blog/flue-1-0-beta/",
        "note": "说明 Flue 1.0 Beta 的 agents、workflows、sandboxes、channels、observability 和数据库适配器等更新。"
      },
      {
        "label": "Flue Docs：Getting Started",
        "url": "https://flueframework.com/docs/getting-started/quickstart/",
        "note": "用于核对 Flue 的基础定位、快速开始和可部署目标。"
      },
      {
        "label": "Cloudflare Agents Docs：Build Agents on Cloudflare",
        "url": "https://developers.cloudflare.com/agents/",
        "note": "说明 Agents SDK 的 runtime、channels、harness、tools、state、routing、WebSockets、scheduling 和 recovery。"
      },
      {
        "label": "Cloudflare Agents Docs：Durable execution with fibers",
        "url": "https://developers.cloudflare.com/agents/runtime/execution/durable-execution/",
        "note": "用于核对 `runFiber()`、`stash()` 和 `onFiberRecovered()` 的可恢复执行语义。"
      }
    ],
    "curatedLinks": [
      "Agent 生产化的第一道门槛不是模型分数，而是失败后用户能不能知道发生了什么，以及系统能不能从上一次安全位置继续。",
      "框架让开发体验变简单，但不会自动替你设计权限边界。每一个 channel、connector、sandbox binding 和外部 API token 都要有用途说明和审计记录。",
      "可恢复执行必须和幂等设计一起考虑。恢复后继续执行不应该重复扣费、重复发消息、重复创建 issue 或重复写入数据库。"
    ],
    "downloadIdeas": [
      "可以整理一份生产 Agent 最小验收清单，覆盖恢复、幂等、沙箱、审批、日志和成本",
      "可以补一个框架 / harness / runtime 分层对照表，帮助新手排查 Agent 问题"
    ],
    "extraSections": [
      {
        "title": "最小验收顺序",
        "items": [
          "先跑本地或测试环境，只接一个只读 channel 和一个只读工具。",
          "记录每次 prompt、工具调用、模型选择、审批结果和最终输出。",
          "模拟进程重启或部署中断，确认恢复后不会重复执行已完成动作。",
          "只把低风险任务接进真实 channel，再逐步添加写入能力。",
          "上线前设置成本上限、错误告警、人工接管方式和禁用开关。"
        ]
      },
      {
        "title": "分层排查提示",
        "text": "当 Agent 行为异常时，先判断问题属于哪一层。这样比笼统地说“模型不稳定”更容易复现和修复。",
        "code": "框架层：项目结构、channel、CLI、配置是否正确\nharness 层：计划、工具选择、上下文管理、审批流程是否正确\n运行时层：状态、恢复、沙箱、凭据、网络和日志是否正确\n业务层：任务本身是否幂等，失败后是否能回滚",
        "language": "text"
      }
    ]
  },
  {
    "id": "cloudflare-agents-sdk-browser-codemode-recovery-guide",
    "title": "Cloudflare Agents SDK v0.16.1：新手怎样把浏览器自动化、代码执行和恢复机制接进 AI Agent",
    "date": "2026-06-17",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "Cloudflare Agents SDK v0.16.1 在 2026 年 6 月 16 日集中增强 Browser Run、Codemode、Think 子代理和连接恢复能力。新手不应只把它看成“多了几个工具”，而要先规划浏览器会话、审批暂停、执行日志、回放确定性和部署恢复边界。",
    "tags": [
      "Cloudflare Agents",
      "Browser Run",
      "Codemode"
    ],
    "featured": true,
    "intro": [
      "越来越多 AI Agent 不再只回答文本，而是要打开真实网页、调试前端、读取渲染后的内容、调用外部系统、创建 issue 或修改业务数据。问题在于：浏览器会话会中断，外部动作需要审批，代码执行要能审计，部署或 Durable Object 回收后还要继续恢复。Cloudflare 在 2026 年 6 月 16 日发布 Agents SDK v0.16.1，正是围绕这些“真实系统接入”问题做了一组更新。",
      "这次更新的重点包括：通过 Browser Run 暴露一个耐久的 `browser_execute` 工具，让模型用 CDP 操作真实浏览器；Codemode 使用 `createCodemodeRuntime`、connectors 和耐久执行日志，把外部工具调用放进可暂停、可审批、可回放的代码执行中；Think 子代理可以通过 `clientTools` 使用调用方提供的工具；同时还修复了 WebSocket 替换、聊天流重放、部署后恢复和大历史启动时的内存压力。"
    ],
    "audience": [
      "正在学习 Cloudflare Workers、Durable Objects 或 Agents SDK 的新手开发者",
      "想让 AI Agent 检查网页、截图、调试前端或处理需要登录页面的建站作者",
      "需要把 GitHub、内部 API、审批和审计日志接进 Agent 工作流的团队"
    ],
    "format": [
      "适合整理成“先做只读浏览器检查 / 再接 Codemode / 标出审批动作 / 验证中断恢复 / 最后接入子代理”的实验路线",
      "可选加深：一份 Agent 外部动作验收表，记录每个工具是否只读、是否需要审批、能否回放、是否有回滚方式"
    ],
    "roadmap": [
      "第一步只做只读浏览器任务。给 Agent 绑定 Browser Run 后，先让它读取公开页面、抓取标题、检查控制台或生成截图，不要一开始就处理登录、支付、删除或发布操作。浏览器工具虽然可以执行 CDP 命令，但新手应把 `browser_execute` 用在可复现、低风险的页面检查上，并限制每轮最大步骤。",
      "第二步再接 Codemode。Codemode 的价值不是让模型随便写脚本，而是把“发现工具、读取类型、调用外部系统、等待审批、继续执行”放在同一个耐久运行时里。连接 GitHub、Stripe 或内部 API 前，先把 connector 的用途、可调用方法、哪些动作需要 `requiresApproval`、哪些动作支持回滚写清楚。",
      "第三步专门测试暂停和恢复。准备一个会触发审批的动作，让运行先暂停，再批准继续，确认已经完成的读取不会重复执行，批准后的动作才真正落地。涉及时间戳、随机数或外部状态时，用 `codemode.step()` 固定一次性结果，避免回放时分支变化导致执行失败。",
      "最后再扩大到子代理和生产恢复。Think 子代理可以使用调用方提供的 client tools，但工具边界要和父代理一样可解释；上线前还要模拟部署、Durable Object 休眠、连接断开和大历史恢复，确认用户看到的是可继续的状态，而不是重复执行或静默失败。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Changelog：Agents SDK improves browser automation, code execution, and recovery",
        "url": "https://developers.cloudflare.com/changelog/post/2026-06-16-agents-sdk-v0161/",
        "note": "发布说明列出 Browser Run、Codemode、Think delegation、语音输出设备选择和恢复能力改进。"
      },
      {
        "label": "Cloudflare Agents Docs：Browser tools",
        "url": "https://developers.cloudflare.com/agents/tools/browser/",
        "note": "用于核对 Browser Run 绑定、`browser_execute`、Quick Actions、Live View、session lifecycle 和记录能力。"
      },
      {
        "label": "Cloudflare Agents Docs：Codemode",
        "url": "https://developers.cloudflare.com/agents/model-context-protocol/protocol/codemode/",
        "note": "说明 `createCodemodeRuntime`、connectors、审批暂停、abort-and-replay、snippets 和安全限制。"
      },
      {
        "label": "Cloudflare Think Docs：Tools",
        "url": "https://developers.cloudflare.com/agents/harnesses/think/tools/",
        "note": "用于理解 Think 的工具合并顺序、client tools、workspace tools、code execution tool 和 browser tools 接入方式。"
      }
    ],
    "curatedLinks": [
      "浏览器自动化最适合先从只读检查开始：打开页面、读取 DOM、截图、查看 console 和 network，比直接操作生产后台更适合新手验证。",
      "Codemode 把大量工具描述从提示词里移到沙箱内按需发现，但这不等于可以省略权限设计；真正需要人确认的动作仍要显式标记审批。",
      "耐久日志和回放能让暂停后继续执行，但前提是模型写出的代码在工具调用顺序上可确定。随机数、当前时间和并发调用都需要特别处理。"
    ],
    "downloadIdeas": [
      "可以整理一份 Cloudflare Agent 浏览器自动化接入前检查清单",
      "可以补一个 Codemode connector 审批、回放和回滚能力盘点模板"
    ],
    "extraSections": [
      {
        "title": "第一次接入建议先做小闭环",
        "items": [
          "只读取公开测试页面，不接真实账号和敏感后台。",
          "只开放一个浏览器工具和一个只读 connector，先观察模型会怎样发现和调用能力。",
          "为所有会写入、发布、创建、删除或扣费的动作加审批。",
          "每次运行保存输入、执行日志、审批结果、最终输出和人工验收结论。",
          "确认失败后用户能看到可解释状态，并能重新开始或继续，而不是让 Agent 静默重试。"
        ]
      },
      {
        "title": "wrangler 绑定要先核对",
        "text": "Browser Run 和 Codemode 都依赖运行时绑定。下面只是核对方向，实际项目仍要以官方文档和当前 SDK 版本为准。",
        "code": "{\n  \"compatibility_flags\": [\"nodejs_compat\"],\n  \"browser\": { \"binding\": \"BROWSER\" },\n  \"worker_loaders\": [\n    { \"binding\": \"LOADER\" }\n  ]\n}",
        "language": "json"
      }
    ]
  },
  {
    "id": "vercel-functions-30-minute-ai-tasks-guide",
    "title": "Vercel Functions 可运行 30 分钟：新手怎样给 AI 长任务设置超时、队列和验收边界",
    "date": "2026-06-16",
    "category": "建站实践",
    "readTime": "10 分钟",
    "excerpt": "Vercel Functions 的 Node.js 与 Python 运行时现在可在 Pro 和 Enterprise 团队中设置最长 30 分钟执行时间，适合长推理、流式 AI、OCR、媒体处理和复杂队列任务；但它仍是 beta 能力，需要 Fluid Compute，并且不应替代队列、幂等重试和成本监控。",
    "tags": [
      "Vercel Functions",
      "AI 长任务",
      "Fluid Compute"
    ],
    "featured": true,
    "intro": [
      "很多 AI 应用第一次上线时会把所有事情都塞进一个接口：接收文件、调用模型、等待工具结果、整理输出、再把结果返回给前端。原来的函数超时一到，用户只看到失败；开发者也很难判断是模型慢、第三方 API 慢，还是自己的代码没有拆分好。Vercel 在 2026 年 6 月 15 日宣布，Node.js 和 Python 运行时的 Vercel Functions 现在可以把执行时间设置到最长 30 分钟。",
      "这个变化对 AI 长任务很有用，但它不是“把所有后台任务都放进 HTTP 请求里”的许可。官方说明里同时写明：超过 800 秒的时长仍处于 beta，要求启用 Fluid Compute，目前仅覆盖 Node.js 与 Python，其他运行时还在后续支持中。新手更应该把它理解为一个需要明确边界的工具：哪些任务可以拉长，哪些任务应该进队列，哪些结果必须能重试、能追踪、能停止。"
    ],
    "audience": [
      "正在用 Vercel 部署 Next.js、API Route、Python 函数或 AI 原型的新手开发者",
      "遇到长 LLM 推理、文档解析、OCR、媒体处理、浏览器自动化或队列处理超时的个人站作者",
      "希望把 AI 功能从演示推进到可观测、可控成本、可回滚上线流程的团队"
    ],
    "format": [
      "适合整理成“判断是否需要长函数 / 设置 maxDuration / 拆分前台与后台 / 验证日志与成本 / 准备回退”的上线清单",
      "可选加深：一份长任务验收记录，记录输入规模、模型调用次数、总耗时、失败方式和用户可见状态"
    ],
    "roadmap": [
      "先判断任务是不是必须留在同一个 Function 里。长 LLM 推理、几分钟流式响应、文档和媒体处理、OCR、网页抓取、浏览器自动化、Workflow 步骤或 Queue handler 都可能受益；但如果任务可以异步完成，仍应优先把用户请求、后台处理和结果通知拆开，避免用户一直等待同一个连接。",
      "只给需要的路径设置 `maxDuration`，不要全站一刀切改成 1800 秒。Next.js App Router 可以在 route 文件里导出 `maxDuration`；其他框架或 Python 函数可以在 `vercel.json` 的具体 function 路径下配置。超过 800 秒前先确认团队套餐、Fluid Compute、运行时和 beta 风险都满足要求。",
      "部署后用小输入和可控长输入各跑一次验收。检查函数日志、实际持续时间、模型 token 成本、第三方 API 等待时间、客户端断开后的行为、重复提交是否幂等，以及失败时用户能否看到明确状态；如果任何一项不可解释，就先不要把它放进关键生产路径。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Vercel Functions can now run up to 30 minutes",
        "url": "https://vercel.com/changelog/vercel-functions-can-now-run-up-to-30-minutes",
        "note": "说明 Node.js 与 Python 运行时最长 30 分钟、适用场景、`maxDuration` 示例、beta 与 Fluid Compute 要求。"
      },
      {
        "label": "Vercel Docs：Configuring maximum duration for Vercel Functions",
        "url": "https://vercel.com/docs/functions/configuring-functions/duration",
        "note": "用于核对 App Router、函数路径和 `vercel.json` 中的最大执行时间配置方式。"
      },
      {
        "label": "Vercel Docs：Fluid Compute",
        "url": "https://vercel.com/docs/fluid-compute",
        "note": "用于理解长函数背后的执行模型、等待 I/O 时的计费说明和适用限制。"
      },
      {
        "label": "Vercel Docs：Workflows",
        "url": "https://vercel.com/docs/workflows",
        "note": "当任务需要持久化步骤、重试或更清晰的后台编排时，用来判断是否应该从单个函数拆出去。"
      }
    ],
    "curatedLinks": [
      "30 分钟上限解决的是“函数还没有来得及完成”的问题，不自动解决任务状态、重复提交、取消、重试和用户通知问题。",
      "长函数最适合少数明确路径；如果每个接口都需要十几分钟，通常说明任务边界、队列或数据处理方式需要重新设计。",
      "Fluid Compute 可以降低等待 I/O 时的执行成本，但模型 token、第三方 API、数据库和对象存储费用仍然要单独监控。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 长任务上线前验收清单",
      "可以补一份 Vercel Function、Workflow 和 Queue 的选型对照表"
    ],
    "extraSections": [
      {
        "title": "什么时候不该直接拉长 Function",
        "items": [
          "任务没有用户必须实时等待的结果，只需要稍后通知或刷新状态。",
          "失败后需要自动重试、人工补偿或跨多个步骤恢复。",
          "输入大小差异很大，少数超大文件会拖慢整个服务。",
          "需要长时间持有外部资源，例如浏览器实例、数据库事务或第三方会话。",
          "团队还没有日志、告警、成本上限和幂等键。"
        ]
      },
      {
        "title": "最小配置示例",
        "text": "下面的重点不是照抄数值，而是只给确实需要长时间的路由单独设置上限，并在正文里的验收清单中验证它。",
        "code": "export const maxDuration = 1800;\n\nexport async function POST(request: Request) {\n  return Response.json({ ok: true });\n}",
        "language": "ts"
      }
    ]
  },
  {
    "id": "claude-code-2178-permission-nested-skills-guide",
    "title": "Claude Code v2.1.178 权限与嵌套 Skills：新手怎样回归测试 subagent、工作流和远程控制",
    "date": "2026-06-16",
    "category": "开发安全",
    "readTime": "10 分钟",
    "excerpt": "Claude Code v2.1.178 新增 `Tool(param:value)` 权限规则、嵌套 `.claude/skills` 加载、最近目录优先的 agent 与 workflow 解析，并加强自动模式下 subagent 启动前的分类检查；升级后应重点回归权限、嵌套配置、远程控制和后台会话。",
    "tags": [
      "Claude Code",
      "Agent Skills",
      "权限治理"
    ],
    "featured": true,
    "intro": [
      "编码 Agent 的风险很多时候不是来自它会不会写代码，而是来自它在什么目录里读取了什么规则、以什么模型启动了 subagent、哪些工具被允许、远程控制失败时有没有清楚提示。Claude Code v2.1.178 在这些边界上做了一组比较集中的更新，适合团队拿来做一次权限和工作流回归测试。",
      "这次更新增加了 `Tool(param:value)` 形式的权限匹配，可以用参数条件和 `*` 通配符约束工具调用；嵌套 `.claude/skills` 现在会在处理对应目录文件时加载，重名时用 `＜dir＞:＜name＞` 区分；嵌套 `.claude/` 里的 agent、workflow 和 output-style 冲突时，离工作目录最近的配置优先。自动模式也会在 subagent 启动前交给分类器判断，减少被 subagent 绕过审查的空档。"
    ],
    "audience": [
      "已经在日常仓库中使用 Claude Code、skills、subagent 或远程控制的新手开发者",
      "需要在 monorepo、客户项目或团队模板中分目录管理 `.claude/` 配置的维护者",
      "关心模型选择、工具权限、后台任务和非交互运行安全边界的团队"
    ],
    "format": [
      "适合整理成“升级前备份 / 检查权限规则 / 验证嵌套 skills / 测试 subagent / 回归远程控制”的升级路线",
      "可选加深：一份团队 Claude Code 配置审计表，记录每个目录的 skills、workflows、agents 和权限规则"
    ],
    "roadmap": [
      "先在可回退仓库升级到 v2.1.178，并记录升级前的 `.claude/` 目录、托管设置、项目 settings、常用 skills 和远程控制状态。升级后先运行版本检查和 `/doctor`，不要一开始就让 Agent 修改重要分支。",
      "把原来过宽的权限规则拆成能解释的最小规则。重点测试 `Agent(model:opus)` 这类带参数的限制、带 `*` 的通配规则、MCP server 级规则，以及非交互运行中目录限定 skill 是否仍会触发权限提示。每条规则都要做一次“应该允许”和“应该拒绝”的实际请求。",
      "在 monorepo 或多项目目录中验证嵌套 `.claude/skills`、workflow 和 agent 的优先级。故意准备一个同名 skill，确认列表里是否出现目录前缀；在子目录保存 project-scope workflow，确认它写入最近的 `.claude/workflows/`，而不是顶层目录。",
      "最后再回归 subagent、后台会话和远程控制。检查自动模式下 subagent 是否会在启动前被审查，`ctrl+b` 后是否不会重启任务，`/bg` 会话是否不再卡在 Working，Remote Control 失败时是否能区分 gate、检查失败、过期权益或组织策略。"
    ],
    "officialLinks": [
      {
        "label": "Claude Code GitHub Release：v2.1.178",
        "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.178",
        "note": "包含参数级权限规则、嵌套 skills、自动模式 subagent 检查、远程控制与后台会话修复的完整变更列表。"
      },
      {
        "label": "Claude Code Docs：Settings",
        "url": "https://docs.anthropic.com/en/docs/claude-code/settings",
        "note": "用于理解全局、项目、托管设置和权限相关配置的作用范围。"
      },
      {
        "label": "Claude Code Docs：Skills",
        "url": "https://docs.anthropic.com/en/docs/claude-code/skills",
        "note": "用于核对 skills 的目录、加载、触发、共享和可见性控制。"
      },
      {
        "label": "Claude Code Docs：Common workflows",
        "url": "https://docs.anthropic.com/en/docs/claude-code/common-workflows",
        "note": "用于把升级验证落到探索、计划、测试、PR 和多会话协作这些日常场景。"
      }
    ],
    "curatedLinks": [
      "参数级权限是更细的边界，不是一次配置后永远可靠的保证；每次新增工具、模型别名或 subagent 流程都要补测试。",
      "嵌套 skills 适合 monorepo，但也会让“当前目录到底加载了哪套规则”变得更重要，团队应统一命名和审计方式。",
      "远程控制和后台会话修复降低了误判成本，但升级后仍要看实际账号、daemon、Provider 环境变量和组织策略是否一致。"
    ],
    "downloadIdeas": [
      "可以整理一份 Claude Code v2.1.178 升级回归测试清单",
      "可以补一个 `.claude/` 目录、skills、workflows 和权限规则盘点模板"
    ],
    "extraSections": [
      {
        "title": "升级回归测试清单",
        "items": [
          "列出允许与禁止的模型、subagent 和 MCP server 工具。",
          "为每条关键权限准备一个应该通过和一个应该被拦截的请求。",
          "在根目录和子目录分别调用同名 skill，确认实际加载来源。",
          "保存 workflow 时检查目标目录是否符合最近 `.claude/workflows/` 规则。",
          "用真实账号测试 Remote Control 连接失败时的错误提示。"
        ]
      },
      {
        "title": "权限规则示例要先当作测试用例",
        "text": "发布说明里的重点是参数匹配能力。新手可以先把规则字符串写进回归清单，再按自己的 settings 结构落地。",
        "code": "Agent(model:opus)\nAgent(model:*)\nTool(param:value)\nTool(param:*)",
        "language": "text"
      }
    ]
  },
  {
    "id": "vercel-drop-static-site-publish-guide",
    "title": "Vercel Drop 拖拽发布：新手怎样先上线原型，再迁移到可持续的 Git 部署",
    "date": "2026-06-15",
    "category": "建站实践",
    "readTime": "9 分钟",
    "excerpt": "Vercel Drop 可以把文件、文件夹或 ZIP 直接拖进浏览器并发布到生产环境，适合原型和一次性站点；真正交付前还要检查根页面、资源路径、构建结果和环境变量，并在需要持续更新时连接 Git。",
    "tags": [
      "Vercel Drop",
      "静态网站",
      "持续部署"
    ],
    "featured": true,
    "intro": [
      "第一次发布个人站时，最容易卡住的往往不是 HTML 和 CSS，而是 Git、命令行、构建配置和部署平台之间的连接。Vercel Drop 把首次发布压缩成浏览器里的拖拽操作：准备文件、选择团队与项目名、点击 Deploy，就可以拿到公开网址。它适合快速分享原型、课程作业、静态导出结果和一次性演示。",
      "但“已经出现一个网址”不等于网站已经适合长期维护。Vercel Drop 每次上传都会创建新项目，不会自动更新已有项目，也不会因为代码修改而重新部署。本文把它放在完整建站流程里理解：先用 Drop 验证可发布结果，再检查根页面、资源路径、框架构建和敏感信息，最后根据更新频率迁移到 Git、CLI 或自动化部署。"
    ],
    "audience": [
      "已经有静态页面、框架项目或设计工具导出文件，想尽快得到公开预览链接的新手",
      "不熟悉 Git 或命令行，但需要先验证文件结构、首页和线上资源是否正确的个人站作者",
      "准备把一次性原型继续维护为正式网站，需要判断何时改用 Git 持续部署的开发者"
    ],
    "format": [
      "适合整理成“发布前检查 / 拖拽上传 / 验证线上结果 / 识别限制 / 连接 Git”的首次上线流程",
      "可选加深：一份静态站发布验收记录，保存网址、首页、资源路径、404、移动端和下一次更新方式"
    ],
    "roadmap": [
      "上传前先整理一个可独立运行的发布目录。静态站应确认顶层是否有 `index.html`，并在本地直接打开或通过本地服务器检查图片、CSS、JavaScript 和站内链接；框架项目则要确认依赖清单、构建命令和输出目录完整，不要把密钥、`.env`、数据库导出或私人文件放进上传目录。",
      "进入 Vercel Drop 后拖入文件、文件夹或 ZIP，选择团队和项目名并部署。静态站顶层没有 `index.html` 时，按官方提示明确选择根页面；发布完成后从公开网址逐项检查首页、深层页面、图片与字体、移动端布局、浏览器控制台、404 路径和外部链接，记录实际部署结果而不是只看成功提示。",
      "根据更新方式决定下一步。一次性演示可以保留 Drop 项目；只要网站需要持续修复、多人协作、预览分支或每次提交自动上线，就连接 Git 仓库并设置正式发布流程。迁移后再做一次同样的线上验收，并删除不再使用的重复项目，避免网址、配置和维护责任分散。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Introducing Vercel Drop",
        "url": "https://vercel.com/changelog/vercel-drop",
        "note": "说明 Drop 支持静态站和框架项目、每次上传会创建新项目，以及后续可以连接 Git。"
      },
      {
        "label": "Vercel Docs：Deploying with Vercel Drop",
        "url": "https://vercel.com/docs/drop",
        "note": "包含适用场景、上传步骤、根页面选择、限制和后续部署方式对比。"
      },
      {
        "label": "Vercel Docs：Git integrations",
        "url": "https://vercel.com/docs/git",
        "note": "用于把一次性上传迁移为提交后自动生成预览与生产部署的持续流程。"
      }
    ],
    "curatedLinks": [
      "Drop 最适合首次验证和一次性分享，不是现有项目的覆盖更新工具。官方明确说明每次拖拽都会创建新项目，长期维护时应尽早建立唯一仓库和明确发布入口。",
      "拖拽上传不会自动判断哪些文件属于敏感信息。发布目录应只包含可公开的源码、构建输入或构建产物；令牌、私钥、`.env` 和真实用户数据必须留在受控环境。",
      "部署成功提示只能证明平台完成了构建或上传。网站是否真正可用，仍要通过公开网址检查根页面、资源路径、深层链接、404、移动端、控制台错误和下一次更新流程。"
    ],
    "downloadIdeas": [
      "可以整理一份静态站首次上线与公开网址验收清单",
      "可以补一份从一次性拖拽部署迁移到 Git 持续部署的项目交接记录"
    ],
    "extraSections": [
      {
        "title": "先判断哪种部署方式适合当前任务",
        "items": [
          "一次性原型、静态导出或临时演示：优先使用 Drop，重点验证公开结果。",
          "每次提交都要自动上线：连接 Git，并使用预览部署与生产分支。",
          "本地脚本或 CI 需要主动发布：使用 Vercel CLI。",
          "多租户平台或程序化创建部署：评估 REST API，而不是让操作人员反复拖拽。"
        ]
      },
      {
        "title": "公开网址至少检查这些结果",
        "items": [
          "根路径是否打开正确首页，深层页面和返回首页链接是否可用。",
          "图片、CSS、JavaScript、字体和下载文件是否没有 404 或跨域错误。",
          "框架项目是否使用预期构建命令，运行时环境变量是否通过平台配置而不是上传文件提供。",
          "移动端、浏览器控制台、页面标题、描述和分享链接是否符合发布目标。",
          "下一次修改由谁完成、从哪里发布、旧项目是否需要删除或归档。"
        ]
      }
    ]
  },
  {
    "id": "qwen-code-018-stable-agent-workflow-guide",
    "title": "Qwen Code v0.18.0 稳定版：新手怎样组合 Skills、记忆、计划审批与后台任务",
    "date": "2026-06-14",
    "category": "AI 编程",
    "readTime": "11 分钟",
    "excerpt": "Qwen Code v0.18.0 把此前 nightly 中的 Skills 选择器、用户级自动记忆、计划审批、后台 Agent、统计面板与上下文压缩等能力带入稳定版；新手应先建立可审查的小任务流程，再逐步启用自动化能力。",
    "tags": [
      "Qwen Code",
      "Coding Agent",
      "Agent Skills"
    ],
    "featured": true,
    "intro": [
      "终端编码 Agent 的能力越来越多，但真正影响日常使用质量的往往不是单个按钮，而是怎样把长期指令、临时任务、审批边界、上下文管理和后台执行组合成一条可重复、可检查的工作流。一次开启全部自动化功能，反而容易让新手失去对改动范围和失败原因的判断。",
      "Qwen Code 在 2026 年 6 月 12 日发布 v0.18.0 稳定版。该版本包含 `/skills` 选择器、用户级自动记忆、`/fork` 后台 Agent、`/stats` 跨会话统计、`/compress-fast` 规则压缩、Plan Approval Gate、默认启用的 loop/cron 工具，以及自动模式自修改检查和工具输出截断等安全与稳定性改进。"
    ],
    "audience": [
      "已经能使用终端命令，准备系统学习 Qwen Code 的新手",
      "希望把团队规范整理为 Skills、QWEN.md 与可审查任务流程的开发者",
      "需要评估后台 Agent、定时任务、自动记忆和权限边界的团队"
    ],
    "format": [
      "适合整理成“升级稳定版 / 固定项目说明 / 选择 Skills / 先做计划 / 执行小任务 / 检查统计与记忆”的练习路线",
      "可选加深：一个同一测试仓库中对比前台任务、后台 Agent 和定时检查的验证记录模板"
    ],
    "roadmap": [
      "先升级到 v0.18.0，并在可回退的练习仓库中运行 `/about`、`/skills`、`/memory` 与 `/stats`，确认版本、可用 Skills、记忆位置和当前统计。把必须长期遵守的构建命令、测试命令与代码约定写入项目根目录的 `QWEN.md`，不要把密钥或临时聊天内容写进去。",
      "第一次任务先使用 `/plan` 或计划审批功能，让 Agent 说明将读取、修改和验证哪些内容；只选择一个可以通过测试或明确文件差异验收的小任务。需要复用流程时再把稳定步骤整理成项目 Skill，并检查 Skill 声明的工具和路径范围。",
      "只有在前台任务稳定后，再尝试 `/fork`、`/loop` 或 cron 工具。为后台和定时任务限定仓库、命令、运行频率与停止条件，结束后检查实际 diff、测试结果、`/stats` 和自动记忆内容；发现错误或过期信息时及时编辑或删除记忆。"
    ],
    "officialLinks": [
      {
        "label": "Qwen Code GitHub Release：v0.18.0",
        "url": "https://github.com/QwenLM/qwen-code/releases/tag/v0.18.0",
        "note": "包含稳定版的完整变更列表、功能新增、安全修复与对应 pull request。"
      },
      {
        "label": "Qwen Code Docs：Agent Skills",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/",
        "note": "用于理解个人与项目 Skills 的目录、调用、测试和共享方式。"
      },
      {
        "label": "Qwen Code Docs：Memory",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/",
        "note": "说明 QWEN.md、自动记忆、清理方式和相关命令。"
      },
      {
        "label": "Qwen Code Docs：Commands",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/features/commands/",
        "note": "用于核对 `/plan`、`/skills`、`/memory`、`/loop`、`/stats` 等命令。"
      }
    ],
    "curatedLinks": [
      "稳定版不代表所有实验功能都适合直接用于重要仓库；Agent Team、后台任务和定时执行仍应先在可回退环境中验证。",
      "QWEN.md 适合存放明确、长期、团队可审查的规则；自动记忆是可编辑的辅助记录，不应被当作唯一事实来源。",
      "Skills、自动模式和计划审批能改善流程，但最终验收仍应以代码差异、测试结果、权限范围和人工复核为准。"
    ],
    "downloadIdeas": [
      "可以整理一份 Qwen Code v0.18.0 首次升级与功能验收清单",
      "可以补一个 QWEN.md、项目 Skill、后台任务和记忆审查记录模板"
    ],
    "extraSections": [
      {
        "title": "建议按四层逐步启用",
        "items": [
          "第一层：用 QWEN.md 固定构建、测试和代码约定。",
          "第二层：用 Skills 封装已经验证过的重复流程。",
          "第三层：用计划审批和默认审批模式控制每次任务的修改范围。",
          "第四层：确认前面三层稳定后，再启用后台 Agent、loop 或 cron。"
        ]
      },
      {
        "title": "每次任务结束后的检查证据",
        "items": [
          "检查 Agent 实际修改的文件、命令日志和测试结果。",
          "检查 `/stats` 是否出现异常的长会话、工具调用或资源消耗。",
          "检查自动记忆是否保存了错误、敏感或已经过期的信息。",
          "后台与定时任务必须确认已经结束，且没有继续修改仓库或重复触发。"
        ]
      }
    ]
  },
  {
    "id": "claude-code-managed-model-allowlist-guide",
    "title": "Claude Code v2.1.175 强化模型白名单：新手怎样避免默认模型绕过组织策略",
    "date": "2026-06-14",
    "category": "开发安全",
    "readTime": "9 分钟",
    "excerpt": "Claude Code v2.1.175 新增 `enforceAvailableModels` 托管设置，让 `availableModels` 白名单同时约束 Default 模型，并阻止用户或项目设置扩大组织允许范围；管理员应在测试设备上验证回退、子 Agent 与错误配置行为。",
    "tags": [
      "Claude Code",
      "模型治理",
      "托管设置"
    ],
    "featured": true,
    "intro": [
      "组织限制可用模型时，不能只隐藏模型选择器里的部分选项。如果 Default 别名最终解析到白名单之外的模型，或者用户与项目配置可以重新扩大列表，表面上的模型治理仍可能被绕过，进而影响费用、合规、数据处理范围和团队复现结果。",
      "Claude Code v2.1.175 新增托管设置 `enforceAvailableModels`。启用后，`availableModels` 白名单也会约束 Default 模型；当 Default 将解析到不允许的模型时，会回退到白名单中的第一个模型。用户或项目设置也不能扩大托管的 `availableModels` 列表。官方设置文档同时说明了无效安全字段的保守处理方式和 `claude doctor` 验证入口。"
    ],
    "audience": [
      "需要理解 Claude Code 用户、项目与托管设置优先级的新手管理员",
      "希望统一主会话、子 Agent 和 advisor 可选模型范围的团队",
      "关心模型费用、合规、可复现性和错误策略回退的企业环境维护者"
    ],
    "format": [
      "适合整理成“盘点模型 / 编写托管策略 / 测试 Default 回退 / 检查子 Agent / 运行 doctor / 分批发布”的治理路线",
      "可选加深：一个允许模型清单、回退结果、错误配置和版本要求的验收记录模板"
    ],
    "roadmap": [
      "先列出组织真正允许使用的模型、适用团队和原因，并确认主会话、子 Agent 与 advisor 是否应遵循同一范围。不要直接从个人偏好复制列表；模型可用性、费用、地区和合规要求都可能不同。",
      "在测试设备的托管设置中配置 `availableModels` 与 `enforceAvailableModels`，再分别测试显式选择允许模型、显式选择禁止模型和使用 Default 的行为。确认 Default 回退到预期模型，并验证用户设置与项目设置不能扩大组织白名单。",
      "运行 `claude doctor` 检查策略来源与无效字段，在交互会话和无头任务中观察警告。特别测试空列表、拼写错误、版本不满足和子 Agent 场景；保留可工作的回退模型与恢复步骤，再按小范围、分批、可回滚方式部署。"
    ],
    "officialLinks": [
      {
        "label": "Claude Code GitHub Release：v2.1.175",
        "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.175",
        "note": "说明 `enforceAvailableModels` 的新增行为和 Default 模型回退规则。"
      },
      {
        "label": "Claude Code Docs：Settings",
        "url": "https://code.claude.com/docs/en/settings",
        "note": "用于核对设置作用域、优先级、托管设置路径、无效字段行为与 `claude doctor`。"
      }
    ],
    "curatedLinks": [
      "`enforceAvailableModels` 是托管设置，目标是让组织白名单成为不能被用户或项目扩大的上限，而不是替代账号权限和供应商侧访问控制。",
      "白名单中的第一个模型可能成为 Default 的回退目标，因此列表顺序也属于需要测试和记录的策略行为。",
      "安全字段配置无效时会采取保守行为；部署前应在测试设备运行 `claude doctor`，避免错误策略意外阻断团队工作。"
    ],
    "downloadIdeas": [
      "可以整理一份 Claude Code 模型白名单、Default 回退与子 Agent 验收清单",
      "可以补一个托管设置分批发布、版本要求和回滚记录模板"
    ],
    "extraSections": [
      {
        "title": "策略测试至少覆盖五种情况",
        "items": [
          "用户显式选择白名单中的模型。",
          "用户尝试选择白名单之外的模型。",
          "Default 解析到允许模型与禁止模型时的实际结果。",
          "子 Agent 与 advisor 是否被同一白名单约束。",
          "白名单为空、字段类型错误或客户端版本过旧时怎样恢复。"
        ]
      },
      {
        "title": "不要遗漏的治理证据",
        "items": [
          "记录托管策略来源、允许模型列表和预期 Default 回退模型。",
          "记录测试设备上的版本、`claude doctor` 输出和实际选择结果。",
          "记录模型变化对费用、数据范围、输出质量和团队工作流的影响。",
          "为策略错误准备管理员可执行的回滚与紧急恢复步骤。"
        ]
      }
    ]
  },
  {
    "id": "vercel-ai-sdk-harnessagent-beginner-guide",
    "title": "AI SDK 7 引入 HarnessAgent：新手怎样用统一接口运行 Claude Code、Codex 与 Pi",
    "date": "2026-06-13",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "Vercel AI SDK 7 的实验性 HarnessAgent 用统一接口连接 Claude Code、Codex 与 Pi，并统一处理沙箱、会话、权限、skills 和子 Agent；新手应先从可销毁沙箱和单一任务开始验证。",
    "tags": [
      "AI SDK 7",
      "HarnessAgent",
      "Coding Agent"
    ],
    "featured": true,
    "intro": [
      "模型 API 解决的是“怎样调用模型”，但真正的编码 Agent 还要管理会话、沙箱、权限确认、skills、上下文压缩、运行配置和子 Agent。不同工具各自提供这些能力，如果应用直接绑定某一个 harness，后续切换或比较 Claude Code、Codex 与 Pi 会产生大量适配工作。",
      "Vercel 在 2026 年 6 月 12 日发布 AI SDK 7 的实验性 `HarnessAgent`。开发者可以用统一 API 创建会话、流式执行任务并销毁环境，再通过更换 adapter 切换 Claude Code、Codex 或 Pi。官方同时说明，每个 harness 都在沙箱工作区运行，相关包目前位于 canary release，后续版本可能包含破坏性变化。"
    ],
    "audience": [
      "已经会调用模型 API，想进一步理解编码 Agent 运行层的新手",
      "需要在 Claude Code、Codex 与 Pi 之间比较或切换的 TypeScript 开发者",
      "正在评估 Agent 沙箱、权限、会话生命周期与工具接入边界的团队"
    ],
    "format": [
      "适合整理成“安装 canary / 选择 adapter / 创建沙箱 / 运行单一任务 / 检查结果 / 销毁会话”的入门路线",
      "可选加深：一个在同一测试仓库中切换两个 harness、比较输出与日志的最小示例"
    ],
    "roadmap": [
      "先把 `HarnessAgent` 当作实验性 API，在可删除的示例仓库和独立沙箱里安装 AI SDK canary 与一个 harness adapter。不要第一次就连接生产凭据、重要仓库或不可回退的部署环境。",
      "创建 Agent 时明确选择 harness、沙箱、允许的 tools 与 skills；创建 session 后只交付一个容易验证的任务，例如修复一个已有失败测试。使用 `generate()` 或 `stream()` 收集结果，并检查实际代码差异、命令日志和测试结果。",
      "无论任务成功还是失败，都在 `finally` 中销毁 session。需要切换 harness 时只替换 adapter，并保持相同任务与验收条件做对照；正式采用前固定依赖版本，记录破坏性变化，并重新审查权限、费用和数据范围。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Program agent harnesses with AI SDK",
        "url": "https://vercel.com/changelog/program-agent-harnesses-with-ai-sdk",
        "note": "包含 HarnessAgent 的定位、初始 adapters、沙箱示例与实验状态。"
      },
      {
        "label": "AI SDK 7 Docs：AI SDK Harnesses",
        "url": "https://ai-sdk.dev/v7/docs/ai-sdk-harnesses/overview",
        "note": "用于查看当前 canary 安装方式、接口和 adapter 使用说明。"
      },
      {
        "label": "Vercel Sandbox",
        "url": "https://vercel.com/sandbox",
        "note": "用于理解示例中隔离执行工作区的产品能力与边界。"
      }
    ],
    "curatedLinks": [
      "`HarnessAgent` 统一的是 harness 接口，不代表不同工具的能力、权限行为、输出质量和费用完全相同。",
      "相关包处于实验阶段并通过 canary release 提供，版本之间可能发生破坏性变化，生产项目应固定版本并保留回退方案。",
      "沙箱能降低宿主环境风险，但仍要限制凭据、网络、工具和写入范围，并人工检查最终差异与测试结果。"
    ],
    "downloadIdeas": [
      "可以整理一份编码 Agent harness 选型、权限与会话生命周期检查表",
      "可以补一个 Claude Code、Codex 与 Pi 同任务对照记录模板"
    ],
    "extraSections": [
      {
        "title": "第一次实验建议只比较四件事",
        "items": [
          "同一个任务能否在不同 harness 中稳定启动并完成。",
          "工具、skills、沙箱和权限提示是否符合预期。",
          "最终代码差异、测试结果和日志是否容易审查。",
          "会话结束后环境、进程和临时凭据是否被正确清理。"
        ]
      },
      {
        "title": "不要被统一接口隐藏的差异",
        "items": [
          "不同 harness 支持的工具、子 Agent、上下文管理和权限流程可能不同。",
          "相同提示在不同 harness 与模型组合中可能产生不同修改范围。",
          "实验 API、adapter 和沙箱实现都会继续变化，升级前要阅读 changelog。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-code-review-controls-guide",
    "title": "Copilot Code Review 新增组织级 Runner 与内容排除：新手怎样设定审查边界",
    "date": "2026-06-13",
    "category": "开发安全",
    "readTime": "9 分钟",
    "excerpt": "GitHub Copilot Code Review 新增组织级 Runner 默认值与锁定、内容排除支持，并移除仓库自定义指令的 4000 字符读取上限；团队应把运行环境、可见内容与审查规则分开配置和验证。",
    "tags": [
      "GitHub Copilot",
      "代码审查",
      "内容排除"
    ],
    "featured": true,
    "intro": [
      "把 AI 代码审查接入仓库后，团队不仅要关心它能发现什么，还要明确它在哪里运行、可以读取哪些内容、应遵循哪些审查规则。如果这些设置分散在每个仓库中，规模变大后容易出现 runner 不一致、敏感目录未排除或自定义规则没有完整生效的问题。",
      "GitHub 在 2026 年 6 月 12 日为 Copilot Code Review 发布三项控制：组织管理员可以设置并锁定默认 runner；代码审查开始遵守仓库、组织和企业级内容排除；位于 `.github` 下的 `copilot-instructions.md` 与 `*.instructions.md` 不再受 4000 字符读取上限限制。组织级 runner 配置在同时启用时也会应用于 Copilot cloud agent。"
    ],
    "audience": [
      "准备为仓库启用 Copilot Code Review，希望先理解配置边界的新手",
      "需要统一多个仓库 runner、内容排除与审查指令的组织管理员",
      "担心敏感文件、无关生成文件或过长规则影响 AI 审查的开发团队"
    ],
    "format": [
      "适合整理成“确定 runner / 排除内容 / 编写指令 / 发起测试 PR / 检查审查结果”的配置路线",
      "可选加深：一个组织默认值、仓库例外和验证证据记录模板"
    ],
    "roadmap": [
      "先列出代码审查的运行要求：使用 GitHub-hosted、自托管还是 large runner，以及哪些仓库必须遵循统一默认值。组织管理员可在 Copilot 的 Runner type configuration 中设置默认 runner，并在需要时锁定，避免仓库单独覆盖。",
      "再按路径配置内容排除，把不应提供给 Copilot Code Review 的文件或目录排除，同时检查仓库、组织和企业规则是否叠加到预期范围。内容排除应作为数据范围控制的一部分，而不是替代仓库权限、密钥管理和人工审查。",
      "最后整理 `.github/copilot-instructions.md` 与 `*.instructions.md`。虽然 4000 字符读取上限已移除，规则仍应简短、明确、可验证。创建一个测试 PR，检查 runner、被排除内容和自定义指令是否实际生效，再逐步推广到其他仓库。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot code review new configurations and controls",
        "url": "https://github.blog/changelog/2026-06-12-copilot-code-review-new-configurations-and-controls/",
        "note": "包含组织级 runner、内容排除与自定义指令读取上限变化。"
      },
      {
        "label": "GitHub Docs：Exclude content from Copilot",
        "url": "https://docs.github.com/en/copilot/how-tos/configure-content-exclusion/exclude-content-from-copilot",
        "note": "用于配置路径规则并理解当前内容排除范围。"
      }
    ],
    "curatedLinks": [
      "组织级 runner 默认值可以统一运行环境；锁定前应确认特殊仓库是否确实不需要单独配置。",
      "内容排除能限制 Copilot Code Review 使用指定路径，但不能代替最小权限、密钥扫描、分支保护和人工复核。",
      "取消字符上限不代表指令越长越好；规则之间冲突、描述模糊或无法验证，都会降低审查质量。"
    ],
    "downloadIdeas": [
      "可以整理一份 Copilot Code Review runner、内容排除与指令配置清单",
      "可以补一个测试 PR 验证证据和组织推广记录模板"
    ],
    "extraSections": [
      {
        "title": "三类配置不要混在一起",
        "items": [
          "Runner 配置决定 AI 代码审查在哪类执行环境中运行。",
          "内容排除决定 Copilot Code Review 不应使用哪些路径。",
          "自定义指令决定审查时应重点遵循哪些项目规则。"
        ]
      },
      {
        "title": "测试 PR 应检查什么",
        "items": [
          "实际使用的 runner 是否与组织默认值和锁定策略一致。",
          "被排除目录中的内容是否没有进入 Copilot 审查上下文。",
          "自定义指令中的关键规则是否在审查建议中得到体现。",
          "AI 建议是否仍经过测试、人工复核和现有合并门槛。"
        ]
      }
    ]
  },
  {
    "id": "github-agentic-workflows-public-preview-guide",
    "title": "GitHub Agentic Workflows 进入公测：新手怎样用 Markdown 安全自动化 issue、CI 与文档任务",
    "date": "2026-06-12",
    "category": "AI 编程",
    "readTime": "10 分钟",
    "excerpt": "GitHub Agentic Workflows 已进入 public preview，可把自然语言 Markdown 编译为标准 Actions YAML，用编码 Agent 处理 issue 分类、CI 失败分析和文档更新；新手应从只读、小范围、可审查任务开始。",
    "tags": [
      "GitHub Actions",
      "Agentic Workflows",
      "自动化"
    ],
    "featured": true,
    "intro": [
      "传统 GitHub Actions 擅长执行确定步骤，例如安装依赖、运行测试和部署网站；但 issue 内容并不整齐，CI 失败原因也经常需要阅读日志后再判断。GitHub Agentic Workflows 把编码 Agent 放进 Actions，让自动化可以处理需要理解上下文和做出判断的工程任务。",
      "GitHub 在 2026 年 6 月 11 日宣布 Agentic Workflows 进入 public preview。开发者使用自然语言 Markdown 描述任务，再由工具编译为标准 Actions YAML，因此仍可复用现有 runner group、仓库策略和 Actions 审批流程。官方列出的典型场景包括 issue 分类、CI 失败分析和文档更新。"
    ],
    "audience": [
      "已经使用 GitHub Actions，想尝试把重复分析任务交给编码 Agent 的新手",
      "需要自动整理 issue、分析 CI 日志或维护文档，但希望保留人工审批的团队",
      "正在评估 Agent 权限、沙箱、输出审查和费用边界的仓库维护者"
    ],
    "format": [
      "适合整理成“选低风险任务 / 写 Markdown / 编译工作流 / 检查权限 / 触发测试 / 审批输出”的入门路线",
      "可选加深：一个只给 issue 添加建议标签、不直接修改代码的最小练习仓库"
    ],
    "roadmap": [
      "先选择容易验证、失败后影响较小的任务，例如为新 issue 建议标签、汇总 CI 失败日志或检查文档链接。不要把首次实验直接设为自动修改生产代码、自动合并 PR 或访问大量敏感数据。",
      "按照官方 quickstart 安装并升级 Agentic Workflows CLI，用自然语言 Markdown 描述目标、输入、允许访问的内容和期望输出，再编译为 Actions YAML。提交前检查生成的工作流、锁文件、触发条件和权限，确认没有获得任务之外的写入能力。",
      "运行后同时检查 Agent 日志、safe outputs、threat detection 结果和最终代码差异。即使工作流使用只读默认权限、沙箱与防火墙，仍应保留人工审批、测试和费用上限，并根据误判和失败记录逐步缩小或调整任务范围。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Agentic Workflows public preview",
        "url": "https://github.blog/changelog/2026-06-11-github-agentic-workflows-is-now-in-public-preview/",
        "note": "包含公测状态、适用任务、Markdown 编译方式和分层安全控制。"
      },
      {
        "label": "GitHub Agentic Workflows：Quickstart",
        "url": "https://gh.io/gh-aw-quickstart",
        "note": "用于安装 CLI、创建并触发第一个 Agentic Workflow。"
      },
      {
        "label": "GitHub Changelog：使用 GITHUB_TOKEN",
        "url": "https://github.blog/changelog/2026-06-11-agentic-workflows-no-longer-need-a-personal-access-token/",
        "note": "说明怎样减少长期 PAT、启用组织计费并控制单次运行成本。"
      }
    ],
    "curatedLinks": [
      "Agentic Workflows 目前处于 public preview，行为、配置和安全控制仍可能变化，重要仓库应从测试环境开始。",
      "自然语言 Markdown 最终会编译为 Actions YAML；真正执行的触发条件、权限和步骤必须像普通工作流一样审查。",
      "只读默认权限、沙箱、防火墙、safe outputs 和 threat detection 能降低风险，但不能替代人工审批、测试和业务规则检查。"
    ],
    "downloadIdeas": [
      "可以整理一份 Agentic Workflow 首次上线权限与审批清单",
      "可以补一个 issue 分类、CI 日志分析和文档更新任务的风险分级模板"
    ],
    "extraSections": [
      {
        "title": "最适合第一次尝试的任务",
        "items": [
          "只读取 issue 内容并建议标签或负责人，不直接关闭 issue。",
          "读取失败的 CI 日志并生成原因摘要，不自动修改保护分支。",
          "检查文档链接、版本说明和待更新段落，再通过 PR 交给人工审核。"
        ]
      },
      {
        "title": "上线前必须检查的四个边界",
        "items": [
          "触发条件是否可能被外部用户或不可信内容反复触发。",
          "工作流、工具和令牌是否只拥有完成任务所需的最小权限。",
          "Agent 输出是否必须经过 safe outputs、测试与人工审批。",
          "单次运行的模型、token、时间和组织费用是否设置了可接受上限。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-cli-settings-guide",
    "title": "Copilot CLI 新增 /settings：新手怎样统一管理自动更新、会话同步与实验设置",
    "date": "2026-06-12",
    "category": "AI 编程",
    "readTime": "8 分钟",
    "excerpt": "GitHub Copilot CLI 新增统一的 /settings 命令，可通过搜索界面、行内命令或脚本管理配置，并在写入前进行 schema 校验；新手可用它减少手改配置文件造成的拼写和类型错误。",
    "tags": [
      "GitHub Copilot CLI",
      "终端工具",
      "配置管理"
    ],
    "featured": true,
    "intro": [
      "终端 AI 工具的配置越来越多：主题、自动更新、streamer mode、会话同步、实验功能和其他行为可能分散在不同命令或配置文件里。手动编辑虽然灵活，却容易写错键名、值类型或 JSON 结构，导致下一次会话出现难以定位的问题。",
      "GitHub 在 2026 年 6 月 11 日为 Copilot CLI 发布新的 `/settings` 命令。它把分散命令和原本需要手改文件的选项放到统一、由 schema 驱动的入口，并支持全屏搜索界面、行内设置、重置默认值与脚本调用。配置只有在解析并通过 schema 校验后才会写入。"
    ],
    "audience": [
      "正在学习 GitHub Copilot CLI，希望更稳妥管理配置的新手",
      "需要在多台设备或多个会话中统一自动更新、同步和实验选项的开发者",
      "想通过脚本设置 CLI，但不希望直接拼接或覆盖配置文件的团队"
    ],
    "format": [
      "适合整理成“升级 CLI / 浏览设置 / 搜索键名 / 修改与验证 / 重置默认值”的配置清单",
      "可选加深：一份常用设置变更记录与故障回退模板"
    ],
    "roadmap": [
      "先运行 `copilot update` 升级 CLI，再执行 `/settings` 打开完整配置界面。使用搜索查找目标选项，阅读键名、说明和允许值，不要为了试用一次功能同时修改大量无关配置。",
      "简单设置可以使用行内形式，例如 `/settings autoUpdate true`；需要回退时使用 `/settings reset` 或对具体键重置默认值。复杂 JSON 容器可以交给 `$EDITOR`，但保存前仍应检查作用域和最终内容。",
      "设置写入后重新打开 `/settings` 核对结果，并启动一个低风险会话确认行为。对会话同步、实验功能和可能影响输出展示的选项，记录修改前后的值，出现异常时先回退单项而不是重装整个工具。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot CLI /settings",
        "url": "https://github.blog/changelog/2026-06-11-copilot-cli-configure-everything-from-one-place-with-settings/",
        "note": "包含三种使用方式、编辑器类型、schema 校验与升级命令。"
      },
      {
        "label": "GitHub：Copilot CLI 仓库",
        "url": "https://github.com/github/copilot-cli",
        "note": "用于查看当前 CLI 使用说明、问题反馈和后续版本变化。"
      }
    ],
    "curatedLinks": [
      "`/settings` 能减少手改文件错误，但不会自动判断某项配置是否适合你的隐私、费用或团队政策。",
      "行内设置适合单项、可验证的修改；批量脚本修改前应先在测试环境确认键名和允许值。",
      "实验功能和会话同步可能影响数据范围与使用体验，启用前应阅读说明并保留可回退记录。"
    ],
    "downloadIdeas": [
      "可以整理一份 Copilot CLI 常用设置与回退记录表",
      "可以补一个终端 AI 工具配置变更审查清单"
    ],
    "extraSections": [
      {
        "title": "三种使用方式怎样选",
        "items": [
          "不知道键名或想全面浏览时，直接运行 `/settings` 使用搜索界面。",
          "只修改一个明确设置时，使用 `/settings <key> <value>` 并立即验证。",
          "需要自动化配置时，在 `copilot -p` 调用中设置单项，并保留日志与回退步骤。"
        ]
      },
      {
        "title": "配置异常时的排查顺序",
        "items": [
          "确认 CLI 已升级到包含 `/settings` 的最新版本。",
          "检查最近修改的单个键和值类型，优先重置该项。",
          "重新打开设置界面确认文件已通过 schema 校验并正确写入。",
          "仍无法恢复时，再到官方仓库核对已知问题或提交最小复现。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-cli-security-review-guide",
    "title": "Copilot CLI 加入 /security-review：新手怎样把 AI 安全审查放到提交前",
    "date": "2026-06-11",
    "category": "开发安全",
    "readTime": "9 分钟",
    "excerpt": "GitHub Copilot CLI 新增实验性 /security-review，可分析本地代码改动并给出高置信度安全发现；它适合做提交前补充检查，但不能替代测试、CodeQL、依赖与密钥扫描。",
    "tags": [
      "GitHub Copilot CLI",
      "安全审查",
      "代码检查"
    ],
    "featured": true,
    "intro": [
      "很多安全问题并不是上线后才出现，而是在一次看似普通的代码修改里被带入：拼接查询造成注入、输出未转义造成跨站脚本、路径参数没有限制，或敏感数据被写进不合适的位置。新手往往知道要看 diff，却不知道应该重点检查哪些风险。",
      "GitHub 在 2026 年 6 月 10 日为 Copilot CLI 发布实验性的 `/security-review`。该命令会分析当前本地改动，返回按严重性和置信度整理的发现与修复建议，重点覆盖注入、跨站脚本、不安全数据处理、路径遍历和弱加密等常见高影响问题。"
    ],
    "audience": [
      "已经使用 GitHub Copilot CLI，希望在提交前增加一道安全检查的新手",
      "需要快速审查 AI 生成代码、脚本或小型 Web 项目的开发者",
      "想区分终端 AI 审查、CodeQL、Dependabot 与 secret scanning 职责的团队"
    ],
    "format": [
      "适合整理成“检查 diff / 运行测试 / 执行安全审查 / 人工复核 / 再提交”的工作流清单",
      "可选加深：一个包含注入、路径遍历与密钥误提交风险的最小练习仓库"
    ],
    "roadmap": [
      "先在 Copilot CLI 中开启 experimental mode，再在一个有未提交改动的测试项目里运行 `/security-review`。不要第一次就对重要生产改动完全依赖实验功能，先确认输出格式和检查范围。",
      "逐条核对发现对应的文件、代码路径、输入来源和真实可利用条件。优先处理高严重性、高置信度问题；对不确定项补测试或最小复现，不要因为 AI 给出建议就直接批量修改。",
      "安全审查通过后仍要运行现有测试，并继续使用 CodeQL、依赖扫描、密钥扫描和人工代码审查。提交前检查完整 diff，确认修复没有改变业务行为或引入新的权限问题。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot CLI /security-review",
        "url": "https://github.blog/changelog/2026-06-10-dedicated-security-review-command-now-available-in-copilot-cli/",
        "note": "包含命令状态、检查范围、典型漏洞类别和启用方式。"
      },
      {
        "label": "GitHub Copilot CLI：Experimental mode",
        "url": "https://github.com/github/copilot-cli#experimental-mode",
        "note": "用于确认怎样启用实验功能以及当前 CLI 使用说明。"
      },
      {
        "label": "GitHub Docs：About code scanning with CodeQL",
        "url": "https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning-with-codeql",
        "note": "用于理解仓库级代码扫描与提交前轻量审查的区别。"
      }
    ],
    "curatedLinks": [
      "`/security-review` 仍是 public preview 中的实验功能，输出和覆盖范围可能变化，不应作为唯一上线门槛。",
      "命令只分析本地代码改动并返回高置信度发现；没有报告问题不代表代码没有漏洞。",
      "修复建议也属于 AI 生成内容，应用后必须重新检查 diff、运行测试并验证真实风险是否消除。"
    ],
    "downloadIdeas": [
      "可以整理一份提交前安全审查与人工复核清单",
      "可以补一个 AI 生成代码的测试、扫描和证据记录模板"
    ],
    "extraSections": [
      {
        "title": "推荐的提交前顺序",
        "items": [
          "先阅读完整 diff，确认修改范围与预期一致。",
          "运行项目现有测试、lint 和类型检查。",
          "执行 `/security-review`，逐条核对高置信度发现。",
          "完成修复后重新测试，再交给人工或仓库级扫描复核。"
        ]
      },
      {
        "title": "它不能替代什么",
        "items": [
          "不能替代针对业务权限、数据边界和攻击路径的人工威胁建模。",
          "不能替代依赖漏洞、密钥泄露与完整仓库历史的专用扫描。",
          "不能证明代码绝对安全，也不能代替生产环境监控和事件响应。"
        ]
      }
    ]
  },
  {
    "id": "npm-v12-install-security-migration-guide",
    "title": "npm v12 将默认阻止依赖脚本与远程依赖：新手升级前检查清单",
    "date": "2026-06-11",
    "category": "开发安全",
    "readTime": "10 分钟",
    "excerpt": "npm v12 预计于 2026 年 7 月发布，将默认关闭依赖安装脚本，并默认禁止 Git 与远程 URL 依赖；项目可先升级到 npm 11.16.0，根据警告建立可信允许列表。",
    "tags": [
      "npm v12",
      "供应链安全",
      "Node.js"
    ],
    "featured": true,
    "intro": [
      "`npm install` 不只会下载 JavaScript 文件。依赖可以自动运行 `preinstall`、`install`、`postinstall`，原生模块还可能隐式执行 `node-gyp rebuild`；项目也可能直接从 Git 仓库或远程 tarball 安装包。这些能力方便，但也扩大了供应链攻击和意外执行代码的范围。",
      "GitHub 在 2026 年 6 月 9 日预告，预计 7 月发布的 npm v12 会把多项自动行为改成显式选择：`allowScripts` 默认关闭，`--allow-git` 与 `--allow-remote` 默认设为 `none`。npm 11.16.0 或更高版本已经会显示相关警告，团队可以在正式升级前完成盘点。"
    ],
    "audience": [
      "使用 Node.js、npm、前端框架或静态站点工具链的新手",
      "维护包含原生模块、安装脚本、Git 依赖或远程 tarball 的项目开发者",
      "需要让本地开发与 CI 在 npm v12 上稳定安装依赖的团队"
    ],
    "format": [
      "适合整理成“升级 npm 11.16 / 查看警告 / 审核脚本 / 建立允许列表 / 验证 CI”的迁移清单",
      "可选加深：一个 package.json 依赖来源与安装脚本盘点模板"
    ],
    "roadmap": [
      "先在独立分支或可回退环境升级到 npm 11.16.0 或更高版本，执行项目正常安装流程并保存警告。npm v12 尚未正式发布，不要根据预告直接修改所有生产环境。",
      "运行 `npm approve-scripts --allow-scripts-pending` 查看哪些包希望执行安装脚本。逐个核对包名、来源、用途和脚本内容，只批准确实需要且可信的依赖，并用 `npm deny-scripts` 明确拒绝其余项目。",
      "检查 `package.json` 和 lockfile 中的 Git、HTTPS tarball 与其他远程 URL 依赖，尽量改为可核验的注册表版本。最后在干净环境和 CI 中重新安装、构建与测试，并提交经过审查的允许列表配置。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Upcoming breaking changes for npm v12",
        "url": "https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12",
        "note": "包含预计发布时间、三个默认值变化和官方迁移步骤。"
      },
      {
        "label": "npm Docs：npm approve-scripts",
        "url": "https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts",
        "note": "用于查看待批准脚本并建立可信依赖允许列表。"
      },
      {
        "label": "npm Docs：allow-scripts config",
        "url": "https://docs.npmjs.com/cli/v11/using-npm/config#allow-scripts",
        "note": "用于理解项目、本地、全局安装与 npx 的脚本控制。"
      }
    ],
    "curatedLinks": [
      "npm v12 目前预计在 2026 年 7 月发布，具体时间和最终行为仍应以正式 release notes 为准。",
      "安装脚本默认关闭会影响原生模块和隐式 `node-gyp rebuild`，不能只检查 package.json 中显式写出的脚本。",
      "不要为了消除警告一次批准所有包；允许列表应基于真实用途、可信来源和可重复测试。"
    ],
    "downloadIdeas": [
      "可以整理一份 npm v12 安装脚本与远程依赖迁移清单",
      "可以补一个 Node.js 项目供应链依赖审查表"
    ],
    "extraSections": [
      {
        "title": "升级前必须盘点的三类行为",
        "items": [
          "依赖的 preinstall、install、postinstall 与隐式 node-gyp 构建。",
          "直接或间接引用的 Git 依赖。",
          "通过 HTTPS tarball 等远程 URL 引入的依赖。"
        ]
      },
      {
        "title": "验证迁移是否完成",
        "items": [
          "在无旧 node_modules 和缓存的干净环境执行安装。",
          "确认本地开发、构建、测试与部署流程全部通过。",
          "检查允许列表已提交，并让团队理解每个获批脚本的用途。"
        ]
      }
    ]
  },
  {
    "id": "xcode-27-agentic-coding-beginner-guide",
    "title": "Xcode 27 把 Agent 放进编辑器：新手怎样先审计划、再验证界面",
    "date": "2026-06-09",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "Apple 在 WWDC26 发布 Xcode 27 beta，加入可编辑计划、编辑器内 Agent 会话、模拟器操作、截图验证、插件与 MCP 扩展；新手应先把它当成需要审查和测试的协作工具。",
    "tags": [
      "Xcode 27",
      "Coding Agents",
      "MCP"
    ],
    "featured": true,
    "intro": [
      "AI 编程工具常见的问题不是“能不能写代码”，而是计划藏在聊天里、改动范围难确认、界面结果还要人工切到模拟器检查。Apple 在 WWDC26 发布的 Xcode 27 beta，把 Agent 的计划、代码改动、预览和验证流程进一步放进编辑器，让开发者可以在同一环境里审查和反馈。",
      "Apple 的 Xcode 27 beta release notes 显示，规划已成为 Agent 的一等能力，计划会以可编辑 Markdown 工件展示；Agent 还能启动模拟器、安装和运行 App、合成触摸事件并截取屏幕。Xcode 27 也增加 Agent 插件、skills、MCP 与 ACP 配置支持，以及控制 Agent 和子进程文件访问的新安全层。"
    ],
    "audience": [
      "准备学习 iOS、macOS 或 Swift 开发，想了解 Xcode Agent 工作流的新手",
      "希望让 AI 辅助规划、改代码、运行模拟器并验证界面的 Apple 平台开发者",
      "需要评估 Agent 插件、MCP 工具和文件访问边界的团队"
    ],
    "format": [
      "适合整理成“写需求 / 审计划 / 限定范围 / 运行验证 / 人工复核”的 Agent 使用清单",
      "可选加深：一个从空白 Swift 项目到模拟器截图验证的最小示例"
    ],
    "roadmap": [
      "先把 Xcode 27 当作 beta 工具测试。它只会安装和运行在 Apple silicon Mac 上，并要求较新的 macOS；不要直接用它替换唯一的生产开发环境，先备份项目并确认现有构建流程可回退。",
      "开始任务时先要求 Agent 输出计划。检查要改哪些文件、会调用哪些工具、怎样验证结果，再批准执行；对计划中的模糊步骤直接添加批注，比让 Agent 一次性修改整个项目更容易复核。",
      "完成后让 Agent 运行构建、启动模拟器并截图，但不要只看它报告成功。开发者仍要检查代码差异、权限、界面状态、测试结果和已知 beta 问题，必要时在稳定版 Xcode 中再次验证。"
    ],
    "officialLinks": [
      {
        "label": "Apple Developer：Xcode 27 Beta Release Notes",
        "url": "https://developer.apple.com/documentation/xcode-release-notes/xcode-27-release-notes",
        "note": "包含 Agent 规划、模拟器验证、插件、安全层和系统要求等完整更新。"
      },
      {
        "label": "WWDC26：What’s new in Xcode 27",
        "url": "https://developer.apple.com/videos/play/wwdc2026/258/",
        "note": "适合快速了解编辑器内 Agent、Device Hub、Localization、Organizer 和 Instruments。"
      },
      {
        "label": "Apple Developer Releases：Xcode 27 beta",
        "url": "https://developer.apple.com/news/releases/?id=06082026a",
        "note": "官方 beta 下载与 release notes 入口。"
      }
    ],
    "curatedLinks": [
      "Xcode 27 是 beta，Agent 功能与新 SDK 都可能存在已知问题，重要项目要保留稳定工具链和可回退分支。",
      "Agent 能启动模拟器和生成截图，不等于它理解所有交互、无障碍、性能与业务要求；关键路径仍需人工测试。",
      "插件、skills、MCP 和 ACP 会扩大工具能力，也会扩大权限面。安装前应确认来源、范围和文件访问策略。"
    ],
    "downloadIdeas": [
      "可以整理一份 Xcode Agent 计划审查与界面验证清单",
      "可以补一个 Swift 项目 Agent 权限、插件和 MCP 评估模板"
    ],
    "extraSections": [
      {
        "title": "第一次试用建议",
        "items": [
          "从可删除的示例项目开始，不要直接打开唯一的生产仓库。",
          "每个任务先审计划，再批准改动，并在提交前检查完整 diff。",
          "让 Agent 运行构建、模拟器和截图验证，同时保留人工验收。",
          "为插件和 MCP 设置最小权限，定期移除不用的扩展。"
        ]
      },
      {
        "title": "需要特别注意的 beta 限制",
        "items": [
          "Xcode 27 只在 Apple silicon Mac 上安装和运行。",
          "新 SDK、模拟器和测试工具可能影响现有项目兼容性。",
          "release notes 中的 known issues 应在升级前逐项检查。"
        ]
      }
    ]
  },
  {
    "id": "claude-code-safe-mode-troubleshooting-guide",
    "title": "Claude Code 2.1.169 增加安全模式：新手怎样排查插件、skills 和 MCP 冲突",
    "date": "2026-06-09",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "Claude Code 2.1.169 新增 --safe-mode，可临时禁用 CLAUDE.md、插件、skills、hooks 和 MCP server，帮助判断卡顿或异常来自核心程序还是自定义配置。",
    "tags": [
      "Claude Code",
      "安全模式",
      "故障排查"
    ],
    "featured": true,
    "intro": [
      "终端 Agent 用久以后，项目说明、插件、skills、hooks 和 MCP server 会越来越多。当 Claude Code 启动变慢、工具没有加载、权限策略不生效或行为突然改变时，新手很难判断问题来自 Claude Code 本身，还是某个自定义配置。",
      "Anthropic 在北京时间 2026 年 6 月 9 日发布 Claude Code 2.1.169，新增 `--safe-mode` 与 `CLAUDE_CODE_SAFE_MODE`，可在排查时禁用 CLAUDE.md、插件、skills、hooks 和 MCP server。版本还新增 `/cd` 命令，并修复 Windows 上 `claude -p` 启动缓慢、Git Credential Manager 弹窗、企业 MCP 策略重连执行等问题。"
    ],
    "audience": [
      "安装过多个插件、skills、hooks 或 MCP server，遇到启动和行为异常的 Claude Code 用户",
      "在 Windows、WSL 或企业托管环境中使用终端 Agent 的开发者",
      "需要区分核心程序故障与项目自定义配置问题的团队管理员"
    ],
    "format": [
      "适合整理成“安全模式复现 / 恢复单项配置 / 定位冲突 / 更新版本 / 记录证据”的排查清单",
      "可选加深：一个插件、hook 和 MCP server 分组启用的最小诊断示例"
    ],
    "roadmap": [
      "先保存当前工作并记录异常现象，包括启动耗时、错误文本、受影响项目和最近更新。不要一开始就删除配置，否则会失去复现问题的证据。",
      "使用 `claude --safe-mode` 启动并重复最小操作。如果问题消失，说明更可能来自 CLAUDE.md、插件、skills、hooks 或 MCP；如果仍存在，再检查版本、网络、登录状态和官方 troubleshooting 文档。",
      "最后逐组恢复自定义项，而不是一次全部开启。每恢复一组就重复测试，定位冲突后更新、修复或移除对应配置，并把可靠的最小复现和日志保留下来。"
    ],
    "officialLinks": [
      {
        "label": "Claude Code GitHub Release：v2.1.169",
        "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.169",
        "note": "本次安全模式、/cd、Windows 修复与企业策略改进的原始发布说明。"
      },
      {
        "label": "Claude Code Docs：Troubleshooting",
        "url": "https://code.claude.com/docs/en/troubleshooting",
        "note": "适合继续排查卡顿、资源占用、搜索和配置问题。"
      },
      {
        "label": "Claude Code Docs：Settings",
        "url": "https://code.claude.com/docs/en/settings",
        "note": "适合核对插件、MCP、权限与托管设置。"
      }
    ],
    "curatedLinks": [
      "安全模式是诊断入口，不是长期绕过配置问题的替代方案。确认冲突后仍应修复或移除有问题的自定义项。",
      "排查时不要删除包含团队规则的 CLAUDE.md 或托管策略；优先复制日志、记录版本并最小化复现。",
      "`/cd` 可以在不中断 prompt cache 的情况下移动会话目录，但切换后仍要重新确认当前工作区和权限范围。"
    ],
    "downloadIdeas": [
      "可以整理一份 Claude Code 插件、skills、hooks 与 MCP 排查表",
      "可以补一个 Windows 终端 Agent 启动与权限问题记录模板"
    ],
    "extraSections": [
      {
        "title": "推荐的最小排查顺序",
        "items": [
          "记录版本、项目目录、错误信息和最近配置变化。",
          "用安全模式复现，判断问题是否来自自定义项。",
          "逐组恢复 CLAUDE.md、插件、skills、hooks 和 MCP。",
          "运行 `/doctor` 并对照官方 troubleshooting 文档。"
        ]
      },
      {
        "title": "不要在排查时忽略权限",
        "items": [
          "安全模式会关闭扩展能力，正常模式恢复后权限面也会恢复。",
          "企业托管 MCP 策略与项目本地设置应分别核对。",
          "日志和配置可能包含路径、仓库信息或凭据线索，分享前要脱敏。"
        ]
      }
    ]
  },
  {
    "id": "cloudflare-ai-gateway-spend-limits-guide",
    "title": "Cloudflare AI Gateway 增加费用上限：新手怎样给模型、团队和 Agent 控制预算",
    "date": "2026-06-08",
    "category": "AI 工具",
    "readTime": "9 分钟",
    "excerpt": "Cloudflare AI Gateway 现可按模型、提供商和自定义属性设置美元预算，达到上限后阻止请求或切换到备用模型；身份驱动预算与策略仍处于 closed beta。",
    "tags": [
      "Cloudflare",
      "AI Gateway",
      "成本控制"
    ],
    "featured": true,
    "intro": [
      "AI 应用刚开始测试时，每次调用只花一点钱，很容易忽略成本边界。等到团队、自动化和 Agent 都开始共享模型后，某个循环任务、昂贵模型或失控的 CI 流程就可能快速消耗预算。单靠月末账单很难判断费用来自哪个模型、应用或用户。",
      "Cloudflare 2026 年 6 月 5 日宣布 AI Gateway spend limits 进入 open beta，所有方案用户都可以按美元设置预算。限制可以组合模型、提供商和管理员定义的自定义属性，并使用固定或滚动的日、周、月窗口；达到上限后默认阻止后续请求，也可以通过 Dynamic Routes 切换到更便宜的备用模型。"
    ],
    "audience": [
      "正在搭建 AI 聊天、内容生成、代码审查或 Agent 自动化的新手",
      "需要把多个模型提供商的日志、调用量和费用集中查看的开发者",
      "想给团队、应用或自动化任务设置预算边界的站长和管理员"
    ],
    "format": [
      "适合整理成“记录现状 / 设置预算 / 选择阻止或回退 / 检查日志 / 调整额度”的上线清单",
      "可选加深：一个按应用名称区分费用并切换备用模型的最小示例"
    ],
    "roadmap": [
      "先只做观察，不要一开始就设置过低的硬上限。把应用请求通过 AI Gateway 转发，确认模型、提供商、token 和费用日志完整，再按真实使用情况估算日、周或月预算。",
      "再按风险拆分预算。可以用模型和提供商限制昂贵调用，也可以让应用传递自定义属性，分别观察网站聊天、代码审查、内容生成和后台 Agent。自定义属性由应用提供，仍需防止错误或伪造数据。",
      "最后决定达到上限后的行为。关键任务可以通过 Dynamic Routes 切换到更便宜的备用模型，低优先级任务可以直接阻止；无论选择哪种方式，都要保留错误处理、日志和人工复核，避免静默降级影响结果质量。"
    ],
    "officialLinks": [
      {
        "label": "Cloudflare Blog：Your AI bill is out of control. Cloudflare can fix it now.",
        "url": "https://blog.cloudflare.com/ai-gateway-spend-limits/",
        "note": "本次费用上限、身份驱动预算和后续路由计划的原始公告。"
      },
      {
        "label": "Cloudflare Docs：AI Gateway spend limits",
        "url": "https://developers.cloudflare.com/ai-gateway/features/spend-limits/",
        "note": "适合查看预算范围、时间窗口和达到上限后的行为配置。"
      },
      {
        "label": "Cloudflare Docs：Dynamic Routes",
        "url": "https://developers.cloudflare.com/ai-gateway/features/dynamic-routing/",
        "note": "适合继续了解达到预算后切换备用模型的路由方式。"
      }
    ],
    "curatedLinks": [
      "费用上限按美元统计，不等于普通速率限制。速率限制控制请求频率，预算限制控制累计花费，两者应分别配置。",
      "达到上限后切换便宜模型可以保持服务可用，但模型能力、输出格式和工具调用行为可能改变，关键流程要做回归测试。",
      "身份驱动预算和策略目前仍是 closed beta。普通 spend limits 已进入 open beta，但上线前仍应在非关键环境验证。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 应用预算与回退模型检查表",
      "可以补一个按应用、模型和环境拆分费用的配置模板"
    ],
    "extraSections": [
      {
        "title": "第一次设置预算建议",
        "items": [
          "先用较高额度观察真实使用模式，再逐步收紧。",
          "为生产、测试、CI 和 Agent 使用不同的属性或网关。",
          "明确达到上限时是阻止请求、提醒人工，还是切换备用模型。",
          "定期检查高费用模型和异常任务，而不是只等月末账单。"
        ]
      },
      {
        "title": "不要把预算控制当成质量控制",
        "items": [
          "便宜模型不一定适合复杂重构、关键内容或高风险决策。",
          "模型降级后要验证输出结构、工具支持和失败处理。",
          "预算、权限、隐私和结果复核仍是四个独立问题。"
        ]
      }
    ]
  },
  {
    "id": "google-colab-cli-agent-remote-compute-guide",
    "title": "Google Colab CLI 发布：新手怎样让本地脚本和 AI Agent 使用远程 GPU",
    "date": "2026-06-07",
    "category": "开发工具",
    "readTime": "9 分钟",
    "excerpt": "Google 2026 年 6 月 5 日发布 Colab CLI，可从终端申请 CPU、GPU 或 TPU，远程执行本地 Python 脚本，下载结果并导出运行日志。它也附带 agent skill，但目前只支持 Linux 和 macOS。",
    "tags": [
      "Google Colab",
      "CLI",
      "远程 GPU"
    ],
    "featured": true,
    "intro": [
      "很多新手第一次需要 GPU 时，会在“本地电脑跑不动”和“云平台配置太复杂”之间卡住。Google 新发布的 Colab CLI 把 Colab 远程运行环境带进终端：你可以在本地写脚本，再通过命令申请 GPU、安装依赖、执行代码、下载产物，最后释放运行环境。",
      "Google Developers Blog 在 2026 年 6 月 5 日宣布 Colab CLI。官方仓库说明它支持 CPU、T4、L4、G4、H100、A100 和 TPU 等运行环境，也能执行 Python、Notebook 或标准输入代码，并导出 `.ipynb`、Markdown 和 JSONL 日志。需要注意的是，当前版本只支持 Linux 和 macOS，Windows 尚未支持。"
    ],
    "audience": [
      "本地电脑缺少 GPU，但想学习模型训练、数据处理或机器学习的新手",
      "希望从终端或自动化脚本调用 Colab 远程算力的开发者",
      "想让 Codex、Claude Code 等终端 Agent 执行可回收远程任务的人"
    ],
    "format": [
      "适合整理成“申请运行环境 / 安装依赖 / 执行脚本 / 下载结果 / 停止实例”的入门清单",
      "可选加深：一个在 Linux 或 macOS 上运行小型训练脚本的完整示例"
    ],
    "roadmap": [
      "先安装 CLI 并从最小 CPU 会话开始。使用 `uv tool install google-colab-cli` 或 `pip install google-colab-cli`，运行 `colab new` 后，用简单 Python 输出验证认证、连接和会话状态。",
      "再把耗时脚本交给远程环境。需要加速器时使用 `colab new --gpu T4` 等命令，安装依赖后通过 `colab exec -f script.py` 执行；如果只是一次性任务，可以用 `colab run --gpu T4 script.py` 自动创建和释放环境。",
      "最后回收产物与证据。使用 `colab download` 下载模型或数据，用 `colab log` 导出可复查日志，并运行 `colab stop` 释放资源。不要把会话令牌、凭据或不需要的敏感数据交给 Agent。"
    ],
    "officialLinks": [
      {
        "label": "Google Developers Blog：Introducing the Google Colab CLI",
        "url": "https://developers.googleblog.com/introducing-the-google-colab-cli/",
        "note": "Colab CLI 发布公告，包含远程执行和 Agent 工作流示例。"
      },
      {
        "label": "Google Colab CLI GitHub 仓库",
        "url": "https://github.com/googlecolab/google-colab-cli",
        "note": "适合查看安装方式、平台限制、命令列表和完整示例。"
      }
    ],
    "curatedLinks": [
      "Colab CLI 当前只支持 Linux 和 macOS。Windows 用户不要直接照搬安装步骤，可以等待官方支持或在可控的 Linux 环境中测试。",
      "远程执行不等于自动保存所有内容。重要模型、数据和日志要显式下载或导出，并确认会话停止后哪些文件会消失。",
      "让 AI Agent 调用 CLI 前，先限制它能使用的命令、算力和数据范围，并保留日志与停止步骤，避免任务失控或资源持续占用。"
    ],
    "downloadIdeas": [
      "可以整理一份 Colab CLI 远程任务执行检查表",
      "可以补一个一次性 GPU 脚本与结果下载示例"
    ],
    "extraSections": [
      {
        "title": "第一次尝试建议只做五步",
        "items": [
          "创建一个最小会话并确认状态。",
          "运行只输出环境信息的 Python 脚本。",
          "安装一个小型依赖并再次执行。",
          "导出日志和一个测试文件。",
          "停止会话并确认资源已释放。"
        ]
      },
      {
        "title": "交给 Agent 前要设的边界",
        "items": [
          "限定可申请的 GPU 类型、任务时长和下载目录。",
          "不要把长期凭据、隐私数据和生产数据直接放进远程会话。",
          "要求 Agent 返回命令、日志、产物路径和停止结果。"
        ]
      }
    ]
  },
  {
    "id": "claude-code-fallback-model-permission-safety-guide",
    "title": "Claude Code 2.1.166 增加回退模型：新手怎样兼顾可用性和权限安全",
    "date": "2026-06-07",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "Claude Code 2.1.166 可配置最多三个回退模型，并加强 deny 规则与跨会话消息权限。更新也修复了 Windows PowerShell 命令验证可能长时间挂起的问题。",
    "tags": [
      "Claude Code",
      "回退模型",
      "权限安全"
    ],
    "featured": true,
    "intro": [
      "AI 编程代理执行长任务时，主模型过载或暂时不可用会让工作中断。直接无限重试不可靠，临时换模型又可能改变输出质量、成本和工具行为。Claude Code 2.1.166 新增 `fallbackModel` 设置，让用户可以按顺序配置最多三个回退模型，并把 `--fallback-model` 扩展到交互会话。",
      "这次更新同时加强了权限边界：deny 规则的工具名称位置支持 glob，`\"*\"` 可以拒绝全部工具；其他 Claude 会话通过 `SendMessage` 转发的消息不再携带用户权限，接收会话会拒绝被转发的权限请求，自动模式也会阻止这类请求。Windows 用户还获得了 PowerShell 命令验证挂起修复。"
    ],
    "audience": [
      "使用 Claude Code 处理长任务、远程会话或后台 Agent 的开发者",
      "需要在模型可用性、成本、输出质量和权限边界之间做取舍的团队",
      "想理解回退模型为什么不能替代错误处理和人工复核的新手"
    ],
    "format": [
      "适合整理成“主模型 / 回退顺序 / 禁止工具 / 跨会话权限 / 故障复核”的配置清单",
      "可选加深：一个低风险测试项目，用来比较主模型与回退模型的结果"
    ],
    "roadmap": [
      "先把回退模型当作可用性策略，而不是质量保证。选择能力和工具支持相近的模型，记录顺序、成本和适用任务，并用一个可重复的小任务验证模型切换后的输出。",
      "再收紧工具权限。对不需要工具的会话使用明确 deny 规则；需要工具时按任务最小化开放，尤其要审查 Bash、文件写入、网络访问和 MCP。不要依赖跨会话消息替你批准权限。",
      "最后处理失败和复核。官方说明意外的非重试错误会在回退模型上重试一次，但认证、限流、请求大小和传输错误仍会直接返回。自动化应识别错误类型，而不是把所有失败都交给回退模型。"
    ],
    "officialLinks": [
      {
        "label": "Claude Code GitHub Release：v2.1.166",
        "url": "https://github.com/anthropics/claude-code/releases/tag/v2.1.166",
        "note": "回退模型、deny 规则、跨会话权限和 Windows 修复的官方发布说明。"
      },
      {
        "label": "Claude Code Docs：Settings",
        "url": "https://code.claude.com/docs/en/settings",
        "note": "适合继续查看用户、项目和托管设置的作用范围。"
      }
    ],
    "curatedLinks": [
      "回退模型只能处理部分模型不可用问题。认证失败、限流、请求过大和网络传输错误仍需要单独处理。",
      "模型切换可能改变回答风格、推理深度、工具选择和成本。对关键任务要保留输入、输出和人工复核记录。",
      "跨会话消息不再携带用户权限是重要安全边界。不要设计成让一个 Agent 替另一个 Agent 自动批准高风险操作。"
    ],
    "downloadIdeas": [
      "可以整理一份 Claude Code 回退模型与权限审查表",
      "可以补一个主模型失败后的自动化测试用例模板"
    ],
    "extraSections": [
      {
        "title": "回退模型上线前先验证",
        "items": [
          "主模型不可用时是否按预期切换。",
          "回退模型是否支持任务需要的工具和上下文。",
          "输出质量、速度和成本是否仍在可接受范围。",
          "失败日志是否能说明实际使用了哪个模型。"
        ]
      },
      {
        "title": "权限规则要避免两个误区",
        "items": [
          "不要因为配置了回退模型，就给所有模型开放相同的高风险工具。",
          "不要把跨会话消息视为用户确认；高风险操作仍需真实用户或受控策略批准。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-enterprise-managed-plugins-vscode-guide",
    "title": "GitHub Copilot 企业托管插件进入 VS Code：团队怎样统一 agents、skills 和 MCP 配置",
    "date": "2026-06-06",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 2026 年 6 月 5 日宣布，企业托管 Copilot 插件能力已从 CLI 扩展到 VS Code public preview。团队可以通过 .github-private 仓库统一发布插件市场、自动安装插件，并集中配置 agents、skills、hooks 和 MCP。",
    "tags": [
      "GitHub Copilot",
      "VS Code",
      "企业插件"
    ],
    "featured": true,
    "intro": [
      "当团队里的每个人都开始使用 AI 编程代理，问题很快会从“能不能用”变成“怎样让大家用同一套规则”。有人手动安装插件，有人漏掉内部 skill，有人的 MCP 配置已经过期，这些差异会让代理输出、权限边界和新成员上手速度都变得不可控。",
      "GitHub 2026 年 6 月 5 日宣布，enterprise-managed plugins 已支持 VS Code public preview。企业管理员可以在 `.github-private/.github/copilot/settings.json` 中定义额外插件市场和默认启用的插件；用户通过企业 Copilot 账号在 VS Code 或 Copilot CLI 登录时，客户端会自动拉取并应用这些设置。"
    ],
    "audience": [
      "正在给团队统一 GitHub Copilot、VS Code 和 Copilot CLI 配置的管理员",
      "需要共享 custom agents、skills、hooks 或 MCP 配置的开发团队",
      "想理解 AI 编程工具为什么需要版本化配置和治理边界的新手"
    ],
    "format": [
      "适合整理成“插件市场 / 默认插件 / hooks / MCP / 登录验证”的团队上线清单",
      "可选加深：一份最小 settings.json 示例和插件变更审查流程"
    ],
    "roadmap": [
      "先盘点团队真正需要共享的能力。把通用编码规范、内部文档入口、固定工具和安全检查放进受控插件，不要把每个人的临时偏好都做成企业默认。",
      "再在企业的 `.github-private` 仓库里维护 `.github/copilot/settings.json`，通过 `extraKnownMarketplaces` 声明可信插件市场，通过 `enabledPlugins` 指定自动安装项。",
      "最后把插件更新当成代码变更审查。每次新增 agent、skill、hook 或 MCP 配置，都要检查来源、权限、网络访问和失败回滚，再让团队客户端自动同步。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Enterprise-managed plugins in VS Code in public preview",
        "url": "https://github.blog/changelog/2026-06-05-enterprise-managed-plugins-in-vs-code-in-public-preview/",
        "note": "本次 VS Code 企业托管插件 public preview 的原始公告。"
      },
      {
        "label": "GitHub Docs：Configuring enterprise plugin standards for Copilot CLI",
        "url": "https://docs.github.com/copilot/how-tos/administer-copilot/manage-for-enterprise/manage-agents/configure-enterprise-plugin-standards",
        "note": "适合查看 `.github-private` 仓库位置、settings.json 字段和生效条件。"
      }
    ],
    "curatedLinks": [
      "自动安装能减少新成员配置时间，但默认插件越多，代理可用能力和潜在权限也越多。先从少量、可解释、可审计的插件开始。",
      "插件可以携带 agents、skills、hooks 和 MCP 配置。团队审查时不能只看插件名称，还要查看它实际启用了哪些工具、命令和外部连接。",
      "这项能力目前仍是 public preview。上线前要准备回滚方式，并验证 VS Code 与 Copilot CLI 客户端版本、企业授权和 Usage billed to 选择是否正确。"
    ],
    "downloadIdeas": [
      "可以整理一份企业 Copilot 插件上线检查表",
      "可以补一个最小 settings.json 模板和插件审查记录模板"
    ],
    "extraSections": [
      {
        "title": "团队首次上线建议",
        "items": [
          "先选择一个低风险内部插件，在小团队验证自动安装和更新是否正常。",
          "明确插件维护人、版本来源、权限范围和故障回滚步骤。",
          "让使用者知道哪些设置由企业统一控制，哪些仍可以个人配置。"
        ]
      },
      {
        "title": "审查插件时要看什么",
        "items": [
          "插件来源仓库是否可信，更新是否经过代码审查。",
          "包含的 hooks、MCP 和命令是否会访问网络、文件或敏感系统。",
          "默认安装是否确实帮助大多数成员，而不是只服务少数场景。"
        ]
      }
    ]
  },
  {
    "id": "vercel-skills-sh-api-oidc-security-guide",
    "title": "skills.sh API 开放：新手怎样用 OIDC 搜索、审计和管理 AI skills",
    "date": "2026-06-06",
    "category": "开发工具",
    "readTime": "9 分钟",
    "excerpt": "Vercel 2026 年 6 月 5 日开放 skills.sh API，可查询超过 60 万个开源 skills，并读取详情、官方精选和安全审计结果。部署在 Vercel 的应用可使用项目 OIDC 短期令牌认证，不需要保存长期 API Key。",
    "tags": [
      "skills.sh",
      "OIDC",
      "AI Skills"
    ],
    "featured": true,
    "intro": [
      "AI agent 的 skill 可以把一套专业流程、规则和脚本打包复用，但数量变多后，单靠网页搜索和手动复制很难管理。你需要知道 skill 来自哪里、包含哪些文件、是否重复、有没有安全审计，以及更新后内容是否发生变化。",
      "Vercel 2026 年 6 月 5 日宣布 skills.sh API 可用。官方说明可以通过 API 搜索超过 60 万个开源 skills，读取 skill 详情、文件树、安装量、官方精选和多家安全伙伴的审计结果。Vercel 应用还可以使用项目 OIDC token 认证，由平台签发短期凭据，避免在环境变量里长期保存 API Key。"
    ],
    "audience": [
      "正在做 AI agent、skill 市场、开发工具目录或内部插件平台的新手",
      "希望在安装 skill 前检查来源、文件内容和安全审计结果的开发者",
      "想理解 OIDC 短期令牌为什么比长期 API Key 更适合自动化调用的站长"
    ],
    "format": [
      "适合整理成“搜索 / 详情 / 审计 / 安装前复核 / 更新检测”的 skill 管理清单",
      "可选加深：一个使用 Vercel Function 查询 skills.sh API 的最小示例"
    ],
    "roadmap": [
      "先用搜索和官方精选接口缩小候选范围，不要只按安装量判断。记录稳定 id、来源仓库、installUrl 和是否为重复副本。",
      "再读取详情与审计接口，检查 SKILL.md、支持文件、内容 hash 和安全伙伴结果。审计通过不等于可以跳过人工复核，尤其要关注脚本、网络请求和凭据读取。",
      "最后配置 OIDC。调用时在请求处理函数内部获取短期 token，按 team 和 project 控制范围，处理 401、429 和 503，并且不要把本地 `.env.local` 提交到仓库。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：The skills.sh API is now available",
        "url": "https://vercel.com/changelog/the-skills-sh-api-is-now-available",
        "note": "本次 skills.sh API 发布的原始公告，包含 OIDC 和速率限制概要。"
      },
      {
        "label": "skills.sh Docs：API Reference",
        "url": "https://skills.sh/docs/api",
        "note": "适合查看搜索、详情、官方精选、安全审计、错误处理和缓存规则。"
      },
      {
        "label": "Vercel Docs：OpenID Connect Federation",
        "url": "https://vercel.com/docs/oidc",
        "note": "适合继续理解 Vercel OIDC 短期令牌、环境范围和本地开发方式。"
      }
    ],
    "curatedLinks": [
      "安装量和热门排名只能说明使用情况，不能证明 skill 适合你的项目。先看来源、内容、权限和审计结果。",
      "OIDC 的价值不是“少写一个 API Key”，而是让凭据短期有效并按团队、项目和环境收窄范围。",
      "skills.sh API 的认证请求按 team 和 project 限制为每分钟 600 次。应用应读取速率限制响应头，对 429 和 503 使用等待与退避，而不是无限重试。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI skill 安装前安全检查表",
      "可以补一个 skills.sh API + Vercel OIDC 的入门示例项目"
    ],
    "extraSections": [
      {
        "title": "安装 skill 前至少检查五项",
        "items": [
          "来源仓库和作者是否可信，是否存在重复副本。",
          "SKILL.md 和支持文件是否要求执行脚本、访问网络或读取凭据。",
          "安全审计结果是否存在 warn、fail 或尚未生成审计的情况。",
          "内容 hash 是否变化，更新后是否需要重新审查。",
          "skill 能力是否真的符合当前任务，避免给代理增加不必要的权限。"
        ]
      },
      {
        "title": "OIDC 调用时的三个边界",
        "items": [
          "在每次请求的处理函数里获取 token，不要长期缓存短期凭据。",
          "本地开发可以使用 Vercel CLI 拉取环境，但 `.env.local` 仍然不能提交。",
          "记录错误状态和限流信息，不记录原始 bearer token。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-context-reasoning-levels-guide",
    "title": "GitHub Copilot 支持百万 token 上下文和推理等级：新手怎么判断什么时候该开大模型能力",
    "date": "2026-06-05",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 2026 年 6 月 4 日宣布 Copilot 支持更大的上下文窗口和可配置推理等级。对新手来说，这不是“越大越好”的模型开关，而是要学会按任务复杂度、代码库规模和 AI Credits 成本来选择。",
    "tags": [
      "GitHub Copilot",
      "上下文窗口",
      "AI Credits"
    ],
    "featured": true,
    "intro": [
      "GitHub 2026 年 6 月 4 日的 Copilot Changelog 提到两个很适合新手理解的能力：更大的上下文窗口，以及可配置的 reasoning levels。官方说明里最关键的一点是，Copilot 可以在 VS Code、Copilot CLI 和 GitHub Copilot app 里处理更大的代码库、长文档和多文件项目，同时允许用户在速度和深度之间做选择。",
      "这类更新容易被误解成“每次都开最大上下文、最高推理”。实际更稳的做法是先看任务类型：日常小改动用默认设置，跨模块重构、复杂调试、架构分析和长文档整理才考虑更大的上下文或更高推理等级。因为 GitHub 也提醒，选择更大的上下文窗口或更高推理等级会消耗更多 AI Credits。"
    ],
    "audience": [
      "正在用 VS Code、Copilot CLI 或 GitHub Copilot app 的新手开发者",
      "维护多文件项目、个人网站或自动化脚本，常让 AI 读多个文件的人",
      "想理解模型上下文、推理深度、速度和成本之间取舍的站长"
    ],
    "format": [
      "适合整理成“默认模式 / 大上下文 / 高推理等级”的选择清单",
      "可选加深：一张任务复杂度和模型设置的对照表"
    ],
    "roadmap": [
      "先把上下文窗口理解成模型一次能参考的信息范围。范围越大，越适合跨文件、长文档和复杂项目，但也更需要你提供清晰任务边界。",
      "再把推理等级理解成模型投入思考深度的开关。简单补全、解释报错不一定需要高推理；架构权衡、疑难调试和多步骤计划才更适合。",
      "最后把成本放进决策。默认设置适合日常任务，大上下文和高推理等级应该留给确实需要跨项目理解的工作。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Larger context windows and configurable reasoning levels for GitHub Copilot",
        "url": "https://github.blog/changelog/2026-06-04-larger-context-windows-and-configurable-reasoning-levels-for-github-copilot/",
        "note": "本次 Copilot 大上下文和推理等级更新的原始来源。"
      },
      {
        "label": "GitHub Docs：Supported AI models in GitHub Copilot",
        "url": "https://docs.github.com/en/copilot/reference/ai-models/supported-models",
        "note": "适合继续查看 Copilot 支持模型、计划差异和模型选择入口。"
      }
    ],
    "curatedLinks": [
      "不要把大上下文当成万能答案。任务描述模糊时，读再多文件也可能得到不可靠建议。先说明目标、限制、不能改的地方和验收方式。",
      "高推理等级适合复杂问题，不适合所有日常小任务。简单 CSS 调整、文案修改和单文件修复通常先用默认设置。",
      "如果团队开始使用这些能力，建议把预算、模型策略和高成本任务示例写进内部说明，避免每个人都凭感觉开最大档。"
    ],
    "downloadIdeas": [
      "可以整理一份 Copilot 模型设置选择表",
      "可以补一个“什么时候需要大上下文”的项目检查清单"
    ],
    "extraSections": [
      {
        "title": "三种任务怎么选",
        "items": [
          "日常小改：默认上下文和默认推理，先让 Copilot 聚焦当前文件或当前报错。",
          "跨文件问题：提供相关目录、错误日志和预期行为，再考虑更大的上下文窗口。",
          "架构或疑难调试：要求先分析方案和风险，再开启更高推理等级做深度判断。"
        ]
      },
      {
        "title": "新手最容易忽略的成本点",
        "items": [
          "上下文越大，模型处理的信息越多，单次交互可能更贵。",
          "推理越深，等待时间和 AI Credits 消耗可能增加。",
          "把任务拆小、先读关键文件、再扩大范围，通常比一开始就全仓分析更稳。"
        ]
      }
    ]
  },
  {
    "id": "chatgpt-memory-dreaming-update-guide",
    "title": "ChatGPT memory dreaming 更新：新手怎么理解长期上下文、偏好和隐私边界",
    "date": "2026-06-05",
    "category": "效率工具",
    "readTime": "9 分钟",
    "excerpt": "OpenAI 2026 年 6 月 4 日介绍 ChatGPT memory 的 dreaming 更新，目标是让记忆更及时、连续和相关。对新手来说，重点不是让 AI 记住所有东西，而是学会哪些偏好值得保留、哪些内容要临时聊、哪些记忆需要定期检查。",
    "tags": [
      "ChatGPT",
      "Memory",
      "效率工具"
    ],
    "featured": true,
    "intro": [
      "很多人用 ChatGPT 做长期项目时，会遇到一个重复问题：每次新开对话都要重新介绍项目、语气、限制和习惯。OpenAI 2026 年 6 月 4 日发布的 memory dreaming 更新，讲的就是如何让 ChatGPT 更好地综合过去对话里的有效信息，让未来对话能从更完整的上下文开始。",
      "这类能力对学习、写作、编程和内容运营都很有用，但也需要边界。新手不要把 memory 理解成“什么都让 AI 记住”。更合理的做法是：长期偏好可以保留，临时任务用 Temporary Chat，敏感信息不要随意写进对话，并且定期查看、修正或删除不再准确的记忆。"
    ],
    "audience": [
      "长期使用 ChatGPT 写文章、整理资料、学编程或做项目的新手",
      "希望 AI 记住自己写作语气、学习目标和项目限制的内容创作者",
      "关心个性化、隐私控制和记忆准确性的效率工具用户"
    ],
    "format": [
      "适合做成“值得记住 / 不该记住 / 需要复查”的使用清单",
      "可选加深：一张 memory、custom instructions、Temporary Chat 的区别表"
    ],
    "roadmap": [
      "先理解 memory 的价值：它能让 ChatGPT 在后续对话里带上你的偏好、项目背景和约束，减少重复解释。",
      "再理解 dreaming 的方向：OpenAI 描述它会在后台综合对话历史，让记忆保持更新、连续和相关，而不是只依赖你明确说“记住”。",
      "最后建立检查习惯：当项目结束、身份变化、偏好变化或某条记忆不准确时，要去设置里管理，或者直接要求 ChatGPT 忘记。"
    ],
    "officialLinks": [
      {
        "label": "OpenAI：Dreaming: Better memory for a more helpful ChatGPT",
        "url": "https://openai.com/index/chatgpt-memory-dreaming/",
        "note": "本次 ChatGPT memory dreaming 更新的原始来源，说明新架构、评估目标和推出范围。"
      },
      {
        "label": "OpenAI Help：What is Memory?",
        "url": "https://help.openai.com/en/articles/8983136-what-is-memory",
        "note": "适合继续查看 memory 的开启、关闭、删除和 Temporary Chat 控制方式。"
      }
    ],
    "curatedLinks": [
      "适合让 ChatGPT 记住的是长期偏好，例如写作语气、学习方向、常用技术栈和项目约束。",
      "不适合让 ChatGPT 记住的是一次性安排、临时账号信息、私人敏感资料和已经过期的计划。",
      "使用 memory 后更要定期复核。旧记忆如果不再准确，可能会让回答偏离当前真实情况。"
    ],
    "downloadIdeas": [
      "可以整理一份 ChatGPT memory 复查清单",
      "可以补一个“Memory / Custom Instructions / Temporary Chat”对照表"
    ],
    "extraSections": [
      {
        "title": "哪些内容适合长期保留",
        "items": [
          "你的常用写作风格、输出格式和语言偏好。",
          "长期项目的目标、边界、固定术语和不希望重复踩的坑。",
          "学习路线、技术栈偏好和你希望 AI 默认采用的解释深度。"
        ]
      },
      {
        "title": "哪些情况建议用 Temporary Chat",
        "items": [
          "只想临时问一个问题，不希望影响后续个性化回答。",
          "讨论一次性计划、临时客户资料或不希望长期保留的上下文。",
          "测试一个新方向，暂时不确定它是否应该进入长期记忆。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-vscode-agent-window-byok-guide",
    "title": "GitHub Copilot in VS Code 5 月更新：新手怎么理解 Agents window、BYOK 和终端安全",
    "date": "2026-06-04",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 2026 年 6 月 3 日发布 Copilot in Visual Studio Code 5 月更新汇总，覆盖 v1.120 到 v1.123：Agents window 进入 Stable 预览，远程代理、BYOK、终端风险提示、敏感输入保护和集成浏览器能力继续增强。对新手来说，这是一条理解 AI 编程工具从聊天框走向完整开发环境的好入口。",
    "tags": [
      "VS Code",
      "GitHub Copilot",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "以前很多人把 VS Code 里的 AI 功能理解成“问一句、补一段代码”。GitHub 2026 年 6 月 3 日的 Changelog 汇总了 Copilot in Visual Studio Code 在 5 月和 6 月初的更新，方向已经明显不只是补全代码，而是让代理在更完整的开发环境里接任务、改文件、跑命令、查看浏览器结果，并把过程留给人复核。",
      "这条更新最适合新手看的地方，是它把三个问题放在一起：代理工作区怎么组织、模型和密钥怎么管理、终端命令怎么更安全。理解这三件事，比单纯追某个新模型更实用。因为当 AI 开始真正跑测试、读日志、开浏览器和改多个项目时，你需要知道它在哪里工作、用什么模型、能看到什么输出，以及哪些输入不会被交给模型。"
    ],
    "audience": [
      "刚开始用 VS Code、GitHub Copilot Chat 或 Agents window 的新手开发者",
      "想把 AI 编程从简单问答升级到任务执行、网页调试和多项目协作的站长",
      "需要在公司或受限环境里使用 BYOK、远程机器和终端命令的开发者"
    ],
    "format": [
      "适合整理成“代理窗口 / BYOK / 终端安全 / 浏览器验证”的入门清单",
      "可选加深：一张 VS Code 代理工作流图：任务输入、代理会话、终端命令、浏览器检查、人工复核"
    ],
    "roadmap": [
      "先理解 Agents window：它是一个更偏代理任务的工作区，适合跨项目、并行会话、远程机器和变更复核，而不只是普通聊天侧栏。",
      "再理解 BYOK 和模型控制：自带密钥、Custom Endpoint、按 provider 选模型、token 可见性和 reasoning effort，都是为了让不同环境能更清楚地管理成本、权限和可用性。",
      "最后看终端安全：输出压缩、实验性的命令风险提示、敏感输入留在终端、后台命令状态提示，说明 AI 代理跑命令时必须有边界和可观察性。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：GitHub Copilot in Visual Studio Code, May releases",
        "url": "https://github.blog/changelog/2026-06-03-github-copilot-in-visual-studio-code-may-releases/",
        "note": "本次 VS Code Copilot 5 月更新汇总的原始来源，覆盖 Agents window、BYOK、终端和浏览器能力。"
      },
      {
        "label": "Visual Studio Code 1.123 Release Notes",
        "url": "https://code.visualstudio.com/updates/v1_123",
        "note": "适合继续查看 VS Code 最新稳定版本的具体发布说明。"
      }
    ],
    "curatedLinks": [
      "不要一开始就让代理处理生产仓库。先选一个小项目，让它跑测试、解释失败原因或修一个很小的问题。",
      "BYOK 不只是填 API Key。你还要确认模型来源、token 用量、推理强度、是否能在受限网络里工作，以及哪些任务交给哪个模型。",
      "终端风险提示只是辅助判断。涉及删除、覆盖、密钥、生产数据库和发布动作时，仍然要人工确认命令和目标路径。"
    ],
    "downloadIdeas": [
      "可以整理一份 VS Code AI 代理首次配置检查表",
      "可以补一个“普通聊天 / Agents window / 远程代理”使用场景对照表"
    ],
    "extraSections": [
      {
        "title": "新手可以先试的三个场景",
        "items": [
          "让代理在一个示例项目里跑测试，并把失败原因整理成中文清单。",
          "用集成浏览器打开本地页面，让代理截图并说明移动端布局问题。",
          "把一个小需求拆成计划、修改、diff 检查和人工确认四步，而不是直接要求它全自动完成。"
        ]
      },
      {
        "title": "配置前先问自己",
        "items": [
          "这个项目是否可以被 AI 代理读取和修改？",
          "使用的是 Copilot 默认模型、BYOK 模型，还是自定义兼容端点？",
          "代理运行命令时，网络、文件系统和敏感输入边界是否清楚？"
        ]
      }
    ]
  },
  {
    "id": "vercel-blob-signed-urls-upload-security-guide",
    "title": "Vercel Blob signed URLs：新手怎么给上传、下载和删除操作收窄权限",
    "date": "2026-06-04",
    "category": "建站工具",
    "readTime": "8 分钟",
    "excerpt": "Vercel 2026 年 6 月 2 日宣布 Blob 支持 signed URLs。开发者可以生成有时限、按操作和路径收窄范围的 URL，让浏览器直接上传、下载、检查或删除特定对象，而不需要把整个 Blob store 的长期 Token 暴露出去。",
    "tags": [
      "Vercel Blob",
      "Signed URL",
      "建站安全"
    ],
    "featured": true,
    "intro": [
      "做个人网站、资源库或后台上传功能时，很多新手会遇到一个矛盾：前端浏览器需要上传图片或下载附件，但你又不想把存储服务的完整权限交给浏览器。Vercel 2026 年 6 月 2 日发布的 Blob signed URLs，正好解决的是这个边界问题。",
      "signed URL 可以理解成一张临时通行证。它只允许某个操作，例如上传、下载、检查或删除；只对应一个 pathname；并且有过期时间，最长可以设到 7 天。这样浏览器可以直接把文件传到 Blob，或者读取一个指定文件，但拿不到整个 store 的长期读写 Token。"
    ],
    "audience": [
      "正在给个人网站、作品集、资料库或管理后台做文件上传的新手",
      "想把图片、发票、头像、下载资源等放到 Vercel Blob，但担心前端权限过大的站长",
      "正在学习 OIDC、短期凭据、对象存储和上传安全边界的前端或全栈开发者"
    ],
    "format": [
      "适合整理成“服务端签名 / 浏览器直传 / 条件删除 / OIDC 配合”的安全清单",
      "可选加深：一张上传流程图：用户选择文件、服务端签名、浏览器上传、回写资源地址、过期失效"
    ],
    "roadmap": [
      "先理解作用域：signed URL 应该绑定具体操作、具体 pathname 和具体过期时间，不要把完整存储权限交给浏览器。",
      "再理解前后端分工：服务端通过 OIDC 或安全凭据生成签名，浏览器只拿到临时 URL 去完成这一次上传、下载或删除。",
      "最后关注并发和误删：删除 URL 可以配合 ifMatch，只有对象版本没有变化时才执行，避免签名后文件已被覆盖还继续删除。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Signed URLs are now available for Vercel Blob",
        "url": "https://vercel.com/changelog/signed-urls-are-now-available-for-vercel-blob",
        "note": "本次 signed URLs 功能发布的原始来源，说明 put、get、head、delete、过期时间和 OIDC 配合。"
      },
      {
        "label": "Vercel Docs：Vercel Blob signed URLs",
        "url": "https://vercel.com/docs/vercel-blob/vercel-signed-urls",
        "note": "适合继续查看签名 URL 的具体用法和代码入口。"
      }
    ],
    "curatedLinks": [
      "不要让浏览器持有长期 BLOB_READ_WRITE_TOKEN。浏览器只应该拿到短期、受限、任务相关的 URL。",
      "上传 URL 适合头像、图片、附件这类单次任务；真正的权限判断和路径生成仍应放在服务端。",
      "删除操作要更谨慎。建议配合 ifMatch、日志和人工确认，避免用户或代理误删已经变化的对象。"
    ],
    "downloadIdeas": [
      "可以整理一份 Vercel Blob 上传安全检查表",
      "可以补一个“普通公开 URL / signed URL / 服务端代理上传”的选择对照表"
    ],
    "extraSections": [
      {
        "title": "第一次接入先做这几步",
        "items": [
          "把 @vercel/blob 升级到支持 signed URLs 的版本。",
          "在服务端生成只允许单个操作和单个 pathname 的签名 URL。",
          "让浏览器用这个临时 URL 上传或读取文件，然后在过期后重新申请。"
        ]
      },
      {
        "title": "哪些场景特别适合",
        "items": [
          "用户上传头像、封面图、作业附件或报名材料。",
          "给登录用户提供短期下载链接，而不是长期公开文件地址。",
          "让 AI 代理或自动化脚本只处理一个低风险对象，不接触整个存储空间。"
        ]
      }
    ]
  },
  {
    "id": "openai-codex-role-plugins-sites-guide",
    "title": "OpenAI Codex 新增角色插件、Sites 和注释：新手怎么看 AI 从写代码走向做完整工作",
    "date": "2026-06-03",
    "category": "AI 工具",
    "readTime": "9 分钟",
    "excerpt": "OpenAI 2026 年 6 月 2 日发布 Codex 更新，重点包括面向不同角色的插件、可分享的 Sites 预览，以及能直接在结果上修改和反馈的 annotations。对新手来说，这条更新适合用来理解 Codex 不只是写代码，而是在把报告、仪表盘、原型和轻量应用放进同一套工作流。",
    "tags": [
      "OpenAI Codex",
      "效率工具",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "很多人第一次接触 AI 编程代理时，会把它理解成“帮我写几段代码”。OpenAI 2026 年 6 月 2 日的 Codex 更新把方向讲得更清楚：Codex 正在从纯开发工具扩展成面向不同岗位的工作工具。官方提到的新能力包括角色插件、Sites 预览和 annotations，分别对应“接上工具和流程”“把结果变成可分享页面”“直接在结果上指出要改哪里”。",
      "对个人站长和新手开发者来说，这条更新不只是产品新闻。它提醒我们以后整理资料、写文章、做小工具、生成仪表盘、准备演示材料，都可能进入同一条 AI 协作链路。真正要学的不是某个按钮，而是如何把输入、资料来源、修改意见、发布结果和人工复核串起来。"
    ],
    "audience": [
      "想用 AI 辅助整理资料、写报告、做页面或做轻量应用的新手",
      "正在学习 Codex、插件、自动化工作流和知识型工具的开发者",
      "希望把个人站点内容、数据分析、原型设计和效率工具串起来的站长"
    ],
    "format": [
      "适合整理成“插件 / Sites / annotations 三类能力怎么理解”的入门文章",
      "可选加深：一张 Codex 工作流图：资料输入、插件调用、结果生成、注释反馈、分享验证"
    ],
    "roadmap": [
      "先把角色插件理解成预置工作流：它把某类岗位常用的应用、技能、说明和流程放在一起，减少从零写提示词的成本。",
      "再把 Sites 理解成可分享结果：不是只把代码放在本机，而是把交互页面或轻量应用交给团队查看。",
      "最后理解 annotations：当结果不准确、样式不合适或逻辑需要调整时，最好直接在结果上标注问题，让代理围绕具体位置修改。"
    ],
    "officialLinks": [
      {
        "label": "OpenAI：Codex for every role, tool, and workflow",
        "url": "https://openai.com/index/codex-for-every-role-tool-workflow/",
        "note": "本次角色插件、Sites 和 annotations 更新的原始来源。"
      },
      {
        "label": "OpenAI：Codex is becoming a productivity tool for everyone",
        "url": "https://openai.com/index/codex-for-knowledge-work/",
        "note": "配套说明 Codex 如何从开发者工具扩展到知识工作和自动化场景。"
      }
    ],
    "curatedLinks": [
      "不要把插件看成万能模板。它更像一套起步配置，仍然需要你提供真实资料、约束和验收标准。",
      "Sites 适合分享低风险原型、内部工具和演示页面；涉及账号、支付、客户数据的内容仍要谨慎处理。",
      "annotations 的价值在于减少“重新描述一遍”的成本。新手可以先练习在具体段落、表格、按钮或图表上给修改意见。"
    ],
    "downloadIdeas": [
      "可以整理一份 Codex 任务拆分检查表",
      "可以补一个“什么时候用插件，什么时候直接写提示词”的对照表"
    ],
    "extraSections": [
      {
        "title": "新手先试的三个低风险任务",
        "items": [
          "把一篇资料整理成文章提纲，并要求 Codex 保留来源链接。",
          "把一个 Excel 或表格需求整理成仪表盘草稿，先在本地或测试环境验证。",
          "把个人站点的一个资源页做成交互原型，再用 annotations 标注需要修改的地方。"
        ]
      },
      {
        "title": "开始前要写清楚的边界",
        "items": [
          "哪些资料可以使用，哪些资料不能进入模型或插件。",
          "结果要给谁看，是内部草稿、公开页面，还是只做个人备忘。",
          "哪些动作需要人工确认，例如发布、删除、访问付费数据源和改生产配置。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-sandboxes-agent-safety-guide",
    "title": "GitHub Copilot 沙箱公测：新手怎么让 AI 代理在更可控的环境里运行命令",
    "date": "2026-06-03",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 2026 年 6 月 2 日 Changelog 宣布，GitHub Copilot 的本地和云端 sandboxes 进入 public preview。Copilot 可以在受隔离的本机环境或 GitHub 托管的临时 Linux 云环境中运行工具和命令，这让新手更容易理解 AI 代理为什么需要权限边界。",
    "tags": [
      "GitHub Copilot",
      "沙箱",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "AI 编程代理越来越常见，但很多新手最容易忽略的问题是：当代理开始运行命令、改文件、访问网络时，它已经不只是“给建议”的聊天工具了。GitHub 2026 年 6 月 2 日宣布 Copilot 的本地和云端 sandboxes 进入 public preview，正好把这个问题摆到台面上。",
      "GitHub 的说明里有两个重点：本地沙箱可以限制 Copilot 发起的 shell 命令对文件系统、网络和系统能力的访问；云端沙箱则通过 `copilot --cloud` 启动一个 GitHub 托管的、临时的 Linux 环境。对新手来说，最实用的理解是：把 AI 代理放进受控环境，不等于完全没有风险，但能让试错、并行任务和命令执行更容易管理。"
    ],
    "audience": [
      "正在尝试 GitHub Copilot CLI、云端代理或桌面代理的新手开发者",
      "希望让 AI 代理帮忙跑测试、执行脚本、修改项目，但担心权限过大的站长",
      "维护团队仓库、需要给代理执行命令设边界的开发者和管理员"
    ],
    "format": [
      "适合整理成“本地沙箱 / 云端沙箱 / 适合交给代理的任务边界”的资源文章",
      "可选加深：一张代理执行路径图：提示词、工具调用、沙箱策略、命令输出、人工确认"
    ],
    "roadmap": [
      "先理解本地沙箱：它限制的是 Copilot 在当前会话里发起的命令执行，让代理不能随意触碰无关文件、网络或系统能力。",
      "再理解云端沙箱：它把任务放到 GitHub 托管的临时 Linux 环境中，适合并行运行、跨设备继续和减少本机资源占用。",
      "最后建立任务分级：文档整理、测试运行、低风险脚本可以更自动；删除、覆盖、密钥、生产配置和付费资源必须人工确认。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Cloud and local sandboxes for GitHub Copilot",
        "url": "https://github.blog/changelog/2026-06-02-cloud-and-local-sandboxes-for-github-copilot-now-in-public-preview/",
        "note": "本次本地和云端 Copilot sandboxes public preview 的原始来源。"
      },
      {
        "label": "Microsoft Build 2026",
        "url": "https://news.microsoft.com/build-2026/",
        "note": "Build 2026 官方汇总页，包含 GitHub Copilot、代理和开发平台相关发布入口。"
      }
    ],
    "curatedLinks": [
      "沙箱不是让代理完全可信，而是给代理执行命令时增加隔离层和策略边界。",
      "第一次试用时，建议选择没有生产数据的小仓库，让代理只跑测试、读错误日志或改一个小问题。",
      "团队使用时要同步关注策略、身份、日志和成本：代理能做什么、谁批准、执行结果在哪里看，都要提前约定。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 代理沙箱执行检查表",
      "可以补一个“适合云端沙箱 / 适合本地沙箱 / 必须人工处理”的任务分类表"
    ],
    "extraSections": [
      {
        "title": "适合先放进沙箱的任务",
        "items": [
          "运行测试、lint 或构建命令，并把失败原因整理成清单。",
          "在临时环境里复现一个 bug，记录命令、日志和最小复现步骤。",
          "让代理尝试一个小修复，再由人工检查 diff 和运行结果。"
        ]
      },
      {
        "title": "仍然不建议直接自动化的动作",
        "items": [
          "删除大量文件、覆盖数据库、改生产环境变量或操作真实支付配置。",
          "把长期有效的密钥、Token、客户数据或私人文件交给代理处理。",
          "在没有日志、没有回滚方案、没有人工复核的仓库里运行复杂自动化。"
        ]
      }
    ]
  },
  {
    "id": "vercel-ai-gateway-qwen37-plus-agent-guide",
    "title": "Vercel AI Gateway 接入 Qwen 3.7 Plus：新手怎么看多模态代理模型进入建站工作流",
    "date": "2026-06-02",
    "category": "AI 工具",
    "readTime": "9 分钟",
    "excerpt": "Vercel 在 2026 年 6 月 1 日的 Changelog 中宣布，来自 Alibaba 的 Qwen 3.7 Plus 已可通过 Vercel AI Gateway 使用。官方描述它面向 GUI、CLI、编码、效率工作流和视觉代理任务，适合新手理解“模型能力”和“统一网关”怎样一起进入实际项目。",
    "tags": [
      "Vercel AI Gateway",
      "Qwen",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "最近 AI 建站和 AI 编程工具的一个明显趋势是：开发者不只是在聊天窗口里调用模型，而是把模型放进自己的应用、脚本、自动化测试和代理工作流里。Vercel 2026 年 6 月 1 日的更新把 Qwen 3.7 Plus 加入 AI Gateway，正好可以作为新手理解这个趋势的一个入口。",
      "这条更新的重点不是“又多了一个模型名字”，而是模型和调用入口的组合。Vercel 表示 Qwen 3.7 Plus 统一视觉和语言能力，并覆盖 GUI、CLI、编码、效率工作流、全模态输入和视觉代理任务。对做网站或小工具的人来说，更实用的理解是：以后同一个应用里可能需要根据任务选择不同模型，并通过统一网关观察成本、失败重试、延迟和可用性。"
    ],
    "audience": [
      "想把 AI 模型接入个人网站、后台工具或自动化脚本的新手",
      "正在学习 Vercel、AI SDK、模型网关和多模型调用方式的前端开发者",
      "关注国内模型进入海外开发平台、希望比较 Qwen、MiniMax、OpenAI 等模型入口的站长"
    ],
    "format": [
      "适合整理成“模型能力 / 调用入口 / 新手试用边界”的资源文章",
      "可选加深：一张 AI 应用调用链图：前端请求、服务端 SDK、AI Gateway、模型提供商、日志与成本看板"
    ],
    "roadmap": [
      "先把 AI Gateway 理解成统一模型入口：应用代码不直接分散绑定很多供应商，而是通过一个网关调用、记录和切换。",
      "再看 Qwen 3.7 Plus 的定位：它不是只做文本补全，而是更强调多模态输入、GUI/CLI 操作、编码和代理任务。",
      "最后从低风险场景试起：例如让模型解释截图、辅助复现一个 UI 问题、生成小段代码或整理网页内容，不要一开始就让它直接处理敏感业务数据。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Qwen 3.7 Plus now available on AI Gateway",
        "url": "https://vercel.com/changelog/qwen-3-7-plus-now-available-on-ai-gateway",
        "note": "说明 Qwen 3.7 Plus 已加入 Vercel AI Gateway，并给出 AI SDK 调用入口。"
      },
      {
        "label": "Vercel AI Gateway",
        "url": "https://vercel.com/ai-gateway",
        "note": "适合继续了解统一模型 API、用量跟踪、成本、重试和故障转移能力。"
      }
    ],
    "curatedLinks": [
      "不要只看模型参数，先看它能不能进入你的实际开发链路：SDK 是否容易接入、失败时能否重试、用量和成本能否看清楚。",
      "多模态代理模型更适合有“看图、读界面、写代码、调用工具”组合需求的任务，例如 UI 检查、表单流程测试和截图问题分析。",
      "新手试用时建议保留人工复核：模型可以帮你找问题、写初稿、生成测试想法，但最终发布、删除数据和改生产配置仍要人工确认。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI Gateway 模型试用记录表",
      "可以补一个“哪些任务适合交给多模态代理模型”的清单"
    ],
    "extraSections": [
      {
        "title": "第一次试用先看三件事",
        "items": [
          "调用方式是否清楚：官方页面是否给出了 SDK 示例和模型入口。",
          "成本是否可观察：你能不能看到请求量、失败重试和模型用量。",
          "任务边界是否明确：是否只让模型处理低风险输入，并保留人工确认。"
        ]
      },
      {
        "title": "适合新手做的小实验",
        "items": [
          "把一张网页截图交给模型，让它指出可能的布局问题。",
          "给一个简单 bug 描述，让模型生成复现步骤和测试思路。",
          "让模型比较两段提示词输出，记录哪一种更稳定、更容易复核。"
        ]
      }
    ]
  },
  {
    "id": "vercel-blob-oidc-agent-security-guide",
    "title": "Vercel Blob 支持 OIDC：新手为什么要少用长期 Token，让函数和代理更安全",
    "date": "2026-06-02",
    "category": "建站工具",
    "readTime": "8 分钟",
    "excerpt": "Vercel 2026 年 6 月 1 日宣布 Blob 支持 OIDC authentication，新项目默认使用短期、自动轮换的 Vercel-issued OIDC token，不再需要长期保存 BLOB_READ_WRITE_TOKEN。对新手建站和 AI 代理工作流来说，这是一次很实用的凭据安全提醒。",
    "tags": [
      "Vercel Blob",
      "OIDC",
      "建站安全"
    ],
    "featured": true,
    "intro": [
      "很多新手第一次做网站上传功能、资源库或后台管理时，会把存储服务的长期 Token 放进环境变量，然后长期不再检查。这个做法简单，但风险也很直接：一旦 Token 泄露，别人可能在很长时间内继续访问或修改你的存储内容。",
      "Vercel 在 2026 年 6 月 1 日的 Changelog 中宣布，Vercel Blob 支持 OIDC authentication，并且新连接项目默认使用这种方式。官方说明里最关键的一点是：Vercel-issued OIDC tokens 是短期的，并会自动轮换，因此不再需要长期的 BLOB_READ_WRITE_TOKEN。对正在接入 AI 代理、CLI 自动化或上传功能的新手来说，这条更新值得认真看。"
    ],
    "audience": [
      "正在用 Vercel Blob 做图片、附件、静态资源或上传功能的新手站长",
      "希望让 CLI、脚本或 AI 代理访问私有存储，但又不想长期暴露 Token 的开发者",
      "正在学习环境变量、OIDC、短期凭据和最小权限原则的前端或全栈新手"
    ],
    "format": [
      "适合整理成“长期 Token 的问题 / OIDC 的好处 / 升级检查清单”的教程",
      "可选加深：一张凭据流转图：Vercel Function、OIDC token、Blob 操作、CLI 和代理任务"
    ],
    "roadmap": [
      "先理解风险：长期 Token 像一把长期有效的钥匙，泄露后需要手动轮换，否则风险会持续存在。",
      "再理解 OIDC：让平台按需要发放短期、自动轮换的凭据，减少你手动保存和分发密钥的机会。",
      "最后检查工作流：函数、CLI 和代理都应该只拿到当前任务需要的权限，尤其不要把生产存储 Token 粘贴进聊天窗口或日志里。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Vercel Blob now supports OIDC authentication",
        "url": "https://vercel.com/changelog/vercel-blob-now-supports-oidc-authentication",
        "note": "说明 Blob OIDC 默认设置、短期 token、升级方式，以及 CLI 如何读取同一组环境变量。"
      },
      {
        "label": "Vercel Blob",
        "url": "https://vercel.com/blob",
        "note": "适合继续了解 Vercel Blob 的定位、存储场景和产品入口。"
      }
    ],
    "curatedLinks": [
      "如果你的项目还在长期保存 BLOB_READ_WRITE_TOKEN，先确认是否能升级到 OIDC，并记录升级前后的环境变量变化。",
      "AI 代理可以帮你运行 CLI、列文件或上传测试文件，但它不应该看到与任务无关的生产密钥。",
      "短期凭据不是万能安全方案，仍然需要配合最小权限、日志脱敏、分环境管理和人工审批。"
    ],
    "downloadIdeas": [
      "可以整理一份 Vercel Blob OIDC 升级检查表",
      "可以补一个“AI 代理访问存储服务前要确认什么”的安全清单"
    ],
    "extraSections": [
      {
        "title": "升级前先确认",
        "items": [
          "项目是否已经使用最新版 @vercel/blob。",
          "Blob store 是否已经在 Vercel 控制台里切换到 OIDC。",
          "本地 CLI、部署函数和代理任务是否还依赖旧的长期 Token。"
        ]
      },
      {
        "title": "给 AI 代理的边界",
        "items": [
          "只允许它在测试项目或低风险目录里操作存储。",
          "让它执行前先列出计划使用的命令和目标资源。",
          "涉及删除、覆盖和生产数据读取时，必须停下来等人工确认。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-code-review-actions-minutes-guide",
    "title": "GitHub Copilot Code Review 开始消耗 Actions minutes：新手怎么读懂 AI 代码审查成本",
    "date": "2026-06-01",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 早前在 Changelog 中说明，从 2026 年 6 月 1 日起，每次 Copilot code review 会同时按 AI Credits 计入 Copilot 用量；私有仓库使用 GitHub-hosted runners 时，还会消耗 GitHub Actions minutes。本文把它整理成新手能看懂的成本和权限清单。",
    "tags": [
      "GitHub Copilot",
      "Code Review",
      "Actions"
    ],
    "featured": true,
    "intro": [
      "AI 代码审查正在从“多一个智能评论入口”变成真正会进入账单和 CI 资源的开发流程。GitHub 在 2026 年 4 月 27 日提前公告，从 2026 年 6 月 1 日起，Copilot code review 的计费方式会发生变化：Copilot 本身的使用会计入 AI Credits；如果审查运行在私有仓库并使用 GitHub-hosted runners，还会消耗 GitHub Actions minutes。",
      "对新手来说，重点不是记住复杂账单名词，而是理解 AI 代码审查背后的运行方式。它不是凭空在网页上发表评论，而是一个会读取仓库上下文、运行在 runner 上、再把结果反馈到 Pull Request 的自动化流程。只要它进入自动化流程，就需要看预算、权限、触发条件和仓库类型。"
    ],
    "audience": [
      "刚开始在 Pull Request 中使用 GitHub Copilot code review 的开发者",
      "维护私有仓库、个人网站或小团队项目，担心 AI 工具产生额外成本的站长",
      "想理解 AI Credits、GitHub Actions minutes 和 runner 设置关系的新手"
    ],
    "format": [
      "适合做成“会产生什么成本 / 在哪里检查 / 先怎么限流”的清单",
      "可选加深：一张从 PR 触发到 runner 执行再到账单记录的流程图"
    ],
    "roadmap": [
      "先区分仓库类型：公共仓库和私有仓库在 Actions minutes 上的影响不同。",
      "再区分两类用量：Copilot 的 AI Credits 是模型与代理能力用量，Actions minutes 是 runner 执行资源用量。",
      "最后检查组织或个人账号的预算、runner 设置和 code review 触发范围，避免把所有 PR 都无差别交给代理审查。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot code review billing change",
        "url": "https://github.blog/changelog/2026-04-27-github-copilot-code-review-will-start-consuming-github-actions-minutes-on-june-1-2026/",
        "note": "说明 2026 年 6 月 1 日起 Copilot code review 如何计入 AI Credits 和 GitHub Actions minutes。"
      },
      {
        "label": "GitHub Blog：Copilot individual plans and flex allotments",
        "url": "https://github.blog/news-insights/company-news/github-copilot-individual-plans-introducing-flex-allotments-in-pro-and-pro-and-a-new-max-plan/",
        "note": "适合继续理解 2026 年 6 月 1 日后个人套餐、base credits、flex allotment 和 Max 计划。"
      }
    ],
    "curatedLinks": [
      "把 AI code review 看成一次自动化工作流：触发、读取上下文、运行 runner、返回评论都可能对应到用量或权限。",
      "私有仓库更需要先做预算和触发范围控制；公共仓库虽然 Actions minutes 仍免费，但 Copilot 用量本身也要关注。",
      "如果团队刚开始试用，建议先在低风险仓库或少量 PR 上观察评论质量、耗时和用量，再扩大到关键项目。"
    ],
    "downloadIdeas": [
      "可以整理一份 Copilot code review 成本检查表",
      "可以补一个 PR 审查触发策略模板：哪些分支、哪些标签、哪些作者需要自动审查"
    ],
    "extraSections": [
      {
        "title": "先记住三个判断问题",
        "items": [
          "这个 PR 在公共仓库还是私有仓库？",
          "审查使用的是 GitHub-hosted runner、larger runner，还是 self-hosted runner？",
          "账号或组织有没有设置 Copilot 与 Actions 的预算提醒？"
        ]
      },
      {
        "title": "不建议一开始就自动化的场景",
        "items": [
          "涉及生产密钥、客户数据或合规材料的私有仓库。",
          "没有测试、没有分支保护、也没有人工复核习惯的仓库。",
          "PR 数量很高但评论质量还没有经过抽样验证的团队工作流。"
        ]
      }
    ]
  },
  {
    "id": "qwen-code-017-terminal-agent-workflow-guide",
    "title": "Qwen Code v0.17.0：新手怎么看终端 AI 编程代理的协作、桌面能力和上下文压缩",
    "date": "2026-06-01",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "QwenLM/qwen-code 在 v0.17.0 中加入飞书 Channel adapter、open-computer-use MCP 零配置内置、遥测基础能力和上下文压缩重构，并在 5 月 31 日 nightly 继续修复 rewind 场景。本文把它整理成适合新手观察终端 AI 代理演进的资源指南。",
    "tags": [
      "Qwen Code",
      "AI Agent",
      "终端工具"
    ],
    "featured": true,
    "intro": [
      "国内开源 AI 编程代理正在快速补齐工程化能力。QwenLM/qwen-code 的 GitHub Releases 显示，v0.17.0 包含飞书 Channel adapter、skill-based RT 优化的遥测基础、open-computer-use MCP 零配置内置、上下文压缩重构等变化；随后 2026 年 5 月 31 日的 nightly 继续修复 rewind 场景下“compressed turn”误报。",
      "这些更新对新手的价值不在于立刻追每个版本，而在于看清终端 AI 代理正在往哪里走：它不仅要会写代码，还要能接入团队协作渠道、处理桌面操作、记录必要的运行信号，并在长会话里安全压缩上下文。理解这些方向，后面选择 Codex、Claude Code、Qwen Code 或其他代理工具时就不会只看模型名字。"
    ],
    "audience": [
      "想了解国内开源 AI 编程代理的新手开发者",
      "经常在终端、Git、VS Code 和聊天工具之间切换的小团队成员",
      "维护个人站点或自动化脚本，希望观察 AI 代理长期任务能力的站长"
    ],
    "format": [
      "适合做成“版本更新点 + 新手理解方式 + 适用场景”的资源文章",
      "可选加深：一张终端代理、协作渠道、MCP、桌面操作和上下文管理的关系图"
    ],
    "roadmap": [
      "先把 Qwen Code 理解成终端里的 AI 编程代理，而不是只会问答的聊天窗口。",
      "再把 v0.17.0 的能力分成四类：协作渠道、桌面操作、运行观测和长会话上下文。",
      "最后用一个低风险项目试用：让代理读项目、改一个小问题、跑检查、总结失败原因，而不是一开始就交给它复杂生产任务。"
    ],
    "officialLinks": [
      {
        "label": "Qwen Code GitHub Releases",
        "url": "https://github.com/QwenLM/qwen-code/releases",
        "note": "v0.17.0、5 月 30 日和 5 月 31 日 nightly 的原始发布记录。"
      },
      {
        "label": "Qwen Code Docs：Overview",
        "url": "https://qwenlm.github.io/qwen-code-docs/en/users/overview",
        "note": "适合继续了解 Qwen Code 的定位、认证方式和基础使用入口。"
      }
    ],
    "curatedLinks": [
      "飞书 Channel adapter 说明终端代理正在尝试进入团队协作渠道，后续不一定只停留在本机命令行。",
      "open-computer-use MCP 零配置内置说明桌面操作会成为代理能力的一部分，但这也意味着权限和安全边界更重要。",
      "上下文压缩和 rewind 修复看起来不像炫酷功能，却直接影响长任务能不能稳定继续。新手应该把稳定性当成选择代理工具的核心指标。"
    ],
    "downloadIdeas": [
      "可以整理一份终端 AI 代理试用清单",
      "可以补一个“适合交给代理 / 需要人工确认”的任务边界表"
    ],
    "extraSections": [
      {
        "title": "v0.17.0 值得新手观察的四类变化",
        "items": [
          "协作入口：飞书 Channel adapter 让代理有机会进入团队消息流。",
          "桌面能力：open-computer-use MCP 内置降低了试用桌面操作的门槛。",
          "运行观测：遥测基础能力有助于后续分析代理是否真的提升效率。",
          "长会话稳定性：上下文压缩和 rewind 修复决定长任务能否可靠接续。"
        ]
      },
      {
        "title": "第一次试用建议",
        "items": [
          "只在测试仓库或个人项目里运行，不要直接操作生产仓库。",
          "把允许修改的目录、可以运行的命令和需要停止汇报的边界写清楚。",
          "要求代理在结束时列出改了什么、跑了哪些检查、哪些地方仍需人工判断。"
        ]
      }
    ]
  },
  {
    "id": "openai-codex-windows-remote-control-guide",
    "title": "OpenAI Codex 支持 Windows Computer Use 和远程控制：新手怎么把本机代理用稳",
    "date": "2026-05-31",
    "category": "AI 工具",
    "readTime": "9 分钟",
    "excerpt": "OpenAI 在 2026 年 5 月 29 日的 ChatGPT Release Notes 中更新 Codex：Codex app 支持 Windows Computer Use，用户还可以从手机或 Mac 远程查看进度、继续线程并处理提示。本文把它整理成适合新手理解本机 AI 代理的入门指南。",
    "tags": [
      "OpenAI Codex",
      "Computer Use",
      "远程控制"
    ],
    "featured": true,
    "intro": [
      "AI 编程代理正在从“帮我改代码”变成“看见我的开发环境、点击应用、运行服务并等待我远程接管”的工作流。OpenAI 2026 年 5 月 29 日的发布说明把这个变化讲得很清楚：Codex app 现在支持 Windows Computer Use，并且可以让用户从 iOS、Android、Mac 继续查看和控制同一条 Codex 线程。",
      "对新手来说，这个热点不只是多了一个按钮，而是提醒我们重新整理本机代理的使用边界：项目文件、shell、应用服务器和本地上下文仍然在 Windows 主机上；远程端更适合看进度、回复提示和做方向调整。把这个边界想清楚，才能既提高效率，又避免把账号、文件和系统权限交给不清楚的任务。"
    ],
    "audience": [
      "第一次尝试让 AI 代理操作本机应用、浏览器或桌面工具的新手",
      "想在外出时继续查看 Codex 任务进度、回复确认提示的开发者",
      "维护个人站点、脚本或小型项目，希望让 AI 帮忙测试和调试的站长"
    ],
    "format": [
      "适合做成“能做什么 / 不能做什么 / 先确认什么”的清单",
      "可选加深：一张本机代理、远程控制和代码托管平台的角色关系图"
    ],
    "roadmap": [
      "先把 Windows 机器看作真正的工作主机，项目文件、终端、应用服务器和本地上下文都在这里。",
      "再把手机、Mac 或 ChatGPT 端看作远程驾驶位，用来查看进度、继续线程、回复提示和调整方向。",
      "最后给每类任务设边界：测试和调试可以开放更多操作，涉及账号、支付、生产数据时必须停下来人工确认。"
    ],
    "officialLinks": [
      {
        "label": "OpenAI Help：ChatGPT Release Notes",
        "url": "https://help.openai.com/en/articles/6825453-chatgpt-release-notes",
        "note": "本次 Codex Windows Computer Use、远程控制和 Profiles 更新的原始来源。"
      },
      {
        "label": "OpenAI Developers：Computer Use",
        "url": "https://developers.openai.com/codex/app/computer-use",
        "note": "适合继续了解 Codex app 里 Computer Use 的入口和使用方式。"
      },
      {
        "label": "OpenAI Developers：Remote connections",
        "url": "https://developers.openai.com/codex/remote-connections",
        "note": "适合查看远程连接、接管和跨设备继续工作的官方说明。"
      }
    ],
    "curatedLinks": [
      "不要把远程控制理解成“手机在跑代码”。真正执行项目的仍然是 Windows 主机，远程端只是继续同一条工作线程。",
      "第一次使用时，优先选择低风险任务，例如打开本地预览、跑测试、复现界面问题、整理错误日志。",
      "把高风险动作写进提示里的禁止清单：不要操作真实支付、不要改生产配置、不要访问无关私人文件。"
    ],
    "downloadIdeas": [
      "可以整理一份 Codex 本机代理安全确认表",
      "可以补一个“适合远程接管 / 必须回到电脑前处理”的任务对照表"
    ],
    "extraSections": [
      {
        "title": "新手最适合先试的三个任务",
        "items": [
          "让 Codex 打开本地预览页面，复现一个样式或交互问题。",
          "让 Codex 在终端运行静态检查，把失败命令、错误位置和建议修复列出来。",
          "外出时从手机查看任务是否卡在确认提示，再决定继续、暂停或要求它总结当前状态。"
        ]
      },
      {
        "title": "使用前先写清楚的边界",
        "items": [
          "哪些目录可以读取和修改，哪些目录绝对不要碰。",
          "哪些命令可以自动运行，哪些命令必须先征得人工确认。",
          "遇到登录页、支付页、真实用户数据或生产密钥时，必须停止并汇报。"
        ]
      }
    ]
  },
  {
    "id": "claude-code-local-skills-plugins-guide",
    "title": "Claude Code 本地 skills 和插件自动加载：新手怎么把重复工作流沉淀成工具",
    "date": "2026-05-31",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "Anthropic 在 Claude Code v2.1.157 中加入本地 .claude/skills 插件自动加载，并提供 claude plugin init ＜name＞ 脚手架。对新手来说，这是把常用提示、检查清单和团队流程从聊天记录整理成可复用工具的好入口。",
    "tags": [
      "Claude Code",
      "Plugins",
      "Skills"
    ],
    "featured": true,
    "intro": [
      "很多人用 AI 编程工具时，会反复粘贴同一段要求：怎么提交、怎么跑检查、怎么写报告、怎么处理安全边界。Claude Code 2026 年 5 月 29 日的 v2.1.157 发布说明把这个习惯往工具化推进了一步：.claude/skills 目录中的插件可以自动加载，不再必须依赖 marketplace；同时新增了 claude plugin init ＜name＞ 来脚手架化创建插件。",
      "这对新手很重要，因为它说明 AI 工具的效率提升不只来自更强模型，还来自把稳定流程变成可复用、可版本化、可审查的本地能力。你可以先从一个很小的技能开始，例如“发布前检查静态站”“整理今日热点来源”“提交前列出风险”，再逐步把它变成团队共享的插件。"
    ],
    "audience": [
      "每天重复执行同一套检查、提交或写作流程的新手开发者",
      "想把团队规范沉淀到 AI 编程工具里的站长、学生和小团队负责人",
      "正在了解 Claude Code plugins、skills、agents 和 marketplace 区别的用户"
    ],
    "format": [
      "适合做成目录结构示例 + 适用场景清单",
      "可选加深：一个最小 SKILL.md 模板"
    ],
    "roadmap": [
      "先从重复出现的提示里挑一个稳定流程，例如每日内容更新、提交前检查或文档生成。",
      "再把流程拆成输入、步骤、验证和失败处理，写进一个小的 SKILL.md。",
      "最后再考虑是否需要插件化：个人自用可以放在本地 skills，团队共享再进入 marketplace 或项目配置。"
    ],
    "officialLinks": [
      {
        "label": "Claude Code GitHub Releases：v2.1.157",
        "url": "https://github.com/anthropics/claude-code/releases",
        "note": "本次本地 .claude/skills 自动加载、plugin init 和 /plugin 自动补全更新的原始来源。"
      },
      {
        "label": "Claude Code Docs：Extend Claude with skills",
        "url": "https://code.claude.com/docs/en/skills",
        "note": "适合继续理解 SKILL.md、技能目录、触发方式和支持文件。"
      },
      {
        "label": "Claude Code Docs：Discover and install plugins",
        "url": "https://code.claude.com/docs/en/discover-plugins",
        "note": "适合查看 marketplace、安装范围、自动更新和插件安全提示。"
      }
    ],
    "curatedLinks": [
      "如果一段提示只是偶尔用一次，先不要做成 skill。真正值得沉淀的是稳定、重复、有明确验收标准的流程。",
      "个人目录适合放自己的写作和检查习惯；项目目录适合放团队共同遵守的构建、测试、发布流程。",
      "插件能力更强，也更需要信任边界。安装第三方插件前，要看它包含哪些 skills、agents、hooks 或 MCP server。"
    ],
    "downloadIdeas": [
      "可以整理一份 Claude Code skill 选题清单",
      "可以补一个本地插件安全审查表"
    ],
    "extraSections": [
      {
        "title": "哪些流程最适合先做成 skill",
        "items": [
          "每天都要做，并且步骤稳定的内容更新、检查或汇总任务。",
          "需要固定输出格式的报告、文章、PR 描述或学习笔记。",
          "容易遗漏边界的流程，例如安全检查、部署前验证和来源核对。"
        ]
      },
      {
        "title": "本地 skill 和 marketplace 插件怎么区分",
        "items": [
          "本地 skill 更像个人或项目里的工作手册，适合先快速试错。",
          "插件可以打包 skills、agents、hooks 和 MCP server，适合更完整的能力分发。",
          "marketplace 方便发现和安装，但安装前必须检查来源、范围和可能执行的本地能力。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-ai-adoption-metrics-guide",
    "title": "GitHub Copilot 指标新增 AI 采用阶段：新手怎么看团队从补全走向多智能体",
    "date": "2026-05-30",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 在 2026 年 5 月 29 日更新 Copilot usage metrics API，新增 ai_adoption_phase 字段，把用户使用情况分成 Code first、Agent first 和 Multi-agent 等阶段。本文把它整理成适合新手理解 AI 编程采用度的资源型指南。",
    "tags": [
      "GitHub Copilot",
      "AI 指标",
      "团队效率"
    ],
    "featured": true,
    "intro": [
      "很多人判断 AI 编程工具有没有用，只看“有多少人打开过 Copilot”。但真正影响团队效率的，不只是活跃人数，而是大家到底停留在代码补全、单个代理任务，还是已经开始同时使用代码审查、云端代理、CLI 和桌面应用。",
      "GitHub 2026 年 5 月 29 日的 Changelog 给 Copilot usage metrics API 增加了 AI 采用阶段。对新手来说，这不是一个复杂的企业报表名词，而是一个很实用的观察框架：先看团队有没有把 AI 用在基础编码，再看有没有进入代理式开发，最后再看是否具备多智能体协作的习惯。"
    ],
    "audience": [
      "正在学习 GitHub Copilot、代码补全和 AI 编程代理的新手开发者",
      "想给团队整理 AI 工具使用情况，但不知道看哪些指标的小团队负责人",
      "维护个人站点或开源项目，想理解 AI 编程工具演进方向的站长"
    ],
    "format": [
      "适合做成概念解释 + 指标字段速查表",
      "可选加深：一张“Code first / Agent first / Multi-agent”对照图"
    ],
    "roadmap": [
      "先理解活跃用户数只是起点，不能代表 AI 已经真正进入开发流程。",
      "再区分代码补全、IDE agent mode、Copilot cloud agent、Copilot code review、Copilot CLI 和 Copilot app 各自代表的使用层级。",
      "最后把指标和培训动作连起来：补全用得多就加强代码审查，代理用得多就加强任务拆分、验证和回滚流程。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot usage metrics API adds cohorts for AI adoption",
        "url": "https://github.blog/changelog/2026-05-29-copilot-usage-metrics-api-adds-cohorts-for-ai-adoption/",
        "note": "本次更新的原始来源，说明 ai_adoption_phase 和 totals_by_ai_adoption_phase。"
      },
      {
        "label": "GitHub Docs：Copilot usage metrics",
        "url": "https://docs.github.com/en/rest/copilot/copilot-usage",
        "note": "适合继续查看 Copilot 用量指标 API 的权限和字段说明。"
      }
    ],
    "curatedLinks": [
      "新手可以把 Phase 1 理解成“AI 帮我写代码”，把 Phase 2 理解成“AI 帮我完成一个开发任务”，把 Phase 3 理解成“多个 AI 工作入口一起进入开发流程”。",
      "不要只追求阶段越高越好。多智能体使用越多，对任务边界、测试、代码审查和权限控制的要求也越高。",
      "个人开发者也能借这个框架自查：我只是用补全，还是已经让 AI 帮我开 issue、改代码、跑测试、整理 PR？"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 编程采用阶段自查表",
      "可以补一个 Copilot 指标字段中文速查表"
    ],
    "extraSections": [
      {
        "title": "三个阶段可以怎么理解",
        "items": [
          "Code first：主要用代码补全或 IDE agent mode，重点还是写代码本身。",
          "Agent first：开始使用一个 GitHub 侧代理入口，比如云端代理、代码审查或 CLI。",
          "Multi-agent：同时使用两个以上 GitHub 代理入口，或已经使用 GitHub Copilot app。"
        ]
      },
      {
        "title": "团队看这个指标时别忽略的事",
        "items": [
          "阶段只是采用度，不直接等于代码质量。",
          "代理任务越多，越需要保留来源、测试结果和人工审查。",
          "培训计划应该按阶段拆，不要让刚接触补全的人直接处理高风险自动化任务。"
        ]
      }
    ]
  },
  {
    "id": "vercel-sandbox-docker-agent-testing-guide",
    "title": "Vercel Sandbox 支持运行 Docker：AI 代理开发环境怎么跑 Redis、Postgres 和容器测试",
    "date": "2026-05-30",
    "category": "开发环境",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 2026 年 5 月 29 日宣布 Sandbox 支持安装和运行 Docker。对使用 AI 代理写代码、跑测试和预览应用的新手来说，这意味着隔离环境里可以启动 Redis、Postgres 等容器化依赖，而不必污染本机。",
    "tags": [
      "Vercel",
      "Docker",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "AI 代理真正参与开发后，最容易卡住的地方往往不是写代码，而是环境：项目需要 Redis、Postgres、队列、浏览器或系统包，本机装起来麻烦，临时环境又经常丢状态。Vercel Sandbox 之前已经强调持久化，现在继续把 Docker 放进沙箱，意味着代理可以在更接近真实项目的隔离环境里验证代码。",
      "根据 Vercel 2026 年 5 月 29 日的 Changelog，Sandbox 现在支持安装并运行 Docker。代理可以构建容器、安装系统包、修改文件，同时不直接碰宿主机环境。对个人站长和新手开发者来说，这类能力适合理解成“给 AI 一个可丢弃、可恢复、能跑依赖的工作台”。"
    ],
    "audience": [
      "正在用 AI 编程代理跑测试、改后端或调试全栈项目的新手",
      "想预览带数据库、缓存或后台服务的应用，但不想污染本机环境的开发者",
      "维护静态站、全栈小项目或自动化脚本的个人站长"
    ],
    "format": [
      "适合做成流程图 + 最小示例代码",
      "可选加深：“AI 代理安全运行命令的检查清单”"
    ],
    "roadmap": [
      "先把 Sandbox 理解成隔离执行环境，不要把它当成本机的永久替代品。",
      "再从最小依赖开始，例如启动一个 Redis 容器并让测试连接它。",
      "最后把 Docker 和持久化结合起来：长期任务可以复用安装结果，高风险任务仍然单独开新环境。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Run Docker containers inside Vercel Sandbox",
        "url": "https://vercel.com/changelog/run-docker-containers-inside-vercel-sandbox",
        "note": "本次 Docker 支持的原始来源，包含安装 Docker 和运行 Redis 的示例。"
      },
      {
        "label": "Vercel Sandbox 文档",
        "url": "https://vercel.com/docs/vercel-sandbox",
        "note": "适合继续查看 Sandbox 的创建、端口、持久化和系统规格说明。"
      },
      {
        "label": "Docker Docs",
        "url": "https://docs.docker.com/",
        "note": "适合补充容器基础概念和常用命令。"
      }
    ],
    "curatedLinks": [
      "不要让 AI 代理在本机直接随意安装服务。能放进沙箱的依赖，优先放进隔离环境里试。",
      "Docker 很适合跑临时依赖，比如 Redis、Postgres、Elasticsearch 或本地预览服务。",
      "每次让代理跑容器前，都应该明确任务边界：需要哪些端口、哪些数据可以丢弃、哪些命令不允许执行。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 代理沙箱执行检查表",
      "可以补一份 Docker 测试依赖最小命令清单"
    ],
    "extraSections": [
      {
        "title": "新手最适合先试的 3 个场景",
        "items": [
          "跑一个需要 Redis 的测试套件，验证代码逻辑是否依赖缓存服务。",
          "启动一个临时 Postgres 容器，检查迁移脚本和种子数据能否正常执行。",
          "构建并预览一个容器化应用，确认 Dockerfile 在部署前没有明显问题。"
        ]
      },
      {
        "title": "给 AI 代理的安全提示可以这样写",
        "items": [
          "只在 sandbox 内安装 Docker 和系统包，不要修改宿主机环境。",
          "容器只使用测试数据，不连接真实生产数据库。",
          "运行完成后输出命令、端口、测试结果和仍需人工确认的风险。"
        ]
      }
    ]
  },
  {
    "id": "vscode-122-agent-byok-responsive-guide",
    "title": "VS Code 1.122 新手指南：Agents 窗口、离线 BYOK 和设备模拟怎么用",
    "date": "2026-05-29",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "VS Code 1.122 在 2026 年 5 月 28 日发布，带来更集中化的 Agents 体验、无需 GitHub 登录的离线 BYOK 模式，以及浏览器工具里的设备模拟能力。本文把它整理成适合新手判断是否升级和怎么试用的路线。",
    "tags": [
      "VS Code",
      "AI 编程",
      "开发效率"
    ],
    "featured": true,
    "intro": [
      "如果你平时用 VS Code 写代码，AI 功能的变化已经不只是“补全一行代码”。从 1.122 版本开始，VS Code 把代理式体验、模型选择和浏览器调试进一步放到同一个开发环境里，适合新手把它理解成“编辑器正在变成一个能执行任务的工作台”。",
      "这次值得关注的三件事是：专门的 Agents 窗口继续强化多任务协作；BYOK 模式可以在离线场景下使用，不再要求 GitHub 登录；浏览器工具新增设备模拟，方便检查移动端布局。对个人站长来说，这些功能都能直接服务建站、调试和内容维护。"
    ],
    "audience": [
      "正在用 VS Code 写网页、Python 或个人项目的新手开发者",
      "想尝试 AI 编程，但又不想一开始绑定完整云端账号流程的人",
      "需要反复检查移动端页面效果的个人站长和前端学习者"
    ],
    "format": [
      "适合做成图文指南 + 设置路径截图",
      "可选加深：一段“用 Agents 修一个静态站页面”的实战演示"
    ],
    "roadmap": [
      "先升级或查看 VS Code 1.122 发布说明，确认自己关心的功能是否已经可用。",
      "再从 Agents 窗口开始试一个小任务，例如解释报错、整理文件或生成测试清单。",
      "最后用浏览器工具的设备模拟检查页面，尤其是首页、文章页和导航在手机视口下是否正常。"
    ],
    "officialLinks": [
      {
        "label": "VS Code 1.122 Release Notes",
        "url": "https://code.visualstudio.com/updates/v1_122",
        "note": "本次更新的官方发布说明，包含 Agents、BYOK 与浏览器工具更新。"
      },
      {
        "label": "VS Code Copilot 文档入口",
        "url": "https://code.visualstudio.com/docs/copilot/concepts/overview",
        "note": "适合继续理解编辑器里的 AI 编程工作流。"
      }
    ],
    "curatedLinks": [
      "新手不要一上来把所有任务都交给 Agent，先选一个低风险任务，例如生成检查清单或解释配置。",
      "BYOK 更适合已经知道自己要用哪个模型的人；完全新手可以先用默认体验熟悉流程。",
      "设备模拟适合配合静态站维护使用：每次改首页、导航和文章卡片后，都应该看一眼移动端。"
    ],
    "downloadIdeas": [
      "可以补一份 VS Code AI 功能试用清单",
      "可以整理个人网站移动端检查表"
    ],
    "extraSections": [
      {
        "title": "新手建议先试的 3 个场景",
        "items": [
          "让 Agent 解释一个已有项目的目录结构，而不是直接改代码。",
          "让它根据当前页面列出移动端检查项，再由你手动确认。",
          "用 BYOK 或模型选择功能前，先记录任务类型、模型成本和结果质量。"
        ]
      },
      {
        "title": "适合加入正文的检查顺序",
        "items": [
          "先看更新说明，确认功能入口和限制。",
          "再用一个小项目测试 Agents 窗口是否适合自己的工作流。",
          "最后用设备模拟检查页面，不要只看桌面端。"
        ]
      }
    ]
  },
  {
    "id": "microsoft-learn-mcp-agent-grounding-guide",
    "title": "让 AI 编程代理先查官方文档：Microsoft Learn MCP Server 新手入门",
    "date": "2026-05-29",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "Microsoft ISE 在 2026 年 5 月 28 日介绍了 Microsoft Learn MCP Server：它把代理工具直接连到最新官方文档，减少模型凭旧知识写出过时代码的风险。",
    "tags": [
      "MCP",
      "Microsoft Learn",
      "AI Agent"
    ],
    "featured": true,
    "intro": [
      "AI 编程代理最容易出问题的地方，不一定是不会写代码，而是它把旧版本 API、过期参数或博客里的片段当成当前答案。对新手来说，最稳的办法不是盲目换模型，而是先让工具查到权威、最新、可追溯的文档。",
      "Microsoft ISE 2026 年 5 月 28 日的文章介绍了 Microsoft Learn MCP Server：开发者工具可以通过 MCP 协议直接检索 Microsoft Learn、Azure 文档和 Microsoft 365 文档，而且官方强调它不需要安装和认证。这个方向很适合扩展成“给 AI 工具接官方资料源”的入门教程。"
    ],
    "audience": [
      "正在尝试 Cursor、VS Code、Codex 或其他 AI 编程代理的新手",
      "需要查 Azure、Microsoft 365 或 Microsoft Learn 官方文档的开发者",
      "担心 AI 生成过时代码、错误参数或不可靠链接的个人站长"
    ],
    "format": [
      "适合做成概念解释 + 工具配置清单",
      "可选加深：一篇“常见 MCP Server 怎么选”的横向对比"
    ],
    "roadmap": [
      "先理解 MCP 的角色：它不是模型，而是让模型能使用外部资料和工具的协议。",
      "再把官方文档源接入到自己的开发工具里，让代理回答前先检索。",
      "最后保留来源链接和版本信息，避免把一次生成结果当成永久正确答案。"
    ],
    "officialLinks": [
      {
        "label": "Microsoft ISE：Grounding agentic developer tools in Microsoft Learn",
        "url": "https://developer.microsoft.com/blog/improve-your-agentic-developer-tools-by-grounding-in-microsoft-learn",
        "note": "本次 Microsoft Learn MCP Server 的官方说明。"
      },
      {
        "label": "Microsoft Learn",
        "url": "https://learn.microsoft.com/",
        "note": "微软官方技术文档入口。"
      },
      {
        "label": "Model Context Protocol",
        "url": "https://modelcontextprotocol.io/",
        "note": "理解 MCP 概念和生态的官方入口。"
      }
    ],
    "curatedLinks": [
      "凡是涉及云服务、SDK、权限和计费的内容，优先让 AI 工具引用官方文档。",
      "如果生成结果没有来源链接，不要直接复制到生产项目里。",
      "MCP 适合做成长期资源页：按官方文档、搜索、数据库、浏览器和文件系统分组。"
    ],
    "downloadIdeas": [
      "可以整理一份 AI 编程资料源检查清单",
      "可以补 MCP Server 分类表和适用场景 PDF"
    ],
    "extraSections": [
      {
        "title": "什么时候最需要官方文档 grounding",
        "items": [
          "使用 Azure、Microsoft 365、GitHub、Vercel 这类频繁更新的平台能力时。",
          "代码里涉及权限、认证、计费、部署和安全设置时。",
          "你看到 AI 回答里出现旧参数、旧截图或说法互相矛盾时。"
        ]
      },
      {
        "title": "可以放在教程里的判断清单",
        "items": [
          "回答里有没有原始来源链接。",
          "来源是不是官方文档、官方博客或权威 changelog。",
          "文档日期和功能状态是否匹配当前项目。",
          "生成结果是否还能被本地测试或静态检查验证。"
        ]
      }
    ]
  },
  {
    "id": "github-copilot-memory-controls-guide",
    "title": "GitHub Copilot Memory 新手指南：记忆会保存什么，什么时候该关闭",
    "date": "2026-05-28",
    "category": "AI 编程",
    "readTime": "9 分钟",
    "excerpt": "GitHub 在 2026 年 5 月 26 日更新了 Copilot Memory 的删除、仓库级关闭和 CLI 控制能力。本文把它整理成适合个人开发者和小团队阅读的使用边界清单。",
    "tags": [
      "GitHub Copilot",
      "AI 编程",
      "开发效率"
    ],
    "featured": true,
    "intro": [
      "AI 编程工具越来越像长期协作的队友：它不只回答一次问题，还会记住仓库里的约定、偏好和上下文。这样可以少解释很多重复信息，但也带来一个新问题：哪些内容适合被记住，哪些内容应该明确关闭或删除？",
      "GitHub 2026 年 5 月 26 日的更新，把 Copilot Memory 的控制入口做得更清楚：包括删除提示、仓库级关闭开关、Copilot CLI 里的 /memory 命令，以及保存记忆时更明确的作用域说明。新手可以把这次更新当成理解 AI 编程记忆边界的入口。"
    ],
    "audience": [
      "正在使用 GitHub Copilot、Copilot CLI 或代码代理的新手开发者",
      "维护个人网站、开源仓库或小团队项目的站长",
      "担心 AI 工具记住敏感规则、内部约定或过期信息的人"
    ],
    "format": [
      "适合做成图文指南 + 设置路径截图",
      "可选加深：一张“用户级记忆 / 仓库级记忆 / 不应保存内容”的对照表"
    ],
    "roadmap": [
      "先确认自己用的是个人 Copilot 还是组织/企业 Copilot，因为控制入口和权限不同。",
      "再区分用户级偏好和仓库级事实：前者跟着个人走，后者可能影响仓库贡献者。",
      "最后定期检查 Copilot Memory 设置，把敏感、错误或已经过期的记忆删掉。"
    ],
    "officialLinks": [
      {
        "label": "GitHub Changelog：Copilot Memory controls",
        "url": "https://github.blog/changelog/2026-05-26-copilot-memory-has-more-controls-for-deletion-scope-and-the-copilot-cli/",
        "note": "本次更新的原始来源，包含删除、关闭和 CLI 控制说明。"
      }
    ],
    "curatedLinks": [
      "如果只是让 Copilot 记住代码风格、测试命令、目录约定，通常比较适合保存为仓库级事实。",
      "如果内容涉及密钥、客户信息、内部账号、未公开业务规则，不要保存进记忆。",
      "当仓库刚经历大重构、框架升级或目录迁移时，建议回头检查旧记忆是否已经失效。"
    ],
    "downloadIdeas": [
      "可以补一份“AI 编程记忆检查清单”PDF",
      "可以整理 Copilot CLI 常用命令速查表"
    ],
    "extraSections": [
      {
        "title": "新手先记住这 3 个边界",
        "items": [
          "能公开写进 README 的项目约定，通常更适合被 AI 记住。",
          "只属于你个人习惯的偏好，应该尽量留在用户级范围。",
          "涉及安全、客户、账号、商业策略的信息，不应该交给记忆功能。"
        ]
      },
      {
        "title": "Copilot CLI 里可以先看的命令",
        "text": "GitHub 这次提到 Copilot CLI 新增了 /memory 控制入口。第一次使用时，建议先查看当前状态，再决定是否开启。",
        "code": "/memory show\n/memory on\n/memory off",
        "language": "text"
      }
    ]
  },
  {
    "id": "vercel-sandbox-persistence-agent-workflow",
    "title": "Vercel Sandboxes 持久化后，AI 代理开发环境可以怎样保存进度",
    "date": "2026-05-28",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "Vercel 在 2026 年 5 月 26 日宣布 Sandbox persistence 正式可用。对于使用 AI 代理写代码、跑测试和反复调试的人，这意味着临时环境也能更像一个可恢复的工作台。",
    "tags": [
      "Vercel",
      "AI Agent",
      "开发工具"
    ],
    "featured": true,
    "intro": [
      "很多 AI 编程演示看起来很顺滑，但真实开发里经常会卡在环境状态：依赖装到一半、测试跑完又断开、临时文件丢失、下一次会话还要从头准备。Vercel Sandboxes 的持久化能力，正是为这类“代理持续工作”场景补上基础设施。",
      "根据 Vercel 2026 年 5 月 26 日的 changelog，Sandboxes 现在会默认保存并恢复会话之间的文件系统状态；开发者可以用稳定名称创建、获取或恢复 sandbox，也可以在不需要持久化时显式关闭。"
    ],
    "audience": [
      "想让 AI 代理自动安装依赖、运行测试、验证代码的新手开发者",
      "正在做前端、全栈或网站自动化维护的个人站长",
      "需要隔离执行代码但又不想每次重新准备环境的小团队"
    ],
    "format": [
      "适合做成流程图 + 最小代码示例",
      "可选加深：一篇“AI 代理开发环境怎么选”的横向对比"
    ],
    "roadmap": [
      "先理解 sandbox 的价值：隔离运行命令，避免污染本机环境。",
      "再判断任务是否需要持久化：长任务、反复调试、依赖安装较重的任务更适合开启。",
      "最后关注成本和清理策略，因为自动快照会带来额外存储消耗。"
    ],
    "officialLinks": [
      {
        "label": "Vercel Changelog：Sandbox persistence is now GA",
        "url": "https://vercel.com/changelog/sandbox-persistence-is-now-ga",
        "note": "本次持久化能力的官方发布说明。"
      },
      {
        "label": "Vercel Changelog：Firecrawl joins the Vercel Marketplace",
        "url": "https://vercel.com/changelog/firecrawl-joins-the-vercel-marketplace",
        "note": "同日发布的 AI 代理网页数据入口，适合扩展资料收集工作流。"
      }
    ],
    "curatedLinks": [
      "持久化适合需要多次恢复的任务，例如安装依赖、跑测试、生成构建产物、保存中间日志。",
      "临时抓取、一次性脚本和敏感数据实验更适合关闭持久化，减少存储成本和残留风险。",
      "如果要让 AI 代理长期处理网站维护，最好给每类任务设计稳定命名，例如 content-refresh、preview-build、test-runner。"
    ],
    "downloadIdeas": [
      "可以补一份“AI 代理开发环境选择表”",
      "可以整理 Vercel Sandbox 常用命令和清理策略"
    ],
    "extraSections": [
      {
        "title": "什么时候适合开持久化",
        "items": [
          "任务会跨多次会话继续，例如今天安装依赖，明天继续修测试。",
          "环境准备成本高，例如前端项目依赖很多、构建时间较长。",
          "需要保留日志、临时文件或中间产物，方便下一轮代理继续判断。"
        ]
      },
      {
        "title": "最小上手命令",
        "text": "官方示例建议升级到最新版 SDK 或 CLI 后再使用持久化能力。",
        "code": "pnpm install @vercel/sandbox@latest\npnpm install -g sandbox@latest",
        "language": "bash"
      }
    ]
  },
  {
    "id": "github-pages-blog-tutorial",
    "title": "零基础 GitHub Pages 搭建博客教程：资源入口、上线流程与避坑清单",
    "date": "2026-05-27",
    "category": "建站指南",
    "readTime": "10 分钟",
    "excerpt": "适合新手程序员、学生和内容创作者的 GitHub Pages 学习路线页，先带你找到官方入口、学习顺序和可直接照着做的上线步骤。",
    "tags": [
      "GitHub Pages",
      "博客搭建",
      "新手教程"
    ],
    "featured": true,
    "intro": [
      "如果你准备先用最低成本把个人博客或作品页发到网上，GitHub Pages 依然是最稳妥的起点之一。它免费、部署流程清晰，而且和 GitHub 仓库天然结合，适合边学边做。",
      "这篇先做成资源分享页，重点不是一次讲完所有细节，而是帮你快速找到靠谱入口、知道先学什么，再学什么，少走弯路。"
    ],
    "audience": [
      "第一次做个人网站的新手程序员",
      "想展示作品、简历或学习记录的学生",
      "想低成本搭建内容站的个人创作者"
    ],
    "format": [
      "建议最终扩成图文教程 + 示例代码",
      "正文中可以补充仓库截图、分支设置截图和自定义域名截图"
    ],
    "roadmap": [
      "先看 GitHub Pages 官方入门页，理解 user site 和 project site 的区别",
      "再看 GitHub Docs 里的自定义域名和 Jekyll 相关说明",
      "最后结合 GitHub Skills 或你自己的示例仓库完成第一次部署"
    ],
    "officialLinks": [
      {
        "label": "GitHub Pages 官方入口",
        "url": "https://pages.github.com/",
        "note": "最适合第一步打开的官方起点页。"
      },
      {
        "label": "GitHub Docs：使用 GitHub Pages 创建站点",
        "url": "https://docs.github.com/pages/getting-started-with-github-pages/creating-a-github-pages-site",
        "note": "从仓库到发布的标准流程。"
      },
      {
        "label": "GitHub Docs：自定义域名",
        "url": "https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site",
        "note": "适合后续把博客换成独立域名。"
      },
      {
        "label": "GitHub Skills",
        "url": "https://skills.github.com/",
        "note": "适合完全没接触过 GitHub 的读者做入门练习。"
      }
    ],
    "curatedLinks": [
      "先准备一个公开仓库，并确定站点是挂在用户名域名下，还是挂在项目路径下。",
      "如果你暂时不想碰静态站点生成器，可以直接从纯 HTML 页面开始，先把内容发出去。",
      "如果站点打不开，先检查仓库名、分支来源、Pages 构建状态和首页文件名是否正确。"
    ],
    "downloadIdeas": [
      "可以补一个“零基础 GitHub Pages 上线检查清单”PDF 下载",
      "可以提供示例首页代码包或最小博客模板仓库"
    ],
    "extraSections": [
      {
        "title": "5 步快速上线路线",
        "items": [
          "创建一个公开仓库，并确认首页文件是 index.html，或者直接用 Jekyll 模板起步。",
          "在仓库设置里打开 Pages，选好发布来源，优先使用官方支持的分支或 Actions 流程。",
          "第一次访问默认域名，确认站点能正常打开，再继续做标题、描述和导航。",
          "如果准备绑独立域名，先看自定义域名文档，再改 DNS，避免把站点改挂。",
          "最后补 404 页面、README 和基础说明页，这样站点会更像一个完整作品。"
        ]
      },
      {
        "title": "建议先看的官方页面",
        "links": [
          {
            "label": "GitHub Pages 文档首页",
            "url": "https://docs.github.com/en/pages",
            "note": "适合总览所有设置、Jekyll、404 和发布方式。"
          },
          {
            "label": "Configuring a publishing source",
            "url": "https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site",
            "note": "适合搞清楚分支发布和 GitHub Actions 发布。"
          },
          {
            "label": "Creating a custom 404 page",
            "url": "https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site",
            "note": "很适合加到教程里，用户能马上看到效果。"
          },
          {
            "label": "Troubleshooting Jekyll build errors",
            "url": "https://docs.github.com/articles/troubleshooting-jekyll-builds",
            "note": "构建报错时优先查这里。"
          }
        ]
      },
      {
        "title": "新手最常踩的坑",
        "items": [
          "仓库名不对：用户主页站点通常需要使用 username.github.io 这种仓库名。",
          "首页文件缺失：如果没有 index.html 或正确的 Jekyll 首页，访问时会像没部署成功一样。",
          "编码问题：Jekyll 构建时会检查文件编码，非 UTF-8 文件可能直接导致构建失败。",
          "域名配置过早：默认域名没通之前先不要急着改自定义域名，排错会更简单。",
          "把静态文件和生成文件混在一起：如果后面用静态站点生成器，最好提前理清源文件和发布文件。"
        ]
      },
      {
        "title": "最小可用首页示例",
        "text": "如果你要把这篇文章继续扩成图文教程，建议正文里放一个可以直接复制的最小首页示例，降低新手上手门槛。",
        "code": "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>My First GitHub Pages Site</title>\n</head>\n<body>\n  <h1>Hello GitHub Pages</h1>\n  <p>这是我发布的第一个静态页面。</p>\n</body>\n</html>",
        "language": "html"
      }
    ]
  },
  {
    "id": "hexo-next-theme-guide",
    "title": "Hexo / NexT 博客主题完整配置指南：官方文档、主题设置与扩展入口",
    "date": "2026-05-27",
    "category": "博客主题",
    "readTime": "9 分钟",
    "excerpt": "给博客爱好者准备的 Hexo 与 NexT 主题资源页，覆盖安装、配置、常用功能和后续美化方向。",
    "tags": [
      "Hexo",
      "NexT",
      "博客主题"
    ],
    "featured": true,
    "intro": [
      "如果你想做博客，但又不想从头写前端，Hexo 配合 NexT 仍然是很适合中文用户的经典组合。资料多、生态成熟、配置项丰富，非常适合做长期内容站。",
      "第一阶段我们先把它整理成学习路线页，后面再扩成完整图文教程和视频演示脚本。"
    ],
    "audience": [
      "喜欢折腾博客样式和结构的个人站长",
      "已经接触过 Markdown 和命令行的博客爱好者"
    ],
    "format": [
      "适合图文教程 + GIF 演示",
      "可选加深：一段从安装到换主题的录屏视频"
    ],
    "roadmap": [
      "先看 Hexo 官方文档，理解初始化、写作和部署命令",
      "再看 NexT 文档，完成菜单、评论、代码高亮、SEO 等设置",
      "最后按自己的站点需求补评论系统、统计和主题美化"
    ],
    "officialLinks": [
      {
        "label": "Hexo 官方文档",
        "url": "https://hexo.io/docs/",
        "note": "安装、写作、部署和配置都以这里为准。"
      },
      {
        "label": "NexT 官方文档",
        "url": "https://theme-next.js.org/docs/",
        "note": "主题菜单、侧边栏、评论和外观设置入口。"
      },
      {
        "label": "Hexo 配置说明",
        "url": "https://hexo.io/docs/configuration",
        "note": "适合搭配主题配置一起看。"
      }
    ],
    "curatedLinks": [
      "优先整理最常用的 5 类配置：站点信息、菜单导航、评论系统、SEO、页面美化。",
      "录 GIF 或短视频时，重点演示改配置前后页面的变化，读者更容易理解。",
      "如果未来准备做主题配置案例或模板使用指南，这篇底部非常适合延伸到联盟或付费资源入口。"
    ],
    "downloadIdeas": [
      "可以补一个 NexT 常用配置对照表",
      "可以提供自定义配置片段或 starter repo"
    ],
    "extraSections": [
      {
        "title": "更适合落地的配置顺序",
        "items": [
          "先完成基础站点初始化，确保 Hexo 本地能正常启动和生成页面。",
          "再切到 NexT 主题，先改站点标题、菜单、头像和社交链接。",
          "然后补评论、代码高亮、搜索、SEO 和统计，不要一开始就改太多视觉细节。",
          "最后再做主题美化、页面动效和第三方服务接入。"
        ]
      },
      {
        "title": "适合加入正文的官方入口",
        "links": [
          {
            "label": "Hexo Commands",
            "url": "https://hexo.io/docs/commands",
            "note": "适合讲本地预览、生成和部署命令。"
          },
          {
            "label": "Hexo Writing",
            "url": "https://hexo.io/docs/writing",
            "note": "适合解释文章、草稿和资源文件夹。"
          },
          {
            "label": "NexT Getting Started",
            "url": "https://theme-next.js.org/docs/getting-started/",
            "note": "适合快速入门主题配置。"
          }
        ]
      },
      {
        "title": "示例命令：本地启动与生成静态文件",
        "text": "如果这篇后面扩成长文教程，建议在最前面就放这组最常用命令。",
        "code": "hexo init my-blog\ncd my-blog\nnpm install\nhexo server\nhexo generate",
        "language": "bash"
      }
    ]
  },
  {
    "id": "python-beginner-series",
    "title": "Python 入门教程系列：官方教程、练习资源与学习路线整理",
    "date": "2026-05-27",
    "category": "编程入门",
    "readTime": "11 分钟",
    "excerpt": "把 Python 初学者最需要的官方教程、练习路径和配套资料集中整理，适合后续扩成分章节图文教程和 PDF 下载页。",
    "tags": [
      "Python",
      "新手教程",
      "练习代码"
    ],
    "featured": true,
    "intro": [
      "Python 很适合做系列内容，因为它的学习路径天然可以拆成变量、分支、循环、函数、文件处理和小项目。先把入口整理好，后续扩章节就会顺很多。",
      "这篇资源页优先服务完全零基础或刚学编程不久的读者。"
    ],
    "audience": [
      "第一次接触编程的学生和自学者",
      "想用 Python 做自动化、数据处理或爬虫入门的读者"
    ],
    "format": [
      "适合分章节图文教程 + 练习代码",
      "后续可增加笔记 PDF、练习答案和源码包下载"
    ],
    "roadmap": [
      "先看 Python Beginner's Guide 和官方 Tutorial 建立基础",
      "再用小练习巩固变量、条件、循环和函数",
      "最后通过一个真实小项目把输入输出、文件处理和调试串起来"
    ],
    "officialLinks": [
      {
        "label": "Python 官方教程",
        "url": "https://docs.python.org/3/tutorial/",
        "note": "最核心的官方学习材料。"
      },
      {
        "label": "Python Beginner's Guide",
        "url": "https://wiki.python.org/moin/BeginnersGuide",
        "note": "适合刚开始学的人找安装、学习路径和社区资源。"
      },
      {
        "label": "Python 文档首页",
        "url": "https://docs.python.org/3/",
        "note": "后续查标准库和语法细节很有用。"
      }
    ],
    "curatedLinks": [
      "如果读者真的很新，建议正文里减少抽象概念，多给能直接运行的小例子。",
      "后续系列可以拆成 6 到 8 篇，每篇末尾放一组练习题和下一篇入口。",
      "练习代码非常重要，可以做成站内代码块 + 单独打包下载。"
    ],
    "downloadIdeas": [
      "可以整理一份 Python 入门学习清单 PDF",
      "可以提供练习代码压缩包和章节笔记下载"
    ],
    "extraSections": [
      {
        "title": "建议拆成的章节结构",
        "items": [
          "第 1 章：安装 Python、运行第一个程序、认识解释器。",
          "第 2 章：变量、字符串、数字与基础输入输出。",
          "第 3 章：条件判断、循环、列表与字典。",
          "第 4 章：函数、模块、文件读写与异常处理。",
          "第 5 章：虚拟环境、安装第三方库、做一个真实小项目。"
        ]
      },
      {
        "title": "新手一定要补的官方入口",
        "links": [
          {
            "label": "Python Tutorial",
            "url": "https://docs.python.org/3/tutorial/",
            "note": "主线学习材料。"
          },
          {
            "label": "venv 文档",
            "url": "https://docs.python.org/3/library/venv.html",
            "note": "学会虚拟环境后，后面装库和做项目会顺很多。"
          },
          {
            "label": "Python Packaging User Guide",
            "url": "https://packaging.python.org/en/latest/tutorials/installing-packages/",
            "note": "适合配合 pip 和包管理一起讲。"
          },
          {
            "label": "IDLE 文档",
            "url": "https://docs.python.org/3/library/idle.html",
            "note": "对完全零基础的读者很友好。"
          }
        ]
      },
      {
        "title": "适合放在正文里的练习方向",
        "items": [
          "做一个猜数字小游戏，练 if、while 和输入输出。",
          "做一个学生成绩统计小程序，练列表、字典和循环。",
          "做一个待办事项文本版工具，练文件读写和函数拆分。",
          "做一个批量改名或整理文件的小脚本，练真实使用场景。"
        ]
      },
      {
        "title": "示例代码：读取文本文件并统计行数",
        "text": "这类小例子很适合放在教程中段，既不难，又能让读者开始接触真实文件处理。",
        "code": "from pathlib import Path\n\nfile_path = Path(\"notes.txt\")\n\nif file_path.exists():\n    lines = file_path.read_text(encoding=\"utf-8\").splitlines()\n    print(f\"文件共有 {len(lines)} 行\")\nelse:\n    print(\"文件不存在，请先创建 notes.txt\")",
        "language": "python"
      }
    ]
  },
  {
    "id": "vscode-ai-plugins-guide",
    "title": "VS Code 插件使用指南：AI 编码、效率插件与官方入口整理",
    "date": "2026-05-27",
    "category": "效率工具",
    "readTime": "9 分钟",
    "excerpt": "面向程序员的 VS Code 资源分享页，优先整理扩展市场、官方文档、AI 编码工具和常用效率插件的入口。",
    "tags": [
      "VS Code",
      "AI 工具",
      "插件推荐"
    ],
    "featured": true,
    "intro": [
      "VS Code 插件类内容天然适合做资源导航，因为很多人会先搜索“某个插件值不值得装、怎么装、装完怎么用”。只要把入口、用途和安装顺序讲清楚，就很容易形成收藏型文章。",
      "这类文章后续非常适合补 GIF、演示视频和场景化截图。"
    ],
    "audience": [
      "希望提升编码效率的程序员",
      "想尝试 AI 编码工具的新手开发者"
    ],
    "format": [
      "适合图文教程 + GIF 演示",
      "后续可按 AI、格式化、Git 协作、前端开发分专题扩写"
    ],
    "roadmap": [
      "先用 VS Code 官方文档理解扩展、设置同步和工作区概念",
      "再进入 Marketplace 按场景挑插件，不要一上来装一堆",
      "AI 工具优先讲清楚用途、适合场景和使用边界"
    ],
    "officialLinks": [
      {
        "label": "VS Code 官方文档",
        "url": "https://code.visualstudio.com/docs",
        "note": "先理解编辑器本身，再谈插件。"
      },
      {
        "label": "VS Code 扩展使用说明",
        "url": "https://code.visualstudio.com/docs/editor/extension-marketplace",
        "note": "扩展安装、禁用、同步和管理入口。"
      },
      {
        "label": "VS Code Marketplace",
        "url": "https://marketplace.visualstudio.com/vscode",
        "note": "查插件详情和下载量最直接。"
      },
      {
        "label": "OpenAI API 文档",
        "url": "https://platform.openai.com/docs",
        "note": "如果后续要介绍与 OpenAI 相关的开发者工作流，可优先引用这里。"
      }
    ],
    "curatedLinks": [
      "推荐先按 4 类整理插件：AI 编码、代码格式化、Git 协作、语言增强。",
      "插件文章不要只罗列名称，最好写清楚“解决什么问题、适合谁、有没有替代方案”。",
      "如果后面补演示，优先录插件安装后 30 秒内就能看到效果的功能。"
    ],
    "downloadIdeas": [
      "可以提供 VS Code 新手必装插件清单",
      "可以补工作区设置模板或 settings.json 示例"
    ],
    "extraSections": [
      {
        "title": "更适合新手的阅读顺序",
        "items": [
          "先学 VS Code 基础：扩展、设置、工作区、Profiles。",
          "再学效率增强：格式化、Git 集成、Settings Sync。",
          "最后再上 AI 编码工具，避免一开始就把工作流搞得太复杂。"
        ]
      },
      {
        "title": "建议加入正文的官方入口",
        "links": [
          {
            "label": "Settings Sync",
            "url": "https://code.visualstudio.com/docs/editor/settings-sync",
            "note": "适合讲多设备同步和环境迁移。"
          },
          {
            "label": "Profiles in VS Code",
            "url": "https://code.visualstudio.com/docs/configure/profiles",
            "note": "适合讲不同开发场景如何隔离插件和设置。"
          },
          {
            "label": "User and workspace settings",
            "url": "https://code.visualstudio.com/docs/configure/settings",
            "note": "适合解释 settings.json 和工作区定制。"
          },
          {
            "label": "Use tools with agents",
            "url": "https://code.visualstudio.com/docs/copilot/agents/agent-tools",
            "note": "如果后续要写 AI agent 工作流，这篇很关键。"
          },
          {
            "label": "Using Codex with your ChatGPT plan",
            "url": "https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan",
            "note": "适合介绍 Codex 客户端、IDE 扩展与使用前提。"
          },
          {
            "label": "Introducing upgrades to Codex",
            "url": "https://openai.com/index/introducing-upgrades-to-codex/",
            "note": "适合补充 Codex IDE 扩展的定位和能力。"
          }
        ]
      },
      {
        "title": "插件文章的推荐分组",
        "items": [
          "AI 编码：用于生成、解释、重构和多文件修改。",
          "代码质量：格式化、Lint、拼写检查和测试辅助。",
          "协作效率：Git、Pull Request、工作区共享和注释类工具。",
          "语言增强：前端、Python、Markdown、JSON 和配置文件支持。"
        ]
      },
      {
        "title": "示例配置：适合教程中展示的 settings.json 片段",
        "text": "这类片段适合放在正文下半段，让读者装完插件以后还能顺手把常用设置带走。",
        "code": "{\n  \"editor.formatOnSave\": true,\n  \"files.autoSave\": \"afterDelay\",\n  \"editor.minimap.enabled\": false,\n  \"workbench.startupEditor\": \"none\",\n  \"editor.tabSize\": 2\n}",
        "language": "json"
      }
    ]
  },
  {
    "id": "study-materials-pdf-collection",
    "published": false,
    "title": "高效学习资料整理：免费课程、PDF 入口与长期可用的学习资源",
    "date": "2026-05-27",
    "category": "资料整理",
    "readTime": "8 分钟",
    "excerpt": "把适合学生和考证人群的免费课程、开放教材和学习资料入口整理成一页，优先放可长期访问的权威资源。",
    "tags": [
      "PDF 合集",
      "学习资料",
      "学生资源"
    ],
    "featured": true,
    "intro": [
      "学习资料类内容很容易带来点击，但也最容易因为链接失效和来源不稳而掉口碑。所以第一阶段最好优先整理官方开放课程、开放教材和长期可访问的平台。",
      "这篇先做资源分享页，重点是让读者一眼看懂从哪里开始找资料。"
    ],
    "audience": [
      "找免费学习资料的学生",
      "准备考试或自学转行的人群"
    ],
    "format": [
      "适合文章介绍 + 分类导航",
      "后续可以整理成 PDF 合集索引或专题页"
    ],
    "roadmap": [
      "先给出按用途分组的入口：编程、通识课程、教材、模板",
      "每类资源只放少量高质量入口，避免一次堆太多",
      "如果需要下载页，先做索引清单，再逐步增加介绍和使用建议"
    ],
    "officialLinks": [
      {
        "label": "MIT OpenCourseWare",
        "url": "https://ocw.mit.edu/",
        "note": "公开课、讲义和课程资料很丰富。"
      },
      {
        "label": "Khan Academy",
        "url": "https://www.khanacademy.org/",
        "note": "适合学生做基础课程补充。"
      },
      {
        "label": "OpenStax",
        "url": "https://openstax.org/",
        "note": "长期可用的免费教材平台。"
      }
    ],
    "curatedLinks": [
      "不要只给下载按钮，最好补一句每个资源适合谁、推荐怎么用。",
      "如果整理 PDF 合集，要优先核查版权与公开授权，避免放来路不清的文件。",
      "下载区旁边的赞助或官方入口，文案最好偏“补充工具”而不是强推广告。"
    ],
    "downloadIdeas": [
      "可以制作按主题分类的资料清单 PDF",
      "可以把常用课程入口整理成可打印版本"
    ],
    "extraSections": [
      {
        "title": "建议按用途整理的资源分类",
        "items": [
          "编程与技术：适合放 Python、前端、Git 等学习入口。",
          "通识课程：适合放数学、写作、经济学和基础科学课程。",
          "开放教材：适合放教材型资源，而不是来路不明的 PDF 下载。",
          "考试与办公：适合后续承接模板、清单和学习辅助资料。"
        ]
      },
      {
        "title": "更稳的长期入口",
        "links": [
          {
            "label": "MIT OpenCourseWare",
            "url": "https://ocw.mit.edu/",
            "note": "公开课和讲义资源非常稳定。"
          },
          {
            "label": "Khan Academy",
            "url": "https://www.khanacademy.org/",
            "note": "适合基础知识补强。"
          },
          {
            "label": "OpenStax",
            "url": "https://openstax.org/",
            "note": "适合做免费教材推荐。"
          },
          {
            "label": "Microsoft Create",
            "url": "https://create.microsoft.com/templates",
            "note": "适合把学习资料页和模板资源页串起来。"
          }
        ]
      }
    ]
  },
  {
    "id": "git-github-complete-manual",
    "published": false,
    "title": "Git / GitHub 完整操作手册：官方命令文档、协作流程与排错入口",
    "date": "2026-05-27",
    "category": "开发工具",
    "readTime": "10 分钟",
    "excerpt": "适合编程初学者长期收藏的 Git / GitHub 资源页，先解决“命令找哪里看、协作流程怎么学、报错怎么查”。",
    "tags": [
      "Git",
      "GitHub",
      "命令手册"
    ],
    "featured": false,
    "intro": [
      "Git 和 GitHub 类文章非常适合做收藏型内容，因为读者往往不是来系统学习概念，而是来快速查命令、查流程、查报错。",
      "所以第一阶段先做一页稳的资源导航，比一开始硬写超长教程更有用。"
    ],
    "audience": [
      "刚开始接触版本控制的编程初学者",
      "需要跟团队协作但还不熟悉 GitHub 流程的人"
    ],
    "format": [
      "适合图文教程 + 示例命令",
      "后续可拆成 commit、branch、merge、PR、冲突解决等专题"
    ],
    "roadmap": [
      "先看 Git 官方文档理解仓库、提交和分支",
      "再看 GitHub Docs 学 Pull Request、Issue 和协作流程",
      "最后整理常见错误和速查命令表做成长期流量页"
    ],
    "officialLinks": [
      {
        "label": "Git 官方文档",
        "url": "https://git-scm.com/docs",
        "note": "命令解释最权威。"
      },
      {
        "label": "Pro Git 在线书",
        "url": "https://git-scm.com/book/en/v2",
        "note": "适合系统性入门。"
      },
      {
        "label": "GitHub Docs",
        "url": "https://docs.github.com/",
        "note": "GitHub 流程、仓库设置和 Pull Request 说明。"
      }
    ],
    "curatedLinks": [
      "正文建议先放最常查的 10 到 15 个命令，再继续讲协作流程。",
      "如果做长期更新页，可以追加“常见报错 -> 原因 -> 解决方法”的速查模块。",
      "这类文章底部很适合延伸到 Git/GitHub 书籍、课程或进阶服务。"
    ],
    "downloadIdeas": [
      "可以提供 Git 常用命令速查表",
      "可以做 Pull Request 流程图或协作清单下载"
    ],
    "extraSections": [
      {
        "title": "最适合正文前半段的必学命令",
        "items": [
          "git init、git clone：开始一个本地仓库或拉代码。",
          "git status、git add、git commit：本地修改与提交。",
          "git branch、git switch：分支切换与开发隔离。",
          "git pull、git push：同步远端和提交到远端仓库。"
        ]
      },
      {
        "title": "官方入口建议这样放",
        "links": [
          {
            "label": "Git Docs",
            "url": "https://git-scm.com/docs",
            "note": "命令速查。"
          },
          {
            "label": "Pro Git",
            "url": "https://git-scm.com/book/en/v2",
            "note": "适合系统学原理和协作。"
          },
          {
            "label": "About pull requests",
            "url": "https://docs.github.com/articles/using-pull-requests?lang=en",
            "note": "适合讲 GitHub 协作流程。"
          },
          {
            "label": "Creating a pull request",
            "url": "https://docs.github.com/en/articles/creating-a-pull-request",
            "note": "适合做图文步骤教程。"
          }
        ]
      },
      {
        "title": "示例命令：从修改到推送的最小流程",
        "code": "git status\ngit add .\ngit commit -m \"feat: update homepage content\"\ngit push origin main",
        "language": "bash"
      }
    ]
  },
  {
    "id": "frontend-beginner-roadmap",
    "published": false,
    "title": "前端开发入门教程：HTML、CSS、JavaScript 学习路线与官方资料",
    "date": "2026-05-27",
    "category": "前端入门",
    "readTime": "10 分钟",
    "excerpt": "把前端新手最需要的学习顺序、官方教程和练习建议整理在一起，适合后续扩成系列图文教程。",
    "tags": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "featured": false,
    "intro": [
      "前端入门类搜索需求一直很稳，但很多新手的问题不是找不到内容，而是不知道先学 HTML、CSS 还是 JavaScript，也不知道该用哪套资料。",
      "这篇资源页先帮读者把顺序和入口理顺。"
    ],
    "audience": [
      "零基础学习前端的学生和转行者",
      "想自己做网页、作品集或小项目的新手"
    ],
    "format": [
      "适合系列图文教程 + 代码示例",
      "可选加深：在线练习、小项目下载和代码仓库"
    ],
    "roadmap": [
      "先学 HTML 结构，再学 CSS 样式，最后用 JavaScript 做交互",
      "每学完一部分就做一个小页面，不要只停留在看教程",
      "后续把布局、表单、DOM 操作和异步请求拆成专题"
    ],
    "officialLinks": [
      {
        "label": "MDN Learn Web Development",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development",
        "note": "最适合新手的官方学习入口之一。"
      },
      {
        "label": "MDN HTML 指南",
        "url": "https://developer.mozilla.org/en-US/docs/Web/HTML",
        "note": "查标签和语义化时很好用。"
      },
      {
        "label": "MDN CSS 指南",
        "url": "https://developer.mozilla.org/en-US/docs/Web/CSS",
        "note": "查布局、盒模型和属性说明。"
      },
      {
        "label": "MDN JavaScript 指南",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "note": "查语法和浏览器端能力。"
      }
    ],
    "curatedLinks": [
      "正文里建议先放一张学习路线图，再展开每一步要学什么。",
      "代码示例最好从完整小页面出发，而不是只有零散片段。",
      "代码下载区适合延伸到编辑器、图标库、模板和课程类资源。"
    ],
    "downloadIdeas": [
      "可以提供前端入门路线图 PDF",
      "可以提供 HTML/CSS/JS 示例代码包"
    ],
    "extraSections": [
      {
        "title": "更清晰的学习主线",
        "items": [
          "HTML：先理解结构、语义化、链接、图片和表单。",
          "CSS：再理解选择器、盒模型、布局和响应式。",
          "JavaScript：最后补交互、DOM、事件和基础数据处理。"
        ]
      },
      {
        "title": "适合正文里直接引用的官方入口",
        "links": [
          {
            "label": "MDN Learn Web Development",
            "url": "https://developer.mozilla.org/en-US/docs/Learn",
            "note": "最适合做总导航。"
          },
          {
            "label": "MDN HTML 模块",
            "url": "https://developer.mozilla.org/en-US/docs/Learn/HTML",
            "note": "适合讲 HTML 学习顺序。"
          },
          {
            "label": "Getting started with CSS",
            "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Getting_started",
            "note": "适合搭配小页面示例。"
          },
          {
            "label": "Your first website",
            "url": "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web",
            "note": "适合零基础用户起步。"
          }
        ]
      },
      {
        "title": "示例代码：最小前端页面骨架",
        "code": "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>My First Web Page</title>\n  <style>\n    body { font-family: sans-serif; padding: 24px; }\n    button { padding: 10px 16px; }\n  </style>\n</head>\n<body>\n  <h1>欢迎来到我的网页</h1>\n  <button id=\"helloBtn\">点我</button>\n  <script>\n    document.getElementById(\"helloBtn\").addEventListener(\"click\", () => {\n      alert(\"Hello Frontend\");\n    });\n  </script>\n</body>\n</html>",
        "language": "html"
      }
    ]
  },
  {
    "id": "common-programming-errors-fixes",
    "published": false,
    "title": "快速解决常见编程报错技巧：错误定位、排查顺序与资料入口",
    "date": "2026-05-27",
    "category": "问题排查",
    "readTime": "8 分钟",
    "excerpt": "面向学生和程序员的报错资源页，先教你怎么读错误信息、怎么缩小问题范围，再补针对语言和工具的查错入口。",
    "tags": [
      "报错排查",
      "编程技巧",
      "调试"
    ],
    "featured": false,
    "intro": [
      "报错类内容的核心价值不是堆很多错误名词，而是给读者一套稳定的排查顺序。只要顺序讲清楚，这类页面就很容易形成收藏和回访。",
      "先做学习路线页，继续按 Python、前端、Git 分专题扩写。"
    ],
    "audience": [
      "经常被报错卡住的学生",
      "想建立稳定调试思路的程序员"
    ],
    "format": [
      "适合问题 - 原因 - 解决方案结构",
      "后续可以追加语言专题和工具专题"
    ],
    "roadmap": [
      "先看完整报错信息，不要只看最后一行",
      "复现最小问题，再对照官方文档或工具文档核查",
      "最后再查环境、版本、路径、依赖和权限问题"
    ],
    "officialLinks": [
      {
        "label": "Python 文档首页",
        "url": "https://docs.python.org/3/",
        "note": "查标准报错、语法和库文档。"
      },
      {
        "label": "MDN JavaScript 文档",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
        "note": "前端报错定位时很常用。"
      },
      {
        "label": "Git 官方文档",
        "url": "https://git-scm.com/docs",
        "note": "Git 命令报错时优先看这里。"
      }
    ],
    "curatedLinks": [
      "正文可固定成一套模板：现象、原因、排查顺序、解决方法、参考链接。",
      "如果侧边栏放工具推荐，最好优先推荐调试、日志和版本管理相关工具。",
      "可选加深：“新手最常见 20 个报错”的专题页。"
    ],
    "downloadIdeas": [
      "可以做错误排查流程图",
      "可以补一个报错记录模板或调试清单"
    ],
    "extraSections": [
      {
        "title": "建议固定成的排查模板",
        "items": [
          "先写清楚报错现象和触发步骤。",
          "再贴关键报错信息，不要只贴一句“运行失败”。",
          "然后给出最短排查顺序：语法、路径、版本、依赖、权限。",
          "最后再给参考文档和类似问题入口。"
        ]
      },
      {
        "title": "更适合查错的官方入口",
        "links": [
          {
            "label": "MDN JavaScript debugging",
            "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Debugging_JavaScript",
            "note": "适合前端报错排查。"
          },
          {
            "label": "MDN How to solve common problems",
            "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto",
            "note": "适合前端常见问题。"
          },
          {
            "label": "Python Docs",
            "url": "https://docs.python.org/3/",
            "note": "适合查标准报错和模块说明。"
          }
        ]
      }
    ]
  },
  {
    "id": "ai-tools-practical-tutorials",
    "published": false,
    "title": "AI 工具实用教程合集：ChatGPT、Midjourney 与常见 AI 工作流入口",
    "date": "2026-05-27",
    "category": "AI 工具",
    "readTime": "10 分钟",
    "excerpt": "适合新手 AI 用户的学习路线页，优先整理官方入口、基础用法和适合快速见效的应用场景。",
    "tags": [
      "ChatGPT",
      "Midjourney",
      "AI 教程"
    ],
    "featured": false,
    "intro": [
      "AI 工具变化快，所以很适合做“入口型内容”。只要你优先整理官方文档和新手最容易用起来的场景，这类页面就有持续更新价值。",
      "与其一开始铺太多工具，不如先把最常见的写作、图像、办公和编程场景整理清楚。"
    ],
    "audience": [
      "刚开始接触 AI 工具的新手用户",
      "想把 AI 用到写作、图像和工作流里的人"
    ],
    "format": [
      "适合图文教程 + 演示视频",
      "后续可按写作、办公、图片、编程分专题补充"
    ],
    "roadmap": [
      "先从一个最容易见效的场景开始，比如写邮件、列提纲、做总结",
      "再扩到图片生成、办公整理和代码辅助等方向",
      "每个工具都尽量讲清楚适合什么人、解决什么问题"
    ],
    "officialLinks": [
      {
        "label": "OpenAI 平台文档",
        "url": "https://platform.openai.com/docs",
        "note": "开发者与 API 工作流的官方入口。"
      },
      {
        "label": "OpenAI Academy",
        "url": "https://academy.openai.com/",
        "note": "适合学习 AI 使用场景与实践。"
      },
      {
        "label": "ChatGPT 帮助中心",
        "url": "https://help.openai.com/",
        "note": "查功能说明和常见问题。"
      },
      {
        "label": "Midjourney 文档",
        "url": "https://docs.midjourney.com/",
        "note": "适合图像生成基础入门。"
      }
    ],
    "curatedLinks": [
      "新手内容最好少讲术语，多讲“我现在就能拿它做什么”。",
      "如果后续录视频，优先录从提问到结果的短链路演示。",
      "这类页面很适合延伸到工具官网、付费套餐和系统课程类资源。"
    ],
    "downloadIdeas": [
      "可以提供常用提示词模板清单",
      "可以整理不同场景的 AI 工具速查表"
    ],
    "extraSections": [
      {
        "title": "建议按场景组织 AI 内容",
        "items": [
          "写作与总结：邮件、提纲、润色、总结。",
          "图像与视觉：图片生成、灵感草图、素材变体。",
          "编程与效率：代码解释、重构、自动化脚本。",
          "办公与学习：整理表格、汇报结构、学习辅导。"
        ]
      },
      {
        "title": "更适合新手的官方入口",
        "links": [
          {
            "label": "OpenAI Academy",
            "url": "https://academy.openai.com/",
            "note": "适合做入门和应用场景说明。"
          },
          {
            "label": "ChatGPT Help Center",
            "url": "https://help.openai.com/",
            "note": "查功能与常见问题。"
          },
          {
            "label": "OpenAI Docs",
            "url": "https://platform.openai.com/docs",
            "note": "适合开发者和 API 相关内容。"
          },
          {
            "label": "Midjourney Docs",
            "url": "https://docs.midjourney.com/",
            "note": "适合图像生成方向。"
          }
        ]
      }
    ]
  },
  {
    "id": "office-templates-share",
    "published": false,
    "title": "高效办公资料模板分享：Word、Excel、PowerPoint 官方模板与使用建议",
    "date": "2026-05-27",
    "category": "办公模板",
    "readTime": "8 分钟",
    "excerpt": "给学生和职场人准备的模板资源页，优先整理长期可用的官方模板入口，再补适合不同场景的使用建议。",
    "tags": [
      "Word 模板",
      "Excel 模板",
      "PPT 模板"
    ],
    "featured": false,
    "intro": [
      "办公模板类内容很容易获得分享和收藏，但前提是入口清晰、场景明确。最好不是只给一个下载链接，而是让读者知道“这个模板适合做什么”。",
      "第一阶段先从官方模板库和高频场景出发。"
    ],
    "audience": [
      "需要做作业、汇报和求职材料的学生",
      "经常做表格、汇报和文档的职场人"
    ],
    "format": [
      "适合模板使用指南 + 使用指南",
      "可选加深：分类模板页和场景案例"
    ],
    "roadmap": [
      "先按场景分组：简历、汇报、计划表、数据整理、课堂作业",
      "再给每类模板补一句用途说明和使用建议",
      "最后逐步增加自己的模板资源或精选第三方模板"
    ],
    "officialLinks": [
      {
        "label": "Microsoft Create 模板库",
        "url": "https://create.microsoft.com/templates",
        "note": "Word、Excel、PowerPoint 官方模板入口。"
      },
      {
        "label": "Microsoft 支持：模板相关帮助",
        "url": "https://support.microsoft.com/",
        "note": "查模板使用、编辑和导出问题。"
      },
      {
        "label": "LibreOffice Templates",
        "url": "https://templates.libreoffice.org/",
        "note": "适合需要免费办公套件模板的人。"
      }
    ],
    "curatedLinks": [
      "模板页最好按学生场景和办公场景分开，读者找起来更快。",
      "下载区旁边可以放办公工具、教育平台或云盘类资源，但文案要自然。",
      "如果后面自制模板，优先从简历、汇报和数据表开始。"
    ],
    "downloadIdeas": [
      "可以整理模板索引 PDF",
      "可以补模板使用前检查清单"
    ],
    "extraSections": [
      {
        "title": "建议按场景整理模板",
        "items": [
          "学习场景：作业封面、汇报演示、笔记整理、课程计划表。",
          "求职场景：简历、作品集、面试记录、技能清单。",
          "办公场景：周报、项目计划、数据表、会议纪要。"
        ]
      },
      {
        "title": "优先收录的官方模板入口",
        "links": [
          {
            "label": "Microsoft Create Templates",
            "url": "https://create.microsoft.com/templates",
            "note": "Word、Excel、PowerPoint 官方模板。"
          },
          {
            "label": "Microsoft Support",
            "url": "https://support.microsoft.com/",
            "note": "模板使用和导出问题说明。"
          },
          {
            "label": "LibreOffice Templates",
            "url": "https://templates.libreoffice.org/",
            "note": "适合免费办公套件用户。"
          }
        ]
      }
    ]
  }
];
