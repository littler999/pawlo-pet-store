"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  DollarSign,
  Download,
  Edit3,
  ExternalLink,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  AnalyticsSnapshot,
  Order,
  OrderStatus,
  Product,
  PromoCode,
  PromoType,
  Review,
  StoreSettings,
  Subscriber,
} from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { AdminProductModal } from "@/components/AdminProductModal";

type AdminTab = "overview" | "products" | "orders" | "promos" | "settings";

const STATUS_OPTIONS: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export default function AdminPage() {
  const { showToast, refreshSettings } = useStore();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [metrics, setMetrics] = useState<AnalyticsSnapshot | null>(null);
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settingsForm, setSettingsForm] = useState<StoreSettings>({
    brandName: "PAWLO",
    announcementText: "",
    freeShippingThresholdCents: 5500,
    standardShippingCents: 800,
    supportEmail: "hello@pawlo.pet",
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Order search & filter state
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("all");

  // Promo creation form
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoType, setNewPromoType] = useState<PromoType>("percent");
  const [newPromoValue, setNewPromoValue] = useState("15");
  const [newPromoMin, setNewPromoMin] = useState("0");
  const [newPromoDesc, setNewPromoDesc] = useState("");
  const [promoErr, setPromoErr] = useState("");

  const [savingSettings, setSavingSettings] = useState(false);

  const loadDashboard = useCallback(async () => {
    const [prodRes, ordRes, promoRes, subRes, revRes, setRes] = await Promise.all([
      fetch("/api/products?includeInactive=true"),
      fetch("/api/orders"),
      fetch("/api/promos"),
      fetch("/api/subscribers"),
      fetch("/api/reviews"),
      fetch("/api/settings"),
    ]);

    if (prodRes.ok) setProducts((await prodRes.json()).products || []);
    if (ordRes.ok) {
      const od = await ordRes.json();
      setOrders(od.orders || []);
      setMetrics(od.metrics || null);
    }
    if (promoRes.ok) setPromos((await promoRes.json()).promos || []);
    if (subRes.ok) setSubscribers((await subRes.json()).subscribers || []);
    if (revRes.ok) setReviews((await revRes.json()).reviews || []);
    if (setRes.ok) {
      const sd = await setRes.json();
      if (sd.settings) setSettingsForm(sd.settings);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setAuthChecked(true);
        if (d.authenticated) loadDashboard();
      })
      .catch(() => setAuthChecked(true));
  }, [loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Sign in failed.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    loadDashboard();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleToggleActive = async (product: Product) => {
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !product.active }),
    });
    showToast(`${product.name} marked as ${!product.active ? "Active" : "Draft"}`);
    loadDashboard();
  };

  const handleQuickRestock = async (product: Product, delta = 10) => {
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: product.stock + delta }),
    });
    showToast(`Restocked ${product.name} (+${delta} units)`);
    loadDashboard();
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    showToast(`Deleted ${product.name}`);
    loadDashboard();
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    showToast(`Order status updated to ${status}`);
    loadDashboard();
  };

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoErr("");
    const rawVal = parseFloat(newPromoValue) || 0;
    const value =
      newPromoType === "fixed"
        ? Math.round(rawVal * 100)
        : newPromoType === "percent"
        ? Math.round(rawVal)
        : 0;
    const minOrderCents = Math.round((parseFloat(newPromoMin) || 0) * 100);

    const res = await fetch("/api/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newPromoCode.trim().toUpperCase(),
        type: newPromoType,
        value,
        minOrderCents,
        description: newPromoDesc.trim() || `Promo code ${newPromoCode.toUpperCase()}`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPromoErr(data.error || "Failed to create promo code.");
      return;
    }
    setNewPromoCode("");
    setNewPromoDesc("");
    showToast(`Created promo code ${data.promo.code}`);
    loadDashboard();
  };

  const handleTogglePromo = async (promo: PromoCode) => {
    await fetch(`/api/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !promo.active }),
    });
    loadDashboard();
  };

  const handleDeletePromo = async (promo: PromoCode) => {
    await fetch(`/api/promos/${promo.id}`, { method: "DELETE" });
    showToast(`Deleted promo ${promo.code}`);
    loadDashboard();
  };

  const handleDeleteReview = async (rev: Review) => {
    await fetch(`/api/reviews/${rev.id}`, { method: "DELETE" });
    showToast("Review removed");
    loadDashboard();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      if (res.ok) {
        await refreshSettings();
        showToast("Storefront settings updated live");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-sm text-muted">
        Checking session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white border border-line p-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-full bg-surface flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5 text-ink" />
            </div>
            <h1 className="editorial-heading text-2xl text-ink">PAWLO Merchant Admin</h1>
            <p className="text-xs text-muted">
              Analytics, catalog &amp; variants, promo engine, order fulfillment, and CSV exports.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-muted mb-1.5">Admin Passcode</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 bg-canvas border border-line text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            {authError && <p className="text-xs text-red-600">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] font-medium hover:bg-ink/90 transition"
            >
              Sign In to Admin
            </button>
          </form>

          <div className="pt-4 border-t border-line flex items-center justify-between text-xs text-muted">
            <span>
              Demo passcode: <code className="px-1.5 py-0.5 bg-surface text-ink">pawlo-admin</code>
            </span>
            <button
              type="button"
              onClick={() => setPassword("pawlo-admin")}
              className="text-accent hover:underline font-medium"
            >
              Auto-fill
            </button>
          </div>
        </div>
      </div>
    );
  }

  const maxDailyRev = Math.max(1, ...(metrics?.dailyRevenue.map((d) => d.revenueCents) || [1]));
  const maxCatRev = Math.max(1, ...(metrics?.revenueByCategory.map((c) => c.revenueCents) || [1]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Merchant Portal</p>
          <h1 className="editorial-heading text-3xl text-ink">Store Operations</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/admin/export?type=orders"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-line bg-white text-xs uppercase tracking-[0.12em] text-ink hover:border-ink transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export Orders CSV
          </a>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-canvas text-xs uppercase tracking-[0.14em] hover:bg-ink/90 transition"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-line text-xs uppercase tracking-[0.12em] text-muted hover:text-ink hover:border-ink transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Row */}
      {metrics && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-line p-5 space-y-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-[10px] uppercase tracking-[0.14em]">Gross Revenue</span>
              <DollarSign className="w-4 h-4 text-accent" />
            </div>
            <p className="editorial-heading text-2xl sm:text-3xl text-ink">
              {formatMoney(metrics.totalRevenueCents, "USD")}
            </p>
          </div>
          <div className="bg-white border border-line p-5 space-y-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-[10px] uppercase tracking-[0.14em]">Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-accent" />
            </div>
            <p className="editorial-heading text-2xl sm:text-3xl text-ink">{metrics.orderCount}</p>
          </div>
          <div className="bg-white border border-line p-5 space-y-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-[10px] uppercase tracking-[0.14em]">Avg Order (AOV)</span>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <p className="editorial-heading text-2xl sm:text-3xl text-ink">
              {formatMoney(metrics.averageOrderValueCents, "USD")}
            </p>
          </div>
          <div className="bg-white border border-line p-5 space-y-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-[10px] uppercase tracking-[0.14em]">Active SKUs</span>
              <Package className="w-4 h-4 text-accent" />
            </div>
            <p className="editorial-heading text-2xl sm:text-3xl text-ink">
              {metrics.activeProducts}
              {metrics.lowStockCount > 0 && (
                <span className="ml-1.5 text-xs font-sans text-accent">
                  ({metrics.lowStockCount} low)
                </span>
              )}
            </p>
          </div>
          <div className="bg-white border border-line p-5 space-y-1.5">
            <div className="flex items-center justify-between text-muted">
              <span className="text-[10px] uppercase tracking-[0.14em]">Subscribers</span>
              <Mail className="w-4 h-4 text-accent" />
            </div>
            <p className="editorial-heading text-2xl sm:text-3xl text-ink">
              {metrics.subscriberCount}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-6 border-b border-line">
        {[
          { id: "overview", label: "Analytics" },
          { id: "products", label: `Products (${products.length})` },
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "promos", label: `Promos (${promos.length})` },
          { id: "settings", label: "Community & Settings" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminTab)}
            className={`pb-3 text-xs uppercase tracking-[0.16em] border-b-2 transition ${
              tab === t.id
                ? "border-ink text-ink font-medium"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS */}
      {tab === "overview" && metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Daily Revenue Chart */}
          <div className="lg:col-span-7 bg-white border border-line p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-muted">
                  Sales Performance
                </p>
                <h2 className="editorial-heading text-xl text-ink">Daily Revenue Trend</h2>
              </div>
              <BarChart3 className="w-4 h-4 text-accent" />
            </div>

            {metrics.dailyRevenue.length === 0 ? (
              <p className="text-sm text-muted py-12 text-center">No sales recorded yet.</p>
            ) : (
              <div className="flex items-end gap-4 h-52 pt-6 border-b border-line pb-2">
                {metrics.dailyRevenue.map((day) => {
                  const heightPct = Math.max(12, Math.round((day.revenueCents / maxDailyRev) * 100));
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[11px] font-medium text-ink">
                        {formatMoney(day.revenueCents, "USD")}
                      </span>
                      <div
                        className="w-full max-w-[56px] bg-ink hover:bg-accent transition-all"
                        style={{ height: `${heightPct}%` }}
                        title={`${day.date}: ${day.orders} orders`}
                      />
                      <span className="text-[10px] text-muted">{day.date.slice(5)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category Revenue Breakdown */}
          <div className="lg:col-span-5 bg-white border border-line p-6 space-y-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted">Merchandising</p>
              <h2 className="editorial-heading text-xl text-ink">Revenue by Collection</h2>
            </div>

            <div className="space-y-4">
              {metrics.revenueByCategory.map((cat) => {
                const pct = Math.round((cat.revenueCents / maxCatRev) * 100);
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">
                        {cat.category}{" "}
                        <span className="text-muted font-normal">({cat.units} sold)</span>
                      </span>
                      <span className="font-medium text-ink">
                        {formatMoney(cat.revenueCents, "USD")}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface overflow-hidden">
                      <div className="h-full bg-forest" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {tab === "products" && (
        <div className="bg-white border border-line overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="bg-surface/70 border-b border-line text-[11px] uppercase tracking-[0.14em] text-muted">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Variants</th>
                <th className="py-3.5 px-4">Price</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-canvas/50">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-11 h-14 object-cover border border-line bg-surface shrink-0"
                      />
                      <div>
                        <Link
                          href={`/products/${p.slug}`}
                          className="font-medium text-ink hover:underline"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-muted line-clamp-1 max-w-xs">{p.subtitle}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-muted">{p.category}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1">
                      {p.variants.map((v) => (
                        <span
                          key={v.sku}
                          title={`${v.name} (${v.sku})`}
                          className="w-3.5 h-3.5 rounded-full border border-ink/20"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-ink">
                    {formatMoney(p.priceCents, "USD")}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium ${
                          p.stock <= 10 ? "text-accent" : "text-ink"
                        }`}
                      >
                        {p.stock} units
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickRestock(p, 10)}
                        title="Quick restock +10 units"
                        className="px-1.5 py-0.5 text-[10px] border border-line bg-canvas text-muted hover:text-ink hover:border-ink transition"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      className={`px-2.5 py-1 text-[11px] uppercase tracking-wider border transition ${
                        p.active
                          ? "bg-forest/10 text-forest border-forest/20"
                          : "bg-surface text-muted border-line"
                      }`}
                    >
                      {p.active ? "Active" : "Draft"}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setModalOpen(true);
                        }}
                        className="p-1.5 text-muted hover:text-ink transition"
                        title="Edit product & variants"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        className="p-1.5 text-muted hover:text-red-600 transition"
                        title="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-line p-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {["all", ...STATUS_OPTIONS].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-wider border transition ${
                    orderStatusFilter === st
                      ? "bg-ink text-canvas border-ink"
                      : "border-line text-muted hover:text-ink"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Search order #, name, email..."
              className="px-3 py-1.5 bg-canvas border border-line text-xs text-ink focus:outline-none focus:border-ink sm:w-64"
            />
          </div>

          {orders
            .filter((o) => {
              if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) return false;
              if (orderSearch.trim()) {
                const q = orderSearch.trim().toLowerCase();
                return (
                  o.orderNumber.toLowerCase().includes(q) ||
                  o.customerName.toLowerCase().includes(q) ||
                  o.customerEmail.toLowerCase().includes(q)
                );
              }
              return true;
            })
            .map((order) => (
            <div key={order.id} className="bg-white border border-line p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-line">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/orders/${order.orderNumber}`}
                    className="font-mono text-sm font-semibold text-ink hover:underline inline-flex items-center gap-1"
                  >
                    {order.orderNumber}
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  <span className="text-xs text-muted">
                    {new Date(order.createdAt).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="text-xs text-ink font-medium">{order.customerName}</span>
                  <span className="text-xs text-muted">{order.customerEmail}</span>
                  {order.promoCode && (
                    <span className="px-2 py-0.5 bg-surface border border-line text-[10px] font-mono uppercase">
                      {order.promoCode}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-ink">
                    {formatMoney(order.totalCents, "USD")}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className="px-3 py-1.5 text-xs uppercase tracking-wider bg-canvas border border-line text-ink focus:outline-none focus:border-ink cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                <div className="md:col-span-8 space-y-2">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="w-9 h-11 object-cover border border-line bg-surface"
                      />
                      <span className="font-medium text-ink">{item.productName}</span>
                      <span className="text-muted">({item.variantName})</span>
                      <span className="text-muted">× {item.quantity}</span>
                      <span className="ml-auto text-ink">
                        {formatMoney(item.unitPriceCents * item.quantity, "USD")}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="md:col-span-4 md:border-l md:border-line md:pl-4 text-muted space-y-0.5">
                  <p className="uppercase tracking-wider text-[10px] text-ink/60 mb-1">Ship To</p>
                  <p className="text-ink">{order.shippingAddress.line1}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PROMO CODES */}
      {tab === "promos" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleCreatePromo}
            className="lg:col-span-4 bg-white border border-line p-6 space-y-4 self-start"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-line">
              <Tag className="w-4 h-4 text-accent" />
              <h2 className="text-xs uppercase tracking-[0.16em] font-medium text-ink">
                Create Promo Code
              </h2>
            </div>

            {promoErr && <p className="text-xs text-red-600">{promoErr}</p>}

            <div>
              <label className="block text-xs text-muted mb-1">Code *</label>
              <input
                type="text"
                required
                value={newPromoCode}
                onChange={(e) => setNewPromoCode(e.target.value)}
                placeholder="SPRING15"
                className="w-full px-3 py-2 bg-canvas border border-line text-sm uppercase font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted mb-1">Discount Type</label>
                <select
                  value={newPromoType}
                  onChange={(e) => setNewPromoType(e.target.value as PromoType)}
                  className="w-full px-3 py-2 bg-canvas border border-line text-xs"
                >
                  <option value="percent">% Percentage</option>
                  <option value="fixed">$ Fixed Amount</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">
                  {newPromoType === "percent"
                    ? "Percent (%)"
                    : newPromoType === "fixed"
                    ? "Amount ($)"
                    : "Value"}
                </label>
                <input
                  type="number"
                  disabled={newPromoType === "free_shipping"}
                  value={newPromoType === "free_shipping" ? "0" : newPromoValue}
                  onChange={(e) => setNewPromoValue(e.target.value)}
                  className="w-full px-3 py-2 bg-canvas border border-line text-sm disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-muted mb-1">Min Order Spend ($)</label>
              <input
                type="number"
                value={newPromoMin}
                onChange={(e) => setNewPromoMin(e.target.value)}
                className="w-full px-3 py-2 bg-canvas border border-line text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1">Internal Note</label>
              <input
                type="text"
                value={newPromoDesc}
                onChange={(e) => setNewPromoDesc(e.target.value)}
                placeholder="VIP seasonal offer"
                className="w-full px-3 py-2 bg-canvas border border-line text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] hover:bg-ink/90"
            >
              Publish Promo Code
            </button>
          </form>

          <div className="lg:col-span-8 bg-white border border-line overflow-x-auto self-start">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface/70 border-b border-line text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="py-3.5 px-4">Code</th>
                  <th className="py-3.5 px-4">Offer</th>
                  <th className="py-3.5 px-4">Min Spend</th>
                  <th className="py-3.5 px-4">Uses</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {promos.map((pr) => (
                  <tr key={pr.id}>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-semibold text-ink">{pr.code}</span>
                      <p className="text-xs text-muted">{pr.description}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink">
                      {pr.type === "percent"
                        ? `${pr.value}% off`
                        : pr.type === "fixed"
                        ? `$${(pr.value / 100).toFixed(0)} off`
                        : "Free Shipping"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted">
                      {pr.minOrderCents > 0 ? `$${(pr.minOrderCents / 100).toFixed(0)}+` : "None"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink">{pr.usageCount}</td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleTogglePromo(pr)}
                        className={`px-2.5 py-1 text-[11px] uppercase tracking-wider border ${
                          pr.active
                            ? "bg-forest/10 text-forest border-forest/20"
                            : "bg-surface text-muted border-line"
                        }`}
                      >
                        {pr.active ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeletePromo(pr)}
                        className="p-1.5 text-muted hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: COMMUNITY & SETTINGS */}
      {tab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Live Storefront Settings */}
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-5 bg-white border border-line p-6 space-y-4 self-start"
          >
            <h2 className="editorial-heading text-2xl text-ink pb-2 border-b border-line">
              Live Storefront Settings
            </h2>
            <div>
              <label className="block text-xs text-muted mb-1">Brand Wordmark</label>
              <input
                type="text"
                value={settingsForm.brandName}
                onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                className="w-full px-3 py-2 bg-canvas border border-line text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Top Announcement Bar Copy</label>
              <textarea
                rows={2}
                value={settingsForm.announcementText}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
                className="w-full px-3 py-2 bg-canvas border border-line text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted mb-1">Free Shipping Over ($)</label>
                <input
                  type="number"
                  value={settingsForm.freeShippingThresholdCents / 100}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      freeShippingThresholdCents: Math.round((parseFloat(e.target.value) || 0) * 100),
                    })
                  }
                  className="w-full px-3 py-2 bg-canvas border border-line text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Flat Shipping Rate ($)</label>
                <input
                  type="number"
                  value={settingsForm.standardShippingCents / 100}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      standardShippingCents: Math.round((parseFloat(e.target.value) || 0) * 100),
                    })
                  }
                  className="w-full px-3 py-2 bg-canvas border border-line text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1">Support Email</label>
              <input
                type="email"
                value={settingsForm.supportEmail}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
                }
                className="w-full px-3 py-2 bg-canvas border border-line text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="w-full py-3 bg-ink text-canvas text-xs uppercase tracking-[0.16em] hover:bg-ink/90 disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Store Settings"}
            </button>
          </form>

          {/* Subscribers & Reviews Moderation */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-line p-6 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-line">
                <h2 className="editorial-heading text-xl text-ink">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
                <a
                  href="/api/admin/export?type=subscribers"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-accent hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </a>
              </div>
              <div className="divide-y divide-line text-xs max-h-48 overflow-y-auto">
                {subscribers.map((s) => (
                  <div key={s.id} className="py-2 flex items-center justify-between">
                    <span className="text-ink font-medium">{s.email}</span>
                    <span className="text-muted">
                      {new Date(s.createdAt).toLocaleDateString("en-US")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-line p-6 space-y-4">
              <h2 className="editorial-heading text-xl text-ink pb-2 border-b border-line">
                Customer Reviews ({reviews.length})
              </h2>
              <div className="divide-y divide-line max-h-72 overflow-y-auto">
                {reviews.map((r) => (
                  <div key={r.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink">{r.authorName}</span>
                        <span className="text-muted">on {r.productName || r.productId}</span>
                        <span className="inline-flex items-center gap-0.5 text-accent">
                          <Star className="w-3 h-3 fill-accent" /> {r.rating}
                        </span>
                      </div>
                      <p className="font-medium text-ink/90">{r.title}</p>
                      <p className="text-muted line-clamp-2">{r.body}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(r)}
                      className="p-1.5 text-muted hover:text-red-600 shrink-0"
                      title="Delete review"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product & Variant Editor Modal */}
      {modalOpen && (
        <AdminProductModal
          editingProduct={editingProduct}
          onClose={() => setModalOpen(false)}
          onSaved={loadDashboard}
        />
      )}
    </div>
  );
}
