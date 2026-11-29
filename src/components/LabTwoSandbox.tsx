import React, { useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Send,
  Lock,
  HelpCircle,
  FlaskConical,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';

type Lab2Route =
  | '/'
  | '/product?productId=1'
  | '/product?productId=2'
  | '/login'
  | '/my-account?id=wiener'
  | '/cart'
  | '/cart/order-confirmation?order-confirmed=true';

interface RepeaterExchange {
  statusLine: string;
  statusCode: number;
  headers: string;
  body: string;
  latencyMs: number;
}

export const LabTwoSandbox: React.FC = () => {
  const [route, setRoute] = useState<Lab2Route>('/');
  const [urlInput, setUrlInput] = useState<string>('/');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginUser, setLoginUser] = useState<string>('wiener');
  const [loginPass, setLoginPass] = useState<string>('peter');
  const [loginError, setLoginError] = useState<string>('');
  const [jacketPrice, setJacketPrice] = useState<number>(1337);
  const [liftPrice, setLiftPrice] = useState<number>(88.41);
  const [cartQty, setCartQty] = useState<number>(0);
  const [cartError, setCartError] = useState<string>('');
  const [labSolved, setLabSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Repeater console state
  const [reqMethod, setReqMethod] = useState<'GET' | 'OPTIONS' | 'PATCH' | 'POST'>('GET');
  const [reqPath, setReqPath] = useState<string>('/api/products/1/price');
  const [contentType, setContentType] = useState<'none' | 'application/json'>('none');
  const [reqBody, setReqBody] = useState<string>('');
  const [repeaterResponse, setRepeaterResponse] = useState<RepeaterExchange>({
    statusLine: 'HTTP/2 200 OK',
    statusCode: 200,
    headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
    body: '{\n  "price": "$1337.00"\n}',
    latencyMs: 148,
  });

  const navigateBrowser = (nextRoute: Lab2Route) => {
    setRoute(nextRoute);
    setUrlInput(nextRoute);
    setLoginError('');
    setCartError('');
  };

  const handleReset = () => {
    setRoute('/');
    setUrlInput('/');
    setIsLoggedIn(false);
    setLoginUser('wiener');
    setLoginPass('peter');
    setLoginError('');
    setJacketPrice(1337);
    setLiftPrice(88.41);
    setCartQty(0);
    setCartError('');
    setLabSolved(false);
    setReqMethod('GET');
    setReqPath('/api/products/1/price');
    setContentType('none');
    setReqBody('');
    setRepeaterResponse({
      statusLine: 'HTTP/2 200 OK',
      statusCode: 200,
      headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
      body: '{\n  "price": "$1337.00"\n}',
      latencyMs: 148,
    });
  };

  const handleBrowserUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = urlInput.trim();
    if (val === '/product?productId=1') navigateBrowser('/product?productId=1');
    else if (val === '/product?productId=2') navigateBrowser('/product?productId=2');
    else if (val === '/login') navigateBrowser('/login');
    else if (val === '/my-account' || val === '/my-account?id=wiener') {
      navigateBrowser(isLoggedIn ? '/my-account?id=wiener' : '/login');
    } else if (val === '/cart') navigateBrowser('/cart');
    else navigateBrowser('/');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginUser.trim() === 'wiener' && loginPass === 'peter') {
      setIsLoggedIn(true);
      setLoginError('');
      navigateBrowser('/my-account?id=wiener');
    } else {
      setLoginError('Invalid credentials. Use wiener:peter.');
    }
  };

  const handlePlaceOrder = () => {
    if (!isLoggedIn) {
      navigateBrowser('/login');
      return;
    }
    const total = cartQty * jacketPrice;
    if (total > 0) {
      setCartError(
        `Insufficient store credit ($0.00 available, $${total.toFixed(2)} required).`
      );
      return;
    }
    if (cartQty > 0 && jacketPrice === 0) {
      setLabSolved(true);
      setCartQty(0);
      navigateBrowser('/cart/order-confirmation?order-confirmed=true');
    }
  };

  const handleRepeaterSend = () => {
    const cleanPath = reqPath.trim();
    const match = cleanPath.match(/^\/api\/products\/(1|2)\/price$/);

    if (!match) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 404 Not Found',
        statusCode: 404,
        headers: 'Content-Type: application/json; charset=utf-8',
        body: '{\n  "error": "Not found"\n}',
        latencyMs: 112,
      });
      return;
    }

    const productId = match[1];

    if (reqMethod === 'GET') {
      const current = productId === '1' ? jacketPrice : liftPrice;
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: `{\n  "price": "$${current.toFixed(2)}"\n}`,
        latencyMs: 136,
      });
      return;
    }

    if (reqMethod === 'OPTIONS' || reqMethod === 'POST') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 405 Method Not Allowed',
        statusCode: 405,
        headers:
          'Allow: GET, PATCH\nContent-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '"Method Not Allowed"',
        latencyMs: 203,
      });
      return;
    }

    if (reqMethod === 'PATCH') {
      if (!isLoggedIn) {
        setRepeaterResponse({
          statusLine: 'HTTP/2 401 Unauthorized',
          statusCode: 401,
          headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
          body: '"Unauthorized"',
          latencyMs: 209,
        });
        return;
      }

      if (contentType !== 'application/json') {
        setRepeaterResponse({
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
          body: '{\n  "type": "ClientError",\n  "code": 400,\n  "error": "Only \'application/json\' Content-Type is supported"\n}',
          latencyMs: 186,
        });
        return;
      }

      if (!reqBody.trim()) {
        setRepeaterResponse({
          statusLine: 'HTTP/2 500 Internal Server Error',
          statusCode: 500,
          headers: 'Content-Length: 21',
          body: 'Internal Server Error',
          latencyMs: 143,
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(reqBody);
      } catch {
        setRepeaterResponse({
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
          body: '{\n  "type": "ClientError",\n  "code": 400,\n  "error": "Could not parse JSON"\n}',
          latencyMs: 204,
        });
        return;
      }

      if (typeof parsed.price !== 'number' || parsed.price < 0) {
        setRepeaterResponse({
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8',
          body: '{\n  "type": "ClientError",\n  "code": 400,\n  "error": "Price must be a non-negative integer"\n}',
          latencyMs: 175,
        });
        return;
      }

      if (productId === '1') setJacketPrice(parsed.price);
      else setLiftPrice(parsed.price);

      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: `{\n  "price": "$${parsed.price.toFixed(2)}"\n}`,
        latencyMs: 252,
      });
    }
  };

  const applyPreset = (preset: 'get' | 'options' | 'nojson' | 'exploit') => {
    if (preset === 'get') {
      setReqMethod('GET');
      setReqPath('/api/products/1/price');
      setContentType('none');
      setReqBody('');
    } else if (preset === 'options') {
      setReqMethod('OPTIONS');
      setReqPath('/api/products/1/price');
      setContentType('none');
      setReqBody('');
    } else if (preset === 'nojson') {
      setReqMethod('PATCH');
      setReqPath('/api/products/2/price');
      setContentType('none');
      setReqBody('');
    } else if (preset === 'exploit') {
      setReqMethod('PATCH');
      setReqPath('/api/products/1/price');
      setContentType('application/json');
      setReqBody('{\n  "price": 0\n}');
    }
  };

  return (
    <div id="sandbox" className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Interactive Lab 02 Simulator
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Probe <code className="font-mono text-slate-800">/api/products/1/price</code> with <code className="font-mono text-slate-800">OPTIONS</code>, sign in as <code className="font-mono text-slate-800">wiener:peter</code>, set <code className="font-mono text-slate-800">{'{"price":0}'}</code> with <code className="font-mono text-slate-800">application/json</code>, and buy the jacket for <code className="font-mono text-slate-800">$0.00</code>.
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
            1. In Repeater, send <code className="font-mono">OPTIONS /api/products/1/price</code> to observe <code className="font-mono">Allow: GET, PATCH</code>.
          </p>
          <p>
            2. Sign in on the left browser as <code className="font-mono">wiener:peter</code> (without auth, <code className="font-mono">PATCH</code> returns <code className="font-mono">401 Unauthorized</code>).
          </p>
          <p>
            3. Set Method to <code className="font-mono">PATCH</code>, Content-Type to <code className="font-mono">application/json</code>, Body to <code className="font-mono">{'{"price": 0}'}</code>, and send to <code className="font-mono">/api/products/1/price</code>.
          </p>
          <p>
            4. Add the $0.00 Lightweight &quot;l33t&quot; Leather Jacket to cart and click <strong>Place order</strong>.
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
                0a1d00f1...web-security-academy.net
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
                Finding and exploiting an unused API endpoint
              </div>
            </div>

            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold ${
                labSolved
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labSolved ? 'LAB · Solved' : 'LAB · Not solved'}</span>
            </div>
          </div>

          {labSolved && (
            <div className="px-4 py-2.5 bg-[#FF6633] text-white text-xs font-semibold flex items-center justify-between">
              <span>Congratulations, you solved the lab!</span>
              <span className="font-mono text-[11px] opacity-90">Order confirmed ($0.00)</span>
            </div>
          )}

          {/* Store Header Links */}
          <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
            <div className="font-semibold text-slate-800">
              {isLoggedIn ? 'Store credit: $0.00' : 'Guest session'}
            </div>
            <div className="flex items-center gap-3 text-sky-600 font-medium">
              <button
                type="button"
                onClick={() => navigateBrowser('/')}
                className="hover:underline cursor-pointer"
              >
                Home
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => navigateBrowser(isLoggedIn ? '/my-account?id=wiener' : '/login')}
                className="hover:underline cursor-pointer"
              >
                My account
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => navigateBrowser('/cart')}
                className="inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="tabular-nums">{cartQty}</span>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/70 flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        Lightweight &quot;l33t&quot; Leather Jacket
                      </div>
                      <div className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
                        ${jacketPrice.toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateBrowser('/product?productId=1')}
                      className="mt-4 w-full py-1.5 text-xs font-semibold text-white bg-sky-800 hover:bg-sky-900 rounded cursor-pointer"
                    >
                      View details
                    </button>
                  </div>

                  <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/70 flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Hitch A Lift</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
                        ${liftPrice.toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateBrowser('/product?productId=2')}
                      className="mt-4 w-full py-1.5 text-xs font-semibold text-white bg-sky-800 hover:bg-sky-900 rounded cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(route === '/product?productId=1' || route === '/product?productId=2') && (
              <div className="space-y-4">
                <div className="text-xs font-mono text-slate-500">
                  Background API request: GET /api/products/
                  {route.endsWith('1') ? '1' : '2'}/price
                </div>
                <h4 className="text-xl font-bold text-slate-900">
                  {route.endsWith('1') ? 'Lightweight "l33t" Leather Jacket' : 'Hitch A Lift'}
                </h4>
                <div className="text-lg font-mono font-bold text-slate-800 tabular-nums">
                  ${(route.endsWith('1') ? jacketPrice : liftPrice).toFixed(2)}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {route.endsWith('1')
                    ? 'Signature hacker leather jacket. Priced at $1337.00 by default—exceeds your $0.00 store credit unless modified via the unused PATCH pricing endpoint.'
                    : 'Secondary catalog item used as a safe fuzzing target to inspect Content-Type and JSON error responses.'}
                </p>
                {route.endsWith('1') && (
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCartQty((q) => q + 1);
                        navigateBrowser('/cart');
                      }}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                    >
                      Add to cart
                    </button>
                  </div>
                )}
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
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim2-user">
                      Username
                    </label>
                    <input
                      id="sim2-user"
                      type="text"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim2-pass">
                      Password
                    </label>
                    <input
                      id="sim2-pass"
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
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                  >
                    Log in
                  </button>
                </form>
              </div>
            )}

            {route === '/my-account?id=wiener' && (
              <div className="space-y-2 text-xs text-slate-700">
                <h4 className="text-xl font-semibold text-sky-600 mb-2">My Account</h4>
                <p>
                  Your username is: <strong className="font-mono">wiener</strong>
                </p>
                <p>
                  Your email is: <strong className="font-mono">wiener@normal-user.net</strong>
                </p>
                <p>
                  Store credit: <strong className="font-mono">$0.00</strong>
                </p>
              </div>
            )}

            {route === '/cart' && (
              <div className="space-y-4">
                <h4 className="text-base font-bold text-slate-900">Cart</h4>
                {cartQty === 0 ? (
                  <p className="text-xs text-slate-500">
                    Your cart is empty. View productId=1 to add the Leather Jacket.
                  </p>
                ) : (
                  <>
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2 px-3 font-semibold">Name</th>
                            <th className="py-2 px-3 font-semibold">Price</th>
                            <th className="py-2 px-3 font-semibold">Qty</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="py-2.5 px-3 text-sky-700 font-medium">
                              Lightweight &quot;l33t&quot; Leather Jacket
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums">
                              ${jacketPrice.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums">{cartQty}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                      Total: ${(cartQty * jacketPrice).toFixed(2)}
                    </div>

                    {cartError && (
                      <p className="text-xs text-rose-700 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{cartError}</span>
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handlePlaceOrder}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                    >
                      Place order
                    </button>
                  </>
                )}
              </div>
            )}

            {route === '/cart/order-confirmation?order-confirmed=true' && (
              <div className="space-y-3 text-xs text-slate-800">
                <h4 className="text-base font-bold text-slate-900">Your order is on its way!</h4>
                <div className="p-3 border border-slate-200 rounded-lg flex items-center justify-between">
                  <span className="text-sky-700 font-medium">
                    Lightweight &quot;l33t&quot; Leather Jacket
                  </span>
                  <span className="font-mono">$0.00 · Qty 1</span>
                </div>
                <p className="font-mono font-bold">Total: $0.00</p>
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
                onClick={() => applyPreset('get')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                1. GET price
              </button>
              <button
                type="button"
                onClick={() => applyPreset('options')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                2. OPTIONS
              </button>
              <button
                type="button"
                onClick={() => applyPreset('nojson')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                3. PATCH (no JSON)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('exploit')}
                className="px-2 py-1 text-[11px] font-mono bg-orange-600/20 hover:bg-orange-600/35 text-orange-300 border border-orange-500/40 rounded cursor-pointer"
              >
                4. PATCH $0.00
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                value={reqMethod}
                onChange={(e) =>
                  setReqMethod(e.target.value as 'GET' | 'OPTIONS' | 'PATCH' | 'POST')
                }
                aria-label="HTTP Method"
                className="px-2.5 py-2 text-xs font-mono font-semibold bg-slate-900 border border-slate-700 rounded-lg text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="GET">GET</option>
                <option value="OPTIONS">OPTIONS</option>
                <option value="PATCH">PATCH</option>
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-slate-400">
                Session: {isLoggedIn ? 'PgZB39ZmoTFVx8QmHaCueNMVtrzVbgGT (wiener)' : 'Unauthenticated'}
              </span>
              <div className="flex items-center gap-2">
                <label className="text-slate-400" htmlFor="lab2-ctype">
                  Content-Type:
                </label>
                <select
                  id="lab2-ctype"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as 'none' | 'application/json')}
                  className="px-2 py-1 bg-slate-900 border border-slate-700 rounded text-sky-300 text-[11px]"
                >
                  <option value="none">(none / default)</option>
                  <option value="application/json">application/json</option>
                </select>
              </div>
            </div>

            <textarea
              rows={4}
              value={reqBody}
              onChange={(e) => setReqBody(e.target.value)}
              placeholder='{"price": 0}'
              aria-label="Request JSON body"
              className="w-full p-3 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
            />
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between bg-slate-950/60">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-semibold ${
                    repeaterResponse.statusCode >= 200 && repeaterResponse.statusCode < 300
                      ? 'text-emerald-400'
                      : repeaterResponse.statusCode === 405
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

              <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-sky-300 overflow-x-auto whitespace-pre-wrap">
                {repeaterResponse.headers}
              </pre>

              <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap">
                {repeaterResponse.body}
              </pre>
            </div>

            {labSolved && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/60 flex items-center gap-2 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Lightweight &quot;l33t&quot; Leather Jacket purchased for $0.00. Lab 02 Solved.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
