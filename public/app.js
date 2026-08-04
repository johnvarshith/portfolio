// Global App State
let appManifest = null;
let simulatedDb = {};
let currentRole = 'guest';
let currentPagePath = '';
let apiLogs = [];
let evaluationResults = [];

// DOM Elements
const apiKeyInput = document.getElementById('apiKeyInput');
const compileBtn = document.getElementById('compileBtn');
const promptInput = document.getElementById('promptInput');
const consoleLogs = document.getElementById('consoleLogs');
const jsonOutputCode = document.getElementById('jsonOutputCode');
const appCanvas = document.getElementById('appCanvas');
const browserUrl = document.getElementById('browserUrl');
const roleSelect = document.getElementById('roleSelect');
const dbInspectorContent = document.getElementById('dbInspectorContent');
const networkLogs = document.getElementById('networkLogs');
const runEvalBtn = document.getElementById('runEvalBtn');
const evalMetrics = document.getElementById('evalMetrics');
const evalTableBody = document.getElementById('evalTableBody');
const copyJsonBtn = document.getElementById('copyJsonBtn');

// 20 test cases dataset for the frontend table initialization
const testCases = [
  { id: "prod-crm", name: "CRM with Premium Gating", type: "product" },
  { id: "prod-ecommerce", name: "E-Commerce Supplier Portal", type: "product" },
  { id: "prod-task-manager", name: "Task Manager (Trello-like)", type: "product" },
  { id: "prod-healthcare", name: "Patient Health Portal", type: "product" },
  { id: "prod-school", name: "School Grade System", type: "product" },
  { id: "prod-fitness", name: "Fitness Coach & Tracker", type: "product" },
  { id: "prod-event-tickets", name: "Event Ticketing Platform", type: "product" },
  { id: "prod-saas-billing", name: "SaaS Team Portal", type: "product" },
  { id: "prod-real-estate", name: "Real Estate Agent Portal", type: "product" },
  { id: "prod-support-helpdesk", name: "Customer Support Tickets", type: "product" },
  { id: "edge-vague", name: "Extremely Vague Prompt", type: "edge" },
  { id: "edge-conflicting-auth", name: "Conflicting Auth Roles", type: "edge" },
  { id: "edge-incomplete-flow", name: "Incomplete Setup", type: "edge" },
  { id: "edge-ambiguous-roles", name: "Ambiguous Role Names", type: "edge" },
  { id: "edge-deep-nesting", name: "Excessive Nested Relations", type: "edge" },
  { id: "edge-no-db", name: "No Database Gating", type: "edge" },
  { id: "edge-logic-loop", name: "Circular Dependency Logic", type: "edge" },
  { id: "edge-overconstrained-ui", name: "Overconstrained UI Gating", type: "edge" },
  { id: "edge-no-keys-db", name: "Table Without Primary Keys", type: "edge" },
  { id: "edge-contradictory-gating", name: "Contradictory Gating Limits", type: "edge" }
];

// Initialize UI
document.addEventListener('DOMContentLoaded', () => {
  // Load API Key from localStorage
  const savedKey = localStorage.getItem('nvidia_api_key');
  if (savedKey) {
    apiKeyInput.value = savedKey;
  }

  // Setup tab listeners
  setupTabs();
  
  // Render initial evaluation cases table
  renderInitialEvalTable();

  // Bind Event Listeners
  apiKeyInput.addEventListener('input', (e) => {
    localStorage.setItem('nvidia_api_key', e.target.value.trim());
  });

  compileBtn.addEventListener('click', handleCompilation);
  runEvalBtn.addEventListener('click', handleEvaluation);
  roleSelect.addEventListener('change', handleRoleChange);
  
  document.getElementById('clearConsoleBtn').addEventListener('click', () => {
    consoleLogs.innerHTML = '<span class="log-info">> Console cleared.</span>';
  });

  document.getElementById('clearNetworkLogsBtn').addEventListener('click', () => {
    networkLogs.innerHTML = '<div class="net-log-placeholder">Network logs cleared. Ready.</div>';
    apiLogs = [];
  });

  copyJsonBtn.addEventListener('click', () => {
    if (jsonOutputCode.value) {
      navigator.clipboard.writeText(jsonOutputCode.value);
      const prevText = copyJsonBtn.innerHTML;
      copyJsonBtn.innerHTML = '<i data-lucide="check"></i> Copied!';
      lucide.createIcons();
      setTimeout(() => {
        copyJsonBtn.innerHTML = prevText;
        lucide.createIcons();
      }, 2000);
    }
  });
});

// Setup Tabs Navigation
function setupTabs() {
  document.querySelectorAll('.panel-tabs').forEach(tabContainer => {
    tabContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      
      const tabId = btn.dataset.tab;
      
      // Deactivate other tabs in this container
      tabContainer.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Toggle panes
      const parentPanel = tabContainer.closest('.panel');
      parentPanel.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
      });
      document.getElementById(tabId).classList.add('active');
    });
  });
}

// Render Initial Test Cases
function renderInitialEvalTable() {
  evalTableBody.innerHTML = '';
  testCases.forEach(tc => {
    const tr = document.createElement('tr');
    tr.id = `eval-row-${tc.id}`;
    tr.innerHTML = `
      <td><strong>${tc.name}</strong></td>
      <td><span class="eval-tag ${tc.type}">${tc.type}</span></td>
      <td class="eval-status pending"><i data-lucide="minus"></i> Idle</td>
      <td>-</td>
      <td>-</td>
    `;
    evalTableBody.appendChild(tr);
  });
  lucide.createIcons();
}

// LOGGING HELPERS
function addConsoleLog(message, type = 'info') {
  const span = document.createElement('span');
  span.className = `log-${type}`;
  span.innerText = `> [${new Date().toLocaleTimeString()}] ${message}`;
  consoleLogs.appendChild(span);
  consoleLogs.scrollTop = consoleLogs.scrollHeight;
}

function updateStepUI(stepId, status) {
  const stepEl = document.getElementById(stepId);
  if (!stepEl) return;
  
  stepEl.className = `step ${status}`;
  const iconEl = stepEl.querySelector('.step-status');
  
  if (status === 'active') {
    iconEl.innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i>';
  } else if (status === 'completed') {
    iconEl.innerHTML = '<i data-lucide="check"></i>';
  } else if (status === 'failed') {
    iconEl.innerHTML = '<i data-lucide="x"></i>';
  } else {
    iconEl.innerHTML = '<i data-lucide="circle"></i>';
  }
  lucide.createIcons();
}

// COMPILATION HANDLER
async function handleCompilation() {
  const prompt = promptInput.value.trim();
  const apiKey = apiKeyInput.value.trim();

  if (!prompt) {
    alert("Please enter your application requirements prompt.");
    return;
  }
  if (!apiKey) {
    alert("Please supply an NVIDIA NIM API Key to run the compilation pipeline.");
    return;
  }

  // Reset steps
  updateStepUI('step-extraction', '');
  updateStepUI('step-design', '');
  updateStepUI('step-schema', '');
  updateStepUI('step-refinement', '');
  
  // Clear preview and console
  consoleLogs.innerHTML = '';
  appCanvas.innerHTML = `
    <div class="canvas-empty-state">
      <i data-lucide="loader-2" class="empty-icon animate-spin"></i>
      <h3>Compiling Application...</h3>
      <p>Executing multi-stage translation and semantic alignment checks.</p>
    </div>
  `;
  lucide.createIcons();

  addConsoleLog("Starting compilation pipeline...", "stage");
  
  // Step 1: Extraction Active
  updateStepUI('step-extraction', 'active');
  addConsoleLog("Invoking Stage 1: Intent Extraction...", "info");

  try {
    const compileMode = document.querySelector('input[name="compileMode"]:checked')?.value || 'new';
    const existingManifest = (compileMode === 'update' && appManifest) ? appManifest : null;

    if (existingManifest) {
      addConsoleLog("Incremental update mode active. Merging changes with active manifest...", "warn");
    }

    const res = await fetch('/api/compile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-nvidia-api-key': apiKey
      },
      body: JSON.stringify({ prompt, existingManifest })
    });

    const data = await responseToJson(res);
    
    if (!res.ok || !data.success) {
      updateStepUI('step-extraction', 'failed');
      addConsoleLog(`Pipeline compilation failed: ${data.error || JSON.stringify(data.errors)}`, "error");
      renderErrorCanvas(data.error || "Schema Generation or Validation Failure", data.errors);
      return;
    }

    // Animate stage completions for developer review
    const extractionStage = data.stages.find(s => s.name === "Intent Extraction");
    addConsoleLog(`Intent extracted in ${extractionStage.latency}ms. Name: "${extractionStage.output.appName}"`, "success");
    updateStepUI('step-extraction', 'completed');

    // Step 2: System Design
    updateStepUI('step-design', 'active');
    addConsoleLog("Invoking Stage 2: System Design Layer...", "info");
    const designStage = data.stages.find(s => s.name === "System Design");
    addConsoleLog(`System Architecture Designed in ${designStage.latency}ms. Created ${designStage.output.database.tables.length} tables, ${designStage.output.api.endpoints.length} APIs.`, "success");
    updateStepUI('step-design', 'completed');

    // Step 3: Schema Generation
    updateStepUI('step-schema', 'active');
    addConsoleLog("Invoking Stage 3: Schema Generation...", "info");
    const schemaStage = data.stages.find(s => s.name === "Schema Generation");
    addConsoleLog(`Strict Schema Specifications generated in ${schemaStage.latency}ms.`, "success");
    updateStepUI('step-schema', 'completed');

    // Step 4: Refinement / Alignment
    updateStepUI('step-refinement', 'active');
    addConsoleLog("Invoking Stage 4: Refinement and semantic checks...", "info");
    
    if (data.retries > 0) {
      addConsoleLog(`Validation warnings found! Triggering Auto-Repair Engine (${data.retries} repairs made).`, "warn");
      data.stages.forEach(s => {
        if (s.name.includes("Auto-Repair Loop")) {
          addConsoleLog(`Repair loop resolved consistency errors in ${s.latency}ms.`, "success");
        }
      });
    } else {
      addConsoleLog("Semantic validation succeeded with zero inconsistencies.", "success");
    }
    updateStepUI('step-refinement', 'completed');

    addConsoleLog("App compiled successfully! Injecting runtime AST...", "stage");
    
    // Save Manifest
    appManifest = data.manifest;
    jsonOutputCode.value = JSON.stringify(appManifest, null, 2);
    
    // Enable Iterative Compilation selector
    const modeUpdate = document.getElementById('modeUpdate');
    const updateModeLabel = document.getElementById('updateModeLabel');
    if (modeUpdate && updateModeLabel) {
      modeUpdate.disabled = false;
      modeUpdate.style.cursor = 'pointer';
      updateModeLabel.style.cursor = 'pointer';
      updateModeLabel.style.opacity = '1';
      updateModeLabel.style.color = 'var(--text-main)';
      updateModeLabel.title = "Apply new prompt additions onto the current app manifest.";
    }

    // Initialize Simulated Runtime
    initializeSimulationRuntime(appManifest);

  } catch (error) {
    addConsoleLog(`System compilation error: ${error.message}`, "error");
    updateStepUI('step-extraction', 'failed');
    renderErrorCanvas(error.message);
  }
}

async function responseToJson(res) {
  try {
    return await res.json();
  } catch (e) {
    const txt = await res.text();
    return { success: false, error: `Invalid response format: ${txt}` };
  }
}

function renderErrorCanvas(mainError, details = []) {
  appCanvas.innerHTML = `
    <div class="canvas-empty-state" style="color: #ef4444;">
      <i data-lucide="alert-triangle" class="empty-icon" style="color: #ef4444;"></i>
      <h3>Compilation Failed</h3>
      <p style="color: #ef4444; font-weight: 600;">${mainError}</p>
      ${details.length > 0 ? `
        <div style="text-align: left; background: #fee2e2; color: #991b1b; padding: 12px; border-radius: 8px; font-size: 11px; margin-top: 15px; width: 100%; max-height: 180px; overflow-y: auto; font-family: monospace;">
          ${details.map(d => `• [${d.layer}] ${d.code}: ${d.message} (Target: ${d.target})`).join('<br>')}
        </div>
      ` : ''}
    </div>
  `;
  lucide.createIcons();
}

// SIMULATOR RUNTIME ENGINE
function initializeSimulationRuntime(manifest) {
  // 1. Setup simulated DB tables & seed data (preserving existing tables and rows)
  const oldDb = { ...simulatedDb };
  simulatedDb = {};
  manifest.database.tables.forEach(table => {
    if (oldDb[table.name]) {
      simulatedDb[table.name] = oldDb[table.name];
      
      // Ensure any new fields have fallback empty values for existing rows
      simulatedDb[table.name].forEach(row => {
        table.fields.forEach(f => {
          if (row[f.name] === undefined) {
            row[f.name] = f.primary ? `id-${Date.now()}` : "";
          }
        });
      });
    } else {
      simulatedDb[table.name] = [];
      
      // Seed basic initial records so pages aren't completely blank
      if (table.name === 'contacts') {
        simulatedDb[table.name] = [
          { id: "c1", name: "Alice Vance", email: "alice@acme.corp", phone: "555-0199" },
          { id: "c2", name: "Bob Miller", email: "bob@miller.dev", phone: "555-0211" }
        ];
      } else if (table.name === 'products' || table.name === 'inventory') {
        simulatedDb[table.name] = [
          { id: "p1", name: "Industrial Widget", price: 29.99, quantity: 150 },
          { id: "p2", name: "Premium Connector", price: 4.99, quantity: 500 }
        ];
      } else if (table.name === 'tasks') {
        simulatedDb[table.name] = [
          { id: "t1", title: "Design Landing Page", status: "In Progress" },
          { id: "t2", title: "Write API Tests", status: "Completed" }
        ];
      } else {
        // General seeding: create one mock row with appropriate types
        const mockRow = { id: "seed-1" };
        table.fields.forEach(f => {
          if (f.primary) return;
          if (f.type === 'number') mockRow[f.name] = 10;
          else if (f.type === 'boolean') mockRow[f.name] = true;
          else mockRow[f.name] = "Mock Data";
        });
        simulatedDb[table.name].push(mockRow);
      }
    }
  });

  // 2. Setup Role Selector dropdown
  roleSelect.innerHTML = '';
  manifest.auth.roles.forEach(role => {
    const opt = document.createElement('option');
    opt.value = role;
    opt.innerText = role.toUpperCase();
    roleSelect.appendChild(opt);
  });
  
  // Set default role (prefer 'user' or 'admin' or first available role)
  currentRole = manifest.auth.roles.includes('admin') ? 'admin' : manifest.auth.roles[0];
  roleSelect.value = currentRole;

  // Clear Network Logs
  networkLogs.innerHTML = '<div class="net-log-placeholder">Simulation Runtime initialized. Network logs will record requests.</div>';
  apiLogs = [];

  // Refresh DB Inspector
  refreshDatabaseInspector();

  // Set default page
  currentPagePath = manifest.ui.pages[0].path;
  navigateSimPage(currentPagePath);
}

function handleRoleChange(e) {
  currentRole = e.target.value;
  addNetworkLog('SYSTEM', 'ROLE_SWITCH', `User switched active simulation role to '${currentRole}'`, 'success', 200);
  navigateSimPage(currentPagePath);
}

// Simulated Client network calls (MOCK HTTP Client)
function addNetworkLog(method, url, details, status = 'success', statusCode = 200) {
  const div = document.createElement('div');
  div.className = `net-item ${method.toLowerCase()} ${status}`;
  div.innerHTML = `
    <span class="net-method">${method}</span>
    <span class="net-status">${statusCode}</span>
    <span class="net-url" style="color: #e2e8f0;">${url}</span>
    <span class="net-details" style="color: #94a3b8; font-style: italic;">${details}</span>
  `;
  networkLogs.appendChild(div);
  networkLogs.scrollTop = networkLogs.scrollHeight;
}

// SIMULATED ENDPOINT ROUTING
function mockFetchAPI(method, url, requestBody = null) {
  if (!appManifest) return { status: 500, error: "Runtime uninitialized" };

  // Strip query parameters
  const cleanUrl = url.split('?')[0];
  const queryParams = new URLSearchParams(url.split('?')[1] || '');

  // Find API Endpoint config
  const endpoint = appManifest.api.endpoints.find(e => e.path === cleanUrl && e.method === method);
  if (!endpoint) {
    addNetworkLog(method, url, `404 Not Found - No API defined for this route`, 'failed', 404);
    return { status: 404, error: `Route ${method} ${cleanUrl} not found.` };
  }

  // Check Auth Gate
  if (endpoint.authRequired) {
    if (!endpoint.allowedRoles.includes(currentRole)) {
      addNetworkLog(method, url, `Blocked: Role '${currentRole}' lacks permission. Gates: [${endpoint.allowedRoles.join(', ')}]`, 'blocked', 403);
      return { status: 403, error: "Access Gated: Unauthorized role." };
    }
  }

  // Run Custom Business Logic Conditions before DB Execution
  if (Array.isArray(appManifest.businessLogic)) {
    for (const rule of appManifest.businessLogic) {
      if (rule.trigger === 'API_CALL' && rule.target === cleanUrl && method === 'POST') {
        // Compile trigger check contexts (db state counts, request payloads, user session)
        const targetTable = endpoint.dbOperation?.table;
        const currentCount = simulatedDb[targetTable]?.length || 0;
        
        // Evaluate simulated conditions: e.g. count >= 5 && role != 'premium'
        if (rule.condition.includes('count') && rule.condition.includes('premium')) {
          if (currentCount >= 5 && currentRole !== 'premium' && currentRole !== 'admin') {
            addNetworkLog(method, url, `Blocked by Business Logic: "${rule.name}" triggered.`, 'blocked', 400);
            return { status: 400, error: rule.errorMessage || "Condition blocked by application logic." };
          }
        }
        
        // Custom simple logic for school dashboard or tasks limit
        if (rule.condition.includes('limit') || rule.condition.includes('max')) {
          // Check limits matching rules
          if (currentCount >= 20 && currentRole !== 'premium') {
            addNetworkLog(method, url, `Blocked: Max items reached.`, 'blocked', 400);
            return { status: 400, error: "Maximum tasks limit reached on free tier." };
          }
        }
      }
    }
  }

  // Execute Mock DB Operations
  const op = endpoint.dbOperation;
  if (!op || !op.table) {
    addNetworkLog(method, url, `Executed successfully (No database mutations).`, 'success', 200);
    return { status: 200, data: { status: "OK" } };
  }

  const table = op.table;
  if (!simulatedDb[table]) {
    simulatedDb[table] = [];
  }

  if (op.type === 'read') {
    let results = [...simulatedDb[table]];
    
    // Mock basic query filters
    if (queryParams.has('id')) {
      results = results.filter(row => row.id === queryParams.get('id'));
    }

    addNetworkLog(method, url, `Fetched ${results.length} rows from database table '${table}'`, 'success', 200);
    return { status: 200, data: results };
  } 
  
  if (op.type === 'create') {
    if (!requestBody) {
      return { status: 400, error: "Missing POST request body payload" };
    }

    // Insert row
    const newRow = { id: `id-${Date.now()}`, ...requestBody };
    simulatedDb[table].push(newRow);

    addNetworkLog(method, url, `Created new row in table '${table}'. Payload: ${JSON.stringify(requestBody)}`, 'success', 201);
    refreshDatabaseInspector();
    return { status: 201, data: newRow };
  }

  if (op.type === 'delete') {
    const idToDelete = queryParams.get('id');
    if (!idToDelete) {
      return { status: 400, error: "Missing delete query parameter ?id=..." };
    }

    const prevCount = simulatedDb[table].length;
    simulatedDb[table] = simulatedDb[table].filter(row => row.id !== idToDelete);
    
    if (simulatedDb[table].length < prevCount) {
      addNetworkLog(method, url, `Deleted row with ID ${idToDelete} from table '${table}'`, 'success', 200);
      refreshDatabaseInspector();
      return { status: 200, data: { success: true } };
    } else {
      addNetworkLog(method, url, `Delete failed: row with ID ${idToDelete} not found in table '${table}'`, 'failed', 404);
      return { status: 404, error: "Row not found." };
    }
  }

  return { status: 200, data: { ok: true } };
}

// RENDERING SIMULATED PAGE VIEWS
function navigateSimPage(path) {
  if (!appManifest) return;
  currentPagePath = path;
  browserUrl.innerText = `https://sandbox.app${path}`;

  // Find page config
  const page = appManifest.ui.pages.find(p => p.path === path);
  if (!page) {
    renderGatedCanvas("404 Page Not Found", "The requested path does not exist in the client UI routes.");
    return;
  }

  // Check UI Access Gating
  if (Array.isArray(page.allowedRoles) && !page.allowedRoles.includes(currentRole)) {
    addNetworkLog('GET', path, `Gated: Role '${currentRole}' cannot access page '${page.name}'`, 'blocked', 403);
    renderGatedCanvas("Security Gated Screen", `Access restricted. Your current role is '${currentRole.toUpperCase()}', but this page is restricted to: [${page.allowedRoles.map(r => r.toUpperCase()).join(', ')}].`);
    return;
  }

  addNetworkLog('GET', path, `Loaded page UI layout structure: '${page.name}'`, 'success', 200);

  // Render Page Layout structure
  appCanvas.innerHTML = '';
  
  const layoutWrapper = document.createElement('div');
  layoutWrapper.className = 'sim-app-layout';

  // Sidebar Layout
  if (page.layout === 'sidebar') {
    const sidebar = document.createElement('aside');
    sidebar.className = 'sim-sidebar';
    sidebar.innerHTML = `<div class="sim-app-title">${appManifest.appName}</div>`;
    
    const nav = document.createElement('ul');
    nav.className = 'sim-nav-list';
    
    appManifest.ui.pages.forEach(p => {
      // Only render menu link if the current role is allowed to open it
      if (!p.allowedRoles || p.allowedRoles.includes(currentRole)) {
        const li = document.createElement('li');
        li.className = `sim-nav-item ${p.path === path ? 'active' : ''}`;
        li.innerHTML = `<a href="#" onclick="event.preventDefault(); window.navigateSimPage('${p.path}')">${p.name}</a>`;
        nav.appendChild(li);
      }
    });

    sidebar.appendChild(nav);
    layoutWrapper.appendChild(sidebar);
  }

  // Main area
  const main = document.createElement('main');
  main.className = 'sim-main';
  main.innerHTML = `
    <div class="sim-page-header">
      <h2>${page.name}</h2>
      <span style="font-size: 11px; background: #e2e8f0; color: #475569; padding: 4px 8px; border-radius: 4px; font-weight: 600;">
        Role: ${currentRole.toUpperCase()}
      </span>
    </div>
  `;

  // Render components grid
  const componentsGrid = document.createElement('div');
  componentsGrid.className = 'sim-grid';

  if (Array.isArray(page.components)) {
    page.components.forEach(comp => {
      const card = document.createElement('div');
      card.className = 'sim-card';
      
      const cardTitle = document.createElement('div');
      cardTitle.className = 'sim-card-title';
      cardTitle.innerText = comp.title;
      card.appendChild(cardTitle);

      // Render actual component templates based on manifest type
      if (comp.type === 'table') {
        renderSimTable(comp, card);
      } else if (comp.type === 'form') {
        renderSimForm(comp, card);
      } else if (comp.type === 'chart' || comp.type === 'analytics') {
        renderSimChart(comp, card);
      } else if (comp.type === 'stat' || comp.type === 'stats') {
        renderSimStat(comp, card);
      } else {
        card.innerHTML += `<p style="font-size: 13px; color: #64748b;">${comp.description || 'Text dashboard element placeholder'}</p>`;
      }

      componentsGrid.appendChild(card);
    });
  }

  main.appendChild(componentsGrid);
  layoutWrapper.appendChild(main);
  appCanvas.appendChild(layoutWrapper);
}

// Bind to window for sidebar click handlers
window.navigateSimPage = navigateSimPage;

function renderGatedCanvas(title, description) {
  appCanvas.innerHTML = `
    <div class="sim-gated-state">
      <i data-lucide="shield-alert" class="sim-gated-icon"></i>
      <h3>${title}</h3>
      <p style="font-size: 13px; max-width: 320px; line-height: 1.5; margin-top: 6px;">${description}</p>
      <button class="sim-btn" style="margin-top: 15px;" onclick="window.navigateSimPage('${appManifest.ui.pages[0].path}')">Back to Home</button>
    </div>
  `;
  lucide.createIcons();
}

// RENDER DYNAMIC COMPONENTS
function renderSimTable(comp, container) {
  const tableContainer = document.createElement('div');
  tableContainer.className = 'sim-table-container';

  // Perform mock API fetch to populate table rows
  const response = mockFetchAPI('GET', comp.dataSource);
  const rows = response.status === 200 ? response.data : [];

  if (rows.length === 0) {
    tableContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: #94a3b8; font-size: 12px;">No records found.</div>';
    container.appendChild(tableContainer);
    return;
  }

  const table = document.createElement('table');
  table.className = 'sim-table';

  // Th headers
  const columns = comp.columns || Object.keys(rows[0]).filter(k => k !== 'id');
  let thead = '<tr>';
  columns.forEach(col => {
    thead += `<th>${col.toUpperCase()}</th>`;
  });
  thead += '<th style="text-align: right;">ACTIONS</th></tr>';
  table.innerHTML += `<thead>${thead}</thead>`;

  // Tbody rows
  const tbody = document.createElement('tbody');
  rows.forEach(row => {
    let tr = '<tr>';
    columns.forEach(col => {
      tr += `<td>${row[col] !== undefined ? row[col] : '-'}</td>`;
    });
    
    // Append Delete action if matching delete API is configured
    tr += `
      <td style="text-align: right;">
        <button class="sim-btn sim-btn-danger" style="padding: 2px 6px; font-size: 10px; border-radius: 4px;" onclick="window.deleteSimRow('${comp.dataSource}', '${row.id}')">
          Delete
        </button>
      </td>
    </tr>`;
    tbody.innerHTML += tr;
  });

  table.appendChild(tbody);
  tableContainer.appendChild(table);
  container.appendChild(tableContainer);
}

// Window handler for delete table button trigger
window.deleteSimRow = (dataSource, id) => {
  if (confirm("Are you sure you want to delete this record?")) {
    const res = mockFetchAPI('DELETE', `${dataSource}?id=${id}`);
    if (res.status === 200) {
      navigateSimPage(currentPagePath);
    } else {
      alert(`Delete Gated: ${res.error}`);
    }
  }
};

function renderSimForm(comp, container) {
  const form = document.createElement('form');
  form.className = 'sim-form';
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Compile form input fields
    const formData = {};
    const inputFields = comp.fields || [];
    let isValid = true;
    
    inputFields.forEach(f => {
      const inputEl = form.querySelector(`[name="${f.name}"]`);
      if (inputEl) {
        if (inputEl.value.trim() === '') {
          alert(`${f.label || f.name} is required.`);
          isValid = false;
          return;
        }
        formData[f.name] = inputEl.type === 'number' ? Number(inputEl.value) : inputEl.value;
      }
    });

    if (!isValid) return;

    // Find submit action path
    const submitAction = comp.actions?.find(a => a.actionType === 'submit');
    const targetUrl = submitAction ? submitAction.target : comp.dataSource; // fallback

    const response = mockFetchAPI('POST', targetUrl, formData);
    if (response.status === 201) {
      form.reset();
      // Reload page to display new database state
      navigateSimPage(currentPagePath);
    } else {
      alert(`Form Submission Gated: ${response.error}`);
    }
  });

  const fields = comp.fields || [];
  fields.forEach(f => {
    const fg = document.createElement('div');
    fg.className = 'sim-form-group';
    fg.innerHTML = `
      <label>${f.label || f.name.toUpperCase()}</label>
      <input type="${f.type || 'text'}" name="${f.name}" required placeholder="Enter ${f.name}..." />
    `;
    form.appendChild(fg);
  });

  const submitAction = comp.actions?.find(a => a.actionType === 'submit');
  form.innerHTML += `<button type="submit" class="sim-btn">${submitAction?.label || 'Submit Data'}</button>`;
  container.appendChild(form);
}

function renderSimChart(comp, container) {
  // Read database count to display mock bars
  const response = mockFetchAPI('GET', comp.dataSource);
  const rows = response.status === 200 ? response.data : [];
  
  const chartWrapper = document.createElement('div');
  chartWrapper.style.padding = '10px 0';

  if (rows.length === 0) {
    chartWrapper.innerHTML = '<div style="color:#94a3b8; font-size:12px; text-align:center;">No records available for analytics.</div>';
    container.appendChild(chartWrapper);
    return;
  }

  // Draw simple pure HTML bar bars for simulated dashboard analytics
  let barsHtml = '<div style="display:flex; flex-direction:column; gap:12px;">';
  
  // Aggregate count by dynamic field (or just render row bar indices)
  rows.slice(0, 5).forEach((row, idx) => {
    const label = row.name || row.title || `Item ${idx+1}`;
    const value = row.price || row.quantity || 10;
    const maxVal = Math.max(...rows.map(r => r.price || r.quantity || 10), 1);
    const pct = Math.min((value / maxVal) * 100, 100);

    barsHtml += `
      <div>
        <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px; color:#475569;">
          <span>${label}</span>
          <span style="font-weight:bold;">${value}</span>
        </div>
        <div style="background:#e2e8f0; height:8px; border-radius:4px; overflow:hidden;">
          <div style="background:#6366f1; width:${pct}%; height:100%; border-radius:4px;"></div>
        </div>
      </div>
    `;
  });
  barsHtml += '</div>';
  
  chartWrapper.innerHTML = barsHtml;
  container.appendChild(chartWrapper);
}

function renderSimStat(comp, container) {
  const response = mockFetchAPI('GET', comp.dataSource);
  const rows = response.status === 200 ? response.data : [];
  
  const grid = document.createElement('div');
  grid.className = 'sim-stats-grid';
  
  // Create mock stats calculations based on records count
  grid.innerHTML = `
    <div class="sim-stat-card">
      <div class="sim-stat-val">${rows.length}</div>
      <div class="sim-stat-lbl">Total Records</div>
    </div>
    <div class="sim-stat-card">
      <div class="sim-stat-val">${rows.length > 0 ? 'Active' : 'Empty'}</div>
      <div class="sim-stat-lbl">Status</div>
    </div>
  `;
  container.appendChild(grid);
}

// DATABASE INSPECTOR RENDERER
function refreshDatabaseInspector() {
  if (!appManifest) return;

  dbInspectorContent.innerHTML = '';
  const tables = appManifest.database.tables;

  if (tables.length === 0) {
    dbInspectorContent.innerHTML = '<div style="color: #94a3b8; text-align: center;">No tables found.</div>';
    return;
  }

  tables.forEach(table => {
    const card = document.createElement('div');
    card.className = 'db-table-card';
    card.innerHTML = `
      <div class="db-table-name">
        <i data-lucide="table"></i>
        <span>${table.name}</span>
        <span style="font-size: 10px; font-weight: normal; background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 10px; color: var(--text-muted);">
          ${simulatedDb[table.name]?.length || 0} rows
        </span>
      </div>
    `;

    const dbBody = document.createElement('div');
    dbBody.className = 'db-table-body';

    const rows = simulatedDb[table.name] || [];
    if (rows.length === 0) {
      dbBody.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--text-dark); font-size: 12px; font-style: italic;">Table is empty.</div>';
    } else {
      const viewTable = document.createElement('table');
      viewTable.className = 'db-table-view';
      
      const fields = table.fields.map(f => f.name);
      
      // Header
      let thead = '<tr>';
      fields.forEach(f => {
        thead += `<th>${f}</th>`;
      });
      thead += '</tr>';
      viewTable.innerHTML += `<thead>${thead}</thead>`;

      // Body
      let tbody = '<tbody>';
      rows.forEach(row => {
        tbody += '<tr>';
        fields.forEach(f => {
          tbody += `<td>${row[f] !== undefined ? row[f] : '<span style="color:var(--text-dark);">-</span>'}</td>`;
        });
        tbody += '</tr>';
      });
      tbody += '</tbody>';
      viewTable.innerHTML += tbody;
      dbBody.appendChild(viewTable);
    }

    card.appendChild(dbBody);
    dbInspectorContent.appendChild(card);
  });
  lucide.createIcons();
}

// EVALUATOR RUNNER SUITE
async function handleEvaluation() {
  const apiKey = apiKeyInput.value.trim();
  if (!apiKey) {
    alert("Please provide a Gemini API Key in the settings input before running the evaluations.");
    return;
  }

  runEvalBtn.disabled = true;
  runEvalBtn.innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i> Running Suite...';
  evalMetrics.style.display = 'none';

  // Mark all pending
  testCases.forEach(tc => {
    const row = document.getElementById(`eval-row-${tc.id}`);
    if (row) {
      row.querySelector('.eval-status').className = 'eval-status running';
      row.querySelector('.eval-status').innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i> Compiling...';
    }
  });
  lucide.createIcons();

  try {
    const res = await fetch('/api/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-nvidia-api-key': apiKey
      }
    });

    const data = await responseToJson(res);
    
    if (!res.ok) {
      alert(`Evaluation run failed: ${data.error}`);
      runEvalBtn.disabled = false;
      runEvalBtn.innerHTML = '<i data-lucide="play-circle"></i> Run 20-Prompt Suite';
      return;
    }

    evaluationResults = data.results;

    // Display Metrics Cards
    evalMetrics.style.display = 'grid';
    document.getElementById('val-success-rate').innerText = `${data.metrics.successRate.toFixed(0)}%`;
    document.getElementById('val-avg-latency').innerText = `${(data.metrics.averageLatencyMs / 1000).toFixed(1)}s`;
    document.getElementById('val-avg-retries').innerText = `${data.metrics.averageRetries.toFixed(1)}`;

    // Populate rows
    data.results.forEach(tc => {
      const row = document.getElementById(`eval-row-${tc.id}`);
      if (row) {
        row.innerHTML = `
          <td><strong>${tc.name}</strong></td>
          <td><span class="eval-tag ${tc.type}">${tc.type}</span></td>
          <td>
            <span class="eval-status ${tc.success ? 'success' : 'failed'}">
              <i data-lucide="${tc.success ? 'check-circle-2' : 'x-circle'}"></i> 
              ${tc.success ? 'Pass' : 'Fail'}
            </span>
          </td>
          <td>${tc.retries}</td>
          <td>${(tc.latency / 1000).toFixed(1)}s</td>
        `;
      }
    });

  } catch (error) {
    alert(`Evaluation Suite network error: ${error.message}`);
  } finally {
    runEvalBtn.disabled = false;
    runEvalBtn.innerHTML = '<i data-lucide="play-circle"></i> Run 20-Prompt Suite';
    lucide.createIcons();
  }
}
