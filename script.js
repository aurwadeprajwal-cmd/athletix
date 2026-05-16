/* =============================================
   ELITE SPORTS STORE — script.js
   Handles: Navbar, Cart, Filters, Animations,
            Forms, Scroll Effects, Toast Alerts
   ============================================= */

"use strict";

// ===================== UTILITY HELPERS =====================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// Show a quick toast notification
function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

// ===================== NAVBAR — STICKY + HIGHLIGHT =====================
const navbar   = $('#navbar');
const navLinks = $$('.nav-link');
const hamburger = $('#hamburger');
const navMenu   = $('#navLinks');

// Add "scrolled" class when page scrolls past threshold
window.addEventListener('scroll', () => {
  // Sticky navbar style
  navbar.classList.toggle('scrolled', window.scrollY > 40);

  // Back-to-top visibility
  const backBtn = $('#backToTop');
  backBtn.classList.toggle('visible', window.scrollY > 400);

  // Active nav link based on section in view
  highlightActiveSection();
});

// Determine which section is currently visible and mark nav link
function highlightActiveSection() {
  const sections = $$('section[id]');
  let current = '';

  sections.forEach(sec => {
    const top = sec.offsetTop - 100;
    if (window.scrollY >= top) current = sec.id;
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}

// Hamburger toggle for mobile menu
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMenu.classList.toggle('open');
});

// Close mobile menu when a link is clicked
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  }
});

// ===================== SCROLL REVEAL ANIMATIONS =====================
// IntersectionObserver triggers "reveal" class items to fade-in
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger child reveals with delay
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

$$('.reveal').forEach(el => revealObserver.observe(el));

// Stagger reveals inside grids
function staggerReveal(containerSel, itemSel, delay = 80) {
  $$(containerSel).forEach(container => {
    const items = $$(itemSel, container);
    items.forEach((item, i) => {
      item.style.transitionDelay = (i * delay) + 'ms';
    });
  });
}

staggerReveal('.categories-grid', '.cat-card');
staggerReveal('.products-grid',   '.product-card', 60);

// ===================== CART STATE =====================
let cart = [];

// DOM refs for cart UI
const cartSidebar  = $('#cartSidebar');
const cartOverlay  = $('#cartOverlay');
const cartItemsEl  = $('#cartItems');
const cartCountEl  = $('#cartCount');
const cartTotalEl  = $('#cartTotal');
const cartFooterEl = $('#cartFooter');

// Open cart
function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Close cart
function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Add item to cart
function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  updateCartUI();
  showToast(`✅ "${name}" added to cart!`);
  animateCartCount();
}

// Animate the cart badge
function animateCartCount() {
  cartCountEl.classList.add('bump');
  setTimeout(() => cartCountEl.classList.remove('bump'), 300);
}

// Update total item count badge
function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = total;
}

// Re-render cart items list
function updateCartUI() {
  updateCartCount();

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    cartFooterEl.style.display = 'none';
    return;
  }

  cartFooterEl.style.display = 'block';

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotalEl.textContent = '₹' + total.toLocaleString('en-IN');

  cartItemsEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <div style="flex:1;">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${idx}, -1)"><i class="fas fa-minus"></i></button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${idx}, 1)"><i class="fas fa-plus"></i></button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
        <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${idx})">
          <i class="fas fa-trash-alt"></i> Remove
        </button>
      </div>
    </div>
  `).join('');
}

// Change quantity (+/-). Remove if quantity reaches 0.
window.changeQty = function(idx, delta) {
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
};

// Remove item from cart
window.removeFromCart = function(idx) {
  const name = cart[idx].name;
  cart.splice(idx, 1);
  updateCartUI();
  showToast(`🗑️ "${name}" removed from cart.`);
};

// Wire up all "Add to Cart" buttons
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-to-cart');
  if (!btn) return;

  const name  = btn.dataset.name;
  const price = parseInt(btn.dataset.price);
  addToCart(name, price);

  // Brief visual feedback on button
  btn.innerHTML = '<i class="fas fa-check"></i> Added!';
  btn.style.background = '#17a34a';
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-cart-plus"></i> Add to Cart';
    btn.style.background = '';
  }, 1500);
});

// Checkout button (demo)
$$('.checkout-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    showToast('🎉 Proceeding to checkout… (demo)');
    closeCart();
  });
});

// ===================== PRODUCT FILTER TABS =====================
const filterBtns   = $$('.filter-btn');
const productCards = $$('.product-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Update active state
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;

    productCards.forEach(card => {
      const category = card.dataset.category;
      const show = filter === 'all' || category === filter;

      if (show) {
        card.classList.remove('hidden');
        card.style.animation = 'none';
        // Trigger reflow
        card.offsetHeight;
        card.style.animation = '';
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ===================== WISHLIST BUTTON TOGGLE =====================
document.addEventListener('click', (e) => {
  const wishBtn = e.target.closest('.wishlist-btn');
  if (!wishBtn) return;

  const icon = wishBtn.querySelector('i');
  const isWished = icon.classList.contains('fa-solid');

  if (isWished) {
    icon.classList.remove('fa-solid');
    icon.classList.add('fas');
    wishBtn.style.color = '';
    showToast('💔 Removed from wishlist.');
  } else {
    icon.classList.remove('fas');
    icon.classList.add('fa-solid');
    wishBtn.style.color = '#e8213a';
    showToast('❤️ Added to wishlist!');
  }
});

// ===================== CONTACT FORM =====================
const contactForm  = $('#contactForm');
const formSuccess  = $('#formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name    = $('#name').value.trim();
    const email   = $('#email').value.trim();
    const message = $('#message').value.trim();

    // Basic validation
    if (!name) { showToast('⚠️ Please enter your name.'); return; }
    if (!email || !email.includes('@')) { showToast('⚠️ Please enter a valid email.'); return; }
    if (!message) { showToast('⚠️ Please enter a message.'); return; }

    // Simulate form submission (demo)
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
      submitBtn.disabled = false;
      contactForm.reset();
      formSuccess.style.display = 'flex';
      setTimeout(() => { formSuccess.style.display = 'none'; }, 4000);
    }, 1800);
  });
}

// ===================== NEWSLETTER FORM =====================
const newsletterForm = $('#newsletterForm');

if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input').value.trim();
    if (!email || !email.includes('@')) {
      showToast('⚠️ Please enter a valid email.');
      return;
    }
    newsletterForm.reset();
    showToast('🎉 Subscribed! Welcome to Elite Sports.');
  });
}

// ===================== BACK TO TOP =====================
$('#backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===================== SMOOTH SCROLL FOR NAV ANCHORS =====================
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = target.offsetTop - 72;
    window.scrollTo({ top: offset, behavior: 'smooth' });
  });
});

// ===================== CATEGORY CARDS CLICK SCROLL TO PRODUCTS =====================
$$('.cat-card').forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('.cat-shop-btn')) return; // Let link handle it
    const cat = card.dataset.cat;
    // Filter products
    const matchBtn = $$(`.filter-btn[data-filter="${cat}"]`)[0];
    if (matchBtn) matchBtn.click();
    // Scroll to products
    const sec = $('#products');
    if (sec) window.scrollTo({ top: sec.offsetTop - 72, behavior: 'smooth' });
  });
});

// ===================== HERO PARALLAX =====================
window.addEventListener('scroll', () => {
  const hero = $('.hero');
  if (!hero) return;
  const scrolled = window.scrollY;
  // Subtle parallax on hero background shapes
  $$('.hero-shape').forEach((shape, i) => {
    const speed = 0.08 + i * 0.04;
    shape.style.transform = `translateY(${scrolled * speed}px)`;
  });
});

// ===================== INIT =====================
(function init() {
  updateCartUI();
  // Trigger active section on load
  highlightActiveSection();
  console.log('%c⚡ Elite Sports Store Loaded!', 'color:#e8213a;font-size:14px;font-weight:bold;');
})();
