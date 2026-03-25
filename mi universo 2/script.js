// ---------------------
// CONFIGURACIÓN GENERAL
// ---------------------

const container = document.getElementById("canvas-container");

const scene = new THREE.Scene();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

// Cámara grande y alejada para ver TODO
const camera = new THREE.PerspectiveCamera(
  65,
  container.clientWidth / container.clientHeight,
  0.1,
  5000
);
camera.position.set(0, 120, 420);

// Controles
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Renderer de labels
const labelRenderer = new THREE.CSS2DRenderer();
labelRenderer.setSize(container.clientWidth, container.clientHeight);
labelRenderer.domElement.style.position = "absolute";
labelRenderer.domElement.style.top = "0px";
labelRenderer.domElement.style.pointerEvents = "none";
container.appendChild(labelRenderer.domElement);

// ---------------------
// TEXTURAS
// ---------------------

const loader = new THREE.TextureLoader();

const tex = {
  sun: loader.load("https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg/330px-The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg"),
  mercury: loader.load("https://media.istockphoto.com/id/499771042/es/foto/mercurio-en-color.jpg?s=612x612&w=0&k=20&c=nJ32_F3DghF0xm1QXd-OxmqjpYtdnbbtJnXmXFe5EI4="),
  venus: loader.load("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTbXYZfguXC6nOwCMNUVrKW3rx71eHAjMl-UA&s"),
  earth: loader.load("https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg"),
  mars: loader.load("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoQ0-PAsS2eUXh--ZG2IorMvYM4x7vYsqQMg&s"),
  jupiter: loader.load("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxK2ePE8jYbL7-B6_z2APhnLvTFDHDywsZHQ&s"),
  saturn: loader.load("https://threejs.org/examples/textures/planets/saturn.jpg"),
  saturnRing: loader.load("https://muyinteresante.okdiario.com/wp-content/uploads/sites/5/2023/05/13/645f8acf5fac1-og.jpeg"),
  uranus: loader.load("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHS4RmJ0at3jYJipnPF0sC9jvFq2HszB0Nsw&s"),
  neptune: loader.load("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSJhqQVk3IrKU14gX0N9Z-TCR1lSt4dJFMdTQ&s"),
};

// ---------------------
// SOL
// ---------------------

const sunGeo = new THREE.SphereGeometry(28, 48, 48);
const sunMat = new THREE.MeshStandardMaterial({
  map: tex.sun,
  emissive: 0xFFAA33,
  emissiveIntensity: 1.2
});
const sun = new THREE.Mesh(sunGeo, sunMat);
scene.add(sun);

// Luz del Sol
const light = new THREE.PointLight(0xffffff, 10, 8000);
scene.add(light);

// ⭐ PASO 3 (CORRECTO, SIN ERROR)
// Mover la luz al centro del Sol
light.position.set(0, 0, 0);   // ← Esto jamás da error

const ambient = new THREE.AmbientLight(0xffffff, 0.45);
scene.add(ambient);



// ---------------------
// PLANETAS
// ---------------------

const planets = [];

const data = [
  { name: "Mercurio", tex: "mercury", size: 5, dist: 55, speed: 0.04, msg: "Pequeño, pero linda como tu." },
  { name: "Venus", tex: "venus", size: 8, dist: 75, speed: 0.02, msg: "calido, como los abrazos que alguna ves resivi de ti" },
  { name: "Tierra", tex: "earth", size: 8.5, dist: 100, speed: 0.01, msg: "Mi segundo lugar favorito, el primero fueron tus brazos." },
  { name: "Marte", tex: "mars", size: 6, dist: 130, speed: 0.008, msg: "Rojo como la pasión que siento por ti." },
  { name: "Júpiter", tex: "jupiter", size: 16, dist: 180, speed: 0.006, msg: "Enorme… como el amor que tengo por ti." },
  { name: "Saturno", tex: "saturn", size: 14, dist: 230, speed: 0.004, msg: "Sus anillos me recuerdan a los que una ves quise regalarte.", ring: true },
  { name: "Urano", tex: "uranus", size: 11, dist: 275, speed: 0.003, msg: "Sereno y misterioso… como tú." },
  { name: "Neptuno", tex: "neptune", size: 11, dist: 320, speed: 0.002, msg: "Azul, como tu color favorito." },
];



// Crear planetas
data.forEach(p => {
  const geo = new THREE.SphereGeometry(p.size, 32, 32);
  const mat = new THREE.MeshStandardMaterial({ map: tex[p.tex] });
  const mesh = new THREE.Mesh(geo, mat);

  mesh.position.set(p.dist, 0, 0);
  mesh.userData = { dist: p.dist, angle: Math.random()*Math.PI*2, speed: p.speed, msg: p.msg, name: p.name };

  // Anillo de órbita
  const ring = createOrbitRing(p.dist);
  scene.add(ring);

  // Anillos de Saturno
  if (p.ring) {
    const ringGeo = new THREE.RingGeometry(p.size * 1.6, p.size * 2.9, 64);
    const ringMat = new THREE.MeshBasicMaterial({ map: tex.saturnRing, side: THREE.DoubleSide, transparent: true });
    const satRing = new THREE.Mesh(ringGeo, ringMat);
    satRing.rotation.x = Math.PI / 2.2;
    mesh.add(satRing);
  }

  scene.add(mesh);
  planets.push(mesh);
});

// ---------------------
// ESTRELLAS
// ---------------------

const starGeo = new THREE.BufferGeometry();
const count = 2000;
const arr = new Float32Array(count * 3);

for (let i = 0; i < count; i++) {
  let r = 900 + Math.random()*600;
  let t = Math.random()*Math.PI*2;
  let p = Math.acos(2*Math.random() - 1);

  arr[i*3]   = r * Math.sin(p) * Math.cos(t);
  arr[i*3+1] = r * Math.sin(p) * Math.sin(t);
  arr[i*3+2] = r * Math.cos(p);
}

starGeo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
const starMat = new THREE.PointsMaterial({ size: 1, transparent:true });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ---------------------
// CLICK EN PLANETAS
// ---------------------

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("click", (ev) => {
  mouse.x = (ev.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(ev.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(planets);

  if (hits.length > 0) {
    showPopup(hits[0].object.userData.name + ": " + hits[0].object.userData.msg);
  }
});

// ---------------------
// POPUP
// ---------------------

let popup = null;

function showPopup(text){
  if (popup) popup.remove();

  popup = document.createElement("div");
  popup.className = "popup";
  popup.textContent = text;
  document.body.appendChild(popup);

  setTimeout(() => popup.remove(), 3500);
}

// ---------------------
// FUNCIONES
// ---------------------

function createOrbitRing(r){
  const seg = 256;
  const geo = new THREE.BufferGeometry();
  const pts = new Float32Array(seg*3);

  for (let i=0;i<seg;i++){
    let t = (i/seg)*Math.PI*2;
    pts[i*3] = Math.cos(t)*r;
    pts[i*3+1] = 0;
    pts[i*3+2] = Math.sin(t)*r;
  }

  geo.setAttribute("position", new THREE.BufferAttribute(pts,3));
  return new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent:true, opacity:0.15 }));
}

// ---------------------
// ANIMACIÓN
// ---------------------

function animate(){
  requestAnimationFrame(animate);

  planets.forEach(p => {
    p.userData.angle += p.userData.speed;
    p.position.x = Math.cos(p.userData.angle) * p.userData.dist;
    p.position.z = Math.sin(p.userData.angle) * p.userData.dist;

    p.rotation.y += 0.005;
  });

  sun.rotation.y += 0.002;

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

animate();

// Resize
window.addEventListener("resize", () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
});