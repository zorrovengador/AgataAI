const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

const pct = new Intl.NumberFormat("es-MX", {
  style: "percent",
  maximumFractionDigits: 1,
});

const state = {
  data: null,
  view: "variaciones",
  filters: {
    q: "",
    prioridad: "TODAS",
    estado: "TODOS",
    centro: "TODOS",
    sortKey: "variacionAbs",
    sortDir: "desc",
  },
  selectedId: null,
  excepcionesPicks: new Set(),
  solucionRevelada: false,
};

const els = {
  tabs: document.getElementById("tabs"),
  heroStats: document.getElementById("heroStats"),
  footerAviso: document.getElementById("footerAviso"),
  dialog: document.getElementById("detailDialog"),
  dialogTitle: document.getElementById("dialogTitle"),
  dialogContent: document.getElementById("dialogContent"),
  views: {
    variaciones: document.getElementById("view-variaciones"),
    clasificar: document.getElementById("view-clasificar"),
    excepciones: document.getElementById("view-excepciones"),
    catalogos: document.getElementById("view-catalogos"),
    instrucciones: document.getElementById("view-instrucciones"),
  },
};

function badgeClass(value) {
  const key = String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
  if (key.includes("critica")) return "critica";
  if (key.includes("alta")) return "alta";
  if (key.includes("seguimiento")) return "seguimiento";
  if (key.includes("usable")) return "usable";
  if (key.includes("pendiente")) return "pendiente";
  if (key.includes("escalar")) return "escalar";
  return "seguimiento";
}

function badge(value) {
  return `<span class="badge ${badgeClass(value)}">${escapeHtml(value)}</span>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function classifyReasons(row) {
  const reasons = [];
  const faltaDueno = /sin dueñ/i.test(row.dueno) || !row.dueno;
  const sinEvidencia = /sin evidencia/i.test(row.evidencia);
  const evidenciaParcial =
    /parcial|pendiente/i.test(row.evidencia) || /sin evidencia|parcial/i.test(row.observacion);

  if (faltaDueno) {
    reasons.push("Falta dueño → ESCALAR al responsable del proceso.");
  }
  if (sinEvidencia) {
    reasons.push("Evidencia ausente → PENDIENTE / no cerrar el caso.");
  } else if (evidenciaParcial) {
    reasons.push("Evidencia incompleta o parcial → no afirmar causa.");
  }
  if (row.estado === "Pendiente") {
    reasons.push("Estado Pendiente → requiere escalamiento, no avanzar a decisión.");
  } else if (row.estado === "En revisión") {
    reasons.push("Estado En revisión → requiere confirmación; no concluir causa.");
  } else if (row.estado === "Cerrado" && !faltaDueno && !sinEvidencia) {
    reasons.push("Estado Cerrado con campos completos → USABLE para revisión humana.");
  }

  let calidad = row.calidadSugerida;
  if (faltaDueno) calidad = "ESCALAR";
  else if (sinEvidencia || row.estado === "Pendiente" || row.estado === "En revisión")
    calidad = "PENDIENTE";
  else if (row.estado === "Cerrado") calidad = "USABLE";

  return { calidad, reasons };
}

function filteredRows() {
  const { q, prioridad, estado, centro, sortKey, sortDir } = state.filters;
  const query = q.trim().toLowerCase();
  let rows = state.data.variaciones.filter((row) => {
    if (prioridad !== "TODAS" && row.prioridad !== prioridad) return false;
    if (estado !== "TODOS" && row.estado !== estado) return false;
    if (centro !== "TODOS" && row.centroCosto !== centro) return false;
    if (!query) return true;
    const hay = [
      row.centroCosto,
      row.categoria,
      row.evidencia,
      row.dueno,
      row.observacion,
      row.prioridad,
      row.estado,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(query);
  });

  rows = [...rows].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === "number" && typeof bv === "number") {
      return sortDir === "asc" ? av - bv : bv - av;
    }
    return sortDir === "asc"
      ? String(av).localeCompare(String(bv), "es")
      : String(bv).localeCompare(String(av), "es");
  });
  return rows;
}

function setView(view) {
  state.view = view;
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.view === view);
  });
  Object.entries(els.views).forEach(([key, node]) => {
    const active = key === view;
    node.classList.toggle("is-active", active);
    node.hidden = !active;
  });
  renderActiveView();
}

function renderHeroStats() {
  const rows = state.data.variaciones;
  const criticas = rows.filter((r) => r.prioridad === "CRÍTICA").length;
  const pendientes = rows.filter((r) => r.estado !== "Cerrado").length;
  const absOver = rows
    .filter((r) => r.variacionAbs > 0)
    .reduce((sum, r) => sum + r.variacionAbs, 0);

  els.heroStats.innerHTML = `
    <div class="stat-row"><span class="stat-label">Filas del taller</span><span class="stat-value">${rows.length}</span></div>
    <div class="stat-row"><span class="stat-label">Prioridad crítica</span><span class="stat-value">${criticas}</span></div>
    <div class="stat-row"><span class="stat-label">Abiertas / en curso</span><span class="stat-value">${pendientes}</span></div>
    <div class="stat-row"><span class="stat-label">Sobrepresupuesto</span><span class="stat-value">${money.format(absOver)}</span></div>
  `;
}

function uniqueValues(key) {
  return [...new Set(state.data.variaciones.map((r) => r[key]))].sort((a, b) =>
    String(a).localeCompare(String(b), "es"),
  );
}

function renderChart(rows) {
  const top = [...rows]
    .sort((a, b) => Math.abs(b.variacionAbs) - Math.abs(a.variacionAbs))
    .slice(0, 8);
  const max = Math.max(...top.map((r) => Math.abs(r.variacionAbs)), 1);
  return `
    <div class="chart" aria-label="Top variaciones absolutas">
      ${top
        .map((r) => {
          const width = Math.max(6, (Math.abs(r.variacionAbs) / max) * 100);
          const neg = r.variacionAbs < 0;
          return `
            <div class="bar-row">
              <div class="bar-label" title="${escapeHtml(r.categoria)} / ${escapeHtml(r.centroCosto)}">${escapeHtml(r.categoria)}</div>
              <div class="bar-track"><div class="bar-fill ${neg ? "is-neg" : ""}" style="width:${width}%"></div></div>
              <div class="bar-value">${money.format(r.variacionAbs)} · ${pct.format(r.variacionPct)}</div>
            </div>`;
        })
        .join("")}
    </div>
  `;
}

function renderVariaciones() {
  const rows = filteredRows();
  const centros = uniqueValues("centroCosto");
  const prioridades = uniqueValues("prioridad");
  const estados = uniqueValues("estado");

  els.views.variaciones.innerHTML = `
    <div class="panel">
      <h2>Variaciones ${state.data.variaciones[0]?.periodo || ""}</h2>
      <p class="lede">Filtra, ordena y abre cada fila. No inventes causa cuando falte evidencia o dueño.</p>
      <div class="toolbar">
        <div class="field"><label for="q">Buscar</label><input id="q" type="search" placeholder="Categoría, dueño, evidencia…" value="${escapeHtml(state.filters.q)}" /></div>
        <div class="field"><label for="prioridad">Prioridad</label>
          <select id="prioridad">
            <option value="TODAS">Todas</option>
            ${prioridades.map((p) => `<option value="${escapeHtml(p)}" ${state.filters.prioridad === p ? "selected" : ""}>${escapeHtml(p)}</option>`).join("")}
          </select>
        </div>
        <div class="field"><label for="estado">Estado</label>
          <select id="estado">
            <option value="TODOS">Todos</option>
            ${estados.map((p) => `<option value="${escapeHtml(p)}" ${state.filters.estado === p ? "selected" : ""}>${escapeHtml(p)}</option>`).join("")}
          </select>
        </div>
        <div class="field"><label for="centro">Centro de costo</label>
          <select id="centro">
            <option value="TODOS">Todos</option>
            ${centros.map((p) => `<option value="${escapeHtml(p)}" ${state.filters.centro === p ? "selected" : ""}>${escapeHtml(p)}</option>`).join("")}
          </select>
        </div>
      </div>
      ${renderChart(rows)}
      <p class="muted">${rows.length} fila(s) visibles</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              ${[
                ["categoria", "Categoría"],
                ["centroCosto", "Centro"],
                ["presupuesto", "Presupuesto"],
                ["real", "Real"],
                ["variacionAbs", "Var. abs."],
                ["variacionPct", "Var. %"],
                ["prioridad", "Prioridad"],
                ["estado", "Estado"],
                ["dueno", "Dueño"],
              ]
                .map(
                  ([key, label]) =>
                    `<th data-sort="${key}">${label}${state.filters.sortKey === key ? (state.filters.sortDir === "asc" ? " ↑" : " ↓") : ""}</th>`,
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr data-id="${r.id}" class="${state.selectedId === r.id ? "is-selected" : ""}">
                <td>${escapeHtml(r.categoria)}</td>
                <td>${escapeHtml(r.centroCosto)}</td>
                <td class="num">${money.format(r.presupuesto)}</td>
                <td class="num">${money.format(r.real)}</td>
                <td class="num">${money.format(r.variacionAbs)}</td>
                <td class="num">${pct.format(r.variacionPct)}</td>
                <td>${badge(r.prioridad)}</td>
                <td>${escapeHtml(r.estado)}</td>
                <td>${escapeHtml(r.dueno)}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  els.views.variaciones.querySelector("#q").addEventListener("input", (e) => {
    state.filters.q = e.target.value;
    renderVariaciones();
  });
  ["prioridad", "estado", "centro"].forEach((id) => {
    els.views.variaciones.querySelector(`#${id}`).addEventListener("change", (e) => {
      state.filters[id] = e.target.value;
      renderVariaciones();
    });
  });
  els.views.variaciones.querySelectorAll("th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.dataset.sort;
      if (state.filters.sortKey === key) {
        state.filters.sortDir = state.filters.sortDir === "asc" ? "desc" : "asc";
      } else {
        state.filters.sortKey = key;
        state.filters.sortDir = key === "categoria" || key === "centroCosto" ? "asc" : "desc";
      }
      renderVariaciones();
    });
  });
  els.views.variaciones.querySelectorAll("tbody tr").forEach((tr) => {
    tr.addEventListener("click", () => openDetail(Number(tr.dataset.id)));
  });
}

function openDetail(id) {
  const row = state.data.variaciones.find((r) => r.id === id);
  if (!row) return;
  state.selectedId = id;
  const { calidad, reasons } = classifyReasons(row);
  els.dialogTitle.textContent = `${row.categoria} · ${row.centroCosto}`;
  els.dialogContent.innerHTML = `
    <div class="detail-grid">
      <div class="kv"><dt>Periodo</dt><dd>${escapeHtml(row.periodo)}</dd></div>
      <div class="kv"><dt>Prioridad</dt><dd>${badge(row.prioridad)}</dd></div>
      <div class="kv"><dt>Presupuesto</dt><dd class="num">${money.format(row.presupuesto)}</dd></div>
      <div class="kv"><dt>Real</dt><dd class="num">${money.format(row.real)}</dd></div>
      <div class="kv"><dt>Variación abs.</dt><dd class="num">${money.format(row.variacionAbs)}</dd></div>
      <div class="kv"><dt>Variación %</dt><dd class="num">${pct.format(row.variacionPct)}</dd></div>
      <div class="kv"><dt>Evidencia</dt><dd>${escapeHtml(row.evidencia)}</dd></div>
      <div class="kv"><dt>Dueño</dt><dd>${escapeHtml(row.dueno)}</dd></div>
      <div class="kv"><dt>Estado</dt><dd>${escapeHtml(row.estado)}</dd></div>
      <div class="kv"><dt>Calidad sugerida</dt><dd>${badge(calidad)}</dd></div>
    </div>
    <div class="kv" style="margin-top:0.85rem"><dt>Observación</dt><dd>${escapeHtml(row.observacion)}</dd></div>
    <div class="reason-box">
      <strong>Lectura controlada</strong>
      <ul>${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
    </div>
  `;
  els.dialog.showModal();
  renderActiveView();
}

function renderClasificar() {
  const rows = [...state.data.variaciones].sort(
    (a, b) => Math.abs(b.variacionAbs) - Math.abs(a.variacionAbs),
  );
  const selected =
    rows.find((r) => r.id === state.selectedId) || rows[0];
  state.selectedId = selected.id;
  const { calidad, reasons } = classifyReasons(selected);

  els.views.clasificar.innerHTML = `
    <div class="split">
      <div class="panel">
        <h2>Taller 2 · Clasificar filas</h2>
        <p class="lede">USABLE, PENDIENTE o ESCALAR según dueño, evidencia y estado.</p>
        <div class="list">
          ${rows
            .map((r) => {
              const c = classifyReasons(r).calidad;
              return `
              <button type="button" class="list-item ${r.id === selected.id ? "is-active" : ""}" data-id="${r.id}">
                <h3>${escapeHtml(r.categoria)} <span class="muted">· ${escapeHtml(r.centroCosto)}</span></h3>
                <p>${money.format(r.variacionAbs)} · ${pct.format(r.variacionPct)} · ${badge(c)}</p>
              </button>`;
            })
            .join("")}
        </div>
      </div>
      <div class="panel">
        <h2>${escapeHtml(selected.categoria)}</h2>
        <p class="lede">${escapeHtml(selected.centroCosto)} · ${escapeHtml(selected.periodo)}</p>
        <div class="detail-grid">
          <div class="kv"><dt>Dueño</dt><dd>${escapeHtml(selected.dueno)}</dd></div>
          <div class="kv"><dt>Estado</dt><dd>${escapeHtml(selected.estado)}</dd></div>
          <div class="kv"><dt>Evidencia</dt><dd>${escapeHtml(selected.evidencia)}</dd></div>
          <div class="kv"><dt>Observación</dt><dd>${escapeHtml(selected.observacion)}</dd></div>
        </div>
        <div class="reason-box">
          <div>Clasificación: ${badge(calidad)}</div>
          <ul>${reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
          <p class="muted" style="margin:0.7rem 0 0">Regla: no inferir causa, dueño ni evidencia cuando el dato no existe.</p>
        </div>
      </div>
    </div>
  `;

  els.views.clasificar.querySelectorAll(".list-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedId = Number(btn.dataset.id);
      renderClasificar();
    });
  });
}

function candidateExceptions() {
  const { umbrales } = state.data;
  return state.data.variaciones
    .filter((r) => {
      const abs = Math.abs(r.variacionAbs);
      const p = Math.abs(r.variacionPct);
      return (
        abs >= umbrales.altaImporte ||
        p >= umbrales.altaPct ||
        r.prioridad === "CRÍTICA" ||
        r.prioridad === "ALTA"
      );
    })
    .sort((a, b) => Math.abs(b.variacionAbs) - Math.abs(a.variacionAbs));
}

function renderExcepciones() {
  const candidates = candidateExceptions();
  const picks = [...state.excepcionesPicks]
    .map((id) => state.data.variaciones.find((r) => r.id === id))
    .filter(Boolean);

  els.views.excepciones.innerHTML = `
    <div class="panel">
      <h2>Taller 3 · Excepciones</h2>
      <p class="lede">Prioriza CRÍTICA si ≥ $100,000 o ≥ 25%; ALTA si ≥ $50,000 o ≥ 10%. Elige hasta 5 y documenta evidencia, pregunta, dueño y acción.</p>
      <div class="check-grid">
        ${candidates
          .map((r) => {
            const checked = state.excepcionesPicks.has(r.id);
            const disabled = !checked && state.excepcionesPicks.size >= 5;
            return `
              <label class="check-item">
                <input type="checkbox" data-id="${r.id}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
                <div>
                  <strong>${escapeHtml(r.categoria)} / ${escapeHtml(r.centroCosto)}</strong>
                  <div class="muted">${money.format(r.variacionAbs)} · ${pct.format(r.variacionPct)} · ${badge(r.prioridad)}</div>
                  <div style="margin-top:0.35rem">Evidencia: ${escapeHtml(r.evidencia)}</div>
                  <div>Dueño: ${escapeHtml(r.dueno)} · Estado: ${escapeHtml(r.estado)}</div>
                  <div class="muted">Pregunta abierta sugerida: ¿qué falta validar antes de afirmar una causa?</div>
                </div>
              </label>`;
          })
          .join("")}
      </div>
      <div class="reveal-panel">
        <p><strong>Seleccionadas:</strong> ${picks.length} / 5</p>
        <div class="hero-actions">
          <button type="button" class="btn ghost" id="clearPicks">Limpiar selección</button>
          <button type="button" class="btn primary" id="toggleSolucion">${state.solucionRevelada ? "Ocultar solución esperada" : "Revelar solución esperada"}</button>
        </div>
        ${
          state.solucionRevelada
            ? `<div class="table-wrap" style="margin-top:1rem">
                <table>
                  <thead><tr><th>Excepción</th><th>Var. abs.</th><th>Var. %</th><th>Prioridad</th><th>Hallazgo</th><th>Pregunta</th><th>Acción</th><th>Criterio</th></tr></thead>
                  <tbody>
                    ${state.data.solucionEsperada
                      .map(
                        (s) => `<tr>
                          <td>${escapeHtml(s.excepcion)}</td>
                          <td class="num">${money.format(s.variacionAbs)}</td>
                          <td class="num">${pct.format(s.variacionPct)}</td>
                          <td>${badge(s.prioridad)}</td>
                          <td>${escapeHtml(s.hallazgo)}</td>
                          <td>${escapeHtml(s.pregunta)}</td>
                          <td>${escapeHtml(s.accion)}</td>
                          <td>${escapeHtml(s.criterio)}</td>
                        </tr>`,
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
              <p class="muted" style="margin-top:0.75rem">Consulta la solución sólo después de revisión de pares.</p>`
            : `<p class="muted" style="margin-top:0.75rem">La pestaña Solucion_esperada permanece oculta hasta que la reveles.</p>`
        }
      </div>
    </div>
  `;

  els.views.excepciones.querySelectorAll("input[type=checkbox]").forEach((input) => {
    input.addEventListener("change", () => {
      const id = Number(input.dataset.id);
      if (input.checked) state.excepcionesPicks.add(id);
      else state.excepcionesPicks.delete(id);
      renderExcepciones();
    });
  });
  els.views.excepciones.querySelector("#clearPicks").addEventListener("click", () => {
    state.excepcionesPicks.clear();
    renderExcepciones();
  });
  els.views.excepciones.querySelector("#toggleSolucion").addEventListener("click", () => {
    state.solucionRevelada = !state.solucionRevelada;
    renderExcepciones();
  });
}

function renderCatalogos() {
  els.views.catalogos.innerHTML = `
    <div class="panel">
      <h2>Catálogos y umbrales</h2>
      <p class="lede">Reglas del workbook para priorizar y clasificar calidad de dato.</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Catálogo</th><th>Valor</th><th>Uso</th><th>Regla</th></tr></thead>
          <tbody>
            ${state.data.catalogos
              .map((c) => {
                let valor = c.valor;
                if (typeof valor === "number") {
                  valor =
                    c.catalogo.toLowerCase().includes("porcentaje") || valor <= 1
                      ? pct.format(valor)
                      : money.format(valor);
                }
                return `<tr>
                  <td>${escapeHtml(c.catalogo)}</td>
                  <td>${escapeHtml(valor)}</td>
                  <td>${escapeHtml(c.uso)}</td>
                  <td>${escapeHtml(c.regla)}</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderInstrucciones() {
  els.views.instrucciones.innerHTML = `
    <div class="panel">
      <h2>Instrucciones del taller</h2>
      <p class="lede">${escapeHtml(state.data.meta.subtitle)}</p>
      <div class="list">
        ${state.data.instrucciones
          .map(
            (item) => `
          <div class="list-item" style="cursor:default">
            <h3>${escapeHtml(item.label)}</h3>
            <p>${escapeHtml(item.text)}</p>
          </div>`,
          )
          .join("")}
      </div>
      <div class="hero-actions" style="margin-top:1rem">
        <a class="btn ghost" href="${escapeHtml(state.data.meta.sheetUrl)}" target="_blank" rel="noreferrer">Abrir Google Sheet</a>
      </div>
    </div>
  `;
}

function renderActiveView() {
  if (state.view === "variaciones") renderVariaciones();
  if (state.view === "clasificar") renderClasificar();
  if (state.view === "excepciones") renderExcepciones();
  if (state.view === "catalogos") renderCatalogos();
  if (state.view === "instrucciones") renderInstrucciones();
}

function bindGlobal() {
  els.tabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    setView(btn.dataset.view);
  });
  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.jump));
  });
}

async function boot() {
  const res = await fetch("/workbook.json");
  if (!res.ok) throw new Error("No se pudo cargar workbook.json");
  state.data = await res.json();
  els.footerAviso.textContent = state.data.meta.aviso;
  renderHeroStats();
  bindGlobal();
  setView("variaciones");
}

boot().catch((err) => {
  document.body.insertAdjacentHTML(
    "beforeend",
    `<p style="position:relative;z-index:2;padding:2rem;color:#9b2c2c">Error: ${escapeHtml(err.message)}</p>`,
  );
});
