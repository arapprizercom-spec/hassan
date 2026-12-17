import * as T from "./three.module.js";
export function mount(box) {
  const stage = new T.Scene(),
    camera = new T.PerspectiveCamera(38, 1, 0.05, 80);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const group = new T.Group();
  stage.add(group);
  const black = new T.MeshStandardMaterial({
    color: 0x191525,
    metalness: 0.32,
    roughness: 0.22,
  });
  const gold = new T.MeshStandardMaterial({
    color: 0xffc400,
    metalness: 0.45,
    roughness: 0.24,
  });
  function mesh(geom, mat, x, y, z) {
    const m = new T.Mesh(geom, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }
  function rect(r, h, w) {
    const s = new T.Shape();
    s.moveTo(-w + r, h);
    s.lineTo(w - r, h);
    s.quadraticCurveTo(w, h, w, h - r);
    s.lineTo(w, -h + r);
    s.quadraticCurveTo(w, -h, w - r, -h);
    s.lineTo(-w + r, -h);
    s.quadraticCurveTo(-w, -h, -w, -h + r);
    s.lineTo(-w, h - r);
    s.quadraticCurveTo(-w, h, -w + r, h);
    return s;
  }
  function arm(points, r, mat) {
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
        36,
        r,
        12,
      ),
      mat,
      0,
      0,
      0,
    );
  }
  const art = new T.TextureLoader().load("art1.webp", () => draw(...state));
  art.colorSpace = T.SRGBColorSpace;
  for (const d of [-1, 1]) {
    const ring = rect(0.36, 0.82, 1.22);
    ring.holes.push(rect(0.28, 0.65, 1.04));
    mesh(
      new T.ExtrudeGeometry(ring, {
        depth: 0.22,
        bevelThickness: 0.05,
        bevelSize: 0.045,
        bevelSegments: 5,
      }),
      black,
      d * 1.37,
      0,
      0,
    );
    const lens = new T.ShapeGeometry(rect(0.3, 0.7, 1.1));
    const uv = lens.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i) / 2.2 + 0.5, uv.getY(i) / 2.2 + 0.5);
    mesh(
      lens,
      new T.MeshStandardMaterial({
        map: art,
        color: d === 1 ? 0xffffff : 0x8f7db7,
        roughness: 0.17,
      }),
      d * 1.37,
      0,
      0.1,
    );
    arm(
      [
        [d * 2.5, 0.46, 0.12],
        [d * 2.63, 0.45, -0.48],
        [d * 2.58, 0.3, -3.1],
        [d * 2.42, -0.3, -4],
      ],
      0.1,
      black,
    );
    mesh(new T.BoxGeometry(0.16, 0.07, 0.065), gold, d * 2.44, 0.49, 0.27);
  }
  arm(
    [
      [-0.28, 0.25, 0.1],
      [0, 0.35, 0.12],
      [0.28, 0.25, 0.1],
    ],
    0.14,
    black,
  );
  stage.add(new T.HemisphereLight(0xffffff, 0x9955cc, 1.65));
  const light = new T.DirectionalLight(0xffffff, 2.1);
  light.position.set(2, 4, 5);
  stage.add(light);
  let state = [0, 0, 0],
    w,
    h;
  function draw(u, x, y) {
    state = [u, x, y];
    if (w !== box.clientWidth || h !== box.clientHeight) {
      w = box.clientWidth;
      h = box.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    camera.position.z = T.MathUtils.lerp(
      Math.max(6.2, 9 / camera.aspect),
      0.62,
      u,
    );
    group.rotation.set(
      (0.18 + y * 0.3) * (1 - u),
      (-0.48 + x * 0.65) * (1 - u),
      0.16 - u * 0.16,
    );
    group.position.x = -1.37 * u;
    light.position.x = 2 + x * 9;
    renderer.render(stage, camera);
  }
  draw(...state);
  box.replaceChildren(renderer.domElement);
  return draw;
}
