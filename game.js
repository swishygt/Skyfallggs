/* =========================================================
   SKYFALL ROYALE V2
   THREE.JS BATTLE ROYALE PROTOTYPE
========================================================= */


/* =========================================================
   CANVAS / RENDERER
========================================================= */

const canvas =
    document.getElementById("c");


const renderer =
    new THREE.WebGLRenderer({

        canvas: canvas,

        antialias: true

    });


renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);


renderer.setSize(
    window.innerWidth,
    window.innerHeight
);


renderer.shadowMap.enabled = true;


/* =========================================================
   SCENE
========================================================= */

const scene =
    new THREE.Scene();


scene.background =
    new THREE.Color(0x71bce2);


scene.fog =
    new THREE.Fog(
        0x71bce2,
        120,
        500
    );


/* =========================================================
   CAMERA
========================================================= */

const camera =
    new THREE.PerspectiveCamera(

        65,

        window.innerWidth /
        window.innerHeight,

        0.1,

        900

    );


/* =========================================================
   CLOCK
========================================================= */

const clock =
    new THREE.Clock();


/* =========================================================
   PLAYER
========================================================= */

let player = {

    x: 0,

    y: 5,

    z: 0,

    hp: 100,

    shield: 50,

    yVelocity: 0,

    grounded: true,

    yaw: 0

};


let playerMesh;


/* =========================================================
   GAME STATE
========================================================= */

let phase = "LOBBY";

let started = false;

let dropStarted = false;

let battleBus = null;

let selectedWeapon = 0;

let skin = "blue";


/* =========================================================
   INPUT
========================================================= */

const keys = {};


window.addEventListener(
    "keydown",
    function(event) {

        keys[
            event.key.toLowerCase()
        ] = true;


        /* Weapon slots */

        if (
            event.key >= "1" &&
            event.key <= "4"
        ) {

            selectedWeapon =
                Number(event.key) - 1;

            renderInventory();

        }


        /* Build */

        if (
            event.key.toLowerCase() === "q"
            &&
            dropStarted
        ) {

            buildWall();

        }


        /* Chest */

        if (
            event.key.toLowerCase() === "e"
            &&
            dropStarted
        ) {

            openChest();

        }


        /* Reload */

        if (
            event.key.toLowerCase() === "r"
        ) {

            reload();

        }


        /* Jump */

        if (
            event.code === "Space"
        ) {

            if (
                phase === "BATTLE BUS"
            ) {

                dropFromBus();

            }

            else if (
                player.grounded
            ) {

                player.yVelocity = 11;

                player.grounded = false;

            }

        }

    }
);


window.addEventListener(
    "keyup",
    function(event) {

        keys[
            event.key.toLowerCase()
        ] = false;

    }
);


/* =========================================================
   MOUSE
========================================================= */

window.addEventListener(
    "mousemove",
    function(event) {

        if (!dropStarted)
            return;


        player.yaw =
            (
                event.clientX /
                window.innerWidth -
                0.5
            )
            *
            Math.PI
            *
            2;

    }
);


window.addEventListener(
    "mousedown",
    function() {

        if (dropStarted) {

            shoot();

        }

    }
);


/* =========================================================
   MATERIAL HELPER
========================================================= */

function material(color) {

    return new THREE.MeshStandardMaterial({

        color: color,

        roughness: 0.85

    });

}


/* =========================================================
   BOX HELPER
========================================================= */

function createBox(
    x,
    y,
    z,
    width,
    height,
    depth,
    color
) {

    const mesh =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                width,
                height,
                depth
            ),

            material(color)

        );


    mesh.position.set(
        x,
        y,
        z
    );


    mesh.castShadow = true;

    mesh.receiveShadow = true;


    scene.add(mesh);


    return mesh;

}


/* =========================================================
   TREE
========================================================= */

function createTree(x, z) {

    createBox(
        x,
        3,
        z,
        1.7,
        6,
        1.7,
        0x70462e
    );


    const leaves =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                5,
                11,
                8
            ),

            material(0x27733d)

        );


    leaves.position.set(
        x,
        10,
        z
    );


    leaves.castShadow = true;


    scene.add(leaves);

}


/* =========================================================
   BUILDING
========================================================= */

function createHouse(
    x,
    z,
    color
) {

    createBox(
        x,
        4,
        z,
        16,
        8,
        14,
        color
    );


    const roof =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                11,
                6,
                4
            ),

            material(0x5a3940)

        );


    roof.rotation.y =
        Math.PI / 4;


    roof.position.set(
        x,
        11,
        z
    );


    roof.castShadow = true;


    scene.add(roof);


    createBox(
        x,
        4.5,
        z - 7.1,
        3,
        5,
        .3,
        0x293a55
    );

}


/* =========================================================
   CHESTS
========================================================= */

const chests = [];


function createChest(x, z) {

    const mesh =
        createBox(

            x,
            1,
            z,

            2.5,
            1.5,
            2.5,

            0xd5962c

        );


    chests.push({

        x: x,

        z: z,

        open: false,

        mesh: mesh

    });

}


/* =========================================================
   MAP
========================================================= */

function createMap() {


    /* Sky light */

    scene.add(

        new THREE.HemisphereLight(
            0xffffff,
            0x49736a,
            2
        )

    );


    /* Sun */

    const sun =
        new THREE.DirectionalLight(
            0xffffff,
            2.5
        );


    sun.position.set(
        80,
        140,
        70
    );


    sun.castShadow = true;


    scene.add(sun);


    /* Island */

    createBox(

        0,
        -3,
        0,

        480,
        6,
        480,

        0x5bb36f

    );


    /* Water */

    createBox(

        0,
        -6,
        0,

        560,
        4,
        560,

        0x399ac0

    );


    /* Trees */

    for (
        let i = 0;
        i < 45;
        i++
    ) {

        const x =
            (
                Math.sin(
                    i * 8.13
                )
                *
                .45
                +
                .5
            )
            *
            410
            -
            205;


        const z =
            (
                Math.cos(
                    i * 5.7
                )
                *
                .45
                +
                .5
            )
            *
            410
            -
            205;


        createTree(x, z);

    }


    /* POIs */

    const locations = [

        [-100, -80],

        [80, -100],

        [-100, 95],

        [100, 80],

        [0, 0],

        [150, 20],

        [-150, 20],

        [40, 150]

    ];


    locations.forEach(

        function(location, index) {

            createHouse(

                location[0],

                location[1],

                index % 2
                    ? 0xb76d49
                    : 0x8d7154

            );

        }

    );


    /* Chests */

    for (
        let i = 0;
        i < 25;
        i++
    ) {

        const x =
            Math.random()
            *
            360
            -
            180;


        const z =
            Math.random()
            *
            360
            -
            180;


        createChest(x, z);

    }

}


/* =========================================================
   PLAYER MODEL
========================================================= */

function createPlayerModel() {

    const group =
        new THREE.Group();


    let bodyColor =
        0x2e69d0;


    if (skin === "red") {

        bodyColor =
            0xb9374a;

    }


    if (skin === "green") {

        bodyColor =
            0x2e9957;

    }


    /* Body */

    const body =
        new THREE.Mesh(

            new THREE.CapsuleGeometry(
                1.5,
                3.5,
                6,
                12
            ),

            material(bodyColor)

        );


    body.position.y = 4.2;


    group.add(body);


    /* Head */

    const head =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.25,
                16,
                12
            ),

            material(0xd6a47c)

        );


    head.position.y = 7.5;


    group.add(head);


    /* Legs */

    const leftLeg =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                .85,
                3,
                .85
            ),

            material(0x28334b)

        );


    leftLeg.position.set(
        -.75,
        1.7,
        0
    );


    group.add(leftLeg);


    const rightLeg =
        leftLeg.clone();


    rightLeg.position.x =
        .75;


    group.add(rightLeg);


    /* Arms */

    const leftArm =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                .8,
                3.2,
                .8
            ),

            material(0xd6a47c)

        );


    leftArm.position.set(
        -2,
        4.2,
        0
    );


    group.add(leftArm);


    const rightArm =
        leftArm.clone();


    rightArm.position.x =
        2;


    group.add(rightArm);


    scene.add(group);


    return group;

}


/* =========================================================
   BATTLE BUS
========================================================= */

function createBattleBus() {

    const group =
        new THREE.Group();


    const bus =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                9,
                4,
                16
            ),

            material(0x4c74d9)

        );


    group.add(bus);


    const balloon =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                9,
                16,
                12
            ),

            material(0xe9b84d)

        );


    balloon.position.y = 12;


    group.add(balloon);


    group.position.set(
        -190,
        65,
        -190
    );


    scene.add(group);


    return group;

}


/* =========================================================
   INVENTORY
========================================================= */

let inventory = [

    {
        name: "Ranger AR",
        ammo: 30
    },

    {
        name: "Pump Shotgun",
        ammo: 5
    },

    {
        name: "SMG",
        ammo: 30
    },

    null

];


function renderInventory() {

    const slots =
        document.getElementById(
            "slots"
        );


    slots.innerHTML = "";


    inventory.forEach(

        function(weapon, index) {

            const slot =
                document.createElement(
                    "div"
                );


            slot.className =
                "slot";


            if (
                index === selectedWeapon
            ) {

                slot.classList.add(
                    "active"
                );

            }


            if (weapon) {

                slot.innerHTML =

                    `
                    ${index + 1}
                    <br>
                    <b>${weapon.name}</b>
                    <br>
                    ${weapon.ammo}
                    `;

            }

            else {

                slot.innerHTML =

                    `
                    ${index + 1}
                    <br>
                    EMPTY
                    `;

            }


            slots.appendChild(slot);

        }

    );

}


/* =========================================================
   RELOAD
========================================================= */

function reload() {

    const weapon =
        inventory[
            selectedWeapon
        ];


    if (!weapon)
        return;


    if (
        weapon.name ===
        "Pump Shotgun"
    ) {

        weapon.ammo = 5;

    }

    else {

        weapon.ammo = 30;

    }


    renderInventory();

}


/* =========================================================
   SHOOTING
========================================================= */

const bullets = [];


function shoot() {

    const weapon =
        inventory[
            selectedWeapon
        ];


    if (!weapon)
        return;


    if (
        weapon.ammo <= 0
    ) {

        toast(
            "RELOAD!"
        );

        return;

    }


    weapon.ammo--;


    const direction =
        new THREE.Vector3(
            0,
            0,
            -1
        );


    direction.applyAxisAngle(

        new THREE.Vector3(
            0,
            1,
            0
        ),

        player.yaw

    );


    const bullet = {

        position:

            new THREE.Vector3(
                player.x,
                player.y + 4,
                player.z
            ),

        velocity:
            direction.multiplyScalar(
                55
            ),

        life: 2,

        damage:
            weapon.name ===
            "Pump Shotgun"
                ? 35
                : 18

    };


    bullets.push(
        bullet
    );


    renderInventory();

}


/* =========================================================
   BUILDING
========================================================= */

const walls = [];


function buildWall() {

    const direction =
        new THREE.Vector3(

            Math.sin(
                player.yaw
            ),

            0,

            Math.cos(
                player.yaw
            )

        );


    const wall =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                8,
                6,
                .35
            ),

            material(0x765037)

        );


    wall.position.set(

        player.x +
            direction.x * 6,

        3,

        player.z +
            direction.z * 6

    );


    wall.rotation.y =
        player.yaw;


    wall.castShadow = true;


    scene.add(
        wall
    );


    walls.push(
        wall
    );


    toast(
        "WALL BUILT"
    );

}


/* =========================================================
   CHEST LOOT
========================================================= */

function openChest() {

    let closest = null;

    let closestDistance =
        Infinity;


    chests.forEach(

        function(chest) {

            if (
                chest.open
            )
                return;


            const distance =
                Math.hypot(

                    chest.x -
                        player.x,

                    chest.z -
                        player.z

                );


            if (
                distance < 8
                &&
                distance <
                    closestDistance
            ) {

                closest =
                    chest;

                closestDistance =
                    distance;

            }

        }

    );


    if (!closest) {

        toast(
            "NO CHEST NEARBY"
        );

        return;

    }


    closest.open = true;


    closest.mesh
        .material
        .color
        .set(
            0x65472a
        );


    const weapons = [

        "Ranger AR",

        "Pump Shotgun",

        "SMG",

        "Burst AR"

    ];


    const weapon =
        weapons[
            Math.floor(
                Math.random()
                *
                weapons.length
            )
        ];


    inventory[
        selectedWeapon
    ] = {

        name: weapon,

        ammo:
            weapon ===
            "Pump Shotgun"
                ? 5
                : 30

    };


    renderInventory();


    toast(
        "CHEST OPENED: "
        +
        weapon
    );

}


/* =========================================================
   NOTIFICATION
========================================================= */

function toast(message) {

    const notice =
        document.getElementById(
            "notice"
        );


    notice.textContent =
        message;


    notice.style.opacity =
        "1";


    clearTimeout(
        window.toastTimer
    );


    window.toastTimer =
        setTimeout(

            function() {

                notice.style.opacity =
                    "0";

            },

            1800

        );

}


/* =========================================================
   DROP FROM BUS
========================================================= */

function dropFromBus() {

    if (
        dropStarted
    )
        return;


    dropStarted = true;


    phase =
        "DROPPING";


    document.getElementById(
        "phase"
    ).textContent =
        phase;


    player.x =
        battleBus.position.x;


    player.z =
        battleBus.position.z;


    player.y = 65;


    player.yVelocity = 0;


    player.grounded =
        false;


    playerMesh.visible =
        true;


    toast(
        "YOU DROPPED!"
    );

}


/* =========================================================
   START MATCH
========================================================= */

function startMatch() {

    document
        .getElementById(
            "lobby"
        )
        .classList.add(
            "hidden"
        );


    document
        .getElementById(
            "game"
        )
        .classList.remove(
            "hidden"
        );


    started = true;


    createMap();


    playerMesh =
        createPlayerModel();


    battleBus =
        createBattleBus();


    phase =
        "BATTLE BUS";


    document
        .getElementById(
            "phase"
        )
        .textContent =
        phase;


    renderInventory();


    toast(
        "BATTLE BUS READY"
    );

}


/* =========================================================
   MATCHMAKING
========================================================= */

document
    .getElementById(
        "ready"
    )
    .addEventListener(
        "click",
        function() {

            this.disabled =
                true;


            const queue =
                document.getElementById(
                    "queue"
                );


            let players =
                1;


            const timer =
                setInterval(

                    function() {

                        players++;


                        queue.textContent =

                            "MATCHMAKING • "
                            +
                            players
                            +
                            "/20 PLAYERS";


                        if (
                            players >= 20
                        ) {

                            clearInterval(
                                timer
                            );


                            startMatch();

                        }

                    },

                    100

                );

        }
    );


/* =========================================================
   LOBBY TABS
========================================================= */

const panels = {

    locker: [
        "LOCKER",
        "Choose your outfit."
    ],

    shop: [
        "SHOP",
        "Daily original cosmetics."
    ],

    compete: [
        "COMPETE",
        "Solo Battle Royale — queue up."
    ],

    bucks: [
        "V-BUCKS",
        "Balance: 0. No real-money purchases."
    ],

    career: [
        "CAREER",
        "Wins 0 • Eliminations 0 • Matches 0"
    ],

    pass: [
        "BATTLE PASS",
        "Level 1 • XP 0/100"
    ]

};


document
    .querySelectorAll(
        ".tabs button"
    )
    .forEach(

        function(button) {

            button.addEventListener(
                "click",
                function() {

                    const data =
                        panels[
                            this.dataset.panel
                        ];


                    const info =
                        document.getElementById(
                            "info"
                        );


                    info.innerHTML =

                        `
                        <h2>
                            ${data[0]}
                        </h2>

                        <p>
                            ${data[1]}
                        </p>
                        `;


                    if (
                        this.dataset.panel
                        ===
                        "locker"
                    ) {

                        info.innerHTML +=

                            `
                            <div class="skins">

                                <button
                                    data-skin="blue">
                                    BLUE STRIKER
                                </button>

                                <button
                                    data-skin="red">
                                    CRIMSON
                                </button>

                                <button
                                    data-skin="green">
                                    JUNGLE
                                </button>

                            </div>
                            `;


                        bindSkins();

                    }

                }
            );

        }
    );


/* =========================================================
   SKIN SELECTION
========================================================= */

function bindSkins() {

    document
        .querySelectorAll(
            "[data-skin]"
        )
        .forEach(

            function(button) {

                button.addEventListener(
                    "click",
                    function() {

                        skin =
                            this.dataset.skin;


                        toast(
                            "OUTFIT EQUIPPED"
                        );

                    }
                );

            }
        );

}


bindSkins();


/* =========================================================
   GAME UPDATE
========================================================= */

function update(delta) {

    if (!started)
        return;


    /* =========================
       BATTLE BUS
    ========================= */

    if (
        phase ===
        "BATTLE BUS"
    ) {

        battleBus.position.x +=
            delta * 16;


        battleBus.position.z +=
            delta * 16;


        camera.position.set(

            battleBus.position.x + 45,

            72,

            battleBus.position.z + 45

        );


        camera.lookAt(
            battleBus.position
        );


        return;

    }


    if (!dropStarted)
        return;


    /* =========================
       MOVEMENT
    ========================= */

    let forward =
        (keys["w"] ? 1 : 0)
        -
        (keys["s"] ? 1 : 0);


    let sideways =
        (keys["d"] ? 1 : 0)
        -
        (keys["a"] ? 1 : 0);


    const length =
        Math.hypot(
            forward,
            sideways
        )
        ||
        1;


    const speed =
        keys["shift"]
            ? 16
            : 9;


    player.x +=

        (
            Math.sin(
                player.yaw
            )
            *
            forward
            +
            Math.cos(
                player.yaw
            )
            *
            sideways

        )
        /
        length
        *
        speed
        *
        delta;


    player.z +=

        (
            Math.cos(
                player.yaw
            )
            *
            forward
            -
            Math.sin(
                player.yaw
            )
            *
            sideways

        )
        /
        length
        *
        speed
        *
        delta;


    /* =========================
       GRAVITY
    ========================= */

    if (
        !player.grounded
    ) {

        player.yVelocity -=
            25 * delta;


        player.y +=
            player.yVelocity *
            delta;


        if (
            player.y <= 5
        ) {

            player.y = 5;

            player.yVelocity =
                0;

            player.grounded =
                true;

            if (
                phase ===
                "DROPPING"
            ) {

                phase =
                    "BATTLE ROYALE";


                document
                    .getElementById(
                        "phase"
                    )
                    .textContent =
                    phase;


                toast(
                    "LANDING COMPLETE"
                );

            }

        }

    }


    /* =========================
       PLAYER MODEL
    ========================= */

    if (playerMesh) {

        playerMesh.position.set(

            player.x,

            player.y - 5,

            player.z

        );


        playerMesh.rotation.y =
            player.yaw;

    }


    /* =========================
       BULLETS
    ========================= */

    bullets.forEach(

        function(bullet) {

            bullet.position.addScaledVector(

                bullet.velocity,

                delta

            );


            bullet.life -=
                delta;

        }

    );


    bullets
        .filter(
            bullet =>
                bullet.life <= 0
        )
        .forEach(

            function(bullet) {

                if (
                    bullet.mesh
                ) {

                    scene.remove(
                        bullet.mesh
                    );

                }

            }

        );


    /* =========================
       HUD
    ========================= */

    document
        .getElementById(
            "hp"
        )
        .textContent =
        Math.max(
            0,
            Math.round(
                player.hp
            )
        );


    document
        .getElementById(
            "shield"
        )
        .textContent =
        Math.max(
            0,
            Math.round(
                player.shield
            )
        );

}


/* =========================================================
   DRAW / CAMERA
========================================================= */

function draw() {


    if (
        dropStarted
    ) {

        const cameraTarget =
            new THREE.Vector3(

                player.x -
                Math.sin(
                    player.yaw
                ) * 18,

                player.y + 12,

                player.z -
                Math.cos(
                    player.yaw
                ) * 18

            );


        camera.position.lerp(

            cameraTarget,

            .12

        );


        camera.lookAt(

            player.x,

            player.y + 3,

            player.z

        );

    }


    renderer.render(
        scene,
        camera
    );

}


/* =========================================================
   MAIN LOOP
========================================================= */

function gameLoop() {

    const delta =
        Math.min(
            clock.getDelta(),
            0.05
        );


    update(delta);


    draw();


    requestAnimationFrame(
        gameLoop
    );

}


gameLoop();


/* =========================================================
   WINDOW RESIZE
========================================================= */

window.addEventListener(
    "resize",
    function() {

        camera.aspect =
            window.innerWidth /
            window.innerHeight;


        camera.updateProjectionMatrix();


        renderer.setSize(

            window.innerWidth,

            window.innerHeight

        );

    }
);
