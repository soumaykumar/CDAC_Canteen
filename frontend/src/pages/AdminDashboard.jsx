import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  apiRequest,
  clearAdminSession,
  getAdminUser,
  saveAdminSession,
} from "../api/api";
import { FOOD_IMAGE_OPTIONS, resolveFoodImage } from "../utils/foodImages";

const nav = [
  {
    section: "OVERVIEW",
    links: [
      ["dashboard", "▦", "Dashboard"],
      ["analytics", "▥", "Analytics"],
    ],
  },
  {
    section: "MANAGEMENT",
    links: [
      ["orders", "▤", "Orders"],
      ["menu", "♨", "Menu management"],
      ["students", "♙", "Students"],
      ["feedback", "💬", "Feedback"],
    ],
  },
  {
    section: "SYSTEM",
    links: [["settings", "⚙", "Settings"]],
  },
];

const money = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const statusStyle = {
  Placed: "bg-purple-50 text-purple-700",
  Preparing: "bg-amber-50 text-amber-700",
  Ready: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-rose-50 text-rose-700",
};

function Panel({ children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-[#e9e3ef] bg-white p-5 shadow-[0_4px_18px_rgba(48,35,68,0.035)] ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-[#302344]">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[#898092]">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function Badge({ children }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyle[children] || "bg-[#f3eef8] text-[#76518d]"
      }`}
    >
      {children}
    </span>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#8753a5]">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#898092]">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function OrdersTable({ orders, updateOrder, busyOrderId }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
          <tr>
            {[
              "Order ID",
              "Student",
              "Items",
              "Payment",
              "Total",
              "Date & Time",
              "Status",
              "Update",
            ].map((x) => (
              <th key={x} className="px-3 py-3 font-semibold">
                {x}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#f0ecf4]">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-3 py-4 font-bold">{o.orderCode}</td>
              <td className="px-3 py-4">
                <p className="font-semibold text-[#302344]">{o.studentName}</p>
                <p className="text-xs text-[#898092]">{o.studentId}</p>
              </td>
              <td className="px-3 py-4 text-[#6d6477] max-w-[200px]">
                {o.itemsSummary}
              </td>
              <td className="px-3 py-4 text-xs">
                <p className="font-semibold text-[#302344]">
                  {o.paymentMethod}
                </p>
                <p className="text-[#898092]">{o.paymentStatus}</p>
              </td>
              <td className="px-3 py-4 font-semibold">{money(o.totalAmount)}</td>
              <td className="px-3 py-4 text-xs text-[#898092]">
                <p>{o.orderDate}</p>
                <p>{o.orderTime}</p>
              </td>
              <td className="px-3 py-4">
                <Badge>{o.orderStatus}</Badge>
              </td>
              <td className="px-3 py-4">
                <select
                  value={o.orderStatus}
                  disabled={busyOrderId === o.id}
                  onChange={(e) => updateOrder(o.id, e.target.value)}
                  className="rounded-lg border border-[#e9e3ef] bg-white px-2 py-1.5 text-xs outline-none focus:border-[#8753a5] disabled:opacity-50"
                >
                  <option>Placed</option>
                  <option>Preparing</option>
                  <option>Ready</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {orders.length === 0 && (
        <p className="py-8 text-center text-sm text-[#898092]">
          No matching orders found.
        </p>
      )}
    </div>
  );
}

const EMPTY_FOOD_FORM = {
  name: "",
  category: "Meals",
  price: "",
  description: "",
  imageKey: "food",
  available: true,
  special: false,
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(
    () =>
      getAdminUser() || {
        name: "Administrator",
        email: "admin@cdac.in",
      }
  );

  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [summary, setSummary] = useState({
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    todayOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    activeStudents: 0,
    averageOrderValue: 0,
    averageRating: 0,
    totalFeedbacks: 0,
    dailyRevenue: [],
    categoryRevenue: {},
    paymentBreakdown: {},
    popularItems: [],
  });
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [students, setStudents] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyOrderId, setBusyOrderId] = useState(null);

  const [foodQuery, setFoodQuery] = useState("");
  const [orderQuery, setOrderQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [studentQuery, setStudentQuery] = useState("");

  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [foodForm, setFoodForm] = useState(EMPTY_FOOD_FORM);
  const [savingFood, setSavingFood] = useState(false);

  const [replyDrafts, setReplyDrafts] = useState({});

  const [settingsName, setSettingsName] = useState(admin.name || "Administrator");
  const [settingsEmail, setSettingsEmail] = useState(admin.email || "");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const notify = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 2800);
  };

  const loadAll = useCallback(async (showSpinner = false) => {
    try {
      if (showSpinner) setLoading(true);
      const [dashData, menuData, orderData, studentData, fbData] =
        await Promise.all([
          apiRequest("/api/admin/dashboard", { auth: "admin" }),
          apiRequest("/api/admin/menu", { auth: "admin" }),
          apiRequest("/api/admin/orders", { auth: "admin" }),
          apiRequest("/api/admin/students", { auth: "admin" }),
          apiRequest("/api/admin/feedback", { auth: "admin" }),
        ]);

      setSummary(dashData);
      setFoods(Array.isArray(menuData) ? menuData : []);
      setOrders(Array.isArray(orderData) ? orderData : []);
      setStudents(Array.isArray(studentData) ? studentData : []);
      setFeedbacks(Array.isArray(fbData) ? fbData : []);
      setError("");
    } catch (err) {
      if (!sessionStorage.getItem("adminToken")) {
        navigate("/admin/login", { replace: true });
        return;
      }
      setError(err.message || "Failed to load dashboard data from Spring Boot.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAll(true);
  }, [loadAll]);

  const filteredFoods = useMemo(() => {
    const q = foodQuery.toLowerCase();
    return foods.filter((f) =>
      `${f.name} ${f.category} ${f.description || ""}`.toLowerCase().includes(q)
    );
  }, [foods, foodQuery]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.toLowerCase();
    return orders.filter((o) => {
      const statusMatch =
        orderStatusFilter === "All" || o.orderStatus === orderStatusFilter;
      const textMatch = `${o.orderCode} ${o.studentName} ${o.studentId}`
        .toLowerCase()
        .includes(q);
      return statusMatch && textMatch;
    });
  }, [orders, orderQuery, orderStatusFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.toLowerCase();
    return students.filter((s) =>
      `${s.name} ${s.id} ${s.course} ${s.email}`.toLowerCase().includes(q)
    );
  }, [students, studentQuery]);

  const title =
    nav.flatMap((g) => g.links).find((x) => x[0] === active)?.[2] ||
    "Dashboard";

  const maxDailyRevenue = Math.max(
    1,
    ...(summary.dailyRevenue || []).map((d) => Number(d.revenue || 0))
  );

  const logout = async () => {
    try {
      await apiRequest("/api/admin/logout", { method: "POST", auth: "admin" });
    } catch {
      // Proceed locally
    }
    clearAdminSession();
    navigate("/admin/login", { replace: true });
  };

  // --- MENU ACTIONS ---
  const openAddFood = () => {
    setEditing(null);
    setFoodForm(EMPTY_FOOD_FORM);
    setShowFoodForm(true);
  };

  const openEditFood = (food) => {
    setEditing(food.id);
    setFoodForm({
      name: food.name,
      category: food.category,
      price: String(food.price),
      description: food.description || "",
      imageKey: food.imageKey || "food",
      available: Boolean(food.available),
      special: Boolean(food.special),
    });
    setShowFoodForm(true);
  };

  const saveFood = async (e) => {
    e.preventDefault();
    if (!foodForm.name.trim() || Number(foodForm.price) <= 0) {
      notify("Enter a valid food name and price");
      return;
    }

    try {
      setSavingFood(true);
      const payload = {
        name: foodForm.name.trim(),
        category: foodForm.category,
        price: Number(foodForm.price),
        description: foodForm.description.trim(),
        imageKey: foodForm.imageKey,
        available: foodForm.available,
        special: foodForm.special,
      };

      if (editing !== null) {
        await apiRequest(`/api/admin/menu/${editing}`, {
          method: "PUT",
          auth: "admin",
          body: payload,
        });
        notify("Menu item updated successfully");
      } else {
        await apiRequest("/api/admin/menu", {
          method: "POST",
          auth: "admin",
          body: payload,
        });
        notify("Menu item added successfully");
      }

      setShowFoodForm(false);
      setEditing(null);
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not save menu item");
    } finally {
      setSavingFood(false);
    }
  };

  const deleteFood = async (id) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) {
      return;
    }
    try {
      await apiRequest(`/api/admin/menu/${id}`, {
        method: "DELETE",
        auth: "admin",
      });
      notify("Food item deleted");
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not delete item");
    }
  };

  const toggleAvailability = async (id) => {
    try {
      await apiRequest(`/api/admin/menu/${id}/availability`, {
        method: "PATCH",
        auth: "admin",
      });
      notify("Availability updated");
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not update availability");
    }
  };

  const toggleSpecial = async (id) => {
    try {
      await apiRequest(`/api/admin/menu/${id}/special`, {
        method: "PATCH",
        auth: "admin",
      });
      notify("Special tag updated");
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not update special tag");
    }
  };

  // --- ORDER ACTIONS ---
  const updateOrder = async (id, status) => {
    try {
      setBusyOrderId(id);
      const res = await apiRequest(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        auth: "admin",
        body: { status },
      });
      notify(res.message || `Order updated to ${status}`);
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not update order status");
    } finally {
      setBusyOrderId(null);
    }
  };

  // --- FEEDBACK ACTIONS ---
  const submitReply = async (fbId) => {
    const reply = (replyDrafts[fbId] || "").trim();
    if (!reply) {
      notify("Please type a reply first");
      return;
    }
    try {
      await apiRequest(`/api/admin/feedback/${fbId}/reply`, {
        method: "PATCH",
        auth: "admin",
        body: { reply },
      });
      notify("Reply saved successfully");
      setReplyDrafts((prev) => ({ ...prev, [fbId]: "" }));
      await loadAll(false);
    } catch (err) {
      notify(err.message || "Could not save reply");
    }
  };

  // --- SETTINGS ACTIONS ---
  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest("/api/admin/profile", {
        method: "PUT",
        auth: "admin",
        body: {
          name: settingsName.trim(),
          email: settingsEmail.trim().toLowerCase(),
        },
      });
      setAdmin(res.admin);
      saveAdminSession({ admin: res.admin });
      notify(res.message || "Admin profile updated");
    } catch (err) {
      notify(err.message || "Could not update admin profile");
    }
  };

  const changeAdminPassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 8) {
      notify("New password must be at least 8 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      notify("New passwords do not match");
      return;
    }

    try {
      const res = await apiRequest("/api/admin/change-password", {
        method: "PUT",
        auth: "admin",
        body: {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
      });
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      notify(res.message || "Password changed successfully");
    } catch (err) {
      notify(err.message || "Could not change password");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f6fb] text-[#302344]">
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-[#21182c]/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-[#e9e3ef] bg-white px-5 py-6 transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-2">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#302344] text-xl font-bold text-white">
            C<span className="text-[#d9b5ec]">.</span>
          </div>

          <div>
            <p className="font-bold">Campus Crave</p>
            <p className="text-[10px] font-bold tracking-[0.18em] text-[#9a91a3]">
              ADMIN CONSOLE
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto text-xl text-[#8b8294] lg:hidden"
          >
            ×
          </button>
        </div>

        <div className="mt-8 flex items-center gap-2 rounded-xl bg-[#f7f4fa] px-3 py-3 text-xs font-bold tracking-wide text-[#76518d]">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          CDAC CANTEEN · LIVE
        </div>

        <nav className="mt-8 flex-1 space-y-7">
          {nav.map((group) => (
            <div key={group.section}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-[#a39aaa]">
                {group.section}
              </p>

              <div className="space-y-1">
                {group.links.map(([id, icon, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setActive(id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                      active === id
                        ? "bg-[#302344] text-white shadow-md shadow-[#302344]/15"
                        : "text-[#746b7e] hover:bg-[#f7f4fa] hover:text-[#302344]"
                    }`}
                  >
                    <span className="w-5 text-center text-base">{icon}</span>
                    {label}

                    {id === "orders" && (
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] ${
                          active === id
                            ? "bg-white/15 text-white"
                            : "bg-[#f0eaf5] text-[#76518d]"
                        }`}
                      >
                        {summary.activeOrders || 0}
                      </span>
                    )}

                    {id === "feedback" && feedbacks.length > 0 && (
                      <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] ${
                          active === id
                            ? "bg-white/15 text-white"
                            : "bg-[#f0eaf5] text-[#76518d]"
                        }`}
                      >
                        {feedbacks.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-5 flex items-center gap-3 border-t border-[#eee9f2] pt-5">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#e9e1f2] text-sm font-bold text-[#76518d]">
            {(admin.name || "A").slice(0, 2).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{admin.name}</p>
            <p className="text-xs text-[#958b9e]">Administrator</p>
          </div>

          <button
            onClick={logout}
            title="Logout"
            className="rounded-lg px-2 py-1 text-sm font-bold text-[#8753a5] hover:bg-[#f7f4fa]"
          >
            ↪
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e9e3ef] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-xl hover:bg-[#f7f4fa] lg:hidden"
            >
              ☰
            </button>

            <div className="text-xs text-[#958b9e]">
              Pages
              <span className="mx-2">/</span>
              <strong className="text-[#302344]">{title}</strong>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadAll(true)}
              className="rounded-lg border border-[#e6deed] bg-white px-3 py-1.5 text-xs font-semibold text-[#302344] hover:bg-[#f7f4fa]"
            >
              ↻ Refresh
            </button>

            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#e9e1f2] to-[#f7dfea] text-xs font-bold text-[#76518d]">
              {(admin.name || "A").slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center text-sm text-[#898092]">
              Loading live data from Spring Boot backend...
            </div>
          ) : (
            <>
              {/* DASHBOARD */}
              {active === "dashboard" && (
                <>
                  <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.2em] text-[#8753a5]">
                        LIVE OVERVIEW
                      </p>
                      <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                        Hello, {admin.name?.split(" ")[0] || "Admin"}
                        <span className="text-[#b18ac9]"> ✦</span>
                      </h1>
                      <p className="mt-2 text-sm text-[#898092]">
                        Real-time metrics calculated from your MySQL database.
                      </p>
                    </div>

                    <span className="rounded-full border border-[#e6deed] bg-white px-4 py-2 text-xs font-semibold text-[#746b7e]">
                      Today: {summary.todayOrders || 0} orders ·{" "}
                      {money(summary.todayRevenue)}
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      [
                        "Total revenue",
                        money(summary.totalRevenue),
                        `${summary.completedOrders || 0} completed orders`,
                        "₹",
                        "bg-[#f1eafa] text-[#8056a0]",
                      ],
                      [
                        "Total orders",
                        summary.totalOrders || 0,
                        `${summary.activeOrders || 0} active in kitchen`,
                        "▤",
                        "bg-[#fff0e6] text-[#c17b4a]",
                      ],
                      [
                        "Registered students",
                        summary.activeStudents || 0,
                        "Across PG Diploma, MCA, MBA",
                        "♙",
                        "bg-[#eaf1ff] text-[#597bb6]",
                      ],
                      [
                        "Avg. order value",
                        money(summary.averageOrderValue),
                        `Rating: ${summary.averageRating || 0} ★ (${
                          summary.totalFeedbacks || 0
                        })`,
                        "◈",
                        "bg-[#e9f5ed] text-[#528e68]",
                      ],
                    ].map(([label, value, sub, icon, style]) => (
                      <Panel key={label}>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-[#898092]">{label}</p>
                          <span
                            className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${style}`}
                          >
                            {icon}
                          </span>
                        </div>

                        <p className="mt-4 text-2xl font-bold tracking-tight">
                          {value}
                        </p>
                        <p className="mt-2 text-xs font-semibold text-[#76518d]">
                          {sub}
                        </p>
                      </Panel>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
                    <Panel>
                      <SectionTitle
                        title="Last 7 days revenue"
                        subtitle="Live daily earnings from non-cancelled orders"
                      />

                      <div className="flex h-56 items-end gap-3 border-b border-l border-[#eee9f2] px-3 pb-2 pt-5">
                        {(summary.dailyRevenue || []).map((point) => {
                          const heightPct =
                            point.revenue > 0
                              ? Math.max(8, (point.revenue / maxDailyRevenue) * 100)
                              : 4;
                          return (
                            <div
                              key={point.date}
                              className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                            >
                              <span className="text-[10px] font-semibold text-[#76518d]">
                                {point.revenue > 0 ? `₹${Math.round(point.revenue)}` : ""}
                              </span>
                              <div
                                title={`${point.date}: ${money(
                                  point.revenue
                                )} (${point.orders} orders)`}
                                style={{ height: `${heightPct}%` }}
                                className={`w-full max-w-[44px] rounded-t-md transition ${
                                  point.revenue > 0
                                    ? "bg-gradient-to-t from-[#8060b5] to-[#c8b3df]"
                                    : "bg-[#f2edf7]"
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-3 flex justify-between px-3 text-[11px] font-semibold text-[#8b8294]">
                        {(summary.dailyRevenue || []).map((point) => (
                          <span key={point.date} className="flex-1 text-center">
                            {point.day}
                          </span>
                        ))}
                      </div>
                    </Panel>

                    <Panel>
                      <SectionTitle
                        title="Popular menu items"
                        subtitle="Ranked by total units sold"
                      />

                      <div className="space-y-5">
                        {(summary.popularItems || [])
                          .slice(0, 5)
                          .map((food, i, arr) => {
                            const maxSold = Math.max(
                              1,
                              ...arr.map((x) => x.soldCount || 0)
                            );
                            return (
                              <div key={food.id}>
                                <div className="mb-2 flex justify-between text-sm">
                                  <div>
                                    <span className="mr-2 text-[#b6a7c4]">
                                      0{i + 1}
                                    </span>
                                    <strong>{food.name}</strong>
                                  </div>
                                  <span className="text-xs text-[#898092]">
                                    {food.soldCount || 0} sold
                                  </span>
                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-[#f0ecf4]">
                                  <div
                                    className="h-full rounded-full bg-[#9874b7]"
                                    style={{
                                      width: `${
                                        ((food.soldCount || 0) / maxSold) * 100
                                      }%`,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </Panel>
                  </div>

                  <Panel className="mt-5">
                    <SectionTitle
                      title="Recent orders"
                      subtitle="Latest orders placed by CDAC students"
                      action={
                        <button
                          onClick={() => setActive("orders")}
                          className="text-xs font-bold text-[#8753a5] hover:underline"
                        >
                          View all orders →
                        </button>
                      }
                    />

                    <OrdersTable
                      orders={orders.slice(0, 5)}
                      updateOrder={updateOrder}
                      busyOrderId={busyOrderId}
                    />
                  </Panel>
                </>
              )}

              {/* ORDERS */}
              {active === "orders" && (
                <>
                  <PageHeading
                    eyebrow="MANAGEMENT"
                    title="Orders"
                    subtitle="Track and update student order status in real time."
                  />

                  <div className="mb-5 grid gap-3 sm:grid-cols-5">
                    {[
                      ["All orders", orders.length],
                      [
                        "Placed",
                        orders.filter((o) => o.orderStatus === "Placed").length,
                      ],
                      [
                        "Preparing",
                        orders.filter((o) => o.orderStatus === "Preparing")
                          .length,
                      ],
                      [
                        "Ready",
                        orders.filter((o) => o.orderStatus === "Ready").length,
                      ],
                      [
                        "Completed",
                        orders.filter((o) => o.orderStatus === "Completed")
                          .length,
                      ],
                    ].map(([k, v]) => (
                      <Panel key={k}>
                        <p className="text-xs text-[#898092]">{k}</p>
                        <p className="mt-2 text-2xl font-bold">{v}</p>
                      </Panel>
                    ))}
                  </div>

                  <Panel>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <input
                        value={orderQuery}
                        onChange={(e) => setOrderQuery(e.target.value)}
                        placeholder="Search order ID, student name or PRN..."
                        className="w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                      />

                      <div className="flex flex-wrap gap-2">
                        {[
                          "All",
                          "Placed",
                          "Preparing",
                          "Ready",
                          "Completed",
                          "Cancelled",
                        ].map((st) => (
                          <button
                            key={st}
                            onClick={() => setOrderStatusFilter(st)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              orderStatusFilter === st
                                ? "bg-[#302344] text-white"
                                : "bg-[#f5f0fa] text-[#6d6477]"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <OrdersTable
                      orders={filteredOrders}
                      updateOrder={updateOrder}
                      busyOrderId={busyOrderId}
                    />
                  </Panel>
                </>
              )}

              {/* MENU MANAGEMENT */}
              {active === "menu" && (
                <>
                  <PageHeading
                    eyebrow="MANAGEMENT"
                    title="Menu management"
                    subtitle="Add, edit, feature as Today's Special, or toggle stock status."
                    action={
                      <button
                        onClick={openAddFood}
                        className="rounded-full bg-[#302344] px-5 py-3 text-sm font-bold text-white hover:bg-[#49345f]"
                      >
                        ＋ Add food item
                      </button>
                    }
                  />

                  <Panel>
                    <SectionTitle
                      title="Food items"
                      subtitle={`${foods.length} items stored in database`}
                    />

                    <input
                      value={foodQuery}
                      onChange={(e) => setFoodQuery(e.target.value)}
                      placeholder="Search food items..."
                      className="mb-4 w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                    />

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[780px] text-left text-sm">
                        <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
                          <tr>
                            {[
                              "Item",
                              "Category",
                              "Price",
                              "Sold",
                              "Status",
                              "Special",
                              "Actions",
                            ].map((x) => (
                              <th key={x} className="px-4 py-3 font-semibold">
                                {x}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f0ecf4]">
                          {filteredFoods.map((f) => (
                            <tr key={f.id}>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={resolveFoodImage(f.imageKey)}
                                    alt={f.name}
                                    className="h-11 w-11 rounded-lg object-cover border border-[#ece4f3]"
                                  />
                                  <div>
                                    <p className="font-semibold text-[#302344]">
                                      {f.name}
                                    </p>
                                    <p className="text-xs text-[#898092] max-w-[240px] truncate">
                                      {f.description}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 text-[#898092]">
                                {f.category}
                              </td>
                              <td className="px-4 py-3.5 font-semibold">
                                {money(f.price)}
                              </td>
                              <td className="px-4 py-3.5 text-[#898092]">
                                {f.soldCount || 0}
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  onClick={() => toggleAvailability(f.id)}
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    f.available
                                      ? "bg-emerald-50 text-emerald-700"
                                      : "bg-rose-50 text-rose-700"
                                  }`}
                                >
                                  {f.available ? "Available" : "Out of Stock"}
                                </button>
                              </td>
                              <td className="px-4 py-3.5">
                                <button
                                  type="button"
                                  onClick={() => toggleSpecial(f.id)}
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    f.special
                                      ? "bg-[#302344] text-[#E9C8F4]"
                                      : "bg-[#f3eef8] text-[#898092]"
                                  }`}
                                >
                                  {f.special ? "★ Special" : "Standard"}
                                </button>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex gap-3">
                                  <button
                                    type="button"
                                    onClick={() => openEditFood(f)}
                                    className="text-xs font-bold text-[#8753a5] hover:underline"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteFood(f.id)}
                                    className="text-xs font-bold text-rose-600 hover:underline"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {filteredFoods.length === 0 && (
                        <p className="py-8 text-center text-sm text-[#898092]">
                          No food items found.
                        </p>
                      )}
                    </div>
                  </Panel>
                </>
              )}

              {/* STUDENTS */}
              {active === "students" && (
                <>
                  <PageHeading
                    eyebrow="MANAGEMENT"
                    title="Students"
                    subtitle="Directory of all students registered in Campus Crave."
                  />

                  <Panel>
                    <SectionTitle
                      title="Registered students"
                      subtitle={`${students.length} students in database`}
                    />

                    <input
                      value={studentQuery}
                      onChange={(e) => setStudentQuery(e.target.value)}
                      placeholder="Search name, ID, course or email..."
                      className="mb-4 w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                    />

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
                          <tr>
                            {[
                              "Student",
                              "Student ID",
                              "Course",
                              "Contact",
                              "Wallet",
                              "Orders",
                              "Total Spent",
                            ].map((x) => (
                              <th key={x} className="px-4 py-3 font-semibold">
                                {x}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f0ecf4]">
                          {filteredStudents.map((s) => (
                            <tr key={s.id}>
                              <td className="px-4 py-4 font-semibold">
                                {s.name}
                              </td>
                              <td className="px-4 py-4">{s.id}</td>
                              <td className="px-4 py-4">{s.course}</td>
                              <td className="px-4 py-4 text-xs text-[#898092]">
                                <p>{s.email}</p>
                                <p>{s.phone}</p>
                              </td>
                              <td className="px-4 py-4 font-semibold text-[#76518d]">
                                {money(s.walletBalance)}
                              </td>
                              <td className="px-4 py-4">{s.orders}</td>
                              <td className="px-4 py-4 font-semibold">
                                {money(s.totalSpent)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {filteredStudents.length === 0 && (
                        <p className="py-8 text-center text-sm text-[#898092]">
                          No students found.
                        </p>
                      )}
                    </div>
                  </Panel>
                </>
              )}

              {/* FEEDBACK */}
              {active === "feedback" && (
                <>
                  <PageHeading
                    eyebrow="MANAGEMENT"
                    title="Student Feedback"
                    subtitle={`Average canteen rating: ${
                      summary.averageRating || 0
                    } ★ across ${feedbacks.length} reviews`}
                  />

                  <div className="space-y-4">
                    {feedbacks.length === 0 ? (
                      <Panel>
                        <p className="py-8 text-center text-sm text-[#898092]">
                          No student feedback submitted yet.
                        </p>
                      </Panel>
                    ) : (
                      feedbacks.map((fb) => (
                        <Panel key={fb.id}>
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-bold text-[#302344]">
                                {fb.studentName}{" "}
                                <span className="text-xs font-normal text-[#898092]">
                                  ({fb.studentId} · {fb.studentCategory})
                                </span>
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <span className="rounded-full bg-[#f5edf9] px-2.5 py-0.5 text-xs font-semibold text-[#76518d]">
                                  {fb.category}
                                </span>
                                <span className="text-sm text-amber-500">
                                  {"★".repeat(fb.rating)}
                                  <span className="text-gray-300">
                                    {"★".repeat(5 - fb.rating)}
                                  </span>
                                </span>
                              </div>
                            </div>
                            <span className="text-xs text-[#898092]">
                              {fb.formattedDate}
                            </span>
                          </div>

                          <p className="mt-3 text-sm text-[#302344]">
                            {fb.comment}
                          </p>

                          {fb.adminReply && (
                            <div className="mt-3 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                              <strong className="text-emerald-700">
                                Admin Reply:
                              </strong>{" "}
                              {fb.adminReply}
                            </div>
                          )}

                          <div className="mt-4 flex flex-wrap gap-2">
                            <input
                              type="text"
                              value={replyDrafts[fb.id] || ""}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({
                                  ...prev,
                                  [fb.id]: e.target.value,
                                }))
                              }
                              placeholder={
                                fb.adminReply
                                  ? "Update reply..."
                                  : "Write a reply to the student..."
                              }
                              className="flex-1 min-w-[220px] rounded-xl border border-[#e9e3ef] px-3.5 py-2 text-xs outline-none focus:border-[#8753a5]"
                            />
                            <button
                              type="button"
                              onClick={() => submitReply(fb.id)}
                              className="rounded-xl bg-[#302344] px-4 py-2 text-xs font-bold text-white hover:bg-[#49345f]"
                            >
                              Send Reply
                            </button>
                          </div>
                        </Panel>
                      ))
                    )}
                  </div>
                </>
              )}

              {/* ANALYTICS */}
              {active === "analytics" && (
                <>
                  <PageHeading
                    eyebrow="OVERVIEW"
                    title="Analytics"
                    subtitle="Live canteen performance calculated directly from orders."
                  />

                  <div className="grid gap-4 sm:grid-cols-4">
                    <Panel>
                      <p className="text-xs text-[#898092]">Gross revenue</p>
                      <p className="mt-2 text-2xl font-bold">
                        {money(summary.totalRevenue)}
                      </p>
                    </Panel>

                    <Panel>
                      <p className="text-xs text-[#898092]">Orders completed</p>
                      <p className="mt-2 text-2xl font-bold">
                        {summary.completedOrders || 0}
                      </p>
                    </Panel>

                    <Panel>
                      <p className="text-xs text-[#898092]">Orders cancelled</p>
                      <p className="mt-2 text-2xl font-bold text-rose-600">
                        {summary.cancelledOrders || 0}
                      </p>
                    </Panel>

                    <Panel>
                      <p className="text-xs text-[#898092]">
                        Average order value
                      </p>
                      <p className="mt-2 text-2xl font-bold">
                        {money(summary.averageOrderValue)}
                      </p>
                    </Panel>
                  </div>

                  <div className="mt-5 grid gap-5 lg:grid-cols-2">
                    <Panel>
                      <SectionTitle
                        title="Revenue by category"
                        subtitle="Total sales grouped by menu category"
                      />
                      {Object.keys(summary.categoryRevenue || {}).length ===
                      0 ? (
                        <p className="text-sm text-[#898092]">No sales yet.</p>
                      ) : (
                        <div className="space-y-4">
                          {Object.entries(summary.categoryRevenue).map(
                            ([cat, amt]) => (
                              <div
                                key={cat}
                                className="flex items-center justify-between border-b border-[#f0ecf4] pb-3 last:border-0"
                              >
                                <span className="font-semibold">{cat}</span>
                                <span className="font-bold text-[#76518d]">
                                  {money(amt)}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </Panel>

                    <Panel>
                      <SectionTitle
                        title="Payment method breakdown"
                        subtitle="Number of valid orders per payment option"
                      />
                      {Object.keys(summary.paymentBreakdown || {}).length ===
                      0 ? (
                        <p className="text-sm text-[#898092]">No orders yet.</p>
                      ) : (
                        <div className="space-y-4">
                          {Object.entries(summary.paymentBreakdown).map(
                            ([method, count]) => (
                              <div
                                key={method}
                                className="flex items-center justify-between border-b border-[#f0ecf4] pb-3 last:border-0"
                              >
                                <span className="font-semibold">{method}</span>
                                <span className="rounded-full bg-[#f5edf9] px-3 py-1 text-xs font-bold text-[#76518d]">
                                  {count} orders
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </Panel>
                  </div>
                </>
              )}

              {/* SETTINGS */}
              {active === "settings" && (
                <>
                  <PageHeading
                    eyebrow="SYSTEM"
                    title="Settings"
                    subtitle="Manage your administrator profile, password, and session."
                  />

                  <div className="grid gap-6 lg:grid-cols-2">
                    <Panel>
                      <SectionTitle
                        title="Administrator profile"
                        subtitle="Saved permanently in the database."
                      />

                      <form onSubmit={saveProfile} className="space-y-4">
                        <label className="block text-sm font-semibold">
                          Full name
                          <input
                            required
                            value={settingsName}
                            onChange={(e) => setSettingsName(e.target.value)}
                            className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
                          />
                        </label>

                        <label className="block text-sm font-semibold">
                          Email address
                          <input
                            required
                            type="email"
                            value={settingsEmail}
                            onChange={(e) => setSettingsEmail(e.target.value)}
                            className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
                          />
                        </label>

                        <button
                          type="submit"
                          className="rounded-full bg-[#302344] px-5 py-3 text-sm font-bold text-white hover:bg-[#49345f]"
                        >
                          Save profile
                        </button>
                      </form>
                    </Panel>

                    <Panel>
                      <SectionTitle
                        title="Change password"
                        subtitle="Use at least 8 characters."
                      />

                      <form onSubmit={changeAdminPassword} className="space-y-4">
                        <label className="block text-sm font-semibold">
                          Current password
                          <input
                            type="password"
                            required
                            value={passwordForm.currentPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                currentPassword: e.target.value,
                              })
                            }
                            className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
                          />
                        </label>

                        <label className="block text-sm font-semibold">
                          New password
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                newPassword: e.target.value,
                              })
                            }
                            className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
                          />
                        </label>

                        <label className="block text-sm font-semibold">
                          Confirm new password
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm({
                                ...passwordForm,
                                confirmPassword: e.target.value,
                              })
                            }
                            className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
                          />
                        </label>

                        <button
                          type="submit"
                          className="rounded-full bg-[#302344] px-5 py-3 text-sm font-bold text-white hover:bg-[#49345f]"
                        >
                          Update password
                        </button>
                      </form>
                    </Panel>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>

      {/* TOAST NOTIFICATION */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#302344] px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {notice}
        </div>
      )}

      {/* ADD / EDIT FOOD MODAL */}
      {showFoodForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#21182c]/50 p-4">
          <form
            onSubmit={saveFood}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editing !== null ? "Edit food item" : "Add food item"}
              </h2>

              <button
                type="button"
                onClick={() => setShowFoodForm(false)}
                className="text-2xl text-[#898092]"
              >
                ×
              </button>
            </div>

            <label className="mb-4 block text-sm font-semibold">
              Food name
              <input
                required
                value={foodForm.name}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, name: e.target.value })
                }
                placeholder="e.g., Paneer Roll"
                className="mt-1.5 w-full rounded-xl border border-[#e9e3ef] px-4 py-2.5 font-normal outline-none focus:border-[#8753a5]"
              />
            </label>

            <div className="mb-4 grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold">
                Category
                <select
                  value={foodForm.category}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, category: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#e9e3ef] bg-white px-3 py-2.5 font-normal"
                >
                  <option>Breakfast</option>
                  <option>Meals</option>
                  <option>Snacks</option>
                  <option>Drinks</option>
                </select>
              </label>

              <label className="text-sm font-semibold">
                Price (₹)
                <input
                  required
                  min="1"
                  step="0.5"
                  type="number"
                  value={foodForm.price}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, price: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#e9e3ef] px-3 py-2.5 font-normal"
                />
              </label>
            </div>

            <label className="mb-4 block text-sm font-semibold">
              Description
              <textarea
                rows={2}
                value={foodForm.description}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, description: e.target.value })
                }
                placeholder="Short tasty description shown to students"
                className="mt-1.5 w-full rounded-xl border border-[#e9e3ef] px-4 py-2.5 font-normal outline-none focus:border-[#8753a5]"
              />
            </label>

            <label className="mb-4 block text-sm font-semibold">
              Food Image
              <select
                value={foodForm.imageKey}
                onChange={(e) =>
                  setFoodForm({ ...foodForm, imageKey: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-[#e9e3ef] bg-white px-3 py-2.5 font-normal"
              >
                {FOOD_IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="mb-4 flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={foodForm.available}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, available: e.target.checked })
                  }
                  className="accent-[#8753a5]"
                />
                Available for ordering
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={foodForm.special}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, special: e.target.checked })
                  }
                  className="accent-[#8753a5]"
                />
                Mark as Today's Special
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowFoodForm(false)}
                className="rounded-full border border-[#e9e3ef] px-5 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingFood}
                className="rounded-full bg-[#302344] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
              >
                {savingFood ? "Saving..." : "Save item"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
