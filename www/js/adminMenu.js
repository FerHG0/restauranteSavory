document.addEventListener('DOMContentLoaded', function() {
    const API_BASE_URL = 'https://oyster-app-ea4pe.ondigitalocean.app/savory';  
    const DEBUG_MODE = true;

    // Funciones para el Slider (Sidebar)
    const openSidebarBtn = document.getElementById('open-sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const mobileMenu = document.getElementById('mobile-menu');

    function openMobileSidebar() {
        mobileMenuOverlay.classList.remove('hidden');
        mobileMenu.classList.remove('-translate-x-full');
        mobileMenu.classList.add('translate-x-0');
    }

    function closeMobileSidebar() {
        mobileMenuOverlay.classList.add('hidden');
        mobileMenu.classList.remove('translate-x-0');
        mobileMenu.classList.add('-translate-x-full');
    }

    openSidebarBtn.addEventListener('click', openMobileSidebar);
    closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    mobileMenuOverlay.addEventListener('click', function(e) {
        if (e.target === mobileMenuOverlay || e.target.classList.contains('bg-gray-600')) {
            closeMobileSidebar();
        }
    });

    // Funciones del Modal para Agregar Platillo
    const addDishBtn = document.getElementById('add-dish-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const modal = document.getElementById('add-dish-modal');

    function openModal() {
        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden'); // Desactiva el scroll del body
    }

    function closeModal() {
        modal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
    }

    addDishBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Funciones para manejar el formulario y las validaciones
    const form = document.getElementById('add-dish-form');
    const imageInput = document.getElementById('dish-image');
    const imagePreview = document.getElementById('image-preview');
    const submitBtn = document.getElementById('submit-btn');
    const formMessages = document.getElementById('form-messages');
    const successMessage = document.getElementById('success-message');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    function debugLog(message, data = null) {
        if (DEBUG_MODE) { 
            console.log(`🔍 DEBUG: ${message}`);
            if (data) console.log(data);
        }
    }

    // Funciones de imagen
    function handleImagePreview(file) {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = imagePreview.querySelector('img');
                img.src = e.target.result;
                imagePreview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.classList.add('hidden');
        }
    }

    // Función para enviar el formulario
    async function handleFormSubmit(e) {
        e.preventDefault();
        setSubmitButtonState(true);
        
        try {
            const formData = new FormData();
            const nombreInput = document.getElementById('dish-name');
            const descripcionInput = document.getElementById('dish-description');
            const precioInput = document.getElementById('dish-price');
            
            // Validación de campos
            if (!nombreInput.value.trim() || !descripcionInput.value.trim() || !precioInput.value || !imageInput.files[0]) {
                throw new Error('Por favor completa todos los campos requeridos');
            }

            // Validar precio
            const precio = parseFloat(precioInput.value);
            if (precio <= 0) {
                throw new Error('El precio debe ser mayor a 0');
            }

            // Validar archivo de imagen
            const file = imageInput.files[0];
            const maxSize = 10 * 1024 * 1024; // 10MB
            if (file.size > maxSize) {
                throw new Error('La imagen es muy grande. Máximo 10MB permitido');
            }

            formData.append('name', nombreInput.value.trim());
            formData.append('descripcion', descripcionInput.value.trim());
            formData.append('precios', precio); 
            formData.append('imagen', file); 

            // Verificar que la API esté disponible
            const response = await fetch(`${API_BASE_URL}/menu`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                let errorData;
                try {
                    errorData = await response.json();
                } catch (parseError) {
                    const errorText = await response.text();
                    errorData = { message: errorText };
                }
                throw new Error(errorData.message || `Error del servidor: ${response.status} - ${response.statusText}`);
            }

            const result = await response.json();
            showSuccessMessage();

            const event = new Event('dishAdded');
            document.dispatchEvent(event);

            setTimeout(() => {
                closeModal();
                document.dispatchEvent(new Event('reloadDishes')); // Recarga la lista
            }, 2000);

        } catch (error) {
            let errorMessage = 'Error al agregar el platillo. Intenta nuevamente.';
            
            if (error.message.includes('Failed to fetch')) {
                errorMessage = 'No se puede conectar al servidor. Verifica que la API esté corriendo.';
            } else if (error.message.includes('404')) {
                errorMessage = 'Endpoint no encontrado. Verifica la URL de la API.';
            } else if (error.message.includes('400')) {
                errorMessage = 'Datos inválidos. Verifica que todos los campos estén correctos.';
            } else if (error.message.includes('500')) {
                errorMessage = 'Error interno del servidor. Revisa los logs de la API.';
            } else {
                errorMessage = error.message;
            }

            showErrorMessage(errorMessage);
        } finally {
            setSubmitButtonState(false);
        }
    }

    function showSuccessMessage() {
        formMessages.classList.remove('hidden');
        successMessage.classList.remove('hidden');
        errorMessage.classList.add('hidden');
    }

    function showErrorMessage(message) {
        formMessages.classList.remove('hidden');
        errorMessage.classList.remove('hidden');
        successMessage.classList.add('hidden');
        errorText.textContent = message;
    }

    function setSubmitButtonState(isLoading) {
        const submitText = submitBtn.querySelector('.submit-text');
        const submitSpinner = submitBtn.querySelector('.submit-spinner');
        
        if (isLoading) {
            submitBtn.disabled = true;
            submitText.textContent = 'Agregando...';
            submitSpinner.classList.remove('hidden');
        } else {
            submitBtn.disabled = false;
            submitText.textContent = 'Agregar Platillo';
            submitSpinner.classList.add('hidden');
        }
    }

    // Sidebar
function openMobileSidebar() {
    mobileMenuOverlay.classList.remove('hidden');
    setTimeout(() => {
        mobileMenuOverlay.classList.add('opacity-100');
        mobileMenu.classList.remove('-translate-x-full');
        mobileMenu.classList.add('translate-x-0');
    }, 10);
}

function closeMobileSidebar() {
    mobileMenuOverlay.classList.remove('opacity-100');
    mobileMenu.classList.remove('translate-x-0');
    mobileMenu.classList.add('-translate-x-full');

    setTimeout(() => {
        mobileMenuOverlay.classList.add('hidden');
    }, 300);
}

// Modal
function openModal() {
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0', 'scale-95');
        modal.classList.add('opacity-100', 'scale-100');
    }, 10);
    document.body.classList.add('overflow-hidden');
}

function closeModal() {
    modal.classList.remove('opacity-100', 'scale-100');
    modal.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    document.body.classList.remove('overflow-hidden');
}

    // Manejadores de eventos para el formulario
    form.addEventListener('submit', handleFormSubmit);
    imageInput.addEventListener('change', function(e) {
        handleImagePreview(e.target.files[0]);
    });

});
