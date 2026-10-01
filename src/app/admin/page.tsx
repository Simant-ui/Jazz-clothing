"use client";

import { useState, useEffect } from "react";
import {
  Package,
  Layers,
  ShoppingBag,
  Settings as SettingsIcon,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  Save,
  CheckCircle,
  ExternalLink,
  Truck,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<
    "products" | "categories" | "orders" | "settings"
  >("products");
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");

  // Editing product modal / drawer state
  const [editingProduct, setEditingProduct] = useState<any>(null);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, oRes, sRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/settings"),
      ]);
      const [pData, cData, oData, sData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        oRes.json(),
        sRes.json(),
      ]);
      setProducts(pData || []);
      setCategories(cData || []);
      setOrders(oData || []);
      setSettings(sData || {});
    } catch (e) {
      console.error("Failed to load admin data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCategoryVisibility = async (
    categoryId: string,
    field: "showOnHomepage" | "showOnNavbar",
    value: boolean
  ) => {
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: categoryId, [field]: value }),
      });
      if (res.ok) {
        setCategories((prev) =>
          prev.map((cat) => (cat.id === categoryId ? { ...cat, [field]: value } : cat))
        );
        setSaveMessage("Category visibility updated!");
        setTimeout(() => setSaveMessage(""), 3000);
      }
    } catch (e) {
      alert("Failed to update category visibility");
    }
  };

  // Color reordering for editing product
  const moveColor = (index: number, direction: "up" | "down") => {
    if (!editingProduct || !editingProduct.colors) return;
    const newColors = [...editingProduct.colors];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newColors.length) return;

    const temp = newColors[index];
    newColors[index] = newColors[targetIndex];
    newColors[targetIndex] = temp;

    setEditingProduct({ ...editingProduct, colors: newColors });
  };

  // Image reordering for a specific color
  const moveImage = (colorIndex: number, imageIndex: number, direction: "up" | "down") => {
    if (!editingProduct || !editingProduct.colors) return;
    const newColors = [...editingProduct.colors];
    const images = [...newColors[colorIndex].images];
    const targetIndex = direction === "up" ? imageIndex - 1 : imageIndex + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const temp = images[imageIndex];
    images[imageIndex] = images[targetIndex];
    images[targetIndex] = temp;

    newColors[colorIndex].images = images;
    setEditingProduct({ ...editingProduct, colors: newColors });
  };

  const handleSaveProduct = async () => {
    if (!editingProduct) return;
    try {
      const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProduct),
      });
      if (res.ok) {
        setSaveMessage("Product updated successfully!");
        setEditingProduct(null);
        loadAllData();
        setTimeout(() => setSaveMessage(""), 3000);
      }
    } catch (e) {
      alert("Failed to save product");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, orderStatus: status }),
      });
      if (res.ok) {
        setSaveMessage("Order status updated!");
        loadAllData();
        setTimeout(() => setSaveMessage(""), 3000);
      }
    } catch (e) {
      alert("Failed to update status");
    }
  };

  const handleSaveSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSaveMessage("Settings saved successfully!");
        setTimeout(() => setSaveMessage(""), 3000);
      }
    } catch (e) {
      alert("Failed to save settings");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-sm text-stone-500 animate-pulse">Loading Daisy Hub Admin...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-pink-100 gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-pink-600">
            Back-Office Portal
          </span>
          <h1 className="text-3xl font-serif font-bold text-stone-900 mt-1">
            Daisy Hub Management
          </h1>
        </div>
        {saveMessage && (
          <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            <span>{saveMessage}</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-pink-100 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("products")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition border-b-2 ${
            activeTab === "products"
              ? "border-pink-600 text-pink-600 bg-pink-50/50"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Products & Colors</span>
        </button>

        <button
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition border-b-2 ${
            activeTab === "categories"
              ? "border-pink-600 text-pink-600 bg-pink-50/50"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Categories ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition border-b-2 ${
            activeTab === "orders"
              ? "border-pink-600 text-pink-600 bg-pink-50/50"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Orders ({orders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition border-b-2 ${
            activeTab === "settings"
              ? "border-pink-600 text-pink-600 bg-pink-50/50"
              : "border-transparent text-stone-600 hover:text-stone-900"
          }`}
        >
          <SettingsIcon className="w-4 h-4" />
          <span>Delivery & Payment Config</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS & COLOR REORDERING */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => {
              const colors = Array.isArray(p.colors) ? p.colors : [];
              const defaultColor = colors[0];
              const defaultImage = defaultColor?.images?.[0] || "/placeholder-dress.jpg";

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-pink-100 p-5 shadow-2xs hover:shadow-md transition space-y-4"
                >
                  <div className="flex gap-4 items-center">
                    <img
                      src={defaultImage}
                      alt={p.name}
                      className="w-16 h-20 rounded-xl object-cover bg-pink-50 border border-pink-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-pink-500 uppercase">
                        {p.category?.name || "Category"}
                      </span>
                      <h3 className="font-serif font-bold text-sm text-stone-900 truncate">
                        {p.name}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">SKU: {p.sku}</p>
                      <div className="text-xs font-bold text-pink-600 mt-1">
                        Rs. {Number(p.price).toLocaleString()}
                        {p.offerPrice && (
                          <span className="text-stone-400 font-normal ml-1">
                            (Offer: Rs. {Number(p.offerPrice).toLocaleString()})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Colors preview */}
                  <div className="pt-2 border-t border-pink-50 flex items-center justify-between text-xs text-stone-600">
                    <div className="flex items-center gap-1.5">
                      <span className="text-stone-400">Default:</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-stone-300"
                        style={{ backgroundColor: defaultColor?.colorCode || "#ccc" }}
                      />
                      <span className="font-semibold text-stone-800">{defaultColor?.name}</span>
                    </div>
                    <span className="text-stone-400">{colors.length} colors</span>
                  </div>

                  <button
                    onClick={() => setEditingProduct(p)}
                    className="w-full py-2.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-600 text-xs font-bold border border-pink-200 transition"
                  >
                    Edit Colors & Image Ordering
                  </button>
                </div>
              );
            })}
          </div>

          {/* Edit Product Modal */}
          {editingProduct && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-pink-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-stone-900">
                      Configure Colors & Images
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">{editingProduct.name}</p>
                  </div>
                  <button
                    onClick={() => setEditingProduct(null)}
                    className="p-2 text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="p-3 bg-pink-50 rounded-xl text-xs text-pink-700">
                    <strong>Rule:</strong> The first color in the list is the <strong>default selected color</strong> on the detail page. Use the up/down arrows to reorder. The first image of each color will be displayed first.
                  </div>

                  {/* Colors List */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Colors (Reorder with Up/Down Buttons)
                    </h4>

                    {editingProduct.colors?.map((color: any, cIdx: number) => (
                      <div
                        key={cIdx}
                        className="p-4 rounded-2xl border border-pink-200 bg-stone-50/50 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-6 h-6 rounded-full border border-stone-300 shadow-2xs"
                              style={{ backgroundColor: color.colorCode }}
                            />
                            <div>
                              <span className="text-sm font-bold text-stone-900">{color.name}</span>
                              {cIdx === 0 && (
                                <span className="ml-2 text-[10px] font-bold uppercase tracking-wide bg-pink-600 text-white px-2 py-0.5 rounded-full">
                                  Default Color
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              disabled={cIdx === 0}
                              onClick={() => moveColor(cIdx, "up")}
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              disabled={cIdx === editingProduct.colors.length - 1}
                              onClick={() => moveColor(cIdx, "down")}
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Images for this color */}
                        <div className="pt-2 border-t border-stone-200 space-y-2">
                          <span className="text-[11px] font-semibold text-stone-500">
                            Images for {color.name} ({color.images?.length || 0})
                          </span>
                          <div className="flex flex-wrap gap-3">
                            {color.images?.map((img: string, iIdx: number) => (
                              <div
                                key={iIdx}
                                className="relative w-20 h-24 rounded-xl overflow-hidden border border-pink-200 bg-white group shadow-2xs"
                              >
                                <img
                                  src={img}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                                {iIdx === 0 && (
                                  <span className="absolute top-1 left-1 bg-stone-900/80 text-white text-[9px] px-1 rounded font-bold">
                                    1st
                                  </span>
                                )}
                                <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                                  <button
                                    disabled={iIdx === 0}
                                    onClick={() => moveImage(cIdx, iIdx, "up")}
                                    className="p-1 bg-white text-stone-800 rounded disabled:opacity-30"
                                  >
                                    <ChevronUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    disabled={iIdx === color.images.length - 1}
                                    onClick={() => moveImage(cIdx, iIdx, "down")}
                                    className="p-1 bg-white text-stone-800 rounded disabled:opacity-30"
                                  >
                                    <ChevronDown className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-pink-100">
                  <button
                    onClick={() => setEditingProduct(null)}
                    className="px-5 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProduct}
                    className="px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md shadow-pink-200 flex items-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save Ordering
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: CATEGORIES VISIBILITY TOGGLES */}
      {activeTab === "categories" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-pink-100 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-serif font-bold text-stone-900">
                Category Visibility Settings
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Toggle where each category appears: on the <strong>Homepage</strong> showcase and/or in the <strong>Top Navbar</strong>.
              </p>
            </div>

            <div className="divide-y divide-pink-50">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-14 h-16 rounded-xl object-cover bg-pink-50 border border-pink-100 shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-16 rounded-xl bg-pink-100 flex items-center justify-center text-pink-400 shrink-0">
                        <Layers className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-serif font-bold text-base text-stone-900">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-stone-500 font-mono">/category/{cat.slug}</p>
                      <span className="text-[11px] text-pink-600 font-semibold">
                        {cat._count?.products ?? 0} designs attached
                      </span>
                    </div>
                  </div>

                  {/* Toggle Controls */}
                  <div className="flex flex-wrap items-center gap-6 pt-2 sm:pt-0">
                    {/* Homepage Toggle */}
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <span className="text-xs font-semibold text-stone-700">
                        Show on Homepage:
                      </span>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={Boolean(cat.showOnHomepage)}
                          onChange={(e) =>
                            handleToggleCategoryVisibility(
                              cat.id,
                              "showOnHomepage",
                              e.target.checked
                            )
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
                      </div>
                    </label>

                    {/* Navbar Toggle */}
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <span className="text-xs font-semibold text-stone-700">
                        Show on Navbar:
                      </span>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={Boolean(cat.showOnNavbar)}
                          onChange={(e) =>
                            handleToggleCategoryVisibility(
                              cat.id,
                              "showOnNavbar",
                              e.target.checked
                            )
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-stone-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600"></div>
                      </div>
                    </label>

                    <Link
                      href={`/category/${cat.slug}`}
                      target="_blank"
                      className="p-2 text-stone-400 hover:text-pink-600 transition"
                      title="View category page"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS MANAGER */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-pink-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-pink-50/70 border-b border-pink-100 text-xs font-bold uppercase text-stone-700 tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Delivery Area</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-stone-500">
                        No orders recorded yet. Place a test order from checkout!
                      </td>
                    </tr>
                  ) : (
                    orders.map((o) => (
                      <tr key={o.id} className="hover:bg-pink-50/30 transition">
                        <td className="px-6 py-4 font-mono font-bold text-pink-600">
                          {o.orderId}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-stone-900">{o.customerName}</div>
                          <div className="text-xs text-stone-500">{o.phoneNumber}</div>
                        </td>
                        <td className="px-6 py-4 text-xs capitalize text-stone-600">
                          {o.deliveryArea.replace("_", " ")}
                        </td>
                        <td className="px-6 py-4 font-bold text-stone-900">
                          Rs. {Number(o.total).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs uppercase font-semibold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                            {o.paymentMethod}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={o.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                            className="text-xs font-bold rounded-lg border border-pink-200 px-2.5 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-pink-200"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/track/${o.orderId}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 hover:underline"
                          >
                            <span>Track Page</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SETTINGS & DELIVERY CHARGES */}
      {activeTab === "settings" && settings && (
        <div className="max-w-2xl bg-white p-6 sm:p-8 rounded-3xl border border-pink-100 shadow-sm space-y-6">
          <h2 className="text-lg font-serif font-bold text-stone-900 pb-2 border-b border-pink-100">
            Store Delivery Rates & Fonepay Config
          </h2>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Inside Valley Delivery Charge (NPR)
                </label>
                <input
                  type="number"
                  value={settings.insideValleyDeliveryCharge || 100}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      insideValleyDeliveryCharge: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Outside Valley Delivery Charge (NPR)
                </label>
                <input
                  type="number"
                  value={settings.outsideValleyDeliveryCharge || 200}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      outsideValleyDeliveryCharge: Number(e.target.value),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-pink-100 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pink-600">
                Fonepay API Credentials (Optional Live Setup)
              </h3>
              <p className="text-xs text-stone-500">
                Leave blank to automatically use the sandbox simulator for instant testing.
              </p>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Merchant Code
                </label>
                <input
                  type="text"
                  value={settings.fonepayConfig?.merchantCode || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      fonepayConfig: {
                        ...settings.fonepayConfig,
                        merchantCode: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. FONEPAY01"
                  className="w-full px-4 py-2 rounded-xl border border-pink-200 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={settings.fonepayConfig?.username || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      fonepayConfig: {
                        ...settings.fonepayConfig,
                        username: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 rounded-xl border border-pink-200 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={settings.fonepayConfig?.password || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      fonepayConfig: {
                        ...settings.fonepayConfig,
                        password: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 rounded-xl border border-pink-200 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  API Key
                </label>
                <input
                  type="text"
                  value={settings.fonepayConfig?.apiKey || ""}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      fonepayConfig: {
                        ...settings.fonepayConfig,
                        apiKey: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-2 rounded-xl border border-pink-200 text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="mt-4 px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
