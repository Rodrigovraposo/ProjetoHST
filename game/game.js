// Configuração da cena
let scene, camera, renderer;
let controls = {
    moveForward: false,
    moveBackward: false,
    moveLeft: false,
    moveRight: false
};

// Estado do jogo
let score = 0;
let totalRisks = 4;
let risksSolved = 0;
let isPointerLocked = false;

// Configurações de movimento
const moveSpeed = 5.0;
const lookSpeed = 0.002;

// Elementos do DOM
const hudScore = document.getElementById('score');
const interactionMessage = document.getElementById('interaction-message');
const choicePanel = document.getElementById('choice-panel');
const choice1Btn = document.getElementById('choice1');
const choice2Btn = document.getElementById('choice2');
const feedbackMessage = document.getElementById('feedback-message');
const finalScreen = document.getElementById('final-screen');
const problemDescription = document.getElementById('problem-description');

// Situações de risco
let riskSituations = [];
let currentRisk = null;

// Sistema de partículas
let particleSystems = [];

// Controles de mouse
let euler = new THREE.Euler(0, 0, 0, 'YXZ');
let PI_2 = Math.PI / 2;

// Inicialização
function init() {
    // Cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa0a0a0);
    scene.fog = new THREE.Fog(0xa0a0a0, 10, 50);

    // Câmera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 1.6, 5);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Iluminação melhorada
    setupLighting();

    // Criar ambiente
    createEnvironment();
    
    // Criar situações de risco
    createRiskSituations();

    // Event listeners
    setupEventListeners();

    // Mostrar instruções iniciais
    showInstructions();

    // Iniciar loop
    animate();
}

// Configurar iluminação
function setupLighting() {
    // Luz ambiente
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Luz direcional principal (sol)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 15, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    scene.add(directionalLight);

    // Luzes pontuais em cada cômodo
    const roomLights = [
        { pos: [-5, 2.5, -8], color: 0xffffff, intensity: 0.6 }, // Sala
        { pos: [12, 2.5, 8], color: 0xffffee, intensity: 0.7 },  // Cozinha
        { pos: [12, 2.5, -8], color: 0xffffff, intensity: 0.5 }  // Quarto
    ];

    roomLights.forEach(light => {
        const pointLight = new THREE.PointLight(light.color, light.intensity, 10);
        pointLight.position.set(light.pos[0], light.pos[1], light.pos[2]);
        pointLight.castShadow = true;
        scene.add(pointLight);
    });
}

// Criar ambiente (casa com 3 cômodos)
function createEnvironment() {
    // Piso com textura
    const floorTexture = createTexture(0x8b7355, 0.1);
    const floorGeometry = new THREE.PlaneGeometry(30, 30);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8b7355,
        roughness: 0.8,
        metalness: 0.1
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Adicionar padrão de piso (tábuas)
    const floorPattern = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshStandardMaterial({ 
            color: 0x7a6345,
            transparent: true,
            opacity: 0.3
        })
    );
    floorPattern.rotation.x = -Math.PI / 2;
    scene.add(floorPattern);

    // Paredes com textura
    const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xf5f5dc,
        roughness: 0.7,
        metalness: 0.0
    });
    const wallHeight = 3.5;
    const wallThickness = 0.3;

    // Parede traseira
    const backWall = new THREE.Mesh(
        new THREE.BoxGeometry(30, wallHeight, wallThickness),
        wallMaterial
    );
    backWall.position.set(0, wallHeight / 2, -15);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Parede frontal
    const frontWall = new THREE.Mesh(
        new THREE.BoxGeometry(30, wallHeight, wallThickness),
        wallMaterial
    );
    frontWall.position.set(0, wallHeight / 2, 15);
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    // Parede esquerda
    const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, wallHeight, 30),
        wallMaterial
    );
    leftWall.position.set(-15, wallHeight / 2, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Parede direita
    const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, wallHeight, 30),
        wallMaterial
    );
    rightWall.position.set(15, wallHeight / 2, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // Teto
    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallHeight;
    scene.add(ceiling);

    // Divisórias para criar cômodos
    const dividerMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xe8e8e8,
        roughness: 0.6
    });
    
    // Divisória vertical (separando sala e cozinha/quarto)
    const divider1 = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, wallHeight, 20),
        dividerMaterial
    );
    divider1.position.set(8, wallHeight / 2, 0);
    divider1.receiveShadow = true;
    scene.add(divider1);

    // Porta na divisória
    const door = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 2.2, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    door.position.set(8, 1.1, 0);
    scene.add(door);

    // Divisória horizontal (separando cozinha e quarto)
    const divider2 = new THREE.Mesh(
        new THREE.BoxGeometry(15, wallHeight, wallThickness),
        dividerMaterial
    );
    divider2.position.set(11.5, wallHeight / 2, 0);
    divider2.receiveShadow = true;
    scene.add(divider2);

    // Mobília detalhada
    createFurniture();

    // Decoração
    createDecoration();
}

// Criar textura simples
function createTexture(color, variation) {
    // Retorna cor para uso em materiais
    return color;
}

// Criar mobília
function createFurniture() {
    // Sofá na sala (mais detalhado)
    const sofaGroup = new THREE.Group();
    
    // Assento
    const seat = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.4, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.8 })
    );
    seat.position.set(0, 0.2, 0);
    seat.castShadow = true;
    sofaGroup.add(seat);

    // Encosto
    const backrest = new THREE.Mesh(
        new THREE.BoxGeometry(3, 1, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x543210, roughness: 0.8 })
    );
    backrest.position.set(0, 0.8, -0.65);
    backrest.castShadow = true;
    sofaGroup.add(backrest);

    // Almofadas
    for (let i = 0; i < 3; i++) {
        const cushion = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.3, 1.3),
            new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 })
        );
        cushion.position.set(-0.9 + i * 0.9, 0.35, 0);
        cushion.castShadow = true;
        sofaGroup.add(cushion);
    }

    sofaGroup.position.set(-5, 0, -8);
    scene.add(sofaGroup);

    // Mesa de centro na sala
    const coffeeTable = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.05, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7 })
    );
    coffeeTable.position.set(-2, 0.4, -8);
    coffeeTable.castShadow = true;
    scene.add(coffeeTable);

    // Pernas da mesa
    for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8),
            new THREE.MeshStandardMaterial({ color: 0x654321 })
        );
        const x = (i % 2) * 1.4 - 0.7;
        const z = Math.floor(i / 2) * 0.7 - 0.35;
        leg.position.set(-2 + x, 0.2, -8 + z);
        leg.castShadow = true;
        scene.add(leg);
    }

    // Mesa na cozinha
    const kitchenTable = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.1, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.6 })
    );
    kitchenTable.position.set(12, 0.75, 8);
    kitchenTable.castShadow = true;
    scene.add(kitchenTable);

    // Pia na cozinha (mais detalhada)
    const sinkGroup = new THREE.Group();
    
    // Base da pia
    const sinkBase = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.9, 1),
        new THREE.MeshStandardMaterial({ color: 0xc0c0c0, metalness: 0.8, roughness: 0.2 })
    );
    sinkBase.position.set(0, 0.45, 0);
    sinkBase.castShadow = true;
    sinkGroup.add(sinkBase);

    // Bacia da pia
    const sinkBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.2, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 })
    );
    sinkBowl.position.set(0, 0.3, 0);
    sinkBowl.rotation.x = Math.PI;
    sinkGroup.add(sinkBowl);

    // Torneira
    const faucet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.9 })
    );
    faucet.position.set(0, 0.7, 0);
    sinkGroup.add(faucet);

    sinkGroup.position.set(12, 0, 5);
    scene.add(sinkGroup);

    // Cama no quarto
    const bedGroup = new THREE.Group();
    
    // Colchão
    const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.3, 2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })
    );
    mattress.position.set(0, 0.15, 0);
    mattress.castShadow = true;
    bedGroup.add(mattress);

    // Travesseiros
    for (let i = 0; i < 2; i++) {
        const pillow = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.2, 0.5),
            new THREE.MeshStandardMaterial({ color: 0xf0f0f0 })
        );
        pillow.position.set(-0.6 + i * 1.2, 0.35, 0.5);
        bedGroup.add(pillow);
    }

    bedGroup.position.set(12, 0, -8);
    scene.add(bedGroup);

    // Cômoda no quarto
    const dresser = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7 })
    );
    dresser.position.set(12, 0.5, -10);
    dresser.castShadow = true;
    scene.add(dresser);
}

// Criar decoração
function createDecoration() {
    // Quadros nas paredes
    const paintings = [
        { pos: [-10, 2, -14.8], size: [1, 0.8] },
        { pos: [5, 2, -14.8], size: [0.8, 0.6] },
        { pos: [12, 2, 14.8], size: [1, 0.7] },
        { pos: [-14.8, 2, -5], size: [0.9, 0.7], rot: Math.PI / 2 },
        { pos: [14.8, 2, 5], size: [0.8, 0.6], rot: -Math.PI / 2 }
    ];

    paintings.forEach(painting => {
        const frame = new THREE.Mesh(
            new THREE.BoxGeometry(painting.size[0], painting.size[1], 0.1),
            new THREE.MeshStandardMaterial({ color: 0x8b4513 })
        );
        frame.position.set(painting.pos[0], painting.pos[1], painting.pos[2]);
        if (painting.rot) frame.rotation.y = painting.rot;
        scene.add(frame);

        const canvas = new THREE.Mesh(
            new THREE.PlaneGeometry(painting.size[0] - 0.1, painting.size[1] - 0.1),
            new THREE.MeshStandardMaterial({ 
                color: new THREE.Color().setHSL(Math.random(), 0.3, 0.7),
                roughness: 0.8
            })
        );
        canvas.position.set(painting.pos[0], painting.pos[1], painting.pos[2] + 0.05);
        if (painting.rot) canvas.rotation.y = painting.rot;
        scene.add(canvas);
    });

    // Tapete na sala
    const rug = new THREE.Mesh(
        new THREE.PlaneGeometry(3, 2),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(-2, 0.01, -8);
    scene.add(rug);

    // Plantas decorativas
    createPlants();

    // Objetos na mesa da sala
    createTableItems();

    // Objetos na cozinha
    createKitchenItems();

    // Objetos no quarto
    createBedroomItems();

    // Prateleiras e estantes
    createShelves();

    // Lâmpadas e iluminação decorativa
    createDecorativeLights();

    // Objetos pequenos espalhados
    createSmallItems();
}

// Criar plantas
function createPlants() {
    const plantPositions = [
        { pos: [-10, 0.4, -12], size: 0.3 },
        { pos: [2, 0.4, -12], size: 0.25 },
        { pos: [12, 0.4, 10], size: 0.35 },
        { pos: [12, 0.4, -10], size: 0.3 }
    ];

    plantPositions.forEach(plant => {
        const pot = new THREE.Mesh(
            new THREE.CylinderGeometry(plant.size * 0.4, plant.size * 0.5, plant.size * 0.6, 16),
            new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.7 })
        );
        pot.position.set(plant.pos[0], plant.size * 0.3, plant.pos[2]);
        pot.castShadow = true;
        scene.add(pot);

        // Folhas
        for (let i = 0; i < 8; i++) {
            const leaf = new THREE.Mesh(
                new THREE.SphereGeometry(plant.size * 0.3, 8, 8),
                new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.9 })
            );
            const angle = (i / 8) * Math.PI * 2;
            leaf.position.set(
                plant.pos[0] + Math.cos(angle) * plant.size * 0.3,
                plant.size * 0.7 + Math.random() * 0.2,
                plant.pos[2] + Math.sin(angle) * plant.size * 0.3
            );
            leaf.scale.set(1, 1.5, 1);
            scene.add(leaf);
        }
    });
}

// Criar itens na mesa
function createTableItems() {
    // Vaso na mesa de centro
    const vase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.15, 16),
        new THREE.MeshStandardMaterial({ color: 0x4a4a4a, metalness: 0.8, roughness: 0.2 })
    );
    vase.position.set(-2, 0.48, -8);
    scene.add(vase);

    // Livros na mesa
    for (let i = 0; i < 3; i++) {
        const book = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.02, 0.2),
            new THREE.MeshStandardMaterial({ 
                color: new THREE.Color().setHSL(0.1 + i * 0.1, 0.7, 0.5),
                roughness: 0.8
            })
        );
        book.position.set(-2.3 + i * 0.15, 0.42, -8);
        book.rotation.y = Math.random() * 0.3;
        scene.add(book);
    }

    // Controle remoto
    const remote = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.02, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 })
    );
    remote.position.set(-1.7, 0.42, -8);
    scene.add(remote);
}

// Criar itens da cozinha
function createKitchenItems() {
    // Pratos na mesa
    for (let i = 0; i < 2; i++) {
        const plate = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 })
        );
        plate.rotation.x = -Math.PI / 2;
        plate.position.set(11.5 + i * 0.3, 0.81, 8);
        scene.add(plate);
    }

    // Garrafa
    const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.25, 16),
        new THREE.MeshStandardMaterial({ color: 0x4169e1, transparent: true, opacity: 0.7 })
    );
    bottle.position.set(12.5, 0.9, 8);
    scene.add(bottle);

    // Geladeira (simplificada)
    const fridge = new THREE.Mesh(
        new THREE.BoxGeometry(1, 2, 0.8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    fridge.position.set(12, 1, 3);
    fridge.castShadow = true;
    scene.add(fridge);

    // Fogão (simplificado)
    const stove = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.9, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.9, roughness: 0.2 })
    );
    stove.position.set(12, 0.45, 7);
    stove.castShadow = true;
    scene.add(stove);

    // Bocas do fogão
    for (let i = 0; i < 4; i++) {
        const burner = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16),
            new THREE.MeshStandardMaterial({ color: 0x666666 })
        );
        burner.rotation.x = Math.PI / 2;
        burner.position.set(
            11.4 + (i % 2) * 0.6,
            0.95,
            6.7 + Math.floor(i / 2) * 0.4
        );
        scene.add(burner);
    }
}

// Criar itens do quarto
function createBedroomItems() {
    // Abajur na cômoda
    const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.15, 16),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    lampBase.position.set(12, 1.15, -10);
    scene.add(lampBase);

    const lampShade = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xf5f5dc, transparent: true, opacity: 0.8 })
    );
    lampShade.position.set(12, 1.35, -10);
    scene.add(lampShade);

    // Relógio na parede
    const clock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32),
        new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.5 })
    );
    clock.rotation.x = Math.PI / 2;
    clock.position.set(12, 2, -8);
    scene.add(clock);

    // Ponteiros do relógio
    const hourHand = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.01, 0.01),
        new THREE.MeshStandardMaterial({ color: 0x000000 })
    );
    hourHand.position.set(12, 2, -8.05);
    hourHand.rotation.z = Math.PI / 6;
    scene.add(hourHand);

    const minuteHand = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.01, 0.01),
        new THREE.MeshStandardMaterial({ color: 0x000000 })
    );
    minuteHand.position.set(12, 2, -8.05);
    minuteHand.rotation.z = Math.PI / 3;
    scene.add(minuteHand);
}

// Criar prateleiras
function createShelves() {
    // Prateleira na sala
    const shelf1 = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.05, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    shelf1.position.set(-10, 2, -12);
    scene.add(shelf1);

    // Suportes da prateleira
    for (let i = 0; i < 2; i++) {
        const bracket = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.3, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x654321 })
        );
        bracket.position.set(-10 + (i * 2 - 1), 1.85, -12);
        scene.add(bracket);
    }

    // Objetos na prateleira
    const book1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.4, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    book1.position.set(-10.5, 2.05, -12);
    scene.add(book1);

    const book2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.35, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x654321 })
    );
    book2.position.set(-9.5, 2.05, -12);
    scene.add(book2);
}

// Criar luzes decorativas
function createDecorativeLights() {
    // Luminária de mesa
    const tableLamp = new THREE.Group();
    
    const lampBase2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0x4a4a4a, metalness: 0.8 })
    );
    tableLamp.add(lampBase2);

    const lampShade2 = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.25, 16),
        new THREE.MeshStandardMaterial({ color: 0xf5f5dc, transparent: true, opacity: 0.7 })
    );
    lampShade2.position.y = 0.2;
    tableLamp.add(lampShade2);

    tableLamp.position.set(-2, 0.5, -8);
    scene.add(tableLamp);
}

// Criar objetos pequenos
function createSmallItems() {
    // Garrafa de água na mesa da cozinha
    const waterBottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })
    );
    waterBottle.position.set(11.8, 0.85, 8.2);
    scene.add(waterBottle);

    // Caneca
    const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.07, 0.1, 16),
        new THREE.MeshStandardMaterial({ color: 0x8b4513 })
    );
    mug.position.set(12.2, 0.8, 7.8);
    scene.add(mug);

    // Almofadas extras no sofá
    const extraCushion = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.25, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 })
    );
    extraCushion.position.set(-3.5, 0.35, -7.5);
    scene.add(extraCushion);

    // Tapete no quarto
    const bedroomRug = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.9 })
    );
    bedroomRug.rotation.x = -Math.PI / 2;
    bedroomRug.position.set(12, 0.01, -8);
    scene.add(bedroomRug);
}

// Criar sistema de partículas para faíscas
function createSparkParticleSystem(position) {
    const particles = new THREE.BufferGeometry();
    const particleCount = 20;
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] = position.x + (Math.random() - 0.5) * 0.5;
        positions[i3 + 1] = position.y + Math.random() * 0.3;
        positions[i3 + 2] = position.z + (Math.random() - 0.5) * 0.5;
        
        velocities.push({
            x: (Math.random() - 0.5) * 0.1,
            y: Math.random() * 0.05,
            z: (Math.random() - 0.5) * 0.1,
            life: 1.0
        });
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0xffff00,
        size: 0.1,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
    });

    const sparkSystem = new THREE.Points(particles, material);
    sparkSystem.userData.velocities = velocities;
    sparkSystem.userData.age = 0;
    scene.add(sparkSystem);

    return sparkSystem;
}

// Criar sistema de partículas para fumaça
function createSmokeParticleSystem(position) {
    const particles = new THREE.BufferGeometry();
    const particleCount = 30;
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        positions[i3] = position.x + (Math.random() - 0.5) * 0.3;
        positions[i3 + 1] = position.y + Math.random() * 0.5;
        positions[i3 + 2] = position.z + (Math.random() - 0.5) * 0.3;
        
        velocities.push({
            x: (Math.random() - 0.5) * 0.02,
            y: Math.random() * 0.03 + 0.01,
            z: (Math.random() - 0.5) * 0.02,
            life: 1.0
        });
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: 0x666666,
        size: 0.15,
        transparent: true,
        opacity: 0.6,
        blending: THREE.NormalBlending
    });

    const smokeSystem = new THREE.Points(particles, material);
    smokeSystem.userData.velocities = velocities;
    smokeSystem.userData.age = 0;
    scene.add(smokeSystem);

    return smokeSystem;
}

// Atualizar sistemas de partículas
function updateParticleSystems() {
    particleSystems.forEach(system => {
        if (!system.parent) return;

        const positions = system.geometry.attributes.position.array;
        const velocities = system.userData.velocities;
        system.userData.age += 0.016;

        for (let i = 0; i < velocities.length; i++) {
            const i3 = i * 3;
            positions[i3] += velocities[i].x;
            positions[i3 + 1] += velocities[i].y;
            positions[i3 + 2] += velocities[i].z;
            
            velocities[i].life -= 0.01;
            
            if (velocities[i].life <= 0) {
                // Resetar partícula
                positions[i3] = system.userData.startPos.x + (Math.random() - 0.5) * 0.5;
                positions[i3 + 1] = system.userData.startPos.y;
                positions[i3 + 2] = system.userData.startPos.z + (Math.random() - 0.5) * 0.5;
                velocities[i].life = 1.0;
            }
        }

        system.geometry.attributes.position.needsUpdate = true;
    });
}

// Criar situações de risco
function createRiskSituations() {
    // Situação 1: Cozinha - Régua na poça
    const risk1 = {
        id: 1,
        name: 'Régua na poça',
        position: new THREE.Vector3(12, 0.15, 6),
        radius: 2.5,
        solved: false,
        description: 'Você encontrou uma régua de tomada que caiu dentro de uma poça de água sob a pia. Faíscas elétricas são visíveis, indicando um perigo iminente de choque elétrico.',
        options: {
            option1: 'Desconectar a régua da tomada diretamente.',
            option2: 'Desligar o disjuntor antes de mexer na régua.'
        },
        correctOption: 2,
        explanation: 'Sempre desligue o disjuntor antes de mexer em equipamentos elétricos em contato com água para evitar choque elétrico.',
        createVisual: function() {
            // Régua de tomada (mais detalhada)
            const powerStripGroup = new THREE.Group();
            
            // Corpo da régua
            const body = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.12, 0.35),
                new THREE.MeshStandardMaterial({ 
                    color: 0x1a1a1a,
                    roughness: 0.8
                })
            );
            body.position.set(0, 0.06, 0);
            powerStripGroup.add(body);

            // Tomadas na régua
            for (let i = 0; i < 4; i++) {
                const outlet = new THREE.Mesh(
                    new THREE.BoxGeometry(0.15, 0.08, 0.1),
                    new THREE.MeshStandardMaterial({ color: 0x000000 })
                );
                outlet.position.set(-0.3 + i * 0.2, 0.1, 0);
                powerStripGroup.add(outlet);
            }

            // Cabo da régua
            const cable = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8),
                new THREE.MeshStandardMaterial({ color: 0x333333 })
            );
            cable.rotation.z = Math.PI / 2;
            cable.position.set(-0.4, 0.06, 0);
            powerStripGroup.add(cable);

            powerStripGroup.position.copy(this.position);
            powerStripGroup.position.y = 0.1;
            scene.add(powerStripGroup);
            this.powerStrip = powerStripGroup;

            // Poça de água (mais realista)
            const waterGeometry = new THREE.CircleGeometry(0.8, 32);
            const waterMaterial = new THREE.MeshStandardMaterial({ 
                color: 0x4169e1,
                transparent: true,
                opacity: 0.7,
                roughness: 0.1,
                metalness: 0.3
            });
            const water = new THREE.Mesh(waterGeometry, waterMaterial);
            water.rotation.x = -Math.PI / 2;
            water.position.copy(this.position);
            water.position.y = 0.01;
            scene.add(water);
            this.water = water;

            // Sistema de partículas de faíscas
            const sparkSystem = createSparkParticleSystem(this.position);
            sparkSystem.userData.startPos = this.position.clone();
            this.sparkSystem = sparkSystem;
            particleSystems.push(sparkSystem);

            // Indicador visual de risco
            this.createIndicator();
        },
        createIndicator: function() {
            const indicator = new THREE.Mesh(
                new THREE.RingGeometry(1.8, 2, 32),
                new THREE.MeshStandardMaterial({
                    color: 0xff0000,
                    transparent: true,
                    opacity: 0.3,
                    side: THREE.DoubleSide
                })
            );
            indicator.rotation.x = -Math.PI / 2;
            indicator.position.copy(this.position);
            indicator.position.y = 0.01;
            scene.add(indicator);
            this.indicator = indicator;
        },
        solve: function() {
            // Remover sistema de partículas
            if (this.sparkSystem) {
                scene.remove(this.sparkSystem);
                const index = particleSystems.indexOf(this.sparkSystem);
                if (index > -1) particleSystems.splice(index, 1);
            }
            // Remover poça
            scene.remove(this.water);
            // Remover régua
            scene.remove(this.powerStrip);
            // Remover indicador
            if (this.indicator) scene.remove(this.indicator);
        }
    };
    risk1.createVisual();
    riskSituations.push(risk1);

    // Situação 2: Sala - Cabo descascado
    const risk2 = {
        id: 2,
        name: 'Cabo descascado',
        position: new THREE.Vector3(-5, 0.4, -6),
        radius: 2.5,
        solved: false,
        description: 'Um cabo elétrico está com a capa danificada, expondo os fios de cobre internos. O cabo está energizado e representa um risco sério de choque elétrico.',
        options: {
            option1: 'Enrolar fita isolante enquanto está conectado.',
            option2: 'Desligar o equipamento e substituir o cabo.'
        },
        correctOption: 2,
        explanation: 'Nunca mexa em cabos energizados. Sempre desligue o equipamento e substitua o cabo danificado por um novo.',
        createVisual: function() {
            // Cabo danificado (mais detalhado)
            const cableGroup = new THREE.Group();
            
            // Parte intacta
            const intactPart = new THREE.Mesh(
                new THREE.CylinderGeometry(0.025, 0.025, 0.6, 16),
                new THREE.MeshStandardMaterial({ color: 0x333333 })
            );
            intactPart.rotation.z = Math.PI / 4;
            intactPart.position.set(-0.3, 0, 0);
            cableGroup.add(intactPart);

            // Parte danificada (mostrando cobre)
            const damagedPart = new THREE.Mesh(
                new THREE.CylinderGeometry(0.025, 0.025, 0.4, 16),
                new THREE.MeshStandardMaterial({ 
                    color: 0xff0000,
                    emissive: 0xff0000,
                    emissiveIntensity: 0.8
                })
            );
            damagedPart.rotation.z = Math.PI / 4;
            damagedPart.position.set(0.1, 0, 0);
            cableGroup.add(damagedPart);

            // Fios de cobre expostos
            for (let i = 0; i < 3; i++) {
                const wire = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8),
                    new THREE.MeshStandardMaterial({ 
                        color: 0xffaa00,
                        emissive: 0xff6600,
                        emissiveIntensity: 1
                    })
                );
                wire.rotation.z = Math.PI / 4;
                wire.position.set(0.1 + (i - 1) * 0.05, 0, 0);
                cableGroup.add(wire);
            }

            cableGroup.position.copy(this.position);
            scene.add(cableGroup);
            this.cable = cableGroup;
            this.createIndicator();
        },
        createIndicator: function() {
            const indicator = new THREE.Mesh(
                new THREE.RingGeometry(2.3, 2.5, 32),
                new THREE.MeshStandardMaterial({
                    color: 0xff0000,
                    transparent: true,
                    opacity: 0.3,
                    side: THREE.DoubleSide
                })
            );
            indicator.rotation.x = -Math.PI / 2;
            indicator.position.set(this.position.x, 0.01, this.position.z);
            scene.add(indicator);
            this.indicator = indicator;
        },
        solve: function() {
            // Substituir por cabo seguro
            scene.remove(this.cable);
            const safeCable = new THREE.Mesh(
                new THREE.CylinderGeometry(0.025, 0.025, 1, 16),
                new THREE.MeshStandardMaterial({ 
                    color: 0x00aa00,
                    roughness: 0.8
                })
            );
            safeCable.rotation.z = Math.PI / 4;
            safeCable.position.copy(this.position);
            scene.add(safeCable);
            this.cable = safeCable;
            if (this.indicator) scene.remove(this.indicator);
        }
    };
    risk2.createVisual();
    riskSituations.push(risk2);

    // Situação 3: Quarto - Tomada sobrecarregada
    const risk3 = {
        id: 3,
        name: 'Tomada sobrecarregada',
        position: new THREE.Vector3(12, 1.3, -8),
        radius: 2.5,
        solved: false,
        description: 'Uma tomada está sobrecarregada com um adaptador multiplicador conectando muitos equipamentos simultaneamente. O adaptador está aquecendo, o que pode causar um incêndio.',
        options: {
            option1: 'Remover apenas um aparelho.',
            option2: 'Desligar tudo e redistribuir a carga.'
        },
        correctOption: 2,
        explanation: 'Tomadas sobrecarregadas podem causar incêndios. Desligue todos os aparelhos e redistribua a carga entre várias tomadas.',
        createVisual: function() {
            // Adaptador multiplicador (mais detalhado)
            const adapterGroup = new THREE.Group();
            
            // Corpo do adaptador
            const adapterBody = new THREE.Mesh(
                new THREE.BoxGeometry(0.4, 0.18, 0.25),
                new THREE.MeshStandardMaterial({ 
                    color: 0xff4500,
                    emissive: 0xff4500,
                    emissiveIntensity: 1.5
                })
            );
            adapterBody.position.set(0, 0.09, 0);
            adapterGroup.add(adapterBody);

            // Tomadas no adaptador
            for (let i = 0; i < 6; i++) {
                const outlet = new THREE.Mesh(
                    new THREE.BoxGeometry(0.12, 0.1, 0.15),
                    new THREE.MeshStandardMaterial({ color: 0x000000 })
                );
                outlet.position.set(-0.15 + (i % 3) * 0.15, 0.18, -0.05 + Math.floor(i / 3) * 0.15);
                adapterGroup.add(outlet);
            }

            adapterGroup.position.copy(this.position);
            scene.add(adapterGroup);
            this.adapter = adapterGroup;

            // Vários cabos conectados (mais realistas)
            this.cables = [];
            for (let i = 0; i < 6; i++) {
                const cable = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.018, 0.018, 0.6, 16),
                    new THREE.MeshStandardMaterial({ color: 0x555555 })
                );
                cable.rotation.z = Math.PI / 3;
                cable.position.set(
                    this.position.x + (i - 2.5) * 0.12,
                    this.position.y - 0.4,
                    this.position.z
                );
                scene.add(cable);
                this.cables.push(cable);
            }

            // Efeito de aquecimento (luz)
            const heatLight = new THREE.PointLight(0xff4500, 0.5, 1);
            heatLight.position.copy(this.position);
            scene.add(heatLight);
            this.heatLight = heatLight;

            this.createIndicator();
        },
        createIndicator: function() {
            const indicator = new THREE.Mesh(
                new THREE.RingGeometry(2.3, 2.5, 32),
                new THREE.MeshStandardMaterial({
                    color: 0xff4500,
                    transparent: true,
                    opacity: 0.3,
                    side: THREE.DoubleSide
                })
            );
            indicator.rotation.x = -Math.PI / 2;
            indicator.position.set(this.position.x, 0.01, this.position.z);
            scene.add(indicator);
            this.indicator = indicator;
        },
        solve: function() {
            // Remover adaptador e cabos extras
            scene.remove(this.adapter);
            this.cables.forEach(cable => scene.remove(cable));
            if (this.heatLight) scene.remove(this.heatLight);
            
            // Mostrar tomada normal
            const normalOutlet = new THREE.Mesh(
                new THREE.BoxGeometry(0.25, 0.12, 0.18),
                new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
            );
            normalOutlet.position.copy(this.position);
            scene.add(normalOutlet);
            this.adapter = normalOutlet;
            if (this.indicator) scene.remove(this.indicator);
        }
    };
    risk3.createVisual();
    riskSituations.push(risk3);

    // Situação 4: Sala - Lâmpada piscando
    const risk4 = {
        id: 4,
        name: 'Lâmpada piscando',
        position: new THREE.Vector3(-2, 2.6, -10),
        radius: 3,
        solved: false,
        description: 'Uma luminária está piscando irregularmente e há fumaça saindo dela. O cheiro de queimado é perceptível, indicando um problema na fiação elétrica.',
        options: {
            option1: 'Trocar a lâmpada imediatamente.',
            option2: 'Desligar o circuito e verificar fiação e soquete.'
        },
        correctOption: 2,
        explanation: 'Lâmpadas piscando com cheiro de queimado indicam problema na fiação. Desligue o circuito e verifique a fiação antes de trocar a lâmpada.',
        createVisual: function() {
            // Luminária completa
            const lampGroup = new THREE.Group();
            
            // Soquete
            const socket = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.08, 0.15, 16),
                new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 })
            );
            socket.position.set(0, 0.075, 0);
            lampGroup.add(socket);

            // Lâmpada
            const bulb = new THREE.Mesh(
                new THREE.SphereGeometry(0.12, 16, 16),
                new THREE.MeshStandardMaterial({ 
                    color: 0xffff00,
                    emissive: 0xffff00,
                    emissiveIntensity: 2
                })
            );
            bulb.position.set(0, 0.2, 0);
            lampGroup.add(bulb);

            // Cúpula/abajur
            const shade = new THREE.Mesh(
                new THREE.ConeGeometry(0.2, 0.3, 16),
                new THREE.MeshStandardMaterial({ 
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0.7
                })
            );
            shade.position.set(0, 0.25, 0);
            lampGroup.add(shade);

            lampGroup.position.copy(this.position);
            scene.add(lampGroup);
            this.lamp = lampGroup;
            this.bulb = bulb;

            // Sistema de partículas de fumaça
            const smokeSystem = createSmokeParticleSystem(this.position);
            smokeSystem.userData.startPos = this.position.clone();
            this.smokeSystem = smokeSystem;
            particleSystems.push(smokeSystem);

            // Animação de piscar
            this.blinkInterval = setInterval(() => {
                if (this.bulb) {
                    this.bulb.material.emissiveIntensity = 
                        this.bulb.material.emissiveIntensity > 1 ? 0.2 : 2.5;
                }
            }, 400);

            // Luz piscante
            this.lampLight = new THREE.PointLight(0xffff00, 0.8, 5);
            this.lampLight.position.copy(this.position);
            scene.add(this.lampLight);

            this.createIndicator();
        },
        createIndicator: function() {
            const indicator = new THREE.Mesh(
                new THREE.RingGeometry(2.8, 3, 32),
                new THREE.MeshStandardMaterial({
                    color: 0xffaa00,
                    transparent: true,
                    opacity: 0.3,
                    side: THREE.DoubleSide
                })
            );
            indicator.rotation.x = -Math.PI / 2;
            indicator.position.set(this.position.x, 0.01, this.position.z);
            scene.add(indicator);
            this.indicator = indicator;
        },
        solve: function() {
            // Parar animação
            if (this.blinkInterval) {
                clearInterval(this.blinkInterval);
            }
            // Remover sistema de partículas
            if (this.smokeSystem) {
                scene.remove(this.smokeSystem);
                const index = particleSystems.indexOf(this.smokeSystem);
                if (index > -1) particleSystems.splice(index, 1);
            }
            // Estabilizar luz
            if (this.bulb) {
                this.bulb.material.emissiveIntensity = 1;
                this.bulb.material.color.setHex(0xffffff);
                this.bulb.material.emissive.setHex(0xffffff);
            }
            if (this.lampLight) {
                this.lampLight.color.setHex(0xffffff);
                this.lampLight.intensity = 0.6;
            }
            if (this.indicator) scene.remove(this.indicator);
        }
    };
    risk4.createVisual();
    riskSituations.push(risk4);
}

// Configurar event listeners
function setupEventListeners() {
    // Pointer lock
    renderer.domElement.addEventListener('click', () => {
        renderer.domElement.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('pointerlockerror', () => {
        console.error('Pointer lock failed');
    });

    // Teclado
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    
    // Mouse
    document.addEventListener('mousemove', onMouseMove);

    // Botões de escolha
    choice1Btn.addEventListener('click', () => handleChoice(1));
    choice2Btn.addEventListener('click', () => handleChoice(2));

    // Botão "Jogar Novamente"
    const playAgainBtn = document.getElementById('play-again-btn');
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', resetGame);
    }

    // ESC para fechar painel
    document.addEventListener('keydown', (event) => {
        if (event.code === 'Escape' && !choicePanel.classList.contains('hidden')) {
            closeChoicePanel();
        }
    });

    // Redimensionamento
    window.addEventListener('resize', onWindowResize);
}

// Pointer lock change
function onPointerLockChange() {
    isPointerLocked = document.pointerLockElement === renderer.domElement;
    const instructions = document.getElementById('instructions');
    if (isPointerLocked && instructions) {
        instructions.classList.add('hidden');
    }
}

// Controles de teclado
function onKeyDown(event) {
    if (!isPointerLocked && event.code !== 'Space') return;

    switch (event.code) {
        case 'KeyW': controls.moveForward = true; break;
        case 'KeyS': controls.moveBackward = true; break;
        case 'KeyA': controls.moveLeft = true; break;
        case 'KeyD': controls.moveRight = true; break;
        case 'Space':
            event.preventDefault();
            if (!choicePanel.classList.contains('hidden')) return;
            tryInteract();
            break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW': controls.moveForward = false; break;
        case 'KeyS': controls.moveBackward = false; break;
        case 'KeyA': controls.moveLeft = false; break;
        case 'KeyD': controls.moveRight = false; break;
    }
}

// Controles de mouse
function onMouseMove(event) {
    if (!isPointerLocked) return;

    const movementX = event.movementX || 0;
    const movementY = event.movementY || 0;

    euler.setFromQuaternion(camera.quaternion);
    euler.y -= movementX * lookSpeed;
    euler.x -= movementY * lookSpeed;
    euler.x = Math.max(-PI_2, Math.min(PI_2, euler.x));
    camera.quaternion.setFromEuler(euler);
}

// Tentar interagir
function tryInteract() {
    // Verificar proximidade com situações de risco
    for (let risk of riskSituations) {
        if (risk.solved) continue;

        const distance = camera.position.distanceTo(risk.position);
        if (distance <= risk.radius) {
            currentRisk = risk;
            // Liberar pointer lock para poder clicar nos botões
            if (document.pointerLockElement) {
                document.exitPointerLock();
            }
            showChoicePanel(risk);
            return;
        }
    }
}

// Mostrar painel de escolhas
function showChoicePanel(risk) {
    // Mostrar descrição do problema
    problemDescription.textContent = risk.description || getDefaultDescription(risk);
    choice1Btn.textContent = risk.options.option1;
    choice2Btn.textContent = risk.options.option2;
    choicePanel.classList.remove('hidden');
    interactionMessage.classList.add('hidden');
}

// Fechar painel de escolhas
function closeChoicePanel() {
    choicePanel.classList.add('hidden');
    currentRisk = null;
    // Reativar pointer lock
    renderer.domElement.requestPointerLock();
}

// Obter descrição padrão baseada no risco
function getDefaultDescription(risk) {
    const descriptions = {
        1: 'Você encontrou uma régua de tomada que caiu dentro de uma poça de água sob a pia. Faíscas elétricas são visíveis, indicando um perigo iminente de choque elétrico.',
        2: 'Um cabo elétrico está com a capa danificada, expondo os fios de cobre internos. O cabo está energizado e representa um risco sério de choque elétrico.',
        3: 'Uma tomada está sobrecarregada com um adaptador multiplicador conectando muitos equipamentos simultaneamente. O adaptador está aquecendo, o que pode causar um incêndio.',
        4: 'Uma luminária está piscando irregularmente e há fumaça saindo dela. O cheiro de queimado é perceptível, indicando um problema na fiação elétrica.'
    };
    return descriptions[risk.id] || 'Você encontrou uma situação de risco elétrico que precisa ser analisada.';
}

// Lidar com escolha
function handleChoice(choice) {
    if (!currentRisk) return;

    // Salvar referência antes de fechar o painel
    const risk = currentRisk;
    const isCorrect = choice === risk.correctOption;
    
    closeChoicePanel();
    
    if (isCorrect) {
        score++;
        risksSolved++;
        showFeedback('✓ Correto! ' + risk.explanation, true);
        risk.solve();
        risk.solved = true;
    } else {
        showFeedback('✗ Ação incorreta. ' + risk.explanation, false);
        risk.solve();
        risk.solved = true;
        risksSolved++;
    }

    updateHUD();

    // Verificar se todos os riscos foram resolvidos
    if (risksSolved >= totalRisks) {
        setTimeout(() => {
            showFinalScreen();
        }, 2000);
    }
}

// Mostrar feedback
function showFeedback(message, isCorrect) {
    if (!feedbackMessage) {
        console.error('Feedback message element not found');
        return;
    }
    
    feedbackMessage.textContent = message;
    feedbackMessage.className = isCorrect ? 'feedback-correct' : 'feedback-incorrect';
    feedbackMessage.classList.remove('hidden');

    setTimeout(() => {
        if (feedbackMessage) {
            feedbackMessage.classList.add('hidden');
        }
    }, 4000);
}

// Atualizar HUD
function updateHUD() {
    if (hudScore) {
        hudScore.textContent = `Riscos corrigidos: ${risksSolved} / ${totalRisks}`;
    }
}

// Mostrar tela final
function showFinalScreen() {
    finalScreen.classList.remove('hidden');
}

// Resetar jogo
function resetGame() {
    // Resetar estado
    score = 0;
    risksSolved = 0;
    currentRisk = null;
    
    // Esconder tela final
    finalScreen.classList.add('hidden');
    
    // Limpar cena
    while(scene.children.length > 0) {
        scene.remove(scene.children[0]);
    }
    
    // Limpar sistemas de partículas
    particleSystems = [];
    
    // Resetar câmera
    camera.position.set(0, 1.6, 5);
    camera.quaternion.set(0, 0, 0, 1);
    
    // Resetar controles
    controls.moveForward = false;
    controls.moveBackward = false;
    controls.moveLeft = false;
    controls.moveRight = false;
    
    // Recriar ambiente e riscos
    setupLighting();
    createEnvironment();
    createRiskSituations();
    
    // Atualizar HUD
    updateHUD();
    
    // Reativar pointer lock se necessário
    if (isPointerLocked) {
        renderer.domElement.requestPointerLock();
    }
}

// Verificar proximidade para mostrar mensagem
function checkProximity() {
    let nearRisk = false;
    
    for (let risk of riskSituations) {
        if (risk.solved) continue;

        const distance = camera.position.distanceTo(risk.position);
        if (distance <= risk.radius) {
            nearRisk = true;
            break;
        }
    }

    if (nearRisk && choicePanel.classList.contains('hidden')) {
        interactionMessage.classList.remove('hidden');
    } else {
        interactionMessage.classList.add('hidden');
    }
}

// Movimento do jogador (SIMPLIFICADO E CORRIGIDO)
function movePlayer(delta) {
    const direction = new THREE.Vector3();
    
    // Calcular direção baseada nas teclas pressionadas
    if (controls.moveForward) direction.z -= 1;
    if (controls.moveBackward) direction.z += 1;
    if (controls.moveLeft) direction.x -= 1;
    if (controls.moveRight) direction.x += 1;
    
    // Normalizar para movimento diagonal não ser mais rápido
    direction.normalize();
    
    // Aplicar velocidade
    direction.multiplyScalar(moveSpeed * delta);
    
    // Aplicar rotação da câmera (movimento relativo à direção que está olhando)
    direction.applyQuaternion(camera.quaternion);
    direction.y = 0; // Manter no chão
    
    // Mover câmera
    camera.position.add(direction);
    
    // Limitar posição dentro da casa
    camera.position.x = Math.max(-14, Math.min(14, camera.position.x));
    camera.position.z = Math.max(-14, Math.min(14, camera.position.z));
    camera.position.y = 1.6; // Altura fixa
}

// Loop de animação
let lastTime = performance.now();

function animate() {
    requestAnimationFrame(animate);

    const currentTime = performance.now();
    const delta = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    // Limitar delta para evitar saltos grandes
    const clampedDelta = Math.min(delta, 0.1);

    movePlayer(clampedDelta);
    checkProximity();
    updateParticleSystems();

    renderer.render(scene, camera);
}

// Redimensionar janela
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Mostrar instruções
function showInstructions() {
    const instructions = document.createElement('div');
    instructions.id = 'instructions';
    instructions.innerHTML = `
        <div style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); 
                    background: rgba(0, 0, 0, 0.9); color: white; padding: 30px; 
                    border-radius: 10px; text-align: center; z-index: 1000; max-width: 500px;">
            <h2 style="margin-bottom: 20px;">Controles</h2>
            <p style="margin: 10px 0;"><strong>WASD</strong> - Mover</p>
            <p style="margin: 10px 0;"><strong>Mouse</strong> - Olhar ao redor</p>
            <p style="margin: 10px 0;"><strong>ESPAÇO</strong> - Interagir</p>
            <p style="margin-top: 20px; color: #4a90e2;">Clique na tela para começar</p>
        </div>
    `;
    document.body.appendChild(instructions);
}

// Iniciar jogo
init();
