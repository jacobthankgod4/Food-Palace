import { useCallback, useEffect, useMemo, useState } from "react";
import { formatNaira } from "../lib/money";

const STATUS_FLOW = ["PAID", "ACCEPTED", "PREPARING", "READY", "DELIVERED", "CANCELLED"];

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body && !(options.body instanceof Blob)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return payload;
}

function LoginForm({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onSignedIn();
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="flex flex-col gap-4 w-full max-w-sm border border-stone-200 p-8"
      >
        <h1 className="font-serif font-bold text-2xl">
          Food Palace <span className="text-[rgba(255,122,24,1)]">Admin</span>
        </h1>
        <p className="font-mono text-[13px] text-stone-500">
          Sign in to manage orders and the menu.
        </p>
        <label className="text-[16px] text-[rgba(59,71,88,1)]" htmlFor="admin-email">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="border border-stone-400 rounded-md h-12 px-4 outline-stone-400"
          autoComplete="username"
        />
        <label className="text-[16px] text-[rgba(59,71,88,1)]" htmlFor="admin-password">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="border border-stone-400 rounded-md h-12 px-4 outline-stone-400"
          autoComplete="current-password"
        />
        {error && <p className="text-red-600 text-[13px] font-mono">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="bg-[rgba(255,122,24,1)] text-white rounded-md py-3 font-serif font-semibold disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (query) params.set("q", query);
      const data = await api(`/api/admin/orders?${params.toString()}`);
      setOrders(data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [status, query]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(reference, nextStatus) {
    try {
      await api(`/api/admin/orders/${encodeURIComponent(reference)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await load();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col md:flex-row gap-3 md:items-center">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search reference, name, phone"
          className="border border-stone-400 rounded-md h-11 px-4 outline-stone-400 md:w-80"
        />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="border border-stone-400 rounded-md h-11 px-4 outline-stone-400"
        >
          <option value="">All statuses</option>
          {["PENDING_PAYMENT", "PAID", ...STATUS_FLOW.slice(1)].map((option) => (
            <option key={option} value={option}>
              {option.replace("_", " ")}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={load}
          className="bg-[rgba(255,122,24,1)] text-white rounded-md px-5 py-2 font-serif"
        >
          Refresh
        </button>
      </div>

      {error && <p className="text-red-600 font-mono text-[13px]">{error}</p>}
      {loading && <p className="font-mono text-[13px]">Loading orders…</p>}

      <div className="overflow-x-auto border border-stone-200">
        <table className="min-w-full text-[13px] font-mono">
          <thead className="bg-[rgba(243,244,246,1)] text-left">
            <tr>
              <th className="p-3">Reference</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Items</th>
              <th className="p-3">Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Status</th>
              <th className="p-3">Receipt</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.reference} className="border-t border-stone-200 align-top">
                <td className="p-3">
                  <div className="font-bold">{order.reference}</div>
                  <div className="text-stone-500">
                    {new Date(order.createdAt).toLocaleString("en-NG")}
                  </div>
                </td>
                <td className="p-3">
                  <div>{order.customerName}</div>
                  <div className="text-stone-500">{order.customerPhone}</div>
                  <div className="text-stone-500">{order.address}</div>
                  {order.deliveryInstructions && (
                    <div className="text-stone-500">
                      Note: {order.deliveryInstructions}
                    </div>
                  )}
                </td>
                <td className="p-3">
                  {order.items.map((item) => (
                    <div key={`${order.reference}-${item.name}`}>
                      {item.name} × {item.quantity}
                    </div>
                  ))}
                </td>
                <td className="p-3 font-bold">{formatNaira(order.total)}</td>
                <td className="p-3">
                  <div>{order.payment.status}</div>
                  {order.payment.reference && (
                    <div className="text-stone-500">{order.payment.reference}</div>
                  )}
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    onChange={(event) =>
                      changeStatus(order.reference, event.target.value)
                    }
                    className="border border-stone-400 rounded-md px-2 py-1"
                  >
                    {order.status === "PENDING_PAYMENT" && (
                      <option value="PENDING_PAYMENT">PENDING PAYMENT</option>
                    )}
                    {STATUS_FLOW.map((option) => (
                      <option key={option} value={option}>
                        {option.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  {order.status === "PAID" ||
                  ["ACCEPTED", "PREPARING", "READY", "DELIVERED"].includes(order.status) ? (
                    <a
                      href={`/api/orders/${encodeURIComponent(order.reference)}/receipt`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[rgba(30,136,229,1)]"
                    >
                      PDF
                    </a>
                  ) : (
                    <span className="text-stone-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone-500">
                  No orders match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function MenuTab() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({
    name: "",
    description: "",
    amount: "",
    categorySlug: "",
    image: "",
  });
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [productList, categoryList] = await Promise.all([
        api("/api/admin/products"),
        api("/api/admin/categories"),
      ]);
      setProducts(productList);
      setCategories(categoryList);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateProduct(slug, patch) {
    try {
      await api(`/api/admin/products/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await load();
    } catch (updateError) {
      setError(updateError.message);
    }
  }

  async function removeProduct(slug) {
    if (!window.confirm("Remove this meal from the menu?")) return;
    try {
      const result = await api(`/api/admin/products/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (result.message) window.alert(result.message);
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function createProduct(event) {
    event.preventDefault();
    setError("");
    try {
      await api("/api/admin/products", {
        method: "POST",
        body: JSON.stringify({
          name: draft.name,
          description: draft.description,
          amount: Number(draft.amount),
          categorySlug: draft.categorySlug || null,
          image: draft.image,
        }),
      });
      setDraft({
        name: "",
        description: "",
        amount: "",
        categorySlug: "",
        image: "",
      });
      await load();
    } catch (createError) {
      setError(createError.message);
    }
  }

  async function uploadImage(file) {
    setUploading(true);
    setError("");
    try {
      const result = await api(
        `/api/admin/upload?filename=${encodeURIComponent(file.name)}`,
        { method: "POST", body: file, headers: { "Content-Type": file.type } },
      );
      setDraft((current) => ({ ...current, image: result.url }));
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="flex flex-col gap-8">
      {error && <p className="text-red-600 font-mono text-[13px]">{error}</p>}

      <form
        onSubmit={createProduct}
        className="border border-stone-200 p-5 flex flex-col gap-3"
      >
        <h3 className="font-serif font-bold text-[20px]">Add a meal</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <input
            required
            placeholder="Meal name"
            value={draft.name}
            onChange={(event) =>
              setDraft((current) => ({ ...current, name: event.target.value }))
            }
            className="border border-stone-400 rounded-md h-11 px-3"
          />
          <input
            required
            type="number"
            min="1"
            placeholder="Price in naira"
            value={draft.amount}
            onChange={(event) =>
              setDraft((current) => ({ ...current, amount: event.target.value }))
            }
            className="border border-stone-400 rounded-md h-11 px-3"
          />
          <select
            value={draft.categorySlug}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                categorySlug: event.target.value,
              }))
            }
            className="border border-stone-400 rounded-md h-11 px-3"
          >
            <option value="">No category</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            placeholder="Image URL (or upload below)"
            value={draft.image}
            onChange={(event) =>
              setDraft((current) => ({ ...current, image: event.target.value }))
            }
            className="border border-stone-400 rounded-md h-11 px-3"
          />
        </div>
        <textarea
          placeholder="Description"
          value={draft.description}
          onChange={(event) =>
            setDraft((current) => ({ ...current, description: event.target.value }))
          }
          rows={2}
          className="border border-stone-400 rounded-md px-3 py-2"
        />
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) uploadImage(file);
            }}
            className="text-[13px] font-mono"
          />
          {uploading && <span className="font-mono text-[13px]">Uploading…</span>}
          <button
            type="submit"
            className="bg-[rgba(255,122,24,1)] text-white rounded-md px-5 py-2 font-serif ml-auto"
          >
            Add meal
          </button>
        </div>
      </form>

      <div className="overflow-x-auto border border-stone-200">
        <table className="min-w-full text-[13px] font-mono">
          <thead className="bg-[rgba(243,244,246,1)] text-left">
            <tr>
              <th className="p-3">Meal</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price (₦)</th>
              <th className="p-3">Available</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.slug} className="border-t border-stone-200">
                <td className="p-3">
                  <div className="font-bold">{product.name}</div>
                  <div className="text-stone-500">{product.slug}</div>
                </td>
                <td className="p-3">{product.category?.name || "—"}</td>
                <td className="p-3">
                  <input
                    type="number"
                    min="1"
                    defaultValue={product.amount}
                    onBlur={(event) => {
                      const amount = Number(event.target.value);
                      if (Number.isInteger(amount) && amount > 0 && amount !== product.amount) {
                        updateProduct(product.slug, { amount });
                      }
                    }}
                    className="border border-stone-400 rounded-md h-9 px-2 w-28"
                  />
                </td>
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={product.available}
                    onChange={(event) =>
                      updateProduct(product.slug, {
                        available: event.target.checked,
                      })
                    }
                  />
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => removeProduct(product.slug)}
                    className="text-red-600"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SettingsTab() {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api("/api/admin/settings")
      .then(setSettings)
      .catch((loadError) => setError(loadError.message));
  }, []);

  async function save(event) {
    event.preventDefault();
    setSaved(false);
    setError("");
    try {
      const updated = await api("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          deliveryFee: Number(settings.deliveryFee),
          restaurantWhatsappNumber: settings.restaurantWhatsappNumber,
        }),
      });
      setSettings(updated);
      setSaved(true);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  if (!settings) {
    return <p className="font-mono text-[13px]">Loading settings…</p>;
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4 max-w-md">
      <label className="text-[16px] text-[rgba(59,71,88,1)]" htmlFor="deliveryFee">
        Delivery fee (₦)
      </label>
      <input
        id="deliveryFee"
        type="number"
        min="0"
        value={settings.deliveryFee}
        onChange={(event) =>
          setSettings((current) => ({ ...current, deliveryFee: event.target.value }))
        }
        className="border border-stone-400 rounded-md h-12 px-4"
      />
      <label
        className="text-[16px] text-[rgba(59,71,88,1)]"
        htmlFor="whatsappNumber"
      >
        Restaurant WhatsApp number
      </label>
      <input
        id="whatsappNumber"
        value={settings.restaurantWhatsappNumber || ""}
        onChange={(event) =>
          setSettings((current) => ({
            ...current,
            restaurantWhatsappNumber: event.target.value,
          }))
        }
        placeholder="2349011838106"
        className="border border-stone-400 rounded-md h-12 px-4"
      />
      {error && <p className="text-red-600 font-mono text-[13px]">{error}</p>}
      {saved && <p className="text-green-700 font-mono text-[13px]">Settings saved.</p>}
      <button
        type="submit"
        className="bg-[rgba(255,122,24,1)] text-white rounded-md py-3 font-serif font-semibold"
      >
        Save settings
      </button>
    </form>
  );
}

export default function Admin() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("orders");

  const refreshSession = useCallback(async () => {
    try {
      const data = await api("/api/admin/session");
      setSession(data);
    } catch {
      setSession(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  async function signOut() {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    setSession(null);
  }

  const tabs = useMemo(
    () => [
      { id: "orders", label: "Orders" },
      { id: "menu", label: "Menu" },
      { id: "settings", label: "Settings" },
    ],
    [],
  );

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center font-mono">
        Checking your session…
      </div>
    );
  }

  if (!session) {
    return <LoginForm onSignedIn={refreshSession} />;
  }

  return (
    <div className="min-h-screen px-4 md:px-12 py-8 flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl">
            Food Palace <span className="text-[rgba(255,122,24,1)]">Admin</span>
          </h1>
          <p className="font-mono text-[12px] text-stone-500">{session.email}</p>
        </div>
        <div className="flex items-center gap-4">
          <a href="/" className="text-[rgba(30,136,229,1)] font-mono text-[13px]">
            View website
          </a>
          <button
            type="button"
            onClick={signOut}
            className="border border-stone-400 rounded-md px-4 py-2 font-serif text-[14px]"
          >
            Sign out
          </button>
        </div>
      </header>

      <nav className="flex gap-2 border-b border-stone-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 font-serif ${
              tab === item.id
                ? "border-b-2 border-[rgba(255,122,24,1)] text-[rgba(255,122,24,1)] font-bold"
                : "text-stone-600"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "orders" && <OrdersTab />}
      {tab === "menu" && <MenuTab />}
      {tab === "settings" && <SettingsTab />}
    </div>
  );
}
