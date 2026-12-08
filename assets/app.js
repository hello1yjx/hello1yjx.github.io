const siteData = {
  site: window.__site,
  posts: window.__posts || [],
  downloads: window.__downloads || [],
  resources: window.__resources || [],
  resourcePathPostIds: window.__resourcePathPostIds || [],
  hotspots: window.__hotspots || [],
  projects: window.__projects || []
};

function formatDate(value) {
  const date = new Date(value);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function byId(list, id) {
  return list.find((item) => item.id === id);
}

function getPublishedPosts() {
  return siteData.posts.filter((post) => post.published !== false);
}

const iconBaseUrl = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const visualIcons = {
  ai: `${iconBaseUrl}/python/python-original.svg`,
  css: `${iconBaseUrl}/css3/css3-original.svg`,
  docker: `${iconBaseUrl}/docker/docker-original.svg`,
  figma: `${iconBaseUrl}/figma/figma-original.svg`,
  git: `${iconBaseUrl}/git/git-original.svg`,
  github: `${iconBaseUrl}/github/github-original.svg`,
  html: `${iconBaseUrl}/html5/html5-original.svg`,
  javascript: `${iconBaseUrl}/javascript/javascript-original.svg`,
  markdown: `${iconBaseUrl}/markdown/markdown-original.svg`,
  node: `${iconBaseUrl}/nodejs/nodejs-original.svg`,
  python: `${iconBaseUrl}/python/python-original.svg`,
  react: `${iconBaseUrl}/react/react-original.svg`,
  vscode: `${iconBaseUrl}/vscode/vscode-original.svg`
};

const categoryIcons = {
  ai: visualIcons.ai,
  books: visualIcons.markdown,
  debug: visualIcons.git,
  frontend: visualIcons.javascript,
  git: visualIcons.git,
  github: visualIcons.github,
  hexo: visualIcons.github,
  office: visualIcons.figma,
  python: visualIcons.python,
  vscode: visualIcons.vscode
};

const iconRules = [
  { icon: visualIcons.github, keywords: ["GitHub", "GitHub Pages", "Pages", "仓库"] },
  { icon: visualIcons.python, keywords: ["Python", "编程入门", "AI"] },
  { icon: visualIcons.vscode, keywords: ["VS Code", "Codex", "开发工具", "效率工具"] },
  { icon: visualIcons.javascript, keywords: ["JavaScript", "前端", "HTML", "CSS"] },
  { icon: visualIcons.git, keywords: ["Git", "报错", "问题排查", "代码质量"] },
  { icon: visualIcons.figma, keywords: ["办公", "模板", "设计", "资料"] },
  { icon: visualIcons.docker, keywords: ["Docker", "部署", "项目"] }
];

function escapeAttribute(value) {
  return String(value).replace(/"/g, "&quot;");
}

function buildVisualIcon(src, label, className = "visual-icon") {
  return `<img class="${className}" src="${src}" alt="${escapeAttribute(label)}" width="48" height="48" loading="lazy" onerror="this.onerror=null;this.src='assets/images/brand-book-line.png';">`;
}

function pickVisualIcon(text, fallback = visualIcons.github) {
  const haystack = String(text || "");
  const rule = iconRules.find((item) => item.keywords.some((keyword) => haystack.includes(keyword)));
  return rule ? rule.icon : fallback;
}

function getPostIcon(post) {
  const fallback = categoryIcons[slugify(post.category)] || visualIcons.github;
  return pickVisualIcon([post.title, post.category, post.tags.join(" ")].join(" "), fallback);
}

function getResourceIcon(item) {
  return pickVisualIcon([item.name, item.category, item.description].join(" "), visualIcons.markdown);
}

function getHotspotIcon(item) {
  return pickVisualIcon([item.title, item.tag, item.summary].join(" "), visualIcons.ai);
}

function getProjectIcon(project) {
  return pickVisualIcon([project.title, project.stack, project.summary].join(" "), visualIcons.github);
}

function buildPostCard(post) {
  const icon = getPostIcon(post);

  return `
    <article class="article-card reveal">
      <a class="article-card__media article-card__media--${slugify(post.category)}" href="articles/${post.id}.html">
        <span class="article-card__badge">${post.featured ? "推荐" : post.category}</span>
        <span class="article-card__icon">${buildVisualIcon(icon, `${post.category} 图标`, "visual-icon visual-icon--card")}</span>
        <strong>${post.category}</strong>
      </a>
      <div class="article-card__body">
        <div class="meta-row">
          <span>${post.category}</span>
          <span>${post.readTime}</span>
          <time datetime="${post.date}">${formatDate(post.date)}</time>
        </div>
        <h3><a href="articles/${post.id}.html">${post.title}</a></h3>
        <p>${post.excerpt}</p>
      </div>
    </article>
  `;
}

function buildLatestItem(post) {
  const icon = getPostIcon(post);

  return `
    <article class="latest-item reveal">
      <a class="latest-thumb latest-thumb--${slugify(post.category)}" href="articles/${post.id}.html">
        ${buildVisualIcon(icon, `${post.category} 图标`, "visual-icon visual-icon--thumb")}
        <span>${post.category}</span>
      </a>
      <div>
        <h3><a href="articles/${post.id}.html">${post.title}</a></h3>
        <p>${post.excerpt}</p>
        <div class="meta-row">
          <span>${post.category}</span>
          <span>${post.readTime}</span>
          <time datetime="${post.date}">${formatDate(post.date)}</time>
        </div>
      </div>
    </article>
  `;
}

function buildDownloadCard(item) {
  const icon = getResourceIcon(item);
  const preview = item.preview && item.preview.length
    ? `
        <div class="download-card__preview">
          <strong>下载前预览</strong>
          <ul>
            ${item.preview.map((entry) => `<li>${entry}</li>`).join("")}
          </ul>
        </div>
      `
    : "";

  return `
    <article class="download-card reveal">
      <div class="download-card__visual">
        <span class="download-card__icon">${buildVisualIcon(icon, `${item.category} 图标`, "visual-icon visual-icon--card")}</span>
        <div>
          <span class="pill">${item.category}</span>
          <strong>${item.badge}</strong>
        </div>
      </div>
      <div class="download-card__body">
        <div class="download-card__meta">
          <span>${item.format}</span>
          <time datetime="${item.updated}">更新于 ${formatDate(item.updated)}</time>
        </div>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <ul class="download-card__includes">
          ${item.includes.map((entry) => `<li>${entry}</li>`).join("")}
        </ul>
        ${preview}
        <p class="download-card__pitch">${item.pitch}</p>
        <a class="button button--primary download-card__action" href="${item.link}" download>${item.cta}</a>
      </div>
    </article>
  `;
}

function buildResourceCard(item) {
  const icon = getResourceIcon(item);

  return `
    <article class="resource-card reveal">
      <div class="resource-card__head">
        <span class="resource-card__icon">${buildVisualIcon(icon, `${item.category} 图标`, "visual-icon")}</span>
        <div class="resource-card__top">
          <span class="pill">${item.category}</span>
          <span class="resource-card__badge">${item.badge}</span>
        </div>
      </div>
      <h3>${item.name}</h3>
      <p>${item.description}</p>
      <p class="resource-card__pitch">${item.pitch}</p>
      <a class="button button--secondary" href="${item.link}" target="_blank" rel="noreferrer">${item.cta}</a>
    </article>
  `;
}

function buildHotspotCard(item) {
  const icon = getHotspotIcon(item);

  return `
    <article class="hotspot-card reveal">
      <div class="hotspot-card__head">
        <span class="hotspot-card__icon">${buildVisualIcon(icon, `${item.tag} 图标`, "visual-icon")}</span>
        <div>
          <div class="hotspot-card__meta">
            <span>${item.tag}</span>
            <time datetime="${item.date}">${formatDate(item.date)}</time>
          </div>
          <h3>${item.title}</h3>
        </div>
      </div>
      <p>${item.summary}</p>
      <div class="hotspot-card__why">
        <strong>为什么值得关注</strong>
        <p>${item.why}</p>
      </div>
      <p class="hotspot-card__idea">${item.articleIdea}</p>
      <a class="text-link" href="${item.sourceUrl}" target="_blank" rel="noreferrer">查看来源：${item.sourceLabel}</a>
    </article>
  `;
}

function getHomeShowreelHotspots() {
  return siteData.hotspots.slice(0, 3);
}

function getHomePractice() {
  const hotspot = siteData.hotspots[0];
  const download = byId(siteData.downloads, "ai-tool-source-verification-kit") || siteData.downloads[0];

  return {
    hotspot,
    download,
    title: "今天 10 分钟能学什么",
    headline: `把「${hotspot.title}」变成一个可验证动作`,
    summary: "不追热点名词，先学会核对来源、判断影响范围，再在自己的工具或项目里完成一个低风险检查。",
    steps: [
      "打开一手来源，只记录发布日期、影响对象和需要核对的配置。",
      "用 AI 工具来源核验表检查权限、数据边界、费用或模型依赖。",
      "在自己的项目里做一次只读验证，例如查看默认模型、配置项或日志。",
      "写下结论：继续使用、暂缓使用，或需要回滚到原方案。"
    ]
  };
}

function buildHomePracticeCard(practice = getHomePractice()) {
  return `
    <div class="home-practice-card reveal">
      <div class="home-practice-card__intro">
        <p class="label">${practice.title}</p>
        <h3>${practice.headline}</h3>
        <p>${practice.summary}</p>
      </div>
      <ol class="home-practice-steps">
        ${practice.steps.map((step) => `<li>${step}</li>`).join("")}
      </ol>
      <div class="home-practice-card__actions">
        <a class="button button--primary" href="${practice.hotspot.sourceUrl}" target="_blank" rel="noreferrer">查看今日来源</a>
        <a class="button button--secondary" href="${practice.download.link}" download>下载核验表</a>
      </div>
    </div>
  `;
}

function buildHomeHotspotShowreelCard(item, index = 0) {
  const icon = getHotspotIcon(item);
  const tone = ["cyan", "teal", "amber"][index % 3];
  const state = index === 0 ? "active" : index === 1 ? "next" : "previous";

  return `
    <article class="hotspot-card hotspot-showreel-card" data-showreel-card data-showreel-state="${state}" aria-current="${state === "active" ? "true" : "false"}">
      <a class="hotspot-showreel-card__media hotspot-showreel-card__media--${tone}" href="${item.sourceUrl}" target="_blank" rel="noreferrer" aria-label="查看来源：${item.sourceLabel}">
        <span class="hotspot-showreel-card__tag">${item.tag}</span>
        <span class="hotspot-showreel-card__icon">${buildVisualIcon(icon, `${item.tag} 图标`, "visual-icon")}</span>
        <span class="hotspot-showreel-card__grid" aria-hidden="true"></span>
      </a>
      <div class="hotspot-showreel-card__body">
        <div class="hotspot-card__meta">
          <span>${item.sourceLabel}</span>
          <time datetime="${item.date}">${formatDate(item.date)}</time>
        </div>
        <h3>${item.title}</h3>
        <p>${item.summary}</p>
        <div class="hotspot-showreel-card__foot">
          <span>来源已核验</span>
          <a class="text-link" href="${item.sourceUrl}" target="_blank" rel="noreferrer">查看来源</a>
        </div>
      </div>
    </article>
  `;
}

function buildHomeResourceStripItem(item) {
  const icon = getResourceIcon(item);

  return `
    <a class="home-resource-card reveal" href="${item.link}" download>
      <span class="home-resource-card__icon">${buildVisualIcon(icon, `${item.category} 图标`, "visual-icon visual-icon--download")}</span>
      <span class="home-resource-card__body">
        <strong>${item.name}</strong>
        <em>${item.category}</em>
      </span>
      <span class="home-resource-card__meta">${item.format}</span>
    </a>
  `;
}

function slugify(value) {
  const map = {
    "AI 编程": "ai",
    "AI 工具": "ai",
    "开发工具": "git",
    "建站指南": "github",
    "博客主题": "hexo",
    "编程入门": "python",
    "效率工具": "vscode",
    "学习资料": "books",
    "前端入门": "frontend",
    "问题排查": "debug",
    "办公模板": "office",
    "代码质量": "debug"
  };

  return map[value] || "github";
}

function getHomeCategories() {
  return [
    { icon: visualIcons.javascript, title: "编程开发", meta: "Python / 前端 / Git", count: "新手路线", tone: "blue", query: "编程" },
    { icon: visualIcons.markdown, title: "学习资料", meta: "清单 / 模板 / 配置", count: `${siteData.downloads.length} 个原创包`, tone: "green", query: "资料" },
    { icon: visualIcons.vscode, title: "实用工具", meta: "开发 / 设计 / 效率", count: "官方入口", tone: "violet", query: "工具" },
    { icon: visualIcons.github, title: "开源项目", meta: "源码 / 案例 / 部署", count: `${siteData.projects.length} 个项目`, tone: "orange", query: "项目" },
    { icon: visualIcons.python, title: "技术资讯", meta: "AI 编程 / 提示词 / 工具", count: `${siteData.hotspots.length} 条热点`, tone: "rose", query: "AI" },
    { icon: visualIcons.figma, title: "设计资源", meta: "模板 / 清单 / 页面", count: "可直接修改", tone: "cyan", query: "模板" }
  ];
}

function getHomeStats() {
  return [
    { value: String(siteData.downloads.length), label: "原创下载包" },
    { value: String(getPublishedPosts().length), label: "新手专题" },
    { value: String(siteData.hotspots.length), label: "已核验热点" }
  ];
}

function getHeroIcons() {
  return [
    { icon: visualIcons.markdown, label: "系统化内容\n持续更新" },
    { icon: visualIcons.github, label: "精选优质资源\n严格筛选" },
    { icon: visualIcons.javascript, label: "以实践为导向\n可学可用" },
    { icon: visualIcons.vscode, label: "开发者社区\n共同成长" }
  ];
}

function buildTopicResourceSection(post) {
  return `
    <section class="topic-section reveal">
      <div class="section-heading">
        <div>
          <p class="eyebrow">${post.category}</p>
          <h2>${post.title}</h2>
        </div>
        <a class="text-link" href="articles/${post.id}.html">查看对应文章</a>
      </div>
      <div class="topic-grid">
        <article class="topic-panel">
          <p class="label">适合谁</p>
          <p>${post.audience.join(" / ")}</p>
          <p class="label">推荐顺序</p>
          ${buildBulletList(post.roadmap)}
        </article>
        <article class="topic-panel">
          <p class="label">官方入口</p>
          ${buildLinkList(post.officialLinks)}
        </article>
      </div>
    </section>
  `;
}

function getResourcePathPosts() {
  return siteData.resourcePathPostIds
    .map((id) => byId(getPublishedPosts(), id))
    .filter(Boolean);
}

function buildProjectCard(project) {
  const icon = getProjectIcon(project);
  const evidence = buildProjectEvidence(project.evidence);

  return `
    <article class="project-card reveal">
      <div class="project-card__visual">
        <span>${project.status}</span>
        ${buildVisualIcon(icon, `${project.title} 图标`, "visual-icon visual-icon--project")}
      </div>
      <div class="project-card__body">
        <div class="content-card__meta">
          <span>${project.stack}</span>
          <span>${project.status}</span>
        </div>
        <h3>${project.title}</h3>
        <p>${project.summary}</p>
        ${evidence}
        <a class="text-link" href="${project.link}">查看对应成果</a>
      </div>
    </article>
  `;
}

function buildProjectEvidence(items = []) {
  if (!items.length) return "";

  return `
    <div class="project-evidence">
      <span>可核验证据</span>
      <div>
        ${items.map((item) => `<a href="${item.url}">${item.label}</a>`).join("")}
      </div>
    </div>
  `;
}

function buildParagraphs(items) {
  return items.map((item) => `<p>${item}</p>`).join("");
}

function buildBulletList(items) {
  return `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
}

function buildLinkList(items) {
  return `
    <ul>
      ${items
        .map(
          (item) => `
            <li>
              <a href="${item.url}" target="_blank" rel="noreferrer">${item.label}</a>
              <span>：${item.note}</span>
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function buildExtraSections(sections = []) {
  return sections
    .map((section) => {
      const text = section.text ? `<p>${section.text}</p>` : "";
      const items = section.items ? buildBulletList(section.items) : "";
      const links = section.links ? buildLinkList(section.links) : "";
      const code = section.code
        ? `<pre><code class="language-${section.language || "text"}">${escapeHtml(section.code)}</code></pre>`
        : "";

      return `
        <h2>${section.title}</h2>
        ${text}
        ${items}
        ${links}
        ${code}
      `;
    })
    .join("");
}

function buildAdSlot(key) {
  const site = siteData.site || {};
  const slots = site.adSlots || {};
  const slotId = slots[key];
  if (!slotId) return "";
  const client = site.adClient || "ca-pub-6621999105936318";
  return `
    <div class="ad-slot" data-ad-slot-wrap>
      <p class="ad-slot__label">广告</p>
      <ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slotId}" data-ad-format="auto" data-full-width-responsive="true"></ins>
    </div>
  `;
}

function buildArticleBody(post) {
  return `
    ${buildParagraphs(post.intro)}
    ${buildAdSlot("inArticle")}
    <h2>这篇内容适合谁</h2>
    ${buildBulletList(post.audience)}
    <h2>实践与验证步骤</h2>
    ${buildBulletList(post.roadmap)}
    ${buildAdSlot("midArticle")}
    <h2>官方资料入口</h2>
    ${buildLinkList(post.officialLinks)}
    <h2>重点判断与使用建议</h2>
    ${buildBulletList(post.curatedLinks)}
    ${buildExtraSections(post.extraSections)}
    ${buildAdSlot("endArticle")}
  `;
}

function injectHomePage() {
  const stats = document.querySelector("[data-home-stats]");
  const values = document.querySelector("[data-home-values]");
  const hotspots = document.querySelector("[data-hotspots-preview]");
  const featuredPosts = document.querySelector("[data-featured-posts]");
  const resources = document.querySelector("[data-featured-resources]");
  const projects = document.querySelector("[data-featured-projects]");
  const categories = document.querySelector("[data-home-categories]");
  const recommendations = document.querySelector("[data-recommendations]");
  const latest = document.querySelector("[data-home-latest]");
  const tags = document.querySelector("[data-home-tags]");
  const heroIcons = document.querySelector("[data-hero-icons]");
  const resourceStrip = document.querySelector("[data-home-resource-strip]");
  const practice = document.querySelector("[data-home-practice]");

  if (stats) {
    stats.innerHTML = getHomeStats()
      .map((item) => `<div><strong>${item.value}</strong><span>${item.label}</span></div>`)
      .join("");
  }

  if (values) {
    values.innerHTML = siteData.site.valueCards
      .map(
        (item) => `
          <article class="value-card reveal">
            <h3>${item.title}</h3>
            <p>${item.text}</p>
          </article>
        `
      )
      .join("");
  }

  if (hotspots) {
    hotspots.innerHTML = getHomeShowreelHotspots().map(buildHomeHotspotShowreelCard).join("");
  }

  if (featuredPosts) {
    featuredPosts.innerHTML = getPublishedPosts()
      .filter((post) => post.featured)
      .map(buildPostCard)
      .join("");
  }

  if (resources) {
    resources.innerHTML = siteData.downloads.slice(0, 3).map(buildDownloadCard).join("");
  }

  if (projects) {
    projects.innerHTML = siteData.projects.slice(0, 2).map(buildProjectCard).join("");
  }

  if (categories) {
    categories.innerHTML = getHomeCategories()
      .map(
        (item) => `
          <a class="category-card category-card--${item.tone} reveal" href="posts.html?q=${encodeURIComponent(item.query)}">
            <span>${buildVisualIcon(item.icon, `${item.title} 图标`, "visual-icon visual-icon--category")}</span>
            <strong>${item.title}</strong>
            <em>${item.meta}</em>
            <small>${item.count}</small>
          </a>
        `
      )
      .join("");
  }

  if (heroIcons) {
    heroIcons.innerHTML = getHeroIcons()
      .map(
        (item) => `
          <span>
            ${buildVisualIcon(item.icon, `${item.label} 图标`, "visual-icon")}
            <strong>${item.label}</strong>
          </span>
        `
      )
      .join("");
  }

  if (recommendations) {
    recommendations.innerHTML = getPublishedPosts().filter((post) => post.featured).slice(0, 4).map(buildPostCard).join("");
  }

  if (latest) {
    latest.innerHTML = getPublishedPosts().slice(4, 8).map(buildLatestItem).join("");
  }

  if (tags) {
    tags.innerHTML = [...new Set(getPublishedPosts().flatMap((post) => post.tags))]
      .slice(0, 14)
      .map((tag) => `<a href="posts.html?q=${encodeURIComponent(tag)}">${tag}</a>`)
      .join("");
  }


  if (resourceStrip) {
    resourceStrip.innerHTML = siteData.downloads.slice(0, 5).map(buildHomeResourceStripItem).join("");
  }

  if (practice) {
    practice.innerHTML = buildHomePracticeCard();
  }
}

const HOTSPOT_PAGE_BATCH = 24;

function injectHotspotsPage() {
  const container = document.querySelector("[data-hotspot-list]");
  if (!container) return;

  const items = siteData.hotspots;
  const moreWrap = document.querySelector("[data-hotspot-more-wrap]");
  const moreButton = document.querySelector("[data-hotspot-more]");
  const moreHint = document.querySelector("[data-hotspot-more-hint]");

  // 静态区域已渲染的部分直接算作已展示，避免重复插入
  let shown = container.querySelectorAll(".hotspot-card").length;

  const append = (size) => {
    const next = items.slice(shown, shown + size);
    if (!next.length) return;
    shown += next.length;
    // 新插入的卡片不在 IntersectionObserver 的观察列表里，去掉 reveal 以免停留隐藏态
    const html = next
      .map((item) => buildHotspotCard(item).replace("hotspot-card reveal", () => "hotspot-card"))
      .join("");
    container.insertAdjacentHTML("beforeend", html);
    syncControls();
  };

  const syncControls = () => {
    if (!moreWrap || !moreButton) return;
    const rest = items.length - shown;
    if (rest <= 0) {
      moreWrap.hidden = true;
      return;
    }
    moreWrap.hidden = false;
    if (moreHint) {
      moreHint.textContent = `已显示 ${shown} / ${items.length} 条，还有 ${rest} 条更早的记录。`;
    }
    moreButton.textContent =
      rest > HOTSPOT_PAGE_BATCH
        ? `再加载 ${HOTSPOT_PAGE_BATCH} 条更早热点`
        : `加载剩余 ${rest} 条热点`;
  };

  if (!shown) append(HOTSPOT_PAGE_BATCH);

  if (moreButton) {
    moreButton.addEventListener("click", () => append(HOTSPOT_PAGE_BATCH));
  }

  syncControls();
}

function injectPostsPage() {
  const container = document.querySelector("[data-post-list]");
  const filterInput = document.querySelector("[data-post-filter]");

  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q") || "";

  const render = (query = "") => {
    const normalized = query.trim().toLowerCase();
    const filtered = getPublishedPosts().filter((post) => {
      const haystack = [post.title, post.category, post.excerpt, post.tags.join(" ")].join(" ").toLowerCase();
      return haystack.includes(normalized);
    });

    container.innerHTML = filtered.length
      ? filtered.map(buildPostCard).join("")
      : `<div class="empty-state">没有找到匹配内容，换一个关键词试试。</div>`;
  };

  if (filterInput) {
    filterInput.value = initialQuery;
    filterInput.addEventListener("input", (event) => render(event.target.value));
  }

  render(initialQuery);
}

function injectPostDetail() {
  const detail = document.querySelector("[data-post-detail]");
  if (!detail) return;

  const params = new URLSearchParams(window.location.search);
  const publishedPosts = getPublishedPosts();
  const post = byId(publishedPosts, params.get("id")) || publishedPosts[0];
  const description = document.querySelector('meta[name="description"]');

  document.title = `${post.title} | ${siteData.site.name}`;
  if (description) description.setAttribute("content", post.excerpt);

  detail.innerHTML = `
    <header class="detail-hero">
      <span class="pill">${post.category}</span>
      <h1>${post.title}</h1>
      <div class="detail-hero__meta">
        <time datetime="${post.date}">${formatDate(post.date)}</time>
        <span>${post.readTime}</span>
        <span>${siteData.site.author}</span>
      </div>
      <p>${post.excerpt}</p>
    </header>
    <div class="article-layout">
      <article class="article-body">
        ${buildArticleBody(post)}
        <div class="inline-promo">
          <p class="label">核验说明</p>
          <h3>事实优先引用一手来源，实践建议需要结合自己的环境验证。</h3>
          <p>如果官方文档、版本状态或限制条件发生变化，本站会更新文章并保留原始来源入口。</p>
          <a class="button button--secondary" href="editorial.html">查看内容标准</a>
        </div>
      </article>
      <aside class="article-sidebar">
        <div class="sidebar-card">
          <p class="label">本页标签</p>
          <div class="tag-row">
            ${post.tags.map((tag) => `<span>${tag}</span>`).join("")}
          </div>
        </div>
        <div class="sidebar-card">
          <p class="label">热门阅读</p>
          ${publishedPosts
            .slice(0, 4)
            .map((item) => `<a href="articles/${item.id}.html">${item.title}</a>`)
            .join("")}
        </div>
        <div class="sidebar-card sidebar-card--accent">
          <p class="label">内容标准</p>
          <h3>了解本站怎样选择来源、补充判断并处理更正。</h3>
          <a class="button button--dark" href="editorial.html">查看说明</a>
        </div>
      </aside>
    </div>
  `;
}

function injectResourcesPage() {
  const container = document.querySelector("[data-resource-list]");
  if (!container) return;
  const downloads = `
    <section class="section" id="resource-downloads">
      <div class="section-heading">
        <div>
          <p class="eyebrow">本站原创下载</p>
          <h2>${siteData.downloads.length} 个能直接带走使用的资料包</h2>
        </div>
        <p>每个 ZIP 都包含说明、文件清单和适用边界。下载后先阅读 README，再按自己的项目调整。</p>
      </div>
      <div class="download-grid">
        ${siteData.downloads.map(buildDownloadCard).join("")}
      </div>
    </section>
  `;

  const official = `
    <section class="section" id="official-resources">
      <div class="section-heading">
        <div>
          <p class="eyebrow">官方精选资料</p>
          <h2>外部资料只保留长期可靠的一手来源</h2>
        </div>
        <p>这些按钮会打开第三方官方页面。本站不重新打包、不修改，也不伪装成本站下载。</p>
      </div>
      <div class="resource-grid">
        ${siteData.resources.map(buildResourceCard).join("")}
      </div>
    </section>
  `;

  const paths = `
    <section class="section" id="learning-paths">
      <div class="section-heading">
        <div>
          <p class="eyebrow">精选学习路线</p>
          <h2>下载之后，顺着 ${getResourcePathPosts().length} 个专题继续实践</h2>
        </div>
        <p>这里只保留适合长期学习的基础专题，不把每日热点重复铺成资源列表。</p>
      </div>
      ${getResourcePathPosts().map(buildTopicResourceSection).join("")}
    </section>
  `;

  container.innerHTML = `${downloads}${official}${paths}`;
}

function injectProjectsPage() {
  const container = document.querySelector("[data-project-list]");
  if (!container) return;
  container.innerHTML = siteData.projects.map(buildProjectCard).join("");
}

function injectProjectDetail() {
  const detail = document.querySelector("[data-project-detail]");
  if (!detail) return;

  const params = new URLSearchParams(window.location.search);
  const project = byId(siteData.projects, params.get("id")) || siteData.projects[0];
  const description = document.querySelector('meta[name="description"]');

  document.title = `${project.title} | ${siteData.site.name}`;
  if (description) description.setAttribute("content", project.summary);

  const evidence = buildProjectEvidence(project.evidence);

  detail.innerHTML = `
    <header class="detail-hero">
      <span class="pill">项目展示</span>
      <h1>${project.title}</h1>
      <div class="detail-hero__meta">
        <span>${project.stack}</span>
        <span>${project.status}</span>
      </div>
      <p>${project.summary}</p>
    </header>
    <section class="project-detail-grid">
      <div class="project-showcase">
        <div class="project-showcase__screen">${project.title}</div>
      </div>
      <div class="sidebar-card">
        <p class="label">项目说明</p>
        ${project.body}
        ${evidence}
        <a class="button button--secondary" href="${project.link}">打开相关页面</a>
      </div>
    </section>
  `;
}

function setGlobalContent() {
  document.querySelectorAll("[data-site-name]").forEach((node) => {
    node.textContent = siteData.site.name;
  });

  document.querySelectorAll("[data-site-tagline]").forEach((node) => {
    node.textContent = siteData.site.tagline;
  });

  document.querySelectorAll("[data-site-bio]").forEach((node) => {
    node.textContent = siteData.site.bio;
  });

  document.querySelectorAll("[data-site-email]").forEach((node) => {
    node.textContent = siteData.site.email;
    node.setAttribute("href", `mailto:${siteData.site.email}`);
  });

  document.querySelectorAll("[data-site-github]").forEach((node) => {
    node.setAttribute("href", siteData.site.github);
  });
}

function setCanonicalUrl() {
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;

  const pageName = window.location.pathname.split("/").pop() || "index.html";
  const params = new URLSearchParams(window.location.search);
  const detailId = ["post.html", "project.html"].includes(pageName) ? params.get("id") : "";
  const path = pageName === "index.html" ? "" : pageName;
  const query = detailId ? `?id=${encodeURIComponent(detailId)}` : "";

  canonical.setAttribute("href", `https://hello1yjx.github.io/${path}${query}`);
}

function bindMenu() {
  const button = document.querySelector("[data-menu-button]");
  const nav = document.querySelector("[data-mobile-nav]");
  if (!button || !nav) return;

  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    nav.classList.toggle("site-nav--open", !expanded);
  });
}

function setActiveNavigation() {
  const pathname = window.location.pathname;
  const pageName = pathname.split("/").pop() || "index.html";
  const currentPath = pageName === "" ? "index.html" : pageName;
  const currentHash = window.location.hash;
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const exactHashMatch = navLinks.find((link) => {
    const target = new URL(link.getAttribute("href"), window.location.href);
    return target.pathname.split("/").pop() === currentPath && target.hash && target.hash === currentHash;
  });
  const pathMatch = navLinks.find((link) => {
    const target = new URL(link.getAttribute("href"), window.location.href);
    const targetPath = target.pathname.split("/").pop() || "index.html";
    return targetPath === currentPath && !target.hash;
  });
  const fallbackMap = {
    "post.html": "posts.html",
    "project.html": "projects.html",
    "contact.html": "about.html",
    "editorial.html": "about.html",
    "privacy.html": "about.html"
  };
  const fallbackPath = pathname.includes("/articles/") ? "posts.html" : fallbackMap[currentPath];
  const fallbackMatch = navLinks.find((link) => {
    const target = new URL(link.getAttribute("href"), window.location.href);
    return target.pathname.split("/").pop() === fallbackPath;
  });
  const activeLink = exactHashMatch || pathMatch || fallbackMatch;

  navLinks.forEach((link) => {
    link.classList.remove("is-active");
    link.removeAttribute("aria-current");
  });

  if (activeLink) {
    activeLink.classList.add("is-active");
    activeLink.setAttribute("aria-current", "page");
  }
}

function bindSearch() {
  document.querySelectorAll("[data-site-search]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = new FormData(form).get("q")?.toString().trim();
      if (query) {
        window.location.href = `posts.html?q=${encodeURIComponent(query)}`;
      }
    });
  });
}

function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 60, 320)}ms`;
    observer.observe(item);
  });
}

function initHotspotShowreel() {
  const root = document.querySelector("[data-hotspot-showreel]");
  const track = document.querySelector("[data-hotspots-preview]");
  if (!root || !track) return;

  const cards = Array.from(track.querySelectorAll("[data-showreel-card]"));
  if (cards.length < 2) return;

  const controls = root.querySelector("[data-showreel-controls]");
  const dots = root.querySelector("[data-showreel-dots]");
  const prev = root.querySelector("[data-showreel-prev]");
  const next = root.querySelector("[data-showreel-next]");
  const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let timerId = null;

  const setActive = (nextIndex) => {
    activeIndex = (nextIndex + cards.length) % cards.length;
    root.style.setProperty("--showreel-progress", `${((activeIndex + 1) / cards.length) * 100}%`);

    cards.forEach((card, index) => {
      const previousIndex = (activeIndex - 1 + cards.length) % cards.length;
      const nextCardIndex = (activeIndex + 1) % cards.length;
      const state = index === activeIndex ? "active" : index === previousIndex ? "previous" : index === nextCardIndex ? "next" : "hidden";
      card.dataset.showreelState = state;
      card.setAttribute("aria-current", state === "active" ? "true" : "false");
    });

    if (dots) {
      Array.from(dots.children).forEach((dot, index) => {
        dot.classList.toggle("is-active", index === activeIndex);
        dot.setAttribute("aria-current", index === activeIndex ? "true" : "false");
      });
    }
  };

  const stop = () => {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const start = () => {
    if (reducedMotion || timerId) return;
    timerId = window.setInterval(() => setActive(activeIndex + 1), 5200);
  };

  if (dots && !dots.children.length) {
    dots.innerHTML = cards
      .map((_, index) => `<button type="button" aria-label="切换到第 ${index + 1} 条热点"></button>`)
      .join("");
  }

  if (dots) {
    Array.from(dots.children).forEach((dot, index) => {
      dot.addEventListener("click", () => {
        setActive(index);
        stop();
        start();
      });
    });
  }

  if (prev) {
    prev.addEventListener("click", () => {
      setActive(activeIndex - 1);
      stop();
      start();
    });
  }

  if (next) {
    next.addEventListener("click", () => {
      setActive(activeIndex + 1);
      stop();
      start();
    });
  }

  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", start);

  if (controls) controls.hidden = false;
  setActive(activeIndex);
  start();
}

document.addEventListener("DOMContentLoaded", () => {
  setCanonicalUrl();
  setGlobalContent();
  setActiveNavigation();
  window.addEventListener("hashchange", setActiveNavigation);
  bindMenu();
  bindSearch();
  injectHomePage();
  injectHotspotsPage();
  injectPostsPage();
  injectPostDetail();
  injectResourcesPage();
  injectProjectsPage();
  injectProjectDetail();
  initHotspotShowreel();
  revealOnScroll();
});
