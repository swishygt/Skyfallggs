/* =========================================================
   SKYFALL ROYALE V2
========================================================= */

const canvas =
    document.getElementById("gameCanvas");

const renderer =
    new THREE.WebGLRenderer({
        canvas,
        antialias:true
    });

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio,2)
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
    new THREE.Color(0x72b9df);

scene.fog =
    new THREE.Fog(
        0x72b9df,
        150,
        850
    );


const camera =
    new THREE.PerspectiveCamera(
        65,
        window.innerWidth /
        window.innerHeight,
        .1,
        1500
    );


const clock =
    new THREE.Clock();


/* =========================================================
   GAME VARIABLES
========================================================= */

let started = false;

let phase = "LOBBY";

let bus = null;

let playerMesh = null;

let selectedWeapon = 0;

let skin = "blue";

let dropStarted = false;

let buildPreview = null;

let crouching = false;

let sprinting = false;


/* =========================================================
   PLAYER
========================================================= */

const player = {

    x:0,

    y:5,

    z:0,

    yaw:0,

    hp:100,

    shield:50,

    velocityY:0,

    grounded:true,

    speed:10

};


/* =========================================================
   ARRAYS
========================================================= */

const trees = [];

const buildings = [];

const chests = [];

const walls = [];

const bots = [];

const bullets = [];

const botBullets = [];


/* =========================================================
   WEAPONS
========================================================= */

const inventory = [

    {
        name:"Ranger",
        ammo:30,
        max:30,
        damage:20,
        fireDelay:.16
    },

    {
        name:"Pump",
        ammo:5,
        max:5,
        damage:45,
        fireDelay:.8
    },

    {
        name:"SMG",
        ammo:30,
        max:30,
        damage:13,
        fireDelay:.08
    },

    {
        name:"Burst",
        ammo:24,
        max:24,
        damage:18,
        fireDelay:.3
    }

];

let lastShot = 0;


/* =========================================================
   MATERIAL
========================================================= */

function mat(color){

    return new THREE.MeshStandardMaterial({
        color,
        roughness:.8
    });

}


/* =========================================================
   BOX
========================================================= */

function box(
    x,
    y,
    z,
    w,
    h,
    d,
    color
){

    const mesh =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                w,
                h,
                d
            ),

            mat(color)

        );

    mesh.position.set(
        x,y,z
    );

    mesh.castShadow = true;

    mesh.receiveShadow = true;

    scene.add(mesh);

    return mesh;

}


/* =========================================================
   LIGHTING
========================================================= */

function setupLighting(){

    scene.add(
        new THREE.HemisphereLight(
            0xffffff,
            0x47735d,
            2.2
        )
    );

    const sun =
        new THREE.DirectionalLight(
            0xffffff,
            2.7
        );

    sun.position.set(
        200,
        350,
        150
    );

    sun.castShadow = true;

    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;

    scene.add(sun);

}


/* =========================================================
   BIGGER MAP
========================================================= */

function createMap(){

    setupLighting();


    /* Island */

    box(
        0,
        -3,
        0,
        900,
        6,
        900,
        0x5bb96e
    );


    /* Ocean */

    box(
        0,
        -8,
        0,
        1100,
        4,
        1100,
        0x3b9fc4
    );


    /* Mountains around edges */

    for(
        let i=0;
        i<35;
        i++
    ){

        const angle =
            Math.random() *
            Math.PI *
            2;

        const radius =
            400 +
            Math.random()*60;

        const x =
            Math.cos(angle) *
            radius;

        const z =
            Math.sin(angle) *
            radius;

        const mountain =
            new THREE.Mesh(

                new THREE.ConeGeometry(
                    35,
                    90 +
                    Math.random()*80,
                    7
                ),

                mat(0x596d62)

            );

        mountain.position.set(
            x,
            40,
            z
        );

        mountain.castShadow = true;

        scene.add(mountain);

    }


    /* Forest */

    for(
        let i=0;
        i<180;
        i++
    ){

        const x =
            Math.random()*760-380;

        const z =
            Math.random()*760-380;

        createTree(
            x,
            z
        );

    }


    /* POIs */

    const pois = [

        [-260,-260],
        [0,-280],
        [260,-230],
        [-300,0],
        [0,0],
        [280,30],
        [-260,260],
        [30,290],
        [280,260]

    ];


    pois.forEach(
        (p,index)=>{

            createPOI(
                p[0],
                p[1],
                index
            );

        }
    );


    /* Chests */

    for(
        let i=0;
        i<70;
        i++
    ){

        const x =
            Math.random()*760-380;

        const z =
            Math.random()*760-380;

        createChest(
            x,
            z
        );

    }

}


/* =========================================================
   TREES
========================================================= */

function createTree(x,z){

    const trunk =
        box(
            x,
            5,
            z,
            2,
            10,
            2,
            0x68432b
        );


    const leaves =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                7,
                18,
                8
            ),

            mat(0x26723d)

        );


    leaves.position.set(
        x,
        15,
        z
    );

    leaves.castShadow = true;

    scene.add(leaves);

}


/* =========================================================
   POI
========================================================= */

function createPOI(
    centerX,
    centerZ,
    index
){

    for(
        let x=-40;
        x<=40;
        x+=40
    ){

        for(
            let z=-30;
            z<=30;
            z+=30
        ){

            const building =
                createBuilding(
                    centerX+x,
                    centerZ+z
                );

            buildings.push(
                building
            );

        }

    }

}


/* =========================================================
   BUILDINGS
========================================================= */

function createBuilding(
    x,
    z
){

    const body =
        box(
            x,
            7,
            z,
            30,
            14,
            24,
            0x986849
        );


    const roof =
        new THREE.Mesh(

            new THREE.ConeGeometry(
                20,
                10,
                4
            ),

            mat(0x513d4c)

        );


    roof.rotation.y =
        Math.PI/4;

    roof.position.set(
        x,
        19,
        z
    );

    roof.castShadow = true;

    scene.add(roof);


    /* windows */

    for(
        let i=-1;
        i<=1;
        i++
    ){

        box(
            x+i*8,
            8,
            z-12.2,
            4,
            5,
            .3,
            0x68a7c6
        );

    }


    return {
        x,
        z,
        width:30,
        depth:24
    };

}


/* =========================================================
   CHESTS
========================================================= */

function createChest(x,z){

    const mesh =
        box(
            x,
            1.2,
            z,
            3,
            2,
            3,
            0xd69a26
        );


    chests.push({

        x,
        z,
        mesh,
        opened:false

    });

}


/* =========================================================
   CHARACTER MODEL
========================================================= */

function createSkin(){

    const group =
        new THREE.Group();


    let outfitColor =
        0x3477e6;

    let pantsColor =
        0x202a3f;


    if(
        skin==="red"
    ){

        outfitColor =
            0xc73e4f;

        pantsColor =
            0x321d2a;

    }


    if(
        skin==="green"
    ){

        outfitColor =
            0x319a59;

        pantsColor =
            0x213d2b;

    }


    /* HEAD */

    const head =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.45,
                20,
                16
            ),

            mat(0xd39b72)

        );

    head.position.y =
        8.4;

    head.castShadow = true;

    group.add(head);


    /* HAIR */

    const hair =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.5,
                20,
                12,
                0,
                Math.PI*2,
                0,
                Math.PI*.55
            ),

            mat(
                skin==="red"
                ?0x301b22
                :0x18202c
            )

        );

    hair.position.y =
        8.8;

    group.add(hair);


    /* NECK */

    const neck =
        new THREE.Mesh(

            new THREE.CylinderGeometry(
                .55,
                .55,
                .7,
                12
            ),

            mat(0xd39b72)

        );

    neck.position.y =
        6.9;

    group.add(neck);


    /* BODY */

    const torso =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                3.1,
                4.1,
                1.8
            ),

            mat(outfitColor)

        );

    torso.position.y =
        5;

    torso.castShadow = true;

    group.add(torso);


    /* VEST */

    const vest =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                2.2,
                2.8,
                1.95
            ),

            mat(0x17233a)

        );

    vest.position.y =
        5.1;

    group.add(vest);


    /* BELT */

    const belt =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                3.15,
                .5,
                1.9
            ),

            mat(0x111827)

        );

    belt.position.y =
        3.55;

    group.add(belt);


    /* LEGS */

    const leftLeg =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                1.15,
                3.5,
                1.25
            ),

            mat(pantsColor)

        );

    leftLeg.position.set(
        -.75,
        1.7,
        0
    );

    leftLeg.castShadow = true;

    group.add(leftLeg);


    const rightLeg =
        leftLeg.clone();

    rightLeg.position.x =
        .75;

    group.add(rightLeg);


    /* BOOTS */

    const leftBoot =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                1.3,
                .8,
                2
            ),

            mat(0x111827)

        );

    leftBoot.position.set(
        -.75,
        -.4,
        -.3
    );

    group.add(leftBoot);


    const rightBoot =
        leftBoot.clone();

    rightBoot.position.x =
        .75;

    group.add(rightBoot);


    /* ARMS */

    const leftArm =
        new THREE.Mesh(

            new THREE.CapsuleGeometry(
                .48,
                2.4,
                5,
                8
            ),

            mat(outfitColor)

        );

    leftArm.position.set(
        -2,
        5,
        0
    );

    leftArm.rotation.z =
        -.12;

    group.add(leftArm);


    const rightArm =
        leftArm.clone();

    rightArm.position.x =
        2;

    rightArm.rotation.z =
        .12;

    group.add(rightArm);


    /* GLOVES */

    const leftGlove =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                .55,
                12,
                10
            ),

            mat(0x171f30)

        );

    leftGlove.position.set(
        -2.15,
        3.55,
        0
    );

    group.add(leftGlove);


    const rightGlove =
        leftGlove.clone();

    rightGlove.position.x =
        2.15;

    group.add(rightGlove);


    /* BACKPACK */

    const backpack =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                1.7,
                2.3,
                .7
            ),

            mat(0x202c45)

        );

    backpack.position.set(
        0,
        5,
        .95
    );

    group.add(backpack);


    scene.add(group);


    return group;

}


/* =========================================================
   BATTLE BUS
========================================================= */

function createBus(){

    const group =
        new THREE.Group();


    const body =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                12,
                5,
                22
            ),

            mat(0x466fc2)

        );

    group.add(body);


    const balloon =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                11,
                20,
                14
            ),

            mat(0xe9b940)

        );

    balloon.position.y =
        16;

    group.add(balloon);


    group.position.set(
        -420,
        100,
        -420
    );


    scene.add(group);


    return group;

}


/* =========================================================
   BOTS
========================================================= */

function createBot(){

    const bot = {

        x:
            Math.random()*700-350,

        z:
            Math.random()*700-350,

        hp:100,

        state:"ROAM",

        target:null,

        timer:0,

        fireTimer:Math.random(),

        model:null,

        marker:null

    };


    bot.model =
        createBotModel();


    bot.model.position.set(
        bot.x,
        0,
        bot.z
    );


    bots.push(bot);

    createBotMarker(bot);

}


/* =========================================================
   BOT MODEL
========================================================= */

function createBotModel(){

    const group =
        new THREE.Group();


    const body =
        new THREE.Mesh(

            new THREE.CapsuleGeometry(
                1.4,
                3.4,
                6,
                10
            ),

            mat(0x7b3548)

        );

    body.position.y =
        4.2;

    group.add(body);


    const head =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.2,
                16,
                12
            ),

            mat(0xc48d68)

        );

    head.position.y =
        7.4;

    group.add(head);


    const helmet =
        new THREE.Mesh(

            new THREE.SphereGeometry(
                1.35,
                16,
                10
            ),

            mat(0x202c3f)

        );

    helmet.position.y =
        8;

    group.add(helmet);


    const leftLeg =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                .9,
                3,
                .9
            ),

            mat(0x252d42)

        );

    leftLeg.position.set(
        -.7,
        1.5,
        0
    );

    group.add(leftLeg);


    const rightLeg =
        leftLeg.clone();

    rightLeg.position.x =
        .7;

    group.add(rightLeg);


    scene.add(group);


    return group;

}


/* =========================================================
   BOT MARKERS
========================================================= */

function createBotMarker(bot){

    const marker =
        document.createElement(
            "div"
        );

    marker.className =
        "bot-dot";

    document
        .getElementById(
            "botDots"
        )
        .appendChild(
            marker
        );

    bot.marker =
        marker;

}


/* =========================================================
   SPAWN BOTS
========================================================= */

function spawnBots(){

    for(
        let i=0;
        i<24;
        i++
    ){

        createBot();

    }

}


/* =========================================================
   BOT AI
========================================================= */

function updateBots(delta){

    bots.forEach(
        bot=>{

            const distance =
                Math.hypot(
                    bot.x-player.x,
                    bot.z-player.z
                );


            /* See player */

            if(
                distance < 80
            ){

                bot.state =
                    "ATTACK";

                bot.target =
                    player;

            }

            else if(
                distance > 120
            ){

                bot.state =
                    "ROAM";

            }


            /* =================
               ATTACK
            ================= */

            if(
                bot.state ===
                "ATTACK"
            ){

                const dx =
                    player.x -
                    bot.x;

                const dz =
                    player.z -
                    bot.z;


                const length =
                    Math.hypot(
                        dx,
                        dz
                    ) || 1;


                if(
                    distance > 28
                ){

                    bot.x +=
                        dx /
                        length *
                        delta *
                        5;

                    bot.z +=
                        dz /
                        length *
                        delta *
                        5;

                }


                bot.model.rotation.y =
                    Math.atan2(
                        dx,
                        dz
                    );


                bot.fireTimer -=
                    delta;


                if(
                    bot.fireTimer <= 0
                    &&
                    distance < 75
                ){

                    botShoot(bot);

                    bot.fireTimer =
                        .6 +
                        Math.random()*.7;

                }

            }


            /* =================
               ROAM
            ================= */

            else{

                bot.timer -=
                    delta;


                if(
                    bot.timer <= 0
                ){

                    bot.roamX =
                        bot.x +
                        Math.random()*120-60;

                    bot.roamZ =
                        bot.z +
                        Math.random()*120-60;

                    bot.timer =
                        3 +
                        Math.random()*5;

                }


                const dx =
                    bot.roamX -
                    bot.x;

                const dz =
                    bot.roamZ -
                    bot.z;

                const length =
                    Math.hypot(
                        dx,
                        dz
                    ) || 1;


                bot.x +=
                    dx /
                    length *
                    delta *
                    2.5;

                bot.z +=
                    dz /
                    length *
                    delta *
                    2.5;

                bot.model.rotation.y =
                    Math.atan2(
                        dx,
                        dz
                    );

            }


            bot.model.position.set(
                bot.x,
                0,
                bot.z
            );


            updateBotMarker(
                bot
            );

        }
    );

}


/* =========================================================
   BOT SHOOT
========================================================= */

function botShoot(bot){

    const direction =
        new THREE.Vector3(

            player.x -
            bot.x,

            player.y + 4,

            player.z -
            bot.z

        ).normalize();


    botBullets.push({

        x:bot.x,

        y:4,

        z:bot.z,

        velocity:
            direction.multiplyScalar(30),

        life:3,

        damage:7

    });

}


/* =========================================================
   BOT BULLETS
========================================================= */

function updateBotBullets(delta){

    botBullets.forEach(
        bullet=>{

            bullet.x +=
                bullet.velocity.x *
                delta;

            bullet.y +=
                bullet.velocity.y *
                delta;

            bullet.z +=
                bullet.velocity.z *
                delta;

            bullet.life -=
                delta;


            const distance =
                Math.hypot(

                    bullet.x-player.x,

                    bullet.z-player.z

                );


            if(
                distance < 2.5
            ){

                if(
                    player.shield > 0
                ){

                    player.shield =
                        Math.max(
                            0,
                            player.shield -
                            bullet.damage
                        );

                }

                else{

                    player.hp -=
                        bullet.damage;

                }


                bullet.life =
                    0;

            }

        }
    );


    for(
        let i=botBullets.length-1;
        i>=0;
        i--
    ){

        if(
            botBullets[i].life <= 0
        ){

            botBullets.splice(
                i,
                1
            );

        }

    }

}


/* =========================================================
   BOT MARKER POSITION
========================================================= */

function updateBotMarker(bot){

    const map =
        document.getElementById(
            "miniMap"
        );


    const size =
        map.clientWidth;


    const mapWorld =
        900;


    let x =
        size/2 +
        bot.x /
        mapWorld *
        size;


    let z =
        size/2 +
        bot.z /
        mapWorld *
        size;


    x =
        Math.max(
            4,
            Math.min(
                size-10,
                x
            )
        );


    z =
        Math.max(
            4,
            Math.min(
                size-10,
                z
            )
        );


    bot.marker.style.left =
        x+"px";


    bot.marker.style.top =
        z+"px";

}


/* =========================================================
   BUILDING SYSTEM
========================================================= */

function createBuildPreview(){

    buildPreview =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                8,
                6,
                .35
            ),

            new THREE.MeshBasicMaterial({

                color:0x24ff68,

                transparent:true,

                opacity:.35

            })

        );


    scene.add(
        buildPreview
    );

}


/* =========================================================
   GRID SNAP
========================================================= */

function snap(value){

    return Math.round(
        value / 8
    ) * 8;

}


/* =========================================================
   COLLISION CHECK
========================================================= */

function canPlaceWall(
    x,
    z
){

    /* map boundary */

    if(
        Math.abs(x)>420 ||
        Math.abs(z)>420
    ){

        return false;

    }


    /* existing walls */

    for(
        const wall of walls
    ){

        if(
            Math.hypot(
                wall.x-x,
                wall.z-z
            ) < 7.5
        ){

            return false;

        }

    }


    /* buildings */

    for(
        const building of buildings
    ){

        if(

            Math.abs(
                x-building.x
            )
            <
            building.width/2+4

            &&

            Math.abs(
                z-building.z
            )
            <
            building.depth/2+4

        ){

            return false;

        }

    }


    return true;

}


/* =========================================================
   UPDATE BUILD PREVIEW
========================================================= */

function updateBuildPreview(){

    if(
        !buildPreview
    )
        return;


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


    let x =
        snap(
            player.x +
            direction.x*8
        );


    let z =
        snap(
            player.z +
            direction.z*8
        );


    buildPreview.position.set(
        x,
        3,
        z
    );


    buildPreview.rotation.y =
        player.yaw;


    const valid =
        canPlaceWall(
            x,
            z
        );


    buildPreview.material.color.set(

        valid
            ? 0x24ff68
            : 0xff3030

    );


    document
        .getElementById(
            "buildState"
        )
        .textContent =
        valid
            ? "CAN PLACE"
            : "BLOCKED";

}


/* =========================================================
   PLACE WALL
========================================================= */

function placeWall(){

    if(
        !buildPreview
    )
        return;


    const x =
        buildPreview.position.x;

    const z =
        buildPreview.position.z;


    if(
        !canPlaceWall(
            x,
            z
        )
    ){

        toast(
            "CANNOT BUILD HERE"
        );

        return;

    }


    const wall =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                8,
                6,
                .35
            ),

            mat(0x765037)

        );


    wall.position.set(
        x,
        3,
        z
    );


    wall.rotation.y =
        player.yaw;


    wall.castShadow =
        true;


    scene.add(
        wall
    );


    walls.push({

        mesh:wall,

        x,

        z

    });


    toast(
        "WALL BUILT"
    );

}


/* =========================================================
   CHESTS
========================================================= */

function openChest(){

    let nearest =
        null;

    let distance =
        999;


    chests.forEach(
        chest=>{

            if(
                chest.opened
            )
                return;


            const d =
                Math.hypot(
                    chest.x-player.x,
                    chest.z-player.z
                );


            if(
                d < 8 &&
                d < distance
            ){

                nearest =
                    chest;

                distance =
                    d;

            }

        }
    );


    if(
        !nearest
    ){

        toast(
            "NO CHEST NEARBY"
        );

        return;

    }


    nearest.opened =
        true;


    nearest.mesh
        .material
        .color
        .set(
            0x5a4325
        );


    const weapon =
        inventory[
            Math.floor(
                Math.random()*4
            )
        ];


    inventory[
        selectedWeapon
    ] = {

        ...weapon,

        ammo:
            weapon.max

    };


    renderInventory();


    toast(
        "CHEST LOOT: "+
        weapon.name
    );

}


/* =========================================================
   SHOOT
========================================================= */

function shoot(){

    const now =
        performance.now()/1000;


    const weapon =
        inventory[
            selectedWeapon
        ];


    if(
        now-lastShot <
        weapon.fireDelay
    )
        return;


    if(
        weapon.ammo <= 0
    ){

        toast(
            "RELOAD!"
        );

        return;

    }


    lastShot =
        now;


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


    bullets.push({

        x:player.x,

        y:player.y+4,

        z:player.z,

        velocity:
            direction.multiplyScalar(
                80
            ),

        life:2,

        damage:
            weapon.damage

    });


    renderInventory();

}


/* =========================================================
   BULLET UPDATE
========================================================= */

function updateBullets(delta){

    bullets.forEach(
        bullet=>{

            bullet.x +=
                bullet.velocity.x *
                delta;

            bullet.y +=
                bullet.velocity.y *
                delta;

            bullet.z +=
                bullet.velocity.z *
                delta;

            bullet.life -=
                delta;


            bots.forEach(
                bot=>{

                    const distance =
                        Math.hypot(

                            bullet.x -
                            bot.x,

                            bullet.z -
                            bot.z

                        );


                    if(
                        distance < 2
                        &&
                        bullet.life > 0
                    ){

                        bot.hp -=
                            bullet.damage;

                        bullet.life =
                            0;


                        if(
                            bot.hp <= 0
                        ){

                            eliminateBot(
                                bot
                            );

                        }

                    }

                }
            );

        }
    );


    for(
        let i=bullets.length-1;
        i>=0;
        i--
    ){

        if(
            bullets[i].life<=0
        ){

            bullets.splice(
                i,
                1
            );

        }

    }

}


/* =========================================================
   BOT ELIMINATION
========================================================= */

function eliminateBot(bot){

    scene.remove(
        bot.model
    );


    if(
        bot.marker
    ){

        bot.marker.remove();

    }


    const index =
        bots.indexOf(
            bot
        );


    if(
        index>=0
    ){

        bots.splice(
            index,
            1
        );

    }


    document
        .getElementById(
            "alive"
        )
        .textContent =
        "ALIVE "+
        (
            bots.length+1
        );

}


/* =========================================================
   INVENTORY
========================================================= */

function renderInventory(){

    const inventoryUI =
        document.getElementById(
            "inventory"
        );


    inventoryUI.innerHTML =
        "";


    inventory.forEach(
        (weapon,index)=>{

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "inventory-slot";


            if(
                index===
                selectedWeapon
            ){

                div.classList.add(
                    "active"
                );

            }


            div.innerHTML =

                `
                <b>
                    ${index+1}
                </b>
                <br>
                ${weapon.name}
                <br>
                ${weapon.ammo}
                `;


            inventoryUI.appendChild(
                div
            );

        }
    );

}


/* =========================================================
   RELOAD
========================================================= */

function reload(){

    const weapon =
        inventory[
            selectedWeapon
        ];


    weapon.ammo =
        weapon.max;


    renderInventory();


    toast(
        "RELOADED"
    );

}


/* =========================================================
   NOTIFICATION
========================================================= */

function toast(message){

    const element =
        document.getElementById(
            "notification"
        );


    element.textContent =
        message;


    element.style.opacity =
        "1";


    clearTimeout(
        window.notificationTimer
    );


    window.notificationTimer =
        setTimeout(
            ()=>{
                element.style.opacity =
                    "0";
            },
            1600
        );

}


/* =========================================================
   BATTLE PASS PANEL
========================================================= */

function battlePassHTML(){

    const rewards = [

        ["🪙","100 COINS"],
        ["🪂","SKY GLIDER"],
        ["⛏️","STEEL PICK"],
        ["🎒","BACK BLING"],
        ["👕","OUTFIT"],
        ["✨","EMOTE"],
        ["🎯","BANNER"],
        ["🪙","100 COINS"],
        ["🔧","PICKAXE"],
        ["🧥","OUTFIT"],
        ["🪂","GLIDER"],
        ["✨","EMOTE"],
        ["🎒","BACK BLING"],
        ["🪙","100 COINS"],
        ["👑","LEGEND OUTFIT"]

    ];


    let html = `

        <div class="panel-inner">

            <div class="pass-header">

                <div>

                    <h1 class="panel-title">
                        BATTLE PASS
                    </h1>

                    <p class="panel-subtitle">
                        SEASON 02 • LEVEL 1
                    </p>

                </div>

                <div class="pass-level">

                    LEVEL 1
                    <br>
                    <small>
                        0 / 100 XP
                    </small>

                </div>

            </div>

            <div class="pass-grid">

    `;


    rewards.forEach(
        (reward,index)=>{

            html += `

                <div class="pass-tier
                    ${index>0?"locked":""}">

                    <div class="tier-number">
                        TIER ${index+1}
                    </div>

                    <div class="reward-icon">
                        ${reward[0]}
                    </div>

                    <div class="reward-name">
                        ${reward[1]}
                    </div>

                </div>

            `;

        }
    );


    html += `

            </div>

        </div>

    `;


    return html;

}


/* =========================================================
   OTHER PANELS
========================================================= */

function lockerHTML(){

    return `

    <div class="panel-inner">

        <h1 class="panel-title">
            LOCKER
        </h1>

        <p class="panel-subtitle">
            OUTFITS • BACK BLING • PICKAXES
        </p>

        <div class="skin-grid">

            <div class="skin-card">

                <div>
                    🔵
                </div>

                <h3>
                    BLUE STRIKER
                </h3>

                <button
                    onclick="selectSkin('blue')">
                    EQUIP
                </button>

            </div>

            <div class="skin-card">

                <div>
                    🔴
                </div>

                <h3>
                    CRIMSON RAIDER
                </h3>

                <button
                    onclick="selectSkin('red')">
                    EQUIP
                </button>

            </div>

            <div class="skin-card">

                <div>
                    🟢
                </div>

                <h3>
                    JUNGLE SCOUT
                </h3>

                <button
                    onclick="selectSkin('green')">
                    EQUIP
                </button>

            </div>

        </div>

    </div>

    `;

}


function shopHTML(){

    return `

    <div class="panel-inner">

        <h1 class="panel-title">
            ITEM SHOP
        </h1>

        <p class="panel-subtitle">
            TODAY'S ORIGINAL ITEMS
        </p>

        <div class="shop-grid">

            <div class="shop-item">

                <div class="shop-image">
                    🧥
                </div>

                <h2>
                    NIGHT PATROLLER
                </h2>

                <p>
                    1,200 V-Bucks
                </p>

            </div>

            <div class="shop-item">

                <div class="shop-image">
                    ⛏️
                </div>

                <h2>
                    IRON HAMMER
                </h2>

                <p>
                    800 V-Bucks
                </p>

            </div>

            <div class="shop-item">

                <div class="shop-image">
                    🪂
                </div>

                <h2>
                    SKY GLIDER
                </h2>

                <p>
                    500 V-Bucks
                </p>

            </div>

        </div>

    </div>

    `;

}


function competeHTML(){

    return `

    <div class="panel-inner">

        <h1 class="panel-title">
            COMPETE
        </h1>

        <p class="panel-subtitle">
            EVENTS AND TOURNAMENTS
        </p>

        <div class="mode-card">

            <h2>
                SOLO BATTLE ROYALE
            </h2>

            <p>
                Drop onto the island,
                collect loot and survive.
            </p>

            <button
                class="big-green"
                onclick="closePanelAndPlay()">

                PLAY

            </button>

        </div>

    </div>

    `;

}


function bucksHTML(){

    return `

    <div class="panel-inner">

        <h1 class="panel-title">
            V-BUCKS
        </h1>

        <p class="panel-subtitle">
            YOUR BALANCE
        </p>

        <div class="mode-card">

            <h1>
                0 V-BUCKS
            </h1>

            <p>
                Cosmetic currency in
                this prototype.
            </p>

        </div>

    </div>

    `;

}


function careerHTML(){

    return `

    <div class="panel-inner">

        <h1 class="panel-title">
            CAREER
        </h1>

        <p class="panel-subtitle">
            YOUR SEASON STATS
        </p>

        <div class="mode-card">

            <h2>
                WINS
            </h2>

            <h1>
                0
            </h1>

            <h2>
                ELIMINATIONS
            </h2>

            <h1>
                0
            </h1>

            <h2>
                MATCHES
            </h2>

            <h1>
                0
            </h1>

        </div>

    </div>

    `;

}


/* =========================================================
   OPEN PANEL
========================================================= */

const panel =
    document.getElementById(
        "lobbyPanel"
    );

const panelContent =
    document.getElementById(
        "panelContent"
    );


document
    .querySelectorAll(
        ".tabs button"
    )
    .forEach(
        button=>{

            button.addEventListener(
                "click",
                ()=>{

                    const type =
                        button.dataset.panel;


                    if(
                        type==="locker"
                    )
                        panelContent.innerHTML =
                            lockerHTML();

                    if(
                        type==="shop"
                    )
                        panelContent.innerHTML =
                            shopHTML();

                    if(
                        type==="compete"
                    )
                        panelContent.innerHTML =
                            competeHTML();

                    if(
                        type==="bucks"
                    )
                        panelContent.innerHTML =
                            bucksHTML();

                    if(
                        type==="career"
                    )
                        panelContent.innerHTML =
                            careerHTML();

                    if(
                        type==="pass"
                    )
                        panelContent.innerHTML =
                            battlePassHTML();


                    panel.classList.add(
                        "open"
                    );

                }
            );

        }
    );


document
    .querySelector(
        ".closePanel"
    )
    .addEventListener(
        "click",
        ()=>{
            panel.classList.remove(
                "open"
            );
        }
    );


/* =========================================================
   SELECT SKIN
========================================================= */

function selectSkin(type){

    skin =
        type;


    toast(
        "OUTFIT EQUIPPED"
    );


    panel.classList.remove(
        "open"
    );

}


/* =========================================================
   CLOSE PANEL AND PLAY
========================================================= */

function closePanelAndPlay(){

    panel.classList.remove(
        "open"
    );

    startMatch();

}


/* =========================================================
   READY / MATCHMAKING
========================================================= */

document
    .getElementById(
        "readyButton"
    )
    .addEventListener(
        "click",
        ()=>{

            const button =
                document.getElementById(
                    "readyButton"
                );


            const queue =
                document.getElementById(
                    "queueText"
                );


            button.disabled =
                true;


            let count = 1;


            const timer =
                setInterval(
                    ()=>{

                        count++;


                        queue.textContent =
                            "MATCHMAKING • "+
                            count+
                            "/25 PLAYERS";


                        if(
                            count>=25
                        ){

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
   START MATCH
========================================================= */

function startMatch(){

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


    started =
        true;


    createMap();


    playerMesh =
        createSkin();


    bus =
        createBus();


    spawnBots();


    createBuildPreview();


    phase =
        "BATTLE BUS";


    document
        .getElementById(
            "phase"
        )
        .textContent =
        phase;


    document
        .getElementById(
            "alive"
        )
        .textContent =
        "ALIVE 25";


    renderInventory();


    toast(
        "BATTLE BUS READY"
    );

}


/* =========================================================
   DROP
========================================================= */

function drop(){

    if(
        dropStarted
    )
        return;


    dropStarted =
        true;


    phase =
        "DROPPING";


    document
        .getElementById(
            "phase"
        )
        .textContent =
        phase;


    player.x =
        bus.position.x;


    player.z =
        bus.position.z;


    player.y =
        bus.position.y;


    player.velocityY =
        0;


    player.grounded =
        false;


    playerMesh.visible =
        true;


    toast(
        "DROP!"
    );

}


/* =========================================================
   KEYBOARD
========================================================= */

window.addEventListener(
    "keydown",
    event=>{

        if(
            event.code==="Space"
        ){

            if(
                phase==="BATTLE BUS"
            ){

                drop();

            }
            else if(
                player.grounded
            ){

                player.velocityY =
                    11;

                player.grounded =
                    false;

            }

        }


        if(
            event.key.toLowerCase()==="q"
            &&
            dropStarted
        ){

            placeWall();

        }


        if(
            event.key.toLowerCase()==="e"
            &&
            dropStarted
        ){

            openChest();

        }


        if(
            event.key.toLowerCase()==="r"
        ){

            reload();

        }

    }
);


/* =========================================================
   MOUSE
========================================================= */

window.addEventListener(
    "mousemove",
    event=>{

        if(
            !dropStarted
        )
            return;


        player.yaw =
            (
                event.clientX /
                window.innerWidth -
                .5
            )
            *
            Math.PI *
            2;

    }
);


window.addEventListener(
    "mousedown",
    event=>{

        if(
            !dropStarted
        )
            return;


        if(
            event.button===0
        ){

            shoot();

        }

    }
);


/* =========================================================
   UPDATE PLAYER
========================================================= */

function updatePlayer(delta){

    if(
        !dropStarted
    )
        return;


    /* crouch */

    crouching =
        !!keys["control"];


    sprinting =
        !!keys["shift"]
        &&
        !crouching;


    const forward =
        (keys["w"]?1:0)
        -
        (keys["s"]?1:0);


    const side =
        (keys["d"]?1:0)
        -
        (keys["a"]?1:0);


    const length =
        Math.hypot(
            forward,
            side
        ) || 1;


    let speed =
        crouching
        ? 5
        : sprinting
        ? 17
        : 10;


    player.x +=

        (
            Math.sin(
                player.yaw
            )*
            forward
            +
            Math.cos(
                player.yaw
            )*
            side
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
            )*
            forward
            -
            Math.sin(
                player.yaw
            )*
            side
        )
        /
        length
        *
        speed
        *
        delta;


    /* gravity */

    if(
        !player.grounded
    ){

        player.velocityY -=
            28*delta;


        player.y +=
            player.velocityY*
            delta;


        if(
            player.y<=5
        ){

            player.y=5;

            player.velocityY=0;

            player.grounded=true;


            if(
                phase==="DROPPING"
            ){

                phase =
                    "BATTLE ROYALE";


                document
                    .getElementById(
                        "phase"
                    )
                    .textContent =
                    phase;


                toast(
                    "LANDED"
                );

            }

        }

    }


    /* crouch animation */

    if(
        playerMesh
    ){

        const targetHeight =
            crouching
            ? 3
            : 5;


        playerMesh.position.set(

            player.x,

            player.y-
            targetHeight,

            player.z

        );


        playerMesh.rotation.y =
            player.yaw;


        playerMesh.scale.y =
            crouching
            ? .72
            : 1;

    }


    updateBuildPreview();

}


/* =========================================================
   CAMERA
========================================================= */

function updateCamera(){

    if(
        !dropStarted
    )
        return;


    const distance =
        crouching
        ? 13
        : 17;


    const height =
        crouching
        ? 8
        : 11;


    const target =
        new THREE.Vector3(

            player.x-
            Math.sin(
                player.yaw
            )*
            distance,

            player.y+
            height,

            player.z-
            Math.cos(
                player.yaw
            )*
            distance

        );


    camera.position.lerp(
        target,
        .12
    );


    camera.lookAt(

        player.x,

        player.y+
        (
            crouching
            ? 2
            : 4
        ),

        player.z

    );

}


/* =========================================================
   BUS UPDATE
========================================================= */

function updateBus(delta){

    if(
        phase!=="BATTLE BUS"
    )
        return;


    bus.position.x +=
        delta*24;


    bus.position.z +=
        delta*24;


    camera.position.set(

        bus.position.x+55,

        bus.position.y+35,

        bus.position.z+55

    );


    camera.lookAt(
        bus.position
    );

}


/* =========================================================
   MINI MAP
========================================================= */

function updateMiniMap(){

    const map =
        document.getElementById(
            "miniMap"
        );


    const size =
        map.clientWidth;


    const scale =
        size/900;


    const playerDot =
        document.getElementById(
            "playerDot"
        );


    playerDot.style.left =
        (
            size/2+
            player.x*scale-5
        )+"px";


    playerDot.style.top =
        (
            size/2+
            player.z*scale-5
        )+"px";

}


/* =========================================================
   HEALTH
========================================================= */

function updateHUD(){

    document
        .getElementById(
            "health"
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


    if(
        player.hp<=0
    ){

        toast(
            "ELIMINATED"
        );


        setTimeout(
            ()=>{
                location.reload();
            },
            1800
        );

    }

}


/* =========================================================
   MAIN UPDATE
========================================================= */

function update(delta){

    if(
        !started
    )
        return;


    updateBus(
        delta
    );


    updatePlayer(
        delta
    );


    updateBots(
        delta
    );


    updateBullets(
        delta
    );


    updateBotBullets(
        delta
    );


    updateCamera();


    updateMiniMap();


    updateHUD();

}


/* =========================================================
   RENDER
========================================================= */

function render(){

    renderer.render(
        scene,
        camera
    );

}


/* =========================================================
   MAIN LOOP
========================================================= */

function loop(){

    const delta =
        Math.min(
            clock.getDelta(),
            .05
        );


    update(
        delta
    );


    render();


    requestAnimationFrame(
        loop
    );

}


loop();


/* =========================================================
   RESIZE
========================================================= */

window.addEventListener(
    "resize",
    ()=>{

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
