(function () {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const platformSelect = $("#profile-platform");
  const controlLayer = $("#control-layer");
  const previewMode = $("#preview-mode");
  const saveMessage = $("#save-message");
  const connectionMessage = $("#connection-message");
  const serverForm = $("#server-form");
  const serverInput = $("#server-url");
  const connectButton = $("#connect-button");
  const launchButtons = Array.from(document.querySelectorAll(".launch-button"));
  const defaults = {
    android: [
      { id: "move", label: "MOVER", x: 13, y: 72 }, { id: "jump", label: "PULAR", x: 83, y: 72 },
      { id: "attack", label: "ATACAR", x: 90, y: 53 }, { id: "interact", label: "USAR", x: 72, y: 53 },
      { id: "inventory", label: "BOLSA", x: 89, y: 28 }, { id: "crouch", label: "AGACHAR", x: 70, y: 83 }
    ],
    pc: [
      { id: "move", label: "WASD", x: 16, y: 74 }, { id: "jump", label: "ESPAÇO", x: 80, y: 72 },
      { id: "attack", label: "MOUSE 1", x: 91, y: 52 }, { id: "interact", label: "E", x: 72, y: 54 },
      { id: "inventory", label: "TAB", x: 89, y: 28 }, { id: "crouch", label: "SHIFT", x: 70, y: 84 }
    ]
  };
  const labels = { jump:"PULAR", attack:"ATACAR", interact:"USAR", inventory:"BOLSA", crouch:"AGACHAR", sprint:"CORRER", map:"MAPA" };
  let layouts = loadLayouts();
  let selectedId = null;
  let serverUrl = localStorage.getItem("morvax.serverUrl") || "";
  let serverConnected = false;

  function loadLayouts() {
    try {
      const saved = JSON.parse(localStorage.getItem("morvax.controlLayouts") || "null");
      if (saved && saved.android && saved.pc) return saved;
    } catch (error) { console.warn("Não foi possível carregar os layouts.", error); }
    return JSON.parse(JSON.stringify(defaults));
  }
  function currentPlatform() { return platformSelect.value; }
  function renderControls() {
    const platform = currentPlatform();
    previewMode.textContent = platform === "android" ? "TOUCH LAYOUT" : "PC KEY LAYOUT";
    controlLayer.innerHTML = "";
    layouts[platform].forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "virtual-control" + (selectedId === item.id ? " selected" : "");
      button.textContent = item.label;
      button.style.left = item.x + "%";
      button.style.top = item.y + "%";
      button.style.transform = "translate(-50%, -50%)";
      button.setAttribute("aria-label", "Controle " + item.label + ". Arraste para reposicionar.");
      button.addEventListener("pointerdown", (event) => startDrag(event, item.id));
      button.addEventListener("click", () => { selectedId = selectedId === item.id ? null : item.id; renderControls(); });
      controlLayer.appendChild(button);
    });
  }
  function startDrag(event, id) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    selectedId = id;
    const item = layouts[currentPlatform()].find((entry) => entry.id === id);
    const bounds = controlLayer.getBoundingClientRect();
    const move = (moveEvent) => {
      item.x = Math.max(5, Math.min(95, ((moveEvent.clientX - bounds.left) / bounds.width) * 100));
      item.y = Math.max(8, Math.min(92, ((moveEvent.clientY - bounds.top) / bounds.height) * 100));
      renderControls();
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    renderControls();
  }
  $("#add-control").addEventListener("click", () => {
    const id = $("#action-select").value;
    const list = layouts[currentPlatform()];
    if (list.some((item) => item.id === id)) { saveMessage.textContent = "Esse botão já está no layout."; return; }
    list.push({ id, label: labels[id] || id.toUpperCase(), x: 50, y: 50 });
    selectedId = id; renderControls();
    saveMessage.textContent = "Botão adicionado. Arraste para posicionar.";
  });
  controlLayer.addEventListener("dblclick", (event) => {
    const button = event.target.closest(".virtual-control");
    if (!button || !selectedId) return;
    layouts[currentPlatform()] = layouts[currentPlatform()].filter((item) => item.id !== selectedId);
    selectedId = null; renderControls(); saveMessage.textContent = "Botão removido do layout atual.";
  });
  $("#save-controls").addEventListener("click", () => {
    localStorage.setItem("morvax.controlLayouts", JSON.stringify(layouts));
    saveMessage.textContent = "Layout salvo neste navegador.";
  });
  $("#reset-controls").addEventListener("click", () => {
    layouts[currentPlatform()] = JSON.parse(JSON.stringify(defaults[currentPlatform()]));
    selectedId = null; renderControls();
    saveMessage.textContent = "Layout padrão restaurado. Toque em Salvar layout para gravar.";
  });
  platformSelect.addEventListener("change", () => { selectedId = null; renderControls(); });

  async function checkServer(url) {
    const response = await fetch(url.replace(/\/+$/, "") + "/health", { headers: { "Accept": "application/json" } });
    if (!response.ok) throw new Error("O servidor respondeu HTTP " + response.status + ".");
    const data = await response.json();
    if (data.status !== "ok") throw new Error("A API não confirmou status ok.");
    return data;
  }
  function setConnectionState(connected, message) {
    serverConnected = connected;
    ["#sidebar-status-dot", "#top-status-dot"].forEach((selector) => {
      $(selector).classList.toggle("online", connected);
      $(selector).classList.toggle("offline", !connected);
    });
    $("#sidebar-status").textContent = connected ? "Servidor conectado" : "Servidor desconectado";
    $("#top-status").textContent = connected ? "Runtime disponível" : "Modo demonstração";
    connectionMessage.textContent = message;
    launchButtons.forEach((button) => {
      button.disabled = !connected;
      button.textContent = connected ? "Solicitar sessão" : "Servidor necessário";
    });
  }
  serverInput.value = serverUrl;
  if (serverUrl) connectionMessage.textContent = "Endereço salvo. Teste a conexão para habilitar as sessões.";
  serverForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const url = serverInput.value.trim().replace(/\/+$/, "");
    if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/.*)?$/i.test(url)) {
      setConnectionState(false, "Use um endereço HTTPS válido para o servidor."); return;
    }
    connectButton.disabled = true; connectButton.textContent = "Testando...";
    setConnectionState(false, "Verificando o endpoint /health...");
    try {
      const health = await checkServer(url);
      serverUrl = url; localStorage.setItem("morvax.serverUrl", url);
      setConnectionState(true, "Conectado. Runtime: " + (health.name || "Morvax Runtime") + ".");
    } catch (error) {
      setConnectionState(false, "Não foi possível conectar: " + error.message + " Confira o endereço, HTTPS e CORS.");
    } finally { connectButton.disabled = false; connectButton.textContent = "Testar conexão"; }
  });
  async function requestSession(button) {
    if (!serverConnected || !serverUrl) return;
    const platform = button.dataset.platform;
    button.disabled = true; button.textContent = "Solicitando...";
    try {
      const response = await fetch(serverUrl + "/api/v1/sessions", {
        method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ platform, gameId: button.dataset.game, controlProfile: layouts[platform] })
      });
      if (!response.ok) throw new Error("A criação da sessão falhou (HTTP " + response.status + ").");
      const data = await response.json();
      if (!data.playerUrl) throw new Error("A API não retornou playerUrl.");
      const opened = window.open(data.playerUrl, "_blank", "noopener");
      if (!opened) window.location.href = data.playerUrl;
      button.textContent = "Sessão solicitada";
    } catch (error) {
      connectionMessage.textContent = error.message; button.textContent = "Tentar novamente"; button.disabled = false;
    }
  }
  launchButtons.forEach((button) => button.addEventListener("click", () => requestSession(button)));
  renderControls();
  setConnectionState(false, serverUrl ? "Endereço salvo. Clique em Testar conexão." : "Nenhum servidor configurado. Não coloque senhas ou chaves privadas neste campo.");
})();