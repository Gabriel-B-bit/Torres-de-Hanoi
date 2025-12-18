// Variables globales del juego
let towers = [[], [], []];
let selectedTower = null;
let moveCount = 0;
let diskCount = 3;
let gameCompleted = false;

// Colores para los discos
const diskColors = [
    '#FF6B6B', '#FF9A3C', '#FFD93D', '#6BCF7F', '#4D96FF', '#9D53FF'
];

// Inicializar el juego
function initGame() {
    // Reiniciar variables
    towers = [[], [], []];
    selectedTower = null;
    moveCount = 0;
    gameCompleted = false;
    
    // Actualizar contador de movimientos
    document.getElementById('move-counter').textContent = moveCount;
    
    // Limpiar contenedor de torres
    const towersContainer = document.getElementById('towers-container');
    towersContainer.innerHTML = '';
    
    // Crear discos (más grande = número más alto)
    for (let i = diskCount; i > 0; i--) {
        towers[0].push(i); // El disco más grande (número más alto) va primero
    }
    
    // Crear torres visualmente
    for (let i = 0; i < 3; i++) {
        createTower(i);
    }
    
    // Actualizar visualización
    updateTowers();
    
    // Mostrar mensaje inicial
    showMessage('Selecciona un disco de la primera torre para comenzar', 'info');
}

// Crear una torre en el DOM
function createTower(index) {
    const towersContainer = document.getElementById('towers-container');
    
    const towerElement = document.createElement('div');
    towerElement.className = 'tower';
    towerElement.id = `tower-${index}`;
    towerElement.dataset.index = index;
    
    // Añadir poste de la torre
    const rodElement = document.createElement('div');
    rodElement.className = 'tower-rod';
    
    // Añadir base de la torre
    const baseElement = document.createElement('div');
    baseElement.className = 'tower-base';
    
    // Añadir etiqueta de la torre
    const labelElement = document.createElement('div');
    labelElement.className = 'tower-label';
    labelElement.textContent = `Torre ${String.fromCharCode(65 + index)}`;
    
    // Contenedor para los discos (con flex-direction: column-reverse)
    const disksContainer = document.createElement('div');
    disksContainer.className = 'disks-container';
    disksContainer.id = `disks-${index}`;
    
    // Añadir elementos a la torre
    towerElement.appendChild(rodElement);
    towerElement.appendChild(disksContainer);
    towerElement.appendChild(baseElement);
    towerElement.appendChild(labelElement);
    
    // Añadir evento de clic a la torre
    towerElement.addEventListener('click', () => handleTowerClick(index));
    
    // Añadir torre al contenedor
    towersContainer.appendChild(towerElement);
}

// Actualizar visualización de las torres
function updateTowers() {
    // Limpiar discos de todas las torres
    for (let i = 0; i < 3; i++) {
        const disksContainer = document.getElementById(`disks-${i}`);
        disksContainer.innerHTML = '';
        
        // Remover clase selected de todas las torres
        const towerElement = document.getElementById(`tower-${i}`);
        towerElement.classList.remove('selected');
    }
    
    // Añadir discos a cada torre (mostrar el más grande abajo)
    for (let i = 0; i < 3; i++) {
        const disksContainer = document.getElementById(`disks-${i}`);
        
        // Crear discos para esta torre
        // Como usamos flex-direction: column-reverse en CSS, el primer elemento será el de abajo
        for (let j = towers[i].length - 1; j >= 0; j--) {
            const diskSize = towers[i][j];
            const diskElement = document.createElement('div');
            diskElement.className = 'disk';
            diskElement.dataset.size = diskSize;
            
            // Ancho proporcional al tamaño del disco (más grande = más ancho)
            const width = 40 + diskSize * 30;
            diskElement.style.width = `${width}px`;
            
            // Color basado en el tamaño del disco
            const colorIndex = (diskSize - 1) % diskColors.length;
            diskElement.style.backgroundColor = diskColors[colorIndex];
            
            // Añadir número del disco
            diskElement.textContent = diskSize;
            
            // Añadir disco al contenedor
            disksContainer.appendChild(diskElement);
        }
    }
    
    // Resaltar torre seleccionada
    if (selectedTower !== null) {
        const selectedTowerElement = document.getElementById(`tower-${selectedTower}`);
        selectedTowerElement.classList.add('selected');
    }
    
    // Verificar si el juego está completado
    checkGameCompletion();
}

// Manejar clic en una torre
function handleTowerClick(towerIndex) {
    if (gameCompleted) return;
    
    // Si no hay torre seleccionada, seleccionar esta torre
    if (selectedTower === null) {
        // Verificar que la torre tenga discos
        if (towers[towerIndex].length > 0) {
            selectedTower = towerIndex;
            showMessage(`Torre ${String.fromCharCode(65 + towerIndex)} seleccionada. Ahora selecciona una torre de destino`, 'info');
        } else {
            showMessage('Esta torre está vacía. Selecciona una torre con discos', 'info');
        }
    } 
    // Si ya hay una torre seleccionada, intentar mover el disco
    else {
        // No permitir mover a la misma torre
        if (selectedTower === towerIndex) {
            showMessage('Selecciona una torre diferente como destino', 'info');
            selectedTower = null;
            updateTowers();
            return;
        }
        
        // Intentar mover el disco
        if (moveDisk(selectedTower, towerIndex)) {
            // Movimiento exitoso
            moveCount++;
            document.getElementById('move-counter').textContent = moveCount;
            selectedTower = null;
            showMessage('Movimiento realizado correctamente', 'info');
        } else {
            // Movimiento inválido
            showMessage('Movimiento no válido: No puedes colocar un disco más grande sobre uno más pequeño', 'info');
            selectedTower = null;
        }
    }
    
    updateTowers();
}

// Mover un disco de una torre a otra
function moveDisk(fromIndex, toIndex) {
    const fromTower = towers[fromIndex];
    const toTower = towers[toIndex];
    
    // Verificar que la torre de origen tenga discos
    if (fromTower.length === 0) {
        return false;
    }
    
    // Obtener el disco de la parte superior (último elemento del array)
    const disk = fromTower[fromTower.length - 1];
    
    // Verificar regla: no colocar disco más grande sobre uno más pequeño
    if (toTower.length > 0 && disk > toTower[toTower.length - 1]) {
        return false;
    }
    
    // Mover el disco
    fromTower.pop();
    toTower.push(disk);
    
    return true;
}

// Verificar si el juego está completado
function checkGameCompletion() {
    // El juego está completado cuando todos los discos están en la tercera torre
    if (towers[2].length === diskCount) {
        gameCompleted = true;
        const minMoves = Math.pow(2, diskCount) - 1;
        const efficiency = moveCount === minMoves ? 'óptima' : 'no óptima';
        
        showMessage(
            `¡Felicidades! Completaste el juego en ${moveCount} movimientos (solución ${efficiency}). El mínimo posible es ${minMoves} movimientos.`, 
            'success'
        );
    }
}

// Mostrar mensaje en la interfaz
function showMessage(text, type) {
    const messageContainer = document.getElementById('message-container');
    
    // Limpiar mensaje anterior
    messageContainer.innerHTML = '';
    
    // Crear nuevo mensaje
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    messageElement.textContent = text;
    
    // Añadir mensaje al contenedor
    messageContainer.appendChild(messageElement);
    
    // Mostrar con animación
    setTimeout(() => {
        messageElement.classList.add('show');
    }, 10);
    
    // Ocultar automáticamente después de 5 segundos (excepto mensajes de éxito)
    if (type !== 'success') {
        setTimeout(() => {
            messageElement.classList.remove('show');
            setTimeout(() => {
                if (messageElement.parentNode === messageContainer) {
                    messageContainer.removeChild(messageElement);
                }
            }, 500);
        }, 5000);
    }
}

// Cambiar número de discos
function changeDiskCount(change) {
    const newCount = diskCount + change;
    
    // Validar rango (3 a 6 discos para mantener la jugabilidad)
    if (newCount >= 3 && newCount <= 6) {
        diskCount = newCount;
        document.getElementById('disk-count').textContent = diskCount;
        initGame();
    } else {
        const message = change > 0 
            ? 'El máximo de discos permitido es 6 para mantener la jugabilidad' 
            : 'El mínimo de discos permitido es 3';
        showMessage(message, 'info');
    }
}

// Eventos cuando el DOM está cargado
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar el juego
    initGame();
    
    // Configurar botones de control
    document.getElementById('decrease-disks').addEventListener('click', () => changeDiskCount(-1));
    document.getElementById('increase-disks').addEventListener('click', () => changeDiskCount(1));
    document.getElementById('reset-btn').addEventListener('click', initGame);
    
    // Explicar las reglas iniciales
    setTimeout(() => {
        showMessage(
            `¡Bienvenido a Torres de Hanoi! El objetivo es mover los ${diskCount} discos de la Torre A a la Torre C. 
            Recuerda: el disco más grande debe quedar abajo y el más pequeño arriba. 
            El mínimo de movimientos posibles es ${Math.pow(2, diskCount) - 1}.`, 
            'info'
        );
    }, 1000);
});