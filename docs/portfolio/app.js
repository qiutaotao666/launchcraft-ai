const projects = [
  {
    id: "voiceops",
    index: "01",
    title: "VoiceOps Agent",
    subtitle: "物联网设备控制 Agent",
    category: "AI Agent / 物联网",
    year: "2026",
    summary:
      "用文字或语音指令控制模拟 STM32 设备，完成意图解析、工具规划、状态回写、异常诊断和执行轨迹展示。",
    stack: ["Python", "JavaScript", "Tool Calling", "Agent Trace", "unittest"],
    image: "./assets/voiceops.png",
    links: {
      live: "./projects/voiceops/index.html",
    },
    role:
      "独立完成 Agent 工作流、7 类设备控制工具、浏览器模拟器、前端交互和 6 组核心场景测试。",
    architecture: [
      ["指令输入", "文字 / 语音"],
      ["意图与工具规划", "7 类工具"],
      ["执行与状态回写", "LED / PWM / 传感器"],
      ["结果与轨迹", "Trace / 诊断"],
    ],
    highlights: [
      "设计“意图解析 → 工具选择 → 执行 → 状态更新 → 结果汇总”的 Agent 闭环。",
      "实现复合指令多工具编排，例如同时读取温度并调节 PWM。",
      "用浏览器模拟 STM32 设备、接线状态和串口日志，不依赖真实开发板也能演示。",
      "覆盖 6 个核心场景的单元测试，并为后续接入 LLM Planner 预留结构化 Prompt。",
    ],
    challenge:
      "规则规划器能保证离线演示稳定，但复杂指令需要更清晰的工具边界。项目通过固定工具 Schema、状态回写和 Trace 让每一步都可解释。",
  },
  {
    id: "listingpilot",
    index: "02",
    title: "ShelfPilot",
    subtitle: "AI 商品上架工作台",
    category: "AI 电商自动化 / 运营工具",
    year: "2026",
    summary:
      "输入商品、平台和核心卖点，生成标题、五点卖点、详情文案、关键词、FAQ 与图片提示词，并导出 JSON 或 CSV。",
    stack: ["JavaScript", "HTML/CSS", "JSON", "CSV", "Prompt Ready"],
    image: "./assets/listingpilot.png",
    links: {
      live: "./projects/listingpilot/index.html",
    },
    role:
      "独立完成业务流程拆解、字段设计、本地生成规则、质量评估、响应式界面和 JSON/CSV 导出。",
    architecture: [
      ["商品资料", "类目 / 用户 / 卖点"],
      ["内容生成", "规则引擎 / LLM Ready"],
      ["质量检查", "字段 / 标题 / 完整性"],
      ["运营交付", "JSON / CSV"],
    ],
    highlights: [
      "围绕电商上架流程设计商品、类目、平台、用户和卖点输入，输出 6 类可直接使用的内容。",
      "生成商品标题、五点卖点、详情描述、搜索关键词、FAQ 和图片提示词。",
      "加入结构完整度检查，提示标题长度、卖点数量和必填字段问题。",
      "支持复制结构化 JSON 和下载带 BOM 的 CSV，便于继续进入表格或上架流程。",
    ],
    challenge:
      "商品上架最容易出问题的是字段缺失和格式不一致，因此把输入约束、质量检查和导出结构放在同一工作流里。当前用本地规则保证可运行，后续可把生成层替换为 LLM。",
  },
  {
    id: "a-share-flow",
    index: "03",
    title: "A 股资金流向可视化",
    subtitle: "32 板块交互仪表盘",
    category: "数据可视化 / 前端",
    year: "2026",
    summary:
      "用 Canvas 呈现 32 个行业板块的资金流入与流出，支持时间回放、拖动、倍速和板块分时详情。",
    stack: ["HTML5 Canvas", "JavaScript", "CSS", "Codex"],
    image: "./assets/a-share-flow.png",
    links: {
      live: "./projects/a-share-flow/index.html",
    },
    role:
      "独立完成可视化设计、Canvas 绘制、时间轴交互、板块详情和桌面/移动端适配。",
    architecture: [
      ["板块数据", "32 个行业"],
      ["Canvas 绘制", "双向资金条"],
      ["时间控制", "回放 / 拖动 / 倍速"],
      ["详情联动", "分时资金走势"],
    ],
    highlights: [
      "设计左右双向资金条，用颜色和长度同时表达方向与规模。",
      "支持 09:30-15:00 时间回放、拖动、播放和多倍速切换。",
      "实现板块列表与分时详情联动，并完成 1920、1366 和移动端适配。",
      "预留东方财富行情接口和 LLM 复盘替换点，当前明确使用模拟数据演示。",
    ],
    challenge:
      "原始版本在宽屏中只占 1240px，且 32 项列表把页面撑到一千多像素高。通过流式宽度、视口高度约束和列表内部滚动完成修复。",
  },
  {
    id: "stm32",
    index: "04",
    title: "STM32 多功能外设控制",
    subtitle: "GPIO / PWM / UART",
    category: "嵌入式 / MCU",
    year: "2025",
    summary:
      "基于 STM32F103 完成按键采集、PWM 调光、LED 控制和 USART1 双向通信。",
    stack: ["C", "STM32F103", "EXTI", "PWM", "UART", "Keil"],
    visual: "stm32",
    links: {},
    role:
      "负责原理图核对、硬件焊接、代码编写、烧录和软硬件联调。",
    architecture: [
      ["按键输入", "GPIO / EXTI"],
      ["STM32F103", "主控逻辑"],
      ["PWM 输出", "LED 调光"],
      ["USART1", "PC 双向通信"],
    ],
    highlights: [
      "使用外部中断采集按键信号，使用 PWM 调节 LED 亮度。",
      "搭建 USART1 串口通道，完成单片机和 PC 的双向通信。",
      "定位按键抖动、串口通信异常和 I/O 电平问题。",
      "使用 Keil MDK 完成编译、烧录和在线调试。",
    ],
    challenge:
      "按键机械抖动会导致重复触发，通过软件消抖和状态判断减少误触发；串口异常则从接线、共地、波特率和接收流程逐项排查。",
  },
  {
    id: "zigbee",
    index: "05",
    title: "CC2530 Zigbee 多节点组网",
    subtitle: "无线采集与远程控制",
    category: "物联网 / 无线通信",
    year: "2025",
    summary:
      "终端节点采集开关量数据，经 Zigbee 网络上传协调器，再通过串口连接 PC 上位机。",
    stack: ["C", "CC2530", "Z-Stack", "Zigbee", "UART"],
    visual: "zigbee",
    links: {},
    role:
      "参与节点组网、应用层数据收发、串口通信和功能联调。",
    architecture: [
      ["终端节点", "采集开关量"],
      ["Zigbee 网络", "无线上行"],
      ["协调器", "汇聚与转发"],
      ["PC 上位机", "显示与控制"],
    ],
    highlights: [
      "搭建多节点 Zigbee 网络，完成终端节点和协调器的数据交互。",
      "协调器通过 UART 与 PC 上位机连接，支持数据上传和远程控制。",
      "通过日志和通信过程排查丢包、时序和组网问题。",
      "完成组网、上传、远程控制和功能验证。",
    ],
    challenge:
      "多节点通信时容易出现丢包和时序错乱，需要结合节点状态、发送间隔、日志和重发机制定位。",
  },
  {
    id: "linux-driver",
    index: "06",
    title: "Linux 字符设备驱动",
    subtitle: "内核模块与用户态交互",
    category: "Linux / 内核基础",
    year: "2026",
    summary:
      "在 Ubuntu 上完成字符设备驱动实验，理解用户态程序、系统调用和内核模块之间的数据交互。",
    stack: ["C", "Linux", "Ubuntu", "Makefile", "dmesg"],
    visual: "linux",
    links: {},
    role:
      "负责字符设备注册、file_operations、用户态测试和内核日志调试。",
    architecture: [
      ["用户程序", "open / read / write"],
      ["系统调用", "内核入口"],
      ["字符设备驱动", "cdev + fops"],
      ["内核缓冲区", "数据交互"],
    ],
    highlights: [
      "实现 cdev 注册和 open/release/read/write 基础操作。",
      "编写用户态测试程序，验证应用层和内核层数据交互。",
      "使用 printk 和 dmesg 查看内核日志并定位问题。",
      "完成模块编译、insmod 加载和 rmmod 卸载流程。",
    ],
    challenge:
      "用户态和内核态不能直接共享普通内存，需要通过 copy_to_user/from_user 等接口完成数据传递。",
  },
];

const projectGrid = document.querySelector("#project-grid");
const dialog = document.querySelector("#project-dialog");
const dialogContent = document.querySelector("#dialog-content");
const dialogClose = document.querySelector("#dialog-close");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function visualMarkup(project) {
  if (project.image) {
    return `<div class="project-visual ${project.id}"><img src="${project.image}" alt="${escapeHtml(
      project.title
    )} 预览" /></div>`;
  }
  if (project.visual === "stm32") {
    return `<div class="project-visual stm32"><div class="board-art"><span class="art-a">STM32F103</span><span class="art-b">PWM / UART</span></div></div>`;
  }
  if (project.visual === "zigbee") {
    return `<div class="project-visual zigbee"><div class="network-art"><span class="node a">终端</span><span class="node b">终端</span><span class="node c">协调器</span></div></div>`;
  }
  return `<div class="project-visual linux"><div class="terminal-art"><span>$ insmod char_driver.ko</span><span>[ 120.41 ] module loaded</span><span>$ dmesg | tail -n 3</span></div></div>`;
}

function renderCards() {
  projectGrid.innerHTML = projects
    .map(
      (project) => `
        <button class="project-card" type="button" data-project="${project.id}">
          ${visualMarkup(project)}
          <div class="project-body">
            <div class="project-meta">
              <span>${project.index} / ${escapeHtml(project.category)}</span>
              <span>${project.year}</span>
            </div>
            <h3>${escapeHtml(project.title)}</h3>
            <p class="project-subtitle">${escapeHtml(project.subtitle)}</p>
            <p>${escapeHtml(project.summary)}</p>
            <div class="tag-list">
              ${project.stack.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
            </div>
            <span class="project-open">查看项目详情 →</span>
          </div>
        </button>
      `
    )
    .join("");
}

function renderDialog(project) {
  const flow = project.architecture
    .map(
      (step, index) => `
        <div class="flow-step"><strong>${escapeHtml(step[0])}</strong><br />${escapeHtml(step[1])}</div>
        ${index < project.architecture.length - 1 ? '<span class="flow-arrow">→</span>' : ""}
      `
    )
    .join("");

  const links = [];
  if (project.links.live) {
    links.push(
      `<a class="demo-link primary" href="${project.links.live}">打开交互演示</a>`
    );
  }
  if (project.links.code) {
    links.push(
      `<a class="demo-link" href="${project.links.code}" target="_blank" rel="noreferrer">查看代码仓库</a>`
    );
  }
  links.push(
    `<button class="demo-link copy-link" type="button" data-copy-link="${project.id}">复制项目链接</button>`
  );

  const previewImage = project.image
    ? `<img src="${project.image}" alt="${escapeHtml(project.title)} 项目预览" />`
    : "";

  dialogContent.innerHTML = `
    <div class="dialog-inner">
      <div class="dialog-kicker">${project.index} / ${escapeHtml(project.category)} / ${project.year}</div>
      <h2>${escapeHtml(project.title)}</h2>
      <p class="dialog-subtitle">${escapeHtml(project.subtitle)}</p>
      <p class="dialog-summary">${escapeHtml(project.summary)}</p>
      <div class="demo-actions dialog-actions">${links.join("")}</div>
      <div class="dialog-meta">${project.stack
        .map((item) => `<span>${escapeHtml(item)}</span>`)
        .join("")}</div>

      ${
        previewImage
          ? `<div class="project-demo"><div class="demo-preview">${previewImage}</div></div>`
          : ""
      }

      <div class="dialog-section">
        <h3>系统结构</h3>
        <div class="flow">${flow}</div>
      </div>

      <div class="dialog-section">
        <h3>我做了什么</h3>
        <ul class="detail-list">
          <li>${escapeHtml(project.role)}</li>
          ${project.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
      </div>

      <div class="dialog-section">
        <h3>关键问题与处理</h3>
        <p class="dialog-summary">${escapeHtml(project.challenge)}</p>
      </div>
    </div>
  `;
}

function projectHash(id) {
  return `#project=${encodeURIComponent(id)}`;
}

function openProject(id, updateHash = true) {
  const project = projects.find((item) => item.id === id);
  if (!project) return;
  renderDialog(project);
  if (!dialog.open) dialog.showModal();
  if (updateHash) {
    history.pushState({ project: id }, "", projectHash(id));
  }
}

function closeProject() {
  if (dialog.open) dialog.close();
  history.pushState(null, "", "#projects");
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

projectGrid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-project]");
  if (card) openProject(card.dataset.project);
});

dialogClose.addEventListener("click", closeProject);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeProject();
});
dialog.addEventListener("click", async (event) => {
  const copyButton = event.target.closest("[data-copy-link]");
  if (!copyButton) return;
  const copied = await copyText(location.href);
  copyButton.textContent = copied ? "链接已复制" : "复制失败，请手动复制";
  if (copied) {
    setTimeout(() => {
      copyButton.textContent = "复制项目链接";
    }, 1800);
  }
});

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const id = params.get("project");
  if (id) {
    openProject(id, false);
  } else if (dialog.open) {
    dialog.close();
  }
});

renderCards();
const initialProject = new URLSearchParams(location.hash.replace(/^#/, "")).get("project");
if (initialProject) openProject(initialProject, false);
