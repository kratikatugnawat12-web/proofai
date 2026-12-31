"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface SpatialUniverseCanvasProps {
  variant?: "hero" | "about";
  className?: string;
}

/**
 * Real-time Three.js WebGL 3D spatial environment:
 * - Floating liquid-chrome torus knot sculpture + wireframe shell
 * - Tilted metallic orbital rings with electric pink, cobalt, ultraviolet & acid-green lighting
 * - Floating faceted metallic satellites in parallax Z-depth
 * - 1,100+ spatial particles with mouse-responsive camera parallax & scroll drift
 */
export function SpatialUniverseCanvas({
  variant = "hero",
  className = "",
}: SpatialUniverseCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050508, 0.045);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    // Build a procedural studio reflection environment map (no external HDRI required!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x06060c);

    const stripGeo = new THREE.PlaneGeometry(14, 3);
    const strips: {
      pos: [number, number, number];
      rot: [number, number, number];
      color: number;
    }[] = [
      { pos: [0, 7, -4], rot: [Math.PI / 2.5, 0, 0], color: 0xffffff },
      { pos: [-8, 2, 2], rot: [0, Math.PI / 2.2, 0], color: 0xff1f8f },
      { pos: [8, -1, 3], rot: [0, -Math.PI / 2.2, 0], color: 0x2563ff },
      { pos: [0, -7, 2], rot: [-Math.PI / 2.4, 0, 0], color: 0x8b5cf6 },
      { pos: [4, 5, 6], rot: [0.4, -0.5, 0], color: 0xb8ff00 },
    ];
    strips.forEach((s) => {
      const m = new THREE.MeshBasicMaterial({ color: s.color, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(stripGeo, m);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      mesh.rotation.set(s.rot[0], s.rot[1], s.rot[2]);
      envScene.add(mesh);
    });
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Lighting rig: Y2K electric pink, cobalt blue, ultraviolet, acid green rim
    const ambient = new THREE.AmbientLight(0x1e1e30, 1.4);
    scene.add(ambient);

    const pinkLight = new THREE.PointLight(0xff1f8f, 48, 32);
    pinkLight.position.set(-5.5, 3.2, 5.5);
    scene.add(pinkLight);

    const cobaltLight = new THREE.PointLight(0x2563ff, 56, 36);
    cobaltLight.position.set(6.0, -2.5, 4.5);
    scene.add(cobaltLight);

    const violetLight = new THREE.PointLight(0x8b5cf6, 36, 30);
    violetLight.position.set(0.5, 6.0, -3.0);
    scene.add(violetLight);

    const acidRim = new THREE.PointLight(0xb8ff00, 14, 24);
    acidRim.position.set(-4.0, -5.0, 2.0);
    scene.add(acidRim);

    // Master sculpture group (positioned slightly right on desktop hero for asymmetric balance)
    const rootGroup = new THREE.Group();
    const isDesktop = width >= 1024;
    rootGroup.position.set(
      variant === "hero" ? (isDesktop ? 2.4 : 0.0) : (isDesktop ? 2.8 : 0.0),
      variant === "hero" ? (isDesktop ? 0.1 : 0.4) : 0.0,
      0
    );
    scene.add(rootGroup);

    // 1. Liquid-Chrome Central Sculpture
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe8edf8,
      metalness: 0.96,
      roughness: 0.11,
      envMapIntensity: 1.65,
    });
    const coreGeo =
      variant === "hero"
        ? new THREE.TorusKnotGeometry(1.55, 0.36, 180, 32, 2, 3)
        : new THREE.IcosahedronGeometry(1.75, 1);
    const coreMesh = new THREE.Mesh(coreGeo, chromeMat);
    rootGroup.add(coreMesh);

    // Wireframe outer shell catching neon edge light
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const wireGeo = new THREE.IcosahedronGeometry(2.55, 1);
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    // 2. Three Tilted Metallic Orbital Rings
    const ringMatChrome = new THREE.MeshStandardMaterial({
      color: 0xdbe4ff,
      metalness: 0.95,
      roughness: 0.16,
      envMapIntensity: 1.5,
    });
    const ringMatPink = new THREE.MeshStandardMaterial({
      color: 0xff1f8f,
      emissive: 0xff1f8f,
      emissiveIntensity: 0.65,
      metalness: 0.8,
      roughness: 0.25,
    });
    const ringMatCobalt = new THREE.MeshStandardMaterial({
      color: 0x2563ff,
      emissive: 0x2563ff,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.032, 16, 120), ringMatChrome);
    ring1.rotation.set(Math.PI / 2.7, 0.35, 0.15);
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.02, 16, 120), ringMatPink);
    ring2.rotation.set(-Math.PI / 3.2, -0.55, 0.4);
    rootGroup.add(ring2);

    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(4.05, 0.016, 16, 120), ringMatCobalt);
    ring3.rotation.set(Math.PI / 1.9, 0.8, -0.2);
    rootGroup.add(ring3);

    // 3. Floating Metallic Satellites in Spatial Depth
    const satGeoA = new THREE.OctahedronGeometry(0.28, 0);
    const satGeoB = new THREE.TetrahedronGeometry(0.22, 0);
    const satellites: {
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      speed: number;
      phase: number;
    }[] = [];

    const satConfigs: {
      pos: [number, number, number];
      geo: THREE.BufferGeometry;
      speed: number;
      phase: number;
    }[] = [
      { pos: [-5.2, 2.5, -1.8], geo: satGeoA, speed: 0.7, phase: 0.2 },
      { pos: [-3.4, -2.6, 1.4], geo: satGeoB, speed: 0.9, phase: 1.5 },
      { pos: [4.2, 3.1, -2.5], geo: satGeoA, speed: 0.6, phase: 2.7 },
      { pos: [5.4, -2.8, -1.2], geo: satGeoB, speed: 0.8, phase: 3.9 },
      { pos: [-1.2, 3.4, -3.2], geo: satGeoB, speed: 0.5, phase: 5.1 },
    ];
    satConfigs.forEach((cfg) => {
      const m = new THREE.Mesh(cfg.geo, chromeMat);
      m.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      scene.add(m);
      satellites.push({
        mesh: m,
        basePos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
        speed: cfg.speed,
        phase: cfg.phase,
      });
    });

    // 4. Spatial Star / Digital Dust Particle Field
    const particleCount = width < 768 ? 550 : 1100;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x9cb4ff),
      new THREE.Color(0xff1f8f),
      new THREE.Color(0x8b5cf6),
      new THREE.Color(0xb8ff00),
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 28;
      positions[i3 + 1] = (Math.random() - 0.5) * 18;
      positions[i3 + 2] = (Math.random() - 0.5) * 20 - 3;
      const c = palette[i % palette.length]!;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    partGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Interactive Mouse Parallax & Scroll Depth Tracking
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    let scrollY = window.scrollY || 0;

    function onPointerMove(e: PointerEvent) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }
    function onScroll() {
      scrollY = window.scrollY || 0;
    }
    function onResize() {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const desktopNow = w >= 1024;
      rootGroup.position.x = variant === "hero" ? (desktopNow ? 2.4 : 0.0) : (desktopNow ? 2.8 : 0.0);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.05;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.05;

      const scrollFactor = Math.min(scrollY / 900, 1.5);

      if (!prefersReduced) {
        coreMesh.rotation.x = t * 0.18 + scrollFactor * 0.7;
        coreMesh.rotation.y = t * 0.24 + smoothPointer.x * 0.45;
        wireMesh.rotation.x = -t * 0.09;
        wireMesh.rotation.y = -t * 0.13;

        ring1.rotation.z = t * 0.22;
        ring2.rotation.x = -Math.PI / 3.2 + Math.sin(t * 0.35) * 0.16;
        ring2.rotation.z = -t * 0.16;
        ring3.rotation.y = 0.8 + t * 0.14;

        // Subtle orbital glow motion
        pinkLight.position.x = -5.5 + Math.cos(t * 0.45) * 1.8;
        pinkLight.position.y = 3.2 + Math.sin(t * 0.45) * 1.2;
        cobaltLight.position.x = 6.0 + Math.sin(t * 0.38) * 1.6;

        satellites.forEach((s) => {
          s.mesh.position.y = s.basePos.y + Math.sin(t * s.speed + s.phase) * 0.35;
          s.mesh.rotation.x = t * s.speed * 0.5;
          s.mesh.rotation.y = t * s.speed * 0.7;
        });

        particles.rotation.y = t * 0.018 + smoothPointer.x * 0.05;
        particles.rotation.x = smoothPointer.y * 0.03;
      }

      camera.position.x = smoothPointer.x * 0.75;
      camera.position.y = smoothPointer.y * 0.5 - scrollFactor * 1.4;
      camera.position.z = 10.5 - scrollFactor * 1.2;
      camera.lookAt(0, -scrollFactor * 0.6, 0);

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);

      coreGeo.dispose();
      wireGeo.dispose();
      satGeoA.dispose();
      satGeoB.dispose();
      partGeo.dispose();
      stripGeo.dispose();
      chromeMat.dispose();
      wireMat.dispose();
      ringMatChrome.dispose();
      ringMatPink.dispose();
      ringMatCobalt.dispose();
      partMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      >
        <div className="absolute -right-24 top-1/4 h-[460px] w-[460px] rounded-full bg-[#FF1F8F]/20 blur-[120px]" />
        <div className="absolute -left-24 bottom-1/4 h-[420px] w-[420px] rounded-full bg-[#2563FF]/20 blur-[120px]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
