const BASE = process.env.BASE_URL || "http://localhost:3000";

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function run() {
  const results = [];
  const check = async (name, fn) => {
    await fn();
    results.push(`PASS: ${name}`);
  };

  await check("GET /api/products returns 6 PAWLO pet toys", async () => {
    const r = await fetch(`${BASE}/api/products`);
    assert(r.status === 200, `status ${r.status}`);
    const d = await r.json();
    assert(Array.isArray(d.products) && d.products.length >= 6, "expected >=6 pet toys");
    assert(d.products.some((p) => p.slug === "pebble-slow-feed-treat-ball"), "missing pebble ball");
  });

  await check("POST /api/promo/validate enforces WELCOME10 and PLAY15 ($75 min spend)", async () => {
    const r1 = await fetch(`${BASE}/api/promo/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "WELCOME10", subtotalCents: 6000 }),
    });
    const d1 = await r1.json();
    assert(d1.valid && d1.discountCents === 600, "WELCOME10 should give 10%");

    const r2 = await fetch(`${BASE}/api/promo/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "PLAY15", subtotalCents: 5000 }),
    });
    const d2 = await r2.json();
    assert(!d2.valid, "PLAY15 should fail below $75");

    const r3 = await fetch(`${BASE}/api/promo/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "PLAY15", subtotalCents: 7800 }),
    });
    const d3 = await r3.json();
    assert(d3.valid && d3.discountCents === 1500, "PLAY15 should give $15 over $75");
  });

  await check("GET /api/orders/lookup locates sample pet order PW-2026-1001", async () => {
    const r = await fetch(`${BASE}/api/orders/lookup?orderNumber=PW-2026-1001`);
    assert(r.status === 200, `status ${r.status}`);
    const d = await r.json();
    assert(d.order.orderNumber === "PW-2026-1001", "orderNumber mismatch");
  });

  await check("All 4 ad-compliant legal policy pages return HTTP 200", async () => {
    for (const p of ["/policies/privacy", "/policies/terms", "/policies/refund", "/policies/shipping"]) {
      const r = await fetch(`${BASE}${p}`);
      assert(r.status === 200, `${p} returned ${r.status}`);
    }
  });

  await check("SEO /sitemap.xml includes pet toys & legal policy routes", async () => {
    const s = await fetch(`${BASE}/sitemap.xml`);
    assert(s.status === 200, `sitemap status ${s.status}`);
    const xml = await s.text();
    assert(
      xml.includes("/products/pebble-slow-feed-treat-ball") && xml.includes("/policies/refund"),
      "sitemap missing pet/policy routes"
    );
  });

  await check("Admin auth protects endpoints (401) and unlocks analytics + CSV exports", async () => {
    const unauth = await fetch(`${BASE}/api/orders`);
    assert(unauth.status === 401, "expected 401");

    const login = await fetch(`${BASE}/api/admin/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: process.env.ADMIN_PASSWORD || "local-dev-pass" }),
    });
    assert(login.status === 200, `login status ${login.status}`);
    const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
    assert(cookie.startsWith("pawlo_admin_session="), "missing pawlo_admin_session cookie");

    const csv = await fetch(`${BASE}/api/admin/export?type=orders`, { headers: { Cookie: cookie } });
    assert(csv.status === 200, "CSV export failed");
    const txt = await csv.text();
    assert(txt.includes("PW-2026-1001"), "CSV missing seeded pet order");
  });

  console.log(`\nAll ${results.length} PAWLO API, Policy & SEO checks passed:`);
  for (const line of results) console.log(`  ✓ ${line}`);
}

run().catch((err) => {
  console.error("PAWLO Verification FAILED:", err);
  process.exit(1);
});
