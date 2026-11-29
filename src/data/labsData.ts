export type LabStatus = 'solved' | 'queued';

export type EvidencePhase = 'recon' | 'fuzzing' | 'exploit' | 'verification';

export interface EvidenceStep {
  id: string;
  stepNumber: number;
  timestamp: string;
  phase: EvidencePhase;
  phaseLabel: string;
  title: string;
  summary: string;
  screenshotUrl: string;
  caption: string;
  httpSnippet?: {
    requestTitle: string;
    requestRaw: string;
    responseTitle: string;
    responseRaw: string;
  };
}

export interface ApiEndpointDoc {
  verb: 'GET' | 'DELETE' | 'PATCH' | 'POST' | 'OPTIONS';
  path: string;
  parameters: string;
  response: string;
  notes: string;
}

export interface LabEntry {
  id: string;
  number: string;
  slug: string;
  title: string;
  category: string;
  difficulty: 'Apprentice' | 'Practitioner' | 'Expert';
  status: LabStatus;
  cwe: string;
  objective: string;
  summary: string;
  targetHost?: string;
  credentials?: string;
  targetAccount?: string;
  expectedVector: string;
  discoveredEndpoints: ApiEndpointDoc[];
  attackChain?: {
    step: string;
    req: string;
    res: string;
    note: string;
  }[];
  rootCausePoints?: {
    title: string;
    detail: string;
  }[];
  evidenceSteps: EvidenceStep[];
  remediationItems: {
    title: string;
    detail: string;
  }[];
  curlCommand?: string;
}

export const API_TESTING_LABS: LabEntry[] = [
  {
    id: 'lab-01',
    number: '01',
    slug: 'exploiting-api-endpoint-using-documentation',
    title: 'Exploiting an API endpoint using documentation',
    category: 'API Documentation',
    difficulty: 'Apprentice',
    status: 'solved',
    cwe: 'CWE-284 · Improper Access Control',
    objective: 'Discover the exposed interactive API documentation and delete the user carlos.',
    summary:
      'I signed in as wiener to capture an ordinary email update in Burp Proxy, then stripped the /api/user/wiener path segment-by-segment in Repeater until /api redirected to live REST documentation, exposing DELETE /api/user/carlos without any admin check.',
    targetHost: '0aa100fc033c115680072b3a00350085.web-security-academy.net',
    credentials: 'wiener:peter',
    targetAccount: 'carlos',
    expectedVector: 'Path truncation on /api/user/wiener -> 302 Location: /api/ -> Unprivileged DELETE /api/user/carlos',
    discoveredEndpoints: [
      {
        verb: 'GET',
        path: '/api/user/[username: String]',
        parameters: '{}',
        response: '200 OK · User JSON',
        notes: 'Retrieves user profile fields by username.',
      },
      {
        verb: 'DELETE',
        path: '/api/user/[username: String]',
        parameters: '{}',
        response: '200 OK · Result',
        notes: 'Missing ownership or admin role check; allowed my standard wiener session to delete carlos.',
      },
      {
        verb: 'PATCH',
        path: '/api/user/[username: String]',
        parameters: '{"email": String}',
        response: '200 OK · User JSON',
        notes: 'Triggered from /my-account email update form; gave me the initial /api/* entry point.',
      },
    ],
    curlCommand: `curl -vgw "\\n" -X DELETE 'https://0aa100fc033c115680072b3a00350085.web-security-academy.net/api/user/carlos' -H 'Cookie: session=<YOUR_SESSION_COOKIE>' -d '{}'`,
    attackChain: [
      {
        step: '01',
        req: 'PATCH /api/user/wiener',
        res: '200 OK · JSON user profile',
        note: 'Captured from /my-account after submitting a test email change.',
      },
      {
        step: '02',
        req: 'PATCH /api/user',
        res: '400 Bad Request · Malformed URL',
        note: 'Told me the router expects a username segment under /api/user.',
      },
      {
        step: '03',
        req: 'PATCH /api',
        res: '302 Found · Location: /api/',
        note: 'Trailing-slash redirect pointed straight to the API documentation root.',
      },
      {
        step: '04',
        req: 'DELETE /api/user/carlos',
        res: '200 OK · carlos deleted',
        note: 'Server accepted the deletion from my standard account with no role verification.',
      },
    ],
    rootCausePoints: [
      {
        title: 'Exposed Interactive Documentation',
        detail:
          'Visiting /api/ served the full REST schema and an interactive API Toolkit directly to low-privilege users.',
      },
      {
        title: 'Broken Object-Level Authorization (BOLA)',
        detail:
          'The DELETE /api/user/[username] handler trusted the username in the URL path without verifying that the session belonged to carlos or an administrator.',
      },
    ],
    remediationItems: [
      {
        title: 'Enforce server-side object-level authorization',
        detail:
          'Check that the authenticated session matches the target [username] parameter or holds an explicit admin role before running DELETE or PATCH handlers.',
      },
      {
        title: 'Restrict interactive API documentation in production',
        detail:
          'Disable or gate Swagger, OpenAPI, and built-in REST explorers behind internal allowlists or privileged sessions.',
      },
      {
        title: 'Avoid leaking path hints in 400/302 responses',
        detail:
          'Enforce authorization checks before routing validation, and prevent base /api routes from redirecting unprivileged users to documentation indexes.',
      },
    ],
    evidenceSteps: [
      {
        id: 'step-01',
        stepNumber: 1,
        timestamp: '05:38',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Baseline storefront reconnaissance',
        summary:
          'I opened the storefront with Burp Proxy intercepting traffic and noted the lab header starting in the "Not solved" state before inspecting normal user flows.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-38-47_d4515832.png',
        caption: 'Target storefront baseline before signing in.',
      },
      {
        id: 'step-02',
        stepNumber: 2,
        timestamp: '05:40',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Sign in with seeded test credentials (wiener:peter)',
        summary:
          'I navigated to /login and signed in as wiener:peter to obtain an authenticated session cookie and unlock account-level endpoints.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-40-01_096eb316.png',
        caption: 'Signing in at /login using wiener:peter.',
      },
      {
        id: 'step-03',
        stepNumber: 3,
        timestamp: '05:40',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Verify session traffic in Burp Proxy HTTP history',
        summary:
          'In Burp Proxy HTTP History, I verified POST /login returned 302 Found into GET /my-account (200 OK), confirming traffic from my lab host was cleanly captured.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-40-10_2133afe4.png',
        caption: 'Burp Proxy HTTP History showing the login redirect and /my-account.',
      },
      {
        id: 'step-04',
        stepNumber: 4,
        timestamp: '05:42',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Trigger a state-changing request from /my-account',
        summary:
          'I submitted an email update (wiener@Normal-user.net) on /my-account specifically to see whether the page used traditional form posts or a JSON API.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-42-24_fd2abea1.png',
        caption: 'Updating account email on /my-account to map backend requests.',
      },
      {
        id: 'step-05',
        stepNumber: 5,
        timestamp: '05:42',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Spot PATCH /api/user/wiener in HTTP History',
        summary:
          'Entry #206 caught my eye immediately: updating the email triggered PATCH /api/user/wiener, returning 200 OK with JSON user data—our entry point into the /api surface.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-42-39_9879a187.png',
        caption: 'HTTP History entry #206 revealing the /api/user/wiener route.',
        httpSnippet: {
          requestTitle: 'Observed Request (HTTP/2)',
          requestRaw: `PATCH /api/user/wiener HTTP/2
Host: 0aa100fc033c115680072b3a00350085.web-security-academy.net
Cookie: session=xYTX0Aygp8C8HWJNtuL7pogX9d8B5yP4
Content-Type: text/plain;charset=UTF-8

{
  "email":"wiener@Normal-user.net"
}`,
          responseTitle: '200 OK Response',
          responseRaw: `HTTP/2 200 OK
Content-Type: application/json; charset=utf-8
X-Content-Type-Options: nosniff

{
  "username":"wiener",
  "email":"wiener@Normal-user.net"
}`,
        },
      },
      {
        id: 'step-06',
        stepNumber: 6,
        timestamp: '05:42',
        phase: 'fuzzing',
        phaseLabel: 'Path Fuzzing',
        title: 'Replay baseline PATCH /api/user/wiener in Repeater',
        summary:
          'I sent PATCH /api/user/wiener to Repeater Tab 1 and replayed it to verify the session cookie worked cleanly before trimming path segments.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-43-00_65030f79.png',
        caption: 'Clean 200 OK baseline replay in Burp Repeater.',
      },
      {
        id: 'step-07',
        stepNumber: 7,
        timestamp: '05:43',
        phase: 'fuzzing',
        phaseLabel: 'Path Fuzzing',
        title: 'Truncate to /api/user -> 400 expecting identifier',
        summary:
          'Stripping /wiener to send PATCH /api/user returned 400 Bad Request ("Malformed URL: expecting an identifier"), confirming how the router parses path segments.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-43-17_6167028c.png',
        caption: 'Router error on /api/user confirming a parameter segment is expected.',
        httpSnippet: {
          requestTitle: 'Path Truncation Probe 1',
          requestRaw: `PATCH /api/user HTTP/2
Host: 0aa100fc033c115680072b3a00350085.web-security-academy.net
Cookie: session=xYTX0Aygp8C8HWJNtuL7pogX9d8B5yP4

{
  "email":"wiener@Normal-user.net"
}`,
          responseTitle: '400 Bad Request',
          responseRaw: `HTTP/2 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error":"Malformed URL: expecting an identifier"
}`,
        },
      },
      {
        id: 'step-08',
        stepNumber: 8,
        timestamp: '05:43',
        phase: 'fuzzing',
        phaseLabel: 'Path Fuzzing',
        title: 'Truncate to /api -> 302 Found redirecting to /api/',
        summary:
          'I removed /user next and sent PATCH /api. The server answered with 302 Found -> Location: /api/, a classic clue that interactive API documentation lives at the trailing-slash root.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-43-40_8d7d9480.png',
        caption: '302 redirect pointing to the hidden /api/ documentation page.',
        httpSnippet: {
          requestTitle: 'Path Truncation Probe 2',
          requestRaw: `PATCH /api HTTP/2
Host: 0aa100fc033c115680072b3a00350085.web-security-academy.net
Cookie: session=xYTX0Aygp8C8HWJNtuL7pogX9d8B5yP4`,
          responseTitle: '302 Found Redirect',
          responseRaw: `HTTP/2 302 Found
Location: /api/
X-Frame-Options: SAMEORIGIN
Content-Length: 0`,
        },
      },
      {
        id: 'step-09',
        stepNumber: 9,
        timestamp: '05:44',
        phase: 'exploit',
        phaseLabel: 'Verification & Solve',
        title: 'Inspect exposed REST documentation at /api/',
        summary:
          'Opening /api/ in the browser loaded a full REST API documentation index showing GET, DELETE, and PATCH methods on /user/[username: String].',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-44-07_8dec9c8a.png',
        caption: 'Exposed REST API docs revealing the DELETE endpoint.',
      },
      {
        id: 'step-10',
        stepNumber: 10,
        timestamp: '05:44',
        phase: 'exploit',
        phaseLabel: 'Verification & Solve',
        title: 'Launch interactive DELETE toolkit on /api/user/[username]',
        summary:
          'Clicking the DELETE row opened a built-in API Toolkit modal with a ready-to-run request builder—letting me test whether DELETE enforces ownership checks.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-44-45_5057991b.png',
        caption: 'Interactive API Toolkit modal for DELETE /api/user/[username].',
      },
      {
        id: 'step-11',
        stepNumber: 11,
        timestamp: '05:44',
        phase: 'exploit',
        phaseLabel: 'Verification & Solve',
        title: 'Remove carlos via missing authorization check',
        summary:
          'I corrected an initial typo ("carlso") to "carlos" and invoked DELETE /api/user/carlos under wiener’s session. The account was removed immediately and a repeat call returned 404 User not found.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-44-59_37e952ca.png',
        caption: 'Lab status flipped to Solved; re-sending DELETE returned 404 User not found.',
      },
      {
        id: 'step-12',
        stepNumber: 12,
        timestamp: '05:45',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Confirm Lab 01 Solved on /my-account',
        summary:
          'Returning to /my-account confirmed the green "Congratulations, you solved the lab!" banner, completing the first lab in the track.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_05-45-06_cdb6f0b9.png',
        caption: 'Lab 01 verified Solved on /my-account.',
      },
    ],
  },
  {
    id: 'lab-02',
    number: '02',
    slug: 'finding-and-exploiting-unused-api-endpoint',
    title: 'Finding and exploiting an unused API endpoint',
    category: 'Identifying & Interacting with APIs',
    difficulty: 'Apprentice',
    status: 'solved',
    cwe: 'CWE-284 · HTTP Method Tampering',
    objective:
      'Exploit a hidden API endpoint to purchase a Lightweight l33t Leather Jacket ($1337.00) with $0.00 store credit.',
    summary:
      'Inspected product pricing traffic on /product?productId=1 in Burp Suite Repeater, probed allowed HTTP verbs with OPTIONS (405 Allow: GET, PATCH), authenticated as wiener:peter to bypass 401 Unauthorized, and used server error messages to construct a valid JSON PATCH /api/products/1/price payload setting the jacket price to $0.00.',
    targetHost: '0a1d00f103454e11810ad90600e40017.web-security-academy.net',
    credentials: 'wiener:peter',
    targetAccount: 'Lightweight "l33t" Leather Jacket (productId=1)',
    expectedVector:
      'GET /api/products/1/price -> OPTIONS reveals Allow: GET, PATCH -> Authenticate wiener:peter -> PATCH {"price":0} -> Checkout $0.00',
    discoveredEndpoints: [
      {
        verb: 'GET',
        path: '/api/products/[id]/price',
        parameters: '{}',
        response: '200 OK · Price JSON',
        notes: 'Fetched automatically when viewing a product detail page.',
      },
      {
        verb: 'OPTIONS',
        path: '/api/products/[id]/price',
        parameters: '{}',
        response: '405 · Allow: GET, PATCH',
        notes: 'Response Allow header leaks the hidden PATCH method.',
      },
      {
        verb: 'PATCH',
        path: '/api/products/[id]/price',
        parameters: '{"price": Number}',
        response: '200 OK · {"price":"$0.00"}',
        notes: 'Requires authenticated session & application/json Content-Type; lacks admin role check.',
      },
    ],
    curlCommand: `curl -vgw "\\n" -X PATCH 'https://0a1d00f103454e11810ad90600e40017.web-security-academy.net/api/products/1/price' -H 'Cookie: session=<YOUR_SESSION_COOKIE>' -H 'Content-Type: application/json' -d '{"price":0}'`,
    attackChain: [
      {
        step: '01',
        req: 'GET /api/products/1/price',
        res: '200 OK · $1337.00',
        note: 'Observed product page fetching dynamic pricing via API.',
      },
      {
        step: '02',
        req: 'OPTIONS /api/products/1/price',
        res: '405 · Allow: GET, PATCH',
        note: 'Method probe exposed undocumented PATCH support.',
      },
      {
        step: '03',
        req: 'PATCH /api/products/1/price (unauth)',
        res: '401 Unauthorized',
        note: 'Confirmed endpoint enforces session auth; signed in as wiener:peter.',
      },
      {
        step: '04',
        req: 'PATCH /api/products/2/price (error fuzz)',
        res: '400 Only application/json · 500 · 400 Parse JSON',
        note: 'Used verbose client/parser errors to deduce exact JSON body schema.',
      },
      {
        step: '05',
        req: 'PATCH /api/products/1/price {"price":0}',
        res: '200 OK · {"price":"$0.00"}',
        note: 'Lowered jacket price to $0.00 and completed checkout with $0.00 credit.',
      },
    ],
    rootCausePoints: [
      {
        title: 'Unused State-Changing HTTP Method Left Active',
        detail:
          'The PATCH /api/products/[id]/price handler remained deployed in production and was advertised in the Allow: GET, PATCH response header.',
      },
      {
        title: 'Broken Function-Level Authorization (BFLA)',
        detail:
          'While PATCH verified that the caller had an authenticated session (blocking anonymous calls with 401), it never checked whether the user held administrative privileges to alter catalog prices.',
      },
    ],
    remediationItems: [
      {
        title: 'Enforce role-based access control on administrative methods',
        detail:
          'Restrict price-mutation endpoints strictly to admin/catalog-manager roles on the server rather than relying solely on session authentication.',
      },
      {
        title: 'Remove unused HTTP methods and sanitize Allow headers',
        detail:
          'Decommission unused PATCH/PUT routes in production and avoid advertising internal mutation methods in 405 Method Not Allowed responses.',
      },
      {
        title: 'Suppress verbose JSON & Content-Type parser internals',
        detail:
          'Return generic 400 Bad Request errors without exposing internal framework error structures (ClientError) or body-parsing hints.',
      },
    ],
    evidenceSteps: [
      {
        id: 'lab2-step-01',
        stepNumber: 1,
        timestamp: '16:51',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Review lab objective & required knowledge',
        summary:
          'Reviewed the lab brief: exploit a hidden API endpoint to buy the Lightweight l33t Leather Jacket using standard credentials wiener:peter and error-driven request construction.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-51-49_601a0497.png',
        caption: 'Lab 02 objective and required HTTP method enumeration concepts.',
      },
      {
        id: 'lab2-step-02',
        stepNumber: 2,
        timestamp: '16:51',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Inspect storefront & target item price',
        summary:
          'Opened the WE LIKE TO SHOP storefront and located the target item: Lightweight "l33t" Leather Jacket priced at $1337.00.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-51-58_4a9c1243.png',
        caption: 'Storefront catalog showing Lightweight "l33t" Leather Jacket at $1337.00.',
      },
      {
        id: 'lab2-step-03',
        stepNumber: 3,
        timestamp: '16:53',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Load product detail page (/product?productId=1)',
        summary:
          'Navigated to productId=1 while proxying through Burp Suite Professional to observe how the frontend fetches product pricing.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-53-32_211777e4.png',
        caption: 'Product detail page for productId=1.',
      },
      {
        id: 'lab2-step-04',
        stepNumber: 4,
        timestamp: '16:53',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Capture GET /api/products/1/price in Burp Repeater',
        summary:
          'Identified the background API call GET /api/products/1/price in Burp Proxy and sent it to Repeater Tab 1.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-53-57_fa860150.png',
        caption: 'GET /api/products/1/price loaded in Burp Repeater.',
      },
      {
        id: 'lab2-step-05',
        stepNumber: 5,
        timestamp: '16:54',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Probe supported HTTP verbs using OPTIONS',
        summary:
          'Changed the request method from GET to OPTIONS on /api/products/1/price to enumerate hidden HTTP methods supported by the endpoint.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-54-17_330a24fd.png',
        caption: 'Switching verb to OPTIONS in Burp Repeater.',
      },
      {
        id: 'lab2-step-06',
        stepNumber: 6,
        timestamp: '16:54',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Discover hidden PATCH method via Allow header',
        summary:
          'OPTIONS returned HTTP/2 405 Method Not Allowed alongside the response header Allow: GET, PATCH, confirming an undocumented PATCH handler exists.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-54-25_8e089a0d.png',
        caption: '405 response disclosing Allow: GET, PATCH.',
        httpSnippet: {
          requestTitle: 'Verb Enumeration',
          requestRaw: `OPTIONS /api/products/1/price HTTP/2
Host: 0a1d00f103454e11810ad90600e40017.web-security-academy.net`,
          responseTitle: '405 Method Not Allowed',
          responseRaw: `HTTP/2 405 Method Not Allowed
Allow: GET, PATCH
Content-Type: application/json; charset=utf-8

"Method Not Allowed"`,
        },
      },
      {
        id: 'lab2-step-07',
        stepNumber: 7,
        timestamp: '16:55',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Test PATCH unauthenticated -> 401 Unauthorized',
        summary:
          'Sending PATCH /api/products/1/price before logging in returned HTTP/2 401 Unauthorized, proving an authenticated session cookie is required.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-55-01_a634a67a.png',
        caption: 'Unauthenticated PATCH rejected with 401 Unauthorized.',
      },
      {
        id: 'lab2-step-08',
        stepNumber: 8,
        timestamp: '16:55',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Authenticate as wiener:peter & check store credit',
        summary:
          'Logged in to /my-account?id=wiener using wiener:peter. Confirmed Store credit is $0.00—meaning the $1337.00 jacket cannot be bought legitimately.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-55-36_2d35d0b9.png',
        caption: 'Authenticated account page showing $0.00 store credit.',
      },
      {
        id: 'lab2-step-09',
        stepNumber: 9,
        timestamp: '16:55',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Verify authenticated session on productId=1',
        summary:
          'Returned to /product?productId=1 with the valid session cookie active and confirmed the $1337.00 price with $0.00 credit.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-55-44_340f8e29.png',
        caption: 'Authenticated view of productId=1.',
      },
      {
        id: 'lab2-step-10',
        stepNumber: 10,
        timestamp: '16:56',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Select productId=2 (Hitch A Lift) as safe fuzzing target',
        summary:
          'Opened /product?productId=2 ($88.41) and captured GET /api/products/2/price in Repeater Tab 2 with the authenticated cookie to probe schema requirements safely.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-56-24_d140b7fb.png',
        caption: 'Authenticated GET /api/products/2/price in Repeater Tab 2.',
      },
      {
        id: 'lab2-step-11',
        stepNumber: 11,
        timestamp: '16:56',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Trigger Content-Type validation error',
        summary:
          'Sent authenticated PATCH /api/products/2/price without a JSON Content-Type header. Server replied 400 Bad Request: "Only \'application/json\' Content-Type is supported".',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-56-59_0bcdd0ac.png',
        caption: '400 error revealing required Content-Type: application/json.',
        httpSnippet: {
          requestTitle: 'Missing Content-Type',
          requestRaw: `PATCH /api/products/2/price HTTP/2
Host: 0a1d00f103454e11810ad90600e40017.web-security-academy.net
Cookie: session=PgZB39ZmoTFVx8QmHaCueNMVtrzVbgGT`,
          responseTitle: '400 Bad Request',
          responseRaw: `HTTP/2 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "type":"ClientError",
  "code":400,
  "error":"Only 'application/json' Content-Type is supported"
}`,
        },
      },
      {
        id: 'lab2-step-12',
        stepNumber: 12,
        timestamp: '16:57',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Append Content-Type: application/json header',
        summary:
          'Added Content-Type: application/json to the request headers in Repeater while iterating toward a valid JSON payload.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_16-57-33_72bb0ce2.png',
        caption: 'Testing placement of Content-Type: application/json.',
      },
      {
        id: 'lab2-step-13',
        stepNumber: 13,
        timestamp: '17:01',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Observe 500 Internal Server Error on empty JSON body',
        summary:
          'Sending Content-Type: application/json with Content-Length: 0 triggered HTTP/2 500 Internal Server Error, confirming the server attempts to parse a JSON body.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-01-24_c0ba1ef9.png',
        caption: '500 Internal Server Error when JSON body is empty.',
      },
      {
        id: 'lab2-step-14',
        stepNumber: 14,
        timestamp: '17:03',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Observe 400 "Could not parse JSON" on malformed body',
        summary:
          'Sending malformed JSON ({ : "price": "10" }) produced 400 Bad Request: "Could not parse JSON", confirming strict JSON syntax and integer pricing field expectations.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-03-31_5377e42b.png',
        caption: 'JSON parser error guiding exact payload formatting.',
      },
      {
        id: 'lab2-step-15',
        stepNumber: 15,
        timestamp: '17:04',
        phase: 'fuzzing',
        phaseLabel: 'Method & Error Fuzzing',
        title: 'Verify productId=2 catalog state before switching to productId=1',
        summary:
          'Checked /product?productId=2 in the browser while finalizing the valid JSON schema {"price": 0} for productId=1.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-04-01_422cdafd.png',
        caption: 'Checking productId=2 state prior to final exploit.',
      },
      {
        id: 'lab2-step-16',
        stepNumber: 16,
        timestamp: '17:11',
        phase: 'exploit',
        phaseLabel: 'Exploitation',
        title: 'Send valid PATCH /api/products/1/price {"price":0}',
        summary:
          'Sent PATCH /api/products/1/price with Content-Type: application/json and body {"price": 0}. Server returned HTTP/2 200 OK with {"price":"$0.00"}.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-11-01_5d76cbda.png',
        caption: 'Successful 200 OK response updating productId=1 price to $0.00.',
        httpSnippet: {
          requestTitle: 'Winning Exploit Request',
          requestRaw: `PATCH /api/products/1/price HTTP/2
Host: 0a1d00f103454e11810ad90600e40017.web-security-academy.net
Cookie: session=PgZB39ZmoTFVx8QmHaCueNMVtrzVbgGT
Content-Type: application/json

{
  "price":0
}`,
          responseTitle: '200 OK Price Updated',
          responseRaw: `HTTP/2 200 OK
Content-Type: application/json; charset=utf-8
X-Frame-Options: SAMEORIGIN

{
  "price":"$0.00"
}`,
        },
      },
      {
        id: 'lab2-step-17',
        stepNumber: 17,
        timestamp: '17:10',
        phase: 'exploit',
        phaseLabel: 'Exploitation',
        title: 'Add $0.00 jacket to cart and prepare checkout',
        summary:
          'Added Lightweight "l33t" Leather Jacket to /cart and verified Price: $0.00 and Total: $0.00 against $0.00 store credit before clicking Place order.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-10-57_8178fb90.png',
        caption: 'Shopping cart showing $0.00 total for the jacket.',
      },
      {
        id: 'lab2-step-18',
        stepNumber: 18,
        timestamp: '17:11',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Order confirmed & Lab 02 marked Solved',
        summary:
          'Clicked Place order -> redirected to /cart/order-confirmation?order-confirmed=true displaying "Your order is on its way!" and "Congratulations, you solved the lab!".',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-11-07_8b4f6d51.png',
        caption: 'Order confirmation page verifying Lab 02 Solved.',
      },
    ],
  },
  {
    id: 'lab-03',
    number: '03',
    slug: 'exploiting-mass-assignment-vulnerability',
    title: 'Exploiting a mass assignment vulnerability',
    category: 'Mass Assignment',
    difficulty: 'Practitioner',
    status: 'solved',
    cwe: 'CWE-915 · Mass Assignment',
    objective: 'Identify and verify a mass assignment weakness in the checkout API to purchase the Lightweight l33t Leather Jacket with $0.00 store credit.',
    summary:
      'Authenticated as wiener:peter, inspected the storefront cart and Burp Suite Proxy HTTP History, compared GET /api/checkout schema properties against POST /api/checkout submissions, resolved JSON syntax/type errors in Repeater, and bound chosen_discount.percentage = 100 to complete the $0.00 order.',
    targetHost: '0a5b004f031d111581fe1676006d0024.web-security-academy.net',
    credentials: 'wiener:peter',
    targetAccount: 'Lightweight "l33t" Leather Jacket (product_id: "1")',
    expectedVector: 'GET /api/checkout schema inspection -> observe chosen_discount.percentage -> POST /api/checkout with {"chosen_discount":{"percentage":100}} -> HTTP/2 201 Created',
    discoveredEndpoints: [
      {
        verb: 'GET',
        path: '/api/checkout',
        parameters: '{} (session cookie)',
        response: '200 OK JSON',
        notes: 'Returns both chosen_discount:{"percentage":0} and chosen_products array.',
      },
      {
        verb: 'POST',
        path: '/api/checkout',
        parameters: '{"chosen_products":[...],"chosen_discount":{"percentage":100}}',
        response: '201 Created -> Location',
        notes: 'UI omits chosen_discount, but backend binds chosen_discount object directly into checkout calculation.',
      },
    ],
    attackChain: [
      {
        step: '01',
        req: 'GET /cart -> POST /api/checkout',
        res: '201 -> /cart?err=INSUFFICIENT_FUNDS',
        note: 'Baseline UI checkout sends only chosen_products with $0.00 credit against $1337.00 jacket.',
      },
      {
        step: '02',
        req: 'GET /api/checkout (Repeater Tab 1)',
        res: '200 OK (153B JSON)',
        note: 'Response schema reveals hidden nested property: "chosen_discount":{"percentage":0}.',
      },
      {
        step: '03',
        req: 'POST /api/checkout (Draft Schema Fuzz)',
        res: '400 Bad Request',
        note: 'Parser error ("Expected \'}\' but got \',\'") pinpoints trailing comma syntax while testing chosen_discount.',
      },
      {
        step: '04',
        req: 'POST {"chosen_products":[...],"chosen_discount":{"percentage":100}}',
        res: '201 Created -> /cart/order-confirmation',
        note: 'Valid JSON applies 100% discount on server and marks Lab 03 Solved.',
      },
    ],
    rootCausePoints: [
      {
        title: 'Unrestricted Object Property Binding (CWE-915)',
        detail:
          'POST /api/checkout deserializes the raw JSON body directly into the checkout domain object without restricting writable attributes, allowing users to supply chosen_discount.percentage.',
      },
      {
        title: 'Internal Schema Disclosure on GET /api/checkout',
        detail:
          'The read endpoint serializes internal billing properties (chosen_discount) alongside chosen_products, revealing exact field names and numeric data types.',
      },
    ],
    curlCommand: `curl -vgw "\\n" -X POST \\
  'https://0a5b004f031d111581fe1676006d0024.web-security-academy.net/api/checkout' \\
  -H 'Cookie: session=7070dKa430kCa0ib5Vp3VTuUckSr0y8a' \\
  -H 'Content-Type: text/plain;charset=UTF-8' \\
  -d '{"chosen_products":[{"product_id":"1","quantity":1}],"chosen_discount":{"percentage":100}}'`,
    remediationItems: [
      {
        title: 'Enforce Strict Request DTOs / Allowlists',
        detail:
          'Define a dedicated CheckoutRequest schema accepting only product_id and quantity fields; never bind client JSON directly into server billing or order entities.',
      },
      {
        title: 'Recompute Discounts & Totals Server-Side',
        detail:
          'Derive coupon eligibility, discount percentages, and final totals exclusively from signed voucher codes or server-stored user entitlements.',
      },
      {
        title: 'Sanitize JSON Parser Error Messages',
        detail:
          'Return generic 400 Bad Request messages in production instead of exposing exact parser expectations, line numbers, and column offsets.',
      },
    ],
    evidenceSteps: [
      {
        id: 'lab3-step-01',
        stepNumber: 1,
        timestamp: '17:21',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Inspect Lab 03 storefront & confirm target item ($1337.00)',
        summary:
          'Opened Lab 03 on 0a5b004f031d111581fe1676006d0024.web-security-academy.net ("WE LIKE TO SHOP") showing Lab: Not solved and Lightweight "l33t" Leather Jacket priced at $1337.00.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-21-07_f4b4b497.png',
        caption: 'Lab 03 initial storefront before authentication.',
      },
      {
        id: 'lab3-step-02',
        stepNumber: 2,
        timestamp: '17:21',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Authenticate with provided account (wiener:peter)',
        summary:
          'Navigated to /login and signed in with the supplied credentials wiener:peter so checkout API requests run with an authenticated session.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-21-24_420f97ed.png',
        caption: 'Logging in as wiener on /login.',
      },
      {
        id: 'lab3-step-03',
        stepNumber: 3,
        timestamp: '17:22',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Add Lightweight "l33t" Leather Jacket (/product?productId=1)',
        summary:
          'Viewed productId=1 showing Store credit: $0.00 vs. jacket price $1337.00 and added 1 unit to the shopping cart.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-22-03_03fdacf2.png',
        caption: 'Product detail page confirming $0.00 available store credit.',
      },
      {
        id: 'lab3-step-04',
        stepNumber: 4,
        timestamp: '17:22',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Trigger baseline checkout & inspect INSUFFICIENT_FUNDS error',
        summary:
          'Clicked Place order on /cart, producing redirect /cart?err=INSUFFICIENT_FUNDS ("Not enough store credit for this purchase") while generating API traffic in the background.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-22-13_8e7d7d65.png',
        caption: 'Cart page displaying INSUFFICIENT_FUNDS after Place order.',
      },
      {
        id: 'lab3-step-05',
        stepNumber: 5,
        timestamp: '17:24',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Locate GET and POST /api/checkout in Burp Proxy HTTP History',
        summary:
          'Inspected Proxy -> HTTP history and identified both GET /api/checkout (200 OK, 300B JSON) and POST /api/checkout (201 Created, 110B) preceding GET /cart?err=INSUFFICIENT_FUNDS.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-24-16_347beda8.png',
        caption: 'Burp Proxy HTTP History showing GET and POST /api/checkout.',
      },
      {
        id: 'lab3-step-06',
        stepNumber: 6,
        timestamp: '17:24',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Inspect GET /api/checkout response schema in Repeater Tab 1',
        summary:
          'Replayed GET /api/checkout in Repeater Tab 1 and observed an undocumented chosen_discount object alongside chosen_products: {"chosen_discount":{"percentage":0},"chosen_products":[...]}.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-24-43_506298bf.png',
        caption: 'GET /api/checkout exposing chosen_discount.percentage schema.',
        httpSnippet: {
          requestTitle: 'Repeater Tab 1 — GET /api/checkout',
          requestRaw: `GET /api/checkout HTTP/2
Host: 0a5b004f031d111581fe1676006d0024.web-security-academy.net
Cookie: session=7070dKa430kCa0ib5Vp3VTuUckSr0y8a`,
          responseTitle: '200 OK Schema',
          responseRaw: `HTTP/2 200 OK
Content-Type: application/json; charset=utf-8

{
  "chosen_discount":{"percentage":0},
  "chosen_products":[
    {"product_id":"1","name":"Lightweight \\"l33t\\" Leather Jacket","quantity":1,"item_price":133700}
  ]
}`,
        },
      },
      {
        id: 'lab3-step-07',
        stepNumber: 7,
        timestamp: '17:24',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Establish baseline POST /api/checkout request in Repeater Tab 2',
        summary:
          'Sent the captured POST /api/checkout request containing only chosen_products with Content-Type: text/plain;charset=UTF-8, confirming HTTP/2 201 Created and Location: /cart?err=INSUFFICIENT_FUNDS.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-24-50_2acde018.png',
        caption: 'Baseline POST /api/checkout returning Location: /cart?err=INSUFFICIENT_FUNDS.',
      },
      {
        id: 'lab3-step-08',
        stepNumber: 8,
        timestamp: '17:26',
        phase: 'fuzzing',
        phaseLabel: 'Schema & Error Fuzzing',
        title: 'Draft chosen_discount parameter addition in POST /api/checkout',
        summary:
          'Added "chosen_discount":{"percentage":0} to the Repeater Tab 2 JSON payload above chosen_products before sending to verify server acceptance.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-26-59_214b8881.png',
        caption: 'Preparing chosen_discount property test in Repeater Tab 2.',
      },
      {
        id: 'lab3-step-09',
        stepNumber: 9,
        timestamp: '17:27',
        phase: 'fuzzing',
        phaseLabel: 'Schema & Error Fuzzing',
        title: 'Observe 400 Bad Request JSON parser error on trailing comma',
        summary:
          'Sending the payload with a trailing comma after "quantity":1 returned HTTP/2 400 Bad Request: {"error":"Expected \'}\' but got \',\' at [line 5, column 50]"}.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-27-04_fc077727.png',
        caption: '400 Bad Request pinpointing exact JSON line and column.',
      },
      {
        id: 'lab3-step-10',
        stepNumber: 10,
        timestamp: '17:27',
        phase: 'fuzzing',
        phaseLabel: 'Schema & Error Fuzzing',
        title: 'Probe chosen_discount value structure ("x")',
        summary:
          'Tested "chosen_discount":"x" to observe parser response behavior while isolating the trailing comma error on line 4.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-27-34_8b050eca.png',
        caption: 'Probing chosen_discount format in Repeater.',
      },
      {
        id: 'lab3-step-11',
        stepNumber: 11,
        timestamp: '17:29',
        phase: 'fuzzing',
        phaseLabel: 'Schema & Error Fuzzing',
        title: 'Test string percentage value ("100") vs numeric type',
        summary:
          'Tested {"chosen_discount":{"percentage":"100"}} alongside the chosen_products block; server continued rejecting the trailing comma with 400 Bad Request until JSON syntax and numeric percentage matched GET /api/checkout.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-29-52_45a99942.png',
        caption: 'Testing percentage field format against server JSON parser.',
      },
      {
        id: 'lab3-step-12',
        stepNumber: 12,
        timestamp: '17:34',
        phase: 'exploit',
        phaseLabel: 'Verification Request',
        title: 'Send valid JSON with chosen_discount.percentage = 100 -> 201 Created',
        summary:
          'Removed the trailing comma and placed "chosen_discount":{"percentage":100} after chosen_products. Server bound the discount property and returned HTTP/2 201 Created with Location: /cart/order-confirmation?order-confirmed=true.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-34-22_74327d1f.png',
        caption: 'Winning POST /api/checkout returning order-confirmed=true redirect.',
        httpSnippet: {
          requestTitle: 'Winning POST /api/checkout Request',
          requestRaw: `POST /api/checkout HTTP/2
Host: 0a5b004f031d111581fe1676006d0024.web-security-academy.net
Cookie: session=7070dKa430kCa0ib5Vp3VTuUckSr0y8a
Content-Type: text/plain;charset=UTF-8

{
  "chosen_products":[
    {
      "product_id":"1",
      "quantity":1
    }
  ],
  "chosen_discount":{
    "percentage":100
  }
}`,
          responseTitle: '201 Created Confirmation',
          responseRaw: `HTTP/2 201 Created
Location: /cart/order-confirmation?order-confirmed=true
X-Frame-Options: SAMEORIGIN
Content-Length: 0`,
        },
      },
      {
        id: 'lab3-step-13',
        stepNumber: 13,
        timestamp: '17:34',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Storefront confirms "Congratulations, you solved the lab!"',
        summary:
          'Following the confirmation redirect completed purchase of the Lightweight "l33t" Leather Jacket at 100% discount and updated Lab 03 status to LAB Solved.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_17-34-30_7417567a.png',
        caption: 'Lab 03 confirmation banner marking Solved.',
      },
    ],
  },
  {
    id: 'lab-04',
    number: '04',
    slug: 'server-side-parameter-pollution-query-string',
    title: 'Exploiting server-side parameter pollution in a query string',
    category: 'Server-Side Parameter Pollution',
    difficulty: 'Practitioner',
    status: 'solved',
    cwe: 'CWE-20 · Improper Input Validation',
    objective: 'Log in as the administrator using a password reset token obtained via server-side query-string parameter pollution and delete carlos.',
    summary:
      'With no starting credentials, I probed POST /forgot-password in Burp Repeater using %26 (query injection) and %23 (hash truncation), spotted the internal reset_token name inside /static/js/forgotPassword.js, queried username=administrator%26field=reset_token to retrieve the admin token, reset the password, and deleted carlos from /admin.',
    targetHost: '0a06008103597abb8100acfe009b0035.web-security-academy.net',
    credentials: 'None seeded (Forgot Password reset flow)',
    targetAccount: 'administrator -> /admin/delete?username=carlos',
    expectedVector: 'POST /forgot-password csrf=...&username=administrator%26field=reset_token -> retrieve reset_token JSON -> reset password -> /admin delete carlos',
    discoveredEndpoints: [
      {
        verb: 'POST',
        path: '/forgot-password',
        parameters: 'csrf=...&username=administrator%26field=reset_token',
        response: '200 OK JSON',
        notes: 'Interpolates username straight into an internal API query string; returns reset_token when overridden with %26field=.',
      },
      {
        verb: 'GET',
        path: '/static/js/forgotPassword.js',
        parameters: 'N/A',
        response: '200 OK JS (2,673B)',
        notes: 'Client script revealed the exact backend field name: /forgot-password?reset_token=${resetToken}.',
      },
      {
        verb: 'GET',
        path: '/forgot-password?reset_token=<token>',
        parameters: 'reset_token=8rbji4sx6wj6nezdvro7a8xjijdwaosp',
        response: '200 OK HTML Form',
        notes: 'Renders the New password / Confirm new password form for administrator.',
      },
      {
        verb: 'GET',
        path: '/admin/delete?username=carlos',
        parameters: 'username=carlos',
        response: '302 / User deleted!',
        notes: 'Admin panel action accessed once logged in as administrator.',
      },
    ],
    attackChain: [
      {
        step: '01',
        req: 'POST /forgot-password (username=administrator%26x=y)',
        res: '400 Parameter is not supported.',
        note: 'Proved URL-encoded & is decoded and parsed as a separate parameter by the internal service.',
      },
      {
        step: '02',
        req: 'POST /forgot-password (username=administrator%23)',
        res: '400 Field not specified.',
        note: 'Proved %23 truncates a trailing internal &field=email parameter.',
      },
      {
        step: '03',
        req: 'GET /static/js/forgotPassword.js -> %26field=reset_token',
        res: '200 {"type":"reset_token","result":"8rbji4..."}',
        note: 'Found reset_token in JS and overrode the internal field selector.',
      },
      {
        step: '04',
        req: 'Reset password -> Sign in administrator -> Delete carlos',
        res: 'LAB Solved',
        note: 'Signed in via the new password, opened /admin, and deleted carlos.',
      },
    ],
    rootCausePoints: [
      {
        title: 'Unencoded Query-String Concatenation (CWE-20)',
        detail:
          'The /forgot-password handler embeds raw username input into an internal API URL without percent-encoding delimiters such as & (%26) or # (%23).',
      },
      {
        title: 'Unrestricted Internal Field Selector (&field=)',
        detail:
          'The internal lookup endpoint honors an arbitrary field parameter and echoes sensitive account fields such as reset_token straight back to the client.',
      },
    ],
    curlCommand: `curl -vgw "\\n" -X POST \\
  'https://0a06008103597abb8100acfe009b0035.web-security-academy.net/forgot-password' \\
  -H 'Cookie: session=ic1n929IQ51d3mbUBagxWy5FJ8fN8yk' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  --data-raw 'csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%26field=reset_token'`,
    remediationItems: [
      {
        title: 'Percent-Encode & Parameterize Internal Calls',
        detail:
          'Build internal microservice requests using typed URL/query builders that strictly URL-encode user input rather than string concatenation.',
      },
      {
        title: 'Allowlist Permitted Projection Fields',
        detail:
          'Restrict internal lookup APIs so public flows can only request safe masked display attributes and never read password reset tokens.',
      },
      {
        title: 'Suppress Granular Internal Error Strings',
        detail:
          'Avoid forwarding backend validation strings ("Field not specified.", "Parameter is not supported.") directly to external HTTP responses.',
      },
    ],
    evidenceSteps: [
      {
        id: 'lab4-step-01',
        stepNumber: 1,
        timestamp: '19:01',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Baseline storefront & scope review',
        summary:
          'Opened Lab 04 with Burp Proxy capturing traffic; this lab starts without user credentials, pointing directly toward authentication and password recovery flows.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-01-01_994e77d5.png',
        caption: 'Lab 04 initial storefront before navigating to /login.',
      },
      {
        id: 'lab4-step-02',
        stepNumber: 2,
        timestamp: '19:01',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Locate the Forgot password? workflow on /login',
        summary:
          'Opened /login and spotted the Forgot password? link as the primary unauthenticated attack surface to inspect.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-01-41_648a7098.png',
        caption: '/login page displaying the Forgot password? reset link.',
      },
      {
        id: 'lab4-step-03',
        stepNumber: 3,
        timestamp: '19:02',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Submit "administrator" on /forgot-password',
        summary:
          'Submitted "administrator" through /forgot-password so Burp Proxy could record the exact request structure and CSRF token.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-02-02_1983a2a2.png',
        caption: 'Submitting administrator on /forgot-password.',
      },
      {
        id: 'lab4-step-04',
        stepNumber: 4,
        timestamp: '19:02',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Inspect masked email JSON response in Repeater',
        summary:
          'Replaying POST /forgot-password in Repeater returned HTTP/2 200 OK with {"type":"email","result":"*****@normal-user.net"}, showing the backend returns structured JSON from an internal API.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-02-56_6b8bd216.png',
        caption: 'Baseline Repeater exchange returning masked email JSON.',
      },
      {
        id: 'lab4-step-05',
        stepNumber: 5,
        timestamp: '19:03',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Verify error passthrough with invalid username (administratorx)',
        summary:
          'Testing username=administratorx returned 400 Bad Request {"type":"ClientError","code":400,"error":"Invalid username."}, proving internal API errors pass straight back to us.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-03-49_e8610835.png',
        caption: '400 Bad Request Invalid username error from backend API.',
      },
      {
        id: 'lab4-step-06',
        stepNumber: 6,
        timestamp: '19:09',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Review session & static asset requests in Proxy History',
        summary:
          'Checked Burp Proxy HTTP history to inspect surrounding requests, including /static/js/forgotPassword.js and active session cookies.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-09-41_36ce1b12.png',
        caption: 'Burp Proxy HTTP History showing /forgot-password and JS assets.',
      },
      {
        id: 'lab4-step-07',
        stepNumber: 7,
        timestamp: '19:10',
        phase: 'recon',
        phaseLabel: 'Recon & Proxy',
        title: 'Observe UI rendering of the backend JSON field',
        summary:
          'In Firefox, the page rendered the JSON "result" value directly ("Please check your email: *****@normal-user.net"), meaning any field returned by the internal API could surface to us.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-10-22_1e957d6b.png',
        caption: 'Browser rendering the returned JSON email field.',
      },
      {
        id: 'lab4-step-08',
        stepNumber: 8,
        timestamp: '19:11',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Inject %26x=y -> 400 "Parameter is not supported."',
        summary:
          'Appending %26x=y (an encoded ampersand) triggered 400 {"error":"Parameter is not supported."} instead of "Invalid username."—proving the server decodes %26 into a new query parameter &x=y internally.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-11-52_881572f0.png',
        caption: 'URL-encoded ampersand (%26) parsed as an internal parameter.',
      },
      {
        id: 'lab4-step-09',
        stepNumber: 9,
        timestamp: '19:12',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Truncate query with %23 -> 400 "Field not specified."',
        summary:
          'Sending username=administrator%23 (encoded # fragment) produced 400 {"error":"Field not specified."}, revealing that our input precedes a default internal parameter controlling which field to return.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-12-33_76957be4.png',
        caption: '%23 truncation uncovering the internal "Field not specified." requirement.',
        httpSnippet: {
          requestTitle: 'Truncation Probe (%23)',
          requestRaw: `POST /forgot-password HTTP/2
Content-Type: x-www-form-urlencoded

csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%23`,
          responseTitle: '400 Field Error',
          responseRaw: `HTTP/2 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error":"Field not specified."
}`,
        },
      },
      {
        id: 'lab4-step-10',
        stepNumber: 10,
        timestamp: '19:13',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Test &field= placement vs. outer form parsing',
        summary:
          'Testing raw & placement with administrator%26field=x%23 confirmed how outer form validation requires username while internal URL concatenation processes %26.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-13-23_65744b92.png',
        caption: 'Observing outer body validation vs. internal parameter parsing.',
      },
      {
        id: 'lab4-step-11',
        stepNumber: 11,
        timestamp: '19:16',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Test duplicate body parameters (administrator then popo)',
        summary:
          'To map parser precedence, I sent username=administrator&username=popo and noted the outer app either rejects or treats later parameters differently.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-16-15_3db4811e.png',
        caption: 'Testing duplicate username parameters on the outer form.',
      },
      {
        id: 'lab4-step-12',
        stepNumber: 12,
        timestamp: '19:16',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Confirm last parameter wins on outer HTTP body',
        summary:
          'Reversing the order to username=popo&username=administrator succeeded with 200 OK *****@normal-user.net, proving the outer endpoint reads the last body parameter.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-16-43_f73ee959.png',
        caption: 'Outer endpoint taking the final username value.',
      },
      {
        id: 'lab4-step-13',
        stepNumber: 13,
        timestamp: '19:18',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Probe internal query precedence (popo%26username=administrator)',
        summary:
          'Putting popo before %26username=administrator returned 400 "Invalid username.", indicating the internal service evaluates the first username parameter.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-18-36_f7023ff3.png',
        caption: 'Internal query rejecting invalid first parameter popo.',
      },
      {
        id: 'lab4-step-14',
        stepNumber: 14,
        timestamp: '19:19',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Confirm internal query reads the first parameter (200 OK)',
        summary:
          'Putting administrator first (administrator%26username=popo) succeeded with 200 OK *****@normal-user.net—confirming first-wins precedence internally, so an injected %26field= placed before the default &field=email will override it.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-19-49_8d016198.png',
        caption: 'Confirmed first-parameter precedence on the internal API.',
      },
      {
        id: 'lab4-step-15',
        stepNumber: 15,
        timestamp: '19:20',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Stage Burp Intruder Sniper on internal parameter position',
        summary:
          'I loaded username=administrator%26§username§=popo into Burp Intruder to verify and enumerate valid internal parameter names systematically.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-21-00_e740626f.png',
        caption: 'Sniper payload position targeting the internal parameter name.',
      },
      {
        id: 'lab4-step-16',
        stepNumber: 16,
        timestamp: '19:21',
        phase: 'fuzzing',
        phaseLabel: 'Parameter Pollution Fuzzing',
        title: 'Check local API wordlists in terminal',
        summary:
          'Reviewed my local /usr/share/wordlist/api_wordlist directory (actions.txt, objects.txt, common_paths.txt) for parameter discovery.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-21-40_1956f978.png',
        caption: 'Checking local API parameter wordlists on Kali/Linux.',
      },
      {
        id: 'lab4-step-17',
        stepNumber: 17,
        timestamp: '19:28',
        phase: 'exploit',
        phaseLabel: 'Token Extraction',
        title: 'Discover exact reset_token parameter in /static/js/forgotPassword.js',
        summary:
          'Inspecting GET /static/js/forgotPassword.js in Repeater Tab 5 revealed lines 67–74 forwarding /forgot-password?reset_token=${resetToken}—giving me the exact field name "reset_token".',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-28-40_86110a2f.png',
        caption: 'forgotPassword.js exposing the reset_token parameter name.',
      },
      {
        id: 'lab4-step-18',
        stepNumber: 18,
        timestamp: '19:30',
        phase: 'exploit',
        phaseLabel: 'Token Extraction',
        title: 'Retrieve administrator reset_token via %26field=reset_token',
        summary:
          'I injected username=administrator%26field=reset_token into POST /forgot-password. The server overrode field=email and returned HTTP/2 200 OK containing the administrator reset_token JSON: 8rbji4sx6wj6nezdvro7a8xjijdwaosp.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-30-11_1c4fe707.png',
        caption: 'POST /forgot-password returning administrator reset_token.',
        httpSnippet: {
          requestTitle: 'Query Pollution Payload',
          requestRaw: `POST /forgot-password HTTP/2
Host: 0a06008103597abb8100acfe009b0035.web-security-academy.net
Cookie: session=ic1n929IQ51d3mbUBagxWy5FJ8fN8yk
Content-Type: x-www-form-urlencoded

csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%26field=reset_token`,
          responseTitle: '200 OK Reset Token Response',
          responseRaw: `HTTP/2 200 OK
Content-Type: application/json; charset=utf-8

{
  "type":"reset_token",
  "result":"8rbji4sx6wj6nezdvro7a8xjijdwaosp"
}`,
        },
      },
      {
        id: 'lab4-step-19',
        stepNumber: 19,
        timestamp: '19:32',
        phase: 'exploit',
        phaseLabel: 'Token Extraction',
        title: 'Verify HTML password reset form with extracted token',
        summary:
          'Testing GET /forgot-password?reset_token=8rbji4sx6wj6nezdvro7a8xjijdwaosp in Repeater Tab 4 returned HTTP/2 200 OK with the hidden csrf, reset_token, and new-password inputs.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-32-46_a05dac7f.png',
        caption: '200 OK HTML reset form rendered for the extracted reset_token.',
      },
      {
        id: 'lab4-step-20',
        stepNumber: 20,
        timestamp: '19:33',
        phase: 'exploit',
        phaseLabel: 'Token Extraction',
        title: 'Set a new password for administrator in Firefox',
        summary:
          'Loaded the /forgot-password?reset_token=8rbji4sx6wj6nezdvro7a8xjijdwaosp URL in the browser and updated the administrator password.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-33-08_0b6da35c.png',
        caption: 'Completing the password reset form in Firefox.',
      },
      {
        id: 'lab4-step-21',
        stepNumber: 21,
        timestamp: '19:34',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Log in as administrator with the reset password',
        summary:
          'Returned to /login and signed in using administrator and my newly set password.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-34-09_63b44a16.png',
        caption: 'Signing into /login as administrator.',
      },
      {
        id: 'lab4-step-22',
        stepNumber: 22,
        timestamp: '19:34',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Verify administrator session & Admin panel link',
        summary:
          'Confirmed I was signed in as administrator (admin@normal-user.net) with the Admin panel navigation link unlocked.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-34-15_e54b3fe0.png',
        caption: 'Authenticated administrator /my-account page.',
      },
      {
        id: 'lab4-step-23',
        stepNumber: 23,
        timestamp: '19:34',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Navigate to /admin and locate Delete action for carlos',
        summary:
          'Opened /admin showing the user management list with Delete mapped to GET /admin/delete?username=carlos.',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-34-25_eb0301f4.png',
        caption: 'Admin panel showing the Delete button for carlos.',
      },
      {
        id: 'lab4-step-24',
        stepNumber: 24,
        timestamp: '19:34',
        phase: 'verification',
        phaseLabel: 'Verification',
        title: 'Delete carlos & confirm Lab 04 Solved',
        summary:
          'Clicked Delete on carlos, returning "User deleted successfully!" and flipping Lab 04 to "Congratulations, you solved the lab!".',
        screenshotUrl: '/assets/aistudio/Screenshot_From_2026-11-29_19-34-28_08a354f3.png',
        caption: 'Lab 04 Solved confirmation after deleting carlos.',
      },
    ],
  },
];
