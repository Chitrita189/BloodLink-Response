const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
let cookie = "";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function api(path, options = {}) {
  const headers = { "content-type": "application/json", ...(options.headers || {}) };
  if (cookie) headers.cookie = cookie;
  const response = await fetch(BASE_URL + path, {
    ...options,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const setCookie = response.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: response.status, data };
}

async function main() {
  const page = await fetch(BASE_URL + "/");
  const pageHtml = await page.text();
  const csp = page.headers.get("content-security-policy") || "";
  assert(page.status === 200, "Dashboard page must load.");
  assert(csp.includes("default-src 'self'") && csp.includes("script-src 'self'") && csp.includes("style-src 'self'"),
    "Strict same-origin Content Security Policy must be enabled.");
  assert(pageHtml.includes('href="/styles.css"') && pageHtml.includes('src="/app.js"'),
    "Dashboard must load external CSS and JavaScript.");
  assert(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(pageHtml) && !/<style\b/i.test(pageHtml),
    "Dashboard must not contain inline script or style blocks.");
  assert(!/\son[a-z]+\s*=/i.test(pageHtml) && !/\sstyle\s*=/i.test(pageHtml),
    "Dashboard must not contain inline event handlers or style attributes.");
  const [stylesheet, script] = await Promise.all([
    fetch(BASE_URL + "/styles.css"),
    fetch(BASE_URL + "/app.js")
  ]);
  assert(stylesheet.status === 200 && script.status === 200,
    "External CSS and JavaScript assets must be served successfully.");

  const unauthenticated = await api("/api/donors");
  assert(unauthenticated.status === 401, "Protected donor endpoint must reject signed-out users.");

  const email = `ci-${Date.now()}@example.test`;
  const registered = await api("/api/auth/register", {
    method: "POST",
    body: { name: "CI Test User", email, password: "Test-password-2026!" }
  });
  assert(registered.status === 201 && registered.data.user?.email === email,
    `Registration failed: ${JSON.stringify(registered.data)}`);

  const me = await api("/api/auth/me");
  assert(me.status === 200 && me.data.user?.email === email, "Session was not retained after registration.");

  const dashboard = await api("/api/dashboard");
  assert(dashboard.status === 200 && dashboard.data.donors === 0, "Dashboard did not return the initial database counts.");

  // Invalid record IDs must be rejected before any database operation.
  for (const [path, options, label] of [
    ["/api/donors/not-an-id", { method: "PATCH", body: { availability: "Available" } }, "Donor update"],
    ["/api/donors/1.5", { method: "DELETE" }, "Donor delete"],
    ["/api/requests/not-an-id/status", { method: "PATCH", body: { status: "Verified" } }, "Request status update"],
    ["/api/requests/0", { method: "DELETE" }, "Request delete"],
    ["/api/hospitals/999999999999999999999", { method: "DELETE" }, "Hospital delete"]
  ]) {
    const invalid = await api(path, options);
    assert(invalid.status === 400, `${label} must reject an invalid record ID.`);
  }

  const invalidDate = await api("/api/donors", {
    method: "POST",
    body: { name: "Invalid Date Donor", blood_group: "O-", area: "Chennai", last_donation: "2026-02-30" }
  });
  assert(invalidDate.status === 400, "Donor creation must reject an impossible calendar date.");

  const crossSiteWrite = await api("/api/donors", {
    method: "POST",
    headers: { origin: "https://untrusted.example", "sec-fetch-site": "cross-site" },
    body: { name: "Blocked Donor", blood_group: "O-", area: "Chennai" }
  });
  assert(crossSiteWrite.status === 403, "Cross-site write requests must be blocked.");

  const invalidAvailability = await api("/api/donors", {
    method: "POST",
    body: { name: "Invalid Availability", blood_group: "O-", area: "Chennai", availability: "Maybe" }
  });
  assert(invalidAvailability.status === 400, "Donor creation must reject an unsupported availability value.");

  const invalidPriority = await api("/api/requests", {
    method: "POST",
    body: { patient: "Invalid Priority", hospital: "Test Hospital", blood_group: "O+", units: 1, area: "Chennai", priority: "Whenever" }
  });
  assert(invalidPriority.status === 400, "Blood request creation must reject an unsupported priority value.");

  const donor = await api("/api/donors", {
    method: "POST",
    body: { name: "Test Donor", blood_group: "O-", area: "Chennai", availability: "Available" }
  });
  assert(donor.status === 201 && donor.data.id, `Donor creation failed: ${JSON.stringify(donor.data)}`);

  const donors = await api("/api/donors");
  assert(donors.status === 200 && donors.data.some(item => String(item.id) === String(donor.data.id)),
    "Created donor was not returned by donor list.");

  const availability = await api(`/api/donors/${donor.data.id}`, {
    method: "PATCH", body: { availability: "Unavailable" }
  });
  assert(availability.status === 200, "Donor availability update failed.");

  const setAvailable = await api(`/api/donors/${donor.data.id}`, {
    method: "PATCH", body: { availability: "Available" }
  });
  assert(setAvailable.status === 200, "Donor could not be marked available again.");

  const matches = await api("/api/matches?blood_group=O%2B&area=Chennai");
  assert(matches.status === 200 && matches.data.matches.some(item => String(item.id) === String(donor.data.id)),
    `Donor matching failed: ${JSON.stringify(matches.data)}`);

  const request = await api("/api/requests", {
    method: "POST",
    body: { patient: "Test Patient", hospital: "Test Hospital", blood_group: "O+", units: 2, area: "Chennai", priority: "Urgent" }
  });
  assert(request.status === 201 && request.data.id, `Blood request creation failed: ${JSON.stringify(request.data)}`);

  const requests = await api("/api/requests");
  assert(requests.status === 200 && requests.data.some(item => String(item.id) === String(request.data.id)),
    "Created blood request was not returned by request list.");

  const status = await api(`/api/requests/${request.data.id}/status`, {
    method: "PATCH", body: { status: "Verified" }
  });
  assert(status.status === 200, "Blood request status update failed.");

  const hospital = await api("/api/hospitals", {
    method: "POST",
    body: { name: "Test Hospital", area: "Chennai", contact: "0000000000" }
  });
  assert(hospital.status === 201 && hospital.data.id, `Hospital creation failed: ${JSON.stringify(hospital.data)}`);

  const hospitals = await api("/api/hospitals");
  assert(hospitals.status === 200 && hospitals.data.some(item => String(item.id) === String(hospital.data.id)),
    "Created hospital was not returned by hospital list.");

  // Verify that a separate account cannot see another user's records.
  await api("/api/auth/logout", { method: "POST" });
  const secondEmail = `ci-isolation-${Date.now()}@example.test`;
  const secondAccount = await api("/api/auth/register", {
    method: "POST",
    body: { name: "Isolation Test User", email: secondEmail, password: "Test-password-2026!" }
  });
  assert(secondAccount.status === 201, "Second test account registration failed.");
  for (const [endpoint, label] of [
    ["/api/donors", "donors"],
    ["/api/requests", "blood requests"],
    ["/api/hospitals", "hospitals"]
  ]) {
    const isolated = await api(endpoint);
    assert(isolated.status === 200 && isolated.data.length === 0,
      `A second account must not see the first account's ${label}.`);
  }
  await api("/api/auth/logout", { method: "POST" });
  const restoreFirstAccount = await api("/api/auth/login", {
    method: "POST", body: { email, password: "Test-password-2026!" }
  });
  assert(restoreFirstAccount.status === 200, "Could not restore the first test account after isolation checks.");

  for (const [path, id, label] of [
    ["/api/hospitals/", hospital.data.id, "Hospital"],
    ["/api/requests/", request.data.id, "Blood request"],
    ["/api/donors/", donor.data.id, "Donor"]
  ]) {
    const deleted = await api(path + id, { method: "DELETE" });
    assert(deleted.status === 200, `${label} deletion failed.`);
  }

  const logout = await api("/api/auth/logout", { method: "POST" });
  assert(logout.status === 200, "Logout failed.");
  const afterLogout = await api("/api/donors");
  assert(afterLogout.status === 401, "Protected endpoint remained accessible after logout.");

  const login = await api("/api/auth/login", {
    method: "POST", body: { email, password: "Test-password-2026!" }
  });
  assert(login.status === 200 && login.data.user?.email === email, "Login failed after account registration.");
  const afterLogin = await api("/api/auth/me");
  assert(afterLogin.status === 200 && afterLogin.data.user?.email === email, "Login session was not retained.");
  await api("/api/auth/logout", { method: "POST" });

  console.log("PASS: registration, login, sessions, dashboard, donor CRUD, matching, blood request CRUD/status, hospital CRUD and logout.");
}

main().catch(error => {
  console.error("INTEGRATION TEST FAILED:", error.message);
  process.exitCode = 1;
});
