import * as THREE from 'three';

// SCENE SETUP
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffc0cb); // Pink background

// CAMERA
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const cameraOffset = new THREE.Vector3(0, 5, -10); // Camera position relative to the car

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// LIGHTING
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 10, 5);
dirLight.castShadow = true;
scene.add(dirLight);

// GROUND (TRACK)
const trackGeometry = new THREE.PlaneGeometry(200, 200);
const trackMaterial = new THREE.MeshStandardMaterial({ color: 0xf48fb1 }); // Lighter pink for the track
const ground = new THREE.Mesh(trackGeometry, trackMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// KART
const kart = new THREE.Group();
scene.add(kart);

// Kart Body
const bodyGeometry = new THREE.BoxGeometry(3, 1, 5);
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xe91e63 }); // Main pink for kart body
const kartBody = new THREE.Mesh(bodyGeometry, bodyMaterial);
kartBody.castShadow = true;
kart.add(kartBody);

// Kart Wheels
const wheelGeometry = new THREE.CylinderGeometry(0.7, 0.7, 0.5, 32);
const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });

const wheels = [];
const wheelPositions = [
    new THREE.Vector3(-2, -0.2, 2.5),
    new THREE.Vector3(2, -0.2, 2.5),
    new THREE.Vector3(-2, -0.2, -2.5),
    new THREE.Vector3(2, -0.2, -2.5),
];

wheelPositions.forEach(pos => {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.position.copy(pos);
    wheel.rotation.x = Math.PI / 2;
    wheel.castShadow = true;
    kart.add(wheel);
    wheels.push(wheel);
});

// KART CONTROLS & PHYSICS
const controls = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

let speed = 0;
let acceleration = 0.03;
let deceleration = 0.015;
let maxSpeed = 1;
let turnSpeed = 0.05;

document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp': controls.forward = true; break;
        case 'ArrowDown': controls.backward = true; break;
        case 'ArrowLeft': controls.left = true; break;
        case 'ArrowRight': controls.right = true; break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'ArrowUp': controls.forward = false; break;
        case 'ArrowDown': controls.backward = false; break;
        case 'ArrowLeft': controls.left = false; break;
        case 'ArrowRight': controls.right = false; break;
    }
});

// GAME LOOP
function animate() {
    requestAnimationFrame(animate);

    // Update speed
    if (controls.forward) {
        speed = Math.min(maxSpeed, speed + acceleration);
    } else if (controls.backward) {
        speed = Math.max(-maxSpeed / 2, speed - acceleration);
    } else {
        if (speed > 0) speed = Math.max(0, speed - deceleration);
        if (speed < 0) speed = Math.min(0, speed + deceleration);
    }

    // Update rotation and position
    if (Math.abs(speed) > 0.01) { // Only turn when moving
        if (controls.left) {
            kart.rotation.y += turnSpeed;
        }
        if (controls.right) {
            kart.rotation.y -= turnSpeed;
        }
    }
    
    kart.translateZ(speed);

    // Update camera to follow kart
    const cameraTarget = new THREE.Vector3();
    cameraTarget.copy(kart.position);
    const cameraPosition = cameraTarget.clone().add(cameraOffset.clone().applyQuaternion(kart.quaternion));
    camera.position.lerp(cameraPosition, 0.1);
    camera.lookAt(kart.position);

    // Rotate wheels
    wheels.forEach(wheel => {
        wheel.rotation.y += speed * 0.5;
    });

    renderer.render(scene, camera);
}

// Handle window resizing
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start the game
animate();
