import { animate, scroll, cubicBezier } from 'https://cdn.jsdelivr.net/npm/motion@11.11.16/+esm';
import { products } from './products.js';

// 1. Motion One Scroll Parallax Reveal Logic
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion) {
    console.log('Reduced motion preference detected - skipping scroll animations');
} else {
    // Set up scroll-linked parallax animations
    const initScrollAnimations = () => {
        const image = document.querySelector('.scaler img');
        const firstSection = document.querySelector('main section.intro-section');
        const layers = document.querySelectorAll('.grid > .layer');

        if (!image || !firstSection || layers.length === 0) return;

        // Measure natural size (center cell grid size)
        const naturalWidth = image.offsetWidth || 180;
        const naturalHeight = image.offsetHeight || 130;

        // Viewport bounds
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        // Image shrink on scroll: from full screen down to natural grid cell size
        scroll(
            animate(image, {
                width: [viewportWidth, naturalWidth],
                height: [viewportHeight, naturalHeight]
            }, {
                width: { easing: cubicBezier(0.65, 0, 0.35, 1) },  // GSAP power2.inOut
                height: { easing: cubicBezier(0.42, 0, 0.58, 1) }  // GSAP power1.inOut
            }),
            {
                target: firstSection,
                offset: ['start start', '80% end end']
            }
        );

        // Layers scale and fade-in reveal with staggered curves
        const scaleEasings = [
            cubicBezier(0.42, 0, 0.58, 1), // Layer 1: GSAP power1.inOut
            cubicBezier(0.76, 0, 0.24, 1), // Layer 2: GSAP power3.inOut
            cubicBezier(0.87, 0, 0.13, 1)  // Layer 3: GSAP power4.inOut
        ];

        layers.forEach((layer, index) => {
            const endOffset = `${1 - (index * 0.05)} end`;

            // Fade: starts opacity 0, stays until 55%, then fades to 1
            scroll(
                animate(layer, {
                    opacity: [0, 0, 1]
                }, {
                    offset: [0, 0.55, 1],
                    easing: cubicBezier(0.61, 1, 0.88, 1) // GSAP sine.out
                }),
                {
                    target: firstSection,
                    offset: ['start start', endOffset]
                }
            );

            // Scale: starts scale 0, stays until 30%, then scales up to 1
            scroll(
                animate(layer, {
                    scale: [0, 0, 1]
                }, {
                    offset: [0, 0.3, 1],
                    easing: scaleEasings[index]
                }),
                {
                    target: firstSection,
                    offset: ['start start', endOffset]
                }
            );
        });
    };

    // Initialize after load to guarantee exact pixel dimension measures
    window.addEventListener('load', initScrollAnimations);
}


// 2. Cosmetics Store Dynamic Actions & Cart/Wishlist Management
document.addEventListener('DOMContentLoaded', () => {
    let cart = JSON.parse(localStorage.getItem('glamor_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('glamor_wishlist')) || [];
    let recentlyViewed = JSON.parse(localStorage.getItem('glamor_recently_viewed')) || [];

    // DOM References
    const cartToggle = document.getElementById('cart-toggle');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCart = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotalVal = document.getElementById('cart-subtotal-val');
    const cartCountBadge = document.getElementById('cart-count');
    const checkoutBtn = document.getElementById('checkout-btn');
    const toast = document.getElementById('toast-notification');

    const wishlistToggle = document.getElementById('wishlist-toggle');
    const wishlistToggleMobile = document.getElementById('wishlist-toggle-mobile');
    const wishlistDrawer = document.getElementById('wishlist-drawer');
    const wishlistOverlay = document.getElementById('wishlist-overlay');
    const closeWishlist = document.getElementById('close-wishlist');
    const wishlistItemsContainer = document.getElementById('wishlist-items');
    const wishlistCountDesktop = document.getElementById('wishlist-count-desktop');
    const wishlistCountMobile = document.getElementById('wishlist-count-mobile');

    const productModal = document.getElementById('product-modal');
    const modalContentContainer = document.getElementById('modal-content-container');

    const menuToggle = document.getElementById('menu-toggle');
    const menuDrawer = document.getElementById('menu-drawer');
    const menuOverlay = document.getElementById('menu-overlay');
    const closeMenu = document.getElementById('close-menu');

    const searchInput = document.getElementById('search-input');
    const searchSuggestions = document.getElementById('search-suggestions');
    const productGrid = document.getElementById('product-grid');
    const shopNowBtn = document.getElementById('shop-now-btn');

    // Sticky Navigation Shadow & Blur
    const headerEl = document.querySelector('.header');
    if (headerEl) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 30) {
                headerEl.classList.add('header-scrolled');
            } else {
                headerEl.classList.remove('header-scrolled');
            }
        });
    }

    // Back to Top Button
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Drawers Open / Close Actions
    function openCartDrawer() {
        closeWishlistDrawer();
        closeMenuDrawer();
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeCartDrawer() {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (cartToggle) cartToggle.addEventListener('click', openCartDrawer);
    if (closeCart) closeCart.addEventListener('click', closeCartDrawer);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCartDrawer);

    function openWishlistDrawer() {
        closeCartDrawer();
        closeMenuDrawer();
        wishlistDrawer.classList.add('active');
        wishlistOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeWishlistDrawer() {
        if (wishlistDrawer) wishlistDrawer.classList.remove('active');
        if (wishlistOverlay) wishlistOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (wishlistToggle) wishlistToggle.addEventListener('click', openWishlistDrawer);
    if (closeWishlist) closeWishlist.addEventListener('click', closeWishlistDrawer);
    if (wishlistOverlay) wishlistOverlay.addEventListener('click', closeWishlistDrawer);

    function openMenuDrawer() {
        closeCartDrawer();
        closeWishlistDrawer();
        menuDrawer.classList.add('active');
        menuOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeMenuDrawer() {
        menuDrawer.classList.remove('active');
        menuOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (menuToggle) menuToggle.addEventListener('click', openMenuDrawer);
    if (closeMenu) closeMenu.addEventListener('click', closeMenuDrawer);
    if (menuOverlay) menuOverlay.addEventListener('click', closeMenuDrawer);

    // Toast Messages
    function showToast(message = "Added to bag!") {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    // Cart Core Business Logic
    function saveCart() {
        localStorage.setItem('glamor_cart', JSON.stringify(cart));
        updateCartUI();
    }

    function addToCart(id, name, price, category, img) {
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: name,
                price: parseFloat(price),
                category: category,
                img: img,
                quantity: 1
            });
        }
        
        // Bounce badge
        if (cartCountBadge) {
            cartCountBadge.classList.remove('bounce');
            void cartCountBadge.offsetWidth; // Reflow reset
            cartCountBadge.classList.add('bounce');
        }

        saveCart();
        showToast(`${name} added to bag!`);
    }

    function updateQuantity(id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(item => item.id !== id);
            }
            saveCart();
        }
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        showToast("Item removed from bag.");
    }

    function updateCartUI() {
        if (!cartCountBadge) return;
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountBadge.textContent = totalItems;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fas fa-shopping-bag"></i>
                    <p>Your bag is empty.</p>
                </div>
            `;
            if (cartSubtotalVal) cartSubtotalVal.textContent = "₹0.00";
        } else {
            cartItemsContainer.innerHTML = '';
            let subtotal = 0;

            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;

                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                itemElement.innerHTML = `
                    <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h5>${item.name}</h5>
                        <span>${item.category}</span>
                        <div class="cart-item-actions">
                            <div class="qty-control">
                                <button class="qty-btn minus-btn" data-id="${item.id}"><i class="fas fa-minus"></i></button>
                                <span class="qty-val">${item.quantity}</span>
                                <button class="qty-btn plus-btn" data-id="${item.id}"><i class="fas fa-plus"></i></button>
                            </div>
                            <span class="cart-item-price">₹${itemTotal.toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                    <button class="remove-item-btn" data-id="${item.id}" aria-label="Remove item"><i class="fas fa-trash-alt"></i></button>
                `;
                cartItemsContainer.appendChild(itemElement);
            });

            if (cartSubtotalVal) cartSubtotalVal.textContent = `₹${subtotal.toLocaleString('en-IN')}`;
        }

        attachCartItemListeners();
    }

    function attachCartItemListeners() {
        if (!cartItemsContainer) return;
        const plusBtns = cartItemsContainer.querySelectorAll('.plus-btn');
        plusBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                updateQuantity(id, 1);
            });
        });

        const minusBtns = cartItemsContainer.querySelectorAll('.minus-btn');
        minusBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                updateQuantity(id, -1);
            });
        });

        const removeBtns = cartItemsContainer.querySelectorAll('.remove-item-btn');
        removeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                removeFromCart(id);
            });
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showToast("Please add items to your bag first.");
                return;
            }
            showToast("Processing Order... Thank you!");
            setTimeout(() => {
                cart = [];
                saveCart();
                closeCartDrawer();
                alert("🎉 Order placed successfully! Thank you for shopping with Glamor.");
            }, 1000);
        });
    }

    // Wishlist Business Logic
    function saveWishlist() {
        localStorage.setItem('glamor_wishlist', JSON.stringify(wishlist));
        updateWishlistUI();
    }

    function toggleWishlist(id, name) {
        const index = wishlist.indexOf(id);
        if (index > -1) {
            wishlist.splice(index, 1);
            showToast(`${name} removed from wishlist.`);
        } else {
            wishlist.push(id);
            showToast(`${name} added to wishlist!`);
            
            if (wishlistCountDesktop) {
                wishlistCountDesktop.classList.remove('bounce');
                void wishlistCountDesktop.offsetWidth;
                wishlistCountDesktop.classList.add('bounce');
            }
            if (wishlistCountMobile) {
                wishlistCountMobile.classList.remove('bounce');
                void wishlistCountMobile.offsetWidth;
                wishlistCountMobile.classList.add('bounce');
            }
        }
        saveWishlist();
        updateCardHeartStates();
    }

    function updateCardHeartStates() {
        const heartButtons = document.querySelectorAll('.wishlist-card-btn');
        heartButtons.forEach(btn => {
            const id = parseInt(btn.getAttribute('data-id'));
            if (wishlist.includes(id)) {
                btn.classList.add('active');
                btn.innerHTML = '<i class="fas fa-heart"></i>';
            } else {
                btn.classList.remove('active');
                btn.innerHTML = '<i class="far fa-heart"></i>';
            }
        });
    }

    function updateWishlistUI() {
        if (!wishlistItemsContainer) return;
        const totalWishlist = wishlist.length;
        if (wishlistCountDesktop) wishlistCountDesktop.textContent = totalWishlist;
        if (wishlistCountMobile) {
            wishlistCountMobile.textContent = totalWishlist;
            wishlistCountMobile.style.display = totalWishlist > 0 ? 'flex' : 'none';
        }

        if (wishlist.length === 0) {
            wishlistItemsContainer.innerHTML = `
                <div class="empty-wishlist-message">
                    <i class="far fa-heart"></i>
                    <p>Your wishlist is empty.</p>
                </div>
            `;
        } else {
            wishlistItemsContainer.innerHTML = '';
            wishlist.forEach(id => {
                const product = products.find(p => p.id === id);
                if (product) {
                    const itemElement = document.createElement('div');
                    itemElement.classList.add('wishlist-item');
                    itemElement.innerHTML = `
                        <img src="${product.img}" alt="${product.name}" class="wishlist-item-img">
                        <div class="wishlist-item-details">
                            <h5>${product.name}</h5>
                            <span>${product.category}</span>
                            <span style="font-weight:600; color:var(--text-color); margin-top:2px;">₹${product.price.toLocaleString('en-IN')}</span>
                            <div class="wishlist-item-actions">
                                <button class="wishlist-add-to-cart-btn" data-id="${product.id}">Add to Bag</button>
                                <button class="remove-wishlist-item-btn" data-id="${product.id}" aria-label="Remove wishlist item"><i class="fas fa-trash-alt"></i></button>
                            </div>
                        </div>
                    `;
                    wishlistItemsContainer.appendChild(itemElement);
                }
            });

            // Attach listeners inside wishlist drawer
            const addBtns = wishlistItemsContainer.querySelectorAll('.wishlist-add-to-cart-btn');
            addBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.currentTarget.getAttribute('data-id'));
                    const product = products.find(p => p.id === id);
                    if (product) {
                        addToCart(product.id, product.name, product.price, product.category, product.img);
                    }
                });
            });

            const removeWishBtns = wishlistItemsContainer.querySelectorAll('.remove-wishlist-item-btn');
            removeWishBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.currentTarget.getAttribute('data-id'));
                    const product = products.find(p => p.id === id);
                    if (product) {
                        toggleWishlist(product.id, product.name);
                    }
                });
            });
        }
    }

    // Product Card Helper: Click Card to Open Detail Modal
    function attachProductCardClickListeners(card) {
        const id = parseInt(card.getAttribute('data-id'));
        
        card.addEventListener('click', (e) => {
            if (e.target.closest('.add-to-cart-overlay-btn') || e.target.closest('.wishlist-card-btn')) {
                return; // Let overlay buttons run their triggers
            }
            openProductModal(id);
        });

        const addToCartBtn = card.querySelector('.add-to-cart-overlay-btn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const name = card.getAttribute('data-name') || card.querySelector('h4').textContent;
                const price = card.getAttribute('data-price') || parseFloat(card.querySelector('.price').textContent.replace('₹', '').replace(/,/g, ''));
                const category = card.getAttribute('data-category') || card.querySelector('.product-info span').textContent;
                const img = card.getAttribute('data-img') || card.querySelector('.product-img-wrapper img').getAttribute('src');
                addToCart(id, name, price, category, img);
            });
        }

        const wishBtn = card.querySelector('.wishlist-card-btn');
        if (wishBtn) {
            wishBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const name = card.getAttribute('data-name') || card.querySelector('h4').textContent;
                toggleWishlist(id, name);
            });
        }
    }

    // Attach initial cards
    const initialCards = document.querySelectorAll('.product-card');
    initialCards.forEach(card => attachProductCardClickListeners(card));

    // Modal Action
    function openProductModal(id) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        // Add to recently viewed
        addToRecentlyViewed(id);

        const isWish = wishlist.includes(product.id);
        const wishClass = isWish ? 'active' : '';
        const wishIcon = isWish ? 'fas fa-heart' : 'far fa-heart';

        modalContentContainer.innerHTML = `
            <button class="close-modal-btn" id="close-modal" aria-label="Close modal"><i class="fas fa-times"></i></button>
            <div class="modal-image-sec">
                <img src="${product.img}" alt="${product.name}">
            </div>
            <div class="modal-info-sec">
                <span class="category">${product.category}</span>
                <h2>${product.name}</h2>
                <div class="rating-row">
                    <div class="stars">
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star"></i>
                        <i class="fas fa-star-half-alt"></i>
                    </div>
                    <span class="reviews-count">(${product.reviewsCount} reviews)</span>
                </div>
                <div class="price">₹${product.price.toLocaleString('en-IN')}</div>
                <p class="description">${product.description}</p>
                
                <div class="modal-tabs">
                    <button class="modal-tab-btn active" data-tab="ingredients">Ingredients</button>
                    <button class="modal-tab-btn" data-tab="usage">How to Use</button>
                </div>
                
                <div class="modal-tab-content active" id="tab-ingredients">
                    <p>${product.ingredients}</p>
                </div>
                <div class="modal-tab-content" id="tab-usage">
                    <p>${product.usage}</p>
                </div>

                <div class="selector-row">
                    <div class="selector-title">Size</div>
                    <div class="size-options">
                        <button class="size-option active">50 ml</button>
                        <button class="size-option">100 ml</button>
                    </div>
                </div>

                <div class="modal-actions">
                    <button class="modal-add-to-cart" id="modal-add-btn">
                        <i class="fas fa-shopping-bag"></i> Add to bag
                    </button>
                    <button class="modal-wishlist-toggle ${wishClass}" id="modal-wish-btn" aria-label="Toggle wishlist">
                        <i class="${wishIcon}"></i>
                    </button>
                </div>
            </div>
        `;

        productModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Listeners for Modal
        const closeModalBtn = document.getElementById('close-modal');
        closeModalBtn.addEventListener('click', closeProductModal);

        const tabBtns = modalContentContainer.querySelectorAll('.modal-tab-btn');
        const tabContents = modalContentContainer.querySelectorAll('.modal-tab-content');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetTab = e.currentTarget.getAttribute('data-tab');
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));

                e.currentTarget.classList.add('active');
                document.getElementById(`tab-${targetTab}`).classList.add('active');
            });
        });

        const sizeOptions = modalContentContainer.querySelectorAll('.size-option');
        sizeOptions.forEach(opt => {
            opt.addEventListener('click', (e) => {
                sizeOptions.forEach(o => o.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        const modalAddBtn = document.getElementById('modal-add-btn');
        modalAddBtn.addEventListener('click', () => {
            addToCart(product.id, product.name, product.price, product.category, product.img);
        });

        const modalWishBtn = document.getElementById('modal-wish-btn');
        modalWishBtn.addEventListener('click', () => {
            toggleWishlist(product.id, product.name);
            const isWishNow = wishlist.includes(product.id);
            if (isWishNow) {
                modalWishBtn.classList.add('active');
                modalWishBtn.innerHTML = '<i class="fas fa-heart"></i>';
            } else {
                modalWishBtn.classList.remove('active');
                modalWishBtn.innerHTML = '<i class="far fa-heart"></i>';
            }
        });
    }

    function closeProductModal() {
        if (productModal) productModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (productModal) {
        productModal.addEventListener('click', (e) => {
            if (e.target === productModal) {
                closeProductModal();
            }
        });
    }

    // Recently Viewed Products Logic
    function addToRecentlyViewed(id) {
        recentlyViewed = recentlyViewed.filter(viewedId => viewedId !== id);
        recentlyViewed.unshift(id);
        if (recentlyViewed.length > 4) {
            recentlyViewed.pop();
        }
        localStorage.setItem('glamor_recently_viewed', JSON.stringify(recentlyViewed));
        renderRecentlyViewed();
    }

    function renderRecentlyViewed() {
        const container = document.getElementById('recently-viewed-grid');
        if (!container) return;

        if (recentlyViewed.length === 0) {
            const section = document.querySelector('.recently-viewed-section');
            if (section) section.style.display = 'none';
            return;
        }

        const section = document.querySelector('.recently-viewed-section');
        if (section) section.style.display = '';

        container.innerHTML = '';
        recentlyViewed.forEach(id => {
            const product = products.find(p => p.id === id);
            if (product) {
                const card = document.createElement('div');
                card.classList.add('product-card');
                card.setAttribute('data-id', product.id);
                card.innerHTML = `
                    <div class="product-img-wrapper">
                        <img src="${product.img}" alt="${product.name}" loading="lazy">
                        <button class="wishlist-card-btn" aria-label="Add ${product.name} to Wishlist" data-id="${product.id}">
                            <i class="far fa-heart"></i>
                        </button>
                        <button class="add-to-cart-overlay-btn" aria-label="Add ${product.name} to Cart">
                            <i class="fas fa-plus"></i> explore
                        </button>
                    </div>
                    <div class="product-info">
                        <span>${product.category}</span>
                        <h4>${product.name}</h4>
                        <p class="price">₹${product.price.toLocaleString('en-IN')}</p>
                    </div>
                `;
                
                attachProductCardClickListeners(card);
                container.appendChild(card);
            }
        });
        updateCardHeartStates();
    }

    // Dynamic Search suggestions
    if (searchInput && searchSuggestions) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            if (query.length < 1) {
                searchSuggestions.classList.remove('active');
                return;
            }

            const matchingProducts = products.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.category.toLowerCase().includes(query)
            ).slice(0, 5);

            if (matchingProducts.length === 0) {
                searchSuggestions.innerHTML = `
                    <div class="suggestion-item" style="cursor: default; color: var(--secondary-text);">
                        <i class="fas fa-info-circle"></i> No matches found
                    </div>
                `;
            } else {
                searchSuggestions.innerHTML = '';
                
                const header = document.createElement('div');
                header.classList.add('suggestion-header');
                header.textContent = "Suggestions";
                searchSuggestions.appendChild(header);

                matchingProducts.forEach(product => {
                    const item = document.createElement('div');
                    item.classList.add('suggestion-item');
                    item.innerHTML = `
                        <img src="${product.img}" alt="${product.name}">
                        <div>
                            <span style="font-weight: 500;">${product.name}</span>
                            <div style="font-size: 0.75rem; color: var(--secondary-text);">₹${product.price.toLocaleString('en-IN')}</div>
                        </div>
                        <span class="item-category">${product.category}</span>
                    `;
                    
                    item.addEventListener('click', () => {
                        openProductModal(product.id);
                        searchInput.value = '';
                        searchSuggestions.classList.remove('active');
                    });
                    
                    searchSuggestions.appendChild(item);
                });
            }
            searchSuggestions.classList.add('active');
        });

        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
                searchSuggestions.classList.remove('active');
            }
        });
    }

    // Mobile Bottom Navigation Click Handling
    const bottomNavItems = document.querySelectorAll('.bottom-nav .nav-item');
    bottomNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const tab = item.getAttribute('data-tab');

            if (tab === 'home') {
                if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('shopping%20website.html') || window.location.pathname.endsWith('shopping website.html')) {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    window.location.href = 'index.html';
                }
            } else if (tab === 'search') {
                if (window.location.pathname.endsWith('shop.html')) {
                    if (searchInput) {
                        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        searchInput.focus();
                    }
                } else {
                    window.location.href = 'shop.html?focus=search';
                }
            } else if (tab === 'heart') {
                openWishlistDrawer();
            } else if (tab === 'user') {
                showToast("Account profile coming soon!");
            }
        });
    });

    // Handle incoming redirect queries
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('focus') === 'search' && searchInput) {
        setTimeout(() => {
            searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            searchInput.focus();
        }, 800);
    }

    // Dynamic Shop Page Catalog Rendering and Filtering
    const shopProductGrid = document.getElementById('shop-product-grid');
    if (shopProductGrid) {
        let activeCategories = [];
        let minPrice = 0;
        let maxPrice = Infinity;
        let sortBy = 'popular';

        const categoryCheckboxes = document.querySelectorAll('.category-filter');
        const minPriceInput = document.getElementById('min-price');
        const maxPriceInput = document.getElementById('max-price');
        const sortSelect = document.getElementById('sort-select');
        const filterToggleBtn = document.getElementById('filter-toggle-btn');
        const shopSidebar = document.getElementById('shop-sidebar');
        const resultsCountEl = document.getElementById('results-count');

        // category query checking
        const categoryQuery = urlParams.get('category');
        if (categoryQuery) {
            categoryCheckboxes.forEach(chk => {
                if (chk.value.toLowerCase() === categoryQuery.toLowerCase()) {
                    chk.checked = true;
                    activeCategories.push(chk.value.toUpperCase());
                }
            });
        }

        renderShopSkeletons();

        // Simulate fetch load with skeleton loader
        setTimeout(() => {
            filterAndRenderProducts();
        }, 600);

        if (filterToggleBtn && shopSidebar) {
            filterToggleBtn.addEventListener('click', () => {
                shopSidebar.classList.toggle('active');
                filterToggleBtn.innerHTML = shopSidebar.classList.contains('active') ? 
                    '<i class="fas fa-times"></i> Close Filters' : 
                    '<i class="fas fa-filter"></i> Filters';
            });
        }

        categoryCheckboxes.forEach(chk => {
            chk.addEventListener('change', () => {
                activeCategories = Array.from(categoryCheckboxes)
                    .filter(c => c.checked)
                    .map(c => c.value);
                triggerFilterChange();
            });
        });

        if (minPriceInput) {
            minPriceInput.addEventListener('input', () => {
                minPrice = parseFloat(minPriceInput.value) || 0;
                triggerFilterChange();
            });
        }
        if (maxPriceInput) {
            maxPriceInput.addEventListener('input', () => {
                maxPrice = parseFloat(maxPriceInput.value) || Infinity;
                triggerFilterChange();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                sortBy = sortSelect.value;
                triggerFilterChange();
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                triggerFilterChange();
            });
        }

        function triggerFilterChange() {
            renderShopSkeletons();
            setTimeout(() => {
                filterAndRenderProducts();
            }, 300);
        }

        function renderShopSkeletons() {
            shopProductGrid.innerHTML = '';
            for (let i = 0; i < 8; i++) {
                const skeleton = document.createElement('div');
                skeleton.classList.add('skeleton-card');
                skeleton.innerHTML = `
                    <div class="skeleton-image"></div>
                    <div class="skeleton-info">
                        <div class="skeleton-line category"></div>
                        <div class="skeleton-line title"></div>
                        <div class="skeleton-line price"></div>
                    </div>
                `;
                shopProductGrid.appendChild(skeleton);
            }
        }

        function filterAndRenderProducts() {
            let filtered = [...products];

            if (activeCategories.length > 0) {
                filtered = filtered.filter(p => activeCategories.includes(p.category));
            }

            filtered = filtered.filter(p => p.price >= minPrice && p.price <= maxPrice);

            if (searchInput) {
                const q = searchInput.value.toLowerCase().trim();
                if (q) {
                    filtered = filtered.filter(p => 
                        p.name.toLowerCase().includes(q) || 
                        p.category.toLowerCase().includes(q)
                    );
                }
            }

            if (sortBy === 'low-to-high') {
                filtered.sort((a, b) => a.price - b.price);
            } else if (sortBy === 'high-to-low') {
                filtered.sort((a, b) => b.price - a.price);
            } else if (sortBy === 'a-to-z') {
                filtered.sort((a, b) => a.name.localeCompare(b.name));
            } else if (sortBy === 'rating') {
                filtered.sort((a, b) => b.rating - a.rating);
            }

            if (resultsCountEl) {
                resultsCountEl.textContent = `${filtered.length} products found`;
            }

            shopProductGrid.innerHTML = '';
            if (filtered.length === 0) {
                shopProductGrid.innerHTML = `
                    <div class="no-results" style="grid-column: 1 / -1; text-align: center; padding: 4rem 1.5rem; color: var(--secondary-text);">
                        <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; color: #E0DDD5;"></i>
                        <h5 style="font-size: 1.1rem; font-weight: 600; color: var(--text-color); margin-bottom: 0.2rem;">No products match filters</h5>
                        <p style="font-size: 0.9rem;">Try checking another category or clearing search terms.</p>
                    </div>
                `;
            } else {
                filtered.forEach(product => {
                    const card = document.createElement('div');
                    card.classList.add('product-card');
                    card.setAttribute('data-id', product.id);
                    card.innerHTML = `
                        <div class="product-img-wrapper">
                            <img src="${product.img}" alt="${product.name}" loading="lazy">
                            <button class="wishlist-card-btn" aria-label="Add ${product.name} to Wishlist" data-id="${product.id}">
                                <i class="far fa-heart"></i>
                            </button>
                            <button class="add-to-cart-overlay-btn" aria-label="Add ${product.name} to Cart">
                                <i class="fas fa-plus"></i> explore
                            </button>
                        </div>
                        <div class="product-info">
                            <span>${product.category}</span>
                            <h4>${product.name}</h4>
                            <p class="price">₹${product.price.toLocaleString('en-IN')}</p>
                        </div>
                    `;
                    attachProductCardClickListeners(card);
                    shopProductGrid.appendChild(card);
                });
            }
            updateCardHeartStates();
        }
    }

    // Contact Form Submission & Inline Validation
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nameInput = document.getElementById('form-name');
            const emailInput = document.getElementById('form-email');
            const msgInput = document.getElementById('form-message');
            
            let isValid = true;
            
            if (nameInput.value.trim().length === 0) {
                nameInput.closest('.form-group').classList.add('invalid');
                isValid = false;
            } else {
                nameInput.closest('.form-group').classList.remove('invalid');
            }
            
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value.trim())) {
                emailInput.closest('.form-group').classList.add('invalid');
                isValid = false;
            } else {
                emailInput.closest('.form-group').classList.remove('invalid');
            }
            
            if (msgInput.value.trim().length < 5) {
                msgInput.closest('.form-group').classList.add('invalid');
                isValid = false;
            } else {
                msgInput.closest('.form-group').classList.remove('invalid');
            }
            
            if (isValid) {
                const submitBtn = contactForm.querySelector('.form-submit-btn');
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
                
                setTimeout(() => {
                    showToast("Message sent! We will contact you soon.");
                    contactForm.reset();
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Send Message';
                }, 1500);
            }
        });

        const formFields = contactForm.querySelectorAll('.form-input, .form-textarea');
        formFields.forEach(field => {
            field.addEventListener('input', () => {
                field.closest('.form-group').classList.remove('invalid');
            });
        });
    }

    // Set Active State Nav links by examining pathname
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    const menuLinks = document.querySelectorAll('.menu-link');

    function highlightActiveLink(links) {
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && currentPath.endsWith(href)) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
        
        const isHome = currentPath === '/' || currentPath.endsWith('index.html') || currentPath.endsWith('shopping%20website.html') || currentPath.endsWith('shopping website.html');
        if (isHome) {
            links.forEach(link => {
                if (link.getAttribute('href') === 'index.html') {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            });
        }
    }

    highlightActiveLink(navLinks);
    highlightActiveLink(menuLinks);

    // Initial load UI renders
    updateCartUI();
    updateWishlistUI();
    updateCardHeartStates();
    renderRecentlyViewed();
});
