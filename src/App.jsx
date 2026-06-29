import { useEffect, useRef, useState } from "react";
import { Gauge, Pause, Play, RotateCcw } from "lucide-react";
import * as THREE from "three";

const PLANETS = [
  {
    name: "Mercury",
    fact: "Smallest planet and closest to the Sun.",
    size: 0.26,
    distance: 2.15,
    speed: 0.82,
    colors: ["#8b8580", "#d3c1a8", "#4e4a47"],
    texture: "rock",
  },
  {
    name: "Venus",
    fact: "Thick clouds trap powerful heat.",
    size: 0.38,
    distance: 3.05,
    speed: 0.62,
    colors: ["#f1d28a", "#d59b52", "#fff0bf"],
    texture: "cloud",
  },
  {
    name: "Earth",
    fact: "Liquid water covers most of its surface.",
    size: 0.42,
    distance: 4.05,
    speed: 0.49,
    colors: ["#2174c9", "#64d17a", "#e8f4ff"],
    texture: "earth",
  },
  {
    name: "Mars",
    fact: "Iron-rich dust gives it a red glow.",
    size: 0.33,
    distance: 5.05,
    speed: 0.4,
    colors: ["#b34b32", "#e08a53", "#5f261e"],
    texture: "rock",
  },
  {
    name: "Jupiter",
    fact: "The largest planet has giant storms.",
    size: 0.78,
    distance: 6.65,
    speed: 0.28,
    colors: ["#d8b283", "#a76f43", "#f5dfbd"],
    texture: "bands",
  },
  {
    name: "Saturn",
    fact: "Bright icy rings circle its equator.",
    size: 0.68,
    distance: 8.25,
    speed: 0.22,
    colors: ["#e6cb8f", "#a9864b", "#fff1bd"],
    texture: "bands",
    rings: true,
  },
  {
    name: "Uranus",
    fact: "This ice giant spins on its side.",
    size: 0.53,
    distance: 9.65,
    speed: 0.17,
    colors: ["#8bd8e8", "#c9fbff", "#4aa4b9"],
    texture: "ice",
  },
  {
    name: "Neptune",
    fact: "Fast winds sweep around its blue clouds.",
    size: 0.52,
    distance: 10.95,
    speed: 0.14,
    colors: ["#285adf", "#6aa2ff", "#102d8a"],
    texture: "ice",
  },
  {
    name: "Black Hole",
    fact: "A cosmic mystery where gravity is so strong that even light cannot escape.",
    size: 0.72,
    distance: 12.35,
    speed: 0.08,
    colors: ["#000000", "#5c00b3", "#1a0033"],
    texture: "blackhole",
  },
  {
    name: "Wormhole",
    fact: "A hypothetical tunnel in spacetime connecting two distant locations of the universe.",
    size: 0.58,
    distance: 13.85,
    speed: 0.05,
    colors: ["#00f0ff", "#005aff", "#00ff78"],
    texture: "wormhole",
  },
];

const SPEEDS = [0.75, 1, 1.5, 2.25];

function App() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [activeIndex, setActiveIndex] = useState(2);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const displayIndex = hoveredIndex ?? activeIndex;
  const activePlanet = PLANETS[displayIndex];
  const speed = SPEEDS[speedIndex];

  useEffect(() => {
    if (hoveredIndex !== null) return undefined;
    if (!isPlaying) return undefined;
    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % PLANETS.length);
    }, 3300 / speed);

    return () => window.clearInterval(interval);
  }, [hoveredIndex, isPlaying, speed]);

  const selectPlanet = (index) => {
    setActiveIndex(index);
  };

  return (
    <main className="app-shell">
      <SolarScene
        activeIndex={activeIndex}
        hoveredIndex={hoveredIndex}
        isPlaying={isPlaying}
        speed={speed}
        onHoverPlanet={setHoveredIndex}
        onSelectPlanet={selectPlanet}
      />

      <header className="topbar" aria-label="Solar system controls">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span>Solar System</span>
        </div>

        <div className="controls">
          <IconButton
            label={isPlaying ? "Pause animation" : "Play animation"}
            onClick={() => setIsPlaying((value) => !value)}
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </IconButton>

          <button
            className="icon-button speed-button"
            type="button"
            aria-label={`Change speed, currently ${speed}x`}
            data-tooltip={`Speed ${speed}x`}
            onClick={() => setSpeedIndex((index) => (index + 1) % SPEEDS.length)}
          >
            <Gauge size={18} aria-hidden="true" />
            <span>{speed}x</span>
          </button>

          <IconButton
            label="Restart from Mercury"
            onClick={() => setActiveIndex(0)}
          >
            <RotateCcw size={18} />
          </IconButton>
        </div>
      </header>

      <section className="planet-strip" aria-live="polite">
        <div>
          <p className="strip-label">{hoveredIndex === null ? "Now pointing" : "Cursor on"}</p>
          <h1>{activePlanet.name}</h1>
        </div>
        <p>{activePlanet.fact}</p>
        <div className="step-dots" aria-label={`${displayIndex + 1} of ${PLANETS.length}`}>
          {PLANETS.map((planet, index) => (
            <button
              key={planet.name}
              className={index === displayIndex ? "step-dot is-active" : "step-dot"}
              type="button"
              aria-label={`Point to ${planet.name}`}
              onClick={() => selectPlanet(index)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

function IconButton({ children, label, onClick }) {
  return (
    <button
      className="icon-button"
      type="button"
      aria-label={label}
      data-tooltip={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function SolarScene({ activeIndex, hoveredIndex, isPlaying, speed, onHoverPlanet, onSelectPlanet }) {
  const hostRef = useRef(null);
  const lineRef = useRef(null);
  const targetRef = useRef(null);
  const calloutRef = useRef(null);
  const hitboxRefs = useRef([]);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const planetRefs = useRef([]);
  const activeIndexRef = useRef(activeIndex);
  const hoveredIndexRef = useRef(hoveredIndex);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const hoverRef = useRef(onHoverPlanet);
  const selectRef = useRef(onSelectPlanet);

  const displayIndex = hoveredIndex ?? activeIndex;
  const activePlanet = PLANETS[displayIndex];

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    hoveredIndexRef.current = hoveredIndex;
  }, [hoveredIndex]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    hoverRef.current = onHoverPlanet;
  }, [onHoverPlanet]);

  useEffect(() => {
    selectRef.current = onSelectPlanet;
  }, [onSelectPlanet]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 120);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });

    renderer.setClearColor(0x03030a, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;

    const system = new THREE.Group();
    system.rotation.x = -0.08;
    scene.add(system);

    addLights(scene);
    scene.add(makeStarField(1300));
    scene.add(makeNebulaField(220));

    const sun = createSun();
    system.add(sun);

    const planetObjects = PLANETS.map((planet, index) => {
      const orbit = createOrbit(planet.distance, index);
      system.add(orbit);

      const mesh = createPlanetMesh(planet, index);
      mesh.userData.planetIndex = index;
      system.add(mesh);

      const ring = createActiveHalo(planet.size);
      ring.visible = false;
      system.add(ring);

      return {
        mesh,
        orbit,
        ring,
        angle: index * 0.78 + 0.2,
        baseScale: 1,
      };
    });
    planetRefs.current = planetObjects;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let frameId = 0;
    let lastFrameTime = performance.now() / 1000;
    let elapsed = 0;

    const updateSize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;

      if (width < 660) {
        camera.fov = 58;
        camera.position.set(0.2, 8.9, 18.8);
      } else {
        camera.fov = 47;
        camera.position.set(0.2, 7.1, 15.6);
      }

      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };

    const setPointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handlePointerMove = (event) => {
      setPointer(event);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        planetObjects.map((planet) => planet.mesh),
        false,
      );
      const nextHoveredIndex = hits.length ? hits[0].object.userData.planetIndex : -1;
      if (nextHoveredIndex !== hoveredIndexRef.current) {
        hoverRef.current(nextHoveredIndex >= 0 ? nextHoveredIndex : null);
      }
      renderer.domElement.style.cursor = (nextHoveredIndex >= 0 || hoveredIndexRef.current !== null) ? "pointer" : "grab";
    };

    const handlePointerLeave = () => {
      hoverRef.current(null);
      renderer.domElement.style.cursor = "grab";
    };

    const handleClick = () => {
      const currentHovered = hoveredIndexRef.current;
      if (currentHovered !== null && currentHovered >= 0) {
        selectRef.current(currentHovered);
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("click", handleClick);

    const animate = (frameTime = performance.now()) => {
      const currentTime = frameTime / 1000;
      const delta = Math.min(currentTime - lastFrameTime, 0.04);
      lastFrameTime = currentTime;
      elapsed += delta;
      const motion = isPlayingRef.current ? speedRef.current : 0.18;
      const active = activeIndexRef.current;

      sun.rotation.y += delta * 0.18;
      sun.children.forEach((child) => {
        if (child.isSprite) {
          child.material.rotation += delta * 0.08;
        }
      });

      // Update cursor style in animation loop to sync with DOM hover
      const isAnyHovered = hoveredIndexRef.current !== null && hoveredIndexRef.current >= 0;
      renderer.domElement.style.cursor = isAnyHovered ? "pointer" : "grab";

      planetObjects.forEach((planetObject, index) => {
        const planet = PLANETS[index];
        const isActive = index === active;
        const isHovered = hoveredIndexRef.current === index;

        // If hovered, pause orbital motion ("it will be there only")
        if (!isHovered) {
          planetObject.angle += delta * planet.speed * motion;
        }

        const x = Math.cos(planetObject.angle) * planet.distance;
        const z = Math.sin(planetObject.angle) * planet.distance * 0.66;
        const hop = isActive ? Math.max(0, Math.sin(elapsed * 4.3 * Math.max(motion, 0.7))) : 0;
        const y = isActive ? 0.2 + hop * (0.5 + planet.size * 0.45) : 0;
        
        // Scale up significantly if hovered ("increase size also")
        const scale = isHovered ? 1.35 : (isActive ? 1 + hop * 0.14 : 1);

        planetObject.mesh.position.set(x, y, z);
        planetObject.mesh.scale.setScalar(scale);

        // Spin accretion disk for the black hole or throat for the wormhole, otherwise standard planetary spin
        if (planet.texture === "blackhole") {
          const disk = planetObject.mesh.getObjectByName("accretionDisk");
          if (disk) {
            disk.rotation.z += delta * 1.2 * Math.max(motion, 0.4);
          }
        } else if (planet.texture === "wormhole") {
          const throat = planetObject.mesh.getObjectByName("wormholeThroat");
          if (throat) {
            throat.rotation.z -= delta * 1.6 * Math.max(motion, 0.4);
          }
        } else {
          planetObject.mesh.rotation.y += delta * (0.6 + planet.speed * 0.8) * Math.max(motion, 0.4);
        }

        updateHitboxPosition(
          planetObject.mesh,
          camera,
          renderer.domElement,
          hitboxRefs.current[index],
          planet,
        );

        planetObject.ring.visible = isActive;
        planetObject.ring.position.copy(planetObject.mesh.position);
        planetObject.ring.lookAt(camera.position);
        planetObject.ring.scale.setScalar(1 + hop * 0.09);

        planetObject.orbit.material.opacity = isActive ? 0.55 : 0.17;
        planetObject.orbit.material.color.set(isActive ? 0x8ff7ff : 0x5f6f90);
      });

      system.rotation.y = Math.sin(elapsed * 0.08) * 0.045;
      updateCalloutPosition(planetObjects[active]?.mesh, camera, renderer.domElement, {
        line: lineRef.current,
        target: targetRef.current,
        callout: calloutRef.current,
      });

      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", updateSize);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("click", handleClick);
      planetRefs.current = [];
      disposeScene(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="scene-wrap" aria-label="Animated 3D solar system">
      <div className="scene-host" ref={hostRef} />
      <svg className="pointer-layer" aria-hidden="true">
        <line ref={lineRef} className="pointer-line" x1="0" y1="0" x2="0" y2="0" />
      </svg>
      <div className="planet-target" ref={targetRef} aria-hidden="true" />
      {PLANETS.map((planet, index) => (
        <button
          key={planet.name}
          ref={(element) => {
            hitboxRefs.current[index] = element;
          }}
          className="planet-hitbox"
          type="button"
          aria-label={`${planet.name}: ${planet.fact}`}
          title={`${planet.name}: ${planet.fact}`}
          onClick={() => onSelectPlanet(index)}
          onFocus={() => onHoverPlanet(index)}
          onBlur={() => onHoverPlanet(null)}
          onMouseEnter={() => onHoverPlanet(index)}
          onMouseLeave={() => onHoverPlanet(null)}
          onPointerEnter={() => onHoverPlanet(index)}
          onPointerLeave={() => onHoverPlanet(null)}
        >
          <span>{planet.name}</span>
        </button>
      ))}
      <aside className="planet-callout" ref={calloutRef}>
        <span className="callout-label">Planet</span>
        <strong>{activePlanet.name}</strong>
      </aside>
    </section>
  );
}

function updateHitboxPosition(mesh, camera, canvas, hitbox, planet) {
  if (!mesh || !hitbox) return;

  const rect = canvas.getBoundingClientRect();
  const vector = new THREE.Vector3();
  mesh.getWorldPosition(vector);
  vector.project(camera);

  const x = (vector.x * 0.5 + 0.5) * rect.width;
  const y = (-vector.y * 0.5 + 0.5) * rect.height;
  const hitSize = clamp(planet.size * 84 + 22, 36, planet.rings ? 108 : 86);

  hitbox.style.width = `${hitSize}px`;
  hitbox.style.height = `${hitSize}px`;
  hitbox.style.transform = `translate3d(${x - hitSize / 2}px, ${y - hitSize / 2}px, 0)`;
  hitbox.style.display = vector.z < 1 ? "block" : "none";
}

function updateCalloutPosition(mesh, camera, canvas, elements) {
  if (!mesh || !elements.line || !elements.target || !elements.callout) return;

  const rect = canvas.getBoundingClientRect();
  const vector = new THREE.Vector3();
  mesh.getWorldPosition(vector);
  vector.project(camera);

  const x = (vector.x * 0.5 + 0.5) * rect.width;
  const y = (-vector.y * 0.5 + 0.5) * rect.height;
  const labelOffsetX = rect.width < 660 ? 34 : 76;
  const labelOffsetY = rect.width < 660 ? -64 : -78;
  const labelX = clamp(x + labelOffsetX, 18, rect.width - 156);
  const labelY = clamp(y + labelOffsetY, 84, rect.height - 190);

  elements.target.style.transform = `translate3d(${x - 13}px, ${y - 13}px, 0)`;
  elements.callout.style.transform = `translate3d(${labelX}px, ${labelY}px, 0)`;

  elements.line.setAttribute("x1", String(labelX + 7));
  elements.line.setAttribute("y1", String(labelY + 52));
  elements.line.setAttribute("x2", String(x));
  elements.line.setAttribute("y2", String(y));
}

function addLights(scene) {
  const ambient = new THREE.AmbientLight(0x94a7ff, 0.28);
  const sunLight = new THREE.PointLight(0xffd78f, 3.2, 65, 1.65);
  sunLight.position.set(0, 0, 0);
  const fill = new THREE.DirectionalLight(0x7cc8ff, 0.75);
  fill.position.set(-8, 9, 6);
  scene.add(ambient, sunLight, fill);
}

function createSun() {
  const group = new THREE.Group();
  const texture = createSunTexture();
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 64, 64),
    new THREE.MeshBasicMaterial({ map: texture, color: 0xffc66c }),
  );

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowTexture(["rgba(255,207,110,0.95)", "rgba(255,100,46,0.28)", "rgba(255,130,20,0)"]),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  glow.scale.set(5.2, 5.2, 1);

  group.add(sun, glow);
  return group;
}

function createPlanetMesh(planet, index) {
  if (planet.texture === "blackhole") {
    // Solid black event horizon sphere (uses Basic material so no light reflection/shading)
    const material = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.size, 48, 48), material);
    mesh.castShadow = true;
    mesh.receiveShadow = false; // Black holes absorb shadows rather than receiving them

    // Glowing accretion disk
    const diskGeometry = new THREE.RingGeometry(planet.size * 1.3, planet.size * 2.8, 96);
    const diskTexture = createAccretionDiskTexture();
    const diskMaterial = new THREE.MeshBasicMaterial({
      map: diskTexture,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const disk = new THREE.Mesh(diskGeometry, diskMaterial);
    disk.rotation.x = Math.PI / 2.3; // tilted
    disk.rotation.y = -0.15;
    disk.name = "accretionDisk";
    mesh.add(disk);

    // Glowing purple/orange sprite around the event horizon representing thermal glow
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture([
          "rgba(186, 73, 255, 0.45)",
          "rgba(107, 33, 220, 0.2)",
          "rgba(255, 80, 20, 0.08)",
          "rgba(0,0,0,0)"
        ]),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    glow.scale.set(planet.size * 5.5, planet.size * 5.5, 1);
    mesh.add(glow);

    return mesh;
  }

  if (planet.texture === "wormhole") {
    // Semi-transparent gateway sphere
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.size, 48, 48), material);

    // Glowing wormhole gateway throat disk
    const diskGeometry = new THREE.RingGeometry(planet.size * 0.2, planet.size * 2.4, 96);
    const diskTexture = createWormholeDiskTexture();
    const diskMaterial = new THREE.MeshBasicMaterial({
      map: diskTexture,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const throat = new THREE.Mesh(diskGeometry, diskMaterial);
    throat.rotation.x = Math.PI / 2.15; // slightly tilted
    throat.rotation.y = 0.1;
    throat.name = "wormholeThroat";
    mesh.add(throat);

    // Volumetric glow sprite for the gravitational shortcut interface
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowTexture([
          "rgba(0, 240, 255, 0.5)",
          "rgba(0, 90, 255, 0.22)",
          "rgba(0, 255, 120, 0.08)",
          "rgba(0,0,0,0)"
        ]),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    glow.scale.set(planet.size * 5.2, planet.size * 5.2, 1);
    mesh.add(glow);

    return mesh;
  }

  const texture = createPlanetTexture(planet, index);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    roughness: planet.texture === "ice" ? 0.46 : 0.78,
    metalness: 0.02,
    emissive: new THREE.Color(planet.colors[0]).multiplyScalar(0.09),
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.size, 48, 48), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  if (planet.rings) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(planet.size * 1.32, planet.size * 2.15, 96),
      new THREE.MeshBasicMaterial({
        color: 0xdcc891,
        transparent: true,
        opacity: 0.76,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = Math.PI / 2.55;
    ring.rotation.y = -0.2;
    mesh.add(ring);
  }

  return mesh;
}

function createOrbit(distance, index) {
  const curve = new THREE.EllipseCurve(0, 0, distance, distance * 0.66, 0, Math.PI * 2);
  const points = curve.getPoints(220).map((point) => new THREE.Vector3(point.x, 0, point.y));
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({
    color: 0x5f6f90,
    transparent: true,
    opacity: 0.17,
  });
  const orbit = new THREE.LineLoop(geometry, material);
  orbit.rotation.y = index % 2 ? 0.02 : -0.015;
  return orbit;
}

function createActiveHalo(size) {
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(size * 1.36, size * 1.52, 64),
    new THREE.MeshBasicMaterial({
      color: 0x8ff7ff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  return halo;
}

function makeStarField(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let index = 0; index < count; index += 1) {
    const radius = 28 + Math.random() * 48;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index * 3 + 1] = radius * Math.cos(phi) * 0.85;
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    color.setHSL(0.58 + Math.random() * 0.12, 0.35, 0.75 + Math.random() * 0.25);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    }),
  );
}

function makeNebulaField(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = -14 + Math.random() * 31;
    positions[index * 3 + 1] = -7 + Math.random() * 13;
    positions[index * 3 + 2] = -22 - Math.random() * 14;
    color.set(index % 3 === 0 ? 0x2d6fff : index % 3 === 1 ? 0x6f4dff : 0x18b4a7);
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      opacity: 0.09,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
}

function createPlanetTexture(planet, seed) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 256, 256);
  gradient.addColorStop(0, planet.colors[1]);
  gradient.addColorStop(0.52, planet.colors[0]);
  gradient.addColorStop(1, planet.colors[2]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);

  const random = seeded(seed + 3);

  if (planet.texture === "bands") {
    for (let y = 0; y < 256; y += 10 + Math.floor(random() * 10)) {
      context.fillStyle = random() > 0.5 ? withAlpha(planet.colors[1], 0.45) : withAlpha(planet.colors[2], 0.35);
      context.fillRect(0, y, 256, 4 + random() * 8);
    }
    if (planet.name === "Jupiter") {
      context.fillStyle = "rgba(140, 54, 42, 0.72)";
      context.beginPath();
      context.ellipse(184, 146, 26, 12, -0.16, 0, Math.PI * 2);
      context.fill();
    }
  }

  if (planet.texture === "earth") {
    context.fillStyle = "rgba(68, 190, 92, 0.86)";
    for (let index = 0; index < 16; index += 1) {
      const x = random() * 256;
      const y = random() * 210 + 18;
      context.beginPath();
      context.ellipse(x, y, 12 + random() * 28, 6 + random() * 22, random() * Math.PI, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "rgba(242, 249, 255, 0.88)";
    context.fillRect(0, 0, 256, 26);
    context.fillRect(0, 229, 256, 27);
  }

  if (planet.texture === "cloud" || planet.texture === "ice") {
    for (let index = 0; index < 30; index += 1) {
      context.fillStyle = withAlpha(planet.colors[index % planet.colors.length], 0.16);
      context.beginPath();
      context.ellipse(random() * 256, random() * 256, 20 + random() * 44, 5 + random() * 18, random() * Math.PI, 0, Math.PI * 2);
      context.fill();
    }
  }

  if (planet.texture === "rock") {
    for (let index = 0; index < 90; index += 1) {
      context.fillStyle = random() > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)";
      context.beginPath();
      context.arc(random() * 256, random() * 256, 1 + random() * 4, 0, Math.PI * 2);
      context.fill();
    }
  }

  const image = context.getImageData(0, 0, 256, 256);
  for (let index = 0; index < image.data.length; index += 4) {
    const noise = (random() - 0.5) * 18;
    image.data[index] = clamp(image.data[index] + noise, 0, 255);
    image.data[index + 1] = clamp(image.data[index + 1] + noise, 0, 255);
    image.data[index + 2] = clamp(image.data[index + 2] + noise, 0, 255);
  }
  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createSunTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(108, 86, 12, 128, 128, 138);
  gradient.addColorStop(0, "#fff7c7");
  gradient.addColorStop(0.28, "#ffc864");
  gradient.addColorStop(0.68, "#ff7d2d");
  gradient.addColorStop(1, "#9d2c16");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);

  for (let index = 0; index < 55; index += 1) {
    context.strokeStyle = `rgba(255, ${130 + Math.random() * 95}, 48, 0.16)`;
    context.lineWidth = 2 + Math.random() * 5;
    context.beginPath();
    context.arc(128, 128, 24 + Math.random() * 110, Math.random() * Math.PI, Math.random() * Math.PI * 2);
    context.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createGlowTexture(stops) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(128, 128, 6, 128, 128, 126);

  stops.forEach((stop, index) => {
    gradient.addColorStop(index / (stops.length - 1), stop);
  });

  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createAccretionDiskTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  
  // Accretion disk radial gradient
  const gradient = context.createRadialGradient(128, 128, 30, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");   // Super hot white inner edge
  gradient.addColorStop(0.12, "rgba(255, 140, 0, 0.95)"); // Brilliant orange glow
  gradient.addColorStop(0.35, "rgba(168, 50, 255, 0.8)"); // Glowing purple middle disk
  gradient.addColorStop(0.68, "rgba(75, 0, 130, 0.45)"); // Deep indigo outer disk
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");          // Fade out to black void
  
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  
  // Draw some orbital spiral lines to simulate matter orbiting the event horizon
  const random = seeded(42);
  for (let i = 0; i < 48; i++) {
    const radius = 35 + random() * 85;
    const startAngle = random() * Math.PI * 2;
    const endAngle = startAngle + 0.5 + random() * Math.PI;
    context.strokeStyle = `rgba(255, ${120 + Math.floor(random() * 135)}, ${180 + Math.floor(random() * 75)}, ${0.04 + random() * 0.08})`;
    context.lineWidth = 1 + random() * 2.5;
    context.beginPath();
    context.arc(128, 128, radius, startAngle, endAngle);
    context.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createWormholeDiskTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  
  // Radial gradient showing a bright central gateway fading into space colors
  const gradient = context.createRadialGradient(128, 128, 10, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");   // Gate core
  gradient.addColorStop(0.18, "rgba(0, 242, 255, 0.9)"); // Bright cyan
  gradient.addColorStop(0.45, "rgba(0, 90, 255, 0.7)");  // Cosmic blue
  gradient.addColorStop(0.75, "rgba(0, 255, 120, 0.3)"); // Emerald edge
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");          // Fade out to black void
  
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  
  // Draw spiral swirls into the center of the wormhole
  const random = seeded(88);
  for (let i = 0; i < 40; i++) {
    const radius = 20 + random() * 100;
    const startAngle = random() * Math.PI * 2;
    const endAngle = startAngle + 1.2 + random() * Math.PI;
    context.strokeStyle = `rgba(${Math.floor(random() * 50)}, 255, ${200 + Math.floor(random() * 55)}, ${0.05 + random() * 0.08})`;
    context.lineWidth = 1 + random() * 2;
    context.beginPath();
    context.arc(128, 128, radius, startAngle, endAngle);
    context.stroke();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function disposeScene(scene) {
  scene.traverse((object) => {
    if (object.geometry) {
      object.geometry.dispose();
    }

    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        Object.values(material).forEach((value) => {
          if (value?.isTexture) value.dispose();
        });
        material.dispose();
      });
    }
  });
}

function withAlpha(hex, alpha) {
  const color = new THREE.Color(hex);
  return `rgba(${Math.round(color.r * 255)}, ${Math.round(color.g * 255)}, ${Math.round(color.b * 255)}, ${alpha})`;
}

function seeded(seedValue) {
  let value = seedValue * 9301 + 49297;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default App;
