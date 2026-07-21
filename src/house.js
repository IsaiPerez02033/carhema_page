import * as THREE from 'three';

// Helper to create hollow window frame with transparent glass
function createWindowGroup(width, height, materials) {
  const group = new THREE.Group();
  const T = 0.08; // Frame border width
  const D = 0.08; // Frame depth
  
  // Materials
  const frameMat = materials.steel;
  const glassMat = materials.glass;
  
  // 4 Frame borders
  const horizGeom = new THREE.BoxGeometry(width, T, D);
  const vertGeom = new THREE.BoxGeometry(T, height - T * 2, D);
  
  const topBar = new THREE.Mesh(horizGeom, frameMat);
  topBar.position.set(0, height / 2 - T / 2, 0);
  topBar.castShadow = true;
  group.add(topBar);
  
  const bottomBar = new THREE.Mesh(horizGeom, frameMat);
  bottomBar.position.set(0, -height / 2 + T / 2, 0);
  bottomBar.castShadow = true;
  group.add(bottomBar);
  
  const leftBar = new THREE.Mesh(vertGeom, frameMat);
  leftBar.position.set(-width / 2 + T / 2, 0, 0);
  leftBar.castShadow = true;
  group.add(leftBar);
  
  const rightBar = new THREE.Mesh(vertGeom, frameMat);
  rightBar.position.set(width / 2 - T / 2, 0, 0);
  rightBar.castShadow = true;
  group.add(rightBar);
  
  // Glass plane in the middle
  const glassGeom = new THREE.BoxGeometry(width - T * 2, height - T * 2, 0.03);
  const glassMesh = new THREE.Mesh(glassGeom, glassMat);
  glassMesh.position.set(0, 0, 0);
  glassMesh.receiveShadow = true;
  group.add(glassMesh);
  
  return group;
}

// Procedural texture for animated pool water
function createWaterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  
  // Base water gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#1a5f7a');
  grad.addColorStop(1, '#57c5b6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  
  // Wave pattern
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 3;
  ctx.shadowColor = '#002b5b';
  ctx.shadowBlur = 8;
  
  // Draw wavy lines
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    const y = i * 36 - 16;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(64, y - 25, 128, y + 25, 192, y - 25, 256, y);
    ctx.stroke();
    
    ctx.beginPath();
    const y2 = i * 36 - 16;
    ctx.moveTo(0, y2 + 18);
    ctx.bezierCurveTo(64, y2 + 43, 128, y2 - 7, 192, y2 + 43, 256, y2 + 18);
    ctx.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  return texture;
}

// Procedural texture generators for premium materials
function createConcreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base concrete color
  ctx.fillStyle = '#b8bac0';
  ctx.fillRect(0, 0, 512, 512);

  // Noise/Granularity
  const imgData = ctx.getImageData(0, 0, 512, 512);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 18;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i+1] = Math.min(255, Math.max(0, data[i+1] + noise));
    data[i+2] = Math.min(255, Math.max(0, data[i+2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  // Concrete board lines (simulating enduelado/wooden molds)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.lineWidth = 2;
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Tie rod holes (typical in brutalist concrete architecture)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let x = 64; x < 512; x += 128) {
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base wood color (teak/oak tone)
  ctx.fillStyle = '#8f684a';
  ctx.fillRect(0, 0, 512, 512);

  // Grain lines
  ctx.fillStyle = 'rgba(65, 41, 22, 0.35)';
  for (let i = 0; i < 300; i++) {
    const y = Math.random() * 512;
    const h = Math.random() * 3 + 1;
    ctx.fillRect(0, y, 512, h);
  }

  // Plank lines
  ctx.strokeStyle = 'rgba(40, 25, 12, 0.5)';
  ctx.lineWidth = 1.5;
  for (let x = 64; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, 512, 512);
  
  // Draw multiple overlapping soft circles to build a fluffy organic cloud shape
  const puffs = [
    { x: 256, y: 256, r: 120 },
    { x: 190, y: 270, r: 90 },
    { x: 322, y: 260, r: 100 },
    { x: 150, y: 290, r: 70 },
    { x: 362, y: 280, r: 85 },
    { x: 256, y: 200, r: 95 },
    { x: 210, y: 220, r: 80 },
    { x: 300, y: 215, r: 85 }
  ];
  
  puffs.forEach(puff => {
    const grad = ctx.createRadialGradient(
      puff.x, puff.y, puff.r * 0.1,
      puff.x, puff.y, puff.r
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.7)');
    grad.addColorStop(0.5, 'rgba(240, 248, 255, 0.3)');
    grad.addColorStop(0.8, 'rgba(245, 250, 255, 0.08)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
    ctx.fill();
  });
  
  return new THREE.CanvasTexture(canvas);
}

export class House {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Load procedural textures
    this.concreteTex = createConcreteTexture();
    this.woodTex = createWoodTexture();
    this.cloudTex = createCloudTexture();
    this.waterTex = createWaterTexture();

    // Prepare Materials
    this.materials = {
      blueprintGrid: new THREE.LineBasicMaterial({ color: 0x0044ff, transparent: true, opacity: 0.85, fog: false }),
      blueprintLine: new THREE.LineBasicMaterial({ color: 0x00aaff, transparent: true, opacity: 0.75, fog: false }),
      rebar: new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.15, transparent: true, opacity: 0.8 }),
      concrete: new THREE.MeshStandardMaterial({
        map: this.concreteTex,
        roughness: 0.85,
        metalness: 0.1,
        transparent: true,
        opacity: 0.0 // Start transparent, fades in
      }),
      concreteFloor: new THREE.MeshStandardMaterial({
        color: 0xa8abb4,
        roughness: 0.7,
        metalness: 0.1,
        transparent: true,
        opacity: 0.0
      }),
      steel: new THREE.MeshStandardMaterial({
        color: 0x18191b,
        roughness: 0.3,
        metalness: 0.9,
        transparent: true,
        opacity: 0.0
      }),
      wood: new THREE.MeshStandardMaterial({
        map: this.woodTex,
        roughness: 0.45,
        metalness: 0.05,
        transparent: true,
        opacity: 0.0
      }),
      glass: new THREE.MeshStandardMaterial({
        color: 0x77bbee, // Vibrant architectural blue glass tone
        transparent: true,
        opacity: 0.0,
        roughness: 0.1,
        metalness: 0.0 // Non-metallic to completely prevent reflecting the black void
      }),
      // Realistically Routed Systems (White, Green, Yellow, Red, Black)
      pipeWhite: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0 }),
      pipeGreen: new THREE.MeshBasicMaterial({ color: 0x00cc44, transparent: true, opacity: 0.0 }),
      pipeYellow: new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.0 }),
      pipeRed: new THREE.MeshBasicMaterial({ color: 0xff2200, transparent: true, opacity: 0.0 }),
      pipeBlack: new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.0 }),
      // Landscape
      grass: new THREE.MeshStandardMaterial({
        color: 0x4b8b5a,
        roughness: 0.8,
        transparent: true,
        opacity: 0.0
      }),
      water: new THREE.MeshStandardMaterial({
        color: 0x2299ee, // Deep water blue
        map: this.waterTex,
        transparent: true,
        opacity: 0.0,
        roughness: 0.1,
        metalness: 0.2
      }),
      leaf: new THREE.MeshStandardMaterial({
        color: 0x366e43,
        roughness: 0.85,
        metalness: 0.05
      }),
      smoke: new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        transparent: true,
        opacity: 0.0,
        roughness: 0.9,
        blending: THREE.NormalBlending
      })
    };

    // Sub-Groups for each phase
    this.skyGroup = new THREE.Group();
    this.blueprintGroup = new THREE.Group();
    this.foundationGroup = new THREE.Group();
    this.structureGroup = new THREE.Group();
    this.systemsGroup = new THREE.Group();
    this.facadeGroup = new THREE.Group();
    this.interiorGroup = new THREE.Group();
    this.landscapeGroup = new THREE.Group();

    this.group.add(this.skyGroup);
    this.group.add(this.blueprintGroup);
    this.group.add(this.foundationGroup);
    this.group.add(this.structureGroup);
    this.group.add(this.systemsGroup);
    this.group.add(this.facadeGroup);
    this.group.add(this.interiorGroup);
    this.group.add(this.landscapeGroup);

    // Build the house parts
    this.buildClouds();
    this.buildBlueprint();
    this.buildFoundation();
    this.buildStructure();
    this.buildSystems();
    this.buildFacade();
    this.buildInterior();
    this.buildLandscape();

    // Night Mode components
    this.currentTheme = 'dark';
    this.outdoorLights = [];
    this.outdoorBulbMaterial = null;
    this.starsMesh = null;
    this.buildStars();
    this.buildOutdoorLights();
  }

  setTheme(theme) {
    this.currentTheme = theme;
  }

  buildStars() {
    const starCount = 450;
    const starGeom = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const radius = 22 + Math.random() * 38;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.75); // mostly above horizon

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = 16 + Math.random() * 24; // height
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }

    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      transparent: true,
      opacity: 0.0,
      sizeAttenuation: true
    });

    this.starsMesh = new THREE.Points(starGeom, starMat);
    this.skyGroup.add(this.starsMesh);
  }

  buildOutdoorLights() {
    this.outdoorLights = [];
    
    this.outdoorBulbMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd180,
      emissive: 0xffaa44,
      emissiveIntensity: 0.0,
      roughness: 0.2
    });

    // Positions for 8 standing post lamps surrounding the house perimeter
    const lampPositions = [
      { x: -9.5, z: 8.5 },   // Front-Left (Pool deck transition)
      { x: 8.5, z: 8.5 },    // Front-Right (Lawn/driveway start)
      { x: -9.5, z: 1.0 },   // Left-Center (Near basketball court)
      { x: -9.5, z: -6.0 },  // Left-Back (Near house back-left corner)
      { x: 8.5, z: 1.0 },    // Right-Center (Along driveway/garden)
      { x: 8.5, z: -6.0 },   // Right-Back (Near carport/back-right corner)
      { x: -4.0, z: -9.5 },  // Back-Left (Rear lawn left)
      { x: 4.0, z: -9.5 }    // Back-Right (Rear lawn right)
    ];

    lampPositions.forEach((pos) => {
      const lampGroup = new THREE.Group();
      lampGroup.position.set(pos.x, 0, pos.z);
      this.landscapeGroup.add(lampGroup);

      // Steel Post (Thicker and taller for elegant visual weight)
      const postGeom = new THREE.CylinderGeometry(0.035, 0.035, 1.6, 12);
      const post = new THREE.Mesh(postGeom, this.materials.steel);
      post.position.y = 0.8;
      post.castShadow = true;
      post.receiveShadow = true;
      lampGroup.add(post);

      // Casing head
      const headGeom = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12);
      const head = new THREE.Mesh(headGeom, this.materials.steel);
      head.position.y = 1.62;
      head.castShadow = true;
      lampGroup.add(head);

      // Bulb light diffuser (Larger glowing glass globe)
      const bulbGeom = new THREE.SphereGeometry(0.07, 16, 16);
      const bulb = new THREE.Mesh(bulbGeom, this.outdoorBulbMaterial);
      bulb.position.y = 1.55;
      lampGroup.add(bulb);

      // Point Light source (warm glow)
      const light = new THREE.PointLight(0xffb74d, 0.0, 9.0, 1.4);
      light.position.set(0, 1.5, 0);
      lampGroup.add(light);

      this.outdoorLights.push({
        lightSource: light,
        bulbMesh: bulb,
        group: lampGroup
      });

      // Scale up inside Phase 07
      this.landscapeItems.push({
        mesh: lampGroup,
        initialScale: 0.0,
        targetScale: 1.0
      });
    });
  }

  // Procedural Clouds in the sky
  buildClouds() {
    this.clouds = [];
    const cloudMat = new THREE.MeshBasicMaterial({
      map: this.cloudTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });

    const cloudGeom = new THREE.PlaneGeometry(28, 18); // Slightly larger for better volumetric presence

    for (let i = 0; i < 20; i++) {
      const cloud = new THREE.Mesh(cloudGeom, cloudMat);
      
      const radius = 25 + Math.random() * 25; // Closer range for larger appearance
      const angle = Math.random() * Math.PI * 2;
      const baseHeight = 7.0 + Math.random() * 10.0;
      const baseScale = 0.8 + Math.random() * 1.6;
      
      cloud.position.set(
        Math.cos(angle) * radius,
        baseHeight,
        Math.sin(angle) * radius
      );
      
      // Orient cloud plane to face the center of the scene (billboard behavior)
      cloud.lookAt(new THREE.Vector3(0, 8.0, 0));
      cloud.scale.set(baseScale, baseScale, 1);
      
      // Store variables in userData for runtime animation
      cloud.userData = { baseScale, baseHeight };
      
      this.skyGroup.add(cloud);
      this.clouds.push(cloud);
    }
  }

  // Phase 01: Blueprint
  buildBlueprint() {
    // Glowing Grid helper
    const grid = new THREE.GridHelper(40, 40, 0x0055ff, 0x0033aa);
    grid.position.y = 0.01;
    // Map custom material to grid
    grid.material = this.materials.blueprintGrid;
    this.blueprintGroup.add(grid);

    // Some technical blueprints CAD drawings (draw vectors on the ground)
    const points = [];
    // Outer walls boundary outline
    points.push(new THREE.Vector3(-8, 0.02, -6));
    points.push(new THREE.Vector3(8, 0.02, -6));
    points.push(new THREE.Vector3(8, 0.02, 6));
    points.push(new THREE.Vector3(-8, 0.02, 6));
    points.push(new THREE.Vector3(-8, 0.02, -6));

    const lineGeom = new THREE.BufferGeometry().setFromPoints(points);
    const cadLines = new THREE.Line(lineGeom, this.materials.blueprintLine);
    this.blueprintGroup.add(cadLines);

    // Inner division outlines
    const pointsDiv = [];
    pointsDiv.push(new THREE.Vector3(2, 0.02, -6));
    pointsDiv.push(new THREE.Vector3(2, 0.02, 6));
    pointsDiv.push(new THREE.Vector3(-4, 0.02, 2));
    pointsDiv.push(new THREE.Vector3(8, 0.02, 2));
    
    const divGeom = new THREE.BufferGeometry().setFromPoints(pointsDiv);
    const divLines = new THREE.LineSegments(divGeom, this.materials.blueprintLine);
    this.blueprintGroup.add(divLines);
  }

  // Phase 02: Foundation
  buildFoundation() {
    this.foundationItems = [];

    // Main foundation slab
    const slabGeom = new THREE.BoxGeometry(18, 0.4, 14);
    const slab = new THREE.Mesh(slabGeom, this.materials.concreteFloor);
    slab.position.set(0, 0.2, 0);
    slab.receiveShadow = true;
    slab.castShadow = true;
    this.foundationGroup.add(slab);
    this.foundationItems.push({ mesh: slab, targetY: 0.2, scaleY: true });

    // Steel rebar grid (grows before concrete is poured)
    this.rebarGroup = new THREE.Group();
    this.foundationGroup.add(this.rebarGroup);

    // Lay out vertical column rebar wireframe cylinders
    const colCoords = [
      [-7.5, -5.5], [-7.5, 0], [-7.5, 5.5],
      [0, -5.5], [0, 5.5],
      [7.5, -5.5], [7.5, 0], [7.5, 5.5]
    ];

    this.rebarCages = [];
    colCoords.forEach(([x, z]) => {
      const cage = new THREE.Group();
      cage.position.set(x, 0.4, z);
      this.rebarGroup.add(cage);

      // 4 vertical rebar poles
      const poleGeom = new THREE.CylinderGeometry(0.03, 0.03, 3, 4);
      const poleCoords = [[-0.2, -0.2], [-0.2, 0.2], [0.2, -0.2], [0.2, 0.2]];
      poleCoords.forEach(([px, pz]) => {
        const pole = new THREE.Mesh(poleGeom, this.materials.rebar);
        pole.position.set(px, 1.5, pz);
        cage.add(pole);
      });

      // Horizontal reinforcing rings
      const ringGeom = new THREE.BoxGeometry(0.42, 0.02, 0.42);
      for (let ry = 0.3; ry < 3.0; ry += 0.4) {
        // Wireframe box ring
        const ring = new THREE.Mesh(ringGeom, this.materials.rebar);
        ring.position.set(0, ry, 0);
        cage.add(ring);
      }

      this.rebarCages.push(cage);
    });

    // Dust particle system (for concrete pouring)
    const particleCount = 200;
    const particleGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for(let i=0; i<particleCount*3; i+=3) {
      positions[i] = (Math.random() - 0.5) * 18;
      positions[i+1] = Math.random() * 0.5;
      positions[i+2] = (Math.random() - 0.5) * 14;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.dustParticles = new THREE.Points(particleGeom, new THREE.PointsMaterial({
      color: 0x888888,
      size: 0.12,
      transparent: true,
      opacity: 0.0
    }));
    this.foundationGroup.add(this.dustParticles);
  }

  // Phase 03: Structure
  buildStructure() {
    this.structureItems = [];

    // Columns (Concrete covering the rebar cages)
    const colGeom = new THREE.BoxGeometry(0.54, 3.01, 0.54);
    const colCoords = [
      [-7.5, -5.5], [-7.5, 0], [-7.5, 5.5],
      [0, -5.5], [0, 5.5],
      [7.5, -5.5], [7.5, 0], [7.5, 5.5]
    ];
    colCoords.forEach(([x, z]) => {
      const col = new THREE.Mesh(colGeom, this.materials.concrete);
      col.position.set(x, 1.895, z);
      col.castShadow = true;
      col.receiveShadow = true;
      this.structureGroup.add(col);
      this.structureItems.push({ mesh: col, initialY: -1.5, targetY: 1.895, scaleY: true });
    });

    // Main structural load-bearing concrete walls (brutalist look)
    const wallGeom1 = new THREE.BoxGeometry(0.3, 2.99, 11); // West Wall
    const wall1 = new THREE.Mesh(wallGeom1, this.materials.concrete);
    wall1.position.set(-7.5, 1.895, 0);
    wall1.castShadow = true;
    wall1.receiveShadow = true;
    this.structureGroup.add(wall1);
    this.structureItems.push({ mesh: wall1, initialY: -1.5, targetY: 1.895, scaleY: true });

    const wallGeom2 = new THREE.BoxGeometry(15, 2.99, 0.3); // North Wall
    const wall2 = new THREE.Mesh(wallGeom2, this.materials.concrete);
    wall2.position.set(0, 1.895, -5.5);
    wall2.castShadow = true;
    wall2.receiveShadow = true;
    this.structureGroup.add(wall2);
    this.structureItems.push({ mesh: wall2, initialY: -1.5, targetY: 1.895, scaleY: true });

    // Mid-level beams (connect columns)
    const beamGeomX = new THREE.BoxGeometry(15.46, 0.39, 0.48);
    const beamX1 = new THREE.Mesh(beamGeomX, this.materials.concrete);
    beamX1.position.set(0, 3.195, -5.5);
    beamX1.castShadow = true;
    this.structureGroup.add(beamX1);
    this.structureItems.push({ mesh: beamX1, initialY: 10, targetY: 3.195, drop: true });

    const beamX2 = new THREE.Mesh(beamGeomX, this.materials.concrete);
    beamX2.position.set(0, 3.195, 5.5);
    beamX2.castShadow = true;
    this.structureGroup.add(beamX2);
    this.structureItems.push({ mesh: beamX2, initialY: 10, targetY: 3.195, drop: true });

    // Ceiling slab / Upper floor plate (drops into place)
    const midSlabGeom = new THREE.BoxGeometry(16.04, 0.3, 12.04);
    const midSlab = new THREE.Mesh(midSlabGeom, this.materials.concreteFloor);
    midSlab.position.set(0, 3.405, 0);
    midSlab.castShadow = true;
    midSlab.receiveShadow = true;
    this.structureGroup.add(midSlab);
    this.structureItems.push({ mesh: midSlab, initialY: 12, targetY: 3.405, drop: true });

    // Upper level columns (smaller steel columns for minimalist facade support)
    const upperColGeom = new THREE.BoxGeometry(0.22, 2.59, 0.22);
    const upperColCoords = [
      [-6, 4.705, 4.5], [0, 4.705, 4.5], [6, 4.705, 4.5],
      [-6, 4.705, -4.5], [6, 4.705, -4.5]
    ];
    upperColCoords.forEach(([x, y, z]) => {
      const ucol = new THREE.Mesh(upperColGeom, this.materials.steel);
      ucol.position.set(x, y, z);
      ucol.castShadow = true;
      this.structureGroup.add(ucol);
      this.structureItems.push({ mesh: ucol, initialY: 1, targetY: y, scaleY: true });
    });

    // Upper concrete cantilever box walls (north and sides)
    const uWallSideGeom = new THREE.BoxGeometry(0.3, 2.59, 9.56);
    const uWallWest = new THREE.Mesh(uWallSideGeom, this.materials.concrete);
    uWallWest.position.set(-7.5, 4.705, 0);
    uWallWest.castShadow = true;
    this.structureGroup.add(uWallWest);
    this.structureItems.push({ mesh: uWallWest, initialY: 1, targetY: 4.705, scaleY: true });

    const uWallEast = new THREE.Mesh(uWallSideGeom, this.materials.concrete);
    uWallEast.position.set(7.5, 4.705, 0);
    uWallEast.castShadow = true;
    this.structureGroup.add(uWallEast);
    this.structureItems.push({ mesh: uWallEast, initialY: 1, targetY: 4.705, scaleY: true });

    // Roof Slab
    const roofSlabGeom = new THREE.BoxGeometry(16.04, 0.3, 10.04);
    const roofSlab = new THREE.Mesh(roofSlabGeom, this.materials.concreteFloor);
    roofSlab.position.set(0, 6.01, 0);
    roofSlab.castShadow = true;
    this.structureGroup.add(roofSlab);
    this.structureItems.push({ mesh: roofSlab, initialY: 16, targetY: 6.01, drop: true });
  }

  // Phase 04: Hidden Systems (pipes, conduits, and wirings running inside walls)
  buildSystems() {
    this.systemsPipes = [];

    // Helper function to create a straight-segmented pipeline running inside walls
    const addPipe = (pointsArray, material, radius = 0.04) => {
      const curvePath = new THREE.CurvePath();
      for (let i = 0; i < pointsArray.length - 1; i++) {
        const p1 = new THREE.Vector3(...pointsArray[i]);
        const p2 = new THREE.Vector3(...pointsArray[i+1]);
        curvePath.add(new THREE.LineCurve3(p1, p2));
      }
      const pipeGeom = new THREE.TubeGeometry(curvePath, 64, radius, 8, false);
      const pipeMesh = new THREE.Mesh(pipeGeom, material);
      pipeMesh.castShadow = true;
      this.systemsGroup.add(pipeMesh);
      this.systemsPipes.push(pipeMesh);
    };

    // White System: Fiber Optics / Telecom (installed inside the West wall)
    addPipe([[-7.5, 0.4, -5.5], [-7.5, 1.2, -5.5], [-7.5, 1.2, 5.5], [-7.5, 3.2, 5.5]], this.materials.pipeWhite, 0.035);

    // Green System: Plumbing / Water Supply (installed inside the North and West walls)
    addPipe([[-7.5, 0.4, -5.5], [-7.5, 1.9, -5.5], [7.5, 1.9, -5.5], [7.5, 3.2, -5.5]], this.materials.pipeGreen, 0.05);

    // Yellow System: Electrical Conduit (installed inside the North and West walls)
    addPipe([[0.0, 0.4, -5.5], [0.0, 2.4, -5.5], [-7.5, 2.4, -5.5], [-7.5, 0.4, -5.5]], this.materials.pipeYellow, 0.045);

    // Red System: Fire Protection / Heating (installed inside the North wall and East column)
    addPipe([[0.0, 0.4, -5.5], [0.0, 1.5, -5.5], [7.5, 1.5, -5.5], [7.5, 0.4, -5.5]], this.materials.pipeRed, 0.055);

    // Black System: Sanitary Drainage (large vertical stack pipes inside columns)
    addPipe([[7.5, 0.4, -5.5], [7.5, 3.3, -5.5]], this.materials.pipeBlack, 0.08);
    addPipe([[-7.5, 0.4, 0.0], [-7.5, 3.3, 0.0]], this.materials.pipeBlack, 0.08);
  }

  // Phase 05: Facade (Window sliding, steel frames, wood finishes)
  buildFacade() {
    this.facadeItems = [];

    // Large glass facade panel groups (Ground Floor - sliding in)
    const win1 = createWindowGroup(7.2, 2.8, this.materials);
    win1.position.set(-3.7, 1.8, 5.3);
    this.facadeGroup.add(win1);
    this.facadeItems.push({ mesh: win1, initialX: -15, targetX: -3.7, slide: true });

    const win2 = createWindowGroup(7.2, 2.8, this.materials);
    win2.position.set(3.7, 1.8, 5.3);
    this.facadeGroup.add(win2);
    this.facadeItems.push({ mesh: win2, initialX: 15, targetX: 3.7, slide: true });

    // Upper level glass facade panel groups (sliding from sides in X to fit column bays)
    const winU1 = createWindowGroup(5.7, 2.4, this.materials);
    winU1.position.set(-2.85, 4.705, 4.3);
    this.facadeGroup.add(winU1);
    this.facadeItems.push({ mesh: winU1, initialX: -15, targetX: -2.85, slide: true });

    const winU2 = createWindowGroup(5.7, 2.4, this.materials);
    winU2.position.set(2.85, 4.705, 4.3);
    this.facadeGroup.add(winU2);
    this.facadeItems.push({ mesh: winU2, initialX: 15, targetX: 2.85, slide: true });

    // East side pool facade (Ground Floor - sliding in along Z axis)
    const winEast = createWindowGroup(10.6, 2.8, this.materials);
    winEast.rotation.y = Math.PI / 2; // Rotate to align along the Z axis (facing the pool)
    winEast.position.set(7.23, 1.8, 0);
    this.facadeGroup.add(winEast);
    this.facadeItems.push({ mesh: winEast, initialZ: -15, targetZ: 0, slideZ: true });

    // Wood siding panels on parts of the exterior walls (warm brutalist accent)
    const woodSlabGeom = new THREE.BoxGeometry(0.05, 2.58, 3.96);
    const woodPanelWest = new THREE.Mesh(woodSlabGeom, this.materials.wood);
    woodPanelWest.position.set(-7.675, 4.705, 0);
    this.facadeGroup.add(woodPanelWest);
    this.facadeItems.push({ mesh: woodPanelWest, initialY: 10, targetY: 4.705, drop: true });

    const woodPanelEast = new THREE.Mesh(woodSlabGeom, this.materials.wood);
    woodPanelEast.position.set(7.675, 4.705, 0);
    this.facadeGroup.add(woodPanelEast);
    this.facadeItems.push({ mesh: woodPanelEast, initialY: 10, targetY: 4.705, drop: true });
  }

  // Phase 06: Interior Design (Flooring, kitchen counter, lighting, furniture)
  buildInterior() {
    this.interiorItems = [];

    // Wood floor deck overlay
    const floorDeckGeom = new THREE.BoxGeometry(15.6, 0.02, 11.6);
    const floorDeck = new THREE.Mesh(floorDeckGeom, this.materials.wood);
    floorDeck.position.set(0, 0.41, 0);
    floorDeck.receiveShadow = true;
    this.interiorGroup.add(floorDeck);
    this.interiorItems.push({ mesh: floorDeck, scaleZ: true });

    // Minimalist marble kitchen island
    const kitchenIslandGroup = new THREE.Group();
    kitchenIslandGroup.position.set(4, 0.9, -2);
    this.interiorGroup.add(kitchenIslandGroup);

    const islandBaseGeom = new THREE.BoxGeometry(3.0, 1.0, 0.9);
    const islandBase = new THREE.Mesh(islandBaseGeom, new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.1,
      metalness: 0.1
    }));
    islandBase.castShadow = true;
    kitchenIslandGroup.add(islandBase);

    // Marble countertop top
    const counterTopGeom = new THREE.BoxGeometry(3.1, 0.1, 0.95);
    const counterTop = new THREE.Mesh(counterTopGeom, new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      roughness: 0.2
    }));
    counterTop.position.set(0, 0.55, 0);
    counterTop.castShadow = true;
    kitchenIslandGroup.add(counterTop);

    // 3 Stools for the kitchen island (pop-in together with it)
    const stoolSeatGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12);
    const stoolSeatMat = new THREE.MeshStandardMaterial({ color: 0x2b1e15, roughness: 0.6 }); // dark wood
    const stoolLegGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6);
    const stoolOffsets = [-0.8, 0.0, 0.8];
    stoolOffsets.forEach((ox) => {
      const stool = new THREE.Group();
      stool.position.set(ox, -0.22, 0.65); // sits on floor relative to island group

      const seat = new THREE.Mesh(stoolSeatGeom, stoolSeatMat);
      seat.position.y = 0.3;
      seat.castShadow = true;
      stool.add(seat);

      // Stool legs
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Mesh(stoolLegGeom, this.materials.steel);
        const angle = (i * Math.PI * 2) / 3;
        leg.position.set(Math.cos(angle) * 0.12, 0.0, Math.sin(angle) * 0.12);
        leg.rotation.x = Math.sin(angle) * 0.12;
        leg.rotation.z = -Math.cos(angle) * 0.12;
        leg.castShadow = true;
        stool.add(leg);
      }
      kitchenIslandGroup.add(stool);
    });

    this.interiorItems.push({ mesh: kitchenIslandGroup, popIn: true });

    // Minimalist Living Room Sofa
    this.sofaGroup = new THREE.Group();
    this.sofaGroup.position.set(-3.0, 0.7, -1.0);
    this.interiorGroup.add(this.sofaGroup);

    // Sofa base
    const baseGeom = new THREE.BoxGeometry(3.6, 0.3, 1.6);
    const base = new THREE.Mesh(baseGeom, new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 }));
    base.castShadow = true;
    this.sofaGroup.add(base);

    // Cushions
    const seatGeom = new THREE.BoxGeometry(3.4, 0.3, 1.4);
    const seat = new THREE.Mesh(seatGeom, new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.9 }));
    seat.position.set(0, 0.25, 0.05);
    seat.castShadow = true;
    this.sofaGroup.add(seat);

    // Sofa backrest
    const backGeom = new THREE.BoxGeometry(3.6, 0.7, 0.3);
    const back = new THREE.Mesh(backGeom, new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 }));
    back.position.set(0, 0.45, -0.65);
    back.castShadow = true;
    this.sofaGroup.add(back);
    this.interiorItems.push({ mesh: this.sofaGroup, popIn: true });

    // Minimalist Brutalist Dining Table (sits on ground floor)
    const diningTableGroup = new THREE.Group();
    diningTableGroup.position.set(0.2, 0.41, 2.0);
    this.interiorGroup.add(diningTableGroup);

    // Table Top (wood)
    const tableTopGeom = new THREE.BoxGeometry(2.4, 0.06, 1.0);
    const tableTop = new THREE.Mesh(tableTopGeom, this.materials.wood);
    tableTop.position.y = 0.72;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    diningTableGroup.add(tableTop);

    // Table Legs (concrete pillars)
    const tableLegGeom = new THREE.BoxGeometry(0.2, 0.69, 0.8);
    const legL = new THREE.Mesh(tableLegGeom, this.materials.concrete);
    legL.position.set(-0.9, 0.345, 0);
    legL.castShadow = true;
    diningTableGroup.add(legL);

    const legR = new THREE.Mesh(tableLegGeom, this.materials.concrete);
    legR.position.set(0.9, 0.345, 0);
    legR.castShadow = true;
    diningTableGroup.add(legR);

    // 4 Chairs around table
    const chairBackGeom = new THREE.BoxGeometry(0.38, 0.38, 0.04);
    const chairSeatGeom = new THREE.BoxGeometry(0.38, 0.04, 0.38);
    const chairLegGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.42, 4);
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.7 }); // dark grey

    const chairOffsets = [
      [-0.6, -0.6, Math.PI],  // front left
      [0.6, -0.6, Math.PI],   // front right
      [-0.6, 0.6, 0],         // back left
      [0.6, 0.6, 0]           // back right
    ];

    chairOffsets.forEach(([cx, cz, rotY]) => {
      const chair = new THREE.Group();
      chair.position.set(cx, 0, cz);
      chair.rotation.y = rotY;

      const seat = new THREE.Mesh(chairSeatGeom, chairMat);
      seat.position.y = 0.42;
      seat.castShadow = true;
      chair.add(seat);

      const back = new THREE.Mesh(chairBackGeom, chairMat);
      back.position.set(0, 0.61, cz > 0 ? 0.17 : -0.17);
      back.castShadow = true;
      chair.add(back);

      // 4 legs
      for (let i = 0; i < 4; i++) {
        const leg = new THREE.Mesh(chairLegGeom, this.materials.steel);
        const lx = (i % 2 === 0 ? 0.16 : -0.16);
        const lz = (i < 2 ? 0.16 : -0.16);
        leg.position.set(lx, 0.21, lz);
        leg.castShadow = true;
        chair.add(leg);
      }
      diningTableGroup.add(chair);
    });

    this.interiorItems.push({ mesh: diningTableGroup, popIn: true });

    // Brutalist TV Credenza & Fireplace against North Wall
    const consoleGroup = new THREE.Group();
    consoleGroup.position.set(-2.0, 0.41, -4.8);
    this.interiorGroup.add(consoleGroup);

    const consoleBodyGeom = new THREE.BoxGeometry(5.0, 0.4, 0.6);
    const consoleBody = new THREE.Mesh(consoleBodyGeom, this.materials.concrete);
    consoleBody.position.y = 0.2;
    consoleBody.castShadow = true;
    consoleGroup.add(consoleBody);

    // Flat TV on the wall
    const tvFrameGeom = new THREE.BoxGeometry(2.4, 1.4, 0.05);
    const tvFrame = new THREE.Mesh(tvFrameGeom, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1 }));
    tvFrame.position.set(0, 1.3, -0.2);
    tvFrame.castShadow = true;
    consoleGroup.add(tvFrame);

    // Screen glass
    const tvScreenGeom = new THREE.BoxGeometry(2.36, 1.36, 0.01);
    const tvScreen = new THREE.Mesh(tvScreenGeom, new THREE.MeshStandardMaterial({ color: 0x010101, roughness: 0.05, metalness: 0.9 }));
    tvScreen.position.set(0, 1.3, -0.17);
    consoleGroup.add(tvScreen);

    this.interiorItems.push({ mesh: consoleGroup, popIn: true });

    // === Upper Floor Furniture Suite ===
    const upperSuiteGroup = new THREE.Group();
    upperSuiteGroup.position.set(0, 3.56, 0); // Upper floor slab top surface is at y=3.555 (3.405 + 0.15)
    this.interiorGroup.add(upperSuiteGroup);

    // 1. King-Size Platform Bed (Left side upper floor)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-3.5, 0, 0);

    // Wood Platform Base
    const bedBaseGeom = new THREE.BoxGeometry(2.3, 0.25, 2.3);
    const bedBase = new THREE.Mesh(bedBaseGeom, this.materials.wood);
    bedBase.position.y = 0.125;
    bedBase.castShadow = true;
    bedGroup.add(bedBase);

    // Mattress (white)
    const mattressGeom = new THREE.BoxGeometry(2.1, 0.22, 2.1);
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.95 });
    const mattress = new THREE.Mesh(mattressGeom, mattressMat);
    mattress.position.set(0.1, 0.36, 0);
    mattress.castShadow = true;
    bedGroup.add(mattress);

    // Headboard (dark wood panel)
    const headboardGeom = new THREE.BoxGeometry(0.1, 1.0, 2.5);
    const headboard = new THREE.Mesh(headboardGeom, new THREE.MeshStandardMaterial({ color: 0x1d130e, roughness: 0.7 }));
    headboard.position.set(-1.1, 0.5, 0);
    headboard.castShadow = true;
    bedGroup.add(headboard);

    // 2 Pillows
    const pillowGeom = new THREE.BoxGeometry(0.35, 0.08, 0.7);
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    const pillow1 = new THREE.Mesh(pillowGeom, pillowMat);
    pillow1.position.set(-0.7, 0.51, -0.45);
    pillow1.rotation.y = 0.05;
    bedGroup.add(pillow1);

    const pillow2 = new THREE.Mesh(pillowGeom, pillowMat);
    pillow2.position.set(-0.7, 0.51, 0.45);
    pillow2.rotation.y = -0.05;
    bedGroup.add(pillow2);

    upperSuiteGroup.add(bedGroup);

    // 2. Study Desk Corner (Right side back upper floor)
    const studyGroup = new THREE.Group();
    studyGroup.position.set(3.5, 0, -1.8);

    // Wooden desk top
    const deskTopGeom = new THREE.BoxGeometry(1.6, 0.05, 0.8);
    const deskTop = new THREE.Mesh(deskTopGeom, this.materials.wood);
    deskTop.position.y = 0.725;
    deskTop.castShadow = true;
    studyGroup.add(deskTop);

    // Steel legs
    const deskLegGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6);
    for (let i = 0; i < 4; i++) {
      const leg = new THREE.Mesh(deskLegGeom, this.materials.steel);
      const lx = (i % 2 === 0 ? 0.7 : -0.7);
      const lz = (i < 2 ? 0.3 : -0.3);
      leg.position.set(lx, 0.35, lz);
      leg.castShadow = true;
      studyGroup.add(leg);
    }

    // Chair
    const deskChairGroup = new THREE.Group();
    deskChairGroup.position.set(0, 0, 0.5);
    const deskChairSeatGeom = new THREE.BoxGeometry(0.4, 0.04, 0.4);
    const deskChairSeat = new THREE.Mesh(deskChairSeatGeom, new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 }));
    deskChairSeat.position.y = 0.45;
    deskChairSeat.castShadow = true;
    deskChairGroup.add(deskChairSeat);

    const deskChairBackGeom = new THREE.BoxGeometry(0.4, 0.38, 0.04);
    const deskChairBack = new THREE.Mesh(deskChairBackGeom, new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 }));
    deskChairBack.position.set(0, 0.66, 0.18);
    deskChairBack.castShadow = true;
    deskChairGroup.add(deskChairBack);

    const chairLegCenterGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.43, 6);
    const chairLegCenter = new THREE.Mesh(chairLegCenterGeom, this.materials.steel);
    chairLegCenter.position.y = 0.215;
    deskChairGroup.add(chairLegCenter);
    studyGroup.add(deskChairGroup);

    upperSuiteGroup.add(studyGroup);

    // 3. Lounge Armchair and Side Table (Right side front upper floor)
    const loungeGroup = new THREE.Group();
    loungeGroup.position.set(3.5, 0, 1.8);

    // Armchair
    const armchairGeom = new THREE.BoxGeometry(0.8, 0.5, 0.8);
    const armchairMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.85 }); // light grey
    const armchair = new THREE.Mesh(armchairGeom, armchairMat);
    armchair.position.y = 0.25;
    armchair.castShadow = true;
    loungeGroup.add(armchair);

    const armchairBackGeom = new THREE.BoxGeometry(0.8, 0.5, 0.2);
    const armchairBack = new THREE.Mesh(armchairBackGeom, armchairMat);
    armchairBack.position.set(0, 0.5, 0.3);
    armchairBack.castShadow = true;
    loungeGroup.add(armchairBack);

    // Concrete side table
    const tableSideGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.4, 12);
    const tableSide = new THREE.Mesh(tableSideGeom, this.materials.concrete);
    tableSide.position.set(-0.6, 0.2, -0.2);
    loungeGroup.add(tableSide);

    upperSuiteGroup.add(loungeGroup);

    // 4. Wardrobe (Ropero) back-left corner
    const wardrobeGroup = new THREE.Group();
    wardrobeGroup.position.set(-6.5, 0, -2.2);
    
    const wardrobeFrameGeom = new THREE.BoxGeometry(1.6, 2.0, 0.6);
    const wardrobeFrame = new THREE.Mesh(wardrobeFrameGeom, this.materials.concrete);
    wardrobeFrame.position.y = 1.0;
    wardrobeFrame.castShadow = true;
    wardrobeGroup.add(wardrobeFrame);

    const doorGeom = new THREE.BoxGeometry(0.72, 1.9, 0.05);
    const door1 = new THREE.Mesh(doorGeom, this.materials.wood);
    door1.position.set(-0.37, 1.0, 0.28);
    door1.castShadow = true;
    wardrobeGroup.add(door1);

    const door2 = new THREE.Mesh(doorGeom, this.materials.wood);
    door2.position.set(0.37, 1.0, 0.28);
    door2.castShadow = true;
    wardrobeGroup.add(door2);

    upperSuiteGroup.add(wardrobeGroup);

    // 5. TV Console & Television facing the bed
    const tvUpperGroup = new THREE.Group();
    tvUpperGroup.position.set(-0.5, 0, 0); // facing the bed at x = -3.5

    const tvStandGeom = new THREE.BoxGeometry(0.4, 0.4, 1.6);
    const tvStand = new THREE.Mesh(tvStandGeom, this.materials.wood);
    tvStand.position.y = 0.2;
    tvStand.castShadow = true;
    tvUpperGroup.add(tvStand);

    const tvFrameUpperGeom = new THREE.BoxGeometry(0.04, 0.9, 1.4);
    const tvFrameUpper = new THREE.Mesh(tvFrameUpperGeom, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1 }));
    tvFrameUpper.position.set(0, 0.85, 0);
    tvFrameUpper.castShadow = true;
    tvUpperGroup.add(tvFrameUpper);

    const tvScreenUpperGeom = new THREE.BoxGeometry(0.01, 0.86, 1.36);
    const tvScreenUpper = new THREE.Mesh(tvScreenUpperGeom, new THREE.MeshStandardMaterial({ color: 0x010101, roughness: 0.05, metalness: 0.9 }));
    tvScreenUpper.position.set(0.02, 0.85, 0);
    tvUpperGroup.add(tvScreenUpper);

    const tvSupportGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6);
    const tvSupport = new THREE.Mesh(tvSupportGeom, this.materials.steel);
    tvSupport.position.set(0, 0.3, 0);
    tvSupport.castShadow = true;
    tvUpperGroup.add(tvSupport);

    upperSuiteGroup.add(tvUpperGroup);

    this.interiorItems.push({ mesh: upperSuiteGroup, popIn: true });

    // Elegant indoor spotlight light fixtures with glowing bulbs
    this.interiorLights = [];
    this.interiorBulbs = [];
    const lightCoords = [
      [-4.0, 3.2, 0.0], [0.0, 3.2, 0.0], [4.0, 3.2, -2.0], // Ground Floor
      [-4.0, 5.8, 2.0], [0.0, 5.8, 0.0], [4.0, 5.8, 2.0]  // Upper Floor
    ];
    lightCoords.forEach(([x, y, z]) => {
      // Cylinder body fixture
      const bodyGeom = new THREE.CylinderGeometry(0.1, 0.1, 0.18, 8);
      const body = new THREE.Mesh(bodyGeom, this.materials.steel);
      body.position.set(x, y - 0.09, z);
      this.interiorGroup.add(body);

      // Emissive bulb/lens disc
      const bulbGeom = new THREE.CylinderGeometry(0.09, 0.09, 0.02, 8);
      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xffd180,
        emissive: 0xffb74d,
        emissiveIntensity: 0.0,
        roughness: 0.2
      });
      const bulb = new THREE.Mesh(bulbGeom, bulbMat);
      bulb.position.set(x, y - 0.19, z);
      this.interiorGroup.add(bulb);
      this.interiorBulbs.push(bulb);

      // Warm PointLight
      const light = new THREE.PointLight(0xffb74d, 0.0, 8, 1.5);
      light.position.set(x, y - 0.3, z);
      this.interiorGroup.add(light);
      this.interiorLights.push(light);

      // Push both components to popIn list so they animate together
      this.interiorItems.push({ mesh: body, popIn: true });
      this.interiorItems.push({ mesh: bulb, popIn: true });
    });
  }

  // Phase 07: Landscape (Yard grass, pool water, trees, garden lights)
  buildLandscape() {
    this.landscapeItems = [];

    // Grass ground panel surrounding the villa
    const grassGeom = new THREE.BoxGeometry(50, 0.1, 50);
    const grass = new THREE.Mesh(grassGeom, this.materials.grass);
    grass.position.set(0, -0.05, 0);
    grass.receiveShadow = true;
    this.landscapeGroup.add(grass);
    this.landscapeItems.push({ mesh: grass, scaleY: true });

    // Paved concrete paver driveway path (Huellas de concreto) on the East Side (fully visible in front/side yard)
    const drivewayGroup = new THREE.Group();
    this.landscapeGroup.add(drivewayGroup);

    const slabGeom = new THREE.BoxGeometry(3.0, 0.03, 1.2);
    const drivewayMat = new THREE.MeshStandardMaterial({
      color: 0x5a5b60, // Brutalist grey concrete pavers
      roughness: 0.8,
      metalness: 0.1
    });

    // Run slabs from front yard (z = 14.5) down the right lawn to the side of the house
    const slabPositionsZ = [14.5, 12.5, 10.5, 8.5, 6.5, 4.5, 2.5, 0.5, -1.5, -3.5];
    slabPositionsZ.forEach(z => {
      const slab = new THREE.Mesh(slabGeom, drivewayMat);
      slab.position.set(11.5, 0.015, z); // sit on East lawn (x = 11.5) slightly above grass
      slab.castShadow = true;
      slab.receiveShadow = true;
      drivewayGroup.add(slab);
    });

    // Side parking/carport platform next to the house
    const parkingGeom = new THREE.BoxGeometry(5.0, 0.03, 4.0);
    const parkingSlab = new THREE.Mesh(parkingGeom, drivewayMat);
    parkingSlab.position.set(11.5, 0.015, -6.5);
    parkingSlab.castShadow = true;
    parkingSlab.receiveShadow = true;
    drivewayGroup.add(parkingSlab);

    this.landscapeItems.push({ mesh: drivewayGroup, initialScale: 0.0, targetScale: 1.0 });

    // Pool water & body (Front yard of the villa, parallel to the facade)
    this.poolGroup = new THREE.Group();
    this.poolGroup.position.set(2.5, 0, 11.5);
    this.landscapeGroup.add(this.poolGroup);

    // Pool deck border built of 4 wood segments to create a hollow opening
    // Left side is extended to create a large terrace next to the pool
    const deckMat = this.materials.wood;
    
    // 1. Back deck border (extended from x = -10.25 to 6.25)
    const deckBackGeom = new THREE.BoxGeometry(16.5, 0.35, 0.75);
    const deckBack = new THREE.Mesh(deckBackGeom, deckMat);
    deckBack.position.set(-2.0, 0.175, -2.875);
    deckBack.receiveShadow = true;
    deckBack.castShadow = true;
    this.poolGroup.add(deckBack);

    // 2. Front deck border (extended from x = -10.25 to 6.25)
    const deckFrontGeom = new THREE.BoxGeometry(16.5, 0.35, 0.75);
    const deckFront = new THREE.Mesh(deckFrontGeom, deckMat);
    deckFront.position.set(-2.0, 0.175, 2.875);
    deckFront.receiveShadow = true;
    deckFront.castShadow = true;
    this.poolGroup.add(deckFront);

    // 3. Left deck border (extended terrace: width 4.75 covering x = -10.25 to -5.5)
    const deckLeftGeom = new THREE.BoxGeometry(4.75, 0.35, 5.0);
    const deckLeft = new THREE.Mesh(deckLeftGeom, deckMat);
    deckLeft.position.set(-7.875, 0.175, 0);
    deckLeft.receiveShadow = true;
    deckLeft.castShadow = true;
    this.poolGroup.add(deckLeft);

    // 4. Right deck border (width 0.75 covering x = 5.5 to 6.25)
    const deckRightGeom = new THREE.BoxGeometry(0.75, 0.35, 5.0);
    const deckRight = new THREE.Mesh(deckRightGeom, deckMat);
    deckRight.position.set(5.875, 0.175, 0);
    deckRight.receiveShadow = true;
    deckRight.castShadow = true;
    this.poolGroup.add(deckRight);

    // Pool inner cavity walls (tiled walls)
    const tileMat = new THREE.MeshStandardMaterial({ color: 0x0d3e5c, roughness: 0.2 });

    // Pool bottom slab
    const poolBottomGeom = new THREE.BoxGeometry(11.0, 0.05, 5.0);
    const poolBottom = new THREE.Mesh(poolBottomGeom, tileMat);
    poolBottom.position.set(0, -0.6, 0);
    poolBottom.receiveShadow = true;
    this.poolGroup.add(poolBottom);

    // Pool side walls (back, front, left, right)
    const wallBackGeom = new THREE.BoxGeometry(11.0, 0.95, 0.05);
    const wallBack = new THREE.Mesh(wallBackGeom, tileMat);
    wallBack.position.set(0, -0.125, -2.475);
    wallBack.receiveShadow = true;
    this.poolGroup.add(wallBack);

    const wallFrontGeom = new THREE.BoxGeometry(11.0, 0.95, 0.05);
    const wallFront = new THREE.Mesh(wallFrontGeom, tileMat);
    wallFront.position.set(0, -0.125, 2.475);
    wallFront.receiveShadow = true;
    this.poolGroup.add(wallFront);

    const wallLeftGeom = new THREE.BoxGeometry(0.05, 0.95, 4.9);
    const wallLeft = new THREE.Mesh(wallLeftGeom, tileMat);
    wallLeft.position.set(-5.475, -0.125, 0);
    wallLeft.receiveShadow = true;
    this.poolGroup.add(wallLeft);

    const wallRightGeom = new THREE.BoxGeometry(0.05, 0.95, 4.9);
    const wallRight = new THREE.Mesh(wallRightGeom, tileMat);
    wallRight.position.set(5.475, -0.125, 0);
    wallRight.receiveShadow = true;
    this.poolGroup.add(wallRight);

    // Water surface plane (long along X, narrow in Z)
    const waterGeom = new THREE.PlaneGeometry(10.9, 4.9);
    this.waterMesh = new THREE.Mesh(waterGeom, this.materials.water);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.set(0, 0.15, 0);
    this.poolGroup.add(this.waterMesh);

    // Cyan Underwater PointLight
    this.poolLight = new THREE.PointLight(0x00f5ff, 0.0, 9.0, 1.4);
    this.poolLight.position.set(0, -0.2, 0);
    this.poolGroup.add(this.poolLight);

    // 2 Minimalist Lounge Chairs on the pool deck (child of poolGroup - positioned on the right side)
    const loungeChairGroup = new THREE.Group();
    loungeChairGroup.position.set(3.0, 0.35, 2.0); // on the front deck border
    this.poolGroup.add(loungeChairGroup);

    const chairFrameGeom = new THREE.BoxGeometry(1.6, 0.05, 0.6);
    const cushionGeom = new THREE.BoxGeometry(1.5, 0.04, 0.54);
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.9 }); // white fabric
    const legGeom = new THREE.BoxGeometry(0.1, 0.15, 0.56);

    const chairOffsetsX = [-0.9, 0.9];
    chairOffsetsX.forEach((cx) => {
      const singleChair = new THREE.Group();
      singleChair.position.set(cx, 0.025, 0);
      singleChair.rotation.y = Math.PI; // Face water (towards the house)

      // Frame
      const frame = new THREE.Mesh(chairFrameGeom, this.materials.wood);
      frame.castShadow = true;
      singleChair.add(frame);

      // Cushion
      const cushion = new THREE.Mesh(cushionGeom, cushionMat);
      cushion.position.y = 0.045;
      cushion.castShadow = true;
      singleChair.add(cushion);

      // Backrest tilted up
      const backrestGeom = new THREE.BoxGeometry(0.5, 0.05, 0.54);
      const backrest = new THREE.Mesh(backrestGeom, cushionMat);
      backrest.position.set(-0.5, 0.15, 0);
      backrest.rotation.z = 0.3; // tilted back
      backrest.castShadow = true;
      singleChair.add(backrest);

      // Legs
      const legL = new THREE.Mesh(legGeom, this.materials.steel);
      legL.position.set(-0.6, -0.1, 0);
      legL.castShadow = true;
      singleChair.add(legL);

      const legR = new THREE.Mesh(legGeom, this.materials.steel);
      legR.position.set(0.6, -0.1, 0);
      legR.castShadow = true;
      singleChair.add(legR);

      loungeChairGroup.add(singleChair);
    });

    // Sleek Brutalist BBQ Grill Station (Asadero) on the extended left terrace
    const bbqGroup = new THREE.Group();
    bbqGroup.position.set(-8.0, 0.35, -1.3); // Safe placement on the wood terrace
    this.poolGroup.add(bbqGroup);

    // Concrete grill counter (hollow underneath for wood logs)
    const grillCounterGeom = new THREE.BoxGeometry(1.5, 0.8, 0.75);
    const grillCounter = new THREE.Mesh(grillCounterGeom, this.materials.concrete);
    grillCounter.position.y = 0.4;
    grillCounter.castShadow = true;
    grillCounter.receiveShadow = true;
    bbqGroup.add(grillCounter);

    // Storage cavity
    const storageGeom = new THREE.BoxGeometry(1.1, 0.4, 0.7);
    const storageSpace = new THREE.Mesh(storageGeom, new THREE.MeshStandardMaterial({ color: 0x0c0d0e, roughness: 0.9 }));
    storageSpace.position.set(0, 0.2, 0.05);
    bbqGroup.add(storageSpace);

    // Logs in storage
    const logGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.4, 6);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x5a3e2b, roughness: 0.9 });
    for (let i = 0; i < 5; i++) {
      const log = new THREE.Mesh(logGeom, logMat);
      log.rotation.x = Math.PI / 2;
      log.position.set(-0.3 + i * 0.15 + (Math.random() - 0.5) * 0.05, 0.15, 0.1);
      bbqGroup.add(log);
    }

    // Grill pit
    const pitGeom = new THREE.BoxGeometry(0.8, 0.1, 0.55);
    const pit = new THREE.Mesh(pitGeom, new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.9 }));
    pit.position.set(0, 0.76, 0);
    bbqGroup.add(pit);

    // Embers (glowing red-hot coals)
    const coalsGeom = new THREE.BoxGeometry(0.76, 0.05, 0.5);
    const coals = new THREE.Mesh(coalsGeom, new THREE.MeshBasicMaterial({ color: 0xff3300 }));
    coals.position.set(0, 0.74, 0);
    bbqGroup.add(coals);

    // Steel grate mesh
    const grateGeom = new THREE.BoxGeometry(0.82, 0.01, 0.56);
    const grate = new THREE.Mesh(grateGeom, this.materials.steel);
    grate.position.set(0, 0.81, 0);
    grate.castShadow = true;
    bbqGroup.add(grate);

    // Sleek black exhaust hood / chimney
    const chimneyGeom = new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8);
    const chimney = new THREE.Mesh(chimneyGeom, this.materials.steel);
    chimney.position.set(0, 1.4, 0);
    chimney.castShadow = true;
    bbqGroup.add(chimney);

    // Spatula and tongs hanging on the side
    const toolHangerGeom = new THREE.BoxGeometry(0.02, 0.02, 0.3);
    const hanger = new THREE.Mesh(toolHangerGeom, this.materials.steel);
    hanger.position.set(0.76, 0.6, 0);
    bbqGroup.add(hanger);

    const toolGeom = new THREE.CylinderGeometry(0.01, 0.01, 0.35, 4);
    const spatula = new THREE.Mesh(toolGeom, this.materials.steel);
    spatula.position.set(0.76, 0.45, -0.08);
    bbqGroup.add(spatula);

    const tongs = new THREE.Mesh(toolGeom, this.materials.steel);
    tongs.position.set(0.76, 0.45, 0.08);
    tongs.rotation.z = 0.15;
    bbqGroup.add(tongs);

    // Create 6 smoke particles rising from the chimney
    this.smokeParticles = [];
    const smokeGeom = new THREE.SphereGeometry(0.16, 5, 5);
    for (let i = 0; i < 6; i++) {
      const particle = new THREE.Mesh(smokeGeom, this.materials.smoke);
      particle.position.set(0, 2.0, 0); // At chimney mouth
      particle.scale.set(0.1, 0.1, 0.1);
      bbqGroup.add(particle);
      
      this.smokeParticles.push({
        mesh: particle,
        age: i * (1.0 / 6),
        speedY: 0.015 + Math.random() * 0.01,
        driftX: (Math.random() - 0.5) * 0.008,
        driftZ: (Math.random() - 0.5) * 0.008
      });
    }

    // Outdoor BBQ dining table group (child of poolGroup - positioned on the extended left terrace)
    const bbqDiningGroup = new THREE.Group();
    bbqDiningGroup.position.set(-7.8, 0.35, 1.2); // Safe placement on the wood terrace
    this.poolGroup.add(bbqDiningGroup);

    // Outdoor wooden table
    const outdoorTableTopGeom = new THREE.BoxGeometry(1.3, 0.05, 0.8);
    const outdoorTableTop = new THREE.Mesh(outdoorTableTopGeom, this.materials.wood);
    outdoorTableTop.position.y = 0.7;
    outdoorTableTop.castShadow = true;
    outdoorTableTop.receiveShadow = true;
    bbqDiningGroup.add(outdoorTableTop);

    // Table legs (black steel frames)
    const outdoorLegGeom = new THREE.BoxGeometry(0.04, 0.675, 0.7);
    const outdoorLegL = new THREE.Mesh(outdoorLegGeom, this.materials.steel);
    outdoorLegL.position.set(-0.55, 0.3375, 0);
    outdoorLegL.castShadow = true;
    bbqDiningGroup.add(outdoorLegL);

    const outdoorLegR = new THREE.Mesh(outdoorLegGeom, this.materials.steel);
    outdoorLegR.position.set(0.55, 0.3375, 0);
    outdoorLegR.castShadow = true;
    bbqDiningGroup.add(outdoorLegR);

    // 4 Minimalist wooden stools around the table
    const outdoorStoolGeom = new THREE.CylinderGeometry(0.16, 0.16, 0.44, 8);
    const stoolOffsetsPP = [
      [-0.4, -0.45], [0.4, -0.45],
      [-0.4, 0.45], [0.4, 0.45]
    ];
    stoolOffsetsPP.forEach(([sx, sz]) => {
      const stool = new THREE.Mesh(outdoorStoolGeom, this.materials.wood);
      stool.position.set(sx, 0.22, sz);
      stool.castShadow = true;
      bbqDiningGroup.add(stool);
    });

    this.landscapeItems.push({ mesh: this.poolGroup, targetY: 0.0, initialY: -5, slide: true });

    // Minimalist cylinder/sphere trees (Upgraded with realistic branches and foliage clusters)
    this.trees = [];
    const treeCoords = [
      [-14.0, -12.0], [-10.0, -15.0], [10.0, -16.0], [15.0, -12.0],
      [-16.0, 12.0], [-12.0, 16.0]
    ];
    treeCoords.forEach(([x, z], index) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);
      this.landscapeGroup.add(tree);

      // Main Trunk
      const trunkGeom = new THREE.CylinderGeometry(0.12, 0.18, 4.0, 8);
      const trunk = new THREE.Mesh(trunkGeom, new THREE.MeshStandardMaterial({ color: 0x3d2719, roughness: 0.9 }));
      trunk.position.set(0, 2.0, 0);
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      // Branches
      const branchMat = new THREE.MeshStandardMaterial({ color: 0x3d2719, roughness: 0.9 });
      const branchGeom1 = new THREE.CylinderGeometry(0.06, 0.08, 1.4, 6);
      const branch1 = new THREE.Mesh(branchGeom1, branchMat);
      branch1.position.set(0.4, 2.8, 0.1);
      branch1.rotation.z = -0.6;
      branch1.castShadow = true;
      tree.add(branch1);

      const branchGeom2 = new THREE.CylinderGeometry(0.05, 0.07, 1.1, 6);
      const branch2 = new THREE.Mesh(branchGeom2, branchMat);
      branch2.position.set(-0.35, 3.2, -0.1);
      branch2.rotation.z = 0.6;
      branch2.castShadow = true;
      tree.add(branch2);

      // Foliage cluster (multiple spheres for rich volumetric layout)
      const leaves = new THREE.Group();
      leaves.position.set(0, 4.2, 0);
      tree.add(leaves);

      const leafMat = this.materials.leaf;
      const leafMesh1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 6, 6), leafMat);
      leafMesh1.castShadow = true;
      leaves.add(leafMesh1);

      const leafMesh2 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 5, 5), leafMat);
      leafMesh2.position.set(0.9, -0.4, 0.2);
      leafMesh2.castShadow = true;
      leaves.add(leafMesh2);

      const leafMesh3 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 5, 5), leafMat);
      leafMesh3.position.set(-0.8, 0.0, -0.3);
      leafMesh3.castShadow = true;
      leaves.add(leafMesh3);

      const leafMesh4 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 5, 5), leafMat);
      leafMesh4.position.set(0.0, -0.6, -0.7);
      leafMesh4.castShadow = true;
      leaves.add(leafMesh4);

      this.trees.push({ tree, trunk, leaves, initialScaleY: 0.01 });
      this.landscapeItems.push({ mesh: tree, initialScale: 0.0, targetScale: 1.0 });
    });

    // Low garden bushes and colorful flowers
    const gardenGroup = new THREE.Group();
    gardenGroup.position.set(0, 0, 0);
    this.landscapeGroup.add(gardenGroup);

    const bushGeom = new THREE.SphereGeometry(0.4, 5, 5);
    const bushMat = this.materials.leaf;

    const stemGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 4);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3a5f3d, roughness: 0.9 });
    const flowerGeom = new THREE.SphereGeometry(0.08, 5, 5);
    const flowerColors = [0xff4444, 0xffbb00, 0xff66bb, 0xffffff];

    const gardenCoords = [
      // Safe lawn positions far from the concrete floor deck and pool boundaries
      [-12.0, -8.0], [-8.0, -10.0], [0.0, -12.0], [8.0, -12.0], [12.0, -8.0], // Back lawn
      [-8.1, 11.5], [-8.1, 14.0], // Grass gap between pool deck and basketball court (shifted left to clear wood deck)
      [14.5, 11.5], [14.5, 14.0], // Right of pool deck (shifted right of East driveway)
      [-4.0, 18.0], [4.0, 18.0], // Far foreground lawn
      [8.5, -4.5], [9.0, -2.5], [9.0, 0], [9.0, 2.5], [9.0, 4.5], // Pool lawn right side (shifted 8.5 to clear parking slab corner)
      [-9.5, -4.5], [-13.5, -4.5] // West lawn
    ];

    gardenCoords.forEach(([gx, gz], idx) => {
      const cluster = new THREE.Group();
      cluster.position.set(gx, 0.05, gz);

      const b1 = new THREE.Mesh(bushGeom, bushMat);
      b1.position.set(0, 0.1, 0);
      b1.scale.set(1.0, 0.7, 1.0);
      b1.castShadow = true;
      cluster.add(b1);

      const b2 = new THREE.Mesh(bushGeom, bushMat);
      b2.position.set(0.2, 0.05, 0.1);
      b2.scale.set(0.8, 0.6, 0.8);
      b2.castShadow = true;
      cluster.add(b2);

      for (let f = 0; f < 3; f++) {
        const flower = new THREE.Group();
        const fx = -0.15 + f * 0.15 + (Math.random() - 0.5) * 0.05;
        const fz = (Math.random() - 0.5) * 0.2;
        const height = 0.25 + Math.random() * 0.15;
        flower.position.set(fx, 0, fz);

        const stem = new THREE.Mesh(stemGeom, stemMat);
        stem.scale.y = height / 0.4;
        stem.position.y = height / 2;
        stem.castShadow = true;
        flower.add(stem);

        const color = flowerColors[(idx + f) % flowerColors.length];
        const bulb = new THREE.Mesh(flowerGeom, new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
        bulb.position.y = height;
        bulb.castShadow = true;
        flower.add(bulb);

        cluster.add(flower);
      }
      gardenGroup.add(cluster);
    });

    this.landscapeItems.push({ mesh: gardenGroup, initialScale: 0.0, targetScale: 1.0 });

    // Minimalist Concrete & Wood Ping-Pong Table
    const pingPongGroup = new THREE.Group();
    pingPongGroup.position.set(-11.5, 0, -3.5);
    this.landscapeGroup.add(pingPongGroup);

    const legPPGeom = new THREE.BoxGeometry(0.2, 0.76, 1.2);
    const legPPL = new THREE.Mesh(legPPGeom, this.materials.concrete);
    legPPL.position.set(-1.0, 0.38, 0);
    legPPL.castShadow = true;
    pingPongGroup.add(legPPL);

    const legPPR = new THREE.Mesh(legPPGeom, this.materials.concrete);
    legPPR.position.set(1.0, 0.38, 0);
    legPPR.castShadow = true;
    pingPongGroup.add(legPPR);

    const tablePPGeom = new THREE.BoxGeometry(2.74, 0.05, 1.525);
    const tablePP = new THREE.Mesh(tablePPGeom, new THREE.MeshStandardMaterial({
      color: 0x0055ff,
      roughness: 0.4
    }));
    tablePP.position.y = 0.785;
    tablePP.castShadow = true;
    tablePP.receiveShadow = true;
    pingPongGroup.add(tablePP);

    const netPPGeom = new THREE.BoxGeometry(0.02, 0.15, 1.625);
    const netPP = new THREE.Mesh(netPPGeom, this.materials.steel);
    netPP.position.set(0, 0.885, 0);
    netPP.castShadow = true;
    pingPongGroup.add(netPP);

    const paddleGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12);
    const handleGeom = new THREE.BoxGeometry(0.04, 0.18, 0.02);
    const paddleMatL = new THREE.MeshStandardMaterial({ color: 0xdd2222 });
    const paddleMatR = new THREE.MeshStandardMaterial({ color: 0x111111 });

    const paddleL = new THREE.Group();
    paddleL.position.set(-0.8, 0.815, -0.3);
    paddleL.rotation.y = 0.4;
    const bodyL = new THREE.Mesh(paddleGeom, paddleMatL);
    bodyL.rotation.x = Math.PI / 2;
    paddleL.add(bodyL);
    const handleL = new THREE.Mesh(handleGeom, this.materials.wood);
    handleL.position.y = -0.16;
    paddleL.add(handleL);
    pingPongGroup.add(paddleL);

    const paddleR = new THREE.Group();
    paddleR.position.set(0.8, 0.815, 0.3);
    paddleR.rotation.y = -0.5;
    const bodyR = new THREE.Mesh(paddleGeom, paddleMatR);
    bodyR.rotation.x = Math.PI / 2;
    paddleR.add(bodyR);
    const handleR = new THREE.Mesh(handleGeom, this.materials.wood);
    handleR.position.y = -0.16;
    paddleR.add(handleR);
    pingPongGroup.add(paddleR);

    const ballGeom = new THREE.SphereGeometry(0.03, 8, 8);
    const ball = new THREE.Mesh(ballGeom, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
    ball.position.set(-0.1, 0.835, 0.1);
    pingPongGroup.add(ball);

    this.landscapeItems.push({ mesh: pingPongGroup, initialScale: 0.0, targetScale: 1.0 });

    // Basketball Half-Court
    const courtGroup = new THREE.Group();
    courtGroup.position.set(-11.5, 0, 8.0);
    this.landscapeGroup.add(courtGroup);

    const courtSlabGeom = new THREE.BoxGeometry(6.0, 0.05, 6.0);
    const courtSlab = new THREE.Mesh(courtSlabGeom, new THREE.MeshStandardMaterial({
      color: 0x4a4c50,
      roughness: 0.8,
      receiveShadow: true
    }));
    courtSlab.position.y = 0.025;
    courtSlab.receiveShadow = true;
    courtGroup.add(courtSlab);

    const lineGeomH = new THREE.BoxGeometry(5.8, 0.01, 0.05);
    const lineL = new THREE.Mesh(lineGeomH, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    lineL.position.set(0, 0.055, -2.9);
    courtGroup.add(lineL);

    const lineGeomV = new THREE.BoxGeometry(0.05, 0.01, 5.8);
    const lineV = new THREE.Mesh(lineGeomV, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    lineV.position.set(-2.9, 0.055, 0);
    courtGroup.add(lineV);

    const postGeom = new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8);
    const post = new THREE.Mesh(postGeom, this.materials.steel);
    post.position.set(-2.8, 1.6, 0);
    post.castShadow = true;
    courtGroup.add(post);

    const armGeom = new THREE.BoxGeometry(0.6, 0.06, 0.06);
    const arm = new THREE.Mesh(armGeom, this.materials.steel);
    arm.position.set(-2.5, 3.0, 0);
    arm.castShadow = true;
    courtGroup.add(arm);

    const backboardGeom = new THREE.BoxGeometry(0.03, 0.8, 1.2);
    const backboard = new THREE.Mesh(backboardGeom, new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      transmission: 0.9,
      roughness: 0.1
    }));
    backboard.position.set(-2.2, 3.1, 0);
    backboard.castShadow = true;
    courtGroup.add(backboard);

    const rimGeom = new THREE.TorusGeometry(0.2, 0.015, 6, 16);
    const rim = new THREE.Mesh(rimGeom, new THREE.MeshBasicMaterial({ color: 0xff5500 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-2.0, 2.7, 0);
    rim.castShadow = true;
    courtGroup.add(rim);

    this.landscapeItems.push({ mesh: courtGroup, initialScale: 0.0, targetScale: 1.0 });
  }

  // Master update loop linked to global scrollProgress
  update(scrollProgress) {
    const isDark = (this.currentTheme === 'dark');
    
    // Adjust concrete and steel rebar colors to be lighter and clearer ONLY in dark mode
    if (isDark) {
      this.materials.concreteFloor.color.setHex(0xdce0e8);
      this.materials.concreteFloor.emissive.setHex(0x282a30);
      this.materials.concrete.emissive.setHex(0x22242a);
      this.materials.rebar.emissive.setHex(0x2d2d2d);
    } else {
      this.materials.concreteFloor.color.setHex(0xa8abb4);
      this.materials.concreteFloor.emissive.setHex(0x000000);
      this.materials.concrete.emissive.setHex(0x000000);
      this.materials.rebar.emissive.setHex(0x000000);
    }

    // Ensure hidden systems pipes are only visible during their relevant growth and fade-out phases
    this.systemsGroup.visible = (scrollProgress >= 0.38 && scrollProgress < 0.62);

    // Fade in sky clouds slowly as the construction starts (increased opacity limit)
    const cloudOpacity = Math.min(0.92, scrollProgress * 3.0);
    if (this.clouds) {
      this.clouds.forEach(cloud => {
        cloud.material.opacity = cloudOpacity;
      });
    }

    // Phase 01: Blueprint (0.00 – 0.12)
    // Blueprint lines are visible at the start and fade out slowly
    const p1 = Math.max(0, Math.min(1, scrollProgress / 0.12));
    this.materials.blueprintGrid.opacity = 0.8 * (1.0 - p1 * 0.95);
    this.materials.blueprintLine.opacity = 0.6 * (1.0 - p1 * 0.95);

    // Phase 02: Foundation (0.12 – 0.25)
    const p2 = Math.max(0, Math.min(1, (scrollProgress - 0.12) / 0.13));
    this.materials.concreteFloor.opacity = Math.max(0, Math.min(1, p2 * 1.5));
    
    // Animate foundation rebar cages
    this.rebarCages.forEach((cage) => {
      // Rebars grow in height
      const growth = Math.min(1.0, p2 * 2.0);
      cage.scale.y = growth;
      cage.visible = growth > 0.01;
      
      // Rebars fade out as concrete pours
      const concretePour = Math.max(0.0, (p2 - 0.5) * 2.0);
      cage.children.forEach(child => {
        child.material.opacity = 0.8 * (1.0 - concretePour);
      });
    });

    // Concrete footings scaling
    this.foundationItems.forEach(item => {
      const growth = Math.min(1.0, p2 * 1.8);
      item.mesh.scale.y = growth || 0.001;
      item.mesh.visible = growth > 0.001;
      item.mesh.material.opacity = p2;
    });

    // Dust particles activation
    if (p2 > 0.05 && p2 < 0.95) {
      this.dustParticles.visible = true;
      this.dustParticles.material.opacity = Math.sin(p2 * Math.PI) * 0.4;
      const pos = this.dustParticles.geometry.attributes.position.array;
      for (let i = 1; i < pos.length; i += 3) {
        // Move particles upwards slightly
        pos[i] += 0.015;
        if (pos[i] > 1.5) pos[i] = 0.1;
      }
      this.dustParticles.geometry.attributes.position.needsUpdate = true;
    } else {
      this.dustParticles.visible = false;
    }

    // Phase 03: Structure (0.25 – 0.38)
    const p3 = Math.max(0, Math.min(1, (scrollProgress - 0.25) / 0.13));
    this.materials.concrete.opacity = Math.max(0, Math.min(1, p3 * 1.5));
    this.materials.steel.opacity = Math.max(0, Math.min(1, p3 * 1.5));

    this.structureItems.forEach(item => {
      if (item.scaleY) {
        // Extrude columns
        const growth = Math.min(1.0, p3 * 1.3);
        item.mesh.scale.y = growth || 0.001;
        item.mesh.position.y = item.targetY - (1.0 - growth) * 1.5;
        item.mesh.visible = p3 > 0.01;
      } else if (item.drop) {
        // Drop ceiling slabs and beams
        const progress = Math.max(0, Math.min(1, (p3 - 0.3) * 1.4));
        const currentY = item.initialY - (item.initialY - item.targetY) * progress;
        item.mesh.position.y = currentY;
        item.mesh.visible = p3 > 0.01;
      }
    });

    // Phase 04: Hidden Systems (0.38 – 0.50)
    const p4 = Math.max(0, Math.min(1, (scrollProgress - 0.38) / 0.12));
    
    // Toggle transparency on concrete structures to show hidden systems
    if (p4 > 0.05) {
      // Fade concrete structure down to semi-transparent glass-like look
      const fade = Math.min(1.0, p4 * 2.0);
      this.materials.concrete.opacity = 1.0 - fade * 0.85; // ends at 0.15
      this.materials.concreteFloor.opacity = 1.0 - fade * 0.85;
      
      // Make system pipe materials glow
      this.materials.pipeWhite.opacity = p4;
      this.materials.pipeGreen.opacity = p4;
      this.materials.pipeYellow.opacity = p4;
      this.materials.pipeRed.opacity = p4;
      this.materials.pipeBlack.opacity = p4 * 0.95;

      // Animate growth of pipes along their local Z scale
      this.systemsPipes.forEach((pipe, index) => {
        const delay = index * 0.1;
        const growth = Math.max(0, Math.min(1.0, (p4 - delay) * 2.0));
        pipe.scale.set(1.0, 1.0, growth || 0.001);
        pipe.visible = growth > 0.001;
      });
    } else {
      // Revert back
      this.materials.concrete.opacity = 1.0;
      this.materials.concreteFloor.opacity = 1.0;
      this.materials.pipeWhite.opacity = 0;
      this.materials.pipeGreen.opacity = 0;
      this.materials.pipeYellow.opacity = 0;
      this.materials.pipeRed.opacity = 0;
      this.materials.pipeBlack.opacity = 0;
      this.systemsPipes.forEach(pipe => pipe.visible = false);
    }

    // Phase 05: Exterior Facade (0.50 – 0.62)
    const p5 = Math.max(0, Math.min(1, (scrollProgress - 0.50) / 0.12));
    
    // Restore concrete structures to fully opaque
    if (p5 > 0.01) {
      const restore = Math.min(1.0, p5 * 2.0);
      this.materials.concrete.opacity = 0.15 + restore * 0.85; // restores to 1.0
      this.materials.concreteFloor.opacity = 0.15 + restore * 0.85;
      
      // Fade out systems pipes as walls become solid again
      this.materials.pipeWhite.opacity = 1.0 - restore;
      this.materials.pipeGreen.opacity = 1.0 - restore;
      this.materials.pipeYellow.opacity = 1.0 - restore;
      this.materials.pipeRed.opacity = 1.0 - restore;
      this.materials.pipeBlack.opacity = (1.0 - restore) * 0.95;
      
      // Make glass material reflective and semi-transparent (capping max opacity at 0.32)
      this.materials.glass.opacity = p5 * 0.32;
      this.materials.wood.opacity = Math.max(0, Math.min(1, p5 * 1.5));
    }

    this.facadeItems.forEach(item => {
      if (item.slide) {
        // Slide windows horizontally
        const progress = Math.max(0, Math.min(1.0, p5 * 1.3));
        item.mesh.position.x = item.initialX - (item.initialX - item.targetX) * progress;
        item.mesh.visible = p5 > 0.01;
      } else if (item.slideZ) {
        // Slide windows depth-wise
        const progress = Math.max(0, Math.min(1.0, p5 * 1.3));
        item.mesh.position.z = item.initialZ - (item.initialZ - item.targetZ) * progress;
        item.mesh.visible = p5 > 0.01;
      } else if (item.drop) {
        // Drop wood siding
        const progress = Math.max(0, Math.min(1.0, p5 * 1.5));
        item.mesh.position.y = item.initialY - (item.initialY - item.targetY) * progress;
        item.mesh.visible = p5 > 0.01;
      }
    });

    // Phase 06: Interior (0.62 – 0.75)
    const p6 = Math.max(0, Math.min(1, (scrollProgress - 0.62) / 0.13));

    this.interiorItems.forEach(item => {
      if (item.scaleZ) {
        // Floor deck rolls out
        const progress = Math.min(1.0, p6 * 1.5);
        item.mesh.scale.z = progress || 0.001;
        item.mesh.visible = p6 > 0.01;
      } else if (item.popIn) {
        // Kitchen & Sofa scale up from 0
        const progress = Math.max(0, Math.min(1.0, (p6 - 0.2) * 1.5));
        item.mesh.scale.set(progress, progress, progress);
        item.mesh.visible = progress > 0.001;
      }
    });

    // Spotlights fade in (both emissive bulb material and PointLight sources)
    this.interiorLights.forEach((light, index) => {
      const bulb = this.interiorBulbs[index];
      if (p6 > 0.1) {
        const on = Math.max(0, Math.min(1.0, (p6 - 0.3) * 1.5));
        light.intensity = on * 15.0; // spotlight intensity
        if (bulb) bulb.material.emissiveIntensity = on * 3.5;
      } else {
        light.intensity = 0.0;
        if (bulb) bulb.material.emissiveIntensity = 0.0;
      }
    });

    // Phase 07: Landscape (0.75 – 0.88)
    const p7 = Math.max(0, Math.min(1, (scrollProgress - 0.75) / 0.13));
    this.materials.grass.opacity = p7;
    this.materials.water.opacity = p7 * 0.7;
    this.materials.leaf.opacity = p7;
    this.materials.smoke.opacity = p7 * 0.22;

    this.landscapeItems.forEach(item => {
      if (item.scaleY) {
        // Grass ground plane Y scale
        item.mesh.scale.y = p7 || 0.001;
        item.mesh.visible = p7 > 0.01;
      } else if (item.slide) {
        // Pool rises/slides
        const progress = Math.min(1.0, p7 * 1.3);
        item.mesh.position.y = item.initialY - (item.initialY - item.targetY) * progress;
        item.mesh.visible = p7 > 0.01;
      } else if (item.initialScale === 0) {
        // Trees scaling up
        const progress = Math.max(0, Math.min(1.0, p7 * 1.4));
        item.mesh.scale.set(progress, progress, progress);
        item.mesh.visible = p7 > 0.01;
      }
    });

    // Update Outdoor Lights, Pool Light, and Stars based on theme and phase progress
    if (this.starsMesh) {
      if (isDark) {
        // Stars fade in after blueprint phase (0.15)
        const starsFade = Math.max(0, Math.min(1.0, (scrollProgress - 0.15) / 0.1));
        this.starsMesh.material.opacity = starsFade * 0.85;
      } else {
        this.starsMesh.material.opacity = 0.0;
      }
    }

    // Outdoor lights and pool light activation (in Phase 07 landscape)
    const lightProgress = Math.max(0, Math.min(1.0, (p7 - 0.3) * 1.5));
    if (isDark) {
      // Warm yellow post lights
      this.outdoorLights.forEach(lamp => {
        lamp.lightSource.intensity = lightProgress * 3.5;
        lamp.bulbMesh.material.emissiveIntensity = lightProgress * 4.0;
      });
      // Cyan underwater pool light
      if (this.poolLight) {
        this.poolLight.intensity = lightProgress * 8.0;
      }
    } else {
      // Turn all off in light mode
      this.outdoorLights.forEach(lamp => {
        lamp.lightSource.intensity = 0.0;
        lamp.bulbMesh.material.emissiveIntensity = 0.0;
      });
      if (this.poolLight) {
        this.poolLight.intensity = 0.0;
      }
    }

    // Ripple the pool water slightly in update loop (handled in main.js render loop via time increments)
    
    // Phase 08: Final Reveal (0.88 – 1.00)
    // Animate camera orbit and sun settings (this is handled in main.js directly based on revealProgress)

    // Dynamic material transparency toggle to prevent depth sorting bleed-through of upper furniture
    const needsConcreteTrans = (this.materials.concrete.opacity < 0.99);
    if (this.materials.concrete.transparent !== needsConcreteTrans) {
      this.materials.concrete.transparent = needsConcreteTrans;
      this.materials.concrete.needsUpdate = true;
    }

    const needsConcreteFloorTrans = (this.materials.concreteFloor.opacity < 0.99);
    if (this.materials.concreteFloor.transparent !== needsConcreteFloorTrans) {
      this.materials.concreteFloor.transparent = needsConcreteFloorTrans;
      this.materials.concreteFloor.needsUpdate = true;
    }

    const needsSteelTrans = (this.materials.steel.opacity < 0.99);
    if (this.materials.steel.transparent !== needsSteelTrans) {
      this.materials.steel.transparent = needsSteelTrans;
      this.materials.steel.needsUpdate = true;
    }

    const needsWoodTrans = (this.materials.wood.opacity < 0.99);
    if (this.materials.wood.transparent !== needsWoodTrans) {
      this.materials.wood.transparent = needsWoodTrans;
      this.materials.wood.needsUpdate = true;
    }
  }

  // Water undulating, clouds drifting, and BBQ smoke particle effects
  animateWater(time) {
    if (this.waterMesh && this.waterMesh.visible) {
      // Subtle waves using vertex deformation or rotation
      this.waterMesh.position.y = 0.15 + Math.sin(time * 2.0) * 0.015;
      
      // Flow/ripple texture coordinates continuously for water current movement
      if (this.waterTex) {
        this.waterTex.offset.x = time * 0.07;
        this.waterTex.offset.y = time * 0.05;
      }
    }

    // Drift clouds slowly over time for dynamic sky (faster, organic sway and scaling)
    if (this.clouds) {
      this.clouds.forEach((cloud, index) => {
        const baseScale = cloud.userData.baseScale || 1.0;
        const baseHeight = cloud.userData.baseHeight || 12.0;

        // 1. Horizontal wind drift (significantly faster and visible)
        const speed = 0.14 + (index % 4) * 0.06;
        cloud.position.x += speed * 0.016;
        if (cloud.position.x > 65) {
          cloud.position.x = -65;
        }

        // 2. Vertical float sway (gentle sway up/down)
        cloud.position.y = baseHeight + Math.sin(time * 0.4 + index) * 0.35;

        // 3. Fluffy morphing scale (shape shifting in wind)
        const scaleX = baseScale * (1.0 + Math.sin(time * 0.25 + index) * 0.06);
        const scaleY = baseScale * (1.0 + Math.cos(time * 0.2 + index) * 0.06);
        cloud.scale.set(scaleX, scaleY, 1.0);

        // 4. Billboard orientation
        cloud.lookAt(new THREE.Vector3(0, 8.0, 0));
      });
    }

    // Animate BBQ Smoke particles rising and drifting
    if (this.smokeParticles && this.poolGroup && this.poolGroup.position.y > -2) {
      this.smokeParticles.forEach((p) => {
        p.age += 0.012; // increment age
        if (p.age > 1.0) {
          p.age = 0.0;
          p.mesh.position.set(0, 2.0, 0); // reset to chimney mouth
          p.mesh.scale.set(0.1, 0.1, 0.1);
        }

        // Rise upwards
        p.mesh.position.y += p.speedY;
        
        // Wind drift
        p.mesh.position.x += p.driftX;
        p.mesh.position.z += p.driftZ;

        // Scale expansion as the smoke rises
        const sc = 0.1 + p.age * 2.6;
        p.mesh.scale.set(sc, sc, sc);
      });
    }
  }
}
