/**
 * Full End-to-End API Integration & Backend Test Suite for The Mirage
 * Tests every single API route, function, authentication, and data store method.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const { spawn } = require('child_process');

console.log('================================================================');
console.log(' The Mirage — Comprehensive Full-Stack API Integration Test');
console.log('================================================================\n');

// Start the real Next.js/Node server on an isolated port
const PORT = 3009;
const server = spawn('node', ['server.js'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(PORT),
    MIRAGE_DISABLE_DISK_PERSIST: 'true',
    MIRAGE_DISABLE_LIVE_SMTP: 'true',
  },
  stdio: ['ignore', 'inherit', 'inherit'],
});

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {
          json = data;
        }
        resolve({ status: res.statusCode, data: json, headers: res.headers });
      });
    });

    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runTests() {
  // Wait for server to boot
  let ready = false;
  for (let i = 0; i < 30; i++) {
    try {
      const res = await request('GET', '/api/content/posts?handle=luna-rae&previews=true');
      if (res.status === 200) {
        ready = true;
        break;
      }
    } catch (e) {
      await wait(1000);
    }
  }

  if (!ready) {
    console.error('Server failed to start within timeout');
    server.kill();
    process.exit(1);
  }

  console.log('✓ Server is ready on port ' + PORT + '\n');

  let passed = 0;

  // 1. Auth: Register
  const regEmail = 'test' + Date.now() + '@themirage.vip';
  const registerRes = await request('POST', '/api/auth/register', {
    name: 'Test Subscriber',
    username: 'test_sub_' + Date.now(),
    email: regEmail,
    password: 'Password123!',
    role: 'SUBSCRIBER',
  });
  assert.strictEqual(registerRes.status, 200, 'Register should return 200');
  assert.ok(registerRes.data.token, 'Register should return JWT token');
  const regSetCookie = [].concat(registerRes.headers['set-cookie'] || []).join(';');
  assert.ok(regSetCookie.includes('mirage_token='), 'Register must attach HttpOnly session cookie');
  const userToken = registerRes.data.token;
  const userAuth = { Authorization: `Bearer ${userToken}` };
  const testUserId = registerRes.data.user.id;
  console.log('✓ Test 1: POST /api/auth/register passed (User registered with JWT + Session Cookie)');
  passed++;

  // 2. Auth: Login + Password Enforcement + Role Session Logins
  const loginRes = await request('POST', '/api/auth/login', {
    email: regEmail,
    password: 'Password123!',
  });
  assert.strictEqual(loginRes.status, 200, 'Login should return 200');
  assert.ok(loginRes.data.token, 'Login should return JWT');
  const loginSetCookie = [].concat(loginRes.headers['set-cookie'] || []).join(';');
  assert.ok(loginSetCookie.includes('mirage_token='), 'Login must attach HttpOnly session cookie');

  const badEmailLogin = await request('POST', '/api/auth/login', {
    email: `nonexistent_${Date.now()}@themirage.vip`,
    password: 'Password123!',
  });
  assert.strictEqual(badEmailLogin.status, 401, 'Unknown email login must be rejected with 401');

  const wrongPassLogin = await request('POST', '/api/auth/login', {
    email: regEmail,
    password: 'WrongPassword999!',
  });
  assert.strictEqual(wrongPassLogin.status, 401, 'Wrong password must be rejected with 401');

  const adminLogin = await request('POST', '/api/auth/login', {
    email: 'admin@themirage.vip',
    password: 'password123',
  });
  assert.strictEqual(adminLogin.status, 200, 'Seeded admin login must succeed');
  const adminToken = adminLogin.data.token;
  const adminAuth = { Authorization: `Bearer ${adminToken}` };

  const lunaLogin = await request('POST', '/api/auth/login', {
    email: 'creator@themirage.vip',
    password: 'password123',
  });
  assert.strictEqual(lunaLogin.status, 200, 'Seeded Luna Rae creator login must succeed');
  const lunaToken = lunaLogin.data.token;
  const lunaAuth = { Authorization: `Bearer ${lunaToken}` };

  const ellieLogin = await request('POST', '/api/auth/login', {
    email: 'ellie@themirage.vip',
    password: 'password123',
  });
  assert.strictEqual(ellieLogin.status, 200, 'Seeded Ellie creator login must succeed');
  const ellieToken = ellieLogin.data.token;
  const ellieAuth = { Authorization: `Bearer ${ellieToken}` };

  const alexLogin = await request('POST', '/api/auth/login', {
    email: 'subscriber@themirage.vip',
    password: 'password123',
  });
  assert.strictEqual(alexLogin.status, 200, 'Seeded Alex Mercer subscriber login must succeed');
  const alexAuth = { Authorization: `Bearer ${alexLogin.data.token}` };

  console.log('✓ Test 2: POST /api/auth/login passed (Credentials & role tokens verified)');
  passed++;

  // 3. Auth: Forgot Password
  const forgotRes = await request('POST', '/api/auth/forgot-password', {
    email: 'test@themirage.vip',
  });
  assert.strictEqual(forgotRes.status, 200);
  assert.strictEqual(forgotRes.data.success, true);
  console.log('✓ Test 3: POST /api/auth/forgot-password passed');
  passed++;

  // 4. Content: Get Previews for Luna Rae
  const lunaPreviews = await request('GET', '/api/content/posts?handle=luna-rae&previews=true');
  assert.strictEqual(lunaPreviews.status, 200);
  assert.strictEqual(lunaPreviews.data.counts.photos, 3, 'Luna should have exactly 3 preview photos');
  assert.strictEqual(lunaPreviews.data.counts.videos, 2, 'Luna should have exactly 2 preview videos');
  console.log('✓ Test 4: GET /api/content/posts?previews=true passed (3 photos, 2 videos for Luna)');
  passed++;

  // 5. Content: Get Previews for Mia Carter
  const miaPreviews = await request('GET', '/api/content/posts?handle=mia-carter&previews=true');
  assert.strictEqual(miaPreviews.status, 200);
  assert.strictEqual(miaPreviews.data.counts.photos, 3, 'Mia should have exactly 3 preview photos');
  assert.strictEqual(miaPreviews.data.counts.videos, 2, 'Mia should have exactly 2 preview videos');
  console.log('✓ Test 5: GET /api/content/posts?handle=mia-carter&previews=true passed (Mia Carter previews)');
  passed++;

  // 6. Content: Get Previews for Zara Khan
  const zaraPreviews = await request('GET', '/api/content/posts?handle=zara-khan&previews=true');
  assert.strictEqual(zaraPreviews.status, 200);
  assert.strictEqual(zaraPreviews.data.counts.photos, 3);
  assert.strictEqual(zaraPreviews.data.counts.videos, 2);
  console.log('✓ Test 6: GET /api/content/posts?handle=zara-khan&previews=true passed (Zara Khan previews)');
  passed++;

  // 7. Content: Create New Post (Creator Studio)
  const createPostRes = await request('POST', '/api/content/posts', {
    creatorId: 'c1',
    creatorHandle: 'luna-rae',
    creatorName: 'Luna Rae',
    title: 'E2E Test Exclusive RAW Image',
    caption: 'Automated test suite item',
    mediaType: 'IMAGE',
    mediaUrl: 'https://images.unsplash.com/photo-test-raw.jpg',
    thumbnailUrl: 'https://images.unsplash.com/photo-test-thumb.jpg',
    visibility: 'PURCHASE_ONLY',
    price: 18.00,
  }, lunaAuth);
  assert.strictEqual(createPostRes.status, 200);
  const createdPostId = createPostRes.data.post.id;
  assert.ok(createdPostId, 'Created post should have an id');
  console.log('✓ Test 7: POST /api/content/posts passed (Created post: ' + createdPostId + ')');
  passed++;

  // 8. Content: Patch Post (Update Price)
  const patchPostRes = await request('PATCH', '/api/content/posts', {
    postId: createdPostId,
    creatorId: 'c1',
    updates: { price: 22.00 },
  }, lunaAuth);
  assert.strictEqual(patchPostRes.status, 200);
  assert.strictEqual(patchPostRes.data.post.price, 22.00);
  console.log('✓ Test 8: PATCH /api/content/posts passed (Updated price to $22.00)');
  passed++;

  // 9. Media: Check unauthorized access before purchase (should return 403 Forbidden)
  const spoofMediaRes = await request('GET', `/api/media/${createdPostId}?userId=usr-1`);
  assert.strictEqual(spoofMediaRes.status, 403, 'Spoofed userId without session must be denied');

  const unauthMediaRes = await request('GET', `/api/media/${createdPostId}`, null, userAuth);
  assert.strictEqual(unauthMediaRes.status, 403, 'Unauthorized media request must return 403');
  assert.strictEqual(unauthMediaRes.data.authorized, false);
  console.log('✓ Test 9: GET /api/media/:id (Unpurchased) passed — strictly 403 Forbidden');
  passed++;

  // 10. Purchase: User purchases the individual content
  const purchaseRes = await request('POST', '/api/content/purchase', {
    postId: createdPostId,
  }, userAuth);
  assert.strictEqual(purchaseRes.status, 200);
  assert.strictEqual(purchaseRes.data.success, true);
  assert.strictEqual(purchaseRes.data.purchase.price, 22.00);
  console.log('✓ Test 10: POST /api/content/purchase passed (Purchased for $22.00)');
  passed++;

  // 11. Media: Check authorized access after purchase (should return 200 with high-res mediaUrl)
  const authMediaRes = await request('GET', `/api/media/${createdPostId}`, null, userAuth);
  assert.strictEqual(authMediaRes.status, 200, 'Purchased media request must return 200');
  assert.strictEqual(authMediaRes.data.authorized, true);
  assert.strictEqual(authMediaRes.data.mediaUrl, 'https://images.unsplash.com/photo-test-raw.jpg');
  console.log('✓ Test 11: GET /api/media/:id (Purchased) passed — 200 OK with high-res access');
  passed++;

  // 12. User Purchases: Check user vault library
  const userPurchasesRes = await request('GET', '/api/user/purchases', null, userAuth);
  assert.strictEqual(userPurchasesRes.status, 200);
  assert.ok(userPurchasesRes.data.count >= 1, 'Purchased post must appear in library');
  console.log('✓ Test 12: GET /api/user/purchases passed (Vault verified)');
  passed++;

  // 13. Subscriptions Checkout
  const checkoutRes = await request('POST', '/api/subscriptions/checkout', {
    creatorId: 'c1',
    amount: 9.99,
  }, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.strictEqual(checkoutRes.status, 200);
  assert.strictEqual(checkoutRes.data.subscription.status, 'ACTIVE');
  assert.strictEqual(checkoutRes.data.commission.creatorShare, 8.49); // 85%
  assert.strictEqual(checkoutRes.data.commission.platformShare, 1.50); // 15%
  console.log('✓ Test 13: POST /api/subscriptions/checkout passed (85/15 Commission validated)');
  passed++;

  // 14. Webhooks: Payment Webhook with Idempotency
  const webhookEventId = 'evt_test_' + Date.now();
  const webhookRes1 = await request('POST', '/api/webhooks/payment', {
    eventId: webhookEventId,
    eventType: 'payment_intent.succeeded',
    data: { amount: 15.00, creatorId: 'c1', userId: testUserId },
  });
  assert.strictEqual(webhookRes1.status, 200);
  assert.strictEqual(webhookRes1.data.status, 'PROCESSED');

  // Re-sending same event must be skipped idempotently
  const webhookRes2 = await request('POST', '/api/webhooks/payment', {
    eventId: webhookEventId,
    eventType: 'payment_intent.succeeded',
    data: { amount: 15.00, creatorId: 'c1', userId: testUserId },
  });
  assert.strictEqual(webhookRes2.status, 200);
  assert.strictEqual(webhookRes2.data.message, 'Event already processed');
  console.log('✓ Test 14: POST /api/webhooks/payment passed (Idempotency verified)');
  passed++;

  // 15. Creator Earnings: Verify Segregated Earnings for Luna Rae
  const earningsRes = await request('GET', '/api/creator/earnings?creatorId=c1', null, lunaAuth);
  assert.strictEqual(earningsRes.status, 200);
  assert.strictEqual(earningsRes.data.success, true);
  assert.ok(earningsRes.data.earnings.totals.totalCreatorNet >= 0, 'Net earnings calculated');
  assert.strictEqual(earningsRes.data.earnings.totals.commissionSplit, '85% Creator / 15% Platform');
  console.log('✓ Test 15: GET /api/creator/earnings passed (85% Creator Ledger verified)');
  passed++;

  // 16. Admin Catalog: Query and moderate content
  const adminCatalogRes = await request('GET', '/api/admin/catalog?status=PUBLISHED', null, adminAuth);
  assert.strictEqual(adminCatalogRes.status, 200);
  assert.ok(adminCatalogRes.data.count > 0, 'Admin catalog must return published items');

  const adminPatchRes = await request('PATCH', '/api/admin/catalog', {
    postId: createdPostId,
    status: 'ARCHIVED',
  }, adminAuth);
  assert.strictEqual(adminPatchRes.status, 200);
  assert.strictEqual(adminPatchRes.data.post.status, 'ARCHIVED');
  console.log('✓ Test 16: Admin Catalog GET & PATCH passed (Moderation verified)');
  passed++;

  // 17. Frontend Routes Verification across all public & panel pages + SEO files
  const routesToVerify = [
    '/',
    '/explore',
    '/creators',
    '/pricing',
    '/about',
    '/blog',
    '/support',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/dashboard',
    '/creator-studio',
    '/admin',
    '/chat',
    '/checkout/status',
    '/creator/luna-rae',
    '/creator/ellie',
    '/creator/mia-carter',
    '/creators/mia-carter',
    '/terms',
    '/privacy',
    '/content-policy',
  ];

  for (const route of routesToVerify) {
    const pageRes = await request('GET', route);
    assert.strictEqual(pageRes.status, 200, `Route ${route} must return 200 OK`);
    assert.ok(
      typeof pageRes.data === 'string' && !pageRes.data.includes('Application error'),
      `Route ${route} must render without Next.js application errors`
    );
  }

  const homeHtmlRes = await request('GET', '/');
  const homeHead = typeof homeHtmlRes.data === 'string' ? homeHtmlRes.data.split('</head>')[0] : '';
  assert.ok(
    typeof homeHtmlRes.data === 'string' &&
      homeHead.includes('The Mirage World') &&
      homeHead.includes('application/ld+json') &&
      homeHead.includes('rel="canonical"') &&
      homeHead.includes('https://themirage.world') &&
      homeHead.includes('og:site_name') &&
      homeHead.includes('23rhHhhlsp8EEuLqb0IYCamLCtlRhAr2jk7FZorjO3w') &&
      !/noindex/i.test(homeHead) &&
      homeHtmlRes.data.includes('/creator/') &&
      homeHtmlRes.data.includes('href="/blog"') &&
      homeHtmlRes.data.includes('href="/support"'),
    'Homepage must expose The Mirage World title/canonical/schema/SSR creators and valid blog/support links without noindex in head'
  );

  const supportTicketRes = await request('POST', '/api/support', {
    name: 'Test Support User',
    email: 'support-test@themirage.vip',
    topic: 'General Inquiry',
    subject: 'Testing Support Desk',
    message: 'Verifying that the support inquiry endpoint creates a ticket ID properly.',
  });
  assert.strictEqual(supportTicketRes.status, 200, 'POST /api/support must accept valid support inquiry');
  assert.ok(supportTicketRes.data.ticketId && supportTicketRes.data.ticketId.startsWith('SUP-'));

  const exploreHtmlRes = await request('GET', '/explore');
  const exploreHead = typeof exploreHtmlRes.data === 'string' ? exploreHtmlRes.data.split('</head>')[0] : '';
  assert.ok(
    typeof exploreHtmlRes.data === 'string' &&
      exploreHead.includes('https://themirage.world/explore'),
    'Explore page must expose its own canonical URL'
  );

  const loginHtmlRes = await request('GET', '/login');
  const loginHead = typeof loginHtmlRes.data === 'string' ? loginHtmlRes.data.split('</head>')[0] : '';
  assert.ok(
    typeof loginHtmlRes.data === 'string' &&
      loginHead.includes('noindex'),
    'Private/auth routes like /login must expose noindex meta'
  );

  const sitemapRes = await request('GET', '/sitemap.xml');
  assert.strictEqual(sitemapRes.status, 200, 'GET /sitemap.xml must return 200');
  assert.ok(
    typeof sitemapRes.data === 'string' && sitemapRes.data.includes('<urlset'),
    '/sitemap.xml must render valid XML urlset'
  );

  const robotsRes = await request('GET', '/robots.txt');
  assert.strictEqual(robotsRes.status, 200, 'GET /robots.txt must return 200');
  assert.ok(
    typeof robotsRes.data === 'string' && robotsRes.data.includes('Sitemap:'),
    '/robots.txt must expose Sitemap directive'
  );

  for (const assetPath of ['/favicon.ico', '/icon-192.png', '/icon-512.png', '/assets/og-mirage.png']) {
    const assetRes = await request('GET', assetPath);
    assert.strictEqual(assetRes.status, 200, `Asset ${assetPath} must return 200 OK`);
  }

  const creatorRouteRes = await request('GET', '/creator/mia-carter');
  assert.ok(
    typeof creatorRouteRes.data === 'string' &&
      creatorRouteRes.data.includes('Mia Carter (@mia-carter)') &&
      creatorRouteRes.data.includes('https://themirage.world/creator/mia-carter')
  );
  const ellieRouteRes = await request('GET', '/creator/ellie');
  assert.ok(typeof ellieRouteRes.data === 'string' && ellieRouteRes.data.includes('Ellie (@ellie)'));
  console.log(`✓ Test 17: All ${routesToVerify.length} Frontend Routes, SEO sitemap/robots & Favicons returned 200 OK`);
  passed++;

  // 18. Real User Registration -> Admin User Accounts & Creators Sync
  const uniqueSubEmail = `newsub_${Date.now()}@themirage.vip`;
  const subRegRes = await request('POST', '/api/auth/register', {
    name: 'Real New Subscriber',
    username: `realsub_${Date.now()}`,
    email: uniqueSubEmail,
    password: 'SecretPassword123',
    role: 'SUBSCRIBER',
  });
  assert.strictEqual(subRegRes.status, 200);
  const newSubId = subRegRes.data.user.id;
  const newSubAuth = { Authorization: `Bearer ${subRegRes.data.token}` };

  const adminUsersRes = await request('GET', '/api/admin/users', null, adminAuth);
  assert.strictEqual(adminUsersRes.status, 200);
  assert.ok(adminUsersRes.data.users.some(u => u.email === uniqueSubEmail), 'Registered subscriber must immediately appear in Admin Users');

  const uniqueCreatorEmail = `newcreator_${Date.now()}@themirage.vip`;
  const creatorRegRes = await request('POST', '/api/auth/register', {
    name: 'Elena Live Creator',
    username: `elena_live_${Date.now()}`,
    email: uniqueCreatorEmail,
    password: 'SecretPassword123',
    role: 'CREATOR',
    monthlyPrice: 19.99,
  });
  assert.strictEqual(creatorRegRes.status, 200);

  const adminCreatorsRes = await request('GET', '/api/admin/creators', null, adminAuth);
  assert.strictEqual(adminCreatorsRes.status, 200);
  assert.ok(adminCreatorsRes.data.creators.some(c => c.name === 'Elena Live Creator'), 'Registered creator must immediately appear in Admin Creators');
  console.log('✓ Test 18: Newly registered Subscriber & Creator live-synced to Admin Panel');
  passed++;

  // 19. Real Follows, Custom Requests & Admin Overview Analytics
  const followRes = await request('POST', '/api/user/follows', { handle: 'luna-rae' }, newSubAuth);
  assert.strictEqual(followRes.status, 200);
  const followsListRes = await request('GET', '/api/user/follows', null, newSubAuth);
  assert.ok(followsListRes.data.follows.some(f => f.creatorHandle === 'luna-rae'));

  const customReqRes = await request('POST', '/api/custom-requests', {
    creatorHandle: 'luna-rae',
    title: 'VIP Integration Custom Clip',
    price: 40.00,
    paid: true,
  }, newSubAuth);
  assert.strictEqual(customReqRes.status, 200);
  const reqId = customReqRes.data.request.id;

  const deliverRes = await request('PATCH', '/api/custom-requests', {
    requestId: reqId,
    action: 'DELIVER',
    deliveredMediaUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
  }, lunaAuth);
  assert.strictEqual(deliverRes.status, 200);
  assert.strictEqual(deliverRes.data.request.status, 'DELIVERED');

  const adminOverviewRes = await request('GET', '/api/admin/overview', null, adminAuth);
  assert.strictEqual(adminOverviewRes.status, 200);
  assert.ok(adminOverviewRes.data.metrics.totalGross > 0);
  console.log('✓ Test 19: Follows, Custom Request Delivery -> Vault, & Admin Live Overview verified');
  passed++;

  // 20. Ellie Creator Profile, Fetish Category Replacement, & Direct File Upload (/api/upload -> /api/uploads/[filename])
  const allCreatorsRes = await request('GET', '/api/creators');
  assert.strictEqual(allCreatorsRes.status, 200);
  assert.ok(
    !allCreatorsRes.data.creators.some((c) => c.category === 'Travel'),
    'No creator should remain in Travel category'
  );
  assert.ok(
    allCreatorsRes.data.creators.some((c) => c.category === 'Fetish'),
    'Fetish category must be present'
  );

  const ellieCreatorRes = await request('GET', '/api/creators?handle=ellie');
  assert.strictEqual(ellieCreatorRes.status, 200);
  assert.strictEqual(ellieCreatorRes.data.creators[0].handle, 'ellie');
  assert.strictEqual(ellieCreatorRes.data.creators[0].category, 'Fetish');

  const elliePreviewsRes = await request('GET', '/api/content/posts?handle=ellie&previews=true');
  assert.strictEqual(elliePreviewsRes.status, 200);
  assert.strictEqual(elliePreviewsRes.data.counts.photos, 3, 'Ellie must have 3 preview photos');
  assert.strictEqual(elliePreviewsRes.data.counts.videos, 2, 'Ellie must have 2 preview videos');

  const uploadRes = await new Promise((resolve, reject) => {
    const boundary = `----MirageBoundary${Date.now()}`;
    const tinyPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    const headerPart = Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="ellie-test.png"\r\nContent-Type: image/png\r\n\r\n`
    );
    const footerPart = Buffer.from(`\r\n--${boundary}--\r\n`);
    const multipartBody = Buffer.concat([headerPart, tinyPng, footerPart]);

    const req = http.request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/upload',
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ellieToken}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': multipartBody.length,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(raw) }));
      }
    );
    req.on('error', reject);
    req.write(multipartBody);
    req.end();
  });

  assert.strictEqual(uploadRes.status, 200, 'POST /api/upload must succeed');
  assert.strictEqual(uploadRes.data.success, true);
  assert.ok(uploadRes.data.url.startsWith('/api/uploads/'), 'Upload URL must be served from /api/uploads/');

  const servedStatus = await new Promise((resolve, reject) => {
    http
      .get(`http://localhost:${PORT}${uploadRes.data.url}`, (res) => {
        res.resume();
        res.on('end', () => resolve({ status: res.statusCode, contentType: res.headers['content-type'] }));
      })
      .on('error', reject);
  });
  assert.strictEqual(servedStatus.status, 200, 'Uploaded image must immediately stream back');
  assert.ok(servedStatus.contentType.includes('image/png'));

  const uploadedDiskPath = path.join(process.cwd(), 'data', 'uploads', uploadRes.data.filename);
  if (fs.existsSync(uploadedDiskPath)) fs.unlinkSync(uploadedDiskPath);

  console.log('✓ Test 20: Ellie Creator Profile, Fetish Category, & Multipart File Upload/Serve verified');
  passed++;

  // 21. Full Panel CRUD Actions (Edit & Delete across Admin Users, Creators, Catalog, Creator Posts, Custom Requests)
  const tempSubRes = await request('POST', '/api/auth/register', {
    name: 'Temp CRUD Fan',
    username: `tempfan_${Date.now()}`,
    email: `tempfan_${Date.now()}@themirage.vip`,
    password: 'SecretPassword123',
    role: 'SUBSCRIBER',
  });
  assert.strictEqual(tempSubRes.status, 200);
  const tempUserId = tempSubRes.data.user.id;

  const editUserRes = await request('PATCH', '/api/admin/users', {
    userId: tempUserId,
    name: 'Edited CRUD Fan',
    status: 'SUSPENDED',
    bio: 'Updated bio from admin panel',
  }, adminAuth);
  assert.strictEqual(editUserRes.status, 200);
  assert.strictEqual(editUserRes.data.user.name, 'Edited CRUD Fan');
  assert.strictEqual(editUserRes.data.user.status, 'SUSPENDED');

  const delUserRes = await request('DELETE', `/api/admin/users?userId=${encodeURIComponent(tempUserId)}`, null, adminAuth);
  assert.strictEqual(delUserRes.status, 200);
  const adminUsersAfterDel = await request('GET', '/api/admin/users', null, adminAuth);
  assert.ok(!adminUsersAfterDel.data.users.some((u) => u.id === tempUserId), 'Deleted user must be removed');

  const tempCreatorRes = await request('POST', '/api/auth/register', {
    name: 'Temp CRUD Creator',
    username: `tempcreator_${Date.now()}`,
    email: `tempcreator_${Date.now()}@themirage.vip`,
    password: 'SecretPassword123',
    role: 'CREATOR',
    monthlyPrice: 12.99,
  });
  assert.strictEqual(tempCreatorRes.status, 200);
  const tempCreatorId = tempCreatorRes.data.user.id;

  const adminAccount = adminUsersAfterDel.data.users.find((u) => u.role === 'ADMIN');
  assert.ok(adminAccount, 'Seeded Admin account must exist');
  const protectedAdminDel = await request('DELETE', `/api/admin/users?userId=${encodeURIComponent(adminAccount.id)}`, null, adminAuth);
  assert.strictEqual(protectedAdminDel.status, 400, 'Admin accounts must be protected from deletion');

  const editCreatorRes = await request('PATCH', '/api/admin/creators', {
    creatorId: tempCreatorId,
    name: 'Edited CRUD Creator',
    category: 'Fetish',
    monthlyPrice: 24.99,
    isVerified: true,
  }, adminAuth);
  assert.strictEqual(editCreatorRes.status, 200);
  assert.strictEqual(editCreatorRes.data.creator.category, 'Fetish');
  assert.strictEqual(editCreatorRes.data.creator.monthlyPrice, 24.99);
  assert.strictEqual(editCreatorRes.data.creator.isVerified, true);

  const delCreatorRes = await request('DELETE', `/api/admin/creators?creatorId=${encodeURIComponent(tempCreatorId)}`, null, adminAuth);
  assert.strictEqual(delCreatorRes.status, 200);

  // Studio Post Edit + Delete
  const studioPostRes = await request('POST', '/api/content/posts', {
    creatorId: 'c1',
    creatorHandle: 'luna-rae',
    creatorName: 'Luna Rae',
    title: 'Temp Studio Post',
    caption: 'Initial caption',
    mediaType: 'IMAGE',
    mediaUrl: '/api/uploads/sample-test.jpg',
    visibility: 'PURCHASE_ONLY',
    price: 19.0,
  }, lunaAuth);
  assert.strictEqual(studioPostRes.status, 200);
  const tempPostId = studioPostRes.data.post.id;

  const studioEditRes = await request('PATCH', '/api/content/posts', {
    postId: tempPostId,
    creatorId: 'c1',
    updates: { title: 'Edited Studio Post', price: 29.5, status: 'DRAFT' },
  }, lunaAuth);
  assert.strictEqual(studioEditRes.status, 200);
  assert.strictEqual(studioEditRes.data.post.title, 'Edited Studio Post');
  assert.strictEqual(studioEditRes.data.post.price, 29.5);

  const adminCatalogEditRes = await request('PATCH', '/api/admin/catalog', {
    postId: tempPostId,
    updates: { title: 'Admin Moderated Title', status: 'PUBLISHED', price: 33.0 },
  }, adminAuth);
  assert.strictEqual(adminCatalogEditRes.status, 200);
  assert.strictEqual(adminCatalogEditRes.data.post.title, 'Admin Moderated Title');

  const delPostRes = await request('DELETE', `/api/content/posts?postId=${encodeURIComponent(tempPostId)}`, null, lunaAuth);
  assert.strictEqual(delPostRes.status, 200);

  // Custom Order Edit & Delete
  const crudOrderRes = await request('POST', '/api/custom-requests', {
    creatorHandle: 'ellie',
    title: 'Temp Custom Order',
    price: 35.0,
    paid: false,
  }, alexAuth);
  assert.strictEqual(crudOrderRes.status, 200);
  const crudOrderId = crudOrderRes.data.request.id;

  const updateOrderRes = await request('PATCH', '/api/custom-requests', {
    requestId: crudOrderId,
    action: 'UPDATE',
    title: 'Updated Custom Order',
    price: 55.0,
  }, ellieAuth);
  assert.strictEqual(updateOrderRes.status, 200);
  assert.strictEqual(updateOrderRes.data.request.price, 55.0);

  const delOrderRes = await request('DELETE', `/api/custom-requests?requestId=${encodeURIComponent(crudOrderId)}`, null, ellieAuth);
  assert.strictEqual(delOrderRes.status, 200);

  console.log('✓ Test 21: Full Panel CRUD (Edit & Delete across Users, Creators, Catalog, Posts, Custom Orders) verified');
  passed++;

  // 22. Two-Way 1-on-1 Chat (Subscriber <-> Creator) & Dynamic User/Creator Profile + Avatar Updates
  const subChatSend = await request('POST', '/api/chat', {
    creator: 'ellie',
    sender: 'user',
    text: 'Hey Ellie, testing 1-on-1 live chat!',
    mediaUrl: '/api/uploads/chat-photo.jpg',
    mediaType: 'IMAGE',
  }, newSubAuth);
  assert.strictEqual(subChatSend.status, 200);
  assert.strictEqual(subChatSend.data.message.sender, 'user');

  const creatorInboxRes = await request(
    'GET',
    '/api/chat?mode=threads&role=CREATOR',
    null,
    ellieAuth
  );
  assert.strictEqual(creatorInboxRes.status, 200);
  assert.strictEqual(creatorInboxRes.data.mode, 'creator');
  assert.ok(
    creatorInboxRes.data.conversations.some(
      (c) => c.userId === newSubId && c.lastMessage.includes('testing 1-on-1 live chat')
    ),
    'Creator inbox must show subscriber incoming 1-on-1 message'
  );

  const creatorReplyRes = await request('POST', '/api/chat', {
    userId: newSubId,
    creator: 'ellie',
    sender: 'creator',
    text: 'Hey! Received your message in Creator Inbox!',
  }, ellieAuth);
  assert.strictEqual(creatorReplyRes.status, 200);

  const threadVerifyRes = await request('GET', '/api/chat?creator=ellie', null, newSubAuth);
  assert.strictEqual(threadVerifyRes.status, 200);
  assert.strictEqual(threadVerifyRes.data.messages.length, 2, 'Both Subscriber and Creator messages must sync');
  assert.strictEqual(threadVerifyRes.data.messages[1].sender, 'creator');

  const subProfileUpdate = await request('PATCH', '/api/user/profile', {
    name: 'Updated Dynamic Fan',
    bio: 'Dynamic member bio',
    avatar: '/api/uploads/fan-avatar-test.jpg',
    banner: '/api/uploads/fan-banner-test.jpg',
  }, newSubAuth);
  assert.strictEqual(subProfileUpdate.status, 200);
  assert.strictEqual(subProfileUpdate.data.user.avatar, '/api/uploads/fan-avatar-test.jpg');
  assert.strictEqual(subProfileUpdate.data.user.banner, '/api/uploads/fan-banner-test.jpg');

  const getSubProfile = await request('GET', '/api/user/profile', null, newSubAuth);
  assert.strictEqual(getSubProfile.status, 200);
  assert.strictEqual(getSubProfile.data.user.name, 'Updated Dynamic Fan');
  assert.strictEqual(getSubProfile.data.user.avatar, '/api/uploads/fan-avatar-test.jpg');
  assert.strictEqual(getSubProfile.data.user.banner, '/api/uploads/fan-banner-test.jpg');

  const creatorAvatarPatch = await request('PATCH', '/api/creators', {
    avatar: '/api/uploads/ellie-avatar-updated.jpg',
    banner: '/api/uploads/ellie-banner-updated.jpg',
  }, ellieAuth);
  assert.strictEqual(creatorAvatarPatch.status, 200);
  assert.strictEqual(creatorAvatarPatch.data.creator.avatar, '/api/uploads/ellie-avatar-updated.jpg');
  assert.strictEqual(creatorAvatarPatch.data.creator.banner, '/api/uploads/ellie-banner-updated.jpg');

  const ellieUserSyncRes = await request('GET', '/api/user/profile', null, ellieAuth);
  assert.strictEqual(ellieUserSyncRes.status, 200);
  assert.strictEqual(ellieUserSyncRes.data.user.avatar, '/api/uploads/ellie-avatar-updated.jpg');
  assert.strictEqual(ellieUserSyncRes.data.user.banner, '/api/uploads/ellie-banner-updated.jpg');

  const adminOwnProfilePatch = await request('PATCH', '/api/user/profile', {
    avatar: '/api/uploads/admin-avatar.jpg',
    banner: '/api/uploads/admin-banner.jpg',
  }, adminAuth);
  assert.strictEqual(adminOwnProfilePatch.status, 200);
  assert.strictEqual(adminOwnProfilePatch.data.user.avatar, '/api/uploads/admin-avatar.jpg');
  assert.strictEqual(adminOwnProfilePatch.data.user.banner, '/api/uploads/admin-banner.jpg');

  // Public stats + Post Like persistence check
  const creatorsStatsRes = await request('GET', '/api/creators');
  assert.strictEqual(creatorsStatsRes.status, 200);
  assert.ok(creatorsStatsRes.data.stats.totalCreators > 0);
  assert.ok(creatorsStatsRes.data.stats.creatorCommissionPercent > 0);

  const likePostRes = await request('PATCH', '/api/content/posts', {
    postId: 'post-luna-prev-img-1',
    action: 'LIKE',
  });
  assert.strictEqual(likePostRes.status, 200);
  assert.ok(likePostRes.data.post.likeCount > 0);

  console.log('✓ Test 22: Two-Way 1-on-1 Chat & Dynamic User/Creator Profile Avatar Sync verified');
  passed++;

  // 23. Strict Auth Isolation & Zero Profile-Switching Enforcement
  const unauthChecks = await Promise.all([
    request('GET', '/api/auth/me'),
    request('GET', '/api/admin/overview'),
    request('GET', '/api/admin/users'),
    request('GET', '/api/creator/earnings?creatorId=c1'),
    request('GET', '/api/chat?mode=threads'),
    request('GET', '/api/user/purchases'),
    request('GET', '/api/user/profile'),
    request('GET', '/api/content/posts?studio=true&handle=luna-rae'),
  ]);
  for (const res of unauthChecks) {
    assert.strictEqual(res.status, 401, 'Protected endpoint without session must return 401');
  }

  // Subscriber cannot open Admin, Creator Earnings, Creator Studio feed, Creator Inbox, or update Creators
  assert.strictEqual((await request('GET', '/api/admin/overview', null, newSubAuth)).status, 403);
  assert.strictEqual((await request('GET', '/api/creator/earnings?creatorId=c1', null, newSubAuth)).status, 403);
  assert.strictEqual((await request('GET', '/api/content/posts?studio=true&handle=luna-rae', null, newSubAuth)).status, 403);
  assert.strictEqual((await request('GET', '/api/chat?mode=threads&role=CREATOR', null, newSubAuth)).status, 403);
  assert.strictEqual((await request('PATCH', '/api/creators', { handle: 'ellie', monthlyPrice: 55 }, newSubAuth)).status, 403);

  // Subscriber cannot read another subscriber's private chat thread or profile
  assert.strictEqual((await request('GET', '/api/chat?userId=usr-1&creator=luna-rae', null, newSubAuth)).status, 403);
  const subSpoofProf = await request('GET', '/api/user/profile?userId=usr-1', null, newSubAuth);
  assert.strictEqual(subSpoofProf.status, 200);
  assert.strictEqual(subSpoofProf.data.user.id, newSubId, 'Profile GET must strictly return own profile only');

  // Creator Luna cannot switch into Ellie's chat inbox, reply as Ellie, or modify Ellie's creator pricing
  assert.strictEqual((await request('GET', `/api/chat?userId=${encodeURIComponent(newSubId)}&creator=ellie`, null, lunaAuth)).status, 403);
  assert.strictEqual(
    (
      await request(
        'POST',
        '/api/chat',
        { userId: newSubId, creator: 'ellie', sender: 'creator', text: 'Impersonate check' },
        lunaAuth
      )
    ).status,
    403
  );
  const lunaSpoofPatch = await request('PATCH', '/api/creators', { handle: 'ellie', bio: 'Spoof attempt' }, lunaAuth);
  assert.strictEqual(lunaSpoofPatch.status, 200);
  assert.strictEqual(lunaSpoofPatch.data.creator.handle, 'luna-rae', 'Creator PATCH must lock strictly to own creator profile');
  const ellieVerifyAfter = await request('GET', '/api/creators?handle=ellie');
  assert.ok(!ellieVerifyAfter.data.creators[0].bio.includes('Spoof attempt'), 'Ellie profile must remain untouched');

  // Cookie session verification & Logout clearing
  const meCookieRes = await request('GET', '/api/auth/me', null, { Cookie: `mirage_token=${lunaToken}` });
  assert.strictEqual(meCookieRes.status, 200);
  assert.strictEqual(meCookieRes.data.user.creatorHandle, 'luna-rae');

  const logoutRes = await request('POST', '/api/auth/logout');
  assert.strictEqual(logoutRes.status, 200);
  const logoutCookie = [].concat(logoutRes.headers['set-cookie'] || []).join(';');
  assert.ok(logoutCookie.includes('mirage_token=;'), 'Logout must clear mirage_token session cookie');

  console.log('✓ Test 23: Strict Auth Isolation & Zero Profile-Switching Enforcement verified');
  passed++;

  // 24. Admin Full Dynamic Control: Create User/Creator, Update Media, Suspend Filtering, Orders & Subscriptions
  const tempSuffix = Date.now();
  const adminCreateCreator = await request('POST', '/api/admin/creators', {
    name: 'Admin Created Star',
    handle: `adminstar-${tempSuffix}`,
    email: `adminstar-${tempSuffix}@themirage.vip`,
    password: 'CreatorPass123!',
    category: 'Glamour',
    monthlyPrice: 14.99,
    bio: 'Created directly from Admin Panel.',
    avatar: '/api/uploads/adminstar-avatar.jpg',
    banner: '/api/uploads/adminstar-banner.jpg',
    isVerified: true,
  }, adminAuth);
  assert.strictEqual(adminCreateCreator.status, 200, 'Admin POST /api/admin/creators should succeed');
  const createdCreatorId = adminCreateCreator.data.creator.id;
  const createdCreatorHandle = adminCreateCreator.data.creator.handle;
  assert.strictEqual(adminCreateCreator.data.creator.avatar, '/api/uploads/adminstar-avatar.jpg');

  const adminCreateUser = await request('POST', '/api/admin/users', {
    name: 'Admin Created Member',
    username: `adminfan_${tempSuffix}`,
    email: `adminfan-${tempSuffix}@themirage.vip`,
    password: 'MemberPass123!',
    role: 'SUBSCRIBER',
  }, adminAuth);
  assert.strictEqual(adminCreateUser.status, 200, 'Admin POST /api/admin/users should succeed');
  const createdUserId = adminCreateUser.data.user.id;

  // Update avatar/banner and suspend creator
  const adminSuspendCreator = await request('PATCH', '/api/admin/creators', {
    creatorId: createdCreatorId,
    avatar: '/api/uploads/adminstar-avatar-v2.jpg',
    banner: '/api/uploads/adminstar-banner-v2.jpg',
    status: 'SUSPENDED',
  }, adminAuth);
  assert.strictEqual(adminSuspendCreator.status, 200);
  assert.strictEqual(adminSuspendCreator.data.creator.status, 'SUSPENDED');
  assert.strictEqual(adminSuspendCreator.data.creator.avatar, '/api/uploads/adminstar-avatar-v2.jpg');

  // Public creators list must hide suspended creator, while Admin creators & overview still show it
  const pubAfterSuspend = await request('GET', `/api/creators?handle=${encodeURIComponent(createdCreatorHandle)}`);
  assert.strictEqual(pubAfterSuspend.status, 200);
  assert.strictEqual(pubAfterSuspend.data.creators.length, 0, 'Suspended creator must be hidden from public discovery');

  const adminListAfterSuspend = await request('GET', '/api/admin/creators', null, adminAuth);
  assert.strictEqual(adminListAfterSuspend.status, 200);
  assert.ok(adminListAfterSuspend.data.creators.some((c) => c.id === createdCreatorId), 'Admin list must still retain suspended creator');

  // Suspended creator must reject new subscriptions and custom requests
  const blockedSub = await request('POST', '/api/subscriptions/checkout', {
    creatorId: createdCreatorId,
    amount: 14.99,
  }, newSubAuth);
  assert.strictEqual(blockedSub.status, 400, 'Checkout for suspended creator must fail cleanly');

  const blockedOrder = await request('POST', '/api/custom-requests', {
    creatorHandle: createdCreatorHandle,
    title: 'Blocked Suspended Order',
    price: 30,
  }, newSubAuth);
  assert.strictEqual(blockedOrder.status, 400, 'Custom request for suspended creator must fail cleanly');

  // Reactivate creator -> test custom order & subscription management via Admin
  const adminReactivate = await request('PATCH', '/api/admin/creators', {
    creatorId: createdCreatorId,
    status: 'ACTIVE',
  }, adminAuth);
  assert.strictEqual(adminReactivate.status, 200);
  assert.strictEqual(adminReactivate.data.creator.status, 'ACTIVE');

  const subActiveRes = await request('POST', '/api/subscriptions/checkout', {
    creatorId: createdCreatorId,
    amount: 14.99,
  }, newSubAuth);
  assert.strictEqual(subActiveRes.status, 200);

  const adminSubsList = await request('GET', '/api/admin/subscriptions', null, adminAuth);
  assert.strictEqual(adminSubsList.status, 200);
  const matchingSub = adminSubsList.data.subscriptions.find((s) => s.creatorId === createdCreatorId);
  assert.ok(matchingSub, 'Admin subscriptions endpoint must list active subscription');

  const adminCancelSub = await request('PATCH', '/api/admin/subscriptions', {
    subscriptionId: matchingSub.id,
    status: 'CANCELLED',
  }, adminAuth);
  assert.strictEqual(adminCancelSub.status, 200);
  assert.strictEqual(adminCancelSub.data.subscription.status, 'CANCELLED');

  const adminOrderCreate = await request('POST', '/api/custom-requests', {
    creatorHandle: createdCreatorHandle,
    customerId: createdUserId,
    title: 'Admin Managed Order',
    price: 45,
    paid: true,
  }, adminAuth);
  assert.strictEqual(adminOrderCreate.status, 200);
  const adminOrderId = adminOrderCreate.data.request.id;

  const adminOrderDeliver = await request('PATCH', '/api/custom-requests', {
    requestId: adminOrderId,
    action: 'DELIVER',
    deliveredMediaUrl: '/api/uploads/admin-delivered.mp4',
  }, adminAuth);
  assert.strictEqual(adminOrderDeliver.status, 200);
  assert.strictEqual(adminOrderDeliver.data.request.status, 'DELIVERED');

  const adminEditUserMedia = await request('PATCH', '/api/admin/users', {
    userId: createdUserId,
    avatar: '/api/uploads/edited-user-avatar.jpg',
    banner: '/api/uploads/edited-user-banner.jpg',
  }, adminAuth);
  assert.strictEqual(adminEditUserMedia.status, 200);
  assert.strictEqual(adminEditUserMedia.data.user.avatar, '/api/uploads/edited-user-avatar.jpg');
  assert.strictEqual(adminEditUserMedia.data.user.banner, '/api/uploads/edited-user-banner.jpg');

  // Cleanup temp records
  await request('DELETE', `/api/custom-requests?requestId=${encodeURIComponent(adminOrderId)}`, null, adminAuth);
  await request('DELETE', `/api/admin/subscriptions?subscriptionId=${encodeURIComponent(matchingSub.id)}`, null, adminAuth);
  assert.strictEqual((await request('DELETE', `/api/admin/creators?creatorId=${encodeURIComponent(createdCreatorId)}`, null, adminAuth)).status, 200);
  assert.strictEqual((await request('DELETE', `/api/admin/users?userId=${encodeURIComponent(createdUserId)}`, null, adminAuth)).status, 200);

  console.log('✓ Test 24: Admin Full Dynamic Management, Suspension Filtering, Orders & Subscriptions verified');
  passed++;

  // 25. PayRam Crypto Payment Gateway Integration, Signed Webhooks & Live Polling
  const crypto = require('crypto');
  const mockInvoices = new Map();
  let mockRefCounter = 1;
  const MOCK_PAYRAM_PORT = 13099;
  const MOCK_API_KEY = 'payram_live_test_key_2026';
  const MOCK_WEBHOOK_SECRET = 'payram_hmac_secret_2026';

  const mockPayramServer = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      if (req.headers['api-key'] !== MOCK_API_KEY) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid API-Key' }));
        return;
      }
      if (req.method === 'POST' && req.url === '/api/v1/payment') {
        const parsed = JSON.parse(body || '{}');
        const refId = `pr_ref_${mockRefCounter++}`;
        mockInvoices.set(refId, { status: 'OPEN', ...parsed });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            reference_id: refId,
            url: `http://127.0.0.1:${MOCK_PAYRAM_PORT}/checkout/${refId}`,
          })
        );
        return;
      }
      if (req.method === 'GET' && req.url.startsWith('/api/v1/payment/reference/')) {
        const refId = decodeURIComponent(req.url.replace('/api/v1/payment/reference/', ''));
        const inv = mockInvoices.get(refId);
        if (!inv) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Reference not found' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            reference_id: refId,
            status: inv.status,
            currency: 'USDC',
            blockchain: 'BASE',
            txid: inv.txid || '0xpayramtesttx123',
          })
        );
        return;
      }
      res.writeHead(404);
      res.end();
    });
  });

  await new Promise((resolve) => mockPayramServer.listen(MOCK_PAYRAM_PORT, '127.0.0.1', resolve));

  try {
    // Enable PayRam via Admin settings
    const enablePayramRes = await request('PATCH', '/api/admin/settings', {
      paymentGatewayMode: 'PAYRAM',
      payramBaseUrl: `http://127.0.0.1:${MOCK_PAYRAM_PORT}`,
      payramApiKey: MOCK_API_KEY,
      payramWebhookSecret: MOCK_WEBHOOK_SECRET,
    }, adminAuth);
    assert.strictEqual(enablePayramRes.status, 200);
    assert.strictEqual(enablePayramRes.data.payram.active, true);

    const testConnRes = await request('GET', '/api/admin/settings?testPayram=true', null, adminAuth);
    assert.strictEqual(testConnRes.status, 200);
    assert.strictEqual(testConnRes.data.connectionTest.reachable, true);

    const testPostConnRes = await request('POST', '/api/admin/settings', {
      payramBaseUrl: `http://127.0.0.1:${MOCK_PAYRAM_PORT}`,
      payramApiKey: MOCK_API_KEY,
    }, adminAuth);
    assert.strictEqual(testPostConnRes.status, 200);
    assert.strictEqual(testPostConnRes.data.connectionTest.reachable, true);

    const testBadConnRes = await request('POST', '/api/admin/settings', {
      payramBaseUrl: `http://127.0.0.1:${MOCK_PAYRAM_PORT}`,
      payramApiKey: 'wrong_key_test',
    }, adminAuth);
    assert.strictEqual(testBadConnRes.status, 200);
    assert.strictEqual(testBadConnRes.data.connectionTest.reachable, false);
    assert.strictEqual(testBadConnRes.data.connectionTest.httpStatus, 401);

    // Checkout PPV via PayRam returns redirect checkoutUrl & referenceId
    const ppvPayramPost = await request('POST', '/api/content/posts', {
      creatorId: 'c1',
      creatorHandle: 'luna-rae',
      title: 'PayRam Exclusive Clip',
      mediaType: 'VIDEO',
      mediaUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1200',
      visibility: 'PURCHASE_ONLY',
      price: 33.0,
      status: 'PUBLISHED',
    }, lunaAuth);
    assert.strictEqual(ppvPayramPost.status, 200);
    const payramPostId = ppvPayramPost.data.post.id;

    const payramPpvInit = await request('POST', '/api/content/purchase', { postId: payramPostId }, newSubAuth);
    assert.strictEqual(payramPpvInit.status, 200);
    assert.strictEqual(payramPpvInit.data.requiresRedirect, true);
    const ppvRefId = payramPpvInit.data.referenceId;
    assert.ok(payramPpvInit.data.checkoutUrl.includes(ppvRefId));

    // Spoofed PayRam webhook must fail 401
    const spoofWebhook = await request('POST', '/api/webhooks/payram', {
      reference_id: ppvRefId,
      status: 'FILLED',
    });
    assert.strictEqual(spoofWebhook.status, 401, 'Unauthenticated PayRam webhook must return 401');

    // Valid HMAC-SHA256 signed PayRam webhook must settle & unlock PPV post idempotently
    const webhookBodyObj = {
      event: 'payment.confirmed',
      reference_id: ppvRefId,
      status: 'FILLED',
      amount: 33.0,
      currency: 'USDC',
      blockchain: 'BASE',
      txid: '0xbase_confirmed_hash_99',
    };
    const rawWebhookStr = JSON.stringify(webhookBodyObj);
    const sigHex = crypto.createHmac('sha256', MOCK_WEBHOOK_SECRET).update(rawWebhookStr, 'utf8').digest('hex');

    const signedWebhookRes = await request('POST', '/api/webhooks/payram', webhookBodyObj, {
      'X-Payram-Signature': sigHex,
    });
    assert.strictEqual(signedWebhookRes.status, 200);
    assert.strictEqual(signedWebhookRes.data.settled, true);
    assert.strictEqual(signedWebhookRes.data.alreadySettled, false);

    // Replay webhook -> idempotent alreadySettled: true
    const replayWebhookRes = await request('POST', '/api/webhooks/payram', webhookBodyObj, {
      'X-Payram-Signature': sigHex,
    });
    assert.strictEqual(replayWebhookRes.status, 200);
    assert.strictEqual(replayWebhookRes.data.alreadySettled, true);

    // Media must now be authorized for newSubAuth
    const unlockedMediaRes = await request('GET', `/api/media/${payramPostId}`, null, newSubAuth);
    assert.strictEqual(unlockedMediaRes.status, 200);
    assert.strictEqual(unlockedMediaRes.data.authorized, true);

    // Subscription checkout + polling auto-settlement check
    const subInitRes = await request('POST', '/api/subscriptions/checkout', {
      creatorId: 'c3',
      amount: 7.99,
    }, newSubAuth);
    assert.strictEqual(subInitRes.status, 200);
    assert.strictEqual(subInitRes.data.requiresRedirect, true);
    const subRefId = subInitRes.data.referenceId;

    // Simulate blockchain fill on PayRam server & verify status polling settles automatically
    mockInvoices.get(subRefId).status = 'FILLED';
    const pollSubRes = await request('GET', `/api/payments/payram/status?referenceId=${encodeURIComponent(subRefId)}`, null, newSubAuth);
    assert.strictEqual(pollSubRes.status, 200);
    assert.strictEqual(pollSubRes.data.settled, true);
    assert.strictEqual(pollSubRes.data.payment.status, 'FILLED');

    // Legacy webhook must reject unauthenticated requests when PayRam is active
    const spoofLegacyWebhook = await request('POST', '/api/webhooks/payment', {
      eventId: `spoof_evt_${Date.now()}`,
      eventType: 'payment_intent.succeeded',
      data: { type: 'SUBSCRIPTION', creatorId: 'c1', userId: newSubId },
    });
    assert.strictEqual(spoofLegacyWebhook.status, 401, 'Legacy /api/webhooks/payment must reject unauthenticated requests when PayRam is active');

    // Custom request with paid=true while PayRam is active must create an unpaid PayRam invoice instead of granting free access
    const payramCustomInit = await request('POST', '/api/custom-requests', {
      creatorHandle: 'luna-rae',
      title: 'PayRam Custom Commission Test',
      price: 40,
      paid: true,
    }, newSubAuth);
    assert.strictEqual(payramCustomInit.status, 200);
    assert.strictEqual(payramCustomInit.data.requiresRedirect, true);
    assert.strictEqual(payramCustomInit.data.request.status, 'PENDING_PAYMENT');
    const custRefId = payramCustomInit.data.referenceId;
    mockInvoices.get(custRefId).status = 'FILLED';
    const pollCustRes = await request('GET', `/api/payments/payram/status?referenceId=${encodeURIComponent(custRefId)}`, null, newSubAuth);
    assert.strictEqual(pollCustRes.status, 200);
    assert.strictEqual(pollCustRes.data.settled, true);
  } finally {
    // Restore sandbox mode & close mock server
    await request('PATCH', '/api/admin/settings', {
      paymentGatewayMode: 'SANDBOX',
      payramApiKey: '',
      payramWebhookSecret: '',
    }, adminAuth);
    mockPayramServer.close();
  }

  console.log('✓ Test 25: PayRam Crypto Gateway Checkout, HMAC Webhook Settlement & Polling verified');
  passed++;

  // 26. Custom Request Creator Isolation, Security Hardening & SEO Regression Suite
  const creatorsLookupRes = await request('GET', '/api/creators');
  assert.strictEqual(creatorsLookupRes.status, 200);
  const lunaProfile = creatorsLookupRes.data.creators.find((c) => c.handle === 'luna-rae');
  const ellieProfile = creatorsLookupRes.data.creators.find((c) => c.handle === 'ellie');
  assert.ok(lunaProfile && ellieProfile, 'Seeded Luna Rae and Ellie creators must exist');

  const suffix = Date.now();
  const lunaCustomRes = await request(
    'POST',
    '/api/custom-requests',
    {
      creatorHandle: 'luna-rae',
      title: `Scoped Luna Request ${suffix}`,
      description: 'Strictly for Luna Rae only',
      price: 45,
      paid: false,
    },
    newSubAuth
  );
  assert.strictEqual(lunaCustomRes.status, 200);
  const lunaReqId = lunaCustomRes.data.request.id;

  const ellieCustomRes = await request(
    'POST',
    '/api/custom-requests',
    {
      creatorHandle: 'ellie',
      title: `Scoped Ellie Request ${suffix}`,
      description: 'Strictly for Ellie only',
      price: 55,
      paid: false,
    },
    newSubAuth
  );
  assert.strictEqual(ellieCustomRes.status, 200);
  const ellieReqId = ellieCustomRes.data.request.id;
  assert.notStrictEqual(lunaReqId, ellieReqId, 'Distinct custom requests must receive unique IDs');

  // Subscriber chat thread filtering by creatorId must isolate per-creator orders
  const subLunaThread = await request('GET', '/api/custom-requests?creatorId=luna-rae', null, newSubAuth);
  assert.strictEqual(subLunaThread.status, 200);
  assert.ok(subLunaThread.data.requests.some((r) => r.id === lunaReqId), 'Luna thread must include Luna request');
  assert.ok(!subLunaThread.data.requests.some((r) => r.id === ellieReqId), 'Luna thread must NOT leak Ellie request');
  assert.ok(
    subLunaThread.data.requests.every((r) => r.creatorId === lunaProfile.id),
    'All requests in Luna chat filter must belong to Luna'
  );

  const subEllieThread = await request('GET', '/api/custom-requests?creatorId=ellie', null, newSubAuth);
  assert.strictEqual(subEllieThread.status, 200);
  assert.ok(subEllieThread.data.requests.some((r) => r.id === ellieReqId), 'Ellie thread must include Ellie request');
  assert.ok(!subEllieThread.data.requests.some((r) => r.id === lunaReqId), 'Ellie thread must NOT leak Luna request');
  assert.ok(
    subEllieThread.data.requests.every((r) => r.creatorId === ellieProfile.id),
    'All requests in Ellie chat filter must belong to Ellie'
  );

  // Creator Studio / Inbox view must strictly see only orders addressed to that creator
  const lunaInbox = await request('GET', '/api/custom-requests', null, lunaAuth);
  assert.strictEqual(lunaInbox.status, 200);
  assert.ok(lunaInbox.data.requests.some((r) => r.id === lunaReqId));
  assert.ok(!lunaInbox.data.requests.some((r) => r.id === ellieReqId));

  const ellieInbox = await request('GET', '/api/custom-requests', null, ellieAuth);
  assert.strictEqual(ellieInbox.status, 200);
  assert.ok(ellieInbox.data.requests.some((r) => r.id === ellieReqId));
  assert.ok(!ellieInbox.data.requests.some((r) => r.id === lunaReqId));

  // Creator-as-fan chat scoping & self-request block
  const c2cRes = await request(
    'POST',
    '/api/custom-requests',
    {
      creatorHandle: 'ellie',
      title: `Creator To Creator Req ${suffix}`,
      price: 30,
      paid: false,
    },
    lunaAuth
  );
  assert.strictEqual(c2cRes.status, 200);
  const c2cReqId = c2cRes.data.request.id;

  const lunaAsFanEllieThread = await request('GET', '/api/custom-requests?creatorId=ellie', null, lunaAuth);
  assert.strictEqual(lunaAsFanEllieThread.status, 200);
  assert.ok(
    lunaAsFanEllieThread.data.requests.some((r) => r.id === c2cReqId),
    'Creator chatting with another creator as fan must see their sent request'
  );
  const lunaInboxAfterC2c = await request('GET', '/api/custom-requests', null, lunaAuth);
  assert.ok(
    !lunaInboxAfterC2c.data.requests.some((r) => r.id === c2cReqId),
    'Creator Studio inbox must NOT include outbound fan requests sent to another creator'
  );

  const selfReqRes = await request(
    'POST',
    '/api/custom-requests',
    {
      creatorHandle: 'luna-rae',
      title: 'Invalid Self Request',
      price: 25,
    },
    lunaAuth
  );
  assert.strictEqual(selfReqRes.status, 400, 'Creator must be blocked from sending a custom request to self');

  // Admin status-only PATCH must never return passwordHash, and suspended user JWT must be blocked with 403
  const statusPatchRes = await request('PATCH', '/api/admin/users', { userId: newSubId, status: 'SUSPENDED' }, adminAuth);
  assert.strictEqual(statusPatchRes.status, 200);
  assert.ok(!('passwordHash' in statusPatchRes.data.user), 'Admin user PATCH must sanitize passwordHash');
  const suspendedChatRes = await request('POST', '/api/chat', { creator: 'luna-rae', text: 'Should be blocked' }, newSubAuth);
  assert.strictEqual(suspendedChatRes.status, 403, 'Suspended user JWT must immediately be denied with 403');
  await request('PATCH', '/api/admin/users', { userId: newSubId, status: 'ACTIVE' }, adminAuth);

  // Reject invalid negative custom request prices & blank whitespace chat messages
  const negPriceRes = await request('POST', '/api/custom-requests', {
    creatorHandle: 'luna-rae',
    title: 'Invalid Negative Order',
    price: -25,
  }, newSubAuth);
  assert.strictEqual(negPriceRes.status, 400, 'Negative custom request price must be rejected with 400');

  const blankChatRes = await request('POST', '/api/chat', {
    creator: 'luna-rae',
    text: '   ',
  }, newSubAuth);
  assert.strictEqual(blankChatRes.status, 400, 'Blank whitespace chat message must be rejected with 400');

  // Subscription checkout must ignore client-tampered price and bill creator canonical monthlyPrice
  const tamperedSubRes = await request(
    'POST',
    '/api/subscriptions/checkout',
    { creatorId: lunaProfile.id, amount: 0.01 },
    newSubAuth
  );
  assert.strictEqual(tamperedSubRes.status, 200);
  const expectedPrice = Number(Number(lunaProfile.monthlyPrice).toFixed(2));
  assert.strictEqual(
    tamperedSubRes.data.transaction.grossAmount,
    expectedPrice,
    'Subscription checkout must enforce canonical monthlyPrice instead of client amount'
  );

  // SVG upload must be rejected (stored XSS protection)
  const boundary = `----MirageTestSvg${suffix}`;
  const svgMultipart =
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="xss.svg"\r\n` +
    `Content-Type: image/svg+xml\r\n\r\n` +
    `<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>\r\n` +
    `--${boundary}--\r\n`;
  const svgUploadRes = await request('POST', '/api/upload', svgMultipart, {
    ...newSubAuth,
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
  });
  assert.strictEqual(svgUploadRes.status, 400, 'SVG file upload must be rejected with 400');

  // Support ticket submission + Admin-only ticket triage lifecycle
  const supportPostRes = await request('POST', '/api/support', {
    name: 'Launch Tester',
    email: 'tester@themirage.vip',
    topic: 'Technical / Bug Report',
    subject: 'Pre-launch support flow check',
    message: 'Verifying support desk creation, admin listing, resolution, and deletion.',
  });
  assert.strictEqual(supportPostRes.status, 200, 'POST /api/support should accept valid ticket');
  assert.ok(supportPostRes.data.ticketId && supportPostRes.data.ticketId.startsWith('SUP-'));

  const subSupportGet = await request('GET', '/api/support', null, newSubAuth);
  assert.strictEqual(subSupportGet.status, 403, 'Non-admin must be blocked from listing support tickets');

  const adminSupportGet = await request('GET', '/api/support', null, adminAuth);
  assert.strictEqual(adminSupportGet.status, 200, 'Admin must be able to list support tickets');
  assert.ok(
    adminSupportGet.data.tickets.some((t) => t.id === supportPostRes.data.ticketId),
    'Newly created support ticket should appear in admin ticket queue'
  );

  const adminSupportPatch = await request(
    'PATCH',
    '/api/support',
    { ticketId: supportPostRes.data.ticketId, status: 'RESOLVED' },
    adminAuth
  );
  assert.strictEqual(adminSupportPatch.status, 200, 'Admin PATCH /api/support should resolve ticket');
  assert.strictEqual(adminSupportPatch.data.ticket.status, 'RESOLVED');

  const adminSupportDel = await request(
    'DELETE',
    `/api/support?ticketId=${encodeURIComponent(supportPostRes.data.ticketId)}`,
    null,
    adminAuth
  );
  assert.strictEqual(adminSupportDel.status, 200, 'Admin DELETE /api/support should delete ticket');

  // Creator profile photo consistency: unique creator avatars & zero foreign creator faces in previews
  const creatorConsistencyRes = await request('GET', '/api/creators');
  assert.strictEqual(creatorConsistencyRes.status, 200);
  const extractMediaKey = (url) => {
    if (!url || typeof url !== 'string') return '';
    const m = url.match(/photo-[0-9]+-[a-zA-Z0-9]+|\/assets\/creators\/[^/]+\/[^/?]+/);
    return m ? m[0] : url.split('?')[0];
  };
  const seededHandles = ['luna-rae', 'sophie-lee', 'mia-carter', 'zara-khan', 'emily-rose', 'aria-vance', 'chloe-bennett', 'elena-rostova', 'ellie'];
  const seededCreatorsList = creatorConsistencyRes.data.creators.filter((c) => seededHandles.includes(c.handle));
  const avatarKeyToHandle = new Map();
  for (const c of seededCreatorsList) {
    const key = extractMediaKey(c.avatar);
    assert.ok(key, `Creator ${c.handle} must have a valid avatar`);
    assert.ok(!avatarKeyToHandle.has(key), `Duplicate creator avatar detected for ${c.handle} and ${avatarKeyToHandle.get(key)}`);
    avatarKeyToHandle.set(key, c.handle);
  }
  for (const c of seededCreatorsList) {
    const prevRes = await request('GET', `/api/content/posts?handle=${encodeURIComponent(c.handle)}&previews=true`);
    assert.strictEqual(prevRes.status, 200);
    const items = [...(prevRes.data.photoPreviews || []), ...(prevRes.data.videoPreviews || [])];
    for (const item of items) {
      for (const fieldUrl of [item.mediaUrl, item.thumbnailUrl]) {
        const key = extractMediaKey(fieldUrl);
        if (key && avatarKeyToHandle.has(key)) {
          assert.strictEqual(
            avatarKeyToHandle.get(key),
            c.handle,
            `Creator ${c.handle} preview leaked portrait belonging to ${avatarKeyToHandle.get(key)}`
          );
        }
      }
    }
  }

  console.log('✓ Test 26: Custom request scoping, user sanitization, canonical checkout pricing, SVG block, support triage & profile photo consistency verified');
  passed++;

  // 27. Hostinger SMTP Integration, Welcome Email, Support Receipt & Password Reset Flow (Mock TCP SMTP Server)
  const capturedEmails = [];
  const mockSmtpServer = net.createServer((sock) => {
    let stage = 'CMD';
    let currentTo = [];
    let currentFrom = '';
    let buf = '';
    let dataBuf = '';

    sock.write('220 smtp.hostinger.com ESMTP Mock\r\n');

    sock.on('data', (chunk) => {
      if (stage === 'DATA') {
        dataBuf += chunk.toString('utf8');
        const endIdx = dataBuf.indexOf('\r\n.\r\n');
        if (endIdx !== -1) {
          const rawMime = dataBuf.slice(0, endIdx);
          const remainder = dataBuf.slice(endIdx + 5);
          // Extract base64 encoded text/html bodies so assertions can inspect decoded URLs cleanly
          const decodedParts = [];
          const partMatches = rawMime.match(/Content-Transfer-Encoding: base64\r\n\r\n([\s\S]*?)(?=\r\n--|$)/g) || [];
          for (const pm of partMatches) {
            const b64 = pm.split('\r\n\r\n')[1] || '';
            decodedParts.push(Buffer.from(b64.replace(/\r\n/g, ''), 'base64').toString('utf8'));
          }
          capturedEmails.push({
            from: currentFrom,
            to: [...currentTo],
            raw: rawMime,
            decodedText: decodedParts.join('\n'),
          });
          stage = 'CMD';
          dataBuf = '';
          sock.write('250 2.0.0 OK: queued\r\n');
          if (remainder) buf += remainder;
        }
        return;
      }

      buf += chunk.toString('utf8');
      while (buf.includes('\r\n')) {
        const idx = buf.indexOf('\r\n');
        const line = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const upper = line.toUpperCase();

        if (stage === 'AUTH_USER') {
          stage = 'AUTH_PASS';
          sock.write('334 UGFzc3dvcmQ6\r\n');
        } else if (stage === 'AUTH_PASS') {
          const passDecoded = Buffer.from(line.trim(), 'base64').toString('utf8');
          if (passDecoded === 'MockSmtpSecret!') {
            stage = 'CMD';
            sock.write('235 2.7.0 Authentication successful\r\n');
          } else {
            stage = 'CMD';
            sock.write('535 5.7.8 Authentication failed\r\n');
          }
        } else if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
          sock.write('250-smtp.hostinger.com\r\n250 AUTH LOGIN PLAIN\r\n');
        } else if (upper.startsWith('AUTH LOGIN')) {
          stage = 'AUTH_USER';
          sock.write('334 VXNlcm5hbWU6\r\n');
        } else if (upper.startsWith('MAIL FROM:')) {
          currentFrom = line.slice(10).trim();
          currentTo = [];
          sock.write('250 2.1.0 OK\r\n');
        } else if (upper.startsWith('RCPT TO:')) {
          currentTo.push(line.slice(8).trim());
          sock.write('250 2.1.5 OK\r\n');
        } else if (upper === 'DATA') {
          stage = 'DATA';
          dataBuf = buf;
          buf = '';
          sock.write('354 Start mail input; end with <CRLF>.<CRLF>\r\n');
          break;
        } else if (upper === 'QUIT') {
          sock.write('221 2.0.0 Bye\r\n');
          sock.end();
        } else {
          sock.write('250 OK\r\n');
        }
      }
    });
  });

  await new Promise((resolve) => mockSmtpServer.listen(0, '127.0.0.1', resolve));
  const mockSmtpPort = mockSmtpServer.address().port;

  try {
    const smtpSaveRes = await request(
      'PATCH',
      '/api/admin/settings',
      {
        smtpHost: '127.0.0.1',
        smtpPort: mockSmtpPort,
        smtpSecure: false,
        smtpUser: 'support@themirage.world',
        smtpPass: 'MockSmtpSecret!',
        smtpFrom: 'The Mirage World <support@themirage.world>',
      },
      adminAuth
    );
    assert.strictEqual(smtpSaveRes.status, 200, 'Admin PATCH /api/admin/settings must accept SMTP config');
    assert.strictEqual(smtpSaveRes.data.email.active, true);
    assert.strictEqual(smtpSaveRes.data.email.hasPassword, true);
    assert.strictEqual(smtpSaveRes.data.settings.smtpPass, '', 'SMTP password must never be leaked in settings JSON');

    const smtpTestRes = await request(
      'POST',
      '/api/admin/settings',
      {
        action: 'testSmtp',
        testRecipient: 'admin-verify@themirage.vip',
      },
      adminAuth
    );
    assert.strictEqual(smtpTestRes.status, 200);
    assert.strictEqual(smtpTestRes.data.smtpTest.reachable, true, 'Admin SMTP test email must reach mock SMTP');
    assert.ok(
      capturedEmails.some((m) => m.to.some((r) => r.includes('admin-verify@themirage.vip'))),
      'Test email must arrive at mock SMTP server'
    );

    const mailUserEmail = `smtp_user_${suffix}@themirage.vip`;
    const mailUserRes = await request('POST', '/api/auth/register', {
      name: 'Mail Verified User',
      username: `mailuser_${suffix}`,
      email: mailUserEmail,
      password: 'OldPassword123!',
      role: 'SUBSCRIBER',
    });
    assert.strictEqual(mailUserRes.status, 200);

    // Wait briefly for non-blocking welcome email delivery
    for (let i = 0; i < 20; i++) {
      if (capturedEmails.some((m) => m.to.some((r) => r.includes(mailUserEmail)))) break;
      await wait(100);
    }
    const welcomeMail = capturedEmails.find((m) => m.to.some((r) => r.includes(mailUserEmail)));
    assert.ok(welcomeMail, 'Registration must dispatch Welcome email over SMTP');
    assert.ok(welcomeMail.decodedText.includes('Mail Verified User'), 'Welcome email must personalize user name');

    const forgotReqRes = await request('POST', '/api/auth/forgot-password', { email: mailUserEmail });
    assert.strictEqual(forgotReqRes.status, 200);

    const resetMail = capturedEmails.find(
      (m) => m.to.some((r) => r.includes(mailUserEmail)) && m.decodedText.includes('/reset-password?token=')
    );
    assert.ok(resetMail, 'Forgot password must email /reset-password?token=... link');

    const tokenMatch = resetMail.decodedText.match(/\/reset-password\?token=([a-f0-9]+)/i);
    assert.ok(tokenMatch && tokenMatch[1], 'Reset link email must include valid hex reset token');
    const resetToken = tokenMatch[1];

    const verifyTokenRes = await request('GET', `/api/auth/reset-password?token=${encodeURIComponent(resetToken)}`);
    assert.strictEqual(verifyTokenRes.status, 200);
    assert.strictEqual(verifyTokenRes.data.valid, true);

    const completeResetRes = await request('POST', '/api/auth/reset-password', {
      token: resetToken,
      password: 'NewPassword456!',
    });
    assert.strictEqual(completeResetRes.status, 200);
    assert.strictEqual(completeResetRes.data.success, true);

    const oldPassLogin = await request('POST', '/api/auth/login', {
      email: mailUserEmail,
      password: 'OldPassword123!',
    });
    assert.strictEqual(oldPassLogin.status, 401, 'Old password must fail after reset');

    const newPassLogin = await request('POST', '/api/auth/login', {
      email: mailUserEmail,
      password: 'NewPassword456!',
    });
    assert.strictEqual(newPassLogin.status, 200, 'New password must log in after reset');

    const replayResetRes = await request('POST', '/api/auth/reset-password', {
      token: resetToken,
      password: 'AnotherPassword789!',
    });
    assert.strictEqual(replayResetRes.status, 400, 'Reset token must be single-use and reject replay');

    console.log('✓ Test 27: Hostinger SMTP transport, welcome email, reset link flow & single-use token verification passed');
    passed++;
  } finally {
    await new Promise((resolve) => mockSmtpServer.close(resolve));
  }

  // 28. Creator Fan Inbox Isolation (Must NEVER show other Creators or Admins; Creators tab only lists Creators)
  const allCreatorsForChatRes = await request('GET', '/api/creators');
  assert.strictEqual(allCreatorsForChatRes.status, 200);
  const allCreatorHandlesSet = new Set(
    (allCreatorsForChatRes.data.creators || []).map((c) => String(c.handle || '').replace(/^@/, '').toLowerCase())
  );
  assert.ok(allCreatorHandlesSet.size >= 5, 'Expected seeded + dynamic creators to check against Fan Inbox');

  const ellieFanInboxRes = await request('GET', '/api/chat?mode=threads&role=CREATOR', null, ellieAuth);
  assert.strictEqual(ellieFanInboxRes.status, 200);
  assert.strictEqual(ellieFanInboxRes.data.mode, 'creator');
  assert.ok(
    ellieFanInboxRes.data.conversations.some((c) => c.userId === newSubId),
    'Fan Inbox must include real fan/subscriber threads'
  );
  assert.ok(
    ellieFanInboxRes.data.conversations.every(
      (c) =>
        !allCreatorHandlesSet.has(String(c.partnerHandle || '').replace(/^@/, '').toLowerCase()) &&
        c.isVerified === false
    ),
    'Creator Fan Inbox must strictly exclude all creators (seeded & dynamic) and never mark fans as verified creators'
  );

  const lunaFanInboxRes = await request('GET', '/api/chat?mode=threads&role=CREATOR', null, lunaAuth);
  assert.strictEqual(lunaFanInboxRes.status, 200);
  assert.ok(
    lunaFanInboxRes.data.conversations.every(
      (c) => !allCreatorHandlesSet.has(String(c.partnerHandle || '').replace(/^@/, '').toLowerCase())
    ),
    'Luna Fan Inbox must strictly exclude all creators'
  );

  // Even after a creator sends a message to another creator via the Creators tab, they must NOT appear in Fan Inbox
  const c2cChatRes = await request(
    'POST',
    '/api/chat',
    { creator: 'ellie', sender: 'user', text: 'Creator-to-creator chat check' },
    lunaAuth
  );
  assert.strictEqual(c2cChatRes.status, 200);
  const ellieFanInboxAfterC2c = await request('GET', '/api/chat?mode=threads&role=CREATOR', null, ellieAuth);
  assert.strictEqual(ellieFanInboxAfterC2c.status, 200);
  assert.ok(
    ellieFanInboxAfterC2c.data.conversations.every(
      (c) => !allCreatorHandlesSet.has(String(c.partnerHandle || '').replace(/^@/, '').toLowerCase())
    ),
    'Fan Inbox must still exclude other creators even after a creator-to-creator message'
  );

  const ellieCreatorsTabRes = await request('GET', '/api/chat?mode=threads&role=SUBSCRIBER', null, ellieAuth);
  assert.strictEqual(ellieCreatorsTabRes.status, 200);
  assert.strictEqual(ellieCreatorsTabRes.data.mode, 'user');
  assert.ok(
    ellieCreatorsTabRes.data.conversations.some((c) => c.creatorHandle === 'luna-rae'),
    'Creators tab must list other active creators'
  );
  assert.ok(
    ellieCreatorsTabRes.data.conversations.every((c) => c.creatorHandle !== 'ellie'),
    'Creators tab must exclude self when browsing other creators'
  );

  console.log('✓ Test 28: Creator Fan Inbox Isolation (zero creators in Fan Inbox, creators only in Creators tab) verified');
  passed++;

  // 29. Public Active Members Display (150K default) & Super Admin Metrics Management
  const initialPubStatsRes = await request('GET', '/api/creators');
  assert.strictEqual(initialPubStatsRes.status, 200);
  assert.strictEqual(initialPubStatsRes.data.stats.totalMembers, 150000);
  assert.strictEqual(initialPubStatsRes.data.stats.totalMembersFormatted, '150K');

  const homeSsrRes = await request('GET', '/');
  assert.strictEqual(homeSsrRes.status, 200);
  assert.ok(
    typeof homeSsrRes.data === 'string' && homeSsrRes.data.includes('150K') && homeSsrRes.data.includes('Active Members'),
    'Homepage SSR must render 150K Active Members'
  );

  // Non-admins cannot mutate platform display counters
  assert.strictEqual(
    (await request('PATCH', '/api/admin/settings', { activeMembersDisplayCount: 999999 }, lunaAuth)).status,
    403
  );
  assert.strictEqual(
    (await request('PATCH', '/api/admin/settings', { activeMembersDisplayCount: 999999 }, newSubAuth)).status,
    403
  );

  // Admin can update homepage Active Members display count & restore 150K
  const set250kRes = await request('PATCH', '/api/admin/settings', { activeMembersDisplayCount: 250000 }, adminAuth);
  assert.strictEqual(set250kRes.status, 200);
  assert.strictEqual(set250kRes.data.settings.activeMembersDisplayCount, 250000);

  const after250kRes = await request('GET', '/api/creators');
  assert.strictEqual(after250kRes.data.stats.totalMembers, 250000);
  assert.strictEqual(after250kRes.data.stats.totalMembersFormatted, '250K');

  const adminOverviewCheck = await request('GET', '/api/admin/overview', null, adminAuth);
  assert.strictEqual(adminOverviewCheck.status, 200);
  assert.ok(adminOverviewCheck.data.metrics.totalUsersCount < 1000, 'Admin internal user count must remain real DB count');

  // Setting to 0 switches back to exact DB user count
  const setZeroRes = await request('PATCH', '/api/admin/settings', { activeMembersDisplayCount: 0 }, adminAuth);
  assert.strictEqual(setZeroRes.status, 200);
  const liveCountRes = await request('GET', '/api/creators');
  assert.strictEqual(liveCountRes.data.stats.totalMembers, liveCountRes.data.stats.realTotalMembers);
  assert.ok(liveCountRes.data.stats.totalMembers < 1000);

  // Restore 150K default
  const restore150kRes = await request('PATCH', '/api/admin/settings', { activeMembersDisplayCount: 150000 }, adminAuth);
  assert.strictEqual(restore150kRes.status, 200);
  assert.strictEqual((await request('GET', '/api/creators')).data.stats.totalMembersFormatted, '150K');

  // Admin can manage creator followers & likes, while creator self-PATCH ignores spoofed counts
  const adminFollowersPatch = await request(
    'PATCH',
    '/api/admin/creators',
    { creatorId: 'c1', followersCount: 225000, likesCount: 450000 },
    adminAuth
  );
  assert.strictEqual(adminFollowersPatch.status, 200);
  assert.strictEqual(adminFollowersPatch.data.creator.followersCount, 225000);
  assert.strictEqual(adminFollowersPatch.data.creator.likesCount, 450000);

  const creatorSpoofMetrics = await request('PATCH', '/api/creators', { followersCount: 999999, likesCount: 999999 }, lunaAuth);
  assert.strictEqual(creatorSpoofMetrics.status, 200);
  const lunaPublicCheck = await request('GET', '/api/creators?handle=luna-rae');
  assert.strictEqual(lunaPublicCheck.data.creators[0].followers, '225K');
  assert.strictEqual(lunaPublicCheck.data.creators[0].likes, '450K');

  // Admin can manage individual post likes count from Catalog
  const adminPostLikesPatch = await request(
    'PATCH',
    '/api/admin/catalog',
    { postId: 'post-luna-prev-img-1', updates: { likeCount: 5400 } },
    adminAuth
  );
  assert.strictEqual(adminPostLikesPatch.status, 200);
  assert.strictEqual(adminPostLikesPatch.data.post.likeCount, 5400);

  console.log('✓ Test 29: Public 150K Active Members & Super Admin Followers/Likes/Catalog Metrics Management verified');
  passed++;

  // 30. Full Multi-Page SEO, High-Ranking Keywords, Schema.org JSON-LD, Web Manifest & Noindex Enforcement
  const manifestRes = await request('GET', '/manifest.webmanifest');
  assert.strictEqual(manifestRes.status, 200, 'GET /manifest.webmanifest must return 200 OK');
  assert.ok(manifestRes.data && manifestRes.data.name === 'The Mirage World', 'Manifest must include site name');

  const publicSeoChecks = [
    { path: '/', canonical: 'https://themirage.world/', schema: ['WebSite', 'SearchAction', 'Organization', 'ItemList'], keyword: 'creator subscription platform' },
    { path: '/explore', canonical: 'https://themirage.world/explore', schema: ['CollectionPage', 'BreadcrumbList'], keyword: 'explore content creators' },
    { path: '/creators', canonical: 'https://themirage.world/creators', schema: ['CollectionPage', 'ItemList', 'BreadcrumbList'], keyword: 'verified creators directory' },
    { path: '/pricing', canonical: 'https://themirage.world/pricing', schema: ['OfferCatalog', 'BreadcrumbList'], keyword: '85% creator payout' },
    { path: '/about', canonical: 'https://themirage.world/about', schema: ['AboutPage', 'BreadcrumbList'], keyword: 'about The Mirage World' },
    { path: '/blog', canonical: 'https://themirage.world/blog', schema: ['Blog', 'BreadcrumbList'], keyword: 'creator monetization blog' },
    { path: '/support', canonical: 'https://themirage.world/support', schema: ['FAQPage', 'BreadcrumbList'], keyword: 'PayRam crypto checkout help' },
    { path: '/terms', canonical: 'https://themirage.world/terms', schema: ['WebPage', 'BreadcrumbList'], keyword: 'terms of service' },
    { path: '/privacy', canonical: 'https://themirage.world/privacy', schema: ['WebPage', 'BreadcrumbList'], keyword: 'privacy policy' },
    { path: '/content-policy', canonical: 'https://themirage.world/content-policy', schema: ['WebPage', 'BreadcrumbList'], keyword: '18+ creator compliance' },
    { path: '/creator/luna-rae', canonical: 'https://themirage.world/creator/luna-rae', schema: ['ProfilePage', 'Person', 'FollowAction', 'Offer', 'BreadcrumbList'], keyword: 'Luna Rae' },
    { path: '/creators/luna-rae', canonical: 'https://themirage.world/creator/luna-rae', schema: ['ProfilePage', 'Person'], keyword: 'Luna Rae' },
  ];

  for (const check of publicSeoChecks) {
    const res = await request('GET', check.path);
    assert.strictEqual(res.status, 200, `SEO route ${check.path} must return 200`);
    const html = typeof res.data === 'string' ? res.data : '';
    assert.ok(html.includes(check.canonical), `${check.path} missing canonical URL ${check.canonical}`);
    assert.ok(html.includes('name="keywords"') && html.toLowerCase().includes(check.keyword.toLowerCase()), `${check.path} missing keyword "${check.keyword}"`);
    assert.ok(html.includes('property="og:title"') && html.includes('name="twitter:card"'), `${check.path} missing OG/Twitter tags`);
    for (const sType of check.schema) {
      assert.ok(html.includes(sType), `${check.path} missing JSON-LD schema marker ${sType}`);
    }
  }

  for (const noindexRoute of ['/login', '/register', '/forgot-password', '/reset-password', '/dashboard', '/chat', '/creator-studio', '/admin', '/checkout/status']) {
    const res = await request('GET', noindexRoute);
    assert.strictEqual(res.status, 200, `Private/auth route ${noindexRoute} must return 200`);
    const headHtml = typeof res.data === 'string' ? res.data.split('</head>')[0] : '';
    assert.ok(headHtml.includes('noindex'), `${noindexRoute} must enforce noindex meta tag`);
  }

  console.log(`✓ Test 30: Full SEO (${publicSeoChecks.length} public pages + 9 noindex routes + JSON-LD + keywords + manifest) verified`);
  passed++;

  console.log('\n================================================================');
  console.log(` ALL ${passed}/${passed} FULL-STACK E2E API & BACKEND TESTS PASSED! ✓`);
  console.log('================================================================');

  server.kill();
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\n❌ Test Failure:', err);
  server.kill();
  process.exit(1);
});
