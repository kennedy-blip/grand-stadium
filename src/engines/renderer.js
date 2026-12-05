import * as THREE from "three";
export function createStadiumRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#07130f");
  scene.fog = new THREE.Fog("#07130f", 75, 180);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 300);
  camera.position.set(0, 57, 76); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight("#c8f4df", "#14251c", 2.0));
  const key = new THREE.DirectionalLight("#fff2d4", 3.2);
  key.position.set(-28, 55, 18); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); scene.add(key);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(105, 68), new THREE.MeshStandardMaterial({ color: "#176b3c", roughness: 0.92 }));
  pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene.add(pitch);
  const lineMat = new THREE.MeshBasicMaterial({ color: "#e9f7ed" });
  const line = (x, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.025, z); scene.add(m); };
  line(0, 0, 0.14, 68); line(0, 0, 105, 0.14);
  const circle = new THREE.Mesh(new THREE.RingGeometry(9.08, 9.22, 80), lineMat); circle.rotation.x = -Math.PI/2; circle.position.y = .03; scene.add(circle);
  for (const z of [-52.4, 52.4]) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(40.3, .04, 16.5), lineMat); box.position.set(0,.03,z + (z < 0 ? 8.25 : -8.25)); scene.add(box);
    const goal = new THREE.Mesh(new THREE.BoxGeometry(7.32, 2.44, .25), new THREE.MeshStandardMaterial({ color: "#f4f7f4", metalness: .2, roughness: .6 }));
    goal.position.set(0,1.22,z); scene.add(goal);
  }
  const standsMat = new THREE.MeshStandardMaterial({ color: "#253b35", roughness: .8 });
  for (const side of [-1, 1]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(116, 15, 12), standsMat);
    stand.position.set(0, 5.5, side * 41); scene.add(stand);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(120, 1.2, 15), new THREE.MeshStandardMaterial({ color: "#101c19", metalness: .5, roughness: .35 }));
    roof.position.set(0, 14, side * 43); scene.add(roof);
  }
  const players = [];
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 16), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .38 }));
  scene.add(ball);
  const materials = [new THREE.MeshStandardMaterial({ color: "#d9f3e6" }), new THREE.MeshStandardMaterial({ color: "#f05b4f" })];
  const bodyGeo = new THREE.CapsuleGeometry(.48, .95, 4, 8);
  const resize = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  return {
    render(match, activeId = 5) {
      while (players.length < match.players.length) {
        const index = players.length;
        const mesh = new THREE.Mesh(bodyGeo, materials[index < 11 ? 0 : 1]); mesh.castShadow = true; scene.add(mesh); players.push(mesh);
      }
      match.players.forEach((p, i) => { const m = players[i]; m.position.set(p.x, .95, p.z); m.scale.setScalar(p.id === activeId ? 1.12 : 1); });
      ball.position.set(match.ball.position.x, match.ball.position.y, match.ball.position.z);
      camera.position.lerp(new THREE.Vector3(match.ball.position.x * .18, 57, 76 + match.ball.position.z * .12), .035);
      camera.lookAt(match.ball.position.x * .15, 0, match.ball.position.z * .15);
      renderer.render(scene, camera);
    },
    dispose() { ro.disconnect(); renderer.dispose(); }
  };
}