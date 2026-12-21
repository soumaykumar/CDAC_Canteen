
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// INITIAL FOOD DATA
const initialFoods = [
  { id: 1, name: "Veg Thali", category: "Meals", price: 90, available: true, sold: 128 },
  { id: 2, name: "Rajma Chawal", category: "Meals", price: 70, available: true, sold: 96 },
  { id: 3, name: "Samosa", category: "Snacks", price: 20, available: true, sold: 210 },
  { id: 4, name: "Veg Sandwich", category: "Snacks", price: 50, available: false, sold: 74 },
  { id: 5, name: "Masala Chai", category: "Drinks", price: 20, available: true, sold: 186 }
];

// INITIAL ORDER DATA
const initialOrders = [
  { id: "CC-1048", student: "Aarav Sharma", item: "Veg Thali, Chai", total: 110, time: "10:42 AM", status: "Preparing" },
  { id: "CC-1047", student: "Priya Verma", item: "Samosa x 2, Coffee", total: 90, time: "10:35 AM", status: "Ready" },
  { id: "CC-1046", student: "Rohan Gupta", item: "Rajma Chawal", total: 70, time: "10:28 AM", status: "Completed" },
  { id: "CC-1045", student: "Neha Singh", item: "Sandwich, Chai", total: 70, time: "10:19 AM", status: "Cancelled" }
];

// SAMPLE STUDENT DATA
const students = [
  { id: "PGD24031", name: "Aarav Sharma", course: "PG Diploma", email: "aarav@example.com", orders: 18 },
  { id: "MCA24018", name: "Priya Verma", course: "MCA", email: "priya@example.com", orders: 12 },
  { id: "MBA24009", name: "Rohan Gupta", course: "MBA", email: "rohan@example.com", orders: 9 },
  { id: "PGD24044", name: "Neha Singh", course: "PG Diploma", email: "neha@example.com", orders: 15 }
];

// SIDEBAR NAVIGATION
const nav = [
  {
    section: "OVERVIEW",
    links: [
      ["dashboard", "▦", "Dashboard"],
      ["analytics", "▥", "Analytics"]
    ]
  },
  {
    section: "MANAGEMENT",
    links: [
      ["orders", "▤", "Orders"],
      ["menu", "♨", "Menu management"],
      ["students", "♙", "Students"]
    ]
  },
  {
    section: "SYSTEM",
    links: [
      ["settings", "⚙", "Settings"]
    ]
  }
];

const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

const statusStyle = {
  Preparing: "bg-amber-50 text-amber-700",
  Ready: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-rose-50 text-rose-700"
};

// SAFE LOCAL STORAGE READING
function getStoredData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

// REUSABLE PANEL
function Panel({ children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-[#e9e3ef] bg-white p-5 shadow-[0_4px_18px_rgba(48,35,68,0.035)] ${className}`}>
      {children}
    </section>
  );
}

// SECTION HEADING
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

// STATUS BADGE
function Badge({ children }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[children] || "bg-[#f3eef8] text-[#76518d]"}`}>
      {children}
    </span>
  );
}

// PAGE HEADING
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

// ORDERS TABLE
function OrdersTable({ orders, updateOrder }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
          <tr>
            {["Order ID", "Student", "Items", "Total", "Time", "Status", "Update"].map((x) => (
              <th key={x} className="px-3 py-3 font-semibold">{x}</th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-[#f0ecf4]">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-3 py-4 font-bold">{o.id}</td>
              <td className="px-3 py-4">{o.student}</td>
              <td className="px-3 py-4 text-[#898092]">{o.item}</td>
              <td className="px-3 py-4 font-semibold">{money(o.total)}</td>
              <td className="px-3 py-4 text-[#898092]">{o.time}</td>
              <td className="px-3 py-4">
                <Badge>{o.status}</Badge>
              </td>
              <td className="px-3 py-4">
                <select
                  value={o.status}
                  onChange={(e) => updateOrder(o.id, e.target.value)}
                  className="rounded-lg border border-[#e9e3ef] bg-white px-2 py-1.5 text-xs outline-none"
                >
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

export default function AdminDashboard() {
  const navigate = useNavigate();

  // ADMIN DETAILS
  const [admin, setAdmin] = useState(() =>
    getStoredData("adminUser", {
      name: "Administrator",
      email: "admin@campus.edu"
    })
  );

  // DASHBOARD STATES
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [foods, setFoods] = useState(() =>
    getStoredData("campusCraveAdminFoods", initialFoods)
  );

  const [orders, setOrders] = useState(() =>
    getStoredData("campusCraveAdminOrders", initialOrders)
  );

  const [foodQuery, setFoodQuery] = useState("");
  const [orderQuery, setOrderQuery] = useState("");
  const [studentQuery, setStudentQuery] = useState("");

  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const [foodForm, setFoodForm] = useState({
    name: "",
    category: "Meals",
    price: "",
    available: true
  });

  const [notice, setNotice] = useState("");

  const [settingsName, setSettingsName] = useState(admin.name || "Administrator");
  const [settingsEmail, setSettingsEmail] = useState(admin.email || "");

  // SAVE FOOD AND ORDER DATA
  useEffect(() => {
    localStorage.setItem("campusCraveAdminFoods", JSON.stringify(foods));
  }, [foods]);

  useEffect(() => {
    localStorage.setItem("campusCraveAdminOrders", JSON.stringify(orders));
  }, [orders]);

  // FILTER DATA
  const filteredFoods = useMemo(() => {
    return foods.filter((f) =>
      `${f.name} ${f.category}`.toLowerCase().includes(foodQuery.toLowerCase())
    );
  }, [foods, foodQuery]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) =>
      `${o.id} ${o.student}`.toLowerCase().includes(orderQuery.toLowerCase())
    );
  }, [orders, orderQuery]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) =>
      `${s.name} ${s.id} ${s.course}`.toLowerCase().includes(studentQuery.toLowerCase())
    );
  }, [studentQuery]);

  const title =
    nav.flatMap((g) => g.links).find((x) => x[0] === active)?.[2] ||
    "Dashboard";

  // NOTIFICATION
  const notify = (msg) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 2500);
  };

  // LOGOUT
  const logout = () => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("adminUser");
    navigate("/admin/login", { replace: true });
  };

  // ADD FOOD
  const addFood = () => {
    setEditing(null);

    setFoodForm({
      name: "",
      category: "Meals",
      price: "",
      available: true
    });

    setShowFoodForm(true);
  };

  // EDIT FOOD
  const editFood = (food) => {
    setEditing(food.id);

    setFoodForm({
      name: food.name,
      category: food.category,
      price: String(food.price),
      available: food.available
    });

    setShowFoodForm(true);
  };

  // SAVE FOOD
  const saveFood = (e) => {
    e.preventDefault();

    if (!foodForm.name.trim() || Number(foodForm.price) <= 0) {
      notify("Enter a valid food name and price");
      return;
    }

    if (editing !== null) {
      setFoods((old) =>
        old.map((f) =>
          f.id === editing
            ? {
                ...f,
                ...foodForm,
                price: Number(foodForm.price)
              }
            : f
        )
      );

      notify("Menu item updated successfully");
    } else {
      setFoods((old) => [
        ...old,
        {
          ...foodForm,
          id: Date.now(),
          price: Number(foodForm.price),
          sold: 0
        }
      ]);

      notify("Menu item added successfully");
    }

    setShowFoodForm(false);
    setEditing(null);
  };

  // DELETE FOOD
  const deleteFood = (id) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) {
      return;
    }

    setFoods((old) => old.filter((f) => f.id !== id));
    notify("Food item deleted");
  };

  // TOGGLE AVAILABILITY
  const toggleFood = (id) => {
    setFoods((old) =>
      old.map((f) =>
        f.id === id ? { ...f, available: !f.available } : f
      )
    );

    notify("Food availability updated");
  };

  // UPDATE ORDER
  const updateOrder = (id, status) => {
    setOrders((old) =>
      old.map((o) =>
        o.id === id ? { ...o, status } : o
      )
    );

    notify(`${id} updated to ${status}`);
  };

  // SAVE ADMIN PROFILE
  const saveProfile = (e) => {
    e.preventDefault();

    const next = {
      ...admin,
      name: settingsName.trim(),
      email: settingsEmail.trim()
    };

    setAdmin(next);
    sessionStorage.setItem("adminUser", JSON.stringify(next));

    notify("Admin profile updated");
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
          CDAC CANTEEN
          <span className="ml-auto">⌄</span>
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
                      <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] ${
                        active === id
                          ? "bg-white/15 text-white"
                          : "bg-[#f0eaf5] text-[#76518d]"
                      }`}>
                        {orders.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="rounded-2xl bg-gradient-to-br from-[#f4eff9] to-[#fdf0f5] p-4">
          <p className="text-sm font-bold">Need a hand?</p>
          <p className="mt-1 text-xs leading-5 text-[#81778d]">
            Visit the help centre for tips and support.
          </p>

          <button
            onClick={() => notify("Help centre will be available soon")}
            className="mt-3 text-xs font-bold text-[#8753a5]"
          >
            Open help centre ↗
          </button>
        </div>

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
            className="rounded-lg px-2 py-1 text-xs font-bold text-[#8753a5] hover:bg-[#f7f4fa]"
          >
            ↪
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-h-screen lg:pl-[270px]">

        {/* HEADER */}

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
            <span className="hidden text-xs text-[#958b9e] sm:block">
              CDAC Canteen
            </span>

            <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#e9e1f2] to-[#f7dfea] text-xs font-bold text-[#76518d]">
              {(admin.name || "A").slice(0, 2).toUpperCase()}
            </div>
          </div>

        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">

          {/* DASHBOARD */}

          {active === "dashboard" && (
            <>
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">

                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#8753a5]">
                    OVERVIEW
                  </p>

                  <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
                    Good morning, {admin.name?.split(" ")[0] || "Admin"}
                    <span className="text-[#b18ac9]"> ✦</span>
                  </h1>

                  <p className="mt-2 text-sm text-[#898092]">
                    Here’s what’s happening at your canteen today.
                  </p>
                </div>

                <span className="rounded-full border border-[#e6deed] bg-white px-4 py-2 text-xs font-semibold text-[#746b7e]">
                  ▦ &nbsp; Today
                </span>

              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {[
                  ["Total revenue", "₹ 12,840", "↗ 12.8% vs yesterday", "₹", "bg-[#f1eafa] text-[#8056a0]"],
                  ["Total orders", "184", "↗ 8.2% vs yesterday", "▤", "bg-[#fff0e6] text-[#c17b4a]"],
                  ["Active students", "1,248", "↗ 4.6% this month", "♙", "bg-[#eaf1ff] text-[#597bb6]"],
                  ["Avg. order value", "₹ 69.78", "↘ 2.1% vs yesterday", "◈", "bg-[#e9f5ed] text-[#528e68]"]
                ].map(([label, value, trend, icon, style]) => (
                  <Panel key={label}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-[#898092]">{label}</p>
                      <span className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${style}`}>
                        {icon}
                      </span>
                    </div>

                    <p className="mt-4 text-2xl font-bold tracking-tight">{value}</p>
                    <p className="mt-2 text-xs font-semibold text-emerald-600">{trend}</p>
                  </Panel>
                ))}

              </div>

              <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">

                <Panel>
                  <SectionTitle
                    title="Revenue overview"
                    subtitle="Track your canteen's earnings over time"
                  />

                  <div className="flex h-56 items-end gap-3 border-b border-l border-[#eee9f2] px-3 pb-2 pt-5">
                    {[38, 55, 43, 72, 60, 84, 68, 96, 75, 88, 70, 100].map((h, i) => (
                      <div key={i} className="group flex h-full flex-1 items-end">
                        <div
                          title={`${h}%`}
                          style={{ height: `${h}%` }}
                          className="w-full rounded-t-md bg-gradient-to-t from-[#8060b5] to-[#c8b3df] transition hover:opacity-75"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex justify-between text-[10px] text-[#a39aaa]">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </Panel>

                <Panel>
                  <SectionTitle
                    title="Popular items"
                    subtitle="Most ordered this week"
                  />

                  <div className="space-y-5">
                    {foods.slice().sort((a, b) => b.sold - a.sold).slice(0, 4).map((food, i) => (
                      <div key={food.id}>
                        <div className="mb-2 flex justify-between text-sm">
                          <div>
                            <span className="mr-2 text-[#b6a7c4]">0{i + 1}</span>
                            <strong>{food.name}</strong>
                          </div>
                          <span className="text-xs text-[#898092]">
                            {food.sold} orders
                          </span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-[#f0ecf4]">
                          <div
                            className="h-full rounded-full bg-[#9874b7]"
                            style={{ width: `${Math.min(100, food.sold / 2.2)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>

              </div>

              <Panel className="mt-5">
                <SectionTitle
                  title="Recent orders"
                  subtitle="Keep track of the latest canteen orders"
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
                  orders={orders.slice(0, 4)}
                  updateOrder={updateOrder}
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
                subtitle="View and manage student food orders."
              />

              <div className="mb-5 grid gap-3 sm:grid-cols-4">
                {[
                  ["All orders", orders.length],
                  ["Preparing", orders.filter(o => o.status === "Preparing").length],
                  ["Ready", orders.filter(o => o.status === "Ready").length],
                  ["Completed", orders.filter(o => o.status === "Completed").length]
                ].map(([k, v]) => (
                  <Panel key={k}>
                    <p className="text-xs text-[#898092]">{k}</p>
                    <p className="mt-2 text-2xl font-bold">{v}</p>
                  </Panel>
                ))}
              </div>

              <Panel>
                <SectionTitle
                  title="All orders"
                  subtitle="Recent transactions from your canteen"
                />

                <input
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search order ID or student..."
                  className="mb-4 w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                />

                <OrdersTable
                  orders={filteredOrders}
                  updateOrder={updateOrder}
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
                subtitle="Add food items, update prices and control availability."
                action={
                  <button
                    onClick={addFood}
                    className="rounded-full bg-[#302344] px-5 py-3 text-sm font-bold text-white hover:bg-[#49345f]"
                  >
                    ＋ Add food item
                  </button>
                }
              />

              <Panel>
                <SectionTitle
                  title="Food items"
                  subtitle={`${foods.length} items in your menu`}
                />

                <input
                  value={foodQuery}
                  onChange={(e) => setFoodQuery(e.target.value)}
                  placeholder="Search food items..."
                  className="mb-4 w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                />

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
                      <tr>
                        {["Food item", "Category", "Price", "Availability", "Actions"].map(x => (
                          <th key={x} className="px-4 py-3 font-semibold">{x}</th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#f0ecf4]">
                      {filteredFoods.map(f => (
                        <tr key={f.id}>
                          <td className="px-4 py-4 font-semibold">{f.name}</td>
                          <td className="px-4 py-4 text-[#898092]">{f.category}</td>
                          <td className="px-4 py-4">{money(f.price)}</td>

                          <td className="px-4 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              f.available
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}>
                              {f.available ? "Available" : "Unavailable"}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex gap-3">
                              <button
                                onClick={() => editFood(f)}
                                className="text-xs font-bold text-[#8753a5]"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => deleteFood(f.id)}
                                className="text-xs font-bold text-rose-600"
                              >
                                Delete
                              </button>

                              <button
                                onClick={() => toggleFood(f.id)}
                                className="text-xs font-bold text-[#746b7e]"
                              >
                                Toggle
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
                subtitle="View the students registered with Campus Crave."
              />

              <Panel>
                <SectionTitle
                  title="Student directory"
                  subtitle={`${students.length} sample student records`}
                />

                <input
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="Search name, ID or course..."
                  className="mb-4 w-full max-w-sm rounded-xl border border-[#e9e3ef] px-4 py-2.5 text-sm outline-none focus:border-[#8753a5]"
                />

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-[#faf8fc] text-xs uppercase tracking-wide text-[#958b9e]">
                      <tr>
                        {["Student", "Student ID", "Course", "Email", "Orders"].map(x => (
                          <th key={x} className="px-4 py-3">{x}</th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#f0ecf4]">
                      {filteredStudents.map(s => (
                        <tr key={s.id}>
                          <td className="px-4 py-4 font-semibold">{s.name}</td>
                          <td className="px-4 py-4">{s.id}</td>
                          <td className="px-4 py-4">{s.course}</td>
                          <td className="px-4 py-4 text-[#898092]">{s.email}</td>
                          <td className="px-4 py-4">{s.orders}</td>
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

          {/* ANALYTICS */}

          {active === "analytics" && (
            <>
              <PageHeading
                eyebrow="OVERVIEW"
                title="Analytics"
                subtitle="A snapshot of canteen performance (sample figures)."
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <Panel>
                  <p className="text-sm text-[#898092]">Gross revenue</p>
                  <p className="mt-2 text-3xl font-bold">₹12,840</p>
                  <p className="mt-2 text-xs text-emerald-600">
                    +12.8% from previous period
                  </p>
                </Panel>

                <Panel>
                  <p className="text-sm text-[#898092]">Orders completed</p>
                  <p className="mt-2 text-3xl font-bold">146</p>
                  <p className="mt-2 text-xs text-emerald-600">
                    +8.2% from previous period
                  </p>
                </Panel>

                <Panel>
                  <p className="text-sm text-[#898092]">Average order value</p>
                  <p className="mt-2 text-3xl font-bold">₹69.78</p>
                  <p className="mt-2 text-xs text-[#898092]">
                    Sample calculation
                  </p>
                </Panel>
              </div>

              <Panel className="mt-5">
                <SectionTitle
                  title="Top selling menu items"
                  subtitle="Based on sample order counts"
                />

                {foods.slice().sort((a, b) => b.sold - a.sold).map(f => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between border-b border-[#f0ecf4] py-4 last:border-0"
                  >
                    <span className="font-semibold">{f.name}</span>
                    <span className="text-sm text-[#898092]">{f.sold} sold</span>
                  </div>
                ))}
              </Panel>
            </>
          )}

          {/* SETTINGS */}

          {active === "settings" && (
            <>
              <PageHeading
                eyebrow="SYSTEM"
                title="Settings"
                subtitle="Manage your administrator profile and session."
              />

              <Panel className="max-w-2xl">
                <SectionTitle
                  title="Administrator profile"
                  subtitle="Update your administrator details."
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

                <div className="mt-7 border-t border-[#eee9f2] pt-5">
                  <p className="text-sm font-bold">Sign out</p>

                  <p className="mt-1 text-sm text-[#898092]">
                    End your current administrator session on this browser.
                  </p>

                  <button
                    onClick={logout}
                    className="mt-3 rounded-full border border-rose-200 px-5 py-2.5 text-sm font-bold text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </button>
                </div>
              </Panel>
            </>
          )}

        </div>
      </main>

      {/* NOTIFICATION */}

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
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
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
                className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-4 py-3 font-normal outline-none focus:border-[#8753a5]"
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
                  className="mt-2 w-full rounded-xl border border-[#e9e3ef] bg-white px-3 py-3 font-normal"
                >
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
                  type="number"
                  value={foodForm.price}
                  onChange={(e) =>
                    setFoodForm({ ...foodForm, price: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-[#e9e3ef] px-3 py-3 font-normal"
                />
              </label>

            </div>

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
                className="rounded-full bg-[#302344] px-5 py-2.5 text-sm font-bold text-white"
              >
                Save item
              </button>

            </div>

          </form>
        </div>
      )}

    </div>
  );
}
