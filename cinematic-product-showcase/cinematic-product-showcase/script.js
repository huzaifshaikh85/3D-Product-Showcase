import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s), mount = $("#canvas"), loader = $("#loader"), toast = $("#toast");
let active = "phone", pointer = { x: 0, y: 0 }, bag = 0, toastTimer;
function notify(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200) }

// Three.js scene, lighting and renderer
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
camera.position.set(0, 0, 8.2);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; mount.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const key = new THREE.DirectionalLight(0xe7f5df, 3.2); key.position.set(4, 5, 6); scene.add(key);
const rim = new THREE.PointLight(0xc9f36a, 35, 20); rim.position.set(-4, 1, -2); scene.add(rim);
const blue = new THREE.PointLight(0x7895b7, 22, 18); blue.position.set(3, -3, 2); scene.add(blue);
const root = new THREE.Group(); scene.add(root);
const mat = {
    metal: new THREE.MeshPhysicalMaterial({ color: 0x26312e, metalness: .88, roughness: .22, clearcoat: .8 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x17242a, metalness: .25, roughness: .12, clearcoat: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x080b0d, metalness: .45, roughness: .25 }),
    silver: new THREE.MeshStandardMaterial({ color: 0x9ba9a0, metalness: .9, roughness: .2 }),
    lime: new THREE.MeshStandardMaterial({ color: 0xc9f36a, metalness: .35, roughness: .25, emissive: 0x263c0a, emissiveIntensity: .3 })
};
function box(w, h, d, material, r = .08) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); return m }
function rounded(w, h, d, material) { const m = box(w, h, d, material); return m }
function mesh(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0]) { const m = new THREE.Mesh(geo, material); m.position.set(...pos); m.rotation.set(...rot); parent.add(m); return m }
function phone() { const g = new THREE.Group(); let body = rounded(1.62, 2.95, .2, mat.metal); body.position.z = 0; g.add(body); let screen = rounded(1.48, 2.78, .025, mat.glass); screen.position.z = .115; g.add(screen); let island = mesh(g, new THREE.CapsuleGeometry(.035, .23, 4, 8), mat.black, [0, 1.28, .15], [0, 0, Math.PI / 2]); let cam = rounded(.63, .72, .08, mat.black); cam.position.set(-.42, .95, -.14); g.add(cam); for (let i = 0; i < 3; i++) { mesh(g, new THREE.CylinderGeometry(.105, .105, .035, 32), mat.silver, [-.58 + i * .16, 1.14 - i * .18, -.21], [Math.PI / 2, 0, 0]); mesh(g, new THREE.CircleGeometry(.073, 24), mat.black, [-.58 + i * .16, 1.14 - i * .18, -.233]); } mesh(g, new THREE.PlaneGeometry(1.2, 1.8), new THREE.MeshBasicMaterial({ color: 0x78968a, transparent: true, opacity: .14 }), [0, -.2, .145], [0, 0, -.18]); return g }
function headphones() { const g = new THREE.Group(); let band = mesh(g, new THREE.TorusGeometry(.83, .105, 20, 80, Math.PI), mat.metal, [0, .3, 0], [0, 0, Math.PI]); mesh(g, new THREE.TorusGeometry(.72, .07, 16, 80, Math.PI), mat.black, [0, .3, .02], [0, 0, Math.PI]); for (const s of [-1, 1]) { mesh(g, new THREE.BoxGeometry(.13, .55, .15), mat.silver, [s * .78, -.18, 0], [0, 0, s * -.12]); let cup = rounded(.52, .78, .35, mat.metal); cup.position.set(s * .82, -.62, 0); cup.rotation.z = s * -.08; g.add(cup); let pad = rounded(.43, .67, .15, mat.black); pad.position.set(s * .82, -.62, .22); pad.rotation.z = s * -.08; g.add(pad) } return g }
function watch() { const g = new THREE.Group(), strap = new THREE.MeshStandardMaterial({ color: 0x303b36, metalness: .35, roughness: .55 }); let a = rounded(.83, 1.15, .17, strap); a.position.y = 1.05; g.add(a); let b = rounded(.83, 1.15, .17, strap); b.position.y = -1.05; g.add(b); g.add(rounded(1.18, 1.35, .28, mat.silver)); let face = rounded(1.04, 1.21, .035, mat.black); face.position.z = .16; g.add(face); let inner = rounded(.91, 1.08, .012, mat.glass); inner.position.z = .185; g.add(inner); mesh(g, new THREE.TorusGeometry(.31, .025, 12, 48), mat.lime, [0, .08, .21]); mesh(g, new THREE.BoxGeometry(.018, .43, .018), mat.lime, [0, .08, .235], [0, 0, -.5]); mesh(g, new THREE.SphereGeometry(.045, 16, 16), mat.lime, [0, .08, .25]); return g }
const products = {
    phone: { group: phone(), scale: 1.05, pos: [.55, -.02, 0], rot: [-.12, -.42, -.08] },
    headphones: { group: headphones(), scale: 1.08, pos: [.55, .05, 0], rot: [.12, -.35, -.08] },
    watch: { group: watch(), scale: 1.12, pos: [.55, 0, 0], rot: [-.1, -.42, .08] }
};
function selectProduct(key, animate = true) { if (!products[key]) return; root.clear(); let p = products[key], obj = p.group; obj.scale.setScalar(p.scale); obj.position.set(...p.pos); obj.rotation.set(...p.rot); root.add(obj); active = key; document.querySelectorAll(".card").forEach(c => c.classList.toggle("active", c.dataset.product === key)); if (animate) { gsap.fromTo(obj.scale, { x: p.scale * .72, y: p.scale * .72, z: p.scale * .72 }, { x: p.scale, y: p.scale, z: p.scale, duration: .85, ease: "back.out(1.5)" }); gsap.fromTo(obj.rotation, { y: obj.rotation.y - 1.1 }, { y: obj.rotation.y, duration: 1, ease: "power3.out" }) } }
selectProduct("phone", false);
mount.addEventListener("pointermove", e => { let r = mount.getBoundingClientRect(); pointer.x = ((e.clientX - r.left) / r.width - .5) * 2; pointer.y = ((e.clientY - r.top) / r.height - .5) * 2 });
mount.addEventListener("pointerleave", () => pointer = { x: 0, y: 0 });
function resize() { let w = mount.clientWidth || innerWidth, h = mount.clientHeight || innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h) }
addEventListener("resize", resize); resize();
const clock = new THREE.Clock();
function render() { requestAnimationFrame(render); let t = clock.getElapsedTime(), obj = root.children[0], p = products[active]; if (obj) { obj.rotation.y += (p.rot[1] + pointer.x * .24 - obj.rotation.y) * .035; obj.rotation.x += (p.rot[0] - pointer.y * .12 - obj.rotation.x) * .035; obj.position.y = p.pos[1] + Math.sin(t * 1.15) * .07 } renderer.render(scene, camera) }
render();

// GSAP cinematic entrance and scroll choreography
gsap.set(".copy .eyebrow,.hero h1,.sub,.circlelink", { opacity: 0, y: 24 });
const intro = gsap.timeline({ delay: .2 });
intro.to(".loadline i", { scaleX: 1, duration: .75, ease: "power2.inOut" })
    .to(loader, { yPercent: -100, duration: .8, ease: "power4.inOut" }, "+=.15")
    .to(".copy .eyebrow", { opacity: 1, y: 0, duration: .65 }, "-=.35")
    .to(".hero h1", { opacity: 1, y: 0, duration: .9, ease: "power3.out" }, "-=.45")
    .to(".sub,.circlelink", { opacity: 1, y: 0, duration: .7, stagger: .12 }, "-=.55")
    .from(".stage", { opacity: 0, scale: .88, duration: 1.2, ease: "power3.out" }, "-=1.1")
    .add(() => loader.remove());
gsap.to(".copy", { y: -90, opacity: .25, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
gsap.to(".stage", { y: 110, scale: .84, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
gsap.to(".stage:before", { rotation: 45, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
gsap.utils.toArray(".reveal").forEach(el => gsap.fromTo(el, { y: 42, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none reverse" } }));
gsap.from(".card", { y: 55, opacity: 0, duration: .8, stagger: .15, scrollTrigger: { trigger: ".products", start: "top 82%" } });
gsap.from(".featuregrid article", { y: 45, opacity: 0, duration: .8, stagger: .18, scrollTrigger: { trigger: ".featuregrid", start: "top 80%" } });
gsap.to(".craftvisual strong", { rotation: 8, scale: 1.12, ease: "none", scrollTrigger: { trigger: ".craft", start: "top bottom", end: "bottom top", scrub: 1 } });

// Product selector and demo bag interaction
document.querySelectorAll(".card").forEach(card => card.querySelector("button").addEventListener("click", () => selectProduct(card.dataset.product)));
$("#bag").addEventListener("click", () => notify(bag ? "Bag demo: " + bag + " item(s) selected. No checkout is connected." : "Your bag is currently empty."));
$("#canvas").addEventListener("dblclick", () => notify("Drag your cursor over the 3D product to rotate it."));
