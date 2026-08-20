(() => {
    'use strict';

    const STORAGE_KEY = 'frontend-store-cart';
    const cart = loadCart();
    const cartPanel = document.querySelector('[data-cart-panel]');
    const cartItems = document.querySelector('[data-cart-items]');
    const cartCount = document.querySelector('[data-cart-count]');
    const cartTotal = document.querySelector('[data-cart-total]');
    const checkoutOpen = document.querySelector('[data-checkout-open]');
    const checkoutForm = document.querySelector('[data-checkout-form]');
    const paymentResult = document.querySelector('[data-payment-result]');
    const productCatalog = {
        vuejs: ['VueJS', 'img/1.jpg', 'Camiseta ligera para fans de interfaces reactivas y componentes elegantes.'],
        angular: ['AngularJS', 'img/2.jpg', 'Diseño inspirado en aplicaciones robustas, escalables y bien estructuradas.'],
        react: ['ReactJS', 'img/3.jpg', 'Camiseta de algodón suave con diseño ReactJS, pensada para desarrolladores que crean interfaces rápidas, reutilizables y llenas de personalidad.'],
        redux: ['Redux', 'img/4.jpg', 'Minimalismo y control para quienes disfrutan de un estado global ordenado.'],
        node: ['NodeJS', 'img/5.jpg', 'Un básico para amantes del JavaScript que también vive en el servidor.'],
        sass: ['SASS', 'img/6.jpg', 'Color y estructura para quienes escriben estilos con superpoderes.'],
        html5: ['HTML5', 'img/7.jpg', 'La base de toda gran web, convertida en una camiseta imprescindible.'],
        github: ['Github', 'img/8.jpg', 'Para quienes versionan su trabajo, colaboran y siempre hacen commit.'],
        bulma: ['BulmaCSS', 'img/9.jpg', 'Diseño limpio y modular para amantes de los estilos flexibles.'],
        typescript: ['TypeScript', 'img/10.jpg', 'Tipado fuerte para mentes que disfrutan de construir con confianza.'],
        drupal: ['Drupal', 'img/11.jpg', 'Potencia y flexibilidad para proyectos digitales con grandes contenidos.'],
        javascript: ['JavaScript', 'img/12.jpg', 'Interactividad, curiosidad y una buena dosis de magia en cada proyecto.'],
        graphql: ['GraphQL', 'img/13.jpg', 'Consultas precisas para desarrolladores que quieren exactamente lo necesario.'],
        wordpress: ['WordPress', 'img/14.jpg', 'El clásico para crear, publicar y compartir ideas sin límites.']
    };

    function loadCart() {
        try {
            const savedCart = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(savedCart) ? savedCart : [];
        } catch (error) {
            return [];
        }
    }

    function saveCart() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }

    function money(value) {
        return `$${value.toFixed(2)}`;
    }

    function getCartCount() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    function getCartTotal() {
        return cart.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    function addToCart(product, quantity = 1) {
        const existingProduct = cart.find((item) => item.id === product.id);

        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            cart.push({ ...product, quantity });
        }

        saveCart();
        renderCart();
        openCart();
    }

    function removeFromCart(productId) {
        const productIndex = cart.findIndex((item) => item.id === productId);
        if (productIndex !== -1) {
            cart.splice(productIndex, 1);
            saveCart();
            renderCart();
        }
    }

    function updateQuantity(productId, quantity) {
        const product = cart.find((item) => item.id === productId);
        if (!product) return;

        product.quantity = Math.max(1, Number(quantity) || 1);
        saveCart();
        renderCart();
    }

    function renderCart() {
        if (cartCount) cartCount.textContent = getCartCount();
        if (cartTotal) cartTotal.textContent = money(getCartTotal());
        if (checkoutOpen) checkoutOpen.disabled = cart.length === 0;
        if (!cartItems) return;

        if (cart.length === 0) {
            cartItems.innerHTML = '<p class="carrito__vacio">Aún no has agregado productos.</p>';
            return;
        }

        cartItems.innerHTML = cart.map((item) => `
            <article class="carrito__item">
                <img src="${item.image}" alt="${item.name}">
                <div>
                    <h3>${item.name}</h3>
                    <p>${money(item.price)}</p>
                    <label>Cantidad
                        <input class="carrito__cantidad" type="number" min="1" value="${item.quantity}" data-quantity="${item.id}">
                    </label>
                </div>
                <button class="carrito__eliminar" type="button" data-remove="${item.id}" aria-label="Eliminar ${item.name}">&times;</button>
            </article>
        `).join('');
    }

    function openCart() {
        if (!cartPanel) return;
        cartPanel.classList.add('carrito--visible');
        cartPanel.setAttribute('aria-hidden', 'false');
        document.querySelector('[data-cart-open]')?.setAttribute('aria-expanded', 'true');
        document.querySelector('[data-cart-overlay]')?.classList.add('carrito__fondo--visible');
    }

    function closeCart() {
        if (!cartPanel) return;
        cartPanel.classList.remove('carrito--visible');
        cartPanel.setAttribute('aria-hidden', 'true');
        document.querySelector('[data-cart-open]')?.setAttribute('aria-expanded', 'false');
        document.querySelector('[data-cart-overlay]')?.classList.remove('carrito__fondo--visible');
    }

    function productFromElement(element) {
        return {
            id: element.dataset.productId,
            name: element.dataset.productName,
            price: Number(element.dataset.productPrice),
            image: element.dataset.productImage
        };
    }

    function hydrateProductDetail() {
        const productElement = document.querySelector('.camisa[data-product-id]');
        if (!productElement) return;

        const productId = new URLSearchParams(window.location.search).get('producto') || 'react';
        const product = productCatalog[productId] || productCatalog.react;
        productElement.dataset.productId = productId in productCatalog ? productId : 'react';
        productElement.dataset.productName = product[0];
        productElement.dataset.productImage = product[1];

        document.querySelector('[data-product-title]').textContent = product[0];
        document.querySelector('[data-product-description]').textContent = product[2];
        document.querySelector('[data-product-price-display]').textContent = '$25.00';
        const image = document.querySelector('[data-product-image-element]');
        image.src = product[1];
        image.alt = `Camiseta ${product[0]}`;
        document.title = `${product[0]} | FrontEnd Store`;
    }

    hydrateProductDetail();
    document.querySelectorAll('[data-add-product]').forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            const productElement = button.closest('[data-product-id]');
            const quantityInput = productElement?.querySelector('[data-product-quantity]');
            const quantity = quantityInput ? Number(quantityInput.value) : 1;
            if (productElement) addToCart(productFromElement(productElement), quantity);
        });
    });

    document.querySelector('[data-cart-open]')?.addEventListener('click', openCart);
    document.querySelector('[data-cart-close]')?.addEventListener('click', closeCart);
    document.querySelector('[data-cart-overlay]')?.addEventListener('click', closeCart);

    cartItems?.addEventListener('click', (event) => {
        const removeButton = event.target.closest('[data-remove]');
        if (removeButton) removeFromCart(removeButton.dataset.remove);
    });

    cartItems?.addEventListener('change', (event) => {
        const quantityInput = event.target.closest('[data-quantity]');
        if (quantityInput) updateQuantity(quantityInput.dataset.quantity, quantityInput.value);
    });

    checkoutOpen?.addEventListener('click', () => {
        checkoutForm.hidden = false;
        checkoutForm.querySelector('input')?.focus();
    });

    checkoutForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        const cardNumber = checkoutForm.cardNumber.value.replace(/\D/g, '');
        const approvedCard = '4242424242424242';
        const declinedCard = '4000000000000002';

        paymentResult.className = 'pago__resultado';
        if (cardNumber === approvedCard) {
            paymentResult.classList.add('pago__resultado--exito');
            paymentResult.textContent = `Pago aprobado. Pedido confirmado por ${money(getCartTotal())}.`;
            cart.length = 0;
            saveCart();
            renderCart();
            checkoutForm.reset();
        } else if (cardNumber === declinedCard) {
            paymentResult.classList.add('pago__resultado--error');
            paymentResult.textContent = 'Pago rechazado en la simulación. Revisa los datos de prueba.';
        } else {
            paymentResult.classList.add('pago__resultado--error');
            paymentResult.textContent = 'Usa una tarjeta de prueba aprobada o rechazada de las indicadas.';
        }
    });

    renderCart();
    if (window.location.hash === '#cart-panel') openCart();
})();
