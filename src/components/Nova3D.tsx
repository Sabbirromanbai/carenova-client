"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Nova — real-time 3D live avatar (Three.js), built the way Meta's Muse
 * live avatar works: a real 3D character rendered every frame, not an image.
 * Fluffy cream doctor creature from primitives: merged body/head, glossy
 * eyes that blink, talking smile, pink cheeks, open white coat, stethoscope,
 * red-cross badge, waving arms, soft studio lighting + ground shadow.
 * Idle life comes from spring physics + layered sine noise (never loops):
 * breathing squash, head bob/tilt, gaze saccades + pointer follow, tricks.
 * Falls back to the doctor image if WebGL is unavailable.
 */
export default function Nova3D({
  size = 92,
  talking = false,
  follow = false,
  trick = "",
}: {
  size?: number;
  talking?: boolean;
  follow?: boolean;
  trick?: string;
}) {
  const mountRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef({ talking, trick });
  stateRef.current = { talking, trick };
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const W = Math.round(size * 1.02);
    renderer.setSize(W, size);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, W / size, 0.1, 50);
    camera.position.set(0, 0.05, 5.15);
    camera.lookAt(0, -0.05, 0);

    // Soft studio lighting like a TV avatar render.
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8b7bb8, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(2.4, 3.6, 4.2);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.radius = 6;
    key.shadow.camera.left = -2; key.shadow.camera.right = 2;
    key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc4b5fd, 1.1);
    rim.position.set(-3, 1.6, -2.4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xffe4ec, 6, 12);
    fill.position.set(-1.8, 0.4, 3.2);
    scene.add(fill);

    // Fur-like material: high roughness + sheen for the fluffy rim.
    const fur = (color: number) =>
      new THREE.MeshPhysicalMaterial({
        color, roughness: 0.96, metalness: 0,
        sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xfff1d6),
      });
    const cream = fur(0xf2e2c4);
    const faceMat = fur(0xfff4e0);
    const coatMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.72, sheen: 0.5, sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xe9e4ff),
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x171233, roughness: 0.25 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf9a8c0, roughness: 0.9, transparent: true, opacity: 0.85 });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.45 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xd7dde8, roughness: 0.25, metalness: 0.85 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });

    const nova = new THREE.Group();          // whole character (bob/spin/hop)
    const bodyG = new THREE.Group();         // breathing squash
    const headG = new THREE.Group();         // head tilt/bob pivot at neck
    headG.position.y = 0.52;
    nova.add(bodyG);
    scene.add(nova);

    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material,
      x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const sphere = (r: number) => new THREE.SphereGeometry(r, 48, 36);

    // --- Body: one merged fluffy egg (body + head like the Muse creature) ---
    add(bodyG, sphere(1), cream, 0, -0.18, 0, 0.92, 1.12, 0.8);
    add(bodyG, sphere(1), cream, 0, 0.62, 0, 0.8, 0.78, 0.72);           // head dome
    add(bodyG, sphere(1), faceMat, 0, 0.52, 0.34, 0.62, 0.56, 0.42);     // face patch
    add(bodyG, sphere(1), faceMat, 0, -0.42, 0.4, 0.55, 0.62, 0.36);     // belly patch

    // Feet
    add(bodyG, sphere(0.3), cream, -0.38, -1.24, 0.18, 1, 0.55, 1.25);
    add(bodyG, sphere(0.3), cream, 0.38, -1.24, 0.18, 1, 0.55, 1.25);

    // --- White doctor coat: two open front panels + collar + back shell ---
    const coatBack = add(bodyG, sphere(1), coatMat, 0, -0.34, -0.16, 0.98, 0.92, 0.82);
    coatBack.material = coatMat;
    // Panels are flattened, angled shells hugging the belly sides.
    const panelL = add(bodyG, sphere(1), coatMat, -0.62, -0.38, 0.34, 0.42, 0.78, 0.3);
    panelL.rotation.set(0.06, 0.5, 0.1);
    const panelR = add(bodyG, sphere(1), coatMat, 0.62, -0.38, 0.34, 0.42, 0.78, 0.3);
    panelR.rotation.set(0.06, -0.5, -0.1);
    // Lapels
    const lapelL = add(bodyG, new THREE.CapsuleGeometry(0.11, 0.5, 8, 16), coatMat, -0.4, 0.08, 0.62);
    lapelL.rotation.z = 0.5; lapelL.rotation.x = -0.15;
    const lapelR = add(bodyG, new THREE.CapsuleGeometry(0.11, 0.5, 8, 16), coatMat, 0.4, 0.08, 0.62);
    lapelR.rotation.z = -0.5; lapelR.rotation.x = -0.15;
    // Collar ring
    const collar = add(bodyG, new THREE.TorusGeometry(0.52, 0.13, 16, 40), coatMat, 0, 0.34, 0.05);
    collar.rotation.x = Math.PI / 2 - 0.35;
    // Coat pockets
    add(bodyG, new THREE.BoxGeometry(0.3, 0.24, 0.07), coatMat, -0.66, -0.72, 0.52).rotation.y = 0.45;
    add(bodyG, new THREE.BoxGeometry(0.3, 0.24, 0.07), coatMat, 0.66, -0.72, 0.52).rotation.y = -0.45;

    // Red-cross badge on left panel
    const badge = new THREE.Group();
    badge.position.set(-0.55, -0.02, 0.72);
    badge.rotation.y = 0.42;
    bodyG.add(badge);
    add(badge, new THREE.BoxGeometry(0.3, 0.3, 0.04), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
    add(badge, new THREE.BoxGeometry(0.2, 0.065, 0.03), redMat, 0, 0, 0.03);
    add(badge, new THREE.BoxGeometry(0.065, 0.2, 0.03), redMat, 0, 0, 0.03);

    // --- Arms: shoulder pivots, white sleeve + cream paw ---
    const makeArm = (side: 1 | -1) => {
      const g = new THREE.Group();
      g.position.set(side * 0.86, 0.02, 0.08);
      bodyG.add(g);
      const sleeve = add(g, new THREE.CapsuleGeometry(0.24, 0.42, 8, 20), coatMat, side * 0.1, -0.3, 0);
      sleeve.rotation.z = side * 0.35;
      add(g, sphere(0.21), cream, side * 0.24, -0.68, 0.05, 1, 1.1, 1); // paw
      g.rotation.z = side * 0.22;
      return g;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // --- Face (in head group, pivot at neck) ---
    bodyG.add(headG);
    const eyeGeo = sphere(0.105);
    const eyeL = add(headG, eyeGeo, new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.12, clearcoat: 1 }), -0.26, 0.14, 0.72);
    const eyeR = add(headG, eyeGeo, eyeL.material as THREE.Material, 0.26, 0.14, 0.72);
    const hlGeo = sphere(0.028);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const hlL = add(headG, hlGeo, hlMat, -0.23, 0.19, 0.79);
    const hlR = add(headG, hlGeo, hlMat, 0.29, 0.19, 0.79);
    hlL.castShadow = hlR.castShadow = false;
    // Cheeks
    add(headG, sphere(0.14), pinkMat, -0.42, -0.04, 0.62, 1, 0.72, 0.4);
    add(headG, sphere(0.14), pinkMat, 0.42, -0.04, 0.62, 1, 0.72, 0.4);
    // Smile: torus arc; talking swaps to an opening oval.
    const smile = add(headG, new THREE.TorusGeometry(0.13, 0.024, 10, 32, Math.PI), darkMat, 0, -0.02, 0.74);
    smile.rotation.z = Math.PI;
    smile.castShadow = false;
    const mouthOpen = add(headG, sphere(0.07),
      new THREE.MeshStandardMaterial({ color: 0x8a4a42, roughness: 0.6 }), 0, -0.09, 0.72, 0.85, 0.2, 0.4);
    mouthOpen.visible = false;
    mouthOpen.castShadow = false;

    // --- Stethoscope: tube around neck, down to chestpiece ---
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.42, 0.42, 0.42),
      new THREE.Vector3(-0.5, 0.05, 0.62),
      new THREE.Vector3(-0.28, -0.34, 0.78),
      new THREE.Vector3(0.12, -0.5, 0.82),
      new THREE.Vector3(0.42, -0.42, 0.74),
    ]);
    add(bodyG, new THREE.TubeGeometry(curve, 48, 0.045, 12), tealMat);
    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, 0.42, 0.42),
      new THREE.Vector3(0.52, 0.02, 0.6),
      new THREE.Vector3(0.42, -0.42, 0.74),
    ]);
    add(bodyG, new THREE.TubeGeometry(curve2, 32, 0.045, 12), tealMat);
    // Earpieces
    add(bodyG, sphere(0.07), silverMat, -0.42, 0.46, 0.42);
    add(bodyG, sphere(0.07), silverMat, 0.42, 0.46, 0.42);
    // Chestpiece (diaphragm)
    const chest = new THREE.Group();
    chest.position.set(0.46, -0.46, 0.78);
    chest.rotation.set(0.5, -0.4, 0);
    bodyG.add(chest);
    add(chest, new THREE.CylinderGeometry(0.16, 0.16, 0.07, 32), silverMat).rotation.x = Math.PI / 2;
    add(chest, new THREE.CylinderGeometry(0.12, 0.12, 0.03, 32), tealMat, 0, 0, 0.05).rotation.x = Math.PI / 2;

    // Ground shadow catcher
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.42;
    ground.receiveShadow = true;
    scene.add(ground);
    nova.position.y = 0.08;

    // --- Life: springs + organic noise, same engine as before, now in 3D ---
    const ch = () => ({ x: 0, v: 0 });
    const S = { bob: ch(), sway: ch(), tilt: ch(), squash: ch(), headTilt: ch(), headY: ch(), armL: ch(), armR: ch(), hop: ch(), spin: ch(), wave: ch() };
    const spring = (c: { x: number; v: number }, target: number, stiff: number, damp: number, dt: number) => {
      c.v += ((target - c.x) * stiff - c.v * damp) * dt;
      c.x += c.v * dt;
    };
    const noise = (t: number, a: number, b: number, c: number) =>
      Math.sin(t * a) * 0.55 + Math.sin(t * b + 1.7) * 0.3 + Math.sin(t * c + 4.1) * 0.15;

    let px = 0, py = 0, lastMove = 0, hasPointer = false;
    const move = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      if (!r.width) return;
      hasPointer = true; lastMove = performance.now();
      px = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      py = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
    };
    if (follow) window.addEventListener("pointermove", move, { passive: true });

    let raf = 0, prev = performance.now(), blinkAt = prev + 1600 + Math.random() * 2400, blinkT = -1;
    let gazeX = 0, gazeY = 0, gazeAt = prev + 1000, trickSeen = "";
    const t0 = prev;
    let firstFrame = true;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - prev) / 1000);
      prev = now;
      if (document.hidden) return;
      const t = (now - t0) / 1000;
      const { talking: isTalking, trick } = stateRef.current;

      if (trick && trick !== trickSeen) {
        trickSeen = trick;
        if (trick === "spin") S.spin.v += 11;
        else if (trick === "dance") { S.hop.v -= 2.6; S.tilt.v += 1.4; }
        else if (trick === "hearts" || trick === "bothpaws") { S.hop.v -= 3.4; S.wave.v += 6; }
        else if (trick === "peek") { S.tilt.v -= 1.2; S.squash.v -= 0.7; }
        else if (trick === "chase") S.spin.v += 6;
        else if (trick === "yawn") { S.squash.v += 0.8; S.headTilt.v -= 0.9; }
        else if (trick === "wink") { S.headTilt.v += 1.1; blinkT = 0; }
      }
      if (!trick) trickSeen = "";

      if (now > gazeAt) {
        gazeAt = now + 1100 + Math.random() * 2200;
        gazeX = (Math.random() * 2 - 1) * 0.8;
        gazeY = (Math.random() * 2 - 1) * 0.5;
      }
      const followFresh = follow && hasPointer && now - lastMove < 3500;
      const gx = followFresh ? px : gazeX;
      const gy = followFresh ? py : gazeY;

      const breathe = Math.sin(t * 1.9);
      const talkBob = isTalking ? Math.abs(Math.sin(t * 7.5)) * 0.05 : 0;
      spring(S.bob, Math.sin(t * 1.55) * 0.045 - talkBob + noise(t, 0.9, 2.3, 5.1) * 0.014, 42, 9, dt);
      spring(S.sway, noise(t, 0.62, 1.47, 3.9) * 0.035 + gx * 0.05, 30, 8, dt);
      spring(S.tilt, noise(t, 0.53, 1.31, 3.3) * 0.04 + gx * 0.06, 34, 8.5, dt);
      spring(S.squash, breathe * 0.018, 55, 10, dt);
      spring(S.headTilt, noise(t, 0.71, 1.83, 4.7) * 0.07 + gx * 0.12, 48, 9, dt);
      spring(S.headY, Math.sin(t * 1.9 + 0.6) * 0.02 - gy * 0.04 - (isTalking ? Math.abs(Math.sin(t * 7.5)) * 0.025 : 0), 60, 10, dt);
      spring(S.armL, Math.sin(t * 1.9 + 2.4) * 0.09 + noise(t, 1.1, 2.9, 6.3) * 0.05, 40, 7.5, dt);
      spring(S.armR, Math.sin(t * 1.9 + 0.9) * 0.09 + noise(t, 1.27, 3.1, 5.7) * 0.05, 40, 7.5, dt);
      spring(S.hop, 0, 70, 7, dt);
      spring(S.spin, 0, 10, 3.6, dt);
      spring(S.wave, 0, 26, 5, dt);

      const hopY = Math.max(0, -S.hop.x * 0.14);
      nova.position.set(S.sway.x, 0.08 + S.bob.x + hopY, 0);
      nova.rotation.set(gy * 0.05, S.spin.x + gx * 0.28, S.tilt.x);
      const sq = S.squash.x;
      bodyG.scale.set(1 + sq, 1 - sq, 1 + sq * 0.6);
      headG.rotation.set(-gy * 0.1, gx * 0.22, S.headTilt.x);
      headG.position.y = 0.52 + S.headY.x;
      const waveAmp = Math.min(1, Math.abs(S.wave.x));
      armL.rotation.z = -0.22 + S.armL.x - waveAmp * (1.9 + Math.sin(t * 14) * 0.45);
      armR.rotation.z = 0.22 - S.armR.x + waveAmp * (1.9 + Math.sin(t * 14 + 1) * 0.45);
      armL.rotation.x = Math.sin(t * 1.4) * 0.08;
      armR.rotation.x = Math.sin(t * 1.4 + 2) * 0.08;

      // Eyes: gaze shift + blink (scale Y), irregular + double-blink.
      if (blinkT < 0 && now >= blinkAt) blinkT = 0;
      let lid = 0;
      if (blinkT >= 0) {
        blinkT += dt / 0.24;
        lid = Math.sin(Math.min(1, blinkT) * Math.PI);
        if (blinkT >= 1) {
          blinkT = -1;
          blinkAt = now + (Math.random() < 0.18 ? 320 : 1900 + Math.random() * 3400);
        }
      }
      const eyeY = Math.max(0.06, 1 - lid * 0.94);
      eyeL.scale.set(1, eyeY, 1); eyeR.scale.set(1, eyeY, 1);
      eyeL.position.x = -0.26 + gx * 0.035; eyeR.position.x = 0.26 + gx * 0.035;
      eyeL.position.y = eyeR.position.y = 0.14 - gy * 0.03;
      hlL.visible = hlR.visible = lid < 0.5;
      hlL.position.x = -0.23 + gx * 0.035; hlR.position.x = 0.29 + gx * 0.035;

      // Mouth: smile at rest, syllable-rate open oval while talking.
      if (isTalking) {
        const env = 0.45 + 0.55 * Math.abs(noise(t, 2.9, 7.7, 13.1));
        const open = Math.abs(Math.sin(t * 11 + Math.sin(t * 3.7) * 2)) * env;
        smile.visible = open < 0.25;
        mouthOpen.visible = open >= 0.25;
        mouthOpen.scale.set(0.8 + open * 0.3, 0.25 + open * 0.95, 0.4);
      } else {
        smile.visible = true;
        mouthOpen.visible = false;
      }

      renderer.render(scene, camera);
      if (firstFrame) { firstFrame = false; setReady(true); }
      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      if (follow) window.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [size, follow]);

  if (failed) {
    // WebGL unavailable — same doctor image as before, never a blank hole.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/nova-doctor.webp" alt="Nova AI doctor assistant" draggable={false}
        className="pointer-events-none select-none"
        style={{ width: Math.round(size * 1.02), height: size, filter: "drop-shadow(0 8px 12px rgba(76,29,149,.35))" }} />
    );
  }
  return (
    <span className="relative inline-block shrink-0" style={{ width: Math.round(size * 1.02), height: size }} aria-hidden="true">
      {!ready && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/nova-doctor.webp" alt="" draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none" />
      )}
      <span ref={mountRef} className="block h-full w-full" style={{ opacity: ready ? 1 : 0, transition: "opacity .35s" }} />
      <span className="absolute bottom-2 right-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white">
        <span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" />
      </span>
    </span>
  );
}
