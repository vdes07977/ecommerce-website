document.addEventListener('DOMContentLoaded', () => {
    // Navigation Logic
    const hamburger = document.querySelector('.hamburger');
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        nav.classList.toggle('active');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            nav.classList.remove('active');
        });
    });

    // Cart Logic
    const cartOverlay = document.getElementById('cartOverlay');
    const cartToggle = document.getElementById('cartToggle');
    const closeCart = document.getElementById('closeCart');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotal');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');

    // Promo Code Logic
    const promoInput = document.getElementById('promoInput');
    const applyPromoBtn = document.getElementById('applyPromoBtn');
    const promoMessage = document.getElementById('promoMessage');

    let cart = [];
    let isPromoApplied = false;
    const PROMO_CODE = "VD20";
    const DISCOUNT_RATE = 0.20;

    // Open/Close Cart
    cartToggle.addEventListener('click', () => {
        cartOverlay.classList.add('active');
    });

    closeCart.addEventListener('click', () => {
        cartOverlay.classList.remove('active');
    });

    cartOverlay.addEventListener('click', (e) => {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });

    // Add to Cart Functionality
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));

            addToCart(id, name, price);
            cartOverlay.classList.add('active'); // Open cart when item added
        });
    });

    function addToCart(id, name, price) {
        // Check if item already exists
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });
        }

        // Reset promo if items change? Let's keep it simple: If items change, we might want to re-validate, 
        // but for now let's just re-calculate total.
        renderCart();
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        renderCart();
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
            cartCount.textContent = '0';
            cartTotal.textContent = '₹0.00';
            isPromoApplied = false; // Reset promo on empty cart
            promoMessage.textContent = '';
            promoInput.value = '';
            return;
        }

        cart.forEach(item => {
            total += item.price * item.quantity;

            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            itemEl.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>₹${item.price.toLocaleString()} x ${item.quantity}</p>
                </div>
                <button class="remove-item" data-id="${item.id}">Remove</button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        // Add event listeners to remove buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                removeFromCart(e.target.getAttribute('data-id'));
            });
        });

        // Update counts
        const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
        cartCount.textContent = totalCount;

        // Calculate Final Price with Discount
        let finalPrice = total;
        if (isPromoApplied) {
            const discountAmount = total * DISCOUNT_RATE;
            finalPrice = total - discountAmount;
            promoMessage.textContent = `Promo code applied! You saved ₹${discountAmount.toLocaleString()}`;
            promoMessage.className = 'success';
        } else {
            promoMessage.textContent = '';
            promoMessage.className = '';
        }

        cartTotal.textContent = '₹' + finalPrice.toLocaleString();
    }

    // Apply Promo Code
    applyPromoBtn.addEventListener('click', () => {
        const inputCode = promoInput.value.trim().toUpperCase();

        if (cart.length === 0) {
            promoMessage.textContent = 'Add items to cart first.';
            promoMessage.className = 'error';
            return;
        }

        if (isPromoApplied) {
            promoMessage.textContent = 'Promo code already applied.';
            promoMessage.className = 'error';
            return;
        }

        if (inputCode === PROMO_CODE) {
            isPromoApplied = true;
            renderCart();
            promoMessage.textContent = 'Promo code applied! You saved 20%';
            promoMessage.className = 'success';
        } else {
            promoMessage.textContent = 'Invalid promo code.';
            promoMessage.className = 'error';
        }
    });

});
