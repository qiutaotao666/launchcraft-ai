const form = document.querySelector("#listing-form");
const productInput = document.querySelector("#product");
const categoryInput = document.querySelector("#category");
const platformInput = document.querySelector("#platform");
const audienceInput = document.querySelector("#audience");
const pointsInput = document.querySelector("#selling-points");
const toneInput = document.querySelector("#tone");
const generateButton = document.querySelector("#generate");
const message = document.querySelector("#message");
const copyButton = document.querySelector("#copy-json");
const downloadButton = document.querySelector("#download-csv");
const toast = document.querySelector("#toast");

let currentListing = null;

const tonePrefix = {
  professional: "清晰、直接地说明商品价值与适用场景。",
  friendly: "用轻松、生活化的表达突出使用体验。",
  concise: "短句优先，快速传达核心信息。",
};

function clean(value, fallback = "") {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

function parsePoints(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => clean(item, "").replace(/^[·•\-]\s*/, ""))
    .filter(Boolean);
}

function unique(items) {
  return [...new Set(items.filter(Boolean))];
}

function trimTitle(value, max = 60) {
  const text = clean(value);
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function buildListing(payload) {
  const product = clean(payload.product, "未命名商品");
  const category = clean(payload.category, "商品");
  const platform = clean(payload.platform, "电商平台");
  const audience = clean(payload.audience, "目标用户");
  const points = payload.points.length ? payload.points : ["核心卖点清晰"];
  const leadPoint = points[0];
  const tone = tonePrefix[payload.tone] || tonePrefix.professional;

  const title = trimTitle(
    `${product} ${leadPoint} ${category} ${platform}适用`,
    60
  );
  const bullets = points.slice(0, 5);
  while (bullets.length < 5) {
    const fallback = [
      `面向${audience}的日常使用场景`,
      "参数与规格以商品详情为准",
      "建议结合真实图片和实测结果完善页面",
      "上架前校验平台规范与敏感词",
    ][bullets.length - points.length];
    if (!fallback) break;
    bullets.push(fallback);
  }

  const keywords = unique([
    product,
    category,
    platform,
    audience,
    ...points.slice(0, 3).map((item) => item.slice(0, 12)),
  ]).slice(0, 8);

  const detail = `${product}面向${audience}，围绕“${leadPoint}”设计核心体验。${tone}商品同时覆盖${points
    .slice(1, 4)
    .join("、")}等使用价值。上架时建议配合真实场景图、规格参数和售后说明，减少用户决策成本。`;

  const faq = [
    {
      question: "适合哪些使用场景？",
      answer: `更适合${audience}的日常使用。具体适用范围请结合实际商品参数和说明确认。`,
    },
    {
      question: "有哪些核心卖点需要重点展示？",
      answer: `建议优先展示：${points.slice(0, 3).join("；")}。`,
    },
    {
      question: "上架前还需要补充什么？",
      answer:
        "需要补充真实尺寸、材质、续航或性能数据，并核对售后政策和平台敏感词规范。",
    },
  ];

  const imagePrompt = `为${product}制作一张${platform}商品主图：干净的浅色背景，突出${leadPoint}，画面包含${audience}的真实使用场景，构图简洁，主体清晰，避免夸张参数和虚构认证。`;

  const checks = [
    Boolean(product),
    Boolean(category),
    Boolean(platform),
    Boolean(audience),
    payload.points.length >= 3,
    title.length > 0 && title.length <= 60,
  ];

  return {
    product,
    category,
    platform,
    audience,
    tone: payload.tone,
    title,
    bullets,
    keywords,
    detail,
    faq,
    imagePrompt,
    checks,
    score: checks.filter(Boolean).length,
    engine: "local-rules",
  };
}

function render(listing) {
  currentListing = listing;
  document.querySelector("#out-title").textContent = listing.title;
  document.querySelector("#title-count").textContent = `${listing.title.length} / 60`;

  document.querySelector("#out-points").replaceChildren(
    ...listing.bullets.map((item) => {
      const line = document.createElement("li");
      line.textContent = item;
      return line;
    })
  );

  document.querySelector("#out-keywords").replaceChildren(
    ...listing.keywords.map((item) => {
      const chip = document.createElement("span");
      chip.textContent = item;
      return chip;
    })
  );

  document.querySelector("#out-detail").textContent = listing.detail;
  document.querySelector("#out-image-prompt").textContent = listing.imagePrompt;

  document.querySelector("#out-faq").replaceChildren(
    ...listing.faq.map((item) => {
      const article = document.createElement("article");
      const question = document.createElement("strong");
      const answer = document.createElement("p");
      question.textContent = item.question;
      answer.textContent = item.answer;
      article.append(question, answer);
      return article;
    })
  );

  const score = listing.score;
  document.querySelector("#quality-score").textContent = `${score} / 6`;
  document.querySelector("#quality-fill").style.width = `${(score / 6) * 100}%`;
}

function collectPayload() {
  return {
    product: productInput.value,
    category: categoryInput.value,
    platform: platformInput.value,
    audience: audienceInput.value,
    points: parsePoints(pointsInput.value),
    tone: toneInput.value,
  };
}

function generate() {
  generateButton.disabled = true;
  generateButton.querySelector("span:first-child").textContent = "正在整理商品包";
  message.textContent = "";

  setTimeout(() => {
    const listing = buildListing(collectPayload());
    render(listing);
    message.textContent = `已生成 ${listing.score}/6 项结构完整的上架内容。`;
    generateButton.disabled = false;
    generateButton.querySelector("span:first-child").textContent = "生成商品上架包";
  }, 320);
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function downloadCsv(listing) {
  const rows = [
    ["字段", "内容"],
    ["商品名称", listing.product],
    ["商品类目", listing.category],
    ["目标平台", listing.platform],
    ["目标用户", listing.audience],
    ["商品标题", listing.title],
    ["五点卖点", listing.bullets.join(" | ")],
    ["搜索关键词", listing.keywords.join(" / ")],
    ["详情描述", listing.detail],
    ["图片提示词", listing.imagePrompt],
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "shelfpilot-listing.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generate();
});

copyButton.addEventListener("click", async () => {
  if (!currentListing) return;
  const copied = await copyText(JSON.stringify(currentListing, null, 2));
  showToast(copied ? "商品上架包已复制为 JSON" : "复制失败，请手动选择内容");
});

downloadButton.addEventListener("click", () => {
  if (!currentListing) return;
  downloadCsv(currentListing);
  showToast("CSV 已下载");
});

generate();
