// Configuración global
const API_BASE_URL = 'https://oyster-app-ea4pe.ondigitalocean.app/savory';
let globalDishes = [];
let dishToDelete = null;
let dishToEdit = null;

// Referencias a elementos DOM
const dishesContainer = document.getElementById('dishes-container');
const cardTemplate = document.getElementById('card-template').content;
const deleteModal = document.getElementById('delete-modal');
const editModal = document.getElementById('edit-modal');

// Cargar platillos al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadDishes();
    setupEventListeners();
});

// Configurar listeners de eventos
function setupEventListeners() {
    // Eventos para eliminar
    dishesContainer.addEventListener('click', handleDishActions);
    document.getElementById('close-delete-modal').addEventListener('click', closeDeleteModal);
    document.getElementById('cancel-delete').addEventListener('click', closeDeleteModal);
    document.getElementById('confirm-delete').addEventListener('click', deleteDish);
    
    // Eventos para editar
    document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
    document.getElementById('cancel-edit').addEventListener('click', closeEditModal);
    document.getElementById('edit-form').addEventListener('submit', updateDish);
    
    // Vista previa de nueva imagen
    document.getElementById('edit-image').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const preview = document.getElementById('new-image-preview');
        preview.classList.remove('hidden');
        
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.style.backgroundImage = `url('${e.target.result}')`;
            preview.innerHTML = '';
        };
        reader.readAsDataURL(file);
    });
}

// Manejar acciones en las tarjetas de platillos
function handleDishActions(e) {
    const card = e.target.closest('.dish-card');
    if (!card) return;
    
    const dishId = card.dataset.id;
    const dish = globalDishes.find(d => d._id === dishId);
    
    if (!dish) return;
    
    // Editar platillo
    if (e.target.closest('.edit-btn')) {
        openEditModal(dish);
    }
    // Eliminar platillo
    else if (e.target.closest('.delete-btn')) {
        openDeleteModal(dish);
    }
}

// Cargar platillos
async function loadDishes() {
    showLoading(true);
    
    try {
        const res = await fetch(`${API_BASE_URL}/menu`);
        const data = await res.json();
        
        // Guardar platillos globalmente
        globalDishes = data.platillos || [];
        window.globalDishes = globalDishes;
        
        // Limpiar contenedor
        dishesContainer.innerHTML = '';
        
        if (!globalDishes || globalDishes.length === 0) {
            dishesContainer.innerHTML = '<p class="text-center col-span-full py-12 text-gray-600">No hay platillos disponibles</p>';
            return;
        }
        
        // Crear tarjetas para cada platillo
        globalDishes.forEach(platillo => {
            const clone = document.importNode(cardTemplate, true);
            const card = clone.querySelector('.dish-card');
            card.dataset.id = platillo._id;
            
            const img = clone.querySelector('img');
            if (platillo.imagenURL) {
                img.src = `https://oyster-app-ea4pe.ondigitalocean.app${platillo.imagenURL}`;
            } else {
                img.src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2NjYyIgc3Ryb2tlLXdpZHRoPSIyIj48cmVjdCB4PSIzIiB5PSIzIiB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHJ4PSIyIiByeT0iMiI+PC9yZWN0PjxjaXJjbGUgY3g9IjguNSIgY3k9IjguNSIgcj0iMi41Ij48L2NpcmNsZT48cGF0aCBkPSJNMjEgMTZMMTYgMTAgNSAyMSI+PC9wYXRoPjwvc3ZnPg==';
            }
            
            clone.querySelector('h2').textContent = platillo.name;
            clone.querySelector('p').textContent = platillo.descripcion;
            
            const price = platillo.precios ? Number(platillo.precios).toFixed(2) : '0.00';
            clone.querySelector('span').textContent = `$${price}`;
            
            dishesContainer.appendChild(clone);
        });
        
    } catch (error) {
        console.error('Error al cargar el menú:', error);
        showNotification('Error al cargar los platillos', 'error');
    } finally {
        showLoading(false);
    }
}

// Funciones para eliminar
function openDeleteModal(dish) {
    dishToDelete = dish;
    document.getElementById('dish-to-delete-name').textContent = dish.name;
    deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    deleteModal.classList.add('hidden');
    dishToDelete = null;
}

async function deleteDish() {
    if (!dishToDelete) return;
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/menu/_id/${dishToDelete._id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${await response.text()}`);
        }

        closeDeleteModal();
        
        // Recargar los platillos
        loadDishes();
        
    } catch (error) {
        console.error('Error al eliminar platillo:', error);
        showNotification('Error al eliminar el platillo', 'error');
    } finally {
        showLoading(false);
    }
}

function openEditModal(dish) {
    dishToEdit = dish;
    document.getElementById('edit-original-name').value = dish.name;
    document.getElementById('edit-name').value = dish.name;
    document.getElementById('edit-description').value = dish.descripcion || '';
    document.getElementById('edit-price').value = dish.precios || 0;

    // Mostrar la imagen actual (si existe)
    const preview = document.getElementById('current-image-preview');
    if (dish.imagenURL) {
      preview.style.backgroundImage = `url('https://oyster-app-ea4pe.ondigitalocean.app${dish.imagenURL}')`;
      preview.innerHTML = '';
    } else {
      preview.style.backgroundImage = '';
      preview.innerHTML = '<p class="text-gray-400 text-center p-4">Previsualización de imagen</p>';
    }

    document.getElementById('new-image-preview').classList.add('hidden');
    editModal.classList.remove('hidden');
}

function closeEditModal() {
    editModal.classList.add('hidden');
    dishToEdit = null;
    document.getElementById('edit-image').value = '';
}

async function updateDish(e) {
    e.preventDefault();

    if (!dishToEdit) return;

    const originalName = document.getElementById('edit-original-name').value || dishToEdit.name;
    const name = document.getElementById('edit-name').value.trim();
    const description = document.getElementById('edit-description').value.trim();
    const price = parseFloat(document.getElementById('edit-price').value);
    const imageFile = document.getElementById('edit-image').files[0];

    if (isNaN(price) || price <= 0) {
        showNotification('Por favor ingrese un precio válido', 'error');
        return;
    }

    try {
        showLoading(true);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('descripcion', description);
        formData.append('precios', price);

        if (imageFile) formData.append('imagen', imageFile);

        const response = await fetch(`${API_BASE_URL}/menu/${encodeURIComponent(originalName)}`, {
            method: 'PATCH',
            body: formData
        });

        const text = await response.text();
        let data;
        try { data = JSON.parse(text); } catch { data = { message: text }; }

        if (!response.ok) {
            throw new Error(data.message || `Error ${response.status}`);
        }

        closeEditModal();
        document.dispatchEvent(new Event('reloadDishes'));
        showNotification('Platillo actualizado con éxito', 'success');
    } catch (error) {
        console.error('Error al actualizar platillo:', error);
        showNotification(`Error: ${error.message}`, 'error');
    } finally {
        showLoading(false);
    }
}



// Funciones auxiliares
function showLoading(isLoading) {
    const loader = document.getElementById('global-loader');
    if (!loader) return;
    
    if (isLoading) {
        loader.classList.remove('hidden');
        loader.style.opacity = '1';
    } else {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 300);
    }
}

function showNotification(message, type = 'success') {
    const background = type === 'success' 
        ? 'linear-gradient(to right, #00b09b, #96c93d)'
        : 'linear-gradient(to right, #ff416c, #ff4b2b)';

    Toastify({
        text: message,
        duration: 3000,
        close: true,
        gravity: "top",
        position: "right",
        backgroundColor: background
    }).showToast();
}
document.addEventListener('reloadDishes', loadDishes);