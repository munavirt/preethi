import * as THREE from "three";

/* =========================================================================
   PREETHI SILKS — Coming Soon
   A single abstract 3D silk form that folds, unfolds and catches red light
   as the visitor scrolls through a short cinematic sequence.
   ========================================================================= */

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = window.matchMedia("(max-width: 760px)").matches;

/* -------------------------------------------------------------------------
   1. THREE.JS SILK FORM
   ------------------------------------------------------------------------- */

const canvas = document.getElementById("silk-canvas");
const stage = document.querySelector(".stage-sticky");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(32, stage.clientWidth / stage.clientHeight, 0.1, 100);
camera.position.set(0, 0, 9.4);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance",
});
renderer.setClearColor(0x000000, 0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2));
renderer.setSize(stage.clientWidth, stage.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

/* Lighting — soft studio fashion-photography setup, plus a single
   red accent light that only kisses the sharpest folds. */
const ambient = new THREE.AmbientLight(0xffffff, 0.72);
scene.add(ambient);

const key = new THREE.DirectionalLight(0xffffff, 1.15);
key.position.set(3.2, 4.5, 5.5);
scene.add(key);

const fill = new THREE.DirectionalLight(0xffffff, 0.5);
fill.position.set(-4, -1.5, 3.5);
scene.add(fill);

const rim = new THREE.PointLight(0x9e1b32, 6.5, 14, 2);
rim.position.set(-2.6, 1.2, -2.4);
scene.add(rim);

const rim2 = new THREE.PointLight(0x9e1b32, 3.2, 12, 2);
rim2.position.set(2.4, -2.2, -1.5);
scene.add(rim2);

/* Geometry — a fine subdivided plane, draped like a length of silk. */
const SEGMENTS_X = isMobile ? 46 : 90;
const SEGMENTS_Y = isMobile ? 64 : 130;
const geometry = new THREE.PlaneGeometry(3.6, 5.6, SEGMENTS_X, SEGMENTS_Y);

const basePositions = geometry.attributes.position.array.slice();
const colorAttr = new Float32Array(geometry.attributes.position.count * 3);
geometry.setAttribute("color", new THREE.BufferAttribute(colorAttr, 3));

const white = new THREE.Color(0xffffff);
const redSoft = new THREE.Color(0x9e1b32);

const material = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.42,
  metalness: 0.0,
  clearcoat: 0.18,
  clearcoatRoughness: 0.5,
  sheen: 1.0,
  sheenColor: new THREE.Color(0xffffff),
  sheenRoughness: 0.55,
  vertexColors: true,
  side: THREE.DoubleSide,
});

const silk = new THREE.Mesh(geometry, material);
silk.rotation.z = 0.08;
scene.add(silk);

/* State driven by scroll + pointer + entrance timeline */
const state = {
  unfold: 0, // 0 = folded/closed, 1 = fully unfolded
  scrollProgress: 0, // 0..1 across the pinned stage
  mouseX: 0,
  mouseY: 0,
  targetRotX: 0,
  targetRotY: 0.35,
  curRotX: 0,
  curRotY: 0.35,
  camZ: 9.4,
  scale: 0.62,
};

let clock = new THREE.Clock();

function deformSilk(time) {
  const pos = geometry.attributes.position;
  const col = geometry.attributes.color;
  const u = state.unfold;

  for (let i = 0; i < pos.count; i++) {
    const ix = i * 3;
    const x = basePositions[ix];
    const y = basePositions[ix + 1];

    // Layered folds — amplitude grows as the fabric "unfolds" into motion.
    const fold1 = Math.sin(x * 2.1 + time * 0.35) * 0.62;
    const fold2 = Math.sin(y * 1.15 - time * 0.22 + x * 0.6) * 0.48;
    const fold3 = Math.sin(x * y * 0.55 + time * 0.5) * 0.16;
    const twist = Math.sin(y * 0.9 + time * 0.18) * x * 0.14;

    const z = (fold1 + fold2 + fold3 + twist) * (0.35 + u * 0.75);

    pos.setZ(i, z);

    // Vertex colour: mostly white, with a whisper of red where the
    // fold gradient is steep — as if a rim light is catching an edge.
    const steep = Math.min(Math.abs(fold1 * 0.6 + fold2 * 0.6) * u, 1);
    const mix = Math.pow(steep, 2.4) * 0.4;
    const c = white.clone().lerp(redSoft, mix);
    col.setXYZ(i, c.r, c.g, c.b);
  }

  pos.needsUpdate = true;
  col.needsUpdate = true;
  geometry.computeVertexNormals();
}

function resizeRenderer() {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener("resize", resizeRenderer);

/* Pointer parallax — subtle, with inertia. Discovered, not demanded. */
window.addEventListener("pointermove", (e) => {
  if (prefersReduced) return;
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  state.mouseX = nx;
  state.mouseY = ny;
});

function renderLoop() {
  const t = clock.getElapsedTime();

  deformSilk(t);

  state.targetRotY = 0.35 + state.mouseX * 0.28 + state.scrollProgress * 1.65;
  state.targetRotX = -0.12 - state.mouseY * 0.16 + Math.sin(t * 0.12) * 0.03;

  state.curRotY += (state.targetRotY - state.curRotY) * 0.045;
  state.curRotX += (state.targetRotX - state.curRotX) * 0.045;

  silk.rotation.y = state.curRotY;
  silk.rotation.x = state.curRotX;
  silk.rotation.z = 0.08 + Math.sin(t * 0.15) * 0.02;

  silk.scale.setScalar(state.scale);
  camera.position.z += (state.camZ - camera.position.z) * 0.06;

  renderer.render(scene, camera);
  requestAnimationFrame(renderLoop);
}
requestAnimationFrame(renderLoop);

/* -------------------------------------------------------------------------
   2. ENTRANCE SEQUENCE — steps 01–07 from the brief
   ------------------------------------------------------------------------- */

function playEntrance() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.to("#topLeft, #topRight, #footLeft, #footRight, #progressRail", {
    opacity: 1,
    duration: 1.1,
    stagger: 0.06,
  }, 0.15);

  tl.to(".eyebrow", { opacity: 1, duration: 0.7 }, 0.35);
  tl.fromTo(
    ".eyebrow .line",
    { scaleX: 0 },
    { scaleX: 1, duration: 0.9, transformOrigin: "left center", ease: "power2.inOut" },
    0.35
  );

  tl.to(
    ".headline .row span",
    {
      y: "0%",
      duration: 1.15,
      stagger: 0.12,
      ease: "power4.out",
    },
    0.55
  );

  tl.to(
    state,
    {
      unfold: 1,
      scale: 1,
      camZ: 8.2,
      duration: 2.4,
      ease: "power2.out",
    },
    0.5
  );
}

if (prefersReduced) {
  gsap.set(
    "#topLeft, #topRight, #footLeft, #footRight, #progressRail, .eyebrow, .headline .row span",
    { opacity: 1, y: 0, scaleX: 1 }
  );
  state.unfold = 1;
  state.scale = 1;
  state.camZ = 8.2;
} else {
  window.addEventListener("load", () => setTimeout(playEntrance, 150));
}

/* -------------------------------------------------------------------------
   3. SCROLL-DRIVEN SCENES (pinned stage)
   ------------------------------------------------------------------------- */

const progressFill = document.getElementById("progressFill");
const sceneHeadline = document.getElementById("scene-headline");
const statementA = document.getElementById("statementA");
const statementB = document.getElementById("statementB");
const ctaWrap = document.getElementById("ctaWrap");

// helper: remap progress within [a,b] to 0..1, clamped
function remap(p, a, b) {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

ScrollTrigger.create({
  trigger: ".scroll-stage",
  start: "top top",
  end: "bottom bottom",
  scrub: prefersReduced ? false : 0.6,
  onUpdate: (self) => {
    const p = self.progress;
    state.scrollProgress = p;
    progressFill.style.height = `${p * 100}%`;

    // Scene 1 — headline recedes as scroll begins
    const s1Out = remap(p, 0.0, 0.16);
    gsap.set(sceneHeadline, {
      opacity: 1 - s1Out,
      y: -s1Out * 60,
      pointerEvents: p < 0.14 ? "auto" : "none",
    });

    // Scene 2 → 3 — silk grows & rotates (handled via state.scale/camZ below)
    const growth = remap(p, 0.1, 0.5);
    state.scale = 0.98 + growth * 0.55;
    state.camZ = 8.2 - growth * 1.4;

    // Scene 4 — statement lines
    const s4In = remap(p, 0.52, 0.66);
    const s4Out = remap(p, 0.72, 0.8);
    const s4Opacity = Math.min(s4In, 1 - s4Out);
    gsap.set(statementA, { opacity: s4Opacity, y: (1 - s4In) * 18 - 26 });

    const s4bIn = remap(p, 0.6, 0.7);
    const s4bOut = remap(p, 0.76, 0.84);
    const s4bOpacity = Math.min(s4bIn, 1 - s4bOut);
    gsap.set(statementB, { opacity: s4bOpacity, y: (1 - s4bIn) * 12 + 24 });

    // Scene 5 — visual settles, CTA appears
    const s5In = remap(p, 0.84, 1.0);
    gsap.set(ctaWrap, { opacity: s5In, y: (1 - s5In) * 24 });
    const settle = remap(p, 0.84, 1.0);
    state.scale = state.scale * (1 - settle) + 0.72 * settle;
  },
});

/* -------------------------------------------------------------------------
   4. NOTIFY / EMAIL CAPTURE INTERACTION
   ------------------------------------------------------------------------- */

const trigger = document.getElementById("notifyTrigger");
const form = document.getElementById("notifyForm");
const success = document.getElementById("notifySuccess");
const emailInput = document.getElementById("notifyEmail");

trigger.addEventListener("click", () => {
  gsap.to(trigger, {
    opacity: 0,
    duration: 0.35,
    ease: "power2.in",
    onComplete: () => {
      trigger.style.display = "none";
      form.classList.add("is-active");
      gsap.fromTo(form, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
      emailInput.focus();
    },
  });
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!emailInput.value || !emailInput.validity.valid) {
    emailInput.focus();
    return;
  }
  gsap.to(form, {
    opacity: 0,
    y: -6,
    duration: 0.35,
    ease: "power2.in",
    onComplete: () => {
      form.style.display = "none";
      success.classList.add("is-active");
      gsap.fromTo(success, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" });
    },
  });
});

/* -------------------------------------------------------------------------
   5. RESIZE HOUSEKEEPING
   ------------------------------------------------------------------------- */
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    ScrollTrigger.refresh();
  }, 200);
});
