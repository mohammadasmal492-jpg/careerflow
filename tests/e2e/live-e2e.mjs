import assert from 'node:assert/strict';

const BASE_URL = (process.env.E2E_BASE_URL || 'https://careerflow-tau-ten.vercel.app').replace(
  /\/+$/,
  '',
);

const runId = `${Date.now()}.${Math.random().toString(36).slice(2, 7)}`;
const userA = {
  email: `e2e.a.${runId}@example.test`,
  password: `CareerFlowA#${runId}!`,
  cookie: '',
  csrf: '',
};
const userB = {
  email: `e2e.b.${runId}@example.test`,
  password: `CareerFlowB#${runId}!`,
  cookie: '',
  csrf: '',
};

const results = [];

async function step(name, fn) {
  const start = performance.now();
  try {
    await fn();
    const ms = Math.round(performance.now() - start);
    results.push({ name, status: 'PASS', ms });
    console.log(`  ✓ ${name} (${ms}ms)`);
  } catch (err) {
    const ms = Math.round(performance.now() - start);
    results.push({
      name,
      status: 'FAIL',
      ms,
      error: err instanceof Error ? err.message : String(err),
    });
    console.error(`  ✗ ${name} (${ms}ms): ${err instanceof Error ? err.message : err}`);
    throw err;
  }
}

function captureCookies(response, actor) {
  const setCookies =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie')].filter(Boolean);

  for (const raw of setCookies) {
    const pair = raw.split(';')[0]?.trim();
    if (pair && pair.includes('=')) {
      actor.cookie = pair;
    }
  }
}

async function api(path, options = {}, actor = userA) {
  const headers = new Headers(options.headers || {});
  if (actor?.cookie) headers.set('Cookie', actor.cookie);
  if (actor?.csrf && options.method && !['GET', 'HEAD'].includes(options.method.toUpperCase())) {
    headers.set('X-CSRF-Token', actor.csrf);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
        redirect: 'manual',
      });
      break;
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  if (actor) captureCookies(res, actor);
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/pdf') || contentType.includes('image/')) {
    const buf = new Uint8Array(await res.arrayBuffer());
    return { res, buf, text: '', json: null };
  }
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { res, text, json, buf: null };
}

console.log(`\nRunning CareerFlow Full-Requirements Live E2E Suite against: ${BASE_URL}\n`);

let applicationId = '';
let interviewId = '';
let docId = '';

try {
  await step('1. Public Landing Page & SPA routes render HTML (200 OK)', async () => {
    for (const route of ['/', '/login', '/register', '/forgot-password']) {
      const { res, text } = await api(route, {}, null);
      assert.equal(res.status, 200, `${route} returned ${res.status}`);
      assert.match(text, /CareerFlow/i);
    }
  });

  await step('2. All 3 custom SaaS visuals load cleanly (200 OK, image/jpeg)', async () => {
    for (const img of [
      '/images/hero-career-journey.jpg',
      '/images/feature-interviews.jpg',
      '/images/feature-cv-skills.jpg',
    ]) {
      const { res, buf } = await api(img, {}, null);
      assert.equal(res.status, 200, `${img} returned ${res.status}`);
      assert.match(res.headers.get('content-type') || '', /image\/jpeg/i);
      assert.ok(buf && buf.byteLength > 50_000, `${img} unexpectedly small`);
    }
  });

  await step('3. Backend Health API + Security Headers (200 OK)', async () => {
    const { res, json } = await api('/api/v1/health', {}, null);
    assert.equal(res.status, 200);
    assert.equal(json?.data?.status, 'ok');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  });

  await step('4. Unauthenticated access blocked (401) & password reset non-enumerating (202)', async () => {
    const sess = await api('/api/v1/auth/session', {}, null);
    assert.equal(sess.res.status, 401);

    const reset = await api(
      '/api/v1/auth/password-reset/requests',
      {
        method: 'POST',
        body: JSON.stringify({ email: 'nonexistent.user@example.test' }),
      },
      null,
    );
    assert.equal(reset.res.status, 202);
  });

  await step('5. Register User A & User B + reject duplicate email (409) & short password (422)', async () => {
    const shortPw = await api(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ email: userA.email, password: 'short' }) },
      null,
    );
    assert.equal(shortPw.res.status, 422);

    const regA = await api(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ email: userA.email, password: userA.password }) },
      userA,
    );
    assert.equal(regA.res.status, 201);

    const dupA = await api(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ email: userA.email.toUpperCase(), password: userA.password }) },
      null,
    );
    assert.equal(dupA.res.status, 409);

    const regB = await api(
      '/api/v1/auth/register',
      { method: 'POST', body: JSON.stringify({ email: userB.email, password: userB.password }) },
      userB,
    );
    assert.equal(regB.res.status, 201);
  });

  await step('6. Reject invalid login (401) & succeed valid login with HttpOnly cookie + CSRF', async () => {
    const bad = await api(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify({ email: userA.email, password: 'WrongPassword123!' }) },
      null,
    );
    assert.equal(bad.res.status, 401);

    const loginA = await api(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify({ email: userA.email, password: userA.password }) },
      userA,
    );
    assert.equal(loginA.res.status, 200);
    assert.ok(userA.cookie.length > 0, 'Missing session cookie');
    userA.csrf = loginA.json?.data?.csrfToken ?? '';
    assert.ok(userA.csrf.length > 10, 'Missing CSRF token');

    const loginB = await api(
      '/api/v1/auth/login',
      { method: 'POST', body: JSON.stringify({ email: userB.email, password: userB.password }) },
      userB,
    );
    assert.equal(loginB.res.status, 200);
    userB.csrf = loginB.json?.data?.csrfToken ?? '';
  });

  await step('7. Profile read & update (name, university, IANA timeZone)', async () => {
    const patch = await api(
      '/api/v1/profile',
      {
        method: 'PATCH',
        body: JSON.stringify({
          name: 'Ashmal QA Student',
          university: 'CareerFlow Tech University',
          timeZone: 'Asia/Colombo',
        }),
      },
      userA,
    );
    assert.equal(patch.res.status, 200);
    assert.equal(patch.json?.data?.name, 'Ashmal QA Student');
    assert.equal(patch.json?.data?.timeZone, 'Asia/Colombo');
  });

  await step('8. Applications CRUD: undated SAVED -> APPLIED -> stage history -> search & filter', async () => {
    const created = await api(
      '/api/v1/applications',
      { method: 'POST', body: JSON.stringify({ company: 'Acme Cloud Labs', role: 'Frontend Intern' }) },
      userA,
    );
    assert.equal(created.res.status, 201);
    applicationId = created.json?.data?.id || '';
    assert.ok(applicationId);

    // Must reject APPLIED without appliedDate
    const missingDate = await api(
      `/api/v1/applications/${applicationId}/stage`,
      { method: 'PATCH', body: JSON.stringify({ stage: 'APPLIED' }) },
      userA,
    );
    assert.equal(missingDate.res.status, 422);

    const moved = await api(
      `/api/v1/applications/${applicationId}/stage`,
      { method: 'PATCH', body: JSON.stringify({ stage: 'APPLIED', appliedDate: '2026-12-31' }) },
      userA,
    );
    assert.equal(moved.res.status, 200);
    assert.equal(moved.json?.data?.stage, 'APPLIED');

    const hist = await api(`/api/v1/applications/${applicationId}/history`, {}, userA);
    assert.equal(hist.res.status, 200);
    assert.equal(hist.json?.data?.length, 2);

    const search = await api('/api/v1/applications?q=Acme&stage=APPLIED', {}, userA);
    assert.equal(search.res.status, 200);
    assert.equal(search.json?.data?.length, 1);
  });

  await step('9. Dashboard Analytics Statistics (total + stage breakdown)', async () => {
    const stats = await api('/api/v1/statistics/applications', {}, userA);
    assert.equal(stats.res.status, 200);
    assert.equal(stats.json?.data?.total, 1);
    assert.equal(stats.json?.data?.byStage?.APPLIED, 1);
  });

  await step('10. Interview scheduling, listing & update', async () => {
    const iv = await api(
      `/api/v1/applications/${applicationId}/interviews`,
      {
        method: 'POST',
        body: JSON.stringify({
          scheduledAt: '2027-01-15T10:00:00+05:30',
          notes: 'Live E2E Technical Round',
        }),
      },
      userA,
    );
    assert.equal(iv.res.status, 201);
    interviewId = iv.json?.data?.id || '';
    assert.ok(interviewId);

    const list = await api('/api/v1/interviews', {}, userA);
    assert.equal(list.res.status, 200);
    assert.ok(list.json?.data?.length >= 1);
  });

  await step('11. Skills (with duplicate 409 check), Career Goals & Reminders CRUD', async () => {
    const s1 = await api('/api/v1/skills', { method: 'POST', body: JSON.stringify({ name: 'TypeScript' }) }, userA);
    assert.equal(s1.res.status, 201);

    const sDup = await api('/api/v1/skills', { method: 'POST', body: JSON.stringify({ name: ' typescript ' }) }, userA);
    assert.equal(sDup.res.status, 409);

    const goal = await api(
      '/api/v1/goals',
      {
        method: 'POST',
        body: JSON.stringify({
          title: 'Land 2027 Summer Internship',
          targetDate: '2027-05-01',
          status: 'IN_PROGRESS',
        }),
      },
      userA,
    );
    assert.equal(goal.res.status, 201);

    const rem = await api(
      `/api/v1/applications/${applicationId}/notifications`,
      { method: 'POST', body: JSON.stringify({ message: 'Send thank-you email', dueDate: '2027-01-16' }) },
      userA,
    );
    assert.equal(rem.res.status, 201);
  });

  await step('12. Private PDF CV upload (%PDF- check, reject fake PDF 422, owner download 200)', async () => {
    const fakeForm = new FormData();
    fakeForm.append('file', new Blob(['NOT A PDF'], { type: 'application/pdf' }), 'fake.pdf');
    const fakeRes = await api('/api/v1/documents', { method: 'POST', body: fakeForm }, userA);
    assert.equal(fakeRes.res.status, 422);

    const pdfForm = new FormData();
    pdfForm.append('file', new Blob(['%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n'], { type: 'application/pdf' }), 'qa-cv.pdf');
    const okRes = await api('/api/v1/documents', { method: 'POST', body: pdfForm }, userA);
    assert.equal(okRes.res.status, 201, `CV upload failed: ${okRes.res.status} ${okRes.text}`);
    docId = okRes.json?.data?.id || '';
    assert.ok(docId);
  });

  await step('13. Cross-Account Isolation: User B gets 404 on User A application & CV', async () => {
    const appAccess = await api(`/api/v1/applications/${applicationId}`, {}, userB);
    assert.equal(appAccess.res.status, 404);

    const cvAccess = await api(`/api/v1/documents/${docId}/download`, {}, userB);
    assert.equal(cvAccess.res.status, 404);
  });

  await step('14. Self-Service Account Deletion & Session Revocation (User A & User B)', async () => {
    for (const actor of [userA, userB]) {
      const del = await api(
        '/api/v1/profile/deletion',
        { method: 'POST', body: JSON.stringify({ currentPassword: actor.password, confirmDeletion: true }) },
        actor,
      );
      assert.equal(del.res.status, 204, `Delete failed: ${del.res.status} ${del.text}`);

      const revoked = await api('/api/v1/auth/session', {}, actor);
      assert.equal(revoked.res.status, 401);
    }
  });

  console.log(`\nALL ${results.length}/${results.length} FULL-REQUIREMENTS LIVE E2E TESTS PASSED (100%)!\n`);
} catch {
  // Best-effort cleanup of synthetic accounts on failure
  for (const actor of [userA, userB]) {
    if (actor.cookie && actor.csrf) {
      await api(
        '/api/v1/profile/deletion',
        { method: 'POST', body: JSON.stringify({ currentPassword: actor.password, confirmDeletion: true }) },
        actor,
      ).catch(() => {});
    }
  }
  console.error(
    `\nLIVE E2E SUITE FAILED (${results.filter((r) => r.status === 'PASS').length}/${results.length} passed)\n`,
  );
  process.exit(1);
}
