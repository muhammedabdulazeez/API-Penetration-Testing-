import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Send,
  ArrowRight,
  Lock,
  HelpCircle,
  X,
  FlaskConical,
  AlertCircle,
} from 'lucide-react';
import { ApiEndpointDoc } from '../data/labsData';

type BrowserRoute = '/' | '/login' | '/my-account' | '/api/';

interface RepeaterExchange {
  statusLine: string;
  statusCode: number;
  headers: string;
  body: string;
  redirectLocation?: string;
  latencyMs: number;
}

const API_DOCS_ROWS: ApiEndpointDoc[] = [
  {
    verb: 'GET',
    path: '/user/[username: String]',
    parameters: '{}',
    response: '200 OK, User',
    notes: 'Returns user profile JSON.',
  },
  {
    verb: 'DELETE',
    path: '/user/[username: String]',
    parameters: '{}',
    response: '200 OK, Result',
    notes: 'Deletes the specified user account.',
  },
  {
    verb: 'PATCH',
    path: '/user/[username: String]',
    parameters: '{"email": String}',
    response: '200 OK, User',
    notes: 'Updates the account email address.',
  },
];

export const LabSandbox: React.FC = () => {
  // Lab simulation state
  const [route, setRoute] = useState<BrowserRoute>('/');
  const [urlInput, setUrlInput] = useState<string>('/');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginUser, setLoginUser] = useState<string>('wiener');
  const [loginPass, setLoginPass] = useState<string>('peter');
  const [loginError, setLoginError] = useState<string>('');
  const [wienerEmail, setWienerEmail] = useState<string>('wiener@Normal-user.net');
  const [emailInput, setEmailInput] = useState<string>('wiener@Normal-user.net');
  const [carlosDeleted, setCarlosDeleted] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Interactive /api/ Toolkit modal state
  const [activeToolkitVerb, setActiveToolkitVerb] = useState<'GET' | 'DELETE' | 'PATCH' | null>(null);
  const [toolkitUsername, setToolkitUsername] = useState<string>('');
  const [toolkitEmail, setToolkitEmail] = useState<string>('wiener@Normal-user.net');
  const [toolkitResult, setToolkitResult] = useState<{
    status: number;
    headers: string;
    body: string;
  } | null>(null);

  // Burp Suite Repeater console state
  const [reqMethod, setReqMethod] = useState<'GET' | 'PATCH' | 'DELETE' | 'POST'>('PATCH');
  const [reqPath, setReqPath] = useState<string>('/api/user/wiener');
  const [reqBody, setReqBody] = useState<string>('{\n  "email": "wiener@Normal-user.net"\n}');
  const [repeaterResponse, setRepeaterResponse] = useState<RepeaterExchange | null>({
    statusLine: 'HTTP/2 200 OK',
    statusCode: 200,
    headers:
      'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
    body: '{\n  "username": "wiener",\n  "email": "wiener@Normal-user.net"\n}',
    latencyMs: 203,
  });

  const navigateBrowser = (nextRoute: BrowserRoute) => {
    setRoute(nextRoute);
    setUrlInput(nextRoute);
    setLoginError('');
  };

  const handleReset = () => {
    setRoute('/');
    setUrlInput('/');
    setIsLoggedIn(false);
    setLoginUser('wiener');
    setLoginPass('peter');
    setLoginError('');
    setWienerEmail('wiener@Normal-user.net');
    setEmailInput('wiener@Normal-user.net');
    setCarlosDeleted(false);
    setActiveToolkitVerb(null);
    setToolkitUsername('');
    setToolkitResult(null);
    setReqMethod('PATCH');
    setReqPath('/api/user/wiener');
    setReqBody('{\n  "email": "wiener@Normal-user.net"\n}');
    setRepeaterResponse({
      statusLine: 'HTTP/2 200 OK',
      statusCode: 200,
      headers:
        'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
      body: '{\n  "username": "wiener",\n  "email": "wiener@Normal-user.net"\n}',
      latencyMs: 203,
    });
  };

  const handleBrowserUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = urlInput.trim();
    if (normalized === '/' || normalized === '') {
      navigateBrowser('/');
    } else if (normalized === '/login') {
      navigateBrowser('/login');
    } else if (normalized === '/my-account') {
      navigateBrowser(isLoggedIn ? '/my-account' : '/login');
    } else if (normalized === '/api' || normalized === '/api/') {
      navigateBrowser('/api/');
    } else {
      navigateBrowser('/');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUser.trim() === 'wiener' && loginPass === 'peter') {
      setIsLoggedIn(true);
      setLoginError('');
      navigateBrowser('/my-account');
    } else {
      setLoginError('Invalid username or password. Use wiener:peter.');
    }
  };

  const executeApiSimulation = (
    method: 'GET' | 'PATCH' | 'DELETE' | 'POST',
    rawPath: string,
    rawBody: string
  ): RepeaterExchange => {
    const path = rawPath.trim() || '/';

    if (path === '/api') {
      return {
        statusLine: 'HTTP/2 302 Found',
        statusCode: 302,
        headers: 'Location: /api/\nX-Frame-Options: SAMEORIGIN\nContent-Length: 0',
        body: '',
        redirectLocation: '/api/',
        latencyMs: 184,
      };
    }

    if (path === '/api/') {
      return {
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: text/html; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '<!-- REST API Interactive Documentation -->\nGET    /api/user/[username: String]\nDELETE /api/user/[username: String]\nPATCH  /api/user/[username: String]',
        latencyMs: 142,
      };
    }

    if (path === '/api/user' || path === '/api/user/') {
      return {
        statusLine: 'HTTP/2 400 Bad Request',
        statusCode: 400,
        headers:
          'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
        body: '{\n  "error": "Malformed URL: expecting an identifier"\n}',
        latencyMs: 195,
      };
    }

    if (path.startsWith('/api/user/')) {
      const targetUser = path.replace('/api/user/', '').trim();

      if (!targetUser) {
        return {
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8',
          body: '{\n  "error": "Malformed URL: expecting an identifier"\n}',
          latencyMs: 171,
        };
      }

      const userExists =
        targetUser === 'wiener' || (targetUser === 'carlos' && !carlosDeleted);

      if (!userExists) {
        return {
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers:
            'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
          body: '{\n  "type": "ClientError",\n  "code": 404,\n  "error": "User not found"\n}',
          latencyMs: 164,
        };
      }

      if (method === 'GET') {
        const email = targetUser === 'wiener' ? wienerEmail : 'carlos@ginandjuice.shop';
        return {
          statusLine: 'HTTP/2 200 OK',
          statusCode: 200,
          headers: 'Content-Type: application/json; charset=utf-8',
          body: `{\n  "username": "${targetUser}",\n  "email": "${email}"\n}`,
          latencyMs: 156,
        };
      }

      if (method === 'PATCH') {
        let nextEmail = wienerEmail;
        try {
          const parsed = JSON.parse(rawBody || '{}');
          if (typeof parsed.email === 'string' && parsed.email.trim()) {
            nextEmail = parsed.email.trim();
          }
        } catch {
          return {
            statusLine: 'HTTP/2 400 Bad Request',
            statusCode: 400,
            headers: 'Content-Type: application/json; charset=utf-8',
            body: '{\n  "error": "Invalid JSON body"\n}',
            latencyMs: 112,
          };
        }
        if (targetUser === 'wiener') {
          setWienerEmail(nextEmail);
          setEmailInput(nextEmail);
        }
        return {
          statusLine: 'HTTP/2 200 OK',
          statusCode: 200,
          headers:
            'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff',
          body: `{\n  "username": "${targetUser}",\n  "email": "${nextEmail}"\n}`,
          latencyMs: 198,
        };
      }

      if (method === 'DELETE') {
        if (targetUser === 'carlos') {
          setCarlosDeleted(true);
        }
        return {
          statusLine: 'HTTP/2 200 OK',
          statusCode: 200,
          headers: 'Content-Type: application/json; charset=utf-8',
          body: `{\n  "result": "User ${targetUser} deleted"\n}`,
          latencyMs: 211,
        };
      }
    }

    return {
      statusLine: 'HTTP/2 404 Not Found',
      statusCode: 404,
      headers: 'Content-Type: application/json; charset=utf-8',
      body: '{\n  "error": "Endpoint not found"\n}',
      latencyMs: 138,
    };
  };

  const handleUpdateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = `{\n  "email": "${emailInput.trim()}"\n}`;
    setReqMethod('PATCH');
    setReqPath('/api/user/wiener');
    setReqBody(payload);
    const res = executeApiSimulation('PATCH', '/api/user/wiener', payload);
    setRepeaterResponse(res);
  };

  const handleRepeaterSend = () => {
    const res = executeApiSimulation(reqMethod, reqPath, reqBody);
    setRepeaterResponse(res);
  };

  const handleFollowRedirect = () => {
    if (repeaterResponse?.redirectLocation === '/api/') {
      setReqMethod('GET');
      setReqPath('/api/');
      setReqBody('');
      const res = executeApiSimulation('GET', '/api/', '');
      setRepeaterResponse(res);
      navigateBrowser('/api/');
    }
  };

  const handleToolkitSend = () => {
    if (!activeToolkitVerb) return;
    const target = toolkitUsername.trim();
    const body =
      activeToolkitVerb === 'PATCH' ? `{"email":"${toolkitEmail.trim()}"}` : '{}';
    const res = executeApiSimulation(activeToolkitVerb, `/api/user/${target}`, body);
    setToolkitResult({
      status: res.statusCode,
      headers: res.headers,
      body: res.body,
    });
  };

  const applyPreset = (preset: 'baseline' | 'trim1' | 'trim2' | 'exploit') => {
    if (preset === 'baseline') {
      setReqMethod('PATCH');
      setReqPath('/api/user/wiener');
      setReqBody(`{\n  "email": "${wienerEmail}"\n}`);
    } else if (preset === 'trim1') {
      setReqMethod('PATCH');
      setReqPath('/api/user');
      setReqBody(`{\n  "email": "${wienerEmail}"\n}`);
    } else if (preset === 'trim2') {
      setReqMethod('PATCH');
      setReqPath('/api');
      setReqBody(`{\n  "email": "${wienerEmail}"\n}`);
    } else if (preset === 'exploit') {
      setReqMethod('DELETE');
      setReqPath('/api/user/carlos');
      setReqBody('{}');
    }
  };

  return (
    <div id="sandbox" className="space-y-4">
      {/* Sandbox Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Interactive Lab 01 Simulator
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Replay the full attack chain: sign in as <code className="font-mono text-slate-800">wiener:peter</code>, trim the API path in Repeater to uncover <code className="font-mono text-slate-800">/api/</code>, and delete <code className="font-mono text-slate-800">carlos</code>.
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
            1. In the browser on the left, click <strong>My account</strong> and log in with <code className="font-mono">wiener</code> / <code className="font-mono">peter</code>. Update the email to capture <code className="font-mono">PATCH /api/user/wiener</code> in Repeater.
          </p>
          <p>
            2. In the Repeater console on the right, trim the path to <code className="font-mono">/api/user</code> (returns <code className="font-mono">400 Malformed URL</code>), then trim to <code className="font-mono">/api</code> (returns <code className="font-mono">302 Found -&gt; /api/</code>).
          </p>
          <p>
            3. Click <strong>Follow Redirection</strong> (or open <code className="font-mono">/api/</code> in the browser), open the <strong>DELETE</strong> toolkit modal, enter <code className="font-mono">carlos</code>, and send the request.
          </p>
        </div>
      )}

      {/* Two-Zone Interactive Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* LEFT PANE: Target Browser Simulation */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col min-h-[540px] relative">
          {/* Simulated Browser Address Bar */}
          <form
            onSubmit={handleBrowserUrlSubmit}
            className="px-3 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
              <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span className="hidden sm:inline font-mono text-[11px] text-slate-600">
                0aa100fc...web-security-academy.net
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
                Exploiting an API endpoint using documentation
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

          {/* Simulated Target App Navigation */}
          <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-end gap-4 text-xs text-sky-600 font-medium">
            <button
              type="button"
              onClick={() => navigateBrowser('/')}
              className={`hover:underline cursor-pointer ${route === '/' ? 'font-bold text-sky-800' : ''}`}
            >
              Home
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => navigateBrowser(isLoggedIn ? '/my-account' : '/login')}
              className={`hover:underline cursor-pointer ${
                route === '/login' || route === '/my-account' ? 'font-bold text-sky-800' : ''
              }`}
            >
              My account
            </button>
            {isLoggedIn && (
              <>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoggedIn(false);
                    navigateBrowser('/');
                  }}
                  className="hover:underline cursor-pointer"
                >
                  Log out
                </button>
              </>
            )}
          </div>

          {/* Target Page Body */}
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

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'Packaway Carport', price: '$36.69' },
                    { name: 'Snow Delivered To Your Door', price: '$59.77' },
                    { name: 'Vintage Neck Defender', price: '$44.10' },
                    { name: 'ZZZZZZ Bed', price: '$95.40' },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 flex flex-col justify-between"
                    >
                      <div className="text-xs font-semibold text-slate-800">{item.name}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-mono text-slate-600 tabular-nums">
                          {item.price}
                        </span>
                        <span className="text-[11px] font-medium text-sky-700">In catalog</span>
                      </div>
                    </div>
                  ))}
                </div>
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
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim-user">
                      Username
                    </label>
                    <input
                      id="sim-user"
                      type="text"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim-pass">
                      Password
                    </label>
                    <input
                      id="sim-pass"
                      type="password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  {loginError && (
                    <p className="text-xs text-red-700 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{loginError}</span>
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer"
                  >
                    Log in
                  </button>
                </form>
              </div>
            )}

            {route === '/my-account' && (
              <div className="max-w-sm">
                <h4 className="text-xl font-semibold text-sky-600 mb-3">My Account</h4>
                <div className="text-xs text-slate-700 space-y-1 mb-4">
                  <p>
                    Your username is: <strong className="font-mono">wiener</strong>
                  </p>
                  <p>
                    Your email is: <strong className="font-mono">{wienerEmail}</strong>
                  </p>
                </div>

                <form
                  onSubmit={handleUpdateEmail}
                  className="p-4 bg-slate-100 border border-slate-200 rounded-lg space-y-3"
                >
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim-email">
                      Email
                    </label>
                    <input
                      id="sim-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer"
                  >
                    Update email
                  </button>
                </form>
                <p className="mt-3 text-[11px] text-slate-500">
                  Submitting sends <code className="font-mono">PATCH /api/user/wiener</code> and captures it in the Repeater console on the right.
                </p>
              </div>
            )}

            {route === '/api/' && (
              <div>
                <div className="mb-4">
                  <h4 className="text-lg font-semibold text-slate-800">REST API</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click any endpoint row to launch the interactive API Toolkit modal.
                  </p>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Verb</th>
                        <th className="py-2 px-3 font-semibold">Endpoint</th>
                        <th className="py-2 px-3 font-semibold">Parameters</th>
                        <th className="py-2 px-3 font-semibold">Response</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {API_DOCS_ROWS.map((row) => (
                        <tr
                          key={row.verb}
                          onClick={() => {
                            setActiveToolkitVerb(row.verb as 'GET' | 'DELETE' | 'PATCH');
                            setToolkitUsername(row.verb === 'DELETE' ? '' : 'wiener');
                            setToolkitResult(null);
                          }}
                          className="hover:bg-orange-50/70 transition-colors cursor-pointer"
                        >
                          <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                            {row.verb}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-700">{row.path}</td>
                          <td className="py-2.5 px-3 font-mono text-slate-600">{row.parameters}</td>
                          <td className="py-2.5 px-3 font-mono text-orange-700">{row.response}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Toolkit Modal inside Simulated Browser */}
          {activeToolkitVerb && (
            <div className="absolute inset-0 bg-slate-950/55 flex items-center justify-center p-4 z-10">
              <div className="w-full max-w-md bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xl">
                <div className="px-4 py-2 bg-[#FF6633] text-white flex items-center justify-between">
                  <span className="text-xs font-semibold">Toolkit</span>
                  <button
                    type="button"
                    onClick={() => setActiveToolkitVerb(null)}
                    aria-label="Close toolkit modal"
                    className="p-0.5 hover:bg-black/15 rounded cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 space-y-3">
                  <div className="text-lg font-semibold text-[#FF6633]">{activeToolkitVerb}</div>

                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="toolkit-user">
                      username : String *
                    </label>
                    <input
                      id="toolkit-user"
                      type="text"
                      value={toolkitUsername}
                      onChange={(e) => setToolkitUsername(e.target.value)}
                      placeholder="carlos"
                      className="w-full px-2.5 py-1.5 text-xs font-mono border border-emerald-600 rounded focus:outline-none focus:ring-1 focus:ring-emerald-700"
                    />
                  </div>

                  {activeToolkitVerb === 'PATCH' && (
                    <div>
                      <label className="block text-xs text-slate-600 mb-1" htmlFor="toolkit-email">
                        email : String *
                      </label>
                      <input
                        id="toolkit-email"
                        type="text"
                        value={toolkitEmail}
                        onChange={(e) => setToolkitEmail(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded"
                      />
                    </div>
                  )}

                  <div className="p-2 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono text-slate-700 break-all">
                    curl -vgw &quot;\n&quot; -X {activeToolkitVerb} &apos;https://0aa100fc...web-security-academy.net/api/user/{toolkitUsername || '[username]'}&apos;
                    {activeToolkitVerb === 'DELETE' ? " -d '{}'" : ''}
                  </div>

                  <button
                    type="button"
                    onClick={handleToolkitSend}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer"
                  >
                    Send Request
                  </button>

                  {toolkitResult && (
                    <div className="pt-2 border-t border-slate-200 space-y-1.5 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-500">Status: </span>
                        <span className="font-semibold text-slate-900">{toolkitResult.status}</span>
                      </div>
                      <pre className="p-2 bg-slate-50 border border-slate-200 rounded text-slate-800 overflow-x-auto">
                        {toolkitResult.body}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PANE: Burp Suite Repeater Console */}
        <div className="xl:col-span-6 bg-[#0F172A] text-slate-100 border border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[540px]">
          {/* Repeater Header & Quick Step Presets */}
          <div className="px-4 py-3 bg-[#1E293B] border-b border-slate-700 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-100">
              HTTP Repeater Console
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset('baseline')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer transition-colors"
              >
                1. /api/user/wiener
              </button>
              <button
                type="button"
                onClick={() => applyPreset('trim1')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer transition-colors"
              >
                2. /api/user
              </button>
              <button
                type="button"
                onClick={() => applyPreset('trim2')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer transition-colors"
              >
                3. /api
              </button>
              <button
                type="button"
                onClick={() => applyPreset('exploit')}
                className="px-2 py-1 text-[11px] font-mono bg-orange-600/20 hover:bg-orange-600/35 text-orange-300 border border-orange-500/40 rounded cursor-pointer transition-colors"
              >
                4. DELETE carlos
              </button>
            </div>
          </div>

          {/* Request Builder Bar */}
          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                value={reqMethod}
                onChange={(e) =>
                  setReqMethod(e.target.value as 'GET' | 'PATCH' | 'DELETE' | 'POST')
                }
                aria-label="HTTP Method"
                className="px-2.5 py-2 text-xs font-mono font-semibold bg-slate-900 border border-slate-700 rounded-lg text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="PATCH">PATCH</option>
                <option value="GET">GET</option>
                <option value="DELETE">DELETE</option>
                <option value="POST">POST</option>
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

            <div>
              <div className="text-[11px] font-mono text-slate-400 mb-1">
                Host: 0aa100fc033c115680072b3a00350085.web-security-academy.net · Request Body
              </div>
              <textarea
                rows={4}
                value={reqBody}
                onChange={(e) => setReqBody(e.target.value)}
                aria-label="Request JSON body"
                className="w-full p-3 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              />
            </div>
          </div>

          {/* Response Viewer */}
          <div className="p-4 flex-1 flex flex-col justify-between bg-slate-950/60">
            {repeaterResponse ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono font-semibold ${
                        repeaterResponse.statusCode >= 200 && repeaterResponse.statusCode < 300
                          ? 'text-emerald-400'
                          : repeaterResponse.statusCode === 302
                            ? 'text-amber-300'
                            : 'text-rose-400'
                      }`}
                    >
                      {repeaterResponse.statusLine}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      · {repeaterResponse.latencyMs} ms
                    </span>
                  </div>

                  {repeaterResponse.redirectLocation && (
                    <button
                      type="button"
                      onClick={handleFollowRedirect}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-slate-950 bg-amber-300 hover:bg-amber-200 rounded-md transition-colors cursor-pointer"
                    >
                      <span>Follow Redirection ({repeaterResponse.redirectLocation})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-sky-300 overflow-x-auto whitespace-pre-wrap">
                  {repeaterResponse.headers}
                </pre>

                {repeaterResponse.body && (
                  <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap">
                    {repeaterResponse.body}
                  </pre>
                )}
              </div>
            ) : null}

            {carlosDeleted && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/60 flex items-center gap-2 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Target account <code className="font-mono font-semibold">carlos</code> deleted using standard user session. Lab 01 Solved.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
