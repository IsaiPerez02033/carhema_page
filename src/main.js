import * as THREE from 'three';
import { House } from './house.js';

const THEME_KEY = 'carhema-theme';

// Setup Application State
const state = {
  scrollProgress: 0,
  smoothProgress: 0,
  activePhase: 1,
  // The inline script in index.html applies the stored theme before first paint;
  // read it back here so state, CSS and the 3D scene start in agreement.
  theme: document.body.classList.contains('light-theme') ? 'light' : 'dark'
};

// Elements
const canvas = document.getElementById('webgl-canvas');
const scrollContainer = document.getElementById('scroll-container');
const progressFill = document.getElementById('progress-fill');
const dotItems = document.querySelectorAll('.dot-item');
const valCoords = document.getElementById('val-coords');
const valStatus = document.getElementById('val-status');
const valPercent = document.getElementById('val-percent');

// Phase Details for UI updates
const phaseInfo = [
  { coords: '19.4326° N, 99.1332° W', status: 'PLANO TÉCNICO INICIAL', percent: '0%' },
  { coords: '19.4328° N, 99.1334° W', status: 'CIMENTACIÓN Y ACERO', percent: '15%' },
  { coords: '19.4331° N, 99.1337° W', status: 'ESTRUCTURA BRUTALISTA', percent: '30%' },
  { coords: '19.4335° N, 99.1340° W', status: 'INSTALACIÓN DE SISTEMAS', percent: '48%' },
  { coords: '19.4339° N, 99.1344° W', status: 'CERRAMIENTOS Y FACHADA', percent: '65%' },
  { coords: '19.4342° N, 99.1347° W', status: 'INTERIORISMO Y DETALLES', percent: '80%' },
  { coords: '19.4346° N, 99.1351° W', status: 'PAISAJISMO Y JARDINES', percent: '92%' },
  { coords: '19.4350° N, 99.1355° W', status: 'OBRA COMPLETADA', percent: '100%' }
];

// Three.js Core Variables
let scene, camera, renderer, house, textureLoader;
let sunLight, ambientLight, envBackground;

// Camera Path Definition (interpolation keyframes)
const camPath = [
  // Phase 01: Blueprint (t = 0.0)
  { pos: new THREE.Vector3(0, 1.2, 16), look: new THREE.Vector3(0, 0.4, 0) },
  // Phase 02: Foundation (t = 0.14)
  { pos: new THREE.Vector3(0, 6.0, 18), look: new THREE.Vector3(0, 0.4, 0) },
  // Phase 03: Structure (t = 0.28)
  { pos: new THREE.Vector3(-12, 7.5, 17), look: new THREE.Vector3(0, 3.0, 0) },
  // Phase 04: Systems (t = 0.42)
  { pos: new THREE.Vector3(-3.5, 2.6, 7), look: new THREE.Vector3(0, 2.2, 0) },
  // Phase 05: Facade (t = 0.56)
  { pos: new THREE.Vector3(-16, 5.0, 19), look: new THREE.Vector3(0, 2.8, 0) },
  // Phase 06: Interior (t = 0.70)
  { pos: new THREE.Vector3(-3, 2.2, 4.5), look: new THREE.Vector3(2.5, 1.6, -1) },
  // Phase 07: Landscape (t = 0.84)
  { pos: new THREE.Vector3(19, 13.0, 19), look: new THREE.Vector3(4, 2.0, 0) },
  // Phase 08: Final Reveal (t = 1.0)
  // Pos & look will be computed dynamically using orbit path
  { pos: new THREE.Vector3(0, 0, 0), look: new THREE.Vector3(0, 2.5, 0) }
];

function initWebGL() {
  // Create Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.FogExp2(0x000000, 0.012);

  // Texture Loader
  textureLoader = new THREE.TextureLoader();

  // Create Camera
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.copy(camPath[0].pos);

  // Setup Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // Add Ambient lighting
  ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  // Add Directional lighting (the Sun)
  sunLight = new THREE.DirectionalLight(0xfffdf6, 1.8);
  sunLight.position.set(-15, 20, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 70;
  
  // Set orthographic shadow frustum size (covers all trees and sports court coordinates)
  const d = 24;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  
  // Balance bias and normalBias to completely eliminate shadow acne and pixelated edges
  sunLight.shadow.bias = -0.0002;
  sunLight.shadow.normalBias = 0.05;
  scene.add(sunLight);

  // Load house environment backdrop from carhema_fondo.png
  textureLoader.load('/carhema_fondo.png', (texture) => {
    // Wrap backdrop into a cylindrical projection or a textured plane in the background
    texture.colorSpace = THREE.SRGBColorSpace;
    const bgGeom = new THREE.PlaneGeometry(60, 30);
    const bgMat = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.BackSide,
      fog: false,
      transparent: true,
      opacity: 0.0 // Start invisible, fades in during Phase 01
    });
    envBackground = new THREE.Mesh(bgGeom, bgMat);
    envBackground.position.set(0, 12, -25);
    scene.add(envBackground);
  });

  // Instantiate the Procedural House
  house = new House(scene);

  // Trigger resize on start
  onWindowResize();
}

// Window resizing
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  
  // Dynamically adjust FOV and model group scale/position to keep the villa fully framed and clear of narrative text overlays
  if (window.innerWidth < 600) {
    camera.fov = 72; 
    if (house) {
      house.group.scale.set(0.48, 0.48, 0.48); // Scale down to fit mobile viewports
      house.group.position.set(0, -1.0, 0);   // Offset down to clear top text
    }
  } else if (window.innerWidth < 900) {
    camera.fov = 56; 
    if (house) {
      house.group.scale.set(0.72, 0.72, 0.72); // Scale down for tablets
      house.group.position.set(0, -0.5, 0);   // Offset down
    }
  } else {
    camera.fov = 42; 
    if (house) {
      house.group.scale.set(1.0, 1.0, 1.0);   // Full scale on desktop
      house.group.position.set(0, 0, 0);      // Centered position
    }
  }
  
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  computeThreeDLength();
}
window.addEventListener('resize', onWindowResize);
window.addEventListener('load', computeThreeDLength);

// Navigation elements
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinksWrap = document.getElementById('nav-links');
const navAnchors = document.querySelectorAll('[data-target]');
const phase8El = document.getElementById('phase-8');
const nosotrosEl = document.getElementById('nosotros');

// Length (in px) of the scrollable 3D portion. The camera path (0..1)
// maps ONLY across the 8 phases; content below keeps progress clamped at 1.
let threeDLength = 1;
function computeThreeDLength() {
  // phase-8 top = end of the cinematic camera travel
  threeDLength = phase8El.offsetTop || (7 * scrollContainer.clientHeight);
}

// Scroll handling & event mapping
scrollContainer.addEventListener('scroll', () => {
  const scrollTop = scrollContainer.scrollTop;
  state.scrollProgress = Math.max(0, Math.min(1, scrollTop / threeDLength));

  // Navbar solidifies after leaving the very top
  navbar.classList.toggle('scrolled', scrollTop > 40);

  // Hide the 3D HUD once we reach the content sections
  const inContent = scrollTop > (nosotrosEl.offsetTop - scrollContainer.clientHeight * 0.6);
  document.body.classList.toggle('in-content', inContent);
});

// Direct dot-item clicks to jump to phases
dotItems.forEach(dot => {
  dot.addEventListener('click', () => {
    const phaseNum = parseInt(dot.getAttribute('data-phase'));
    // Map phase 1..8 across the 3D portion ONLY (not the content sections below)
    const targetScroll = ((phaseNum - 1) / 7) * threeDLength;
    scrollContainer.scrollTo({
      top: targetScroll,
      behavior: 'smooth'
    });
  });
});

// --- Navbar navigation (smooth scroll to sections / top) ---
function scrollToTarget(target) {
  if (target === 'top') {
    scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(target);
  if (el) {
    scrollContainer.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
  }
}

navAnchors.forEach(a => {
  a.addEventListener('click', (e) => {
    const target = a.getAttribute('data-target');
    if (target) {
      e.preventDefault();
      scrollToTarget(target);
      navbar.classList.remove('open'); // close mobile menu on selection
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
});

// Mobile hamburger toggle
navToggle.addEventListener('click', () => {
  const open = navbar.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

// Highlight the active nav link based on which content section is in view
const navLinkMap = {};
document.querySelectorAll('.nav-links a[data-target]').forEach(a => {
  navLinkMap[a.getAttribute('data-target')] = a;
});
const observedSections = document.querySelectorAll('.page-section');
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        Object.values(navLinkMap).forEach(a => a.classList.remove('active'));
        const link = navLinkMap[entry.target.id];
        if (link) link.classList.add('active');
      }
    });
  }, { root: scrollContainer, threshold: 0.4 });
  observedSections.forEach(s => navObserver.observe(s));
}

// --- Quotation form → WhatsApp ---
// WhatsApp de CARHEMA (código de país sin +): +52 1 56 6040 6663
const WHATSAPP_NUMBER = '5215660406663';
const quoteForm = document.getElementById('quote-form');
const formNote = document.getElementById('form-note');

if (quoteForm) {
  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(quoteForm);
    const name = (data.get('name') || '').toString().trim();
    const phone = (data.get('phone') || '').toString().trim();
    const email = (data.get('email') || '').toString().trim();

    if (!name || !phone || !email) {
      formNote.hidden = false;
      formNote.classList.add('error');
      formNote.textContent = 'Por favor completa tu nombre, teléfono y correo.';
      return;
    }

    const msg =
      `Hola CARHEMA, quiero solicitar una cotización.%0A%0A` +
      `*Nombre:* ${name}%0A` +
      `*Teléfono:* ${phone}%0A` +
      `*Correo:* ${email}%0A` +
      `*Tipo de proyecto:* ${data.get('type')}%0A` +
      `*Presupuesto:* ${data.get('budget')}%0A` +
      `*Ubicación:* ${(data.get('location') || 'No especificada')}%0A` +
      `*Mensaje:* ${(data.get('message') || 'Sin detalles adicionales')}`;

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');

    formNote.hidden = false;
    formNote.classList.remove('error');
    formNote.textContent = '¡Gracias! Abrimos WhatsApp con tu solicitud. Te responderemos muy pronto.';
    quoteForm.reset();
  });
}

// Footer year
const yearEl = document.getElementById('footer-year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Interpolate camera parameters based on smoothScrollProgress
function updateCamera(p) {
  // Let's divide 0.0 to 1.0 into 7 intervals (since we have 8 keyframes 0..7)
  const segments = camPath.length - 1; // 7
  const exactSegment = p * segments;
  const index = Math.floor(exactSegment);
  
  let targetPos = new THREE.Vector3();
  let targetLook = new THREE.Vector3();

  if (index >= segments) {
    // At the absolute end, trigger the final orbiting reveal
    const revealProgress = (exactSegment - index + 1.0); // 0.0 to 1.0 inside final segment
    
    // Orbital path: Camera rotates around the center of the building (0, 2.5, 0)
    const angleStart = -Math.PI / 4; // Start at 45 deg angle
    const angle = angleStart + revealProgress * Math.PI * 0.9; // rotate 160 deg
    const radius = 21.0;
    
    targetPos.set(
      Math.sin(angle) * radius,
      5.0 + Math.sin(revealProgress * Math.PI) * 4.0, // vertical wave
      Math.cos(angle) * radius
    );
    targetLook.copy(camPath[segments].look); // looking at (0, 2.5, 0)
    
    const tG = revealProgress; // 0.0 to 1.0
    const isDark = (state.theme === 'dark');
    
    // Animate directional light position
    sunLight.position.set(
      -15 + tG * 20, 
      20 - tG * 17.5, 
      12 + tG * 5
    );
    
    if (isDark) {
      // Dark Mode Final Segment (Night sky orbit)
      const moonColor = new THREE.Color().lerpColors(new THREE.Color(0xa0b0d0), new THREE.Color(0x7590c0), tG);
      sunLight.color.copy(moonColor);
      sunLight.intensity = 0.95 + tG * 0.1;
      
      const ambientColor = new THREE.Color().lerpColors(new THREE.Color(0x222a40), new THREE.Color(0x141a29), tG);
      ambientLight.color.copy(ambientColor);
      ambientLight.intensity = 0.38 - tG * 0.05;
      
      const fogColor = new THREE.Color().lerpColors(new THREE.Color(0x090d16), new THREE.Color(0x060912), tG);
      scene.background.copy(fogColor);
      scene.fog.color.copy(fogColor);
      
      if (envBackground) envBackground.material.opacity = 0.10 * (1.0 - tG * 0.3);
    } else {
      // Light Mode Final Segment (Sunset orbit)
      const sunColor = new THREE.Color().lerpColors(new THREE.Color(0xfffdf6), new THREE.Color(0xff6a00), tG);
      sunLight.color.copy(sunColor);
      sunLight.intensity = 1.8 + tG * 1.5;
      
      const ambientColor = new THREE.Color().lerpColors(new THREE.Color(0xffffff), new THREE.Color(0x351d08), tG);
      ambientLight.color.copy(ambientColor);
      ambientLight.intensity = 0.45 - tG * 0.2;
      
      const fogColor = new THREE.Color().lerpColors(new THREE.Color(0x759cb9), new THREE.Color(0xea7637), tG);
      scene.background.copy(fogColor);
      scene.fog.color.copy(fogColor);
      
      if (envBackground) envBackground.material.opacity = 0.18 + tG * 0.12;
    }
  } else {
    // Normal linear spline interpolation between two points
    const pSegment = exactSegment - index; // 0.0 to 1.0 between index and index+1
    const pStart = camPath[index];
    const pEnd = camPath[index + 1];
    
    targetPos.lerpVectors(pStart.pos, pEnd.pos, pSegment);
    targetLook.lerpVectors(pStart.look, pEnd.look, pSegment);
    
    const isDark = (state.theme === 'dark');
    
    // Normal segment light / sky adjustments
    sunLight.position.set(-15, 20, 12);
    
    if (isDark) {
      // Dark Mode (Moonlight / Night Sky)
      sunLight.color.setHex(0xa0b0d0);
      sunLight.intensity = 0.95;
      ambientLight.color.setHex(0x222a40);
      ambientLight.intensity = 0.38;
      
      // Fades from black to night sky blue
      const p1 = Math.max(0, Math.min(1.0, p / 0.12));
      const nightColor = new THREE.Color().lerpColors(new THREE.Color(0x000000), new THREE.Color(0x090d16), p1);
      scene.background.copy(nightColor);
      scene.fog.color.copy(nightColor);
      
      if (envBackground) envBackground.material.opacity = 0.1 * p1;
    } else {
      // Light Mode (Sunlight / Day Sky)
      sunLight.color.setHex(0xfffdf6);
      sunLight.intensity = 1.8;
      ambientLight.color.setHex(0xffffff);
      ambientLight.intensity = 0.45;
      
      // Fades from black to day sky slate blue
      const p1 = Math.max(0, Math.min(1.0, p / 0.12));
      const dayColor = new THREE.Color().lerpColors(new THREE.Color(0x000000), new THREE.Color(0x759cb9), p1);
      scene.background.copy(dayColor);
      scene.fog.color.copy(dayColor);
      
      if (envBackground) envBackground.material.opacity = 0.18 * p1;
    }
  }

  // Update camera matrix
  camera.position.copy(targetPos);
  camera.lookAt(targetLook);
}

// Update overlay UI elements depending on active phase
function updateUI(progress) {
  // Determine active phase index (0 to 7)
  const exactSegment = progress * 7;
  const currentIdx = Math.min(7, Math.max(0, Math.round(exactSegment)));
  const phaseNum = currentIdx + 1;

  // Linear transition logic for section contents (opacity and translateY translation)
  const sections = document.querySelectorAll('.scroll-section');
  sections.forEach((sec, idx) => {
    const content = sec.querySelector('.section-content');
    if (!content) return;

    let opacity = 0;
    let translateY = 30; // standard offset below

    if (idx === 0) {
      // Hero (Phase 01)
      if (progress <= 0.12) {
        opacity = 1.0 - (progress / 0.12);
        translateY = -(progress / 0.12) * 50; // scrolls upwards
      } else {
        opacity = 0;
      }
    } else if (idx === 7) {
      // Reveal (Phase 08)
      if (progress >= 0.88) {
        const t = (progress - 0.88) / 0.12;
        opacity = t;
        translateY = (1.0 - t) * 30;
      } else {
        opacity = 0;
      }
    } else {
      // Intermediate Phases (1 to 6)
      const start = 0.12 + (idx - 1) * 0.126; // step boundary
      const end = start + 0.126;
      const center = (start + end) / 2;

      if (progress >= start && progress <= end) {
        if (progress < center) {
          const t = (progress - start) / (center - start); // fade-in
          opacity = t;
          translateY = (1.0 - t) * 30;
        } else {
          const t = (end - progress) / (end - center); // fade-out
          opacity = t;
          translateY = -(1.0 - t) * 30; // floats upwards
        }
      } else {
        opacity = 0;
      }
    }

    content.style.opacity = opacity;
    content.style.transform = `translateY(${translateY}px)`;

    // Handle visibility states to allow pointer interaction
    if (opacity > 0.05) {
      sec.style.pointerEvents = 'auto';
      sec.classList.add('active');
    } else {
      sec.style.pointerEvents = 'none';
      sec.classList.remove('active');
    }
  });

  if (state.activePhase !== phaseNum) {
    // Update Dots
    dotItems.forEach((dot, i) => {
      if (i === currentIdx) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Update Bottom Status
    const info = phaseInfo[currentIdx];
    valCoords.innerText = info.coords;
    valStatus.innerText = info.status;
    valPercent.innerText = info.percent;

    state.activePhase = phaseNum;
  }

  // Update right sidebar line fill
  progressFill.style.height = `${progress * 100}%`;
}

// Mouse subtle parallax drift (adds feeling of depth when moving pointer)
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
window.addEventListener('mousemove', (e) => {
  // Normalize mouse coords (-1 to +1)
  mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2.0;
  mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2.0;
});

// Render/Animate Loop
let clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  // Lerp mouse displacement
  mouse.x += (mouse.targetX - mouse.x) * 0.05;
  mouse.y += (mouse.targetY - mouse.y) * 0.05;

  // Lerp scroll progress for cinematic, smooth camera speed transitions
  state.smoothProgress += (state.scrollProgress - state.smoothProgress) * 0.06;

  // Update camera paths
  updateCamera(state.smoothProgress);

  // Add subtle camera drift based on mouse
  camera.position.x += mouse.x * 0.6;
  camera.position.y += mouse.y * 0.3;

  // Update UI components
  updateUI(state.smoothProgress);

  // Update procedural house states
  if (house) {
    house.update(state.smoothProgress);
    house.animateWater(time);
  }

  // Render Scene
  renderer.render(scene, camera);
}

// Theme Toggle listener
function applyTheme(theme) {
  state.theme = theme;
  document.body.classList.toggle('light-theme', theme === 'light');
  document.body.classList.toggle('dark-theme', theme === 'dark');
  if (house) {
    house.setTheme(theme);
  }
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (e) {
    // Storage blocked (private mode); the theme still applies for this session.
  }
}

const themeToggleBtn = document.getElementById('theme-toggle');
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });
}

// Run app
initWebGL();
// House defaults to dark; sync it with the theme restored from storage.
house.setTheme(state.theme);
animate();

// ===================== GALLERY LIGHTBOX MODAL INTERACTION =====================
const galleryItems = document.querySelectorAll('.gallery-item');
const lightboxModal = document.getElementById('gallery-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCat = document.getElementById('lightbox-cat');
const lightboxName = document.getElementById('lightbox-name');
const lightboxCloseBtn = document.getElementById('lightbox-close-btn');
const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
const lightboxNextBtn = document.getElementById('lightbox-next-btn');

let currentGalleryIndex = 0;
const galleryData = [];

// Populate gallery data array from HTML structure
galleryItems.forEach((item, index) => {
  const img = item.querySelector('img');
  const cat = item.querySelector('.gal-cat')?.innerText || '';
  const name = item.querySelector('.gal-name')?.innerText || '';
  
  galleryData.push({
    src: img.getAttribute('src'),
    alt: img.getAttribute('alt') || 'Proyecto CARHEMA',
    category: cat,
    projectName: name
  });

  // Open Lightbox click event
  item.addEventListener('click', () => {
    openLightbox(index);
  });
});

function openLightbox(index) {
  currentGalleryIndex = index;
  updateLightboxContent();
  lightboxModal.setAttribute('aria-hidden', 'false');
  // #scroll-container is the scroller, not body — locking body would do nothing.
  scrollContainer.style.overflowY = 'hidden';
}

function closeLightbox() {
  lightboxModal.setAttribute('aria-hidden', 'true');
  scrollContainer.style.overflowY = '';
}

function updateLightboxContent() {
  const data = galleryData[currentGalleryIndex];
  if (!data) return;
  lightboxImg.src = data.src;
  lightboxImg.alt = data.alt;
  lightboxCat.innerText = data.category;
  lightboxName.innerText = data.projectName;
}

function showNextImage() {
  currentGalleryIndex = (currentGalleryIndex + 1) % galleryData.length;
  updateLightboxContent();
}

function showPrevImage() {
  currentGalleryIndex = (currentGalleryIndex - 1 + galleryData.length) % galleryData.length;
  updateLightboxContent();
}

// Button Events
if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', showNextImage);
if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', showPrevImage);

// Close Lightbox clicking on backdrop overlay
if (lightboxModal) {
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      closeLightbox();
    }
  });
}

// Keyboard Navigation
window.addEventListener('keydown', (e) => {
  if (lightboxModal.getAttribute('aria-hidden') === 'false') {
    if (e.key === 'ArrowRight') showNextImage();
    if (e.key === 'ArrowLeft') showPrevImage();
    if (e.key === 'Escape') closeLightbox();
  }
});

// Mobile Touch / Swipe Gestures
let touchStartX = 0;
let touchEndX = 0;

if (lightboxModal) {
  lightboxModal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightboxModal.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
  }, { passive: true });
}

function handleSwipeGesture() {
  const swipeThreshold = 50; // minimum touch drag distance in pixels
  if (touchEndX < touchStartX - swipeThreshold) {
    showNextImage(); // Swiped left -> Next
  }
  if (touchEndX > touchStartX + swipeThreshold) {
    showPrevImage(); // Swiped right -> Previous
  }
}
