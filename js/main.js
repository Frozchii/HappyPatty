// Happy Patty — logic JS
// Data menu persis dari wireframe Figma (nama, badge, deskripsi, harga, foto).
const PRODUCTS = [
  {
    id: "double-kill-classic",
    name: "Double Kill Classic",
    badge: "TERLARIS",
    category: "burgers",
    desc: "Dua patty sapi homemade, cheddar, selada segar, dan saus khas.",
    longDesc: "Dua patty daging sapi homemade yang juicy, dipadukan dengan keju cheddar, selada segar, bawang bombay, dan saus khas Happy Patty. Disajikan dalam toasted bun yang lembut dan gurih. Dua kali lebih nikmat, dua kali lebih puas!",
    chips: ["Patty Sapi", "Cheddar", "Selada Segar", "Bawang Bombay", "Saus Khas"],
    price: 38000,
    img: "assets/classic.webp",
    fit: "contain",
    popularity: 1,
  },
  {
    id: "double-kill-fiber-bun",
    name: "Double Kill Fiber Bun",
    badge: "DOUBLE PATTY",
    category: "burgers",
    desc: "Dua patty juicy dalam fiber bun dengan bawang crispy dan saus spesial.",
    longDesc: "Dua patty juicy dalam fiber bun dengan bawang crispy dan saus spesial.",
    chips: ["Patty Sapi", "Fiber Bun", "Bawang Crispy", "Saus Spesial"],
    price: 41000,
    img: "assets/fiber.webp",
    fit: "contain",
    popularity: 2,
  },
  {
    id: "cheese-cream",
    name: "Cheese Cream",
    badge: "GARLIC BREAD",
    category: "garlic",
    desc: "Garlic bread lembut dengan isian cream cheese yang gurih dan creamy.",
    longDesc: "Garlic bread lembut dengan isian cream cheese yang gurih dan creamy.",
    chips: ["Garlic Bread", "Cream Cheese"],
    price: 20000,
    img: "assets/cheese.jpg",
    fit: "cover",
    popularity: 3,
  },
  {
    id: "classic-rasher",
    name: "Classic Rasher",
    badge: "GARLIC BREAD",
    category: "garlic",
    desc: "Garlic bread lembut dengan lelehan keju dan topping rasher gurih.",
    longDesc: "Garlic bread lembut dengan lelehan keju dan topping rasher gurih.",
    chips: ["Garlic Bread", "Keju Leleh", "Rasher"],
    price: 25000,
    img: "assets/rasher.webp",
    fit: "contain",
    popularity: 4,
  },
  {
    id: "matcha-latte",
    name: "Matcha Latte",
    badge: "MINUMAN",
    category: "minuman",
    desc: "Matcha creamy dengan susu segar, manisnya pas buat teman burger.",
    longDesc: "Matcha creamy dengan susu segar, manisnya pas buat teman burger.",
    chips: ["Matcha", "Susu Segar"],
    price: 15000,
    img: "assets/matcha.jpg",
    fit: "cover",
    popularity: 5,
  },
  {
    id: "butterscotch",
    name: "butterscotch",
    badge: "MINUMAN",
    category: "minuman",
    desc: "Butterscotch creamy yang manis-gurih, pas banget buat teman burger.",
    longDesc: "Butterscotch creamy yang manis-gurih, pas banget buat teman burger.",
    chips: ["Butterscotch", "Susu Segar"],
    price: 15000,
    img: "assets/coffee.jpg",
    fit: "cover",
    popularity: 6,
  },
];

const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const byId = (id) => PRODUCTS.find((p) => p.id === id);

/* ---------- Toast ---------- */
let toastTimer;
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- Keranjang (localStorage) ---------- */
const CART_KEY = "happyPattyCart";
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
  catch { return {}; }
}
function addToCart(productId, qty = 1) {
  const cart = getCart();
  cart[productId] = (cart[productId] || 0) + qty;
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  const product = byId(productId);
  showToast(`${product.name} ×${qty} ditambahkan — total ${rupiah(product.price * qty)}`);
}

/* ---------- Navbar mobile ---------- */
function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
}

/* ---------- Tombol + Pesan di card (Home & Menu) -> halaman Detail ---------- */
function initOrderButtons() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-detail]");
    if (btn) location.href = `detail.html?id=${btn.dataset.detail}`;
  });
}

/* ---------- Link yang URL-nya belum ada di wireframe ---------- */
function initPlaceholderLinks() {
  document.querySelectorAll("[data-placeholder]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(`Link ${link.dataset.placeholder} belum diisi — ganti href-nya di file HTML.`);
    });
  });
}

/* ---------- Card menu ---------- */
function productCard(product) {
  return `
    <article class="menu-card">
      <a class="photo" href="detail.html?id=${product.id}" aria-label="Lihat detail ${product.name}">
        <img class="${product.fit}" src="${product.img}" alt="${product.name}" loading="lazy">
        <span class="badge">${product.badge}</span>
      </a>
      <h3>${product.name}</h3>
      <p class="desc">${product.desc}</p>
      <div class="row">
        <span class="price">${rupiah(product.price)}</span>
        <button class="btn-pesan" data-detail="${product.id}">+ Pesan</button>
      </div>
    </article>`;
}

/* ---------- Halaman Menu: cari + filter kategori + urutkan ---------- */
function initMenuPage() {
  const grid = document.getElementById("menu-grid");
  if (!grid) return;
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const pills = document.querySelectorAll(".filter-pill");
  const empty = document.getElementById("empty-state");

  // kategori awal bisa datang dari link footer: menu.html?kategori=burgers
  let activeCategory = new URLSearchParams(location.search).get("kategori") || "semua";
  if (![...pills].some((pill) => pill.dataset.category === activeCategory)) {
    activeCategory = "semua";
  }

  function render() {
    const keyword = searchInput.value.trim().toLowerCase();
    let list = PRODUCTS.filter((p) =>
      (activeCategory === "semua" || p.category === activeCategory) &&
      (p.name.toLowerCase().includes(keyword) || p.desc.toLowerCase().includes(keyword))
    );
    const sort = sortSelect.value;
    if (sort === "terpopuler") list.sort((a, b) => a.popularity - b.popularity);
    if (sort === "harga-rendah") list.sort((a, b) => a.price - b.price);
    if (sort === "harga-tinggi") list.sort((a, b) => b.price - a.price);
    if (sort === "nama") list.sort((a, b) => a.name.localeCompare(b.name));

    grid.innerHTML = list.map(productCard).join("");
    empty.classList.toggle("show", list.length === 0);
    pills.forEach((pill) =>
      pill.classList.toggle("active", pill.dataset.category === activeCategory));
  }

  searchInput.addEventListener("input", render);
  sortSelect.addEventListener("change", render);
  pills.forEach((pill) =>
    pill.addEventListener("click", () => { activeCategory = pill.dataset.category; render(); }));
  render();
}

/* ---------- Halaman Detail: galeri + jumlah + pesan ---------- */
function initDetailPage() {
  const title = document.getElementById("detail-name");
  if (!title) return;
  const product = byId(new URLSearchParams(location.search).get("id")) || PRODUCTS[0];

  document.title = `${product.name} — Happy Patty`;
  const categoryLabel = { burgers: "BURGERS", garlic: "GARLIC BREAD & LAINNYA", minuman: "MINUMAN" };
  document.getElementById("detail-badge").textContent =
    product.badge === categoryLabel[product.category]
      ? product.badge
      : `${categoryLabel[product.category]} • ${product.badge}`;
  title.textContent = product.name;
  document.getElementById("detail-price").textContent = rupiah(product.price);
  document.getElementById("detail-desc").textContent = product.longDesc;
  document.getElementById("chip-row").innerHTML =
    product.chips.map((chip) => `<span class="chip">${chip}</span>`).join("");

  // galeri: foto utama + thumbnail Classic / Fiber / Rasher seperti wireframe
  const mainImg = document.getElementById("gallery-main-img");
  mainImg.src = product.img;
  mainImg.alt = product.name;
  document.querySelectorAll(".gallery-thumbs button").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      document.querySelectorAll(".gallery-thumbs button")
        .forEach((t) => t.classList.remove("active"));
      thumb.classList.add("active");
      mainImg.src = thumb.dataset.img;
      mainImg.alt = thumb.dataset.alt;
    });
  });

  // jumlah pesanan
  let qty = 1;
  const qtyEl = document.getElementById("qty-value");
  const orderBtn = document.getElementById("btn-order-detail");
  const setQty = (value) => {
    qty = Math.max(1, Math.min(99, value));
    qtyEl.textContent = qty;
    orderBtn.textContent = `Pesan Sekarang - ${(product.price * qty).toLocaleString("id-ID")}`;
  };
  setQty(1);
  document.getElementById("qty-minus").addEventListener("click", () => setQty(qty - 1));
  document.getElementById("qty-plus").addEventListener("click", () => setQty(qty + 1));
  // Pesan Sekarang: simpan ke keranjang, lalu arahkan ke Our Location (Find Us)
  orderBtn.addEventListener("click", () => {
    addToCart(product.id, qty);
    location.href = "lokasi.html";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initOrderButtons();
  initPlaceholderLinks();
  initMenuPage();
  initDetailPage();
});
