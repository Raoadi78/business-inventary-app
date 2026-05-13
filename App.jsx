import { useState } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const CATEGORIES = ["Combo", "Tuffun", "Screen", "Battery", "Charging Port", "Back Cover", "Speaker", "Camera", "Other"];
const CAT_ICON = { Combo:"🔧", Tuffun:"🛡️", Screen:"📺", Battery:"🔋", "Charging Port":"⚡", "Back Cover":"🔲", Speaker:"🔊", Camera:"📷", Other:"📦" };
const STATUS_STYLE = {
  "In Stock":     { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  "Low Stock":    { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
  "Out of Stock": { bg: "#fee2e2", text: "#991b1b", dot: "#ef4444" },
};

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const SEED_PRODUCTS = [
  { id: 1, name: "iPhone 14 Combo", category: "Combo", price: 45, cost: 30, stock: 10, status: "In Stock", model: "iPhone 14", description: "Screen + battery combo", supplier: "Ali Traders", compatibility: ["iPhone 14", "iPhone 14 Plus"], barcode: "IP14CB001" },
  { id: 2, name: "Samsung A54 Tuffun", category: "Tuffun", price: 8.5, cost: 4, stock: 3, status: "Low Stock", model: "Samsung A54", description: "Tempered glass", supplier: "Mobile Hub", compatibility: ["Samsung A54", "Samsung A54s"], barcode: "SA54TF002" },
  { id: 3, name: "Redmi Note 12 Battery", category: "Battery", price: 12, cost: 7, stock: 0, status: "Out of Stock", model: "Redmi Note 12", description: "5000mAh original", supplier: "Ali Traders", compatibility: ["Redmi Note 12", "Redmi Note 12 Pro"], barcode: "RN12BT003" },
  { id: 4, name: "iPhone 13 Back Cover", category: "Back Cover", price: 6, cost: 3, stock: 20, status: "In Stock", model: "iPhone 13", description: "OEM quality back glass", supplier: "Tech Supply Co", compatibility: ["iPhone 13"], barcode: "IP13BC004" },
];
const SEED_SUPPLIERS = [
  { id: 1, name: "Ali Traders", phone: "9876543210", address: "Nehru Market, Delhi", outstanding: 2500, history: [{ date: "2024-01-10", item: "iPhone combos x5", amount: 1500 }] },
  { id: 2, name: "Mobile Hub", phone: "9123456789", address: "SP Road, Bangalore", outstanding: 0, history: [{ date: "2024-01-15", item: "Tuffuns x20", amount: 800 }] },
  { id: 3, name: "Tech Supply Co", phone: "9988776655", address: "Fancy Bazaar, Guwahati", outstanding: 1200, history: [] },
];
const SEED_CUSTOMERS = [
  { id: 1, name: "Mohan Repairs", phone: "9001122334", type: "Technician", credit: 500, history: [{ date: "2024-01-12", item: "iPhone 14 Combo", qty: 2, amount: 80 }], specialRate: true },
  { id: 2, name: "Quick Fix Shop", phone: "9445566778", type: "Repair Shop", credit: 0, history: [], specialRate: false },
];
const SEED_SALES = [
  { id: 1, date: "2024-01-20", product: "iPhone 14 Combo", qty: 2, price: 45, total: 90, cost: 60, profit: 30, customer: "Mohan Repairs", paid: true },
  { id: 2, date: "2024-01-21", product: "Samsung A54 Tuffun", qty: 5, price: 8.5, total: 42.5, cost: 20, profit: 22.5, customer: "Walk-in", paid: false },
];
const SEED_STAFF = [
  { id: 1, name: "Owner / Admin", role: "Admin", phone: "9000000001" },
  { id: 2, name: "Rahul", role: "Sales Staff", phone: "9000000002" },
  { id: 3, name: "Priya", role: "Inventory Staff", phone: "9000000003" },
];

let nextPid = 5, nextSid = 3, nextCid = 3, nextSupId = 4, nextDid = 1;
const todayStr = () => new Date().toISOString().split("T")[0];
const getStatus = (s) => s === 0 ? "Out of Stock" : s <= 5 ? "Low Stock" : "In Stock";

// ─── UI HELPERS ───────────────────────────────────────────────────────────────
const inputStyle = { width: "100%", background: "#0a0a15", border: "1px solid #2d2d44", borderRadius: 9, padding: "10px 13px", fontSize: 13, color: "#f5f5f5", boxSizing: "border-box", outline: "none" };

function Badge({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE["Out of Stock"];
  return (
    <span style={{ background: s.bg, color: s.text, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, display: "inline-block" }} />{status}
    </span>
  );
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "12px 8px", textAlign: "center", border: "1px solid rgba(255,255,255,0.07)", flex: 1 }}>
      <div style={{ fontSize: 20, fontWeight: 900, color: color || "#60a5fa" }}>{value}</div>
      <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Card({ children, onClick, style = {} }) {
  return (
    <div onClick={onClick} style={{ background: "#0d0d1f", border: "1px solid #1a2a4a", borderRadius: 13, padding: "13px 14px", marginBottom: 10, cursor: onClick ? "pointer" : "default", ...style }}>
      {children}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={onClose}>
      <div style={{ background: "#131320", borderRadius: "20px 20px 0 0", padding: 22, width: "100%", boxSizing: "border-box", maxHeight: "92vh", overflowY: "auto", border: "1px solid #1e3a5f" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "#1e1e2e", border: "none", color: "#94a3b8", borderRadius: 8, padding: "5px 10px", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FInput({ label, ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      {label && <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 5 }}>{label}</label>}
      <input {...props} style={inputStyle} />
    </div>
  );
}

function FSelect({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      {label && <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 5 }}>{label}</label>}
      <select {...props} style={inputStyle}>{children}</select>
    </div>
  );
}

function Btn({ children, color = "#3b82f6", full, style = {}, ...props }) {
  return (
    <button {...props} style={{ background: `linear-gradient(135deg,${color},${color}bb)`, color: "#fff", border: "none", borderRadius: 10, padding: "11px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer", width: full ? "100%" : "auto", ...style }}>
      {children}
    </button>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [suppliers, setSuppliers] = useState(SEED_SUPPLIERS);
  const [customers, setCustomers] = useState(SEED_CUSTOMERS);
  const [sales, setSales] = useState(SEED_SALES);
  const [damaged, setDamaged] = useState([]);
  const [staff, setStaff] = useState(SEED_STAFF);
  const [attendance, setAttendance] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const audit = (msg) => setAuditLog(p => [{ id: Date.now(), time: new Date().toLocaleString("en-IN"), msg }, ...p]);

  const saveProduct = (form, editId) => {
    const p = { ...form, price: parseFloat(form.price) || 0, cost: parseFloat(form.cost) || 0, stock: parseInt(form.stock) || 0, compatibility: form.compat ? form.compat.split(",").map(s => s.trim()) : [] };
    p.status = getStatus(p.stock);
    if (editId) { setProducts(prev => prev.map(x => x.id === editId ? { ...x, ...p } : x)); audit("Edited: " + p.name); }
    else { setProducts(prev => [...prev, { id: nextPid++, ...p }]); audit("Added: " + p.name); }
    setModal(null);
  };

  const deleteProduct = (id, name) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    audit("Deleted: " + name);
    setModal(null);
  };

  const recordSale = (form) => {
    const product = products.find(p => p.id === parseInt(form.productId));
    if (!product) return;
    const qty = parseInt(form.qty) || 1;
    const price = parseFloat(form.price) || product.price;
    const total = qty * price;
    const profit = total - qty * product.cost;
    setSales(prev => [{ id: nextSid++, date: todayStr(), product: product.name, qty, price, total, cost: qty * product.cost, profit, customer: form.customer || "Walk-in", paid: form.paid === "true" }, ...prev]);
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, stock: Math.max(0, p.stock - qty), status: getStatus(Math.max(0, p.stock - qty)) } : p));
    audit("Sale: " + product.name + " x" + qty);
    setModal(null);
  };

  const filteredProducts = products.filter(p => {
    const q = search.toLowerCase();
    const match = !q || p.name.toLowerCase().includes(q) || p.model.toLowerCase().includes(q) || (p.compatibility || []).some(c => c.toLowerCase().includes(q)) || (p.barcode || "").toLowerCase().includes(q);
    return match && (filterCat === "All" || p.category === filterCat);
  });

  const todaySales = sales.filter(s => s.date === todayStr());
  const todayRevenue = todaySales.reduce((a, s) => a + s.total, 0);
  const todayProfit = todaySales.reduce((a, s) => a + s.profit, 0);
  const pendingTotal = sales.filter(s => !s.paid).reduce((a, s) => a + s.total, 0);
  const lowStock = products.filter(p => p.status !== "In Stock");

  const TABS = [
    { id: "dashboard", icon: "📊", label: "Home" },
    { id: "inventory", icon: "📦", label: "Parts" },
    { id: "sales", icon: "🛒", label: "Sales" },
    { id: "reports", icon: "📈", label: "Reports" },
    { id: "customers", icon: "👥", label: "Customers" },
    { id: "suppliers", icon: "🏭", label: "Suppliers" },
    { id: "damaged", icon: "⚠️", label: "Damaged" },
    { id: "staff", icon: "👤", label: "Staff" },
    { id: "audit", icon: "📋", label: "Audit" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#080812", color: "#f0f0f0", fontFamily: "'Segoe UI', sans-serif", paddingBottom: 80 }}>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg,#0d0d1f,#0a1628,#0d1f3c)", padding: "14px 18px", borderBottom: "1px solid #1a2a4a", position: "sticky", top: 0, zIndex: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 26 }}>📱</span>
          <div>
            <div style={{ fontWeight: 900, fontSize: 17 }}>MobileParts Pro</div>
            <div style={{ fontSize: 11, color: "#60a5fa" }}>Shop Management</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "14px 14px 0" }}>

        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              <StatBox label="Today Sales" value={"₹" + todayRevenue.toFixed(0)} color="#22c55e" />
              <StatBox label="Today Profit" value={"₹" + todayProfit.toFixed(0)} color="#f59e0b" />
              <StatBox label="Pending" value={"₹" + pendingTotal.toFixed(0)} color="#ef4444" />
              <StatBox label="Low/Out" value={lowStock.length} color="#fb923c" />
            </div>
            {lowStock.length > 0 && (
              <Card style={{ background: "#1a0a0a", border: "1px solid #7f1d1d", marginBottom: 14 }}>
                <div style={{ color: "#ef4444", fontWeight: 800, fontSize: 13, marginBottom: 8 }}>⚠️ Stock Alerts</div>
                {lowStock.map(p => (
                  <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: "1px solid #2d1515" }}>
                    <span style={{ fontSize: 13 }}>{p.name}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>Qty: {p.stock}</span>
                      <Badge status={p.status} />
                    </div>
                  </div>
                ))}
              </Card>
            )}
            <Card>
              <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 10, color: "#60a5fa" }}>🛒 Recent Sales</div>
              {sales.slice(0, 5).map(s => (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #1a2a4a", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{s.product}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>{s.customer} · {s.date}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#22c55e" }}>₹{s.total}</div>
                    {!s.paid && <div style={{ fontSize: 10, color: "#ef4444" }}>Unpaid</div>}
                  </div>
                </div>
              ))}
            </Card>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <StatBox label="Total Parts" value={products.length} />
              <StatBox label="In Stock" value={products.filter(p => p.status === "In Stock").length} color="#22c55e" />
              <StatBox label="Out of Stock" value={products.filter(p => p.status === "Out of Stock").length} color="#ef4444" />
            </div>
          </div>
        )}

        {/* INVENTORY */}
        {tab === "inventory" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <input placeholder="🔍 Name, model, barcode, fits..." value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
              <Btn onClick={() => setModal("addProduct")} style={{ padding: "10px 14px", whiteSpace: "nowrap" }}>+ Add</Btn>
            </div>
            <div style={{ display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", marginBottom: 12 }}>
              {["All", ...CATEGORIES].map(c => (
                <button key={c} onClick={() => setFilterCat(c)} style={{ background: filterCat === c ? "#3b82f6" : "#0d0d1f", color: filterCat === c ? "#fff" : "#94a3b8", border: "1px solid " + (filterCat === c ? "#3b82f6" : "#1a2a4a"), borderRadius: 20, padding: "5px 13px", fontSize: 11, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>{c}</button>
              ))}
            </div>
            {filteredProducts.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#4b5563" }}><div style={{ fontSize: 40 }}>📦</div><p>No products found</p></div>}
            {filteredProducts.map(p => (
              <Card key={p.id} onClick={() => setModal({ type: "viewProduct", product: p })}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 11, background: "#131328", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{CAT_ICON[p.category] || "📦"}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{p.model} · {p.category}</div>
                    {p.compatibility?.length > 0 && <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>Fits: {p.compatibility.slice(0, 2).join(", ")}{p.compatibility.length > 2 ? "..." : ""}</div>}
                    <div style={{ display: "flex", gap: 6, marginTop: 5, alignItems: "center" }}>
                      <Badge status={p.status} />
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>Qty: {p.stock}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: "#60a5fa" }}>₹{p.price}</div>
                    <div style={{ fontSize: 10, color: "#22c55e", marginTop: 2 }}>Cost: ₹{p.cost}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* SALES */}
        {tab === "sales" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Sales Records</div>
              <Btn onClick={() => setModal("addSale")}>+ New Sale</Btn>
            </div>
            {sales.map(s => (
              <Card key={s.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{s.product}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.customer} · {s.date}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>Qty: {s.qty} × ₹{s.price}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 16, fontWeight: 900, color: "#22c55e" }}>₹{s.total}</div>
                    <div style={{ fontSize: 11, color: "#f59e0b" }}>Profit: ₹{s.profit.toFixed(1)}</div>
                    <span style={{ background: s.paid ? "#dcfce7" : "#fee2e2", color: s.paid ? "#166534" : "#991b1b", borderRadius: 20, padding: "2px 8px", fontSize: 10, fontWeight: 700 }}>{s.paid ? "✓ Paid" : "Pending"}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => setModal({ type: "printBill", sale: s })} style={{ flex: 1, background: "#0d1a35", color: "#60a5fa", border: "1px solid #1e3a6a", borderRadius: 8, padding: "7px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>🖨️ Print Bill</button>
                  <button onClick={() => setModal({ type: "shareBill", sale: s })} style={{ flex: 1, background: "#0a2010", color: "#22c55e", border: "1px solid #166534", borderRadius: 8, padding: "7px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>📤 Share</button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* REPORTS */}
        {tab === "reports" && <ReportsTab sales={sales} />}

        {/* CUSTOMERS */}
        {tab === "customers" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Customer Ledger</div>
              <Btn onClick={() => setModal("addCustomer")}>+ Add</Btn>
            </div>
            {customers.map(c => (
              <Card key={c.id} onClick={() => setModal({ type: "viewCustomer", customer: c })}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>👤 {c.name}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>📞 {c.phone} · {c.type}</div>
                    {c.specialRate && <span style={{ background: "#1a2040", color: "#60a5fa", fontSize: 10, borderRadius: 20, padding: "2px 8px", fontWeight: 700, marginTop: 4, display: "inline-block" }}>⭐ Special Rate</span>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: c.credit > 0 ? "#ef4444" : "#22c55e" }}>{c.credit > 0 ? "Udhaar ₹" + c.credit : "✓ Clear"}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{c.history.length} purchases</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* SUPPLIERS */}
        {tab === "suppliers" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Suppliers</div>
              <Btn onClick={() => setModal("addSupplier")}>+ Add</Btn>
            </div>
            {suppliers.map(s => (
              <Card key={s.id} onClick={() => setModal({ type: "viewSupplier", supplier: s })}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>🏭 {s.name}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>📞 {s.phone}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>📍 {s.address}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: s.outstanding > 0 ? "#ef4444" : "#22c55e" }}>{s.outstanding > 0 ? "₹" + s.outstanding + " Due" : "✓ Clear"}</div>
                    <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{s.history.length} orders</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* DAMAGED */}
        {tab === "damaged" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Damaged / Returns</div>
              <Btn color="#f59e0b" onClick={() => setModal("addDamaged")}>+ Mark</Btn>
            </div>
            {damaged.length === 0 && <div style={{ textAlign: "center", padding: 50, color: "#4b5563" }}><div style={{ fontSize: 40 }}>✅</div><p>No damaged items</p></div>}
            {damaged.map(d => (
              <Card key={d.id} style={{ background: "#1a0e00", border: "1px solid #78350f" }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>⚠️ {d.product}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>Reason: {d.reason}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{d.date} · Qty: {d.qty}</div>
              </Card>
            ))}
          </div>
        )}

        {/* STAFF */}
        {tab === "staff" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Staff</div>
              <Btn onClick={() => setModal("addStaff")}>+ Add</Btn>
            </div>
            {staff.map(u => {
              const att = attendance.find(a => a.staffId === u.id && a.date === todayStr());
              return (
                <Card key={u.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>👤 {u.name}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{u.role} · {u.phone}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      {att ? (
                        <div>
                          <div style={{ fontSize: 11, color: "#22c55e" }}>✓ In: {att.checkIn}</div>
                          {att.checkOut
                            ? <div style={{ fontSize: 11, color: "#f59e0b" }}>Out: {att.checkOut}</div>
                            : <button onClick={() => setAttendance(prev => prev.map(a => a.staffId === u.id && a.date === todayStr() ? { ...a, checkOut: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) } : a))}
                                style={{ background: "#1a1a30", color: "#f59e0b", border: "1px solid #f59e0b", borderRadius: 8, padding: "4px 10px", fontSize: 11, cursor: "pointer", marginTop: 4 }}>Check Out</button>
                          }
                        </div>
                      ) : (
                        <button onClick={() => setAttendance(prev => [...prev, { staffId: u.id, name: u.name, date: todayStr(), checkIn: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }), checkOut: null }])}
                          style={{ background: "#0a2010", color: "#22c55e", border: "1px solid #166534", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>Check In</button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
            {attendance.length > 0 && (
              <Card style={{ marginTop: 4 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "#60a5fa" }}>📅 Today's Attendance</div>
                {attendance.map((a, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #1a2a4a", fontSize: 12 }}>
                    <span>{a.name}</span>
                    <span style={{ color: "#94a3b8" }}>In: {a.checkIn}{a.checkOut ? " · Out: " + a.checkOut : " · Active"}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
        )}

        {/* AUDIT */}
        {tab === "audit" && (
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 14 }}>📋 Audit Log</div>
            {auditLog.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#4b5563" }}><div style={{ fontSize: 40 }}>📋</div><p>No actions logged yet</p></div>}
            {auditLog.map(a => (
              <Card key={a.id}>
                <div style={{ fontSize: 13 }}>{a.msg}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 3 }}>{a.time}</div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* BOTTOM NAV */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#0a0a18", borderTop: "1px solid #1a2a4a", display: "flex", zIndex: 50, overflowX: "auto" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: "1 0 auto", background: "none", border: "none", color: tab === t.id ? "#60a5fa" : "#475569", padding: "7px 4px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 52 }}>
            <span style={{ fontSize: 18 }}>{t.icon}</span>
            <span style={{ fontSize: 9, fontWeight: tab === t.id ? 700 : 400 }}>{t.label}</span>
          </button>
        ))}
      </div>

      {/* MODALS */}
      {modal === "addProduct" && <ProductForm onSave={saveProduct} onClose={() => setModal(null)} />}
      {modal?.type === "viewProduct" && <ProductView p={modal.product} onEdit={p => setModal({ type: "editProduct", product: p })} onDelete={deleteProduct} onClose={() => setModal(null)} />}
      {modal?.type === "editProduct" && <ProductForm product={modal.product} onSave={saveProduct} onClose={() => setModal(null)} />}

      {modal === "addSale" && (
        <Modal title="New Sale" onClose={() => setModal(null)}>
          <SaleForm products={products} onSave={recordSale} />
        </Modal>
      )}

      {modal?.type === "printBill" && <BillModal sale={modal.sale} onClose={() => setModal(null)} mode="print" />}
      {modal?.type === "shareBill" && <BillModal sale={modal.sale} onClose={() => setModal(null)} mode="share" />}

      {modal === "addCustomer" && (
        <Modal title="Add Customer" onClose={() => setModal(null)}>
          <AddCustomerForm onSave={f => { setCustomers(p => [...p, { id: nextCid++, ...f, credit: 0, history: [], specialRate: f.specialRate === "true" }]); audit("Added customer: " + f.name); setModal(null); }} />
        </Modal>
      )}

      {modal?.type === "viewCustomer" && (
        <Modal title={modal.customer.name} onClose={() => setModal(null)}>
          <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>📞 {modal.customer.phone} · {modal.customer.type}</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <StatBox label="Udhaar" value={"₹" + modal.customer.credit} color={modal.customer.credit > 0 ? "#ef4444" : "#22c55e"} />
            <StatBox label="Purchases" value={modal.customer.history.length} />
          </div>
          {modal.customer.specialRate && <div style={{ background: "#0d1a35", border: "1px solid #1e3a6a", borderRadius: 10, padding: 10, marginBottom: 14, color: "#60a5fa", fontSize: 13 }}>⭐ Special pricing enabled</div>}
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Purchase History</div>
          {modal.customer.history.length === 0 && <div style={{ fontSize: 12, color: "#4b5563" }}>No purchases yet</div>}
          {modal.customer.history.map((h, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a2a4a", fontSize: 13 }}>
              <div><div>{h.item}</div><div style={{ fontSize: 11, color: "#64748b" }}>{h.date} · Qty: {h.qty}</div></div>
              <div style={{ color: "#22c55e", fontWeight: 700 }}>₹{h.amount}</div>
            </div>
          ))}
        </Modal>
      )}

      {modal === "addSupplier" && (
        <Modal title="Add Supplier" onClose={() => setModal(null)}>
          <AddSupplierForm onSave={f => { setSuppliers(p => [...p, { id: nextSupId++, ...f, outstanding: 0, history: [] }]); audit("Added supplier: " + f.name); setModal(null); }} />
        </Modal>
      )}

      {modal?.type === "viewSupplier" && (
        <Modal title={modal.supplier.name} onClose={() => setModal(null)}>
          <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>📞 {modal.supplier.phone}<br />📍 {modal.supplier.address}</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <StatBox label="Outstanding" value={"₹" + modal.supplier.outstanding} color={modal.supplier.outstanding > 0 ? "#ef4444" : "#22c55e"} />
            <StatBox label="Orders" value={modal.supplier.history.length} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Purchase History</div>
          {modal.supplier.history.length === 0 && <div style={{ fontSize: 12, color: "#4b5563" }}>No records</div>}
          {modal.supplier.history.map((h, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a2a4a", fontSize: 13 }}>
              <div><div>{h.item}</div><div style={{ fontSize: 11, color: "#64748b" }}>{h.date}</div></div>
              <div style={{ color: "#f59e0b", fontWeight: 700 }}>₹{h.amount}</div>
            </div>
          ))}
        </Modal>
      )}

      {modal === "addDamaged" && (
        <Modal title="Mark Damaged / Return" onClose={() => setModal(null)}>
          <AddDamagedForm products={products} onSave={f => {
            const qty = parseInt(f.qty) || 1;
            setDamaged(p => [{ id: nextDid++, ...f, qty, date: todayStr() }, ...p]);
            setProducts(prev => prev.map(p => p.name === f.product ? { ...p, stock: Math.max(0, p.stock - qty), status: getStatus(Math.max(0, p.stock - qty)) } : p));
            audit("Damaged: " + f.product + " x" + qty);
            setModal(null);
          }} />
        </Modal>
      )}

      {modal === "addStaff" && (
        <Modal title="Add Staff Member" onClose={() => setModal(null)}>
          <AddStaffForm onSave={f => { setStaff(p => [...p, { id: Date.now(), ...f }]); audit("Added staff: " + f.name); setModal(null); }} />
        </Modal>
      )}
    </div>
  );
}

// ─── FORMS ───────────────────────────────────────────────────────────────────
function ProductForm({ product, onSave, onClose }) {
  const [f, setF] = useState({ name: product?.name || "", model: product?.model || "", category: product?.category || "Combo", price: product?.price || "", cost: product?.cost || "", stock: product?.stock || "", description: product?.description || "", supplier: product?.supplier || "", compat: (product?.compatibility || []).join(", "), barcode: product?.barcode || "" });
  const u = (k, v) => setF(p => ({ ...p, [k]: v }));
  return (
    <Modal title={product ? "Edit Product" : "Add New Part"} onClose={onClose}>
      <FInput label="Product Name" value={f.name} onChange={e => u("name", e.target.value)} placeholder="e.g. iPhone 14 Combo" />
      <FInput label="Model" value={f.model} onChange={e => u("model", e.target.value)} placeholder="e.g. iPhone 14" />
      <FSelect label="Category" value={f.category} onChange={e => u("category", e.target.value)}>
        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
      </FSelect>
      <FInput label="Selling Price (₹)" type="number" value={f.price} onChange={e => u("price", e.target.value)} placeholder="0.00" />
      <FInput label="Cost Price (₹)" type="number" value={f.cost} onChange={e => u("cost", e.target.value)} placeholder="0.00" />
      <FInput label="Stock Quantity" type="number" value={f.stock} onChange={e => u("stock", e.target.value)} placeholder="0" />
      <FInput label="Supplier" value={f.supplier} onChange={e => u("supplier", e.target.value)} placeholder="Supplier name" />
      <FInput label="Barcode / SKU" value={f.barcode} onChange={e => u("barcode", e.target.value)} placeholder="Barcode" />
      <FInput label="Compatible Models (comma separated)" value={f.compat} onChange={e => u("compat", e.target.value)} placeholder="iPhone 14, iPhone 14 Plus" />
      <FInput label="Description" value={f.description} onChange={e => u("description", e.target.value)} placeholder="Optional" />
      <Btn full onClick={() => onSave(f, product?.id)} style={{ padding: 13, marginTop: 4 }}>{product ? "Save Changes" : "Add Product"}</Btn>
    </Modal>
  );
}

function ProductView({ p, onEdit, onDelete, onClose }) {
  const [confirmDel, setConfirmDel] = useState(false);
  return (
    <Modal title={p.name} onClose={onClose}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <StatBox label="Price" value={"₹" + p.price} color="#60a5fa" />
        <StatBox label="Stock" value={p.stock} />
        <StatBox label="Cost" value={"₹" + p.cost} color="#f59e0b" />
        <StatBox label="Margin" value={"₹" + (p.price - p.cost).toFixed(1)} color="#22c55e" />
      </div>
      <div style={{ background: "#060610", borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Badge status={p.status} />
        <div style={{ marginTop: 8, fontSize: 12, color: "#94a3b8" }}>📦 {p.model} · {p.category}</div>
        {p.supplier && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>🏭 {p.supplier}</div>}
        {p.barcode && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>🔖 {p.barcode}</div>}
        {p.description && <div style={{ fontSize: 12, color: "#cbd5e1", marginTop: 6 }}>{p.description}</div>}
      </div>
      {p.compatibility?.length > 0 && (
        <div style={{ background: "#060610", borderRadius: 10, padding: 12, marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6 }}>📱 Compatible With:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {p.compatibility.map(c => <span key={c} style={{ background: "#0d1a35", color: "#93c5fd", borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>{c}</span>)}
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <Btn onClick={() => onEdit(p)} style={{ flex: 1, padding: 12 }}>✏️ Edit</Btn>
        {!confirmDel
          ? <Btn color="#ef4444" onClick={() => setConfirmDel(true)} style={{ flex: 1, padding: 12 }}>🗑️ Delete</Btn>
          : <>
              <Btn color="#6b7280" onClick={() => setConfirmDel(false)} style={{ flex: 1, padding: 12 }}>Cancel</Btn>
              <Btn color="#ef4444" onClick={() => onDelete(p.id, p.name)} style={{ flex: 1, padding: 12 }}>Confirm</Btn>
            </>
        }
      </div>
    </Modal>
  );
}

function SaleForm({ products, onSave }) {
  const [f, setF] = useState({ productId: String(products[0]?.id || ""), qty: "1", price: String(products[0]?.price || ""), customer: "Walk-in", paid: "true" });
  const selected = products.find(p => p.id === parseInt(f.productId));
  return (
    <div>
      <FSelect label="Product" value={f.productId} onChange={e => { const pr = products.find(p => p.id === parseInt(e.target.value)); setF(p => ({ ...p, productId: e.target.value, price: String(pr?.price || "") })); }}>
        {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
      </FSelect>
      <FInput label="Quantity" type="number" value={f.qty} onChange={e => setF(p => ({ ...p, qty: e.target.value }))} />
      <FInput label="Price (₹)" type="number" value={f.price} onChange={e => setF(p => ({ ...p, price: e.target.value }))} />
      <FInput label="Customer" value={f.customer} onChange={e => setF(p => ({ ...p, customer: e.target.value }))} placeholder="Walk-in or name" />
      <FSelect label="Payment" value={f.paid} onChange={e => setF(p => ({ ...p, paid: e.target.value }))}>
        <option value="true">Paid</option>
        <option value="false">Pending / Udhaar</option>
      </FSelect>
      {selected && f.qty && f.price && (
        <div style={{ background: "#060610", borderRadius: 10, padding: 12, marginBottom: 12, display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span style={{ color: "#94a3b8" }}>Total</span>
          <span style={{ color: "#22c55e", fontWeight: 800 }}>₹{(parseFloat(f.price) * parseInt(f.qty)).toFixed(2)}</span>
        </div>
      )}
      <Btn full onClick={() => onSave(f)} style={{ padding: 13 }}>Record Sale</Btn>
    </div>
  );
}

function AddCustomerForm({ onSave }) {
  const [f, setF] = useState({ name: "", phone: "", type: "Repair Shop", specialRate: "false" });
  return (
    <div>
      <FInput label="Name" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} placeholder="Customer / Shop name" />
      <FInput label="Phone" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} />
      <FSelect label="Type" value={f.type} onChange={e => setF(p => ({ ...p, type: e.target.value }))}>
        <option>Repair Shop</option><option>Technician</option><option>Walk-in</option>
      </FSelect>
      <FSelect label="Special Rate?" value={f.specialRate} onChange={e => setF(p => ({ ...p, specialRate: e.target.value }))}>
        <option value="false">No</option><option value="true">Yes (Technician)</option>
      </FSelect>
      <Btn full onClick={() => onSave(f)} style={{ padding: 13 }}>Add Customer</Btn>
    </div>
  );
}

function AddSupplierForm({ onSave }) {
  const [f, setF] = useState({ name: "", phone: "", address: "" });
  return (
    <div>
      <FInput label="Supplier Name" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} />
      <FInput label="Phone" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} />
      <FInput label="Address" value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} />
      <Btn full onClick={() => onSave(f)} style={{ padding: 13 }}>Add Supplier</Btn>
    </div>
  );
}

function AddDamagedForm({ products, onSave }) {
  const [f, setF] = useState({ product: products[0]?.name || "", qty: "1", reason: "" });
  return (
    <div>
      <FSelect label="Product" value={f.product} onChange={e => setF(p => ({ ...p, product: e.target.value }))}>
        {products.map(p => <option key={p.id}>{p.name}</option>)}
      </FSelect>
      <FInput label="Quantity" type="number" value={f.qty} onChange={e => setF(p => ({ ...p, qty: e.target.value }))} />
      <FInput label="Reason" value={f.reason} onChange={e => setF(p => ({ ...p, reason: e.target.value }))} placeholder="e.g. Cracked, wrong model" />
      <Btn full color="#f59e0b" onClick={() => onSave(f)} style={{ padding: 13 }}>Mark Damaged</Btn>
    </div>
  );
}

function AddStaffForm({ onSave }) {
  const [f, setF] = useState({ name: "", phone: "", role: "Sales Staff" });
  return (
    <div>
      <FInput label="Name" value={f.name} onChange={e => setF(p => ({ ...p, name: e.target.value }))} />
      <FInput label="Phone" value={f.phone} onChange={e => setF(p => ({ ...p, phone: e.target.value }))} />
      <FSelect label="Role" value={f.role} onChange={e => setF(p => ({ ...p, role: e.target.value }))}>
        <option>Sales Staff</option><option>Inventory Staff</option><option>Admin</option>
      </FSelect>
      <Btn full onClick={() => onSave(f)} style={{ padding: 13 }}>Add Staff</Btn>
    </div>
  );
}

// ─── REPORTS TAB ─────────────────────────────────────────────────────────────
function ReportsTab({ sales }) {
  const [period, setPeriod] = useState("weekly");

  const now = new Date();
  const startOf = (type) => {
    const d = new Date();
    if (type === "weekly") { d.setDate(d.getDate() - 6); }
    else if (type === "monthly") { d.setDate(1); }
    else if (type === "last30") { d.setDate(d.getDate() - 29); }
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const filtered = sales.filter(s => new Date(s.date) >= startOf(period));
  const totalRevenue = filtered.reduce((a, s) => a + s.total, 0);
  const totalProfit = filtered.reduce((a, s) => a + s.profit, 0);
  const totalQty = filtered.reduce((a, s) => a + s.qty, 0);
  const unpaid = filtered.filter(s => !s.paid).reduce((a, s) => a + s.total, 0);

  // Group by date
  const byDate = {};
  filtered.forEach(s => { byDate[s.date] = (byDate[s.date] || 0) + s.total; });
  const dateEntries = Object.entries(byDate).sort((a, b) => a[0].localeCompare(b[0]));
  const maxVal = Math.max(...dateEntries.map(e => e[1]), 1);

  // Top products
  const byProduct = {};
  filtered.forEach(s => { byProduct[s.product] = (byProduct[s.product] || 0) + s.total; });
  const topProducts = Object.entries(byProduct).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div>
      <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 14 }}>📈 Sales Reports</div>

      {/* Period selector */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[{ id: "weekly", label: "This Week" }, { id: "monthly", label: "This Month" }, { id: "last30", label: "Last 30 Days" }].map(p => (
          <button key={p.id} onClick={() => setPeriod(p.id)} style={{ flex: 1, background: period === p.id ? "#3b82f6" : "#0d0d1f", color: period === p.id ? "#fff" : "#94a3b8", border: "1px solid " + (period === p.id ? "#3b82f6" : "#1a2a4a"), borderRadius: 10, padding: "8px 4px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{p.label}</button>
        ))}
      </div>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        <div style={{ background: "#0a1a0a", border: "1px solid #166534", borderRadius: 12, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#22c55e" }}>₹{totalRevenue.toFixed(0)}</div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Total Revenue</div>
        </div>
        <div style={{ background: "#1a1500", border: "1px solid #854d0e", borderRadius: 12, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#f59e0b" }}>₹{totalProfit.toFixed(0)}</div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Total Profit</div>
        </div>
        <div style={{ background: "#0d0d1f", border: "1px solid #1a2a4a", borderRadius: 12, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#60a5fa" }}>{totalQty}</div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Units Sold</div>
        </div>
        <div style={{ background: "#1a0a0a", border: "1px solid #7f1d1d", borderRadius: 12, padding: 14, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#ef4444" }}>₹{unpaid.toFixed(0)}</div>
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Unpaid</div>
        </div>
      </div>

      {/* Bar chart by date */}
      {dateEntries.length > 0 && (
        <div style={{ background: "#0d0d1f", border: "1px solid #1a2a4a", borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: "#60a5fa" }}>📅 Sales by Day</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80 }}>
            {dateEntries.map(([date, val]) => (
              <div key={date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: 9, color: "#22c55e", fontWeight: 700 }}>₹{val.toFixed(0)}</div>
                <div style={{ width: "100%", background: "linear-gradient(to top, #22c55e, #16a34a)", borderRadius: "4px 4px 0 0", height: Math.max(8, (val / maxVal) * 55) }} />
                <div style={{ fontSize: 8, color: "#64748b", whiteSpace: "nowrap" }}>{date.slice(5)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top products */}
      {topProducts.length > 0 && (
        <div style={{ background: "#0d0d1f", border: "1px solid #1a2a4a", borderRadius: 12, padding: 14, marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "#f59e0b" }}>🏆 Top Selling Products</div>
          {topProducts.map(([name, val], i) => (
            <div key={name} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12 }}>{i + 1}. {name}</span>
                <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 700 }}>₹{val.toFixed(0)}</span>
              </div>
              <div style={{ background: "#1a2a4a", borderRadius: 4, height: 6 }}>
                <div style={{ background: "linear-gradient(to right,#f59e0b,#d97706)", borderRadius: 4, height: 6, width: (val / topProducts[0][1] * 100) + "%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sales list */}
      <div style={{ background: "#0d0d1f", border: "1px solid #1a2a4a", borderRadius: 12, padding: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: "#94a3b8" }}>All Sales ({filtered.length})</div>
        {filtered.length === 0 && <div style={{ fontSize: 12, color: "#4b5563" }}>No sales in this period</div>}
        {filtered.map(s => (
          <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #1a2a4a", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 13 }}>{s.product}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>{s.customer} · {s.date}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#22c55e" }}>₹{s.total}</div>
              <div style={{ fontSize: 10, color: s.paid ? "#22c55e" : "#ef4444" }}>{s.paid ? "Paid" : "Pending"}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BILL MODAL ───────────────────────────────────────────────────────────────
function BillModal({ sale: s, onClose, mode }) {
  const billRef = useState(null);
  const billText = `
━━━━━━━━━━━━━━━━━━━━━━━
      📱 MobileParts Pro
       Shop Bill / Receipt
━━━━━━━━━━━━━━━━━━━━━━━
Bill No  : #${s.id}
Date     : ${s.date}
Customer : ${s.customer}
━━━━━━━━━━━━━━━━━━━━━━━
Product  : ${s.product}
Qty      : ${s.qty}
Price    : ₹${s.price} each
━━━━━━━━━━━━━━━━━━━━━━━
TOTAL    : ₹${s.total}
Payment  : ${s.paid ? "PAID ✓" : "PENDING ⚠️"}
━━━━━━━━━━━━━━━━━━━━━━━
   Thank you for your business!
`.trim();

  const handlePrint = () => {
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>Bill #${s.id}</title><style>body{font-family:monospace;padding:20px;max-width:320px;margin:auto;}pre{white-space:pre-wrap;}@media print{button{display:none;}}</style></head><body><pre>${billText}</pre><br/><button onclick="window.print()">🖨️ Print</button></body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: "Bill #" + s.id, text: billText });
    } else {
      navigator.clipboard.writeText(billText);
      alert("Bill copied to clipboard! Paste in WhatsApp or SMS.");
    }
  };

  return (
    <Modal title={"Bill #" + s.id} onClose={onClose}>
      <div style={{ background: "#060610", borderRadius: 12, padding: 16, fontFamily: "monospace", fontSize: 13, color: "#e2e8f0", marginBottom: 16, lineHeight: 1.8, whiteSpace: "pre-wrap", border: "1px dashed #2d2d44" }}>
        <div style={{ textAlign: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 20 }}>📱</div>
          <div style={{ fontWeight: 900, fontSize: 15 }}>MobileParts Pro</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Shop Bill / Receipt</div>
        </div>
        <div style={{ borderTop: "1px dashed #2d2d44", borderBottom: "1px dashed #2d2d44", padding: "10px 0", margin: "8px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Bill No</span><span>#{s.id}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Date</span><span>{s.date}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Customer</span><span>{s.customer}</span></div>
        </div>
        <div style={{ padding: "10px 0", borderBottom: "1px dashed #2d2d44" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Product</span><span>{s.product}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#64748b" }}>Qty</span><span>{s.qty} × ₹{s.price}</span></div>
        </div>
        <div style={{ padding: "10px 0", borderBottom: "1px dashed #2d2d44" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 900 }}><span>TOTAL</span><span style={{ color: "#22c55e" }}>₹{s.total}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}><span style={{ color: "#64748b" }}>Payment</span><span style={{ color: s.paid ? "#22c55e" : "#ef4444", fontWeight: 700 }}>{s.paid ? "PAID ✓" : "PENDING ⚠️"}</span></div>
        </div>
        <div style={{ textAlign: "center", marginTop: 10, color: "#64748b", fontSize: 11 }}>Thank you for your business!</div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn full onClick={handlePrint} style={{ padding: 13 }}>🖨️ Print Bill</Btn>
        <Btn full color="#22c55e" onClick={handleShare} style={{ padding: 13 }}>📤 Share</Btn>
      </div>
    </Modal>
  );
}
