document.addEventListener('DOMContentLoaded', () => {
    const cartButton = document.getElementById('cart-button');
    const loginButton = document.getElementById('login-button');
    const mobileLoginButton = document.getElementById('mobile-login-button');
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const cartModal = document.getElementById('cart-modal');
    const loginModal = document.getElementById('login-modal');
    const closeCartModal = document.getElementById('close-cart-modal');
    const closeLoginModal = document.getElementById('close-login-modal');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-button');
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartCountSpan = document.getElementById('cart-count');
    const cartTotalSpan = document.getElementById('cart-total');
    const logoLink = document.getElementById('logo-link');
    const logoModal = document.getElementById('logo-modal');
    const closeLogoModal = document.getElementById('close-logo-modal');
    const enlargedLogo = document.getElementById('enlarged-logo');

    // New constants for the brands page modal
    const brandCards = document.querySelectorAll('.brand-card-container');
    const brandModal = document.getElementById('brand-modal');
    const closeBrandModal = document.getElementById('close-brand-modal');
    const modalBrandName = document.getElementById('modal-brand-name');
    const modalBrandLogo = document.getElementById('modal-brand-logo');
    const modalBrandDescription = document.getElementById('modal-brand-description');
    const brandNameInText = document.getElementById('brand-name-in-text');


    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartDisplay();
    
    function toggleModal(modal, isVisible) {
        if (isVisible) {
            modal.style.display = 'block';
        } else {
            modal.style.display = 'none';
        }
    }
    
    // Function to update the cart display
    function updateCartDisplay() {
        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            emptyCartMessage.style.display = 'block';
        } else {
            emptyCartMessage.style.display = 'none';
            let total = 0;
            cart.forEach((item, index) => {
                const itemElement = document.createElement('div');
                itemElement.className = 'flex justify-between items-center py-2 border-b';
                itemElement.innerHTML = `
                    <p class="text-sm font-medium">${item.name} (${item.quantity})</p>
                    <div class="flex items-center space-x-2">
                        <span class="text-sm text-gray-600">$${(item.price * item.quantity).toFixed(2)}</span>
                        <button class="remove-from-cart text-red-500 text-xl font-bold" data-index="${index}">&times;</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemElement);
                total += item.price * item.quantity;
            });
            cartTotalSpan.textContent = `$${total.toFixed(2)}`;
        }
        cartCountSpan.textContent = cart.length;
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    // Add item to cart logic
    addToCartButtons.forEach(button => {
        button.addEventListener('click', () => {
            const name = button.getAttribute('data-name');
            const price = parseFloat(button.getAttribute('data-price'));
            
            const existingItem = cart.find(item => item.name === name);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ name, price, quantity: 1 });
            }
            updateCartDisplay();
        });
    });
    
    // Remove item from cart logic
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (event) => {
            if (event.target.classList.contains('remove-from-cart')) {
                const index = parseInt(event.target.getAttribute('data-index'));
                cart.splice(index, 1);
                updateCartDisplay();
            }
        });
    }

    // Show/hide modals
    if (cartButton) {
        cartButton.addEventListener('click', () => toggleModal(cartModal, true));
    }
    if (closeCartModal) {
        closeCartModal.addEventListener('click', () => toggleModal(cartModal, false));
    }
    if (loginButton) {
        loginButton.addEventListener('click', () => toggleModal(loginModal, true));
    }
    if (mobileLoginButton) {
        mobileLoginButton.addEventListener('click', () => toggleModal(loginModal, true));
    }
    if (closeLoginModal) {
        closeLoginModal.addEventListener('click', () => toggleModal(loginModal, false));
    }
    
    // Show/hide logo modal
    if (logoLink && enlargedLogo && logoModal) {
        logoLink.addEventListener('click', (event) => {
            event.preventDefault();
            enlargedLogo.src = logoLink.querySelector('img').src;
            logoModal.classList.remove('hidden');
            logoModal.classList.add('flex');
        });

        closeLogoModal.addEventListener('click', () => {
            logoModal.classList.add('hidden');
            logoModal.classList.remove('flex');
        });
    }

    // New logic for the brand pop-up
    brandCards.forEach(card => {
        card.addEventListener('click', () => {
            const brandName = card.getAttribute('data-brand-name');
            const logoSrc = card.getAttribute('data-logo-src');
            
            modalBrandName.textContent = brandName;
            modalBrandLogo.src = logoSrc;
            modalBrandDescription.textContent = `Explore a wide range of parts from ${brandName}, a leader in automotive innovation.`;
            brandNameInText.textContent = brandName;

            toggleModal(brandModal, true);
        });
    });

    if (closeBrandModal) {
        closeBrandModal.addEventListener('click', () => {
            toggleModal(brandModal, false);
        });
    }

    // Close modals when clicking outside of them
    window.addEventListener('click', (event) => {
        if (event.target === cartModal) {
            toggleModal(cartModal, false);
        }
        if (event.target === loginModal) {
            toggleModal(loginModal, false);
        }
        if (event.target === logoModal) {
            logoModal.classList.add('hidden');
            logoModal.classList.remove('flex');
        }
        if (event.target === brandModal) {
            toggleModal(brandModal, false);
        }
    });

    // Mobile menu toggle with accessibility improvements
    mobileMenuButton.addEventListener('click', () => {
        const isExpanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
        mobileMenuButton.setAttribute('aria-expanded', !isExpanded);
        mobileMenu.classList.toggle('hidden');

    // filter.js — live search for the parts catalog
  function filterParts() {
       const query = document.getElementById("searchInput").value.toLowerCase();
       const items = document.querySelectorAll(".part-card");

  items.forEach(item => {
       const name = item.querySelector(".part-name").textContent.toLowerCase();
       item.style.display = name.includes(query) ? "" : "none";
  });
}

  document.getElementById("searchInput")
       .addEventListener("input", filterParts);
    });
});
