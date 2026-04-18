// --- main.js CLEAN VERSION ---

const firebaseConfig = {
    apiKey: "AIzaSyAjehGT99BpXXFqgx_fPjvcyPqZXaEKt28",
    authDomain: "adama-hotel-4b573.firebaseapp.com",
    databaseURL: "https://adama-hotel-4b573-default-rtdb.firebaseio.com",
    projectId: "adama-hotel-4b573",
    storageBucket: "adama-hotel-4b573.firebasestorage.app",
    messagingSenderId: "37812806794",
    appId: "1:37812806794:web:c2ff43f8322fbbd82db973"
};

if (typeof firebase !== 'undefined' && !firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let basket = JSON.parse(localStorage.getItem('nexus_basket')) || [];
let currentView = 'marketplace';
let isDiscounted = false;

document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') lucide.createIcons();
    updateBasketUI();
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat');
    loadShopItems(cat);
});

function loadShopItems(filter = null) {
    const grid = document.getElementById('jiji-list');
    if(!grid) return;
    db.ref('furniture_products').on('value', (snapshot) => {
        grid.innerHTML = '';
        snapshot.forEach(child => {
            const p = child.val();
            if(!filter || p.cat === filter) {
                const card = document.createElement('div');
                card.className = "jiji-card p-4 bg-white rounded-[30px] border border-gray-100 reveal";
                card.innerHTML = `<img src="${p.img}" class="w-full h-64 object-cover rounded-2xl mb-4">
                <div class="flex justify-between items-center mb-4"><h4 class="font-black text-xl uppercase">${p.title}</h4>
                <span class="text-xs font-bold px-3 py-1 bg-green-50 text-green-600 rounded-lg">${parseInt(p.price).toLocaleString()} ETB</span></div>
                <button onclick="addToBasket('${p.title}', ${p.price}, '${p.img}')" class="w-full bg-orange-500 text-white py-4 rounded-xl text-[10px] font-black uppercase">Add to Cart</button>`;
                grid.appendChild(card);
            }
        });
    });
}

function updateBasketUI() {
    const table = document.getElementById('cart-table-body');
    const badge = document.getElementById('nav-cart-badge');
    const subDisplay = document.getElementById('summary-subtotal');
    const totalDisplay = document.getElementById('summary-total');

    let subtotal = 0;
    if(table) table.innerHTML = '';

    basket.forEach((item, index) => {
        const itemTotal = item.price * (item.qty || 1);
        subtotal += itemTotal;
        if(table) {
            table.innerHTML += `<tr class="border-b"><td class="py-6 flex items-center gap-4"><img src="${item.img}" class="w-12 h-12 rounded-lg object-cover"><b>${item.name}</b></td>
            <td class="text-center">Br${item.price.toLocaleString()}</td>
            <td class="text-center"><div class="flex border w-fit mx-auto rounded-lg"><button onclick="changeQty(${index},-1)" class="px-2">-</button><div class="px-3">${item.qty || 1}</div><button onclick="changeQty(${index},1)" class="px-2">+</button></div></td>
            <td class="text-center font-bold text-orange-500">Br${itemTotal.toLocaleString()}</td>
            <td><button onclick="removeFromBasket(${index})" class="text-red-400">×</button></td></tr>`;
        }
    });

    if(badge) { badge.innerText = basket.length; badge.style.display = basket.length > 0 ? 'flex' : 'none'; }
    let final = isDiscounted ? subtotal * 0.5 : subtotal;
    if(subDisplay) subDisplay.innerText = subtotal.toLocaleString() + " ETB";
    if(totalDisplay) totalDisplay.innerText = final.toLocaleString() + " ETB";
}

function addToBasket(n, p, i) {
    const exist = basket.find(x => x.name === n);
    if(exist) exist.qty++; else basket.push({name:n, price:p, img:i, qty:1});
    localStorage.setItem('nexus_basket', JSON.stringify(basket));
    updateBasketUI();
    if(currentView === 'marketplace') switchView('cart');
}

function switchView(view) {
    currentView = view;
    const areas = ['view-marketplace', 'view-cart', 'view-checkout', 'view-finish'];
    areas.forEach(a => { if(document.getElementById(a)) document.getElementById(a).style.display = (a === `view-${view}`) ? 'block' : 'none'; });

    const s2 = document.getElementById('step-2-indicator');
    const s3 = document.getElementById('step-3-indicator');
    const l1 = document.getElementById('line-1');
    const l2 = document.getElementById('line-2');

    if(view === 'checkout' || view === 'finish') { s2.style.opacity = "1"; s2.style.color = "var(--primary)"; l1.style.background = "var(--primary)"; }
    if(view === 'finish') { s3.style.opacity = "1"; s3.style.color = "var(--primary)"; l2.style.background = "var(--primary)"; document.getElementById('shop-sidebar').style.display = 'none'; runFinishAnimation(); }
    if(view === 'cart') document.getElementById('main-action-btn').style.display = 'block';
    window.scrollTo(0,0);
}

function handleStepNavigation() {
    if(basket.length === 0) return alert("Basket is empty");
    if(currentView === 'marketplace') switchView('cart');
    else if(currentView === 'cart') switchView('checkout');
}

function applyDiscount() {
    if(document.getElementById('coupon-input').value.toUpperCase() === 'NEXUS50') {
        isDiscounted = true;
        document.getElementById('discount-row').classList.remove('hidden');
        updateBasketUI();
    }
}

function handleSearch() {
    const q = document.getElementById('search-input').value.toLowerCase();
    document.querySelectorAll('.jiji-card').forEach(c => {
        c.style.display = c.innerText.toLowerCase().includes(q) ? 'block' : 'none';
    });
}

function changeQty(i, a) {
    if(basket[i].qty + a > 0) basket[i].qty += a;
    localStorage.setItem('nexus_basket', JSON.stringify(basket));
    updateBasketUI();
}

function removeFromBasket(i) {
    basket.splice(i, 1);
    localStorage.setItem('nexus_basket', JSON.stringify(basket));
    updateBasketUI();
}

function runFinishAnimation() {
    lucide.createIcons();
    gsap.from("#success-icon", { scale: 0, rotation: -180, duration: 1, ease: "back.out(1.7)" });
    gsap.from("#view-finish h1", { y: 30, opacity: 0, duration: 0.8, delay: 0.4 });
}

// FINAL ORDER SUBMIT
const fForm = document.getElementById('final-checkout-form');
if(fForm) {
    fForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const data = {
            customerName: document.getElementById('order-fname').value + " " + document.getElementById('order-lname').value,
            customerPhone: document.getElementById('order-phone').value,
            location: document.getElementById('order-city').value,
            items: basket.map(i => `${i.qty}x ${i.name}`).join(', '),
            total: document.getElementById('summary-total').innerText,
            timestamp: Date.now()
        };
        db.ref('furniture_orders').push(data).then(() => {
            switchView('finish');
            localStorage.removeItem('nexus_basket');
            basket = [];
            updateBasketUI();
        });
    });
}