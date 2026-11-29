import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Send,
  Lock,
  HelpCircle,
  FlaskConical,
  AlertCircle,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';

type Lab4Route =
  | '/'
  | '/login'
  | '/forgot-password'
  | '/forgot-password?reset_token=8rbji4sx6wj6nezdvro7a8xjijdwaosp'
  | '/my-account'
  | '/admin';

interface RepeaterExchange {
  statusLine: string;
  statusCode: number;
  headers: string;
  body: string;
  tokenExtracted?: string;
  latencyMs: number;
}

const VALID_TOKEN = '8rbji4sx6wj6nezdvro7a8xjijdwaosp';

const FORGOT_JS_SNIPPET = `// Excerpt from GET /static/js/forgotPassword.js
forgotPwdReady(() => {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const resetToken = urlParams.get('reset-token');
  if (resetToken) {
    window.location.href = \`/forgot-password?reset_token=\${resetToken}\`;
  } else {
    const forgotPasswordBtn = document.getElementById("forgot-password-btn");
    forgotPasswordBtn.addEventListener("click", displayMsg);
  }
});`;

export const LabFourSandbox: React.FC = () => {
  const [route, setRoute] = useState<Lab4Route>('/login');
  const [urlInput, setUrlInput] = useState<string>('/login');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string | null>(null);
  const [loginUser, setLoginUser] = useState<string>('administrator');
  const [loginPass, setLoginPass] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [forgotUsername, setForgotUsername] = useState<string>('administrator');
  const [forgotNotice, setForgotNotice] = useState<string>('');
  const [newPass1, setNewPass1] = useState<string>('admin123');
  const [newPass2, setNewPass2] = useState<string>('admin123');
  const [resetError, setResetError] = useState<string>('');
  const [carlosDeleted, setCarlosDeleted] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Repeater console state
  const [reqMethod, setReqMethod] = useState<'POST' | 'GET'>('POST');
  const [reqPath, setReqPath] = useState<string>('/forgot-password');
  const [reqBody, setReqBody] = useState<string>(
    'csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator'
  );
  const [repeaterResponse, setRepeaterResponse] = useState<RepeaterExchange>({
    statusLine: 'HTTP/2 200 OK',
    statusCode: 200,
    headers:
      'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
    body: '{\n  "type": "email",\n  "result": "*****@normal-user.net"\n}',
    latencyMs: 306,
  });

  const navigateBrowser = (nextRoute: Lab4Route) => {
    setRoute(nextRoute);
    setUrlInput(nextRoute);
    setLoginError('');
    setResetError('');
  };

  const handleReset = () => {
    setRoute('/login');
    setUrlInput('/login');
    setIsAdminLoggedIn(false);
    setAdminPassword(null);
    setLoginUser('administrator');
    setLoginPass('');
    setLoginError('');
    setForgotUsername('administrator');
    setForgotNotice('');
    setNewPass1('admin123');
    setNewPass2('admin123');
    setResetError('');
    setCarlosDeleted(false);
    setReqMethod('POST');
    setReqPath('/forgot-password');
    setReqBody('csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator');
    setRepeaterResponse({
      statusLine: 'HTTP/2 200 OK',
      statusCode: 200,
      headers:
        'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
      body: '{\n  "type": "email",\n  "result": "*****@normal-user.net"\n}',
      latencyMs: 306,
    });
  };

  const handleBrowserUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = urlInput.trim();
    if (val === '/login') navigateBrowser('/login');
    else if (val === '/forgot-password') navigateBrowser('/forgot-password');
    else if (val === `/forgot-password?reset_token=${VALID_TOKEN}`) {
      navigateBrowser(`/forgot-password?reset_token=${VALID_TOKEN}`);
    } else if (val === '/my-account') {
      navigateBrowser(isAdminLoggedIn ? '/my-account' : '/login');
    } else if (val === '/admin') {
      navigateBrowser(isAdminLoggedIn ? '/admin' : '/login');
    } else navigateBrowser('/');
  };

  const handleForgotFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = forgotUsername.trim();
    if (u === 'administrator') {
      setForgotNotice('Please check your email: "*****@normal-user.net"');
      setReqMethod('POST');
      setReqPath('/forgot-password');
      setReqBody(`csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator`);
    } else {
      setForgotNotice('Invalid username.');
    }
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPass1.trim() || newPass1 !== newPass2) {
      setResetError('Passwords must match and cannot be empty.');
      return;
    }
    setAdminPassword(newPass1);
    setLoginUser('administrator');
    setLoginPass(newPass1);
    navigateBrowser('/login');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginUser.trim() === 'administrator' &&
      adminPassword !== null &&
      loginPass === adminPassword
    ) {
      setIsAdminLoggedIn(true);
      setLoginError('');
      navigateBrowser('/my-account');
    } else if (loginUser.trim() === 'administrator' && adminPassword === null) {
      setLoginError('Administrator password unknown. Extract reset_token via Repeater first.');
    } else {
      setLoginError('Invalid username or password.');
    }
  };

  const handleRepeaterSend = () => {
    const cleanPath = reqPath.trim();

    if (reqMethod === 'GET' && cleanPath === '/static/js/forgotPassword.js') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: application/javascript; charset=utf-8\nContent-Length: 2673',
        body: FORGOT_JS_SNIPPET,
        latencyMs: 165,
      });
      return;
    }

    if (reqMethod === 'GET' && cleanPath === `/forgot-password?reset_token=${VALID_TOKEN}`) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: text/html; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: `<form class="login-form" method="POST">\n  <input type="hidden" name="reset_token" value="${VALID_TOKEN}">\n  <label>New password</label><input type="password" name="new-password-1">\n  <label>Confirm new password</label><input type="password" name="new-password-2">\n</form>`,
        tokenExtracted: VALID_TOKEN,
        latencyMs: 308,
      });
      return;
    }

    if (reqMethod !== 'POST' || cleanPath !== '/forgot-password') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 404 Not Found',
        statusCode: 404,
        headers: 'Content-Type: application/json; charset=utf-8',
        body: '{\n  "error": "Not found"\n}',
        latencyMs: 118,
      });
      return;
    }

    // Parse outer POST body (last username param wins)
    const pairs = reqBody.trim().split('&');
    let outerUsername = '';
    for (const pair of pairs) {
      const idx = pair.indexOf('=');
      if (idx !== -1 && pair.slice(0, idx) === 'username') {
        outerUsername = pair.slice(idx + 1);
      }
    }

    if (!outerUsername) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 400 Bad Request',
        statusCode: 400,
        headers: 'Content-Type: application/json; charset=utf-8',
        body: '"Missing parameter \'username\'"',
        latencyMs: 142,
      });
      return;
    }

    // Simulate internal query string constructed by backend:
    // internalUrl = `/api/internal/forgot-password?username=${decodeURIComponent(outerUsername)}&field=email`
    const decodedForInternal = outerUsername.replace(/%26/gi, '&').replace(/%23/gi, '#');
    const withoutHash = decodedForInternal.split('#')[0];
    const hasHashTruncation = decodedForInternal.includes('#');

    const internalParts = withoutHash.split('&');
    const targetUsername = internalParts[0];

    let selectedField: string | null = hasHashTruncation ? null : 'email';
    for (let i = 1; i < internalParts.length; i++) {
      const seg = internalParts[i];
      const eq = seg.indexOf('=');
      const k = eq === -1 ? seg : seg.slice(0, eq);
      const v = eq === -1 ? '' : seg.slice(eq + 1);

      if (k === 'field') {
        selectedField = v || null;
      } else if (k === 'username') {
        // Internal API ignores duplicate username (first wins)
      } else {
        setRepeaterResponse({
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
          body: '{\n  "error": "Parameter is not supported."\n}',
          latencyMs: 205,
        });
        return;
      }
    }

    if (targetUsername !== 'administrator') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 400 Bad Request',
        statusCode: 400,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '{\n  "type": "ClientError",\n  "code": 400,\n  "error": "Invalid username."\n}',
        latencyMs: 203,
      });
      return;
    }

    if (!selectedField) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 400 Bad Request',
        statusCode: 400,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '{\n  "error": "Field not specified."\n}',
        latencyMs: 159,
      });
      return;
    }

    if (selectedField === 'email') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '{\n  "type": "email",\n  "result": "*****@normal-user.net"\n}',
        latencyMs: 329,
      });
      return;
    }

    if (selectedField === 'reset_token') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: `{\n  "type": "reset_token",\n  "result": "${VALID_TOKEN}"\n}`,
        tokenExtracted: VALID_TOKEN,
        latencyMs: 202,
      });
      return;
    }

    setRepeaterResponse({
      statusLine: 'HTTP/2 400 Bad Request',
      statusCode: 400,
      headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
      body: '{\n  "error": "Parameter is not supported."\n}',
      latencyMs: 194,
    });
  };

  const applyPreset = (
    preset: 'baseline' | 'ampersand' | 'truncate' | 'js' | 'fieldtoken'
  ) => {
    if (preset === 'baseline') {
      setReqMethod('POST');
      setReqPath('/forgot-password');
      setReqBody('csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator');
    } else if (preset === 'ampersand') {
      setReqMethod('POST');
      setReqPath('/forgot-password');
      setReqBody('csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%26x=y');
    } else if (preset === 'truncate') {
      setReqMethod('POST');
      setReqPath('/forgot-password');
      setReqBody('csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%23');
    } else if (preset === 'js') {
      setReqMethod('GET');
      setReqPath('/static/js/forgotPassword.js');
      setReqBody('');
    } else if (preset === 'fieldtoken') {
      setReqMethod('POST');
      setReqPath('/forgot-password');
      setReqBody(
        'csrf=h59j3cWIIj72V0EbkRb4YXLyEqaJKLNe&username=administrator%26field=reset_token'
      );
    }
  };

  return (
    <div id="sandbox" className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Interactive Lab 04 Simulator
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Probe <code className="font-mono text-slate-800">POST /forgot-password</code> with{' '}
            <code className="font-mono text-slate-800">%26</code> /{' '}
            <code className="font-mono text-slate-800">%23</code>, check{' '}
            <code className="font-mono text-slate-800">forgotPassword.js</code> for{' '}
            <code className="font-mono text-slate-800">reset_token</code>, reset the administrator password, and delete <code className="font-mono text-slate-800">carlos</code>.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Reset Lab</span>
          </button>
        </div>
      </div>

      {showHint && (
        <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 text-xs text-slate-700 space-y-1">
          <p className="font-semibold text-orange-950">Guided Solve Sequence</p>
          <p>
            1. Send <code className="font-mono">%26x=y</code> and <code className="font-mono">%23</code> presets in Repeater to observe internal parameter errors (<code className="font-mono">Field not specified.</code>).
          </p>
          <p>
            2. Fetch <code className="font-mono">GET /static/js/forgotPassword.js</code> to identify <code className="font-mono">reset_token</code>, then send <code className="font-mono">username=administrator%26field=reset_token</code>.
          </p>
          <p>
            3. Click <strong>Open Reset Form</strong>, set a new password, log in as <code className="font-mono">administrator</code>, open <strong>Admin panel</strong>, and delete <code className="font-mono">carlos</code>.
          </p>
        </div>
      )}

      {/* Split Interactive Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* LEFT PANE: Target Browser */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[540px]">
          <form
            onSubmit={handleBrowserUrlSubmit}
            className="px-3 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
              <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span className="hidden sm:inline font-mono text-[11px] text-slate-600">
                0a060081...web-security-academy.net
              </span>
            </div>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-label="Simulated browser path"
              className="flex-1 px-2.5 py-1 text-xs font-mono bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
            <button
              type="submit"
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer shrink-0"
            >
              Go
            </button>
          </form>

          {/* PortSwigger Lab Banner */}
          <div className="px-4 py-3 border-b border-orange-500 bg-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold tracking-tight text-slate-900">
                Web Security Academy
              </div>
              <div className="text-xs text-slate-600">
                Exploiting server-side parameter pollution in a query string
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold ${
                carlosDeleted
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{carlosDeleted ? 'LAB · Solved' : 'LAB · Not solved'}</span>
            </div>
          </div>

          {carlosDeleted && (
            <div className="px-4 py-2.5 bg-[#FF6633] text-white text-xs font-semibold flex items-center justify-between">
              <span>Congratulations, you solved the lab!</span>
              <span className="font-mono text-[11px] opacity-90">carlos deleted</span>
            </div>
          )}

          {/* Store Header Links */}
          <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
            <div className="text-slate-600 font-mono text-[11px]">
              {isAdminLoggedIn ? 'Session: administrator' : 'Session: unauthenticated'}
            </div>
            <div className="flex items-center gap-3 text-sky-600 font-medium">
              <button
                type="button"
                onClick={() => navigateBrowser('/')}
                className="hover:underline cursor-pointer"
              >
                Home
              </button>
              {isAdminLoggedIn && (
                <>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => navigateBrowser('/admin')}
                    className="hover:underline cursor-pointer font-semibold"
                  >
                    Admin panel
                  </button>
                </>
              )}
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => navigateBrowser(isAdminLoggedIn ? '/my-account' : '/login')}
                className="hover:underline cursor-pointer"
              >
                My account
              </button>
            </div>
          </div>

          {/* Page Content */}
          <div className="p-5 flex-1 overflow-auto bg-white">
            {route === '/' && (
              <div>
                <div className="text-center py-4 border-b border-slate-100 mb-5">
                  <div className="text-[10px] tracking-[0.25em] text-slate-500 uppercase">
                    WE LIKE TO
                  </div>
                  <div className="font-display text-2xl font-bold text-sky-900 tracking-wide">
                    SHOP
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  Open <strong>My account</strong> or visit <code className="font-mono">/forgot-password</code> to inspect password reset queries.
                </p>
              </div>
            )}

            {route === '/login' && (
              <div className="max-w-sm">
                <h4 className="text-xl font-semibold text-sky-600 mb-4">Login</h4>
                <form
                  onSubmit={handleLoginSubmit}
                  className="p-4 bg-slate-100 border border-slate-200 rounded-lg space-y-3"
                >
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim4-user">
                      Username
                    </label>
                    <input
                      id="sim4-user"
                      type="text"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim4-pass">
                      Password
                    </label>
                    <input
                      id="sim4-pass"
                      type="password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder={adminPassword ? 'Updated administrator password' : 'Unknown'}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => navigateBrowser('/forgot-password')}
                      className="text-xs text-sky-700 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  {loginError && (
                    <p className="text-xs text-rose-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{loginError}</span>
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                  >
                    Log in
                  </button>
                </form>
              </div>
            )}

            {route === '/forgot-password' && (
              <div className="max-w-sm space-y-4">
                <h4 className="text-base font-bold text-slate-900">Forgot Password</h4>
                <form
                  onSubmit={handleForgotFormSubmit}
                  className="p-4 bg-slate-100 border border-slate-200 rounded-lg space-y-3"
                >
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim4-forgot">
                      Please enter your username
                    </label>
                    <input
                      id="sim4-forgot"
                      type="text"
                      value={forgotUsername}
                      onChange={(e) => setForgotUsername(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                  >
                    Submit
                  </button>
                </form>
                {forgotNotice && <p className="text-xs text-rose-700 font-medium">{forgotNotice}</p>}
              </div>
            )}

            {route === `/forgot-password?reset_token=${VALID_TOKEN}` && (
              <div className="max-w-sm space-y-4">
                <h4 className="text-base font-bold text-slate-900">Reset Administrator Password</h4>
                <form
                  onSubmit={handleResetPasswordSubmit}
                  className="p-4 bg-slate-100 border border-slate-200 rounded-lg space-y-3"
                >
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim4-np1">
                      New password
                    </label>
                    <input
                      id="sim4-np1"
                      type="password"
                      value={newPass1}
                      onChange={(e) => setNewPass1(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim4-np2">
                      Confirm new password
                    </label>
                    <input
                      id="sim4-np2"
                      type="password"
                      value={newPass2}
                      onChange={(e) => setNewPass2(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  {resetError && <p className="text-xs text-rose-700">{resetError}</p>}
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                  >
                    Submit
                  </button>
                </form>
              </div>
            )}

            {route === '/my-account' && isAdminLoggedIn && (
              <div className="space-y-3 text-xs text-slate-700">
                <h4 className="text-xl font-semibold text-sky-600">My Account</h4>
                <p>
                  Your username is: <strong className="font-mono">administrator</strong>
                </p>
                <p>
                  Your email is: <strong className="font-mono">admin@normal-user.net</strong>
                </p>
                <button
                  type="button"
                  onClick={() => navigateBrowser('/admin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-orange-600 rounded-md cursor-pointer"
                >
                  <span>Open Admin panel</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {route === '/admin' && isAdminLoggedIn && (
              <div className="space-y-4">
                {carlosDeleted && (
                  <p className="text-xs text-slate-700 font-medium">User deleted successfully!</p>
                )}
                <h4 className="text-xl font-semibold text-sky-600">Users</h4>
                {!carlosDeleted ? (
                  <div className="py-3 border-b border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-900">carlos</span>
                    <button
                      type="button"
                      onClick={() => setCarlosDeleted(true)}
                      className="inline-flex items-center gap-1 text-sky-700 hover:text-rose-700 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No removable users remaining.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Burp Repeater Console */}
        <div className="xl:col-span-6 bg-[#0F172A] text-slate-100 border border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[540px]">
          <div className="px-4 py-3 bg-[#1E293B] border-b border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-100">HTTP Repeater Console</div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('baseline')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                1. Baseline
              </button>
              <button
                type="button"
                onClick={() => applyPreset('ampersand')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                2. %26x=y
              </button>
              <button
                type="button"
                onClick={() => applyPreset('truncate')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                3. %23
              </button>
              <button
                type="button"
                onClick={() => applyPreset('js')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                4. forgotPassword.js
              </button>
              <button
                type="button"
                onClick={() => applyPreset('fieldtoken')}
                className="px-2 py-1 text-[11px] font-mono bg-orange-600/20 hover:bg-orange-600/35 text-orange-300 border border-orange-500/40 rounded cursor-pointer"
              >
                5. %26field=reset_token
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                value={reqMethod}
                onChange={(e) => setReqMethod(e.target.value as 'POST' | 'GET')}
                aria-label="HTTP Method"
                className="px-2.5 py-2 text-xs font-mono font-semibold bg-slate-900 border border-slate-700 rounded-lg text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="POST">POST</option>
                <option value="GET">GET</option>
              </select>

              <input
                type="text"
                value={reqPath}
                onChange={(e) => setReqPath(e.target.value)}
                aria-label="Request path"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />

              <button
                type="button"
                onClick={handleRepeaterSend}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>Cookie: session=ic1n929IQ51d3mbUBagxWy5FJ8fN8yk</span>
              <span className="text-sky-300">Content-Type: x-www-form-urlencoded</span>
            </div>

            <textarea
              rows={3}
              value={reqBody}
              onChange={(e) => setReqBody(e.target.value)}
              placeholder="(No body for GET requests)"
              aria-label="Form URL-encoded body"
              className="w-full p-3 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between bg-slate-950/60">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-mono font-semibold ${
                      repeaterResponse.statusCode >= 200 && repeaterResponse.statusCode < 300
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {repeaterResponse.statusLine}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    · {repeaterResponse.latencyMs} ms
                  </span>
                </div>

                {repeaterResponse.tokenExtracted && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateBrowser(`/forgot-password?reset_token=${VALID_TOKEN}`)
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded transition-colors cursor-pointer"
                  >
                    <span>Open Reset Form</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-sky-300 overflow-x-auto whitespace-pre-wrap">
                {repeaterResponse.headers}
              </pre>

              <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap max-h-56 overflow-y-auto">
                {repeaterResponse.body}
              </pre>
            </div>

            {carlosDeleted && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/60 flex items-center gap-2 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Administrator password reset via query-string parameter pollution &amp; carlos deleted. Lab 04 Solved.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
