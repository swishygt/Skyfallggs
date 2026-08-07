/* =========================================================
   SKYFALL ROYALE V3
   Lobby + Battle Bus + Character + Pickaxe + Harvesting
   + Bots + Building + Battle Pass
========================================================= */


/* =========================================================
   BASIC SETUP
========================================================= */

const canvas =
    document.getElementById(
        "gameCanvas"
    );


const renderer =
    new THREE.WebGLRenderer({

        canvas,

        antialias:true

    });


renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        2
    )
);


renderer.setSize(
    window.innerWidth,
    window.innerHeight
);


renderer.shadowMap.enabled =
    true;


renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;


const scene =
    new THREE.Scene();


scene.background =
    new THREE.Color(
        0x72b9df
    );


scene.fog =
    new THREE.Fog(
        0x72b9df,
        180,
        900
    );


const camera =
    new THREE.PerspectiveCamera(

        65,

        window.innerWidth /
        window.innerHeight,

        .1,

        1600

    );


const clock =
    new THREE.Clock();


/* =========================================================
   LOBBY 3D PREVIEW
========================================================= */

const heroPreview =
    document.getElementById(
        "heroPreview"
    );


let lobbyScene;
let lobbyCamera;
let lobbyRenderer;
let lobbyHero;


function createLobbyPreview(){

    lobbyScene =
        new THREE.Scene();


    lobbyScene.background =
        new THREE.Color(
            0x253e67
        );


    lobbyCamera =
        new THREE.PerspectiveCamera(
            35,
            180/300,
            .1,
            100
        );


    lobbyCamera.position.set(
        0,
        4.8,
        12
    );


    lobbyCamera.lookAt(
        0,
        4,
        0
    );


    lobbyRenderer =
        new THREE.WebGLRenderer({

            antialias:true,

            alpha:true

        });


    lobbyRenderer.setPixelRatio(
        Math.min(
            window.devicePixelRatio,
            2
        )
    );


    lobbyRenderer.setSize(
        180,
        300
    );


    lobbyRenderer.shadowMap.enabled =
        true;


    heroPreview.appendChild(
        lobbyRenderer.domElement
    );


    const ambient =
        new THREE.HemisphereLight(
            0xffffff,
            0x26364f,
            2.2
        );


    lobbyScene.add(
        ambient
    );


    const light =
        new THREE.DirectionalLight(
            0xffffff,
            3
        );


    light.position.set(
        4,
        10,
        8
    );


    light.castShadow =
        true;


    lobbyScene.add(
        light
    );


    lobbyHero =
        createCharacter(
            lobbyScene,
            currentSkin
        );


    lobbyHero.position.y =
        -.5;


    lobbyScene.add(
        lobbyHero
    );


    lobbyAnimate();

}


function lobbyAnimate(){

    requestAnimationFrame(
        lobbyAnimate
    );


    if(
        lobbyHero
    ){

        lobbyHero.rotation.y +=
            .004;

    }


    lobbyRenderer.render(
        lobbyScene,
        lobbyCamera
    );

}


/* =========================================================
   GAME STATE
========================================================= */

let started =
    false;


let phase =
    "LOBBY";


let bus =
    null;


let playerMesh =
    null;


let buildPreview =
    null;


let pickaxe =
    null;


let pickaxeSwing =
    0;


let selectedWeapon =
    0;


let currentSkin =
    "blue";


let dropStarted =
    false;


let crouching =
    false;


let sprinting =
    false;


let buildMode =
    false;


let lastShot =
    0;


let lastHarvest =
    0;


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

    speed:10,

    mats:{

        wood:0,

        stone:0,

        metal:0

    }

};


/* =========================================================
   ARRAYS
========================================================= */

const trees = [];

const rocks = [];

const metalObjects = [];

const buildings = [];

const chests = [];

const walls = [];

const bots = [];

const bullets = [];

const botBullets = [];


/* =========================================================
   KEYS
========================================================= */

const keys = {};


window.addEventListener(
    "keydown",
    event=>{

        keys[
            event.key.toLowerCase()
        ] = true;


        if(
            event.code ===
            "ControlLeft"
            ||
            event.code ===
            "ControlRight"
        ){

            keys["control"] =
                true;

        }

    }
);


window.addEventListener(
    "keyup",
    event=>{

        keys[
            event.key.toLowerCase()
        ] = false;


        if(
            event.code ===
            "ControlLeft"
            ||
            event.code ===
            "ControlRight"
        ){

            keys["control"] =
                false;

        }

    }
);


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

function createBox(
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
        x,
        y,
        z
    );


    mesh.castShadow =
        true;


    mesh.receiveShadow =
        true;


    scene.add(
        mesh
    );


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


    sun.castShadow =
        true;


    sun.shadow.mapSize.width =
        2048;


    sun.shadow.mapSize.height =
        2048;


    scene.add(
        sun
    );

}


/* =========================================================
   MAP
========================================================= */

function createMap(){

    setupLighting();


    /*
       Large island.
    */

    createBox(
        0,
        -3,
        0,
        900,
        6,
        900,
        0x5bb96e
    );


    /*
       Water around island.
    */

    const water =
        new THREE.Mesh(

            new THREE.PlaneGeometry(
                1200,
                1200
            ),

            mat(0x318db4)

        );


    water.rotation.x =
        -Math.PI/2;


    water.position.y =
        -5;


    scene.add(
        water
    );


    /*
       Trees.
    */

    for(
        let i=0;
        i<220;
        i++
    ){

        const x =
            Math.random()*820-410;


        const z =
            Math.random()*820-410;


        createTree(
            x,
            z
        );

    }


    /*
       Rocks.
    */

    for(
        let i=0;
        i<80;
        i++
    ){

        const x =
            Math.random()*820-410;


        const z =
            Math.random()*820-410;


        createRock(
            x,
            z
        );

    }


    /*
       POIs.
    */

    const pois = [

        [-270,-270],
        [0,-300],
        [290,-260],
        [-320,0],
        [0,0],
        [300,20],
        [-270,270],
        [20,300],
        [290,270]

    ];


    pois.forEach(
        point=>{

            createPOI(
                point[0],
                point[1]
            );

        }
    );


    /*
       Chests.
    */

    for(
        let i=0;
        i<75;
        i++
    ){

        const x =
            Math.random()*800-400;


        const z =
            Math.random()*800-400;


        createChest(
            x,
            z
        );

    }

}


/* =========================================================
   TREE
========================================================= */

function createTree(
    x,
    z
){

    const group =
        new THREE.Group();


    const trunk =
        new THREE.Mesh(

            new THREE.CylinderGeometry(
                1.2,
                1.5,
                10,
                8
            ),

            mat(0x68432b)

        );


    trunk.position.y =
        5;


    trunk.castShadow =
        true;


    group.add(
        trunk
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


    leaves.position.y =
        15;


    leaves.castShadow =
        true;


    group.add(
        leaves
    );


    group.position.set(
        x,
        0,
        z
    );


    scene.add(
        group
    );


    trees.push({

        x,

        z,

        hp:100,

        mesh:group,

        type:"wood"

    });

}


/* =========================================================
   ROCK
========================================================= */

function createRock(
    x,
    z
){

    const rock =
        new THREE.Mesh(

            new THREE.DodecahedronGeometry(
                3.5,
                1
            ),

            mat(0x777c82)

        );


    rock.position.set(
        x,
        3,
        z
    );


    rock.scale.set(
        1.2,
        .8,
        1
    );


    rock.castShadow =
        true;


    scene.add(
        rock
    );


    rocks.push({

        x,

        z,

        hp:120,

        mesh:rock,

        type:"stone"

    });

}


/* =========================================================
   METAL OBJECT
========================================================= */

function createMetalObject(
    x,
    z
){

    const mesh =
        createBox(
            x,
            2,
            z,
            4,
            4,
            3,
            0x4f5964
        );


    metalObjects.push({

        x,

        z,

        hp:140,

        mesh,

        type:"metal"

    });

}


/* =========================================================
   POI
========================================================= */

function createPOI(
    centerX,
    centerZ
){

    for(
        let x=-50;
        x<=50;
        x+=50
    ){

        for(
            let z=-40;
            z<=40;
            z+=40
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


    /*
       Metal props around POIs.
    */

    for(
        let i=0;
        i<4;
        i++
    ){

        createMetalObject(
            centerX+
            Math.random()*100-50,

            centerZ+
            Math.random()*80-40
        );

    }

}


/* =========================================================
   BUILDING
========================================================= */

function createBuilding(
    x,
    z
){

    const body =
        createBox(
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


    roof.castShadow =
        true;


    scene.add(
        roof
    );


    return {

        x,

        z,

        width:30,

        depth:24

    };

}


/* =========================================================
   CHEST
========================================================= */

function createChest(
    x,
    z
){

    const mesh =
        createBox(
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

function createCharacter(
    targetScene,
    skinType
){

    const group =
        new THREE.Group();


    let outfitColor =
        0x3477e6;


    let pantsColor =
        0x202a3f;


    if(
        skinType === "red"
    ){

        outfitColor =
            0xc73e4f;

        pantsColor =
            0x321d2a;

    }


    if(
        skinType === "green"
    ){

        outfitColor =
            0x319a59;

        pantsColor =
            0x213d2b;

    }


    /*
       Head.
    */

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


    head.castShadow =
        true;


    group.add(
        head
    );


    /*
       Hair.
    */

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

            mat(0x18202c)

        );


    hair.position.y =
        8.8;


    group.add(
        hair
    );


    /*
       Neck.
    */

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


    group.add(
        neck
    );


    /*
       Torso.
    */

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


    torso.castShadow =
        true;


    group.add(
        torso
    );


    /*
       Vest.
    */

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


    group.add(
        vest
    );


    /*
       Belt.
    */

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


    group.add(
        belt
    );


    /*
       Legs.
    */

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


    leftLeg.castShadow =
        true;


    group.add(
        leftLeg
    );


    const rightLeg =
        leftLeg.clone();


    rightLeg.position.x =
        .75;


    group.add(
        rightLeg
    );


    /*
       Boots.
    */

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


    group.add(
        leftBoot
    );


    const rightBoot =
        leftBoot.clone();


    rightBoot.position.x =
        .75;


    group.add(
        rightBoot
    );


    /*
       Arms.
    */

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


    group.add(
        leftArm
    );


    const rightArm =
        leftArm.clone();


    rightArm.position.x =
        2;


    rightArm.rotation.z =
        .12;


    group.add(
        rightArm
    );


    /*
       Gloves.
    */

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


    group.add(
        leftGlove
    );


    const rightGlove =
        leftGlove.clone();


    rightGlove.position.x =
        2.15;


    group.add(
        rightGlove
    );


    /*
       Backpack.
    */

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


    group.add(
        backpack
    );


    return group;

}


/* =========================================================
   PICKAXE
========================================================= */

function createPickaxe(){

    const group =
        new THREE.Group();


    const handle =
        new THREE.Mesh(

            new THREE.CylinderGeometry(
                .12,
                .12,
                4.4,
                12
            ),

            mat(0x80552f)

        );


    handle.rotation.z =
        Math.PI/2;


    group.add(
        handle
    );


    const blade =
        new THREE.Mesh(

            new THREE.BoxGeometry(
                1.8,
                .22,
                .55
            ),

            mat(0xdce3ea)

        );


    blade.position.x =
        2.1;


    blade.rotation.z =
        -.2;


    group.add(
        blade
    );


    group.position.set(
        1.8,
        4.6,
        -.4
    );


    group.rotation.z =
        -.3;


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


    group.add(
        body
    );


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


    group.add(
        balloon
    );


    group.position.set(
        -420,
        115,
        -420
    );


    scene.add(
        group
    );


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

        fireTimer:
            Math.random(),

        roamX:0,

        roamZ:0,

        model:null,

        marker:null

    };


    bot.model =
        createCharacter(
            scene,
            Math.random()>.5
                ? "red"
                : "green"
        );


    bot.model.position.set(
        bot.x,
        0,
        bot.z
    );


    bots.push(
        bot
    );


    createBotMarker(
        bot
    );

}


/* =========================================================
   BOT MARKER
========================================================= */

function createBotMarker(
    bot
){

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

function updateBots(
    delta
){

    bots.forEach(
        bot=>{

            const distance =
                Math.hypot(

                    bot.x-player.x,

                    bot.z-player.z

                );


            if(
                distance<85
            ){

                bot.state =
                    "ATTACK";

                bot.target =
                    player;

            }
            else if(
                distance>130
            ){

                bot.state =
                    "ROAM";

            }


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
                    distance>30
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
                    bot.fireTimer<=0
                    &&
                    distance<80
                ){

                    botShoot(
                        bot
                    );


                    bot.fireTimer =
                        .6+
                        Math.random()*.7;

                }

            }
            else{

                bot.timer -=
                    delta;


                if(
                    bot.timer<=0
                ){

                    bot.roamX =
                        bot.x+
                        Math.random()*120-60;


                    bot.roamZ =
                        bot.z+
                        Math.random()*120-60;


                    bot.timer =
                        3+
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
                    dx/
                    length*
                    delta*
                    2.5;


                bot.z +=
                    dz/
                    length*
                    delta*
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

function botShoot(
    bot
){

    const direction =
        new THREE.Vector3(

            player.x -
            bot.x,

            player.y+4,

            player.z -
            bot.z

        ).normalize();


    botBullets.push({

        x:bot.x,

        y:4,

        z:bot.z,

        velocity:
            direction.multiplyScalar(
                30
            ),

        life:3,

        damage:7

    });

}


/* =========================================================
   BOT BULLETS
========================================================= */

function updateBotBullets(
    delta
){

    botBullets.forEach(
        bullet=>{

            bullet.x +=
                bullet.velocity.x*
                delta;


            bullet.y +=
                bullet.velocity.y*
                delta;


            bullet.z +=
                bullet.velocity.z*
                delta;


            bullet.life -=
                delta;


            const distance =
                Math.hypot(

                    bullet.x-player.x,

                    bullet.z-player.z

                );


            if(
                distance<2.5
            ){

                if(
                    player.shield>0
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
        let i=
            botBullets.length-1;

        i>=0;

        i--
    ){

        if(
            botBullets[i].life<=0
        ){

            botBullets.splice(
                i,
                1
            );

        }

    }

}


/* =========================================================
   BOT MARKER UPDATE
========================================================= */

function updateBotMarker(
    bot
){

    const map =
        document.getElementById(
            "miniMap"
        );


    const size =
        map.clientWidth;


    const scale =
        size/900;


    let x =
        size/2+
        bot.x*
        scale;


    let z =
        size/2+
        bot.z*
        scale;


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
   PICKAXE VISIBILITY
========================================================= */

function updateMode(){

    if(
        !playerMesh
    )
        return;


    if(
        pickaxe
    ){

        pickaxe.visible =
            !buildMode;

    }


    document
        .getElementById(
            "modeText"
        )
        .textContent =
        buildMode
            ? "BUILD"
            : "PICKAXE / WEAPON";

}


/* =========================================================
   TOGGLE PICKAXE
========================================================= */

function togglePickaxe(){

    if(
        !started ||
        !dropStarted
    )
        return;


    buildMode =
        false;


    pickaxe.visible =
        !pickaxe.visible;


    updateMode();


    toast(
        pickaxe.visible
            ? "PICKAXE EQUIPPED"
            : "WEAPON EQUIPPED"
    );

}


/* =========================================================
   BUILD MODE
========================================================= */

function toggleBuild(){

    if(
        !started ||
        !dropStarted
    )
        return;


    buildMode =
        !buildMode;


    if(
        buildMode
    ){

        pickaxe.visible =
            false;

        buildPreview.visible =
            true;

        toast(
            "BUILD MODE"
        );

    }
    else{

        buildPreview.visible =
            false;

        toast(
            "WEAPON MODE"
        );

    }


    updateMode();

}


/* =========================================================
   SNAP
========================================================= */

function snap(
    value
){

    return Math.round(
        value/8
    )*8;

}


/* =========================================================
   BUILD VALIDATION
========================================================= */

function canPlaceWall(
    x,
    z
){

    if(
        Math.abs(x)>420 ||
        Math.abs(z)>420
    ){

        return false;

    }


    for(
        const wall of walls
    ){

        if(
            Math.hypot(
                wall.x-x,
                wall.z-z
            )<7.5
        ){

            return false;

        }

    }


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
   BUILD PREVIEW
========================================================= */

function updateBuildPreview(){

    if(
        !buildPreview ||
        !buildMode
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


    const x =
        snap(
            player.x+
            direction.x*8
        );


    const z =
        snap(
            player.z+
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

}


/* =========================================================
   PLACE WALL
========================================================= */

function placeWall(){

    if(
        !buildMode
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


    if(
        player.mats.wood<10
    ){

        toast(
            "NOT ENOUGH WOOD"
        );

        return;

    }


    player.mats.wood -=
        10;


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


    updateResources();


    toast(
        "WALL BUILT -10 WOOD"
    );

}


/* =========================================================
   FIND HARVESTABLE OBJECT
========================================================= */

function findHarvestable(){

    let closest =
        null;


    let closestDistance =
        7;


    const allObjects = [

        ...trees,

        ...rocks,

        ...metalObjects

    ];


    allObjects.forEach(
        object=>{

            if(
                object.hp<=0
            )
                return;


            const distance =
                Math.hypot(

                    object.x-player.x,

                    object.z-player.z

                );


            if(
                distance<
                closestDistance
            ){

                closest =
                    object;

                closestDistance =
                    distance;

            }

        }
    );


    return closest;

}


/* =========================================================
   HARVEST
========================================================= */

function harvest(){

    if(
        !pickaxe.visible
    ){

        toast(
            "EQUIP PICKAXE WITH Q"
        );

        return;

    }


    const now =
        performance.now();


    if(
        now-lastHarvest<350
    )
        return;


    lastHarvest =
        now;


    const target =
        findHarvestable();


    if(
        !target
    ){

        toast(
            "NO OBJECT NEARBY"
        );

        return;

    }


    target.hp -=
        25;


    pickaxeSwing =
        1;


    let amount =
        5;


    if(
        target.type==="wood"
    ){

        amount =
            8;

        player.mats.wood +=
            amount;

    }


    if(
        target.type==="stone"
    ){

        amount =
            6;

        player.mats.stone +=
            amount;

    }


    if(
        target.type==="metal"
    ){

        amount =
            5;

        player.mats.metal +=
            amount;

    }


    updateResources();


    if(
        target.hp<=0
    ){

        scene.remove(
            target.mesh
        );


        target.hp =
            0;


        toast(
            `+${amount} ${target.type.toUpperCase()}`
        );

    }
    else{

        toast(
            `+${amount} ${target.type.toUpperCase()}`
        );

    }

}


/* =========================================================
   PICKAXE ANIMATION
========================================================= */

function updatePickaxe(
    delta
){

    if(
        !pickaxe
    )
        return;


    if(
        pickaxeSwing>0
    ){

        pickaxeSwing -=
            delta*4;


        const amount =
            Math.max(
                0,
                pickaxeSwing
            );


        pickaxe.rotation.z =
            -.3+
            Math.sin(
                amount*Math.PI*2
            )*.9;

    }
    else{

        pickaxe.rotation.z =
            THREE.MathUtils.lerp(
                pickaxe.rotation.z,
                -.3,
                .15
            );

    }


    pickaxe.position.x =
        1.8;


    pickaxe.position.y =
        4.6;

}


/* =========================================================
   OPEN CHEST
========================================================= */

function openChest(){

    let nearest =
        null;


    let distance =
        8;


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
                d<distance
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
            0x514026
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

        ammo:weapon.max

    };


    renderInventory();


    toast(
        "FOUND "+
        weapon.name
    );

}


/* =========================================================
   WEAPONS
========================================================= */

const inventory = [

    {

        name:"RANGER",

        ammo:30,

        max:30,

        damage:20,

        fireDelay:.16

    },

    {

        name:"PUMP",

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

        name:"BURST",

        ammo:24,

        max:24,

        damage:18,

        fireDelay:.3

    }

];


/* =========================================================
   SHOOT
========================================================= */

function shoot(){

    if(
        pickaxe.visible ||
        buildMode
    )
        return;


    const now =
        performance.now()/1000;


    const weapon =
        inventory[
            selectedWeapon
        ];


    if(
        now-lastShot<
        weapon.fireDelay
    )
        return;


    if(
        weapon.ammo<=0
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
            1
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
   BULLETS
========================================================= */

function updateBullets(
    delta
){

    bullets.forEach(
        bullet=>{

            bullet.x +=
                bullet.velocity.x*
                delta;


            bullet.y +=
                bullet.velocity.y*
                delta;


            bullet.z +=
                bullet.velocity.z*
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
                        distance<2.5
                        &&
                        bullet.life>0
                    ){

                        bot.hp -=
                            bullet.damage;


                        bullet.life =
                            0;


                        if(
                            bot.hp<=0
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
        let i=
            bullets.length-1;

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
   ELIMINATE BOT
========================================================= */

function eliminateBot(
    bot
){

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

    const ui =
        document.getElementById(
            "inventory"
        );


    ui.innerHTML =
        "";


    inventory.forEach(
        (
            weapon,
            index
        )=>{

            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "inventory-slot";


            if(
                index===
                selectedWeapon
                &&
                !pickaxe.visible
                &&
                !buildMode
            ){

                div.classList.add(
                    "active"
                );

            }


            div.innerHTML =

                `<b>
                    ${index+1}
                </b>
                <br>
                ${weapon.name}
                <br>
                ${weapon.ammo}
                `;


            ui.appendChild(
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
   RESOURCES
========================================================= */

function updateResources(){

    document
        .getElementById(
            "wood"
        )
        .textContent =
        player.mats.wood;


    document
        .getElementById(
            "stone"
        )
        .textContent =
        player.mats.stone;


    document
        .getElementById(
            "metal"
        )
        .textContent =
        player.mats.metal;

}


/* =========================================================
   NOTIFICATION
========================================================= */

function toast(
    message
){

    const element =
        document.getElementById(
            "notification"
        );


    element.textContent =
        message;


    element.style.opacity =
        "1";


    clearTimeout(
        window.toastTimer
    );


    window.toastTimer =
        setTimeout(
            ()=>{

                element.style.opacity =
                    "0";

            },
            1400
        );

}


/* =========================================================
   BATTLE PASS
========================================================= */

const passRewards = [

    {
        name:"100 COINS",
        type:"coins"
    },

    {
        name:"SKY GLIDER",
        type:"glider"
    },

    {
        name:"STEEL PICK",
        type:"pickaxe"
    },

    {
        name:"TACTICAL PACK",
        type:"backpack"
    },

    {
        name:"BLUE STRIKER",
        type:"skin"
    },

    {
        name:"DANCE",
        type:"emote"
    },

    {
        name:"BANNER",
        type:"banner"
    },

    {
        name:"100 COINS",
        type:"coins"
    },

    {
        name:"STEEL PICK",
        type:"pickaxe"
    },

    {
        name:"CRIMSON RAIDER",
        type:"skin"
    },

    {
        name:"SKY GLIDER",
        type:"glider"
    },

    {
        name:"DANCE",
        type:"emote"
    },

    {
        name:"TACTICAL PACK",
        type:"backpack"
    },

    {
        name:"100 COINS",
        type:"coins"
    },

    {
        name:"LEGEND OUTFIT",
        type:"skin"
    }

];


function rewardPreview(
    type
){

    if(
        type==="skin"
    ){

        return `
            <div class="preview-person">
            </div>
        `;

    }


    if(
        type==="pickaxe"
    ){

        return `
            <div class="preview-pickaxe">
            </div>
        `;

    }


    if(
        type==="glider"
    ){

        return `
            <div class="preview-glider">
            </div>
        `;

    }


    if(
        type==="backpack"
    ){

        return `
            <div class="preview-backpack">
            </div>
        `;

    }


    if(
        type==="emote"
    ){

        return `
            <div class="preview-emote">
                💃
            </div>
        `;

    }


    if(
        type==="banner"
    ){

        return `
            <div class="preview-emote">
                🏳️
            </div>
        `;

    }


    return `
        <div class="preview-emote">
            🪙
        </div>
    `;

}


function battlePassHTML(){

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


    passRewards.forEach(
        (
            reward,
            index
        )=>{

            html += `

                <div class="pass-tier
                    ${
                        index>0
                            ?"locked"
                            :""
                    }">

                    <div class="tier-number">

                        TIER
                        ${index+1}

                    </div>

                    <div class="reward-preview">

                        ${
                            rewardPreview(
                                reward.type
                            )
                        }

                    </div>

                    <div class="reward-name">

                        ${
                            reward.name
                        }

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
   LOCKER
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

                    <h2>
                        BLUE STRIKER
                    </h2>

                    <h3>
                        Rare Outfit
                    </h3>

                    <button
                        onclick="
                        selectSkin('blue')
                        ">

                        EQUIP

                    </button>

                </div>


                <div class="skin-card">

                    <h2>
                        CRIMSON RAIDER
                    </h2>

                    <h3>
                        Rare Outfit
                    </h3>

                    <button
                        onclick="
                        selectSkin('red')
                        ">

                        EQUIP

                    </button>

                </div>


                <div class="skin-card">

                    <h2>
                        JUNGLE SCOUT
                    </h2>

                    <h3>
                        Uncommon Outfit
                    </h3>

                    <button
                        onclick="
                        selectSkin('green')
                        ">

                        EQUIP

                    </button>

                </div>

            </div>

        </div>

    `;

}


/* =========================================================
   SHOP
========================================================= */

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


/* =========================================================
   COMPETE
========================================================= */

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
                    onclick="
                    closePanelAndPlay()
                    ">

                    PLAY

                </button>

            </div>

        </div>

    `;

}


/* =========================================================
   V-BUCKS
========================================================= */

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
                    Cosmetic currency
                    in this prototype.
                </p>

            </div>

        </div>

    `;

}


/* =========================================================
   CAREER
========================================================= */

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
   PANEL SYSTEM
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
                    ){

                        panelContent.innerHTML =
                            lockerHTML();

                    }


                    if(
                        type==="shop"
                    ){

                        panelContent.innerHTML =
                            shopHTML();

                    }


                    if(
                        type==="compete"
                    ){

                        panelContent.innerHTML =
                            competeHTML();

                    }


                    if(
                        type==="bucks"
                    ){

                        panelContent.innerHTML =
                            bucksHTML();

                    }


                    if(
                        type==="career"
                    ){

                        panelContent.innerHTML =
                            careerHTML();

                    }


                    if(
                        type==="pass"
                    ){

                        panelContent.innerHTML =
                            battlePassHTML();

                    }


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

function selectSkin(
    type
){

    currentSkin =
        type;


    /*
       Update lobby character.
    */

    if(
        lobbyHero
    ){

        lobbyScene.remove(
            lobbyHero
        );

        lobbyHero =
            createCharacter(
                lobbyScene,
                currentSkin
            );

        lobbyHero.position.y =
            -.5;

        lobbyScene.add(
            lobbyHero
        );

    }


    /*
       Update in-game character
       if already playing.
    */

    if(
        playerMesh
    ){

        const old =
            playerMesh;


        playerMesh =
            createCharacter(
                scene,
                currentSkin
            );


        playerMesh.position.copy(
            old.position
        );


        playerMesh.rotation.copy(
            old.rotation
        );


        scene.remove(
            old
        );


        playerMesh.add(
            pickaxe
        );

    }


    panel.classList.remove(
        "open"
    );


    toast(
        "OUTFIT EQUIPPED"
    );

}


/* =========================================================
   CLOSE PANEL + PLAY
========================================================= */

function closePanelAndPlay(){

    panel.classList.remove(
        "open"
    );


    startMatch();

}


/* =========================================================
   READY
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


            let count =
                1;


            const timer =
                setInterval(
                    ()=>{

                        count++;


                        queue.textContent =
                            `MATCHMAKING •
                             ${count}/25
                             PLAYERS`;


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

    if(
        started
    )
        return;


    started =
        true;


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


    createMap();


    playerMesh =
        createCharacter(
            scene,
            currentSkin
        );


    playerMesh.position.set(
        0,
        -20,
        0
    );


    pickaxe =
        createPickaxe();


    playerMesh.add(
        pickaxe
    );


    pickaxe.visible =
        false;


    bus =
        createBus();


    spawnBots();


    createBuildPreview();


    buildPreview.visible =
        false;


    phase =
        "BATTLE BUS";


    dropStarted =
        false;


    player.x =
        bus.position.x;


    player.y =
        bus.position.y;


    player.z =
        bus.position.z;


    camera.position.set(
        bus.position.x+45,
        bus.position.y+30,
        bus.position.z+45
    );


    camera.lookAt(
        bus.position
    );


    document
        .getElementById(
            "phase"
        )
        .textContent =
        "BATTLE BUS";


    document
        .getElementById(
            "alive"
        )
        .textContent =
        "ALIVE 25";


    renderInventory();


    updateResources();


    toast(
        "PRESS SPACE TO DROP"
    );

}


/* =========================================================
   DROP FROM BUS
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
        "DROPPING";


    /*
       Start exactly at bus position.
    */

    player.x =
        bus.position.x;


    player.z =
        bus.position.z;


    player.y =
        bus.position.y;


    player.velocityY =
        -4;


    player.grounded =
        false;


    /*
       Put character at
       actual world position.
    */

    playerMesh.visible =
        true;


    playerMesh.position.set(
        player.x,
        player.y-5,
        player.z
    );


    /*
       Remove bus after jump.
    */

    scene.remove(
        bus
    );


    bus =
        null;


    toast(
        "DROP!"
    );

}


/* =========================================================
   KEYBOARD GAME ACTIONS
========================================================= */

window.addEventListener(
    "keydown",
    event=>{

        if(
            !started
        )
            return;


        /*
           SPACE
        */

        if(
            event.code==="Space"
        ){

            if(
                phase==="BATTLE BUS"
            ){

                drop();

                event.preventDefault();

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


        /*
           Q = PICKAXE
        */

        if(
            event.key.toLowerCase()==="q"
        ){

            togglePickaxe();

        }


        /*
           B = BUILD
        */

        if(
            event.key.toLowerCase()==="b"
        ){

            toggleBuild();

        }


        /*
           E = CHEST
        */

        if(
            event.key.toLowerCase()==="e"
        ){

            openChest();

        }


        /*
           R = RELOAD
        */

        if(
            event.key.toLowerCase()==="r"
        ){

            reload();

        }


        /*
           Number keys
        */

        if(
            ["1","2","3","4"]
            .includes(
                event.key
            )
        ){

            selectedWeapon =
                Number(
                    event.key
                )-1;


            pickaxe.visible =
                false;


            buildMode =
                false;


            buildPreview.visible =
                false;


            renderInventory();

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
            !started ||
            !dropStarted
        )
            return;


        /*
           Simple mouse
           horizontal camera rotation.
        */

        player.yaw +=
            event.movementX*
            .002;

    }
);


window.addEventListener(
    "mousedown",
    event=>{

        if(
            !started ||
            !dropStarted
        )
            return;


        if(
            event.button!==0
        )
            return;


        if(
            buildMode
        ){

            placeWall();

            return;

        }


        if(
            pickaxe.visible
        ){

            harvest();

            return;

        }


        shoot();

    }
);


/* =========================================================
   PLAYER UPDATE
========================================================= */

function updatePlayer(
    delta
){

    if(
        !dropStarted
    )
        return;


    crouching =
        !!keys["control"];


    sprinting =
        !!keys["shift"] &&
        !crouching;


    const forward =
        (keys["w"]?1:0) -
        (keys["s"]?1:0);


    const side =
        (keys["d"]?1:0) -
        (keys["a"]?1:0);


    const length =
        Math.hypot(
            forward,
            side
        ) || 1;


    const speed =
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


    /*
       Gravity.
    */

    if(
        !player.grounded
    ){

        player.velocityY -=
            28*
            delta;


        player.y +=
            player.velocityY*
            delta;


        /*
           IMPORTANT:
           The player lands when
           y reaches 5.
        */

        if(
            player.y<=5
        ){

            player.y =
                5;


            player.velocityY =
                0;


            player.grounded =
                true;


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
                    "BATTLE ROYALE";


                toast(
                    "LANDED"
                );

            }

        }

    }


    /*
       Character world position.
    */

    if(
        playerMesh
    ){

        const bodyHeight =
            crouching
                ? 3
                : 5;


        playerMesh.position.set(

            player.x,

            player.y-
            bodyHeight,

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

function updateBus(
    delta
){

    if(
        phase!=="BATTLE BUS"
        ||
        !bus
    )
        return;


    /*
       Move across the island.
    */

    bus.position.x +=
        delta*25;


    bus.position.z +=
        delta*25;


    /*
       Camera follows bus
       until player drops.
    */

    camera.position.set(

        bus.position.x+45,

        bus.position.y+30,

        bus.position.z+45

    );


    camera.lookAt(
        bus.position
    );


    /*
       Keep bus in playable
       area before looping.
    */

    if(
        bus.position.x>420
    ){

        bus.position.x =
            -420;

        bus.position.z =
            -420;

    }

}


/* =========================================================
   MINIMAP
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


    const dot =
        document.getElementById(
            "playerDot"
        );


    dot.style.left =
        (
            size/2+
            player.x*scale-
            5
        )+"px";


    dot.style.top =
        (
            size/2+
            player.z*scale-
            5
        )+"px";

}


/* =========================================================
   HUD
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

function update(
    delta
){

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


    updatePickaxe(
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
   START LOBBY PREVIEW
========================================================= */

createLobbyPreview();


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
