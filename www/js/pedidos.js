        const totalSlides = 3;
        let slideInterval;
        
        // Elementos del DOM
        const carousel = document.getElementById('carousel');
        const prevBtn = document.querySelector('.carousel-btn.prev');
        const nextBtn = document.querySelector('.carousel-btn.next');
        const API_BASE_URL = 'https://oyster-app-ea4pe.ondigitalocean.app/savory';
        
        // Variables globales
        let platillos = [];
        let currentSlide = 0;

        // Función para cargar todos los platillos
        async function cargarPlatillos() {
    try {

        const response = await fetch(`${API_BASE_URL}/menu`);
        if (!response.ok) {
            throw new Error('Error al cargar los platillos');
        }
        const data = await response.json();
        platillos = data.platillos || [];
        
        // Guardar en localStorage para uso offline
        localStorage.setItem('platillos', JSON.stringify(platillos));
        localStorage.setItem('lastUpdate', new Date().getTime().toString());
        
        mostrarProductos();
    } catch (error) {
        console.error('Error:', error);
        // Intentar cargar datos guardados
        cargarDatosLocalStorage();
    }
}

// 4. Función para cargar datos offline
function cargarDatosLocalStorage() {
    const platillosGuardados = localStorage.getItem('platillos');
    if (platillosGuardados) {
        platillos = JSON.parse(platillosGuardados);
        mostrarProductos();
        showToast('Mostrando datos guardados (offline)');
    } else {
        mostrarDatosEjemplo();
    }
}

        // Función para mostrar productos destacados
        function mostrarProductos() {
            const featuredContainer = document.getElementById('featuredProducts');
            const popularContainer = document.getElementById('popularMenu');
            
            // Limpiar contenedores
            featuredContainer.innerHTML = '';
            popularContainer.innerHTML = '';

            if (platillos.length === 0) {
                mostrarDatosEjemplo();
                return;
            }

            // Productos destacados (primeros 4)
            const featured = platillos.slice(0, 4);
            featured.forEach(platillo => {
                const card = crearCardDestacado(platillo);
                featuredContainer.appendChild(card);
            });

            // Menu popular (resto de productos)
            const popular = platillos.slice(4);
            popular.forEach(platillo => {
                const item = crearItemPopular(platillo);
                popularContainer.appendChild(item);
            });
        }

        // Función para crear card de producto destacado
        function crearCardDestacado(platillo) {
            const div = document.createElement('div');
            div.className = 'bg-white rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow';
            div.onclick = () => mostrarDetalle(platillo);

            const precioMostrar = platillo.precios ? Number(platillo.precios).toFixed(2) : '0.00';

            div.innerHTML = `
                <div class="flex items-center mb-2">
                    <i class="fas fa-star text-yellow-400"></i>
                    <span class="text-gray-600 ml-1 text-sm">4.${Math.floor(Math.random() * 4) + 5}</span>
                </div>
                <div class="h-20 mb-3 flex items-center justify-center">
                    <img src="https://oyster-app-ea4pe.ondigitalocean.app${platillo.imagenURL || '/api/placeholder/80/80'}" 
                         alt="${platillo.name}" 
                         class="w-20 h-20 object-cover rounded-lg">
                </div>
                <h3 class=" font-semibold text-gray-800 mb-1 text-sm">${platillo.name}</h3>
                <p class="text-xs text-gray-500 mb-3">${platillo.descripcion.substring(0, 40)}...</p>
                <div class="flex items-center justify-between">
                    <span class="text-blue-500 font-bold">${precioMostrar}</span>
                    <button onclick="event.stopPropagation(); agregarAlCarrito('${platillo._id}')" 
                            class="w-8 h-8 rounded-full flex items-center justify-center">
                        <i class="fas fa-plus text-xs">
                            <img src="./img/saving_cart_restaurant_table_food_icon_210107.svg"
                        </i>
                    </button>
                </div>
            `;
            return div;
        }

        // Función para crear item de menú popular
        function crearItemPopular(platillo) {
            const div = document.createElement('div');
            div.className = 'flex items-center bg-white rounded-xl p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow';
            div.onclick = () => mostrarDetalle(platillo);
            const precioMostrar =platillo.precios ? Number(platillo.precios).toFixed(2) : '0.00';

            div.innerHTML = `
                <div class="w-16 h-16 rounded-xl overflow-hidden mr-4">
                    <img src="https://oyster-app-ea4pe.ondigitalocean.app${platillo.imagenURL || '/api/placeholder/64/64'}" 
                         alt="${platillo.name}" 
                         class="w-full h-full object-cover">
                </div>
                <div class="flex-1">
                    <h3 class="font-semibold text-gray-800">${platillo.name}</h3>
                    <p class="text-gray-500 text-sm">${platillo.descripcion.substring(0, 30)}...</p>
                </div>
                <div class="text-blue-400 font-bold text-lg">$${precioMostrar}</div>
            `;
            return div;
        }

        // Función para mostrar detalle del producto
        function mostrarDetalle(platillo) {
            const modal = document.getElementById('productModal');
            const modalContent = document.getElementById('modalContent');
            const modalImage = document.getElementById('modalImage');
            const modalTitle = document.getElementById('modalTitle');
            const modalDescription = document.getElementById('modalDescription');
            const modalPrice = document.getElementById('modalPrice');

            // Llenar información del modal
            modalImage.src = `https://oyster-app-ea4pe.ondigitalocean.app${platillo.imagenURL}` || '/api/placeholder/400/320';
            modalTitle.textContent = platillo.name;
            modalDescription.textContent = platillo.descripcion;
            const price = platillo.precios ? Number(platillo.precios).toFixed(2) : '0.00';
            modalPrice.textContent = `${price}`;
            

            // Mostrar modal
            modal.classList.remove('hidden');
            setTimeout(() => {
                modalContent.classList.remove('translate-y-full');
            }, 10);

            // Guardar platillo actual para el botón de agregar al carrito
            modal.dataset.currentProduct = JSON.stringify(platillo);
        }

        // Función para cerrar modal
        function closeModal() {
            const modal = document.getElementById('productModal');
            const modalContent = document.getElementById('modalContent');
            
            modalContent.classList.add('translate-y-full');
            setTimeout(() => {
                modal.classList.add('hidden');
            }, 300);
        }

        // Función para agregar al carrito
        function addToCart() {
            const modal = document.getElementById('productModal');
            const platillo = JSON.parse(modal.dataset.currentProduct || '{}');
            agregarAlCarrito(platillo._id);
            closeModal();
        }

        function agregarAlCarrito(platilloId) {
            // Aquí implementarías la lógica del carrito
            console.log('Agregando al carrito:', platilloId);
            
            // Actualizar contador del carrito
            const cartCount = document.getElementById('cartCount');
            const currentCount = parseInt(cartCount.textContent);
            cartCount.textContent = currentCount + 1;

            // Mostrar feedback visual
            showToast('Producto agregado al carrito');
        }

        // Función para mostrar toast
        function showToast(message) {
            const toast = document.createElement('div');
            toast.className = 'fixed top-4 left-4 right-4 bg-green-500 text-white p-3 rounded-lg z-50 transform -translate-y-full transition-transform';
            toast.textContent = message;
            document.body.appendChild(toast);
            
            setTimeout(() => toast.classList.remove('-translate-y-full'), 10);
            setTimeout(() => {
                toast.classList.add('-translate-y-full');
                setTimeout(() => document.body.removeChild(toast), 300);
            }, 2000);
        }


        function moveToSlide(slideIndex) {
            currentSlide = slideIndex;
            carousel.style.transform = `translateX(-${currentSlide * 100}%)`;
            
            // Actualizar indicadores
            for (let i = 0; i < totalSlides; i++) {
                const indicator = document.getElementById(`indicator-${i}`);
                if (i === currentSlide) {
                    indicator.classList.remove('bg-gray-300');
                    indicator.classList.add('bg-blue-500');
                } else {
                    indicator.classList.remove('bg-blue-500');
                    indicator.classList.add('bg-gray-300');
                }
            }
        }

        // Función para el carrusel automático
        function startAutoSlide() {
            slideInterval = setInterval(() => {
                const nextSlide = (currentSlide + 1) % totalSlides;
                moveToSlide(nextSlide);
            }, 5000);
        }

         function stopAutoSlide() {
            clearInterval(slideInterval);
        }
        
        // Event Listeners
        prevBtn.addEventListener('click', () => {
            stopAutoSlide();
            const prevSlide = (currentSlide - 1 + totalSlides) % totalSlides;
            moveToSlide(prevSlide);
            startAutoSlide();
        });
        
        nextBtn.addEventListener('click', () => {
            stopAutoSlide();
            const nextSlide = (currentSlide + 1) % totalSlides;
            moveToSlide(nextSlide);
            startAutoSlide();
        });
        
        // Agregar eventos a los indicadores
        for (let i = 0; i < totalSlides; i++) {
            const indicator = document.getElementById(`indicator-${i}`);
            indicator.addEventListener('click', () => {
                stopAutoSlide();
                moveToSlide(i);
                startAutoSlide();
            });
        }

        // Inicializar la aplicación
        document.addEventListener('DOMContentLoaded', function() {
            cargarPlatillos();
            
            // Iniciar carrusel automático
            setInterval(startAutoSlide, 10000);

            // Cerrar modal al hacer click fuera
            document.getElementById('productModal').addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
        });