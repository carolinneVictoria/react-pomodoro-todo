import * as T from "three";
export default function straw(g, { group, mesh }) {
  // Each course follows the curved brim. A staggered relief catches the light like woven straw.
  const straw = group(g);
  straw.rotation.z = -0.131;
  straw.scale.y = 0.91;
  straw.position.set(0.014, -0.011, 0);
  const bend = (x, z) => -0.323 * x * x + 0.19 * z + 0.024 * z * z;
  function rows(profile, clr, weave) {
    const positions = [],
      colors = [],
      indices = [],
      seg = 128;
    for (let j = 0; j < profile.length; j++) {
      let [radius, height] = profile[j];
      for (let i = 0; i < seg; i++) {
        let a = (i * 2 * Math.PI) / seg,
          u = 32 * a + j * 1.24;
        let relief = weave ? 0.007 * Math.cos(u) : 0;
        let x = (radius + relief) * Math.sin(a),
          z = (radius + relief) * Math.cos(a);
        let y = height + bend(x, z) + relief;
        positions.push(x, y, z);
        const c = new T.Color(clr).multiplyScalar(
          weave ? 0.91 + 0.085 * Math.cos(u) + 0.026 * Math.sin(a * 11 + j) : 1,
        );
        colors.push(c.r, c.g, c.b);
        let k = j * seg + i,
          m = j * seg + ((i + 1) % seg);
        if (j) indices.push(k - seg, m - seg, k, m - seg, m, k);
      }
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(straw, geo, clr, 0, 0, 0, 0.014);
  }
  rows(
    [
      [0.51, 0.06],
      [0.67, 0.064],
      [1.06, 0.026],
      [1.15, 0.04],
      [1.193, 0.106],
      [1.165, 0.153],
      [1.105, 0.184],
      [1.04, 0.194],
      [1.013, 0.203],
      [0.985, 0.219],
      [0.94, 0.202],
      [0.917, 0.222],
      [0.866, 0.225],
      [0.84, 0.214],
      [0.795, 0.228],
      [0.735, 0.231],
      [0.6, 0.228],
      [0.51, 0.215],
    ],
    0xffda93,
    true,
  );
  rows(
    [
      [0.77, 0.189],
      [0.77, 0.282],
      [0.735, 0.373],
      [0.7, 0.402],
      [0.67, 0.467],
      [0.598, 0.549],
      [0.55, 0.565],
      [0.515, 0.604],
      [0.436, 0.648],
      [0.354, 0.661],
      [0.28, 0.691],
      [0.15, 0.703],
      [0, 0.709],
    ],
    0xffda8a,
    true,
  );
  rows(
    [
      [0.787, 0.237],
      [0.797, 0.252],
      [0.783, 0.302],
      [0.765, 0.369],
      [0.74, 0.39],
      [0.714, 0.388],
    ],
    0xff8193,
    false,
  );

  // Rolled edge and diagonal straw stitches, anchored to the same bent surface.
  function strip(r, y, width, color, frequency, amount) {
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const a = (i * Math.PI) / 100,
        rr = r + amount * Math.sin(frequency * a);
      let x = rr * Math.sin(a),
        z = rr * Math.cos(a);
      pts.push(
        new T.Vector3(x, y + bend(x, z) + amount * Math.cos(frequency * a), z),
      );
    }
    mesh(
      straw,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts, true),
        230,
        width,
        6,
        true,
      ),
      color,
      0,
      0,
      0,
      0.008,
    );
  }
  strip(1.125, 0.111, 0.08, 0xffdb89, 40, 0.011);
  strip(1.158, 0.142, 0.03, 0xf8c474, 40, -0.012);
  strip(0.68, 0.439, 0.018, 0xf3bb5e, 26, 0.01);
  strip(0.6, 0.535, 0.019, 0xffdc84, 23, 0.01);
  strip(0.476, 0.62, 0.016, 0xffda81, 20, 0.01);
}
