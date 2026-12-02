const initialState = {
  online: true,
  temperature: 26.4,
  light: 418,
  led: false,
  pwm: 35,
  voltage: 3.3,
  uptime: 14321,
  logs: [
    "[INFO] UART1 115200 8N1",
    "[INFO] heartbeat ok",
    "[WARN] I2C bus retry 1",
    "[INFO] sensor task running",
  ],
};

let state = structuredClone(initialState);
let busy = false;

const chat = document.querySelector("#chat");
const form = document.querySelector("#command-form");
const input = document.querySelector("#command-input");
const sendButton = document.querySelector("#send-button");
const micButton = document.querySelector("#mic-button");
const voiceNote = document.querySelector("#voice-note");
const traceList = document.querySelector("#trace-list");
const serialLog = document.querySelector("#serial-log");
const engineBadge = document.querySelector("#engine-badge");
const simulatorStage = document.querySelector("#simulator-stage");
const wireLayer = document.querySelector("#wire-layer");
const wiringStatus = document.querySelector("#wiring-status");
const autoWireButton = document.querySelector("#auto-wire-button");
const clearWireButton = document.querySelector("#clear-wire-button");
const virtualLed = document.querySelector("#virtual-led");

let wires = [];
let selectedEndpoint = null;
let activeModule = null;

const requiredWires = [
  ["3V3", "temp-vcc"],
  ["GND", "temp-gnd"],
  ["PA0", "temp-out"],
  ["3V3", "light-vcc"],
  ["GND", "light-gnd"],
  ["PA1", "light-out"],
  ["PB8", "led-plus"],
  ["GND", "led-gnd"],
];

const validWireKeys = new Set(requiredWires.map(([a, b]) => [a, b].sort().join("|")));

function has(text, words) {
  return words.some((word) => text.toLowerCase().includes(word.toLowerCase()));
}

function percent(command) {
  const match = command.match(/(\d{1,3})\s*%/) || command.match(/百分之\s*(\d{1,3})/);
  if (!match) return null;
  return Math.max(0, Math.min(100, Number(match[1])));
}

function planTools(command) {
  const tools = [];
  if (has(command, ["温度", "temperature", "temp"])) tools.push("read_temperature");
  if (has(command, ["亮度", "光照", "light", "lux"])) tools.push("read_light");
  if (has(command, ["状态", "在线", "电压", "status", "device"]) && !has(command, ["诊断", "检查", "异常", "故障"])) {
    tools.push("get_device_status");
  }
  if (has(command, ["串口", "日志", "serial", "log", "i2c", "spi"])) tools.push("read_serial_log");
  if (has(command, ["诊断", "检查", "异常", "故障", "diagnose", "diagnostic"])) tools.push("run_diagnostic");
  if (
    has(command, ["led", "打开灯", "关灯", "开灯", "开启灯", "关闭灯", "灯变亮", "灯变暗", "调亮", "调暗"])
  ) {
    tools.push("set_led");
  }
  if (
    has(command, ["风扇", "pwm", "转速", "占空比", "变亮", "调亮", "更亮", "亮一点", "变暗", "调暗", "更暗", "暗一点"]) ||
    (has(command, ["灯"]) && (has(command, ["%"]) || has(command, ["调到"])))
  ) {
    tools.push("set_pwm");
  }
  if (!tools.length) tools.push("get_device_status");
  return [...new Set(tools)];
}

function executeTool(tool, command) {
  if (tool === "read_temperature") {
    return { tool, label: "读取温度", status: "ok", detail: `当前温度 ${state.temperature.toFixed(1)} ℃` };
  }
  if (tool === "read_light") {
    return { tool, label: "读取亮度", status: "ok", detail: `当前亮度 ${state.light} lux` };
  }
  if (tool === "set_led") {
    state.led = !has(command, ["关", "关闭", "off"]);
    return { tool, label: "控制 LED", status: "ok", detail: state.led ? "LED 已打开" : "LED 已关闭" };
  }
  if (tool === "set_pwm") {
    let value = percent(command);
    if (value === null) {
      if (has(command, ["变亮", "调亮", "更亮", "亮一点"])) value = Math.min(100, state.pwm + 20);
      else if (has(command, ["变暗", "调暗", "更暗", "暗一点"])) value = Math.max(0, state.pwm - 20);
      else value = 60;
    }
    state.pwm = value;
    if (has(command, ["灯"])) state.led = true;
    return {
      tool,
      label: "设置 PWM",
      status: "ok",
      detail: `PWM 已设置为 ${state.pwm}%${state.led ? "，LED 已点亮" : ""}`,
    };
  }
  if (tool === "read_serial_log") {
    return { tool, label: "读取串口日志", status: "ok", detail: `读取到 ${state.logs.length} 条最近日志` };
  }
  if (tool === "run_diagnostic") {
    const warnings = [];
    if (!state.online) warnings.push("设备离线");
    if (state.pwm > 80) warnings.push("PWM 占空比较高，注意电机/驱动负载");
    if (state.light < 100) warnings.push("环境亮度偏低，建议检查传感器遮挡");
    return {
      tool,
      label: "运行诊断",
      status: warnings.length ? "warn" : "ok",
      detail: warnings.length ? warnings.join("；") : "未发现明显异常",
    };
  }
  return {
    tool,
    label: "读取设备状态",
    status: "ok",
    detail: `在线：${state.online ? "是" : "否"}；电压：${state.voltage.toFixed(1)}V；运行：${state.uptime}s`,
  };
}

function localAgent(command) {
  const plan = planTools(command);
  const trace = plan.map((tool) => executeTool(tool, command));
  return {
    plan,
    trace,
    summary: trace.map((item) => item.detail).join("；"),
    state: structuredClone(state),
    engine: "local-tool-agent",
  };
}

function addMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role === "user" ? "user-message" : "agent-message"}`;
  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = role === "user" ? "YOU" : "AGENT";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.append(label, paragraph);
  chat.append(message);
  chat.scrollTop = chat.scrollHeight;
}

function renderState() {
  document.querySelector("#temperature-value").innerHTML = `${state.temperature.toFixed(1)}<small>℃</small>`;
  document.querySelector("#light-value").innerHTML = `${state.light}<small>lux</small>`;
  document.querySelector("#voltage-value").innerHTML = `${state.voltage.toFixed(1)}<small>V</small>`;
  document.querySelector("#uptime-value").innerHTML = `${state.uptime}<small>s</small>`;
  const led = document.querySelector("#led-value");
  led.textContent = state.led ? "开启" : "关闭";
  led.className = state.led ? "state-on" : "state-off";
  document.querySelector("#pwm-value").textContent = `${state.pwm}%`;
  document.querySelector("#pwm-bar").style.width = `${state.pwm}%`;
  serialLog.textContent = state.logs.join("\n");
  document.querySelector(".temperature-module .module-value").innerHTML = `${state.temperature.toFixed(1)} <small>℃</small>`;
  document.querySelector(".light-module .module-value").innerHTML = `${state.light} <small>lux</small>`;
  if (virtualLed) {
    const level = state.led ? state.pwm / 100 : 0;
    virtualLed.style.setProperty("--led-level", level.toFixed(2));
    virtualLed.classList.toggle("on", state.led);
    document.querySelector("#virtual-led-readout").textContent = state.led ? `${state.pwm}%` : "OFF";
  }
}

function setWiringStatus(message, kind = "") {
  wiringStatus.textContent = message;
  wiringStatus.className = `wiring-status ${kind}`.trim();
}

function endpointCenter(element) {
  const stageRect = simulatorStage.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - stageRect.left + rect.width / 2,
    y: rect.top - stageRect.top + rect.height / 2,
  };
}

function endpointElement(id) {
  return document.querySelector(`[data-pin="${id}"], [data-port="${id}"]`);
}

function wireKind(first, second) {
  const boardPin = [first, second].find((id) =>
    ["3V3", "GND", "PA0", "PA1", "PB8", "PE6"].includes(id)
  );
  if (boardPin === "3V3") return "power";
  if (boardPin === "GND") return "ground";
  if (boardPin === "PA0" || boardPin === "PA1") return "signal";
  return "control";
}

function moduleForEndpoint(id) {
  if (id.startsWith("temp")) return "temp";
  if (id.startsWith("light")) return "light";
  if (id.startsWith("led")) return "led";
  return "";
}

function setActiveModule(moduleName) {
  activeModule = moduleName || null;
  simulatorStage.classList.toggle("has-active-wire", Boolean(activeModule));
  document.querySelectorAll(".module-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.module === activeModule);
  });
  document.querySelectorAll(".wire-group").forEach((group) => {
    group.classList.toggle("active", group.dataset.module === activeModule);
  });
}

function drawWires() {
  if (!simulatorStage || !wireLayer) return;
  const stageRect = simulatorStage.getBoundingClientRect();
  wireLayer.setAttribute("viewBox", `0 0 ${stageRect.width} ${stageRect.height}`);
  wireLayer.setAttribute("preserveAspectRatio", "none");
  wireLayer.replaceChildren();

  const pinCounts = new Map();
  const portCounts = new Map();
  for (const [first, second] of wires) {
    const a = endpointElement(first);
    const b = endpointElement(second);
    if (!a || !b) continue;
    const pin = a.hasAttribute("data-pin") ? first : second;
    const port = a.hasAttribute("data-port") ? first : second;
    pinCounts.set(pin, (pinCounts.get(pin) || 0) + 1);
    portCounts.set(port, (portCounts.get(port) || 0) + 1);
  }

  const pinSeen = new Map();
  const portSeen = new Map();
  for (const [first, second] of wires) {
    const a = endpointElement(first);
    const b = endpointElement(second);
    if (!a || !b) continue;
    const pinId = a.hasAttribute("data-pin") ? first : second;
    const portId = a.hasAttribute("data-port") ? first : second;
    const pinElement = a.hasAttribute("data-pin") ? a : b;
    const portElement = a.hasAttribute("data-port") ? a : b;
    const pinIndex = pinSeen.get(pinId) || 0;
    const portIndex = portSeen.get(portId) || 0;
    pinSeen.set(pinId, pinIndex + 1);
    portSeen.set(portId, portIndex + 1);

    const pinSpread = (pinIndex - (pinCounts.get(pinId) - 1) / 2) * 7;
    const portSpread = (portIndex - (portCounts.get(portId) - 1) / 2) * 5;
    const start = endpointCenter(pinElement);
    const end = endpointCenter(portElement);
    start.y += pinSpread;
    end.y += portSpread;
    const bend = Math.max(34, Math.abs(end.x - start.x) * 0.35);
    const moduleName = moduleForEndpoint(portId);
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute(
      "class",
      `wire-group ${wireKind(pinId, portId)}${moduleName === activeModule ? " active" : ""}`
    );
    group.setAttribute("data-module", moduleName);

    const base = document.createElementNS("http://www.w3.org/2000/svg", "path");
    base.setAttribute("class", "wire-path-base");
    base.setAttribute(
      "d",
      `M ${start.x} ${start.y} C ${start.x + bend} ${start.y}, ${end.x - bend} ${end.y}, ${end.x} ${end.y}`
    );
    const flow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    flow.setAttribute("class", "wire-path-flow");
    flow.setAttribute("d", base.getAttribute("d"));

    const startTerminal = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    startTerminal.setAttribute("class", "wire-terminal");
    startTerminal.setAttribute("cx", start.x);
    startTerminal.setAttribute("cy", start.y);
    startTerminal.setAttribute("r", "4");
    const endTerminal = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    endTerminal.setAttribute("class", "wire-terminal");
    endTerminal.setAttribute("cx", end.x);
    endTerminal.setAttribute("cy", end.y);
    endTerminal.setAttribute("r", "4");

    group.append(base, flow, startTerminal, endTerminal);
    wireLayer.append(group);
  }
}

function hasWire(first, second) {
  const key = [first, second].sort().join("|");
  return wires.some(([a, b]) => [a, b].sort().join("|") === key);
}

function updateConnectionBadges() {
  const update = (id, complete, partial) => {
    const badge = document.querySelector(`#${id}`);
    if (!badge) return;
    badge.textContent = complete ? "已连接" : partial ? "接线中" : "未接线";
    badge.classList.toggle("connected", complete);
  };

  const tempPartial = wires.some(([a, b]) => a.startsWith("temp") || b.startsWith("temp"));
  const lightPartial = wires.some(([a, b]) => a.startsWith("light") || b.startsWith("light"));
  const ledPartial = wires.some(([a, b]) => a.startsWith("led") || b.startsWith("led"));
  update(
    "temp-connection",
    hasWire("3V3", "temp-vcc") && hasWire("GND", "temp-gnd") && hasWire("PA0", "temp-out"),
    tempPartial
  );
  update(
    "light-connection",
    hasWire("3V3", "light-vcc") && hasWire("GND", "light-gnd") && hasWire("PA1", "light-out"),
    lightPartial
  );
  update("led-connection", hasWire("PB8", "led-plus") && hasWire("GND", "led-gnd"), ledPartial);

  document.querySelectorAll("[data-pin]").forEach((pin) => {
    const id = pin.dataset.pin;
    pin.classList.toggle(
      "connected",
      wires.some(([a, b]) => a === id || b === id)
    );
  });
  document.querySelectorAll("[data-port]").forEach((port) => {
    const id = port.dataset.port;
    port.classList.toggle(
      "connected",
      wires.some(([a, b]) => a === id || b === id)
    );
  });
}

function redrawSimulator() {
  drawWires();
  updateConnectionBadges();
  if (activeModule) setActiveModule(activeModule);
}

function autoWire() {
  wires = requiredWires.map(([a, b]) => [a, b]);
  selectedEndpoint = null;
  document.querySelectorAll(".selected").forEach((item) => item.classList.remove("selected"));
  redrawSimulator();
  setWiringStatus("自动接线完成：传感器和 LED 已连接到模拟 STM32。", "success");
}

function clearWires() {
  wires = [];
  selectedEndpoint = null;
  document.querySelectorAll(".selected").forEach((item) => item.classList.remove("selected"));
  redrawSimulator();
  setWiringStatus("接线已清空。先点板子引脚，再点模块端口。");
}

function handleEndpointClick(event) {
  const target = event.target.closest("[data-pin], [data-port]");
  if (!target) return;
  const id = target.dataset.pin || target.dataset.port;
  const kind = target.hasAttribute("data-pin") ? "pin" : "port";

  if (!selectedEndpoint) {
    selectedEndpoint = { id, kind, element: target };
    target.classList.add("selected");
    setWiringStatus(`已选择 ${id}，请点击另一侧的引脚或端口。`);
    return;
  }

  if (selectedEndpoint.element === target) {
    target.classList.remove("selected");
    selectedEndpoint = null;
    setWiringStatus("已取消选择。");
    return;
  }

  if (selectedEndpoint.kind === kind) {
    selectedEndpoint.element.classList.remove("selected");
    selectedEndpoint = null;
    setWiringStatus("需要连接板子引脚和模块端口。", "error");
    return;
  }

  const first = selectedEndpoint.id;
  const key = [first, id].sort().join("|");
  selectedEndpoint.element.classList.remove("selected");
  selectedEndpoint = null;

  if (!validWireKeys.has(key)) {
    setWiringStatus(`接线不正确：${first} ↔ ${id}。请检查引脚定义。`, "error");
    return;
  }
  if (!hasWire(first, id)) {
    wires.push([first, id]);
  }
  redrawSimulator();
  setWiringStatus(`已连接 ${first} ↔ ${id}。`, "success");
}

async function animateTrace(trace) {
  traceList.replaceChildren();
  for (const item of trace) {
    const row = document.createElement("div");
    row.className = `trace-item ${item.status === "warn" ? "warn" : ""}`;
    const dot = document.createElement("span");
    dot.className = "trace-dot";
    const body = document.createElement("div");
    const tool = document.createElement("span");
    tool.className = "trace-tool";
    tool.textContent = `${item.label} / ${item.tool}`;
    const detail = document.createElement("span");
    detail.className = "trace-detail";
    detail.textContent = item.detail;
    body.append(tool, detail);
    row.append(dot, body);
    traceList.append(row);
    await new Promise((resolve) => setTimeout(resolve, 180));
  }
}

function setBusy(nextBusy) {
  busy = nextBusy;
  sendButton.disabled = nextBusy;
  input.disabled = nextBusy;
  micButton.disabled = nextBusy;
}

async function runAgent(command) {
  if (!command.trim() || busy) return;
  addMessage("user", command);
  input.value = "";
  setBusy(true);
  traceList.innerHTML = '<div class="trace-empty">Agent 正在规划工具...</div>';

  let result;
  try {
    const response = await fetch("./api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command, state }),
    });
    if (!response.ok) throw new Error("backend unavailable");
    const data = await response.json();
    result = data.result;
    engineBadge.textContent = "BACKEND AGENT";
  } catch {
    result = localAgent(command);
    engineBadge.textContent = "LOCAL DEMO";
  }

  await animateTrace(result.trace);
  state = result.state;
  renderState();
  addMessage("agent", result.summary || "工具执行完成。");
  setBusy(false);
}

function startVoice() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    voiceNote.textContent = "当前浏览器不支持语音识别，请直接输入文字。";
    micButton.disabled = true;
    return;
  }
  const recognition = new Recognition();
  recognition.lang = "zh-CN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  micButton.classList.add("recording");
  voiceNote.textContent = "正在听，请说出设备指令...";
  recognition.onresult = (event) => {
    input.value = event.results[0][0].transcript;
    form.requestSubmit();
  };
  recognition.onend = () => {
    micButton.classList.remove("recording");
    voiceNote.textContent = "语音输入结束；没有麦克风可以直接用文字。";
  };
  recognition.onerror = () => {
    micButton.classList.remove("recording");
    voiceNote.textContent = "语音识别不可用，请直接输入文字。";
  };
  recognition.start();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  runAgent(input.value);
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => runAgent(button.dataset.command));
});

micButton.addEventListener("click", startVoice);
autoWireButton.addEventListener("click", autoWire);
clearWireButton.addEventListener("click", clearWires);
document.querySelectorAll("[data-pin], [data-port]").forEach((element) => {
  element.addEventListener("click", handleEndpointClick);
});
document.querySelectorAll(".module-card[data-module]").forEach((card) => {
  const moduleName = card.dataset.module;
  card.addEventListener("pointerenter", () => setActiveModule(moduleName));
  card.addEventListener("pointerleave", () => setActiveModule(null));
  card.addEventListener("focusin", () => setActiveModule(moduleName));
  card.addEventListener("focusout", () => setActiveModule(null));
});
window.addEventListener("resize", drawWires);
if (window.ResizeObserver) {
  new ResizeObserver(drawWires).observe(simulatorStage);
}

renderState();
autoWire();

// 首次打开时自动跑一条示例，避免工作台一开始显得空白。
window.setTimeout(() => {
  if (!busy && chat.children.length === 1) {
    runAgent("把灯调亮，并读取温度");
  }
}, 500);
