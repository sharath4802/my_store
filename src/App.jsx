import { useState, useEffect, useCallback } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');`;

/* ─────────────────────────── MOCK DATABASE ─────────────────────────── */
const USERS_DB = [
  { id: 1, name: "Admin User", email: "admin@shop.com", password: "admin123", role: "admin" },
  { id: 2, name: "Jane Doe", email: "jane@example.com", password: "user123", role: "user" },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: "Wireless Noise-Cancelling Headphones", category: "Electronics", price: 299.99, stock: 15, image: "🎧", rating: 4.8, reviews: 124, description: "Premium ANC with 30hr battery life and studio-quality sound." },
  { id: 2, name: "Ergonomic Mesh Office Chair", category: "Furniture", price: 449.00, stock: 8, image: "🪑", rating: 4.6, reviews: 89, description: "Lumbar support, adjustable armrests, breathable mesh back." },
  { id: 3, name: "Mechanical Keyboard TKL", category: "Electronics", price: 149.99, stock: 22, image: "⌨️", rating: 4.7, reviews: 210, description: "Hot-swappable switches, RGB backlight, aluminium frame." },
  { id: 4, name: "4K Ultra-Wide Monitor 34\"", category: "Electronics", price: 699.00, stock: 5, image: "🖥️", rating: 4.9, reviews: 67, description: "IPS panel, 144Hz, G-Sync compatible, USB-C hub built-in." },
  { id: 5, name: "Minimalist Leather Wallet", category: "Accessories", price: 59.99, stock: 40, image: "👜", rating: 4.5, reviews: 315, description: "RFID-blocking, slim profile, genuine full-grain leather." },
  { id: 6, name: "Smart Home Hub v3", category: "Electronics", price: 129.99, stock: 18, image: "🏠", rating: 4.4, reviews: 98, description: "Compatible with 10,000+ devices, voice control, local processing." },
  { id: 7, name: "Ceramic Pour-Over Coffee Set", category: "Kitchen", price: 84.00, stock: 30, image: "☕", rating: 4.7, reviews: 176, description: "Handcrafted dripper, carafe and filters for 2–4 cups." },
  { id: 8, name: "Yoga Mat Pro 6mm", category: "Sports", price: 68.00, stock: 50, image: "🧘", rating: 4.6, reviews: 402, description: "Non-slip surface, alignment guides, carry strap included." },
];

let ordersDB = [];
let nextOrderId = 1001;

/* ─────────────────────────── STYLES ─────────────────────────── */
const S = {
  app: { fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: "#f8f7f4", color: "#1a1a18" },
  nav: { background: "#1a1a18", color: "#f8f7f4", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, zIndex: 100 },
  navBrand: { fontFamily: "'DM Serif Display', serif", fontSize: 22, color: "#f8f7f4", cursor: "pointer", letterSpacing: "-0.5px" },
  navLinks: { display: "flex", gap: 8, alignItems: "center" },
  navBtn: (active) => ({ background: active ? "rgba(248,247,244,0.15)" : "transparent", border: "0.5px solid", borderColor: active ? "rgba(248,247,244,0.4)" : "transparent", color: "#f8f7f4", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }),
  cartBadge: { background: "#d85a30", color: "#fff", borderRadius: 10, fontSize: 11, fontWeight: 600, padding: "1px 6px", marginLeft: 2 },
  main: { maxWidth: 1140, margin: "0 auto", padding: "2rem 1rem" },
  hero: { background: "#1a1a18", borderRadius: 16, padding: "3rem 2.5rem", marginBottom: "2rem", color: "#f8f7f4", position: "relative", overflow: "hidden" },
  heroTitle: { fontFamily: "'DM Serif Display', serif", fontSize: 42, lineHeight: 1.15, marginBottom: 12, fontWeight: 400 },
  heroSub: { color: "rgba(248,247,244,0.6)", fontSize: 16, marginBottom: 24, maxWidth: 500 },
  heroBtn: { background: "#d85a30", color: "#fff", border: "none", padding: "12px 28px", borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: "pointer" },
  sectionTitle: { fontFamily: "'DM Serif Display', serif", fontSize: 26, marginBottom: "1.25rem", fontWeight: 400 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16, marginBottom: "2rem" },
  card: { background: "#fff", borderRadius: 14, border: "0.5px solid #e5e3de", overflow: "hidden", transition: "transform 0.15s, box-shadow 0.15s", cursor: "pointer" },
  cardImg: { fontSize: 52, textAlign: "center", padding: "1.5rem 1rem 0.75rem", background: "#f4f3ef" },
  cardBody: { padding: "1rem" },
  cardName: { fontSize: 14, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 },
  cardCat: { fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  cardPrice: { fontSize: 20, fontWeight: 600, color: "#1a1a18", marginBottom: 10 },
  cardRating: { fontSize: 12, color: "#666", marginBottom: 10 },
  cardBtn: (inCart) => ({ width: "100%", padding: "8px 0", borderRadius: 8, border: "none", background: inCart ? "#1a1a18" : "#d85a30", color: "#fff", fontWeight: 600, fontSize: 13, cursor: inCart ? "default" : "pointer" }),
  tag: (c) => ({ display: "inline-block", fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 20, background: c === "admin" ? "#faeeda" : "#e1f5ee", color: c === "admin" ? "#854f0b" : "#0f6e56" }),
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: { padding: "10px 12px", textAlign: "left", borderBottom: "1.5px solid #e5e3de", color: "#666", fontWeight: 500, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  td: { padding: "12px 12px", borderBottom: "0.5px solid #f0ede8", verticalAlign: "middle" },
  modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" },
  modalBox: { background: "#fff", borderRadius: 16, padding: "2rem", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", margin: "0 1rem" },
  input: { width: "100%", border: "1px solid #ddd", borderRadius: 8, padding: "10px 12px", fontSize: 14, marginBottom: 12, boxSizing: "border-box", fontFamily: "inherit", background: "#faf9f6" },
  btn: (variant = "primary") => ({ padding: "10px 22px", borderRadius: 9, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 14, fontFamily: "inherit", background: variant === "primary" ? "#1a1a18" : variant === "danger" ? "#d85a30" : "#f4f3ef", color: variant === "ghost" ? "#333" : "#fff" }),
  statusBadge: (s) => {
    const m = { pending: ["#faeeda","#854f0b"], processing: ["#e6f1fb","#185fa5"], shipped: ["#e1f5ee","#0f6e56"], delivered: ["#eaf3de","#3b6d11"], cancelled: ["#fcebeb","#a32d2d"] };
    const [bg, col] = m[s] || m.pending;
    return { background: bg, color: col, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500 };
  },
  alert: (t) => ({ padding: "12px 16px", borderRadius: 10, marginBottom: 16, fontSize: 14, background: t === "error" ? "#fcebeb" : "#e1f5ee", color: t === "error" ? "#a32d2d" : "#0f6e56", border: `1px solid ${t === "error" ? "#f7c1c1" : "#9fe1cb"}` }),
};

/* ─────────────────────────── COMPONENTS ─────────────────────────── */
function StarRating({ rating }) {
  return <span style={{ color: "#d85a30", letterSpacing: -1 }}>{"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}</span>;
}

function Navbar({ user, cart, page, setPage, setShowAuth, logout }) {
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  return (
    <nav style={S.nav}>
      <div style={S.navBrand} onClick={() => setPage("home")}>VERTEX</div>
      <div style={S.navLinks}>
        <button style={S.navBtn(page === "home" || page === "catalog")} onClick={() => setPage("catalog")}>Shop</button>
        {user && <button style={S.navBtn(page === "orders")} onClick={() => setPage("orders")}>My Orders</button>}
        {user?.role === "admin" && <button style={S.navBtn(page === "admin")} onClick={() => setPage("admin")}>Admin</button>}
        <button style={S.navBtn(page === "cart")} onClick={() => setPage("cart")}>
          🛒 Cart {cartCount > 0 && <span style={S.cartBadge}>{cartCount}</span>}
        </button>
        {user ? (
          <button style={S.navBtn(false)} onClick={logout}>
            <span style={{ fontSize: 11, opacity: 0.7 }}>{user.name.split(" ")[0]}</span> Sign out
          </button>
        ) : (
          <button style={{ ...S.navBtn(false), background: "#d85a30", borderColor: "#d85a30" }} onClick={() => setShowAuth(true)}>Sign in</button>
        )}
      </div>
    </nav>
  );
}

function AuthModal({ onClose, onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const submit = () => {
    setErr("");
    if (mode === "login") {
      const u = USERS_DB.find(u => u.email === email && u.password === password);
      if (!u) return setErr("Invalid email or password.");
      onLogin(u);
    } else {
      if (!name || !email || !password) return setErr("All fields required.");
      const exists = USERS_DB.find(u => u.email === email);
      if (exists) return setErr("Email already in use.");
      const newUser = { id: Date.now(), name, email, password, role: "user" };
      USERS_DB.push(newUser);
      onLogin(newUser);
    }
  };

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 22, margin: 0 }}>{mode === "login" ? "Sign in" : "Create account"}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#999" }}>✕</button>
        </div>
        {err && <div style={S.alert("error")}>{err}</div>}
        {mode === "register" && <input style={S.input} placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />}
        <input style={S.input} placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <input style={S.input} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} />
        <div style={{ fontSize: 12, color: "#999", marginBottom: 14 }}>
          {mode === "login" ? <>Try: admin@shop.com / admin123 or jane@example.com / user123</> : null}
        </div>
        <button style={{ ...S.btn(), width: "100%", marginBottom: 12 }} onClick={submit}>
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <p style={{ textAlign: "center", fontSize: 13, color: "#666" }}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <span style={{ color: "#d85a30", cursor: "pointer", fontWeight: 600 }} onClick={() => { setMode(mode === "login" ? "register" : "login"); setErr(""); }}>
            {mode === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}

function ProductDetail({ product, onClose, onAdd, inCart }) {
  return (
    <div style={S.modal} onClick={onClose}>
      <div style={{ ...S.modalBox, maxWidth: 540 }} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={{ float: "right", background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#999" }}>✕</button>
        <div style={{ fontSize: 64, textAlign: "center", padding: "1rem", background: "#f4f3ef", borderRadius: 12, marginBottom: 16 }}>{product.image}</div>
        <span style={{ fontSize: 11, color: "#999", textTransform: "uppercase", letterSpacing: 0.5 }}>{product.category}</span>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 24, margin: "8px 0 6px" }}>{product.name}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: 13, color: "#666" }}>{product.rating} ({product.reviews} reviews)</span>
        </div>
        <p style={{ color: "#555", fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{product.description}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 28, fontWeight: 700 }}>${product.price.toFixed(2)}</span>
          <span style={{ fontSize: 12, color: product.stock > 5 ? "#0f6e56" : "#993c1d" }}>{product.stock > 5 ? `${product.stock} in stock` : `Only ${product.stock} left!`}</span>
        </div>
        <button style={{ ...S.btn(inCart ? "ghost" : "primary"), width: "100%", marginTop: 16 }} onClick={() => { if (!inCart) { onAdd(product); onClose(); } }}>
          {inCart ? "✓ Added to cart" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── PAGES ─────────────────────────── */
function HomePage({ setPage, products }) {
  const featured = products.slice(0, 4);
  return (
    <div>
      <div style={S.hero}>
        <div style={{ position: "absolute", top: -60, right: -40, fontSize: 200, opacity: 0.04, pointerEvents: "none" }}>◈</div>
        <h1 style={S.heroTitle}>The modern<br />marketplace.</h1>
        <p style={S.heroSub}>Curated products for discerning buyers. Free shipping on orders over $50.</p>
        <button style={S.heroBtn} onClick={() => setPage("catalog")}>Shop all products →</button>
      </div>
      <h2 style={S.sectionTitle}>Featured products</h2>
      <div style={S.grid}>
        {featured.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}

function ProductCard({ product, onAdd, inCart, onClick }) {
  return (
    <div style={S.card} onClick={onClick}>
      <div style={S.cardImg}>{product.image}</div>
      <div style={S.cardBody}>
        <div style={S.cardCat}>{product.category}</div>
        <div style={S.cardName}>{product.name}</div>
        <div style={S.cardRating}><StarRating rating={product.rating} /> <span style={{ color: "#aaa" }}>({product.reviews})</span></div>
        <div style={S.cardPrice}>${product.price.toFixed(2)}</div>
        <button style={S.cardBtn(inCart)} onClick={e => { e.stopPropagation(); if (!inCart && onAdd) onAdd(product); }} disabled={inCart}>
          {inCart ? "✓ In cart" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}

function CatalogPage({ products, cart, addToCart, user, setShowAuth }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("default");
  const [detail, setDetail] = useState(null);

  const cats = ["All", ...new Set(products.map(p => p.category))];
  let filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (cat === "All" || p.category === cat) && (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  });
  if (sort === "price-asc") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") filtered = [...filtered].sort((a, b) => b.price - a.price);
  if (sort === "rating") filtered = [...filtered].sort((a, b) => b.rating - a.rating);

  const handleAdd = (p) => { if (!user) { setShowAuth(true); return; } addToCart(p); };
  const isInCart = (id) => cart.some(i => i.id === id);

  return (
    <div>
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} style={{ ...S.input, marginBottom: 0, flex: 1, minWidth: 200 }} />
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...S.input, marginBottom: 0, width: 180 }}>
          <option value="default">Sort: Default</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {cats.map(c => (
          <button key={c} style={{ padding: "6px 16px", borderRadius: 20, border: "0.5px solid", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 500, background: cat === c ? "#1a1a18" : "#fff", color: cat === c ? "#f8f7f4" : "#333", borderColor: cat === c ? "#1a1a18" : "#ddd" }} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {filtered.length === 0 && <p style={{ color: "#999", textAlign: "center", padding: "3rem" }}>No products found.</p>}
      <div style={S.grid}>
        {filtered.map(p => <ProductCard key={p.id} product={p} onAdd={handleAdd} inCart={isInCart(p.id)} onClick={() => setDetail(p)} />)}
      </div>
      {detail && <ProductDetail product={detail} onClose={() => setDetail(null)} onAdd={handleAdd} inCart={isInCart(detail.id)} />}
    </div>
  );
}

function CartPage({ cart, updateQty, removeItem, setPage, user, setShowAuth }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = total > 50 ? 0 : 5.99;

  if (cart.length === 0) return (
    <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
      <h2 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400 }}>Your cart is empty</h2>
      <p style={{ color: "#888" }}>Add some products to get started.</p>
      <button style={S.btn()} onClick={() => setPage("catalog")}>Browse products</button>
    </div>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
      <div>
        <h2 style={S.sectionTitle}>Shopping cart</h2>
        {cart.map(item => (
          <div key={item.id} style={{ background: "#fff", border: "0.5px solid #e5e3de", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: 12, display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ fontSize: 40, width: 64, textAlign: "center", background: "#f4f3ef", borderRadius: 10, padding: "8px 0", flexShrink: 0 }}>{item.image}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 4, fontSize: 14 }}>{item.name}</div>
              <div style={{ color: "#888", fontSize: 12 }}>{item.category}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 16, fontWeight: 600 }} onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
              <span style={{ fontWeight: 600, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
              <button style={{ width: 28, height: 28, borderRadius: 8, border: "1px solid #ddd", background: "#fff", cursor: "pointer", fontSize: 16, fontWeight: 600 }} onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
            </div>
            <div style={{ fontWeight: 700, minWidth: 80, textAlign: "right" }}>${(item.price * item.qty).toFixed(2)}</div>
            <button onClick={() => removeItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 18 }}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", border: "0.5px solid #e5e3de", borderRadius: 14, padding: "1.5rem", position: "sticky", top: 80 }}>
        <h3 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 20, marginBottom: 16 }}>Order summary</h3>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, fontSize: 14, color: "#555" }}>
          <span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, fontSize: 14, color: shipping === 0 ? "#0f6e56" : "#555" }}>
          <span>Shipping</span>
          <span>{shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</span>
        </div>
        {shipping > 0 && <div style={{ fontSize: 12, color: "#d85a30", marginBottom: 12 }}>Add ${(50 - total).toFixed(2)} more for free shipping!</div>}
        <div style={{ borderTop: "1px solid #f0ede8", paddingTop: 14, display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18, marginBottom: 20 }}>
          <span>Total</span>
          <span>${(total + shipping).toFixed(2)}</span>
        </div>
        <button style={{ ...S.btn(), width: "100%" }} onClick={() => { if (!user) { setShowAuth(true); return; } setPage("checkout"); }}>
          {user ? "Proceed to checkout →" : "Sign in to checkout →"}
        </button>
      </div>
    </div>
  );
}

function CheckoutPage({ cart, user, onPlaceOrder, setPage }) {
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", address: "", city: "", zip: "", card: "", expiry: "", cvv: "" });
  const [step, setStep] = useState(1);
  const [err, setErr] = useState("");
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0) + (cart.reduce((s, i) => s + i.price * i.qty, 0) > 50 ? 0 : 5.99);

  const next = () => {
    if (step === 1 && (!form.name || !form.email || !form.address || !form.city || !form.zip)) return setErr("Fill all shipping fields.");
    if (step === 2 && (!form.card || !form.expiry || !form.cvv)) return setErr("Fill all payment fields.");
    setErr(""); setStep(step + 1);
  };

  const place = () => {
    const order = {
      id: `ORD-${nextOrderId++}`,
      userId: user.id,
      items: cart,
      total: total.toFixed(2),
      status: "pending",
      address: `${form.address}, ${form.city} ${form.zip}`,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      timeline: [{ status: "Order placed", date: new Date().toLocaleString(), done: true }],
    };
    ordersDB.push(order);
    onPlaceOrder(order);
  };

  const stepLabels = ["Shipping", "Payment", "Review"];

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <h2 style={S.sectionTitle}>Checkout</h2>
      <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
        {stepLabels.map((l, i) => (
          <div key={l} style={{ flex: 1, textAlign: "center" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: step > i ? "#1a1a18" : step === i + 1 ? "#d85a30" : "#e5e3de", color: step > i || step === i + 1 ? "#fff" : "#aaa", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, margin: "0 auto 6px" }}>{step > i + 1 ? "✓" : i + 1}</div>
            <div style={{ fontSize: 11, color: step === i + 1 ? "#d85a30" : "#aaa", fontWeight: step === i + 1 ? 600 : 400 }}>{l}</div>
          </div>
        ))}
      </div>
      {err && <div style={S.alert("error")}>{err}</div>}

      {step === 1 && (
        <div>
          <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>Full name</label>
          <input style={S.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>Email</label>
          <input style={S.input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>Street address</label>
          <input style={S.input} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="123 Main St" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>City</label>
              <input style={S.input} value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>ZIP</label>
              <input style={S.input} value={form.zip} onChange={e => setForm({ ...form, zip: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ background: "#f4f3ef", borderRadius: 12, padding: "1rem", marginBottom: 16, fontSize: 13, color: "#666" }}>🔒 This is a demo — no real payment is processed.</div>
          <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>Card number</label>
          <input style={S.input} value={form.card} onChange={e => setForm({ ...form, card: e.target.value })} placeholder="4242 4242 4242 4242" maxLength={19} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>Expiry</label>
              <input style={S.input} value={form.expiry} onChange={e => setForm({ ...form, expiry: e.target.value })} placeholder="MM/YY" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>CVV</label>
              <input style={S.input} value={form.cvv} onChange={e => setForm({ ...form, cvv: e.target.value })} placeholder="123" maxLength={3} />
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 style={{ fontWeight: 600, marginBottom: 12 }}>Order review</h3>
          {cart.map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid #f0ede8", fontSize: 14 }}>
              <span>{i.image} {i.name} ×{i.qty}</span>
              <span style={{ fontWeight: 600 }}>${(i.price * i.qty).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontWeight: 700, fontSize: 16 }}>
            <span>Total</span><span>${total.toFixed(2)}</span>
          </div>
          <div style={{ marginTop: 16, fontSize: 13, color: "#777" }}>Ship to: {form.address}, {form.city} {form.zip}</div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
        {step > 1 && <button style={S.btn("ghost")} onClick={() => setStep(step - 1)}>← Back</button>}
        {step < 3 ? (
          <button style={{ ...S.btn(), flex: 1 }} onClick={next}>Continue →</button>
        ) : (
          <button style={{ ...S.btn("danger"), flex: 1 }} onClick={place}>Place order 🎉</button>
        )}
      </div>
    </div>
  );
}

function OrdersPage({ user }) {
  const orders = ordersDB.filter(o => o.userId === user.id);
  const [selected, setSelected] = useState(null);

  if (orders.length === 0) return (
    <div style={{ textAlign: "center", padding: "4rem" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>📦</div>
      <h2 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400 }}>No orders yet</h2>
      <p style={{ color: "#888" }}>Your placed orders will appear here.</p>
    </div>
  );

  const STEPS = ["pending", "processing", "shipped", "delivered"];

  return (
    <div>
      <h2 style={S.sectionTitle}>My orders</h2>
      <div style={{ overflowX: "auto" }}>
        <table style={S.table}>
          <thead><tr>
            {["Order ID", "Date", "Items", "Total", "Status", ""].map(h => <th key={h} style={S.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} style={{ cursor: "pointer" }} onClick={() => setSelected(o)}>
                <td style={{ ...S.td, fontWeight: 600, color: "#d85a30" }}>{o.id}</td>
                <td style={S.td}>{o.date}</td>
                <td style={S.td}>{o.items.length} item{o.items.length > 1 ? "s" : ""}</td>
                <td style={{ ...S.td, fontWeight: 600 }}>${o.total}</td>
                <td style={S.td}><span style={S.statusBadge(o.status)}>{o.status}</span></td>
                <td style={S.td}><span style={{ color: "#d85a30", fontSize: 13 }}>View →</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div style={S.modal} onClick={() => setSelected(null)}>
          <div style={{ ...S.modalBox, maxWidth: 520 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <h3 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 20, margin: 0 }}>{selected.id}</h3>
                <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{selected.date} · Ship to: {selected.address}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#999" }}>✕</button>
            </div>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#666", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>Tracking</div>
              <div style={{ display: "flex", gap: 0 }}>
                {STEPS.map((s, i) => {
                  const idx = STEPS.indexOf(selected.status);
                  const done = i <= idx;
                  return (
                    <div key={s} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ position: "relative" }}>
                        {i > 0 && <div style={{ position: "absolute", top: 11, right: "50%", left: 0, height: 2, background: done ? "#1a1a18" : "#e5e3de" }} />}
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: done ? "#1a1a18" : "#e5e3de", color: done ? "#fff" : "#aaa", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 6px", fontSize: 12, fontWeight: 700, position: "relative", zIndex: 1 }}>{done ? "✓" : i + 1}</div>
                      </div>
                      <div style={{ fontSize: 10, color: done ? "#1a1a18" : "#aaa", fontWeight: done ? 600 : 400, textTransform: "capitalize" }}>{s}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            {selected.items.map(i => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "0.5px solid #f0ede8", fontSize: 14 }}>
                <span>{i.image} {i.name} ×{i.qty}</span>
                <span style={{ fontWeight: 600 }}>${(i.price * i.qty).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontWeight: 700, fontSize: 16 }}>
              <span>Total</span><span>${selected.total}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPage({ products, setProducts }) {
  const [tab, setTab] = useState("products");
  const [showAdd, setShowAdd] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name: "", category: "", price: "", stock: "", image: "📦", description: "" });
  const [err, setErr] = useState("");

  const resetForm = () => setForm({ name: "", category: "", price: "", stock: "", image: "📦", description: "" });

  const saveProduct = () => {
    if (!form.name || !form.price || !form.stock) return setErr("Name, price and stock are required.");
    if (editProduct) {
      setProducts(products.map(p => p.id === editProduct.id ? { ...p, ...form, price: parseFloat(form.price), stock: parseInt(form.stock) } : p));
      setEditProduct(null);
    } else {
      setProducts([...products, { id: Date.now(), ...form, price: parseFloat(form.price), stock: parseInt(form.stock), rating: 4.5, reviews: 0 }]);
      setShowAdd(false);
    }
    resetForm(); setErr("");
  };

  const deleteProduct = (id) => { if (confirm("Delete this product?")) setProducts(products.filter(p => p.id !== id)); };

  const allOrders = ordersDB;
  const updateStatus = (orderId, status) => {
    const o = ordersDB.find(o => o.id === orderId);
    if (o) o.status = status;
  };

  const stats = [
    { label: "Total products", val: products.length },
    { label: "Total orders", val: allOrders.length },
    { label: "Revenue", val: "$" + allOrders.reduce((s, o) => s + parseFloat(o.total), 0).toFixed(0) },
    { label: "Users", val: USERS_DB.length },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={S.sectionTitle}>Admin panel</h2>
        <span style={S.tag("admin")}>Administrator</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: "#fff", border: "0.5px solid #e5e3de", borderRadius: 12, padding: "1rem 1.25rem" }}>
            <div style={{ fontSize: 11, color: "#999", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700 }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["products", "orders", "users"].map(t => (
          <button key={t} style={{ ...S.navBtn(tab === t), background: tab === t ? "#1a1a18" : "#fff", border: "0.5px solid", borderColor: tab === t ? "#1a1a18" : "#ddd", color: tab === t ? "#fff" : "#333", fontFamily: "inherit", textTransform: "capitalize" }} onClick={() => setTab(t)}>{t}</button>
        ))}
        {tab === "products" && <button style={{ ...S.btn(), marginLeft: "auto" }} onClick={() => { resetForm(); setShowAdd(true); }}>+ Add product</button>}
      </div>

      {tab === "products" && (
        <div style={{ overflowX: "auto" }}>
          <table style={S.table}>
            <thead><tr>{["", "Name", "Category", "Price", "Stock", "Rating", "Actions"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td style={S.td}><span style={{ fontSize: 24 }}>{p.image}</span></td>
                  <td style={{ ...S.td, fontWeight: 600, maxWidth: 200 }}>{p.name}</td>
                  <td style={S.td}>{p.category}</td>
                  <td style={S.td}>${p.price.toFixed(2)}</td>
                  <td style={{ ...S.td, color: p.stock < 5 ? "#993c1d" : "#1a1a18", fontWeight: 600 }}>{p.stock}</td>
                  <td style={S.td}>{p.rating} ⭐</td>
                  <td style={S.td}>
                    <button style={{ ...S.btn("ghost"), padding: "5px 12px", marginRight: 6, fontSize: 12 }} onClick={() => { setForm({ ...p, price: String(p.price), stock: String(p.stock) }); setEditProduct(p); }}>Edit</button>
                    <button style={{ ...S.btn("danger"), padding: "5px 12px", fontSize: 12 }} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <AdminOrders orders={allOrders} updateStatus={updateStatus} />
      )}

      {tab === "users" && (
        <table style={S.table}>
          <thead><tr>{["ID", "Name", "Email", "Role", "Orders"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {USERS_DB.map(u => (
              <tr key={u.id}>
                <td style={S.td}>#{u.id}</td>
                <td style={{ ...S.td, fontWeight: 600 }}>{u.name}</td>
                <td style={S.td}>{u.email}</td>
                <td style={S.td}><span style={S.tag(u.role)}>{u.role}</span></td>
                <td style={S.td}>{ordersDB.filter(o => o.userId === u.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {(showAdd || editProduct) && (
        <div style={S.modal} onClick={() => { setShowAdd(false); setEditProduct(null); }}>
          <div style={S.modalBox} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 20, marginBottom: 16 }}>{editProduct ? "Edit product" : "Add product"}</h3>
            {err && <div style={S.alert("error")}>{err}</div>}
            {[["Name", "name", "text"], ["Category", "category", "text"], ["Price ($)", "price", "number"], ["Stock", "stock", "number"], ["Emoji icon", "image", "text"], ["Description", "description", "text"]].map(([label, field, type]) => (
              <div key={field}>
                <label style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>{label}</label>
                <input style={S.input} type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10 }}>
              <button style={S.btn()} onClick={saveProduct}>{editProduct ? "Save changes" : "Add product"}</button>
              <button style={S.btn("ghost")} onClick={() => { setShowAdd(false); setEditProduct(null); resetForm(); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminOrders({ orders, updateStatus }) {
  const [, forceUpdate] = useState(0);
  const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

  const handleStatus = (orderId, status) => {
    updateStatus(orderId, status);
    forceUpdate(n => n + 1);
  };

  if (orders.length === 0) return <p style={{ color: "#888", padding: "2rem", textAlign: "center" }}>No orders yet.</p>;

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={S.table}>
        <thead><tr>{["Order ID", "User", "Date", "Items", "Total", "Status", "Update status"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
        <tbody>
          {orders.map(o => {
            const user = USERS_DB.find(u => u.id === o.userId);
            return (
              <tr key={o.id}>
                <td style={{ ...S.td, fontWeight: 600, color: "#d85a30" }}>{o.id}</td>
                <td style={S.td}>{user?.name || "Unknown"}</td>
                <td style={S.td}>{o.date}</td>
                <td style={S.td}>{o.items.length}</td>
                <td style={{ ...S.td, fontWeight: 600 }}>${o.total}</td>
                <td style={S.td}><span style={S.statusBadge(o.status)}>{o.status}</span></td>
                <td style={S.td}>
                  <select value={o.status} onChange={e => handleStatus(o.id, e.target.value)} style={{ border: "1px solid #ddd", borderRadius: 7, padding: "4px 8px", fontSize: 12, fontFamily: "inherit", background: "#faf9f6", cursor: "pointer" }}>
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SuccessPage({ order, setPage, clearCart }) {
  useEffect(() => { clearCart(); }, []);
  return (
    <div style={{ textAlign: "center", padding: "4rem 1rem", maxWidth: 480, margin: "0 auto" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
      <h2 style={{ fontFamily: "'DM Serif Display', serif", fontWeight: 400, fontSize: 28, marginBottom: 8 }}>Order confirmed!</h2>
      <p style={{ color: "#555", marginBottom: 4 }}>Your order <strong>{order?.id}</strong> has been placed.</p>
      <p style={{ color: "#888", fontSize: 14, marginBottom: 28 }}>You'll receive a confirmation and can track your order below.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <button style={S.btn()} onClick={() => setPage("orders")}>Track order</button>
        <button style={S.btn("ghost")} onClick={() => setPage("catalog")}>Continue shopping</button>
      </div>
    </div>
  );
}

/* ─────────────────────────── APP ROOT ─────────────────────────── */
export default function App() {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("home");
  const [showAuth, setShowAuth] = useState(false);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [lastOrder, setLastOrder] = useState(null);

  const addToCart = useCallback((product) => {
    setCart(c => {
      const exists = c.find(i => i.id === product.id);
      return exists ? c.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...product, qty: 1 }];
    });
  }, []);

  const updateQty = (id, qty) => {
    if (qty <= 0) { setCart(c => c.filter(i => i.id !== id)); return; }
    setCart(c => c.map(i => i.id === id ? { ...i, qty } : i));
  };

  const login = (u) => { setUser(u); setShowAuth(false); };
  const logout = () => { setUser(null); setPage("home"); };
  const placeOrder = (order) => { setLastOrder(order); setPage("success"); };
  const clearCart = () => setCart([]);

  const pageTitle = { home: "Home", catalog: "Shop", cart: "Cart", checkout: "Checkout", orders: "My Orders", admin: "Admin", success: "Order Confirmed" };

  return (
    <>
      <style>{FONTS}</style>
      <div style={S.app}>
        <Navbar user={user} cart={cart} page={page} setPage={setPage} setShowAuth={setShowAuth} logout={logout} />
        <div style={S.main}>
          {page === "home" && <HomePage setPage={setPage} products={products} />}
          {page === "catalog" && <CatalogPage products={products} cart={cart} addToCart={addToCart} user={user} setShowAuth={setShowAuth} />}
          {page === "cart" && <CartPage cart={cart} updateQty={updateQty} removeItem={(id) => setCart(c => c.filter(i => i.id !== id))} setPage={setPage} user={user} setShowAuth={setShowAuth} />}
          {page === "checkout" && user && cart.length > 0 && <CheckoutPage cart={cart} user={user} onPlaceOrder={placeOrder} setPage={setPage} />}
          {page === "orders" && user && <OrdersPage user={user} />}
          {page === "admin" && user?.role === "admin" && <AdminPage products={products} setProducts={setProducts} />}
          {page === "success" && <SuccessPage order={lastOrder} setPage={setPage} clearCart={clearCart} />}
        </div>
        {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={login} />}
      </div>
    </>
  );
}
