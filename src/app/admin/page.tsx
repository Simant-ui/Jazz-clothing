"use client";

import { useState, useEffect } from "react";
import { useInfiniteScroll, ScrollSentinel } from "@/lib/useInfiniteScroll";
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
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Eye,
  Filter,
  LayoutTemplate,
  ArrowLeft,
  ArrowRight,
  Mail,
  MailOpen,
  LayoutDashboard,
  TrendingUp,
  Menu,
  Store,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { Select } from "@/components/Select";
import { DataTable, Column, TableSearch } from "@/components/DataTable";
import { useServerTable } from "@/lib/useServerTable";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Pencil } from "lucide-react";

const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

interface HomepageSectionConfig {
  sectionName: string;
  productIds: string[];
}

export default function AdminDashboardPage() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>("");
  const [loginEmailInput, setLoginEmailInput] = useState("");
  const [loginPasswordInput, setLoginPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Tab & Data state
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "products" | "categories" | "sections" | "orders" | "messages" | "settings"
  >("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [settings, setSettings] = useState<any>(null);
  const [settingsTab, setSettingsTab] = useState<"delivery" | "fonepay" | "smtp">("delivery");
  const [homepageSections, setHomepageSections] = useState<HomepageSectionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");

  // Modals state
  const [editingProduct, setEditingProduct] = useState<any>(null);

  // Server-side searchable tables with infinite scroll
  const [productSearch, setProductSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [messageSearch, setMessageSearch] = useState("");
  const [messageFilter, setMessageFilter] = useState("all");
  const [categorySearch, setCategorySearch] = useState("");
  const productTable = useServerTable<any>({
    endpoint: "/api/admin/products",
    enabled: !!isAuthenticated && activeTab === "products",
    search: productSearch,
  });
  const orderTable = useServerTable<any>({
    endpoint: "/api/admin/orders",
    enabled: !!isAuthenticated && activeTab === "orders",
    search: orderSearch,
    filters: { status: orderStatusFilter },
  });
  const messageTable = useServerTable<any>({
    endpoint: "/api/admin/messages",
    enabled: !!isAuthenticated && activeTab === "messages",
    search: messageSearch,
    filters: { status: messageFilter },
  });
  const categoryTable = useServerTable<any>({
    endpoint: "/api/admin/categories",
    enabled: !!isAuthenticated && activeTab === "categories",
    search: categorySearch,
  });
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "category" | "message";
    id: string;
    label: string;
  } | null>(null);
  const [deletingTarget, setDeletingTarget] = useState(false);
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const [showNewProductModal, setShowNewProductModal] = useState(false);
  const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
  const [showNewSectionModal, setShowNewSectionModal] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [activeSectionForProductPick, setActiveSectionForProductPick] = useState<number | null>(null);
  const [productPickerSearch, setProductPickerSearch] = useState("");

  // New Product form state
  const [newProductForm, setNewProductForm] = useState({
    name: "",
    categoryId: "",
    price: "",
    offerPrice: "",
    sku: "",
    quantity: "10",
    description: "",
    colorName: "Ruby Red",
    colorCode: "#e11d74",
    imageUrl: "",
  });

  // New Category form state
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: "",
    slug: "",
    image: "",
    showOnHomepage: true,
    showOnNavbar: true,
  });

  // Order status filter

  // Check auth on load
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/admin/auth");
      const data = await res.json();
      if (data.authenticated) {
        setIsAuthenticated(true);
        setAdminEmail(data.email || "Super Admin");
        loadAllData();
      } else {
        setIsAuthenticated(false);
        setLoading(false);
      }
    } catch {
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmailInput,
          password: loginPasswordInput,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setAdminEmail(data.email);
        loadAllData();
      } else {
        setLoginError(data.error || "Invalid super admin credentials");
      }
    } catch {
      setLoginError("Failed to connect to authentication service");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      setIsAuthenticated(false);
      setAdminEmail("");
      setLoginPasswordInput("");
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, oRes, sRes, mRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/settings"),
        fetch("/api/admin/messages"),
      ]);
      const [pData, cData, oData, sData, mData] = await Promise.all([
        pRes.json(),
        cRes.json(),
        oRes.json(),
        sRes.json(),
        mRes.json(),
      ]);
      setProducts(pData || []);
      setCategories(cData || []);
      setOrders(oData || []);
      setMessages(Array.isArray(mData) ? mData : []);
      setSettings(sData || {});
      setHomepageSections(sData?.homepageSections || []);
    } catch (e) {
      console.error("Failed to load admin data", e);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(""), 3500);
  };

  // ===================== PRODUCT HANDLERS =====================
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.name.trim() || !newProductForm.categoryId || !newProductForm.price) {
      alert("Please fill in Product Name, Category, and Price");
      return;
    }

    try {
      const slug = newProductForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

      const colors = [
        {
          name: newProductForm.colorName || "Standard",
          colorCode: newProductForm.colorCode || "#e11d74",
          images: newProductForm.imageUrl ? [newProductForm.imageUrl] : [],
        },
      ];

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newProductForm.name,
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          categoryId: newProductForm.categoryId,
          price: Number(newProductForm.price),
          offerPrice: newProductForm.offerPrice ? Number(newProductForm.offerPrice) : null,
          sku: newProductForm.sku || `DH-${Date.now().toString().slice(-6)}`,
          quantity: Number(newProductForm.quantity || 10),
          description: newProductForm.description,
          colors,
        }),
      });

      if (res.ok) {
        setShowNewProductModal(false);
        setNewProductForm({
          name: "",
          categoryId: "",
          price: "",
          offerPrice: "",
          sku: "",
          quantity: "10",
          description: "",
          colorName: "Ruby Red",
          colorCode: "#e11d74",
          imageUrl: "",
        });
        showFeedback("Product created successfully!");
        refreshProducts();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create product");
      }
    } catch {
      alert("Network error while creating product");
    }
  };

  const refreshProducts = () => {
    productTable.reload();
    loadAllData();
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setDeletingProduct(true);
    try {
      const res = await fetch(`/api/admin/products/${productToDelete.id}`, { method: "DELETE" });
      if (res.ok) {
        showFeedback("Product deleted");
        setProductToDelete(null);
        refreshProducts();
      } else {
        alert("Failed to delete product");
      }
    } catch {
      alert("Network error while deleting product");
    } finally {
      setDeletingProduct(false);
    }
  };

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
        showFeedback("Product updated successfully!");
        setEditingProduct(null);
        refreshProducts();
      }
    } catch {
      alert("Failed to save product");
    }
  };

  // ===================== CATEGORY HANDLERS =====================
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
        const patch = (cat: any) => (cat.id === categoryId ? { ...cat, [field]: value } : cat);
        setCategories((prev) => prev.map(patch));
        categoryTable.setRows((prev) => prev.map(patch));
        showFeedback("Category visibility updated!");
      }
    } catch {
      alert("Failed to update category visibility");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryForm.name.trim()) return;

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCategoryForm),
      });

      if (res.ok) {
        setShowNewCategoryModal(false);
        setNewCategoryForm({
          name: "",
          slug: "",
          image: "",
          showOnHomepage: true,
          showOnNavbar: true,
        });
        showFeedback("Category created successfully!");
        categoryTable.reload();
        loadAllData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create category");
      }
    } catch {
      alert("Network error while creating category");
    }
  };

  // ===================== HOMEPAGE SECTIONS CURATION HANDLERS =====================
  const handleCreateSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionName.trim()) return;
    const updated = [
      ...homepageSections,
      { sectionName: newSectionName.trim(), productIds: [] },
    ];
    setHomepageSections(updated);
    setNewSectionName("");
    setShowNewSectionModal(false);
    saveSectionsToDatabase(updated);
  };

  const handleDeleteSection = (index: number) => {
    const sec = homepageSections[index];
    if (!confirm(`Delete section "${sec.sectionName}" from homepage?`)) return;
    const updated = homepageSections.filter((_, i) => i !== index);
    setHomepageSections(updated);
    saveSectionsToDatabase(updated);
  };

  const handleMoveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= homepageSections.length) return;
    const updated = [...homepageSections];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setHomepageSections(updated);
    saveSectionsToDatabase(updated);
  };

  const handleAddProductToSection = (sectionIndex: number, productId: string) => {
    const updated = [...homepageSections];
    const sec = { ...updated[sectionIndex] };
    if (!sec.productIds.includes(productId)) {
      sec.productIds = [...sec.productIds, productId];
      updated[sectionIndex] = sec;
      setHomepageSections(updated);
      saveSectionsToDatabase(updated);
    }
  };

  const handleRemoveProductFromSection = (sectionIndex: number, productId: string) => {
    const updated = [...homepageSections];
    const sec = { ...updated[sectionIndex] };
    sec.productIds = sec.productIds.filter((id) => id !== productId);
    updated[sectionIndex] = sec;
    setHomepageSections(updated);
    saveSectionsToDatabase(updated);
  };

  const handleMoveProductInSection = (
    sectionIndex: number,
    productIndex: number,
    direction: "left" | "right"
  ) => {
    const updated = [...homepageSections];
    const sec = { ...updated[sectionIndex] };
    const targetIndex = direction === "left" ? productIndex - 1 : productIndex + 1;
    if (targetIndex < 0 || targetIndex >= sec.productIds.length) return;
    const newProductIds = [...sec.productIds];
    const temp = newProductIds[productIndex];
    newProductIds[productIndex] = newProductIds[targetIndex];
    newProductIds[targetIndex] = temp;
    sec.productIds = newProductIds;
    updated[sectionIndex] = sec;
    setHomepageSections(updated);
    saveSectionsToDatabase(updated);
  };

  const saveSectionsToDatabase = async (sectionsToSave = homepageSections) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ homepageSections: sectionsToSave }),
      });
      if (res.ok) {
        showFeedback("Homepage sections updated live!");
      }
    } catch {
      alert("Failed to save homepage sections");
    }
  };

  // ===================== ORDERS & SETTINGS HANDLERS =====================
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, orderStatus: status }),
      });
      if (res.ok) {
        showFeedback("Order status updated!");
        orderTable.setRows((prev) => prev.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o)));
        loadAllData();
      }
    } catch {
      alert("Failed to update status");
    }
  };

  const handleToggleMessageRead = async (id: string, isRead: boolean) => {
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead }),
      });
      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead } : m)));
        messageTable.setRows((prev) => prev.map((m) => (m.id === id ? { ...m, isRead } : m)));
      }
    } catch {
      alert("Failed to update message");
    }
  };

  const confirmDeleteTarget = async () => {
    if (!deleteTarget) return;
    setDeletingTarget(true);
    try {
      const res =
        deleteTarget.kind === "category"
          ? await fetch(`/api/admin/categories?id=${deleteTarget.id}`, { method: "DELETE" })
          : await fetch("/api/admin/messages", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: deleteTarget.id }),
            });
      if (res.ok) {
        showFeedback(deleteTarget.kind === "category" ? "Category deleted" : "Message deleted");
        if (deleteTarget.kind === "category") categoryTable.reload();
        else messageTable.reload();
        setDeleteTarget(null);
        loadAllData();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to delete");
      }
    } catch {
      alert("Network error while deleting");
    } finally {
      setDeletingTarget(false);
    }
  };

  const handleSaveSettings = async (payload: Record<string, unknown>, successMessage: string) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        showFeedback(successMessage);
      } else {
        alert("Failed to save settings");
      }
    } catch {
      alert("Failed to save settings");
    }
  };

  const pickerProducts = products.filter((p) => {
    if (!productPickerSearch.trim()) return true;
    const q = productPickerSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      p.category?.name?.toLowerCase().includes(q)
    );
  });

  const pickerScroll = useInfiniteScroll(pickerProducts, 12);

  // ===================== 1. LOADING SCREEN =====================
  if (isAuthenticated === null || (loading && isAuthenticated)) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mx-auto animate-bounce">
          <Sparkles className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-stone-600 animate-pulse">
          Verifying Super Admin Authorization...
        </p>
      </div>
    );
  }

  // ===================== 2. LOGIN GATE SCREEN =====================
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-pink-200/80 shadow-2xl p-8 sm:p-10 space-y-8">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-600 to-rose-400 text-white flex items-center justify-center mx-auto shadow-lg shadow-pink-200">
              <Lock className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-900 pt-2">
              Daisy Hub Super Admin
            </h1>
            <p className="text-xs text-stone-500">
              Enter your master admin credentials configured in your environment.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Admin Email Address
              </label>
              <input
                type="email"
                required
                value={loginEmailInput}
                onChange={(e) => setLoginEmailInput(e.target.value)}
                placeholder="admin@daisyhub.com"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={loginPasswordInput}
                onChange={(e) => setLoginPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-sm shadow-lg shadow-pink-200 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <span>Verifying Credentials...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In to Super Admin</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-pink-50 text-center">
            <p className="text-[11px] text-stone-400">
              Credentials are authenticated against <code className="font-mono text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">ADMIN_EMAIL</code> and <code className="font-mono text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> in your <code className="font-mono">.env</code> file.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ===================== 3. AUTHENTICATED DASHBOARD =====================
  const productColumns: Column<any>[] = [
    {
      key: "product",
      header: "Product",
      render: (p) => {
        const img = p.colors?.[0]?.images?.[0] || "/placeholder-dress.jpg";
        return (
          <div className="flex items-center gap-3 min-w-[220px]">
            <img src={img} alt={p.name} className="w-11 h-14 rounded-lg object-cover bg-pink-50 border border-pink-100 shrink-0" />
            <div className="min-w-0">
              <p className="font-serif font-bold text-stone-900 truncate max-w-[260px]">{p.name}</p>
              <p className="text-xs text-stone-500">SKU: {p.sku}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "category",
      header: "Category",
      render: (p) => (
        <span className="text-[11px] font-bold uppercase text-pink-600">{p.category?.name || "-"}</span>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (p) => (
        <div className="whitespace-nowrap">
          <span className="font-bold text-stone-900">
            Rs. {Number(p.offerPrice || p.price).toLocaleString()}
          </span>
          {p.offerPrice && (
            <span className="block text-xs text-stone-400 line-through">
              Rs. {Number(p.price).toLocaleString()}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "colors",
      header: "Colors",
      render: (p) => {
        const colors = Array.isArray(p.colors) ? p.colors : [];
        return (
          <div className="flex items-center gap-1.5">
            {colors.slice(0, 4).map((c: any, i: number) => (
              <span
                key={i}
                title={c.name}
                className="w-4 h-4 rounded-full border border-stone-300"
                style={{ backgroundColor: c.colorCode || "#ccc" }}
              />
            ))}
            <span className="text-xs text-stone-400">{colors.length}</span>
          </div>
        );
      },
    },
    {
      key: "stock",
      header: "Stock",
      render: (p) => <span className="text-stone-700">{p.quantity}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/product/${p.slug}`}
            target="_blank"
            className="p-2 rounded-lg text-stone-400 hover:text-pink-600 hover:bg-pink-50 transition"
            title="View product"
          >
            <Eye className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setEditingProduct(JSON.parse(JSON.stringify(p)))}
            className="p-2 rounded-lg text-stone-500 hover:text-pink-600 hover:bg-pink-50 transition cursor-pointer"
            title="Edit product"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setProductToDelete(p)}
            className="p-2 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Delete product"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const categoryColumns: Column<any>[] = [
    {
      key: "category",
      header: "Category",
      render: (cat) => (
        <div className="flex items-center gap-3 min-w-[220px]">
          {cat.image ? (
            <img src={cat.image} alt={cat.name} className="w-11 h-14 rounded-lg object-cover bg-pink-50 border border-pink-100 shrink-0" />
          ) : (
            <div className="w-11 h-14 rounded-lg bg-pink-100 flex items-center justify-center text-pink-400 shrink-0">
              <Layers className="w-5 h-5" />
            </div>
          )}
          <div>
            <p className="font-serif font-bold text-stone-900">{cat.name}</p>
            <p className="text-xs text-stone-500 font-mono">/category/{cat.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "designs",
      header: "Designs",
      render: (cat) => (
        <span className="text-xs font-semibold text-pink-600">{cat._count?.products ?? 0} attached</span>
      ),
    },
    ...(["showOnHomepage", "showOnNavbar"] as const).map((field) => ({
      key: field,
      header: field === "showOnHomepage" ? "Homepage" : "Navbar",
      render: (cat: any) => (
        <label className="relative inline-flex cursor-pointer select-none">
          <input
            type="checkbox"
            checked={Boolean(cat[field])}
            onChange={(e) => handleToggleCategoryVisibility(cat.id, field, e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-stone-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-pink-600" />
        </label>
      ),
    })),
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (cat) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/category/${cat.slug}`}
            target="_blank"
            className="p-2 rounded-lg text-stone-400 hover:text-pink-600 hover:bg-pink-50 transition"
            title="View category page"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setDeleteTarget({ kind: "category", id: cat.id, label: cat.name })}
            className="p-2 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            title="Delete category"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const orderColumns: Column<any>[] = [
    {
      key: "orderId",
      header: "Order ID",
      render: (o) => (
        <Link href={`/admin/orders/${o.orderId}`} className="font-mono font-bold text-pink-600 hover:underline">
          {o.orderId}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (o) => (
        <div>
          <div className="font-semibold text-stone-900">{o.customerName}</div>
          <div className="text-xs text-stone-500">{o.phoneNumber}</div>
          {o.deliveryAddress && (
            <div className="text-[11px] text-stone-400 truncate max-w-xs">{o.deliveryAddress}</div>
          )}
        </div>
      ),
    },
    {
      key: "area",
      header: "Delivery Area",
      render: (o) => <span className="text-xs capitalize text-stone-600">{o.deliveryArea.replace("_", " ")}</span>,
    },
    {
      key: "total",
      header: "Total",
      render: (o) => <span className="font-bold text-stone-900">Rs. {Number(o.total).toLocaleString()}</span>,
    },
    {
      key: "payment",
      header: "Payment",
      render: (o) => (
        <span className="text-xs uppercase font-semibold text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
          {o.paymentMethod}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (o) => (
        <Select
          value={o.orderStatus}
          onChange={(v) => handleUpdateOrderStatus(o.id, v)}
          className="w-36"
          buttonClassName="font-bold"
          options={ORDER_STATUS_OPTIONS}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (o) => (
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/orders/${o.orderId}`}
            className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold"
          >
            View Details
          </Link>
          <Link
            href={`/track/${o.orderId}`}
            target="_blank"
            className="inline-flex items-center gap-1 text-xs font-semibold text-pink-600 hover:text-pink-700 hover:underline"
          >
            <span>Live Track</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      ),
    },
  ];

  const messageColumns: Column<any>[] = [
    {
      key: "subject",
      header: "Message",
      render: (m) => (
        <button
          onClick={() => {
            const expanded = expandedMessageId === m.id;
            setExpandedMessageId(expanded ? null : m.id);
            if (!expanded && !m.isRead) handleToggleMessageRead(m.id, true);
          }}
          className="text-left flex items-center gap-2 min-w-[200px] cursor-pointer"
        >
          {!m.isRead && <span className="w-2 h-2 rounded-full bg-pink-600 shrink-0" />}
          <span className={`text-sm text-stone-900 truncate max-w-[320px] ${m.isRead ? "font-medium" : "font-bold"}`}>
            {m.subject}
          </span>
        </button>
      ),
    },
    {
      key: "from",
      header: "From",
      render: (m) => (
        <div>
          <div className="text-sm text-stone-800">{m.name}</div>
          <div className="text-xs text-stone-500">{m.email}</div>
        </div>
      ),
    },
    {
      key: "date",
      header: "Received",
      render: (m) => (
        <span className="text-xs text-stone-500 whitespace-nowrap">{new Date(m.createdAt).toLocaleString()}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (m) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => handleToggleMessageRead(m.id, !m.isRead)}
            title={m.isRead ? "Mark as unread" : "Mark as read"}
            className="p-2 rounded-lg text-stone-500 hover:bg-pink-50 hover:text-pink-600 cursor-pointer"
          >
            {m.isRead ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setDeleteTarget({ kind: "message", id: m.id, label: m.subject })}
            title="Delete"
            className="p-2 rounded-lg text-stone-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, count: null },
    { id: "products", label: "Products", icon: Package, count: products.length },
    { id: "categories", label: "Categories", icon: Layers, count: categories.length },
    { id: "sections", label: "Homepage Sections", icon: LayoutTemplate, count: homepageSections.length },
    { id: "orders", label: "Orders", icon: ShoppingBag, count: orders.length },
    {
      id: "messages",
      label: "Messages",
      icon: Mail,
      count: messages.filter((m) => !m.isRead).length,
    },
    { id: "settings", label: "Settings", icon: SettingsIcon, count: null },
  ] as const;
  const activeNav = navItems.find((n) => n.id === activeTab);
  const collapsed = sidebarCollapsed;

  const liveOrders = orders.filter((o) => o.orderStatus !== "cancelled");
  const revenue = liveOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const statusBreakdown = ["pending", "confirmed", "processing", "delivered", "cancelled"].map(
    (st) => ({ st, n: orders.filter((o) => o.orderStatus === st).length })
  );
  const countOf = (st: string) => orders.filter((o) => o.orderStatus === st).length;
  const statCards = [
    { label: "Total Orders", value: String(orders.length), icon: ShoppingBag, tint: "bg-blue-50 text-blue-600" },
    { label: "Pending Orders", value: String(countOf("pending")), icon: Clock, tint: "bg-amber-50 text-amber-600" },
    { label: "Confirmed Orders", value: String(countOf("confirmed")), icon: CheckCircle, tint: "bg-emerald-50 text-emerald-600" },
    { label: "Cancelled Orders", value: String(countOf("cancelled")), icon: AlertCircle, tint: "bg-rose-50 text-rose-600" },
    { label: "Total Revenue", value: `Rs. ${revenue.toLocaleString()}`, icon: TrendingUp, tint: "bg-pink-50 text-pink-600" },
  ];

  return (
    <div className={`min-h-screen bg-stone-50 ${collapsed ? "lg:pl-20" : "lg:pl-64"} transition-[padding] duration-200`}>
      {/* Sidebar */}
      <aside
        className={`lg:fixed lg:inset-y-0 lg:left-0 ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } bg-white border-r border-stone-200 text-stone-700 flex flex-col transition-[width] duration-200 z-30`}
      >
        <div className="px-4 h-16 flex items-center justify-between gap-3 border-b border-stone-100">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-pink-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            {!collapsed && (
              <p className="font-serif font-bold text-lg text-stone-900 truncate">Daisy Hub</p>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label="Toggle sidebar"
            className="hidden lg:flex p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {!collapsed && (
          <div className="hidden lg:block px-3 pt-3">
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-sm">
              <Store className="w-4 h-4 text-stone-500 shrink-0" />
              <span className="truncate font-medium text-stone-800">Daisy Hub Couture</span>
            </div>
          </div>
        )}

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto lg:overflow-y-auto lg:flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition cursor-pointer ${
                  collapsed ? "lg:justify-center lg:px-0" : ""
                } ${
                  active
                    ? "bg-pink-50 text-pink-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className={`flex-1 text-left ${collapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                {item.count !== null && item.count > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${collapsed ? "lg:hidden" : ""} ${
                      active ? "bg-pink-600 text-white" : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 p-3 border-t border-stone-100">
          <div className="w-9 h-9 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center font-bold text-sm shrink-0">
            {(adminEmail || "A").charAt(0).toUpperCase()}
          </div>
          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-stone-900 truncate">
                  {adminEmail.split("@")[0] || "admin"}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  <ShieldCheck className="w-3 h-3" /> Super Admin
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-lg text-stone-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </aside>

      {/* Top Bar */}
      <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-stone-200 px-4 sm:px-8 flex items-center justify-between gap-4">
        <h1 className="text-lg sm:text-xl font-serif font-bold text-stone-900 truncate">
          {activeNav?.label}
        </h1>
        <div className="flex items-center gap-3">
          {saveMessage && (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-2 animate-in fade-in">
              <CheckCircle className="w-4 h-4" />
              <span>{saveMessage}</span>
            </div>
          )}
          <Link
            href="/"
            target="_blank"
            className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <span>Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="lg:hidden p-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <div className="hidden sm:flex w-9 h-9 rounded-full bg-pink-100 text-pink-700 items-center justify-center font-bold text-sm">
            {(adminEmail || "A").charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      <div className="px-4 sm:px-8 py-6 sm:py-8 space-y-8">
      {/* ===================== TAB 0: DASHBOARD ===================== */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
            {statCards.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="bg-white rounded-2xl border border-stone-200 p-5 shadow-2xs space-y-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.tint}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">{c.label}</p>
                    <p className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">{c.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
              <div className="px-6 py-5 border-b border-stone-100 flex items-center justify-between">
                <div>
                  <h2 className="font-serif font-bold text-stone-900">Recent Orders</h2>
                  <p className="text-xs text-stone-500">Your latest 5 orders</p>
                </div>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-semibold text-pink-600 hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="py-12 text-center text-sm text-stone-500">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-stone-50 text-xs text-stone-500 uppercase">
                      <tr>
                        <th className="px-6 py-3">Order</th>
                        <th className="px-6 py-3">Customer</th>
                        <th className="px-6 py-3">Total</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id}>
                          <td className="px-6 py-3 font-mono font-bold text-pink-600">{o.orderId}</td>
                          <td className="px-6 py-3 text-stone-700">{o.customerName}</td>
                          <td className="px-6 py-3 font-semibold">Rs. {Number(o.total).toLocaleString()}</td>
                          <td className="px-6 py-3">
                            <span className="text-xs capitalize font-semibold bg-stone-100 text-stone-700 px-2 py-0.5 rounded">
                              {o.orderStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs p-6 space-y-4">
              <div>
                <h2 className="font-serif font-bold text-stone-900">Order Status</h2>
                <p className="text-xs text-stone-500">Breakdown of all orders</p>
              </div>
              {statusBreakdown.map(({ st, n }) => (
                <div key={st} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="capitalize text-stone-600">{st}</span>
                    <span className="font-semibold text-stone-900">{n}</span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-pink-500"
                      style={{ width: `${orders.length ? (n / orders.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================== TAB 1: PRODUCTS & COLOR REORDERING ===================== */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-stone-500">
              Manage product listings, set default colors, and configure first-displayed images.
            </p>
            <button
              onClick={() => setShowNewProductModal(true)}
              className="px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold shadow-md shadow-pink-200 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>

          <TableSearch
            value={productSearch}
            onChange={setProductSearch}
            placeholder="Search by name, SKU or category..."
          />

          <DataTable
            columns={productColumns}
            rows={productTable.rows}
            rowKey={(p) => p.id}
            loading={productTable.loading}
            hasMore={productTable.hasMore}
            onLoadMore={productTable.loadMore}
            emptyText={productTable.search ? `No products match "${productTable.search}".` : "No products yet."}
          />
          <p className="text-xs text-stone-400">
            Showing {productTable.rows.length} of {productTable.total} products
          </p>

          <ConfirmDialog
            open={!!productToDelete}
            title="Delete product?"
            message={
              <>
                Are you sure you want to delete <strong>{productToDelete?.name}</strong>? This cannot be undone.
              </>
            }
            loading={deletingProduct}
            onConfirm={confirmDeleteProduct}
            onCancel={() => setProductToDelete(null)}
          />

          {/* Add New Product Modal */}
          {showNewProductModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                  <h2 className="text-lg font-serif font-bold text-stone-900">
                    Add New Product
                  </h2>
                  <button
                    onClick={() => setShowNewProductModal(false)}
                    className="p-1 text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProductForm.name}
                      onChange={(e) =>
                        setNewProductForm({ ...newProductForm, name: e.target.value })
                      }
                      placeholder="e.g. Royal Silk Anarkali Gown"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Category *
                      </label>
                      <Select
                        required
                        value={newProductForm.categoryId}
                        onChange={(v) => setNewProductForm({ ...newProductForm, categoryId: v })}
                        placeholder="Select Category"
                        options={categories.map((c) => ({ value: c.id, label: c.name }))}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        SKU
                      </label>
                      <input
                        type="text"
                        value={newProductForm.sku}
                        onChange={(e) =>
                          setNewProductForm({ ...newProductForm, sku: e.target.value })
                        }
                        placeholder="e.g. DH-DRS-09"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Price (NPR) *
                      </label>
                      <input
                        type="number"
                        required
                        value={newProductForm.price}
                        onChange={(e) =>
                          setNewProductForm({ ...newProductForm, price: e.target.value })
                        }
                        placeholder="3500"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Offer Price (Optional)
                      </label>
                      <input
                        type="number"
                        value={newProductForm.offerPrice}
                        onChange={(e) =>
                          setNewProductForm({ ...newProductForm, offerPrice: e.target.value })
                        }
                        placeholder="2999"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Initial Color Name
                      </label>
                      <input
                        type="text"
                        value={newProductForm.colorName}
                        onChange={(e) =>
                          setNewProductForm({ ...newProductForm, colorName: e.target.value })
                        }
                        placeholder="Ruby Red"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">
                        Color Hex
                      </label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={newProductForm.colorCode}
                          onChange={(e) =>
                            setNewProductForm({ ...newProductForm, colorCode: e.target.value })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-stone-300"
                        />
                        <input
                          type="text"
                          value={newProductForm.colorCode}
                          onChange={(e) =>
                            setNewProductForm({ ...newProductForm, colorCode: e.target.value })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-pink-200 uppercase"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Image URL (Unsplash or direct image)
                    </label>
                    <input
                      type="url"
                      value={newProductForm.imageUrl}
                      onChange={(e) =>
                        setNewProductForm({ ...newProductForm, imageUrl: e.target.value })
                      }
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={newProductForm.description}
                      onChange={(e) =>
                        setNewProductForm({ ...newProductForm, description: e.target.value })
                      }
                      placeholder="Crafted with pure chiffon and intricate border embroidery..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-pink-50">
                    <button
                      type="button"
                      onClick={() => setShowNewProductModal(false)}
                      className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md shadow-pink-200 cursor-pointer"
                    >
                      Create Product
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit Product Modal */}
          {editingProduct && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-4 border-b border-pink-100">
                  <div>
                    <h2 className="text-xl font-serif font-bold text-stone-900">
                      Edit Product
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
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                      Product Details
                    </h4>
                    <input
                      type="text"
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                      placeholder="Product name"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-pink-500"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Select
                        value={editingProduct.categoryId}
                        onChange={(v) => setEditingProduct({ ...editingProduct, categoryId: v })}
                        options={categories.map((c) => ({ value: c.id, label: c.name }))}
                      />
                      <input
                        type="text"
                        value={editingProduct.sku}
                        onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                        placeholder="SKU"
                        className="px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="number"
                        value={editingProduct.price}
                        onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                        placeholder="Price"
                        className="px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                      <input
                        type="number"
                        value={editingProduct.offerPrice ?? ""}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, offerPrice: e.target.value === "" ? null : e.target.value })
                        }
                        placeholder="Offer price"
                        className="px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                      <input
                        type="number"
                        value={editingProduct.quantity}
                        onChange={(e) => setEditingProduct({ ...editingProduct, quantity: e.target.value })}
                        placeholder="Stock"
                        className="px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={editingProduct.description || ""}
                      onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                      placeholder="Description"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                    />
                  </div>

                  <div className="p-3 bg-pink-50 rounded-xl text-xs text-pink-700">
                    <strong>Rule:</strong> The first color in the list is the <strong>default selected color</strong> on the detail page. Use the up/down arrows to reorder. The first image of each color will be displayed first.
                  </div>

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
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30 cursor-pointer"
                              title="Move Up"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              disabled={cIdx === editingProduct.colors.length - 1}
                              onClick={() => moveColor(cIdx, "down")}
                              className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30 cursor-pointer"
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
                                    className="p-1 bg-white text-stone-800 rounded disabled:opacity-30 cursor-pointer"
                                  >
                                    <ChevronUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    disabled={iIdx === color.images.length - 1}
                                    onClick={() => moveImage(cIdx, iIdx, "down")}
                                    className="p-1 bg-white text-stone-800 rounded disabled:opacity-30 cursor-pointer"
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
                    className="px-5 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProduct}
                    className="px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Ordering
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 2: CATEGORIES ===================== */}
      {activeTab === "categories" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-pink-100 shadow-sm overflow-hidden p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-stone-900">
                  Category Visibility Settings
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Toggle where each category appears: on the <strong>Homepage</strong> showcase and/or in the <strong>Top Navbar</strong>.
                </p>
              </div>
              <button
                onClick={() => setShowNewCategoryModal(true)}
                className="px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold shadow-md shadow-pink-200 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Category</span>
              </button>
            </div>

            <TableSearch
              value={categorySearch}
              onChange={setCategorySearch}
              placeholder="Search categories by name or slug..."
            />

            <DataTable
              columns={categoryColumns}
              rows={categoryTable.rows}
              rowKey={(c) => c.id}
              loading={categoryTable.loading}
              hasMore={categoryTable.hasMore}
              onLoadMore={categoryTable.loadMore}
              emptyText={categoryTable.search ? `No categories match "${categoryTable.search}".` : "No categories yet."}
            />
          </div>

          {/* Add Category Modal */}
          {showNewCategoryModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                  <h2 className="text-lg font-serif font-bold text-stone-900">
                    Add New Category
                  </h2>
                  <button
                    onClick={() => setShowNewCategoryModal(false)}
                    className="p-1 text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCreateCategory} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategoryForm.name}
                      onChange={(e) =>
                        setNewCategoryForm({ ...newCategoryForm, name: e.target.value })
                      }
                      placeholder="e.g. Silk Sarees & Lehengas"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Custom Slug (Optional)
                    </label>
                    <input
                      type="text"
                      value={newCategoryForm.slug}
                      onChange={(e) =>
                        setNewCategoryForm({ ...newCategoryForm, slug: e.target.value })
                      }
                      placeholder="e.g. silk-sarees"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={newCategoryForm.image}
                      onChange={(e) =>
                        setNewCategoryForm({ ...newCategoryForm, image: e.target.value })
                      }
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-pink-200 focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-4 pt-2">
                    <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCategoryForm.showOnHomepage}
                        onChange={(e) =>
                          setNewCategoryForm({
                            ...newCategoryForm,
                            showOnHomepage: e.target.checked,
                          })
                        }
                        className="rounded text-pink-600 focus:ring-pink-500"
                      />
                      <span>Show on Homepage</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newCategoryForm.showOnNavbar}
                        onChange={(e) =>
                          setNewCategoryForm({
                            ...newCategoryForm,
                            showOnNavbar: e.target.checked,
                          })
                        }
                        className="rounded text-pink-600 focus:ring-pink-500"
                      />
                      <span>Show on Navbar</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-pink-50">
                    <button
                      type="button"
                      onClick={() => setShowNewCategoryModal(false)}
                      className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md shadow-pink-200 cursor-pointer"
                    >
                      Create Category
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: HOMEPAGE SECTIONS CURATION ===================== */}
      {activeTab === "sections" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-pink-100 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-pink-100 gap-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-stone-900">
                  Homepage Curated Sections
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Create sections on the homepage (e.g. Featured Collection, New Arrivals) and choose exactly which products appear in what order.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowNewSectionModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Section</span>
                </button>
              </div>
            </div>

            {/* List of sections */}
            {homepageSections.length === 0 ? (
              <div className="py-12 text-center text-stone-500 space-y-2">
                <LayoutTemplate className="w-10 h-10 text-pink-300 mx-auto" />
                <p className="text-sm font-medium">No homepage sections created yet.</p>
                <p className="text-xs text-stone-400">Click "Create Section" to add your first curated section.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {homepageSections.map((sec, secIdx) => (
                  <div
                    key={secIdx}
                    className="p-5 sm:p-6 rounded-2xl border-2 border-pink-100 bg-stone-50/40 space-y-4 shadow-2xs"
                  >
                    {/* Section Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pink-100">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-xl bg-pink-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                          {secIdx + 1}
                        </span>
                        <div>
                          <h3 className="font-serif font-bold text-base text-stone-900">
                            {sec.sectionName}
                          </h3>
                          <p className="text-[11px] text-stone-500">
                            {sec.productIds.length} {sec.productIds.length === 1 ? "product" : "products"} selected
                          </p>
                        </div>
                      </div>

                      {/* Section Actions: Reorder up/down, add products, delete */}
                      <div className="flex items-center gap-2">
                        <button
                          disabled={secIdx === 0}
                          onClick={() => handleMoveSection(secIdx, "up")}
                          className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30 cursor-pointer"
                          title="Move Section Up"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          disabled={secIdx === homepageSections.length - 1}
                          onClick={() => handleMoveSection(secIdx, "down")}
                          className="p-1.5 rounded-lg border border-stone-200 bg-white hover:bg-pink-50 disabled:opacity-30 cursor-pointer"
                          title="Move Section Down"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setActiveSectionForProductPick(secIdx)}
                          className="px-3 py-1.5 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 text-xs font-bold border border-pink-200 flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Products
                        </button>
                        <button
                          onClick={() => handleDeleteSection(secIdx)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer"
                          title="Delete Section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Products in this section (ordered) */}
                    {sec.productIds.length === 0 ? (
                      <div className="py-6 text-center text-xs text-stone-400 bg-white rounded-xl border border-dashed border-pink-200">
                        No products added yet. Click "+ Add Products" above to pick items for this section.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {sec.productIds.map((pid, pIdx) => {
                          const prod = products.find((p) => p.id === pid);
                          if (!prod) return null;
                          const colors = Array.isArray(prod.colors) ? prod.colors : [];
                          const img = colors[0]?.images?.[0] || "/placeholder-dress.jpg";

                          return (
                            <div
                              key={pid}
                              className="relative bg-white rounded-xl border border-pink-200 p-2.5 space-y-2 shadow-2xs group flex flex-col justify-between"
                            >
                              <div className="space-y-1.5">
                                <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-pink-50 border border-stone-100">
                                  <img
                                    src={img}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <span className="absolute top-1 left-1 bg-stone-950/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                    #{pIdx + 1}
                                  </span>
                                </div>
                                <h4 className="text-[11px] font-semibold text-stone-900 truncate">
                                  {prod.name}
                                </h4>
                                <p className="text-[10px] text-pink-600 font-bold">
                                  Rs. {Number(prod.price).toLocaleString()}
                                </p>
                              </div>

                              {/* Reorder left / right & remove */}
                              <div className="flex items-center justify-between pt-1.5 border-t border-stone-100">
                                <div className="flex items-center gap-1">
                                  <button
                                    disabled={pIdx === 0}
                                    onClick={() => handleMoveProductInSection(secIdx, pIdx, "left")}
                                    className="p-1 rounded bg-stone-100 hover:bg-pink-100 text-stone-700 disabled:opacity-30 cursor-pointer text-[10px]"
                                    title="Move Left (earlier)"
                                  >
                                    ◀
                                  </button>
                                  <button
                                    disabled={pIdx === sec.productIds.length - 1}
                                    onClick={() => handleMoveProductInSection(secIdx, pIdx, "right")}
                                    className="p-1 rounded bg-stone-100 hover:bg-pink-100 text-stone-700 disabled:opacity-30 cursor-pointer text-[10px]"
                                    title="Move Right (later)"
                                  >
                                    ▶
                                  </button>
                                </div>
                                <button
                                  onClick={() => handleRemoveProductFromSection(secIdx, pid)}
                                  className="p-1 text-stone-400 hover:text-rose-600 rounded cursor-pointer"
                                  title="Remove from section"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Products to Section Modal */}
          {activeSectionForProductPick !== null && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-6 max-h-[85vh] overflow-y-auto flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                  <div>
                    <h2 className="text-lg font-serif font-bold text-stone-900">
                      Add Products to "{homepageSections[activeSectionForProductPick]?.sectionName}"
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Click "Add" on any product from your catalog to include it in this section.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveSectionForProductPick(null);
                      setProductPickerSearch("");
                    }}
                    className="p-1 text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={productPickerSearch}
                    onChange={(e) => setProductPickerSearch(e.target.value)}
                    placeholder="Search catalog by title, SKU, or category..."
                    className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-xs focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto max-h-[50vh] pr-1">
                  {pickerScroll.visible
                    .map((p) => {
                      const isAlreadyAdded =
                        homepageSections[activeSectionForProductPick]?.productIds.includes(p.id);
                      const colors = Array.isArray(p.colors) ? p.colors : [];
                      const img = colors[0]?.images?.[0] || "/placeholder-dress.jpg";

                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between p-3 rounded-xl border border-pink-100 bg-stone-50/50 gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={img}
                              alt={p.name}
                              className="w-12 h-14 rounded-lg object-cover bg-pink-50 border border-stone-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-stone-900 truncate">
                                {p.name}
                              </h4>
                              <p className="text-[10px] text-stone-500">
                                {p.category?.name || "Couture"} • SKU: {p.sku}
                              </p>
                              <p className="text-xs font-semibold text-pink-600 mt-0.5">
                                Rs. {Number(p.price).toLocaleString()}
                              </p>
                            </div>
                          </div>

                          {isAlreadyAdded ? (
                            <button
                              onClick={() =>
                                handleRemoveProductFromSection(activeSectionForProductPick, p.id)
                              }
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition shrink-0 cursor-pointer"
                            >
                              Added ✓
                            </button>
                          ) : (
                            <button
                              onClick={() =>
                                handleAddProductToSection(activeSectionForProductPick, p.id)
                              }
                              className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold shadow-xs shrink-0 cursor-pointer"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  <div className="col-span-full">
                    <ScrollSentinel sentinelRef={pickerScroll.sentinelRef} hasMore={pickerScroll.hasMore} />
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-pink-100">
                  <button
                    onClick={() => {
                      setActiveSectionForProductPick(null);
                      setProductPickerSearch("");
                    }}
                    className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Create New Section Modal */}
          {showNewSectionModal && (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-pink-200 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-pink-100">
                  <h2 className="text-lg font-serif font-bold text-stone-900">
                    Create Homepage Section
                  </h2>
                  <button
                    onClick={() => setShowNewSectionModal(false)}
                    className="p-1 text-stone-400 hover:text-stone-700"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleCreateSection} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Section Display Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={newSectionName}
                      onChange={(e) => setNewSectionName(e.target.value)}
                      placeholder="e.g. Featured Collection, New Arrivals, Festive Glow"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-pink-200 focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-pink-50">
                    <button
                      type="button"
                      onClick={() => setShowNewSectionModal(false)}
                      className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold shadow-md shadow-pink-200 cursor-pointer"
                    >
                      Create Section
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 4: ORDERS ===================== */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <p className="text-xs text-stone-500">
            Manage incoming orders, update shipping progress, and inspect items.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <TableSearch
              value={orderSearch}
              onChange={setOrderSearch}
              placeholder="Search by order ID, customer, phone or email..."
            />
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <Select
                value={orderStatusFilter}
                onChange={setOrderStatusFilter}
                className="min-w-44"
                buttonClassName="py-2.5 text-sm font-medium"
                options={[{ value: "all", label: "All Statuses" }, ...ORDER_STATUS_OPTIONS]}
              />
            </div>
          </div>

          <DataTable
            columns={orderColumns}
            rows={orderTable.rows}
            rowKey={(o) => o.id}
            loading={orderTable.loading}
            hasMore={orderTable.hasMore}
            onLoadMore={orderTable.loadMore}
            emptyText="No orders match your search or filter."
          />
          <p className="text-xs text-stone-400">
            Showing {orderTable.rows.length} of {orderTable.total} orders
          </p>
        </div>
      )}

      {/* ===================== TAB: MESSAGES ===================== */}
      {activeTab === "messages" && (
        <div className="space-y-4">
          <p className="text-xs text-stone-500">Messages submitted through the Contact Us form.</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <TableSearch
              value={messageSearch}
              onChange={setMessageSearch}
              placeholder="Search by name, email, subject or message..."
            />
            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-stone-400" />
              <Select
                value={messageFilter}
                onChange={setMessageFilter}
                className="min-w-40"
                buttonClassName="py-2.5 text-sm font-medium"
                options={[
                  { value: "all", label: "All Messages" },
                  { value: "unread", label: "Unread" },
                ]}
              />
            </div>
          </div>

          <DataTable
            columns={messageColumns}
            rows={messageTable.rows}
            rowKey={(m) => m.id}
            loading={messageTable.loading}
            hasMore={messageTable.hasMore}
            onLoadMore={messageTable.loadMore}
            emptyText="No messages found."
            renderExpanded={(m) =>
              expandedMessageId === m.id ? (
                <div className="space-y-2">
                  {m.phone && <div className="text-xs text-stone-600">Phone: {m.phone}</div>}
                  <p className="text-sm text-stone-700 whitespace-pre-wrap">{m.message}</p>
                  <a
                    href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                    className="inline-block text-xs font-semibold text-pink-600 hover:underline"
                  >
                    Reply by email
                  </a>
                </div>
              ) : null
            }
          />
          <p className="text-xs text-stone-400">
            Showing {messageTable.rows.length} of {messageTable.total} messages
          </p>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={deleteTarget?.kind === "category" ? "Delete category?" : "Delete message?"}
        message={
          <>
            Are you sure you want to delete <strong>{deleteTarget?.label}</strong>? This cannot be undone.
          </>
        }
        loading={deletingTarget}
        onConfirm={confirmDeleteTarget}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* ===================== TAB 5: SETTINGS ===================== */}
      {activeTab === "settings" && settings && (
        <div className="w-full bg-white rounded-3xl border border-pink-100 shadow-sm overflow-hidden">
          <div className="flex gap-2 border-b border-pink-100 overflow-x-auto px-4 pt-3">
            {(
              [
                ["delivery", "Delivery Charges"],
                ["fonepay", "Fonepay"],
                ["smtp", "SMTP Email"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setSettingsTab(id)}
                className={`px-5 py-3 rounded-t-xl text-sm font-semibold transition border-b-2 cursor-pointer whitespace-nowrap ${
                  settingsTab === id
                    ? "border-pink-600 text-pink-600 bg-pink-50/50"
                    : "border-transparent text-stone-600 hover:text-stone-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {settingsTab === "delivery" && (
              <>
                <div>
                  <h2 className="text-lg font-serif font-bold text-stone-900">Delivery Charges</h2>
                  <p className="text-xs text-stone-500">Shipping rates applied at checkout.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ["insideValleyDeliveryCharge", "Inside Valley Delivery Charge (NPR)", 100],
                      ["outsideValleyDeliveryCharge", "Outside Valley Delivery Charge (NPR)", 200],
                    ] as const
                  ).map(([key, label, fallback]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">{label}</label>
                      <input
                        type="number"
                        value={settings[key] ?? fallback}
                        onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() =>
                    handleSaveSettings(
                      {
                        insideValleyDeliveryCharge: settings.insideValleyDeliveryCharge,
                        outsideValleyDeliveryCharge: settings.outsideValleyDeliveryCharge,
                      },
                      "Delivery charges saved!"
                    )
                  }
                  className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Delivery Charges</span>
                </button>
              </>
            )}

            {settingsTab === "fonepay" && (
              <>
                <div>
                  <h2 className="text-lg font-serif font-bold text-stone-900">Fonepay API Credentials</h2>
                  <p className="text-xs text-stone-500">
                    Optional live setup. Leave blank to automatically use the sandbox simulator for instant testing.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ["merchantCode", "Merchant Code", "text", "e.g. FONEPAY01"],
                      ["username", "Username", "text", ""],
                      ["password", "Password", "password", ""],
                      ["apiKey", "API Key", "text", ""],
                    ] as const
                  ).map(([key, label, type, placeholder]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">{label}</label>
                      <input
                        type={type}
                        value={settings.fonepayConfig?.[key] || ""}
                        placeholder={placeholder}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fonepayConfig: { ...settings.fonepayConfig, [key]: e.target.value },
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() =>
                    handleSaveSettings({ fonepayConfig: settings.fonepayConfig }, "Fonepay settings saved!")
                  }
                  className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Fonepay Settings</span>
                </button>
              </>
            )}

            {settingsTab === "smtp" && (
              <>
                <div>
                  <h2 className="text-lg font-serif font-bold text-stone-900">SMTP Email Settings</h2>
                  <p className="text-xs text-stone-500">
                    Used to email contact form messages to the admin and send a thank-you email to customers. Leave blank to only save messages.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      ["host", "SMTP Host", "text", "smtp.gmail.com"],
                      ["port", "Port", "number", "587"],
                      ["user", "Username", "text", ""],
                      ["pass", "Password", "password", ""],
                      ["fromEmail", "From Email", "text", "no-reply@daisyhub.com"],
                      ["adminEmail", "Admin Email (receives messages)", "text", "admin@daisyhub.com"],
                    ] as const
                  ).map(([key, label, type, placeholder]) => (
                    <div key={key}>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">{label}</label>
                      <input
                        type={type}
                        value={settings.smtpConfig?.[key] || ""}
                        placeholder={placeholder}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            smtpConfig: { ...settings.smtpConfig, [key]: e.target.value },
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-pink-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-100"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => handleSaveSettings({ smtpConfig: settings.smtpConfig }, "SMTP settings saved!")}
                  className="px-6 py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-semibold text-xs shadow-md shadow-pink-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save SMTP Settings</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
