const startBtn = document.getElementById('start-btn');
const pattern = document.querySelector('.pattern-container');
const logoContainer = document.querySelector('.logo-container');
const content = document.querySelector('.content');
const secondScreen = document.querySelector('.second-screen');
const secondLogo = document.querySelector('.second-logo');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const bottomSheet = document.getElementById('bottom-sheet');
const sheetContent = document.getElementById('sheet-content');
const login = document.getElementById('iniciarSesionBtn');

function openSheet(type) {
    if (type === 'login') {
        sheetContent.innerHTML = `
            <div class="form-card">
                <div class="form-card-header">
                    <h3>Iniciar Sesión</h3>
                </div>
                <div class="form-card-body">
                    <div class="form-input">
                        <label>Email</label>
                        <input type="email" placeholder="tu@correo.com" />
                    </div>
                    <div class="form-input">
                        <label>Contraseña</label>
                        <input type="password" placeholder="••••••••" />
                    </div>
                </div>
                <div class="form-card-footer">
                    <button onclick="window.location.href='menuPedidos.html'" class="submit-btn">Entrar</button>
                </div>
            </div>`;
    } 
    else if (type === 'register') {
        sheetContent.innerHTML = `
            <div class="form-card">
                <div class="form-card-header">
                    <h3>Registrarse</h3>
                </div>
                <div class="form-card-body">
                    <div class="form-input">
                        <label>Nombre</label>
                        <input type="text" placeholder="Tu nombre" />
                    </div>
                    <div class="form-input">
                        <label>Email</label>
                        <input type="email" placeholder="tu@correo.com" />
                    </div>
                    <div class="form-input">
                        <label>Contraseña</label>
                        <input type="password" placeholder="••••••••" />
                    </div>
                </div>
                <div class="form-card-footer">
                    <button onclick="window.location.href='menuAdmin.html'" class="submit-btn">Crear cuenta</button>
                </div>
            </div>`;
    }
    bottomSheet.classList.add('show');
}


// Abrir bottom sheet
loginBtn.addEventListener('click', () => openSheet('login'));
registerBtn.addEventListener('click', () => openSheet('register'));

// Cerrar tocando fuera del bottom sheet
document.addEventListener('click', (e) => {
    if (bottomSheet.classList.contains('show') && !bottomSheet.contains(e.target) && !e.target.classList.contains('action-btn')) {
        bottomSheet.classList.remove('show');
    }
});

startBtn.addEventListener('click', () => {
    pattern.classList.add('expand');
    logoContainer.style.opacity = '0';
    content.style.opacity = '0';
    secondLogo.classList.add('animate__zoomIn')
    // Después de la animación, mostrar la segunda pantalla
    setTimeout(() => {
        secondScreen.classList.add('show');
    }, 1000);
});
