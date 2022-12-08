import { sendJson } from "./lib/http.js";

import health from "./handlers/health.js";
import productsList from "./handlers/products-list.js";
import ordersCreate from "./handlers/orders-create.js";
import orderReceipt from "./handlers/order-receipt.js";
import paymentsVerify from "./handlers/payments-verify.js";
import paymentsWebhook from "./handlers/payments-webhook.js";
import authRegister from "./handlers/auth-register.js";
import authLogin from "./handlers/auth-login.js";
import authLogout from "./handlers/auth-logout.js";
import authSession from "./handlers/auth-session.js";
import adminLogin from "./handlers/admin-login.js";
import adminLogout from "./handlers/admin-logout.js";
import adminSession from "./handlers/admin-session.js";
import adminOrders from "./handlers/admin-orders.js";
import adminOrder from "./handlers/admin-order.js";
import adminProducts from "./handlers/admin-products.js";
import adminProduct from "./handlers/admin-product.js";
import adminCategories from "./handlers/admin-categories.js";
import adminSettings from "./handlers/admin-settings.js";
import adminStats from "./handlers/admin-stats.js";
import adminUpload from "./handlers/admin-upload.js";

/**
 * Every API route is dispatched from this single table so the whole backend
 * ships as ONE serverless function (Vercel Hobby allows 12 per deployment).
 */
const routes = [
  { pattern: /^\/api\/health\/?$/, handler: health },
  { pattern: /^\/api\/products\/?$/, handler: productsList },
  { pattern: /^\/api\/orders\/?$/, handler: ordersCreate },
  { pattern: /^\/api\/orders\/([^/]+)\/receipt\/?$/, handler: orderReceipt, params: ["reference"] },
  { pattern: /^\/api\/payments\/verify\/?$/, handler: paymentsVerify },
  { pattern: /^\/api\/payments\/webhook\/?$/, handler: paymentsWebhook },
  { pattern: /^\/api\/auth\/register\/?$/, handler: authRegister },
  { pattern: /^\/api\/auth\/login\/?$/, handler: authLogin },
  { pattern: /^\/api\/auth\/logout\/?$/, handler: authLogout },
  { pattern: /^\/api\/auth\/session\/?$/, handler: authSession },
  { pattern: /^\/api\/admin\/login\/?$/, handler: adminLogin },
  { pattern: /^\/api\/admin\/logout\/?$/, handler: adminLogout },
  { pattern: /^\/api\/admin\/session\/?$/, handler: adminSession },
  { pattern: /^\/api\/admin\/stats\/?$/, handler: adminStats },
  { pattern: /^\/api\/admin\/settings\/?$/, handler: adminSettings },
  { pattern: /^\/api\/admin\/upload\/?$/, handler: adminUpload },
  { pattern: /^\/api\/admin\/categories\/?$/, handler: adminCategories },
  { pattern: /^\/api\/admin\/orders\/?$/, handler: adminOrders },
  { pattern: /^\/api\/admin\/orders\/([^/]+)\/?$/, handler: adminOrder, params: ["reference"] },
  { pattern: /^\/api\/admin\/products\/?$/, handler: adminProducts },
  { pattern: /^\/api\/admin\/products\/([^/]+)\/?$/, handler: adminProduct, params: ["slug"] },
];

export async function handleApiRequest(req, res) {
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  const route = routes.find((candidate) => candidate.pattern.test(pathname));
  if (!route) {
    return sendJson(res, 404, { message: "Not found" });
  }

  const match = pathname.match(route.pattern);
  const params = {};
  (route.params || []).forEach((name, index) => {
    params[name] = decodeURIComponent(match[index + 1]);
  });

  req.query = { ...Object.fromEntries(url.searchParams.entries()), ...params };

  await route.handler(req, res);
}
