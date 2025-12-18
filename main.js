
// حفظ العناصر المفضلة في localStorage
function saveFavorites() {
    const favorites = Array.from(document.querySelectorAll('.favorite-icon.active, .product-favorite-icon.active'))
        .map(icon => icon.closest('[data-id]')?.getAttribute('data-id')).filter(Boolean);
    localStorage.setItem('dipndip_favorites', JSON.stringify(favorites));
}

// حفظ سلة التسوق في localStorage
function saveCart() {
    const cart = JSON.parse(localStorage.getItem('dipndip_cart') || '{}');
    localStorage.setItem('dipndip_cart', JSON.stringify(cart));
}

// تحميل العناصر المفضلة من localStorage
function loadFavorites() {
    try {
        const favorites = JSON.parse(localStorage.getItem('dipndip_favorites') || '[]');
        favorites.forEach(id => {
            const icon = document.querySelector(`[data-id="${id}"] .favorite-icon, [data-id="${id}"] .product-favorite-icon`);
            if (icon) {
                icon.classList.add('active');
                const heartIcon = icon.querySelector('i');
                if (heartIcon) {
                    heartIcon.classList.remove('far', 'fa-heart');
                    heartIcon.classList.add('fas', 'fa-heart');
                }
            }
        });
    } catch (e) {
        console.error('Error loading favorites:', e);
    }
}

// الحصول على سلة التسوق
function getCart() {
    try {
        return JSON.parse(localStorage.getItem('dipndip_cart') || '{}');
    } catch (e) {
        console.error('Error getting cart:', e);
        return {};
    }
}

// تحديث عداد السلة
function updateCartCounter() {
    const cart = getCart();
    const totalItems = Object.values(cart).reduce((sum, item) => sum + (item.quantity || 0), 0);
    
    // تحديث عداد السلة العائمة
    const cartCount = document.querySelector('.dk-cart-count');
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    // إضافة عداد في الهيدر إذا لم يكن موجوداً
    let headerCartCounter = document.querySelector('.header .cart-counter');
    if (!headerCartCounter && totalItems > 0) {
        headerCartCounter = document.createElement('div');
        headerCartCounter.className = 'cart-counter';
        headerCartCounter.textContent = totalItems;
        headerCartCounter.style.cssText = `
            position: absolute;
            top: 10px;
            left: 20px;
            background: #E31837;
            color: white;
            border-radius: 50%;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            z-index: 1000;
        `;
        const headerContainer = document.querySelector('.header .container');
        if (headerContainer) {
            headerContainer.appendChild(headerCartCounter);
        }
    } else if (headerCartCounter) {
        headerCartCounter.textContent = totalItems;
        headerCartCounter.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// وظيفة عرض الإشعارات
function showNotification(message) {
    // إزالة أي إشعارات سابقة
    const oldNotifications = document.querySelectorAll('.notification');
    oldNotifications.forEach(notification => notification.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #E31837;
        color: white;
        padding: 12px 24px;
        border-radius: 25px;
        box-shadow: 0 4px 15px rgba(227, 24, 55, 0.3);
        z-index: 10000;
        font-weight: 600;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    // إضافة keyframes للأنيميشن
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideInRight {
                from { opacity: 0; transform: translateX(100%); }
                to { opacity: 1; transform: translateX(0); }
            }
        `;
        document.head.appendChild(style);
    }
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ====== تعريف الدوال العامة في النطاق العام ======
window.scrollToSection = function(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        const dropdownMenu = document.getElementById('dropdownMenu');
        const menuToggle = document.getElementById('menuToggle');
        if (dropdownMenu && dropdownMenu.classList.contains('active')) {
            dropdownMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        }
    }
};

window.openMenuPage = function() {
    const menuPage = document.getElementById('menu-page');
    if (menuPage) {
        document.querySelectorAll('body > section:not(#menu-page), .top-bar, .header, .footer').forEach(el => {
            el.style.display = 'none';
        });
        menuPage.style.display = 'block';
        window.scrollTo(0, 0);
        
        // إعادة تحميل المفضلة في صفحة القائمة
        setTimeout(loadFavorites, 100);
        updateCartCounter();
    }
};

// وظيفة تبديل حالة القلب للمفضلة
window.toggleFavorite = function(icon, itemName, itemId) {
    if (!icon || !icon.classList) return;
    
    icon.classList.toggle('active');
    const heartIcon = icon.querySelector('i');
    if (heartIcon) {
        if (icon.classList.contains('active')) {
            heartIcon.classList.remove('far', 'fa-heart');
            heartIcon.classList.add('fas', 'fa-heart');
            showNotification(`تمت إضافة "${itemName}" إلى المفضلة ✓`);
        } else {
            heartIcon.classList.remove('fas', 'fa-heart');
            heartIcon.classList.add('far', 'fa-heart');
            showNotification(`تمت إزالة "${itemName}" من المفضلة`);
        }
    }
    
    saveFavorites();
};

// وظيفة إضافة إلى السلة
window.addToCart = function(itemName, price, itemId) {
    const cart = getCart();
    
    if (cart[itemId]) {
        cart[itemId].quantity += 1;
    } else {
        cart[itemId] = {
            name: itemName,
            price: price,
            quantity: 1,
            id: itemId
        };
    }
    
    localStorage.setItem('dipndip_cart', JSON.stringify(cart));
    showNotification(`تم إضافة "${itemName}" إلى السلة ✓ السعر: ${price} د.ل`);
    
    updateCartCounter();
};

// تحديث عرض سلة التسوق العائمة
function updateCartDisplay() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('dkCartItems');
    const totalPriceElement = document.querySelector('.dk-total-price');
    const orderItemsContainer = document.getElementById('dkOrderItems');
    const finalTotalElement = document.querySelector('.dk-final-total');
    
    if (cartItemsContainer) {
        const cartItems = Object.values(cart);
        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="dk-empty-cart">
                    <i class="fas fa-shopping-basket"></i>
                    <p>سلة التسوق فارغة</p>
                </div>
            `;
        } else {
            let itemsHTML = '';
            let total = 0;
            
            cartItems.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;
                itemsHTML += `
                    <div class="dk-cart-item" data-id="${item.id}">
                        <div class="dk-cart-item-info">
                            <h4>${item.name}</h4>
                            <p>${item.price} د.ل × ${item.quantity}</p>
                        </div>
                        <div class="dk-cart-item-price">
                            <span>${itemTotal} د.ل</span>
                            <button class="dk-remove-item" onclick="removeFromCart('${item.id}')">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                `;
            });
            
            cartItemsContainer.innerHTML = itemsHTML;
            
            if (totalPriceElement) {
                totalPriceElement.textContent = `${total} د.ل`;
            }
            
            // تحديث نموذج الطلب
            if (orderItemsContainer && finalTotalElement) {
                orderItemsContainer.innerHTML = itemsHTML;
                finalTotalElement.textContent =` ${total} د.ل`;
            }
        }
    }
    
    updateCartCounter();
}

// وظيفة إزالة من السلة
window.removeFromCart = function(itemId) {
    const cart = getCart();
    if (cart[itemId]) {
        delete cart[itemId];
        localStorage.setItem('dipndip_cart', JSON.stringify(cart));
        showNotification('تمت إزالة المنتج من السلة');
        updateCartDisplay();
    }
};

// إكمال عملية الشراء
function handleCheckout() {
    const cart = getCart();
    if (Object.keys(cart).length === 0) {
        showNotification('سلة التسوق فارغة!');
        return;
    }
    
    const modal = document.getElementById('dkCheckoutModal');
    if (modal) {
        modal.style.display = 'block';
        updateCartDisplay();
        
        // إضافة خاصية التمرير للنموذج
        const modalContent = modal.querySelector('.dk-modal-content');
        if (modalContent) {
            modalContent.style.overflowY = 'auto';
            modalContent.style.maxHeight = '80vh';
        }
    }
}

// تأكيد الطلب
function confirmOrder() {
    const name = document.getElementById('dkCustomerName').value;
    const phone = document.getElementById('dkCustomerPhone').value;
    
    if (!name || !phone) {
        showNotification('الرجاء إدخال الاسم ورقم الهاتف');
        return;
    }
    
    // إنشاء رقم طلب عشوائي
    const orderNumber = Math.floor(100000 + Math.random() * 900000);
    
    // إظهار إشعار النجاح
    const successNotification = document.getElementById('dkSuccessNotification');
    if (successNotification) {
        const orderNumberSpan = document.getElementById('dkOrderNumber');
        if (orderNumberSpan) {
            orderNumberSpan.textContent = orderNumber;
        }
        successNotification.style.display = 'block';
    }
    
    // تفريغ السلة
    localStorage.removeItem('dipndip_cart');
    updateCartDisplay();
    
    // إغلاق النموذج
    const modal = document.getElementById('dkCheckoutModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// إغلاق سلة التسوق العائمة
function closeCartSidebar() {
    const sidebar = document.getElementById('dkCartSidebar');
    if (sidebar) {
        sidebar.classList.remove('active');
    }
}

// فتح سلة التسوق العائمة
function openCartSidebar() {
    const sidebar = document.getElementById('dkCartSidebar');
    if (sidebar) {
        sidebar.classList.add('active');
        updateCartDisplay();
    }
}
document.addEventListener('DOMContentLoaded', function() {
    // تحميل البيانات من localStorage
    loadFavorites();
    updateCartDisplay();
    
    // عناصر القائمة المنسدلة
    const menuToggle = document.getElementById('menuToggle');
    const dropdownMenu = document.getElementById('dropdownMenu');
    const menuToggle2 = document.getElementById('menuToggle2');
    const dropdownMenu2 = document.getElementById('dropdownMenu2');
    const openMenuPageBtn = document.getElementById('openMenuPage');
    const backToMainBtn = document.getElementById('backToMain');
    const menuPage = document.getElementById('menu-page');
    const menuLinks = document.querySelectorAll('.menu-link');
    const viewMenuBtn = document.getElementById('viewMenuBtn');
    
    // فتح/إغلاق القائمة الرئيسية
    if (menuToggle && dropdownMenu) {
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdownMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }
    
    // فتح/إغلاق القائمة في صفحة الطعام
    if (menuToggle2 && dropdownMenu2) {
        menuToggle2.addEventListener('click', function(e) {
            e.stopPropagation();
            dropdownMenu2.classList.toggle('active');
            menuToggle2.classList.toggle('active');
        });
    }
    
    // إغلاق القوائم عند النقر خارجها
    document.addEventListener('click', function(e) {
        if (dropdownMenu && menuToggle && !dropdownMenu.contains(e.target) && !menuToggle.contains(e.target)) {
            dropdownMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        }
        
        if (dropdownMenu2 && menuToggle2 && !dropdownMenu2.contains(e.target) && !menuToggle2.contains(e.target)) {
            dropdownMenu2.classList.remove('active');
            menuToggle2.classList.remove('active');
        }
    });
    
    // فتح صفحة قائمة الطعام
    if (openMenuPageBtn) {
        openMenuPageBtn.addEventListener('click', openMenuPage);
    }
    
    // العودة للصفحة الرئيسية
    if (backToMainBtn) {
        backToMainBtn.addEventListener('click', function() {
            if (menuPage) {
                menuPage.style.display = 'none';
                document.querySelectorAll('body > section:not(#menu-page), .top-bar, .header, .footer').forEach(el => {
                    el.style.display = 'block';
                });
                window.scrollTo(0, 0);
                loadFavorites();
                updateCartDisplay();
            }
        });
    }
    
    // الروابط إلى صفحة الطعام من القائمة
    if (menuLinks.length > 0) {
        menuLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                openMenuPage();
            });
        });
    }
    
    // زر عرض القائمة في صفحة الطعام
    if (viewMenuBtn) {
        viewMenuBtn.addEventListener('click', function() {
            const fullMenuSection = document.getElementById('full-menu');
            if (fullMenuSection) {
                fullMenuSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    }
    
    // فلتر قائمة الطعام
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');
    const searchInput = document.querySelector('.search-input');
    
    if (filterButtons.length > 0 && menuItems.length > 0) {
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                const filterValue = this.getAttribute('data-filter');
                menuItems.forEach(item => {
                    if (filterValue === 'all') {
                        item.style.display = 'flex';
                    } else {
                        const itemCategories = item.getAttribute('data-category').split(' ');
                        if (itemCategories.includes(filterValue)) {
                            item.style.display = 'flex';
                        } else {
                            item.style.display = 'none';
                        }
                    }
                });
            });
        });
    }
    
    // بحث في قائمة الطعام
    if (searchInput && menuItems.length > 0) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            menuItems.forEach(item => {
                const titleElement = item.querySelector('.item-info h4');
                const descriptionElement = item.querySelector('.item-info p');
                if (titleElement && descriptionElement) {
                    const title = titleElement.textContent.toLowerCase();
                    const description = descriptionElement.textContent.toLowerCase();
                    if (title.includes(searchTerm) || description.includes(searchTerm)) {
                        item.style.display = 'flex';
                    } else {
                        item.style.display = 'none';
                    }
                }
            });
        });
    }
    
    // التنقل السلس
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#menu-page') {
                e.preventDefault();
                openMenuPage();
            } else if (href !== '#') {
                e.preventDefault();
                const sectionId = href.substring(1);
                const section = document.getElementById(sectionId);
                if (section) {
                    section.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
    
    // تفعيل سلة التسوق العائمة
    const cartToggle = document.getElementById('dkCartToggle');
    const closeCart = document.getElementById('dkCloseCart');
    const clearCart = document.getElementById('dkClearCart');
    const checkoutBtn = document.getElementById('dkCheckoutBtn');
    const closeModal = document.getElementById('dkCloseModal');
    const cancelOrder = document.getElementById('dkCancelOrder');
    const checkoutForm = document.getElementById('dkCheckoutForm');
    const closeSuccess = document.getElementById('dkCloseSuccess');
    
    if (cartToggle) {
        cartToggle.addEventListener('click', openCartSidebar);
    }
    
    if (closeCart) {
        closeCart.addEventListener('click', closeCartSidebar);
    }
    
    if (clearCart) {
        clearCart.addEventListener('click', function() {
            if (confirm('هل تريد تفريغ سلة التسوق؟')) {
                localStorage.removeItem('dipndip_cart');
                updateCartDisplay();
                showNotification('تم تفريغ سلة التسوق');
            }
        });
    }
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            document.getElementById('dkCheckoutModal').style.display = 'none';
        });
    }
    
    if (cancelOrder) {
        cancelOrder.addEventListener('click', function() {
            document.getElementById('dkCheckoutModal').style.display = 'none';
        });
    }
    
    if (checkoutForm) {
    checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            confirmOrder();
        });
    }
    
    if (closeSuccess) {
        closeSuccess.addEventListener('click', function() {
            document.getElementById('dkSuccessNotification').style.display = 'none';
        });
    }
    
    // إغلاق النوافذ عند النقر خارجها
    document.addEventListener('click', function(e) {
        const sidebar = document.getElementById('dkCartSidebar');
        const cartToggle = document.getElementById('dkCartToggle');
        
        if (sidebar && cartToggle && !sidebar.contains(e.target) && !cartToggle.contains(e.target)) {
            closeCartSidebar();
        }
    });
    
    // الصور المتحركة - تعمل كل 3 ثواني
    const slides = document.querySelectorAll('.slide-image');
    const dots = document.querySelectorAll('.slider-dot');
    let currentSlide = 0;
    
    if (slides.length > 0) {
        function showSlide(n) {
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            currentSlide = (n + slides.length) % slides.length;
            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
        }
        
        // تبديل تلقائي كل 3 ثواني
        setInterval(() => {
            showSlide(currentSlide + 1);
        }, 3000);
        
        // التحكم بالنقاط
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
            });
        });
        
        showSlide(0);
    }
    
    // تفعيل نموذج تسجيل الدخول
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = this.querySelector('input[type="text"]').value;
            const password = this.querySelector('input[type="password"]').value;
            
            if (username && password) {
                localStorage.setItem('dipndip_user', JSON.stringify({
                    username: username,
                    loggedIn: true,
                    loginTime: new Date().toISOString()
                }));
                
                showNotification(`مرحباً ${username}! تم تسجيل الدخول بنجاح.`);
                this.reset();
            } else {
                showNotification('الرجاء إدخال اسم المستخدم وكلمة المرور');
            }
        });
    }
    
    // تحميل حالة تسجيل الدخول
    const userData = JSON.parse(localStorage.getItem('dipndip_user') || 'null');
    if (userData && userData.loggedIn) {
        const loginInput = document.querySelector('.login-form input[type="text"]');
        if (loginInput) {
            loginInput.value = userData.username;
        }
    }
});
