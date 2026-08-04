import http from 'http';

// Helper to make POST requests
function post(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = http.request({
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, error: data });
        }
      });
    });
    
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log("=== VERIFYING SOFTWARE GENERATION COMPILER ENDPOINTS ===");

  // 1. Test compilation for default CRM
  console.log("\nTesting /api/compile with CRM prompt...");
  try {
    const res = await post('/api/compile', {
      prompt: "Build a CRM with contacts database, search, and a dashboard. Basic users limited to 5 contacts. Admins see analytics."
    });
    
    console.log("Response Status:", res.status);
    if (res.status === 200 && res.data.success) {
      console.log("✅ COMPILATION SUCCESSFUL");
      console.log("App Name:", res.data.manifest.appName);
      console.log("Database Tables:", res.data.manifest.database.tables.map(t => t.name).join(', '));
      console.log("API Endpoints:", res.data.manifest.api.endpoints.map(e => `${e.method} ${e.path}`).join(', '));
      console.log("UI Pages:", res.data.manifest.ui.pages.map(p => p.name).join(', '));
      console.log("Business Logic Rules:", res.data.manifest.businessLogic.map(b => b.name).join(', '));
    } else {
      console.log("❌ COMPILATION FAILED:", res.data);
    }
  } catch (err) {
    console.error("Error during compilation request:", err.message);
  }

  // 2. Test evaluation suite
  console.log("\nTesting /api/evaluate endpoint (Running 20-prompt suite in mock mode)...");
  try {
    const res = await post('/api/evaluate', {});
    console.log("Response Status:", res.status);
    if (res.status === 200) {
      console.log("✅ EVALUATION RUN COMPLETE");
      console.log("Metrics Summary:");
      console.log("----------------");
      console.log(`Total Prompts: ${res.data.metrics.totalPrompts}`);
      console.log(`Success Rate:  ${res.data.metrics.successRate}%`);
      console.log(`Avg Latency:   ${(res.data.metrics.averageLatencyMs / 1000).toFixed(2)}s`);
      console.log(`Avg Repairs:   ${res.data.metrics.averageRetries}`);
      
      console.log("\nSample Results:");
      res.data.results.slice(0, 5).forEach(r => {
        console.log(`- [${r.success ? 'PASS' : 'FAIL'}] ${r.name} (Retries: ${r.retries}, Latency: ${(r.latency/1000).toFixed(2)}s)`);
      });
    } else {
      console.log("❌ EVALUATION FAILED:", res.data || res.error);
    }
  } catch (err) {
    console.error("Error during evaluation request:", err.message);
  }
}

main();
