/* Tower Stack 3D: chunky stacking rings on three wooden poles, on a raft in a sunny bay. */
(function () {
  let k = 0.01, base, poles = [], flag, rings = new Map(), lastN = -1;
  const X = x => (x - W / 2) * k, Y = y => (baseY - y) * k;

  Shell3D.install({
    shadows: true, fov: 40,
    build(K) {
      const T = K.THREE;
      K.sky('#2f9df0', '#d8f4ff');
      const seaTex = K.canvasTex(256, 256, g => { g.fillStyle = '#1f9fd0'; g.fillRect(0, 0, 256, 256); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(10,80,150,.22)'; g.lineWidth = 3; const x = (i * 83) % 256, y = (i * 47) % 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 7, x + 28, y); g.quadraticCurveTo(x + 42, y + 7, x + 56, y); g.stroke(); } });
      seaTex.wrapS = seaTex.wrapT = T.RepeatWrapping; seaTex.repeat.set(26, 26); K.sea = seaTex;
      const floor = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshStandardMaterial({ map: seaTex, roughness: 0.35 })); floor.receiveShadow = true; floor.rotation.x = -Math.PI / 2; floor.position.y = -0.3; K.scene.add(floor);
      const sunM = new T.Mesh(new T.CircleGeometry(4.5, 40), new T.MeshBasicMaterial({ color: '#fff0a0', fog: false })); sunM.position.set(17, 15, -60); K.scene.add(sunM);
      K.clouds = []; for (let i = 0; i < 6; i++) { const c = new T.Group(); for (const [x, y, r] of [[-1.5, 0, 1.1], [0, 0.5, 1.6], [1.7, 0.1, 1.2]]) { const b = K.mesh(new T.SphereGeometry(r, 16, 12), '#ffffff', { roughness: 1, emissive: '#cfe6ff', emissiveIntensity: 0.35 }); b.castShadow = false; b.position.set(x, y, 0); c.add(b); } c.position.set(-26 + i * 11, 9 + (i % 3) * 2.6, -42); K.scene.add(c); K.clouds.push(c); }
      // two little islands with palm trees
      const palm = (x, z, s) => { const p = new T.Group(); const sand = K.mesh(new T.SphereGeometry(2.6, 28, 12), '#f3d58e', { roughness: 1 }); sand.scale.y = 0.24; sand.position.y = -0.25; p.add(sand);
        for (let i = 0; i < 6; i++) { const t = K.mesh(new T.CylinderGeometry(0.15 - i * 0.008, 0.18 - i * 0.008, 0.62, 10), i % 2 ? '#a8743e' : '#92612f'); t.position.set(i * i * 0.028, 0.55 + i * 0.56, 0); t.rotation.z = -i * 0.05; p.add(t); }
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, l = K.mesh(new T.SphereGeometry(1, 14, 8), i % 2 ? '#2fa35a' : '#45b86c'); l.scale.set(1.15, 0.09, 0.3); const h = new T.Group(); h.position.set(0.85, 3.75, 0); h.rotation.y = a; l.position.set(0.95, -0.2, 0); l.rotation.z = -0.38; h.add(l); p.add(h); }
        for (const q of [-0.18, 0.18]) { const n = K.mesh(new T.SphereGeometry(0.17, 12, 10), '#7a4a22'); n.position.set(0.8 + q, 3.5, 0.2); p.add(n); }
        p.position.set(x, 0, z); p.scale.setScalar(s); K.scene.add(p); };
      palm(-8.6, -8, 1.15); palm(9.4, -10, 1.3);
      // a sailing boat that bobs
      const boat = new T.Group(), hull = K.mesh(new T.CylinderGeometry(0.9, 0.5, 0.6, 20), '#e0443a'); hull.scale.z = 0.5; boat.add(hull); const mast = K.mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 8), '#8a5a34'); mast.position.y = 1.5; boat.add(mast);
      const sh = new T.Shape(); sh.moveTo(0.1, 0); sh.lineTo(1.3, 0); sh.lineTo(0.1, 2); const sail = K.mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), '#ffffff'); sail.position.y = 0.6; boat.add(sail); boat.position.set(-1, 0, -17); boat.scale.setScalar(1.1); K.scene.add(boat); K.boat = boat;
      const wood = K.canvasTex(256, 64, g => { for (let i = 0; i < 4; i++) { g.fillStyle = ['#c08a52', '#b37c46', '#c9955c', '#ab7440'][i]; g.fillRect(0, i * 16, 256, 15); g.fillStyle = 'rgba(60,30,8,.25)'; g.fillRect((i * 71) % 200, i * 16 + 5, 40, 1.5); g.fillRect((i * 131) % 200, i * 16 + 10, 26, 1.5); } g.fillStyle = '#6b4423'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 16 + 15, 256, 1); });
      base = new T.Mesh(new T.BoxGeometry(1, 0.3, 2.6), new T.MeshStandardMaterial({ map: wood, roughness: 0.75 })); base.castShadow = base.receiveShadow = true; K.scene.add(base);
      for (let i = 0; i < 3; i++) { const p = K.mesh(new T.CylinderGeometry(0.11, 0.11, 1, 16), '#a8784e'); K.scene.add(p); poles.push(p);
        const cap = K.mesh(new T.SphereGeometry(0.15, 14, 10), '#c99a6a'); p.add(cap); p.userData.cap = cap; }
      flag = new T.Group(); const st = K.mesh(new T.CylinderGeometry(0.03, 0.03, 0.9, 8), '#555'); st.position.y = 0.45; flag.add(st);
      const fl = K.mesh(new T.BoxGeometry(0.5, 0.32, 0.02), '#e5243b'); fl.position.set(0.25, 0.75, 0); flag.add(fl); K.scene.add(flag); K.flagCloth = fl;
    },
    draw(K, dt) {
      if (!pegs) return;
      k = 9 / Math.max(W, H * 1.1);
      K.sea.offset.x = K.time * 0.02; K.sea.offset.y = Math.sin(K.time * 0.4) * 0.04; K.clouds.forEach((c, i) => { c.position.x += (dt || 0) * (0.25 + i * 0.03); if (c.position.x > 34) c.position.x = -34; }); K.boat.position.x = -1 + Math.sin(K.time * 0.12) * 6; K.boat.position.y = Math.sin(K.time * 1.4) * 0.08; K.boat.rotation.z = Math.sin(K.time * 1.1) * 0.06;
      const ph = (n + 1.6) * ringH * k, T = K.THREE;
      base.scale.x = pw * 3.1 * k; base.position.set(0, -0.15, 0);
      poles.forEach((p, i) => { const x = X(pegX(i)) + (wobP === i && wobT ? Math.sin(wobT * 50) * 6 * k : 0); p.scale.y = ph; p.position.set(x, ph / 2, 0); p.userData.cap.scale.y = 1 / ph; p.userData.cap.position.y = 0.5; });
      flag.position.set(X(pegX(goalP)) + 0.25, ph, 0); K.flagCloth.rotation.y = Math.sin(K.time * 3) * 0.3;
      // rings: chunky donuts, sized like the flat game's rings
      const seen = new Set();
      pegs.forEach((st, i) => st.forEach((s, j) => {
        let m = rings.get(s);
        const w = ringW(s) * k, th = Math.max(0.12, (ringH - 4) * k / 2);
        if (!m || m.userData.w !== w || m.userData.th !== th) { if (m) K.scene.remove(m); m = K.mesh(new T.TorusGeometry(w / 2 - th, th, 16, 40), COL[(s - 1) % COL.length], { roughness: 0.35 }); m.rotation.x = Math.PI / 2; m.userData = { w, th }; K.scene.add(m); rings.set(s, m); }
        seen.add(s);
        let y = (j + 0.5) * ringH * k; if (held === i && j === st.length - 1) y = lerp(y, ph + ringH * k * 0.8, lift);
        const x = X(pegX(i)) + (wobP === i && wobT ? Math.sin(wobT * 50) * 6 * k : 0);
        m.position.set(x, y, 0); m.rotation.z = held === i && j === st.length - 1 ? Math.sin(K.time * 4) * 0.08 : 0;
      }));
      rings.forEach((m, s) => { if (!seen.has(s)) { K.scene.remove(m); rings.delete(s); } });
      // camera: in front and a little above, so the poles and rings look solid
      const span = pw * 3.4 * k, d = Math.max(span / 2 / Math.tan(Math.atan(Math.tan(K.cam.fov * Math.PI / 360) * K.cam.aspect)), (ph + 1.5) / 2 / Math.tan(K.cam.fov * Math.PI / 360)) * 1.05;
      K.cam.position.set(0, ph * 0.5 + d * 0.38, d); K.cam.lookAt(0, ph * 0.42, 0);
      K.sunLight.position.set(3, 10, 8);
      // the flat game's words on top
      if (held !== null) text('Now tap where it goes', W / 2, H - 60, 22, '#fff', 'center', '#0007');
      lvLabel(); if (state === 'play') text('Moves: ' + moves + '   Best: ' + bestM, W / 2, W < 560 ? 132 : 92, 20, '#fff', 'center', '#0007');
    },
    map(x, y) { return [X(x), Y(y), 0.6]; },
    /* a tap picks the pole nearest to where you pointed */
    unmap(K, sx, sy) { const p = K.rayPlane(sx, sy, new K.THREE.Vector3(0, 0, 1), 0); return p ? [p.x / k + W / 2, sy] : null; },
    unit: 0.01
  });
})();
