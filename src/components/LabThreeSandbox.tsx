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
  ArrowUpRight,
} from 'lucide-react';

type Lab3Route =
  | '/'
  | '/product?productId=1'
  | '/login'
  | '/my-account?id=wiener'
  | '/cart'
  | '/cart?err=INSUFFICIENT_FUNDS'
  | '/cart/order-confirmation?order-confirmed=true';

interface RepeaterExchange {
  statusLine: string;
  statusCode: number;
  headers: string;
  body: string;
  locationRedirect?: Lab3Route;
  latencyMs: number;
}

const DEFAULT_POST_BODY = `{
  "chosen_products": [
    {
      "product_id": "1",
      "quantity": 1
    }
  ]
}`;

export const LabThreeSandbox: React.FC = () => {
  const [route, setRoute] = useState<Lab3Route>('/');
  const [urlInput, setUrlInput] = useState<string>('/');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginUser, setLoginUser] = useState<string>('wiener');
  const [loginPass, setLoginPass] = useState<string>('peter');
  const [loginError, setLoginError] = useState<string>('');
  const [cartQty, setCartQty] = useState<number>(1);
  const [labSolved, setLabSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Repeater console state
  const [reqMethod, setReqMethod] = useState<'GET' | 'POST'>('GET');
  const [reqPath, setReqPath] = useState<string>('/api/checkout');
  const [reqBody, setReqBody] = useState<string>('');
  const [repeaterResponse, setRepeaterResponse] = useState<RepeaterExchange>({
    statusLine: 'HTTP/2 200 OK',
    statusCode: 200,
    headers:
      'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
    body: JSON.stringify(
      {
        chosen_discount: { percentage: 0 },
        chosen_products: [
          {
            product_id: '1',
            name: 'Lightweight "l33t" Leather Jacket',
            quantity: 1,
            item_price: 133700,
          },
        ],
      },
      null,
      2
    ),
    latencyMs: 203,
  });

  const navigateBrowser = (nextRoute: Lab3Route) => {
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
    setCartQty(1);
    setLabSolved(false);
    setReqMethod('GET');
    setReqPath('/api/checkout');
    setReqBody('');
    setRepeaterResponse({
      statusLine: 'HTTP/2 200 OK',
      statusCode: 200,
      headers:
        'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
      body: JSON.stringify(
        {
          chosen_discount: { percentage: 0 },
          chosen_products: [
            {
              product_id: '1',
              name: 'Lightweight "l33t" Leather Jacket',
              quantity: 1,
              item_price: 133700,
            },
          ],
        },
        null,
        2
      ),
      latencyMs: 203,
    });
  };

  const handleBrowserUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = urlInput.trim();
    if (val === '/product?productId=1') navigateBrowser('/product?productId=1');
    else if (val === '/login') navigateBrowser('/login');
    else if (val === '/my-account' || val === '/my-account?id=wiener') {
      navigateBrowser(isLoggedIn ? '/my-account?id=wiener' : '/login');
    } else if (val === '/cart') navigateBrowser('/cart');
    else if (val === '/cart?err=INSUFFICIENT_FUNDS') {
      navigateBrowser('/cart?err=INSUFFICIENT_FUNDS');
    } else if (val === '/cart/order-confirmation?order-confirmed=true' && labSolved) {
      navigateBrowser('/cart/order-confirmation?order-confirmed=true');
    } else navigateBrowser('/');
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
    setReqMethod('POST');
    setReqPath('/api/checkout');
    setReqBody(DEFAULT_POST_BODY);
    setRepeaterResponse({
      statusLine: 'HTTP/2 201 Created',
      statusCode: 201,
      headers: 'Location: /cart?err=INSUFFICIENT_FUNDS\nX-Frame-Options: SAMEORIGIN\nContent-Length: 0',
      body: '',
      locationRedirect: '/cart?err=INSUFFICIENT_FUNDS',
      latencyMs: 189,
    });
    navigateBrowser('/cart?err=INSUFFICIENT_FUNDS');
  };

  const handleRepeaterSend = () => {
    const cleanPath = reqPath.trim();
    if (cleanPath !== '/api/checkout') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 404 Not Found',
        statusCode: 404,
        headers: 'Content-Type: application/json; charset=utf-8',
        body: '{\n  "error": "Not found"\n}',
        latencyMs: 95,
      });
      return;
    }

    if (!isLoggedIn) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 401 Unauthorized',
        statusCode: 401,
        headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
        body: '{\n  "error": "Session not authenticated. Log in as wiener:peter first."\n}',
        latencyMs: 120,
      });
      return;
    }

    if (reqMethod === 'GET') {
      setRepeaterResponse({
        statusLine: 'HTTP/2 200 OK',
        statusCode: 200,
        headers:
          'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
        body: JSON.stringify(
          {
            chosen_discount: { percentage: 0 },
            chosen_products:
              cartQty > 0
                ? [
                    {
                      product_id: '1',
                      name: 'Lightweight "l33t" Leather Jacket',
                      quantity: cartQty,
                      item_price: 133700,
                    },
                  ]
                : [],
          },
          null,
          2
        ),
        latencyMs: 203,
      });
      return;
    }

    // POST /api/checkout
    let parsed: {
      chosen_products?: { product_id?: string; quantity?: number }[];
      chosen_discount?: unknown;
    };

    try {
      parsed = JSON.parse(reqBody);
    } catch {
      const hasTrailingComma = /,\s*[}\]]/.test(reqBody);
      setRepeaterResponse({
        statusLine: 'HTTP/2 400 Bad Request',
        statusCode: 400,
        headers:
          'Content-Type: application/json; charset=utf-8\nX-Content-Type-Options: nosniff\nX-Frame-Options: SAMEORIGIN',
        body: hasTrailingComma
          ? '{\n  "error": "Expected \'}\' but got \',\' at [line 5, column 50]"\n}'
          : '{\n  "error": "Malformed JSON payload"\n}',
        latencyMs: 306,
      });
      return;
    }

    const discountObj =
      parsed.chosen_discount && typeof parsed.chosen_discount === 'object'
        ? (parsed.chosen_discount as { percentage?: unknown })
        : null;

    if (parsed.chosen_discount !== undefined) {
      if (!discountObj || typeof discountObj.percentage !== 'number') {
        setRepeaterResponse({
          statusLine: 'HTTP/2 400 Bad Request',
          statusCode: 400,
          headers: 'Content-Type: application/json; charset=utf-8\nX-Frame-Options: SAMEORIGIN',
          body: '{\n  "error": "chosen_discount.percentage must be an integer (0-100)"\n}',
          latencyMs: 214,
        });
        return;
      }
    }

    const pct = discountObj && typeof discountObj.percentage === 'number' ? discountObj.percentage : 0;
    const totalAfterDiscount = 1337 * Math.max(0, 1 - pct / 100);

    if (pct === 100 || totalAfterDiscount <= 0) {
      setRepeaterResponse({
        statusLine: 'HTTP/2 201 Created',
        statusCode: 201,
        headers:
          'Location: /cart/order-confirmation?order-confirmed=true\nX-Frame-Options: SAMEORIGIN\nContent-Length: 0',
        body: '',
        locationRedirect: '/cart/order-confirmation?order-confirmed=true',
        latencyMs: 174,
      });
      return;
    }

    setRepeaterResponse({
      statusLine: 'HTTP/2 201 Created',
      statusCode: 201,
      headers:
        'Location: /cart?err=INSUFFICIENT_FUNDS\nX-Frame-Options: SAMEORIGIN\nContent-Length: 0',
      body: '',
      locationRedirect: '/cart?err=INSUFFICIENT_FUNDS',
      latencyMs: 203,
    });
  };

  const applyPreset = (preset: 'get' | 'baseline' | 'syntaxerr' | 'solve') => {
    if (preset === 'get') {
      setReqMethod('GET');
      setReqPath('/api/checkout');
      setReqBody('');
    } else if (preset === 'baseline') {
      setReqMethod('POST');
      setReqPath('/api/checkout');
      setReqBody(DEFAULT_POST_BODY);
    } else if (preset === 'syntaxerr') {
      setReqMethod('POST');
      setReqPath('/api/checkout');
      setReqBody(`{
  "chosen_discount": {
    "percentage": 0
  },
  "chosen_products": [
    {
      "product_id": "1",
      "quantity": 1,
    }
  ]
}`);
    } else if (preset === 'solve') {
      setReqMethod('POST');
      setReqPath('/api/checkout');
      setReqBody(`{
  "chosen_products": [
    {
      "product_id": "1",
      "quantity": 1
    }
  ],
  "chosen_discount": {
    "percentage": 100
  }
}`);
    }
  };

  const followRedirect = () => {
    if (!repeaterResponse.locationRedirect) return;
    if (repeaterResponse.locationRedirect === '/cart/order-confirmation?order-confirmed=true') {
      setLabSolved(true);
      setCartQty(0);
    }
    navigateBrowser(repeaterResponse.locationRedirect);
  };

  return (
    <div id="sandbox" className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Interactive Lab 03 Simulator
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Sign in as <code className="font-mono text-slate-800">wiener:peter</code>, inspect <code className="font-mono text-slate-800">GET /api/checkout</code> for hidden schema fields, bind <code className="font-mono text-slate-800">chosen_discount.percentage = 100</code>, and follow the confirmation redirect.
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
            1. Open <strong>My account</strong> in the left browser and log in as <code className="font-mono">wiener:peter</code>.
          </p>
          <p>
            2. In Repeater, send <code className="font-mono">GET /api/checkout</code> to reveal <code className="font-mono">{'"chosen_discount":{"percentage":0}'}</code>.
          </p>
          <p>
            3. Switch to <code className="font-mono">POST /api/checkout</code>, append <code className="font-mono">{'"chosen_discount":{"percentage":100}'}</code> cleanly without trailing commas, click <strong>Send</strong>, then click <strong>Follow Redirection</strong>.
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
                0a5b004f...web-security-academy.net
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
                Exploiting a mass assignment vulnerability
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
              <span className="font-mono text-[11px] opacity-90">100% discount bound</span>
            </div>
          )}

          {/* Store Header Links */}
          <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
            <div className="font-semibold text-slate-800">
              {isLoggedIn ? 'Store credit: $0.00' : 'Guest session (sign in first)'}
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
                        $1337.00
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
                      <div className="text-sm font-semibold text-slate-900">The Trolley-ON</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-slate-700 tabular-nums">
                        $19.56
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateBrowser('/cart')}
                      className="mt-4 w-full py-1.5 text-xs font-semibold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded cursor-pointer"
                    >
                      Go to cart
                    </button>
                  </div>
                </div>
              </div>
            )}

            {route === '/product?productId=1' && (
              <div className="space-y-4">
                <h4 className="text-xl font-bold text-slate-900">
                  Lightweight &quot;l33t&quot; Leather Jacket
                </h4>
                <div className="text-lg font-mono font-bold text-slate-800 tabular-nums">
                  $1337.00
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Flagship storefront item priced at $1337.00. Standard checkout enforces store credit ($0.00) unless an undocumented discount property is bound via <code className="font-mono">POST /api/checkout</code>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCartQty(1);
                    navigateBrowser('/cart');
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                >
                  Add to cart &amp; view cart
                </button>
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
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim3-user">
                      Username
                    </label>
                    <input
                      id="sim3-user"
                      type="text"
                      value={loginUser}
                      onChange={(e) => setLoginUser(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1" htmlFor="sim3-pass">
                      Password
                    </label>
                    <input
                      id="sim3-pass"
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

            {(route === '/cart' || route === '/cart?err=INSUFFICIENT_FUNDS') && (
              <div className="space-y-4">
                <h4 className="text-base font-bold text-slate-900">Cart</h4>

                {route === '/cart?err=INSUFFICIENT_FUNDS' && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Not enough store credit for this purchase</span>
                  </div>
                )}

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
                        <td className="py-2.5 px-3 font-mono tabular-nums">$1337.00</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{cartQty}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                  Total: ${(cartQty * 1337).toFixed(2)}
                </div>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                >
                  Place order
                </button>
              </div>
            )}

            {route === '/cart/order-confirmation?order-confirmed=true' && (
              <div className="space-y-3 text-xs text-slate-800">
                <h4 className="text-base font-bold text-slate-900">Your order is on its way!</h4>
                <div className="p-3 border border-slate-200 rounded-lg flex items-center justify-between">
                  <span className="text-sky-700 font-medium">
                    Lightweight &quot;l33t&quot; Leather Jacket
                  </span>
                  <span className="font-mono">$0.00 (100% discount) · Qty 1</span>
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
                1. GET schema
              </button>
              <button
                type="button"
                onClick={() => applyPreset('baseline')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                2. POST baseline
              </button>
              <button
                type="button"
                onClick={() => applyPreset('syntaxerr')}
                className="px-2 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded cursor-pointer"
              >
                3. 400 parser error
              </button>
              <button
                type="button"
                onClick={() => applyPreset('solve')}
                className="px-2 py-1 text-[11px] font-mono bg-orange-600/20 hover:bg-orange-600/35 text-orange-300 border border-orange-500/40 rounded cursor-pointer"
              >
                4. Bind 100% discount
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-slate-800 space-y-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                value={reqMethod}
                onChange={(e) => setReqMethod(e.target.value as 'GET' | 'POST')}
                aria-label="HTTP Method"
                className="px-2.5 py-2 text-xs font-mono font-semibold bg-slate-900 border border-slate-700 rounded-lg text-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="GET">GET</option>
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>
                Session: {isLoggedIn ? '7070dKa430kCa0ib5Vp3VTuUckSr0y8a (wiener)' : 'Unauthenticated'}
              </span>
              <span className="text-sky-300">Content-Type: text/plain;charset=UTF-8</span>
            </div>

            <textarea
              rows={8}
              value={reqBody}
              onChange={(e) => setReqBody(e.target.value)}
              placeholder='(No body for GET /api/checkout)'
              aria-label="Request JSON body"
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

                {repeaterResponse.locationRedirect && (
                  <button
                    type="button"
                    onClick={followRedirect}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-700 hover:bg-emerald-600 rounded transition-colors cursor-pointer"
                  >
                    <span>Follow Redirection</span>
                    <ArrowUpRight className="w-3 h-3" />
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

            {labSolved && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/60 flex items-center gap-2 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  100% discount bound via mass assignment. Lightweight &quot;l33t&quot; Leather Jacket ordered for $0.00. Lab 03 Solved.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
