import * as T from "./three.module.min.js";
const pi = Math.PI,
  W = 3.16,
  D = 2.42,
  H = 2.47;
const rooms = new Map();
const outdoor = new Set(
  "jog swing pogo skip bound straight knees switchRun accel returnRun tempo sprint quick cross mini three two hurdle approach high jav shot broad side cmj".split(
    " ",
  ),
);
const palette = {
  stadium: ["#fff2d6", "#ec8266", "#5b9b80"],
  gym: ["#e3eff5", "#a7c9c9", "#4b7580"],
};
function paint(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const c = canvas.getContext("2d");
  const rect = (x, y, w, h, color, r = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  const oval = (x, y, w, h, color) => {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, pi * 2);
    c.fillStyle = color;
    c.fill();
  };
  const line = (x, y, a, b, color, l = 6) => {
    c.strokeStyle = color;
    c.lineWidth = l;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(a, b);
    c.stroke();
  };
  const grad = (a, b) => {
    let g = c.createLinearGradient(0, 0, 0, 768);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  };
  draw({ c, rect, oval, line, grad });
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function landscape(side) {
  return paint(({ c, rect, oval, line, grad }) => {
    rect(0, 0, 1024, 768, grad("#74c2e4", "#fff4cd"));
    if (!side) {
      oval(822, 137, 77, 77, "#fff2ad");
      oval(822, 137, 91, 91, "#fff7c73b");
    }
    for (const [x, y, s] of side
      ? [
          [238, 166, 1.2],
          [752, 250, 0.7],
        ]
      : [
          [145, 210, 0.86],
          [527, 116, 0.63],
          [901, 214, 0.93],
        ]) {
      for (const [dx, dy, r] of [
        [0, 0, 57],
        [49, -34, 62],
        [112, -12, 47],
        [147, 0, 34],
      ])
        oval(x + s * dx, y + s * dy, s * r, s * r * 0.75, "#fffaf1");
      rect(x - 45 * s, y, 210 * s, 27 * s, "#fffaf1", 12);
    }
    for (let i = 0; i < 18; i++)
      oval(
        i * 75 - 40,
        504 + Math.sin(i + Number(side) * 3) * 42,
        153,
        128,
        "#88b9be",
      );
    for (let i = 0; i < 24; i++) {
      let x = i * 48,
        y = 466 + Math.sin(i * 4) * 32;
      rect(x - 6, y, 12, 130, "#49797b");
      oval(x, y, 38, 65, i % 2 ? "#5e9c88" : "#478678");
    }
    for (let x of side ? [330] : [108, 914]) {
      rect(x - 6, 261, 12, 337, "#678499");
      rect(x - 57, 242, 114, 74, "#45657c", 9);
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++)
          oval(x - 39 + i * 26, 256 + j * 22, 9, 8, "#fff8d2");
    }
    rect(0, 526, 1024, 242, "#b1d576");
    rect(0, 532, 1024, 93, "#689c97");
    for (let k = 0; k < 3; k++) {
      rect(0, 542 + k * 29, 1024, 6, "#53858d");
      for (let x = 0; x < 1040; x += 32)
        rect(
          x,
          550 + k * 29,
          24,
          14,
          Math.floor(x / 178) % 2 ? "#beddda" : "#f8cf85",
          4,
        );
    }
    rect(0, 625, 1024, 12, "#fff5da");
    rect(0, 654, 1024, 57, "#dd765a");
    for (let i = 0; i < 3; i++) rect(0, 657 + 21 * i, 1024, 4, "#ffdcc4");
    for (let i = 0; i < 4; i++) rect(i * 300, 712, 150, 58, "#a1ca6d");
  });
}
function gym(side) {
  return paint(({ c, rect, oval, line, grad }) => {
    rect(0, 0, 1024, 768, grad("#f5d7ac", "#ffefd0"));
    rect(0, 557, 1024, 211, "#5b979b");
    rect(0, 548, 1024, 15, "#f7fff7");
    if (!side) {
      for (let x of [56, 563]) {
        rect(x - 12, 72, 427, 385, "#ca9d79", 20);
        rect(x, 61, 402, 381, "#fffcde", 17);
        rect(x + 15, 77, 372, 344, grad("#7ac3dd", "#fff4d6"), 9);
        for (let i = 0; i < 6; i++)
          oval(
            x + 53 + i * 58,
            346 + Math.sin(i * 3.4) * 19,
            41,
            52,
            "#85bba2",
          );
        rect(x + 15, 378, 372, 44, "#cbd998");
        rect(x + 194, 74, 14, 355, "#fffbe6");
        rect(x + 8, 225, 383, 14, "#fffbe6");
        rect(x - 19, 421, 439, 19, "#fff1c8", 6);
      }
      for (let x = 0; x < 1024; x += 55) rect(x, 579, 4, 158, "#447f82");
    } else {
      for (const x of [62, 348]) rect(x, 65, 24, 607, "#a56f50", 8);
      for (let y = 89; y < 670; y += 65) rect(75, y, 280, 19, "#d89965", 9);
      rect(540, 70, 351, 292, "#fbf3d5", 16);
      rect(552, 82, 327, 268, "#35727a", 9);
      c.fillStyle = "#ffefa9";
      c.font = "bold 63px sans-serif";
      c.fillText("TRAIN", 607, 184);
      c.fillStyle = "#fff8e9";
      c.fillText("CLUB", 625, 269);
      for (let i = 0; i < 3; i++) {
        rect(513, 498 + i * 82, 453, 19, "#294355", 6);
        for (let j = 0; j < 4; j++) {
          let x = 525 + j * 111,
            y = 453 + i * 82;
          rect(x, y + 18, 85, 14, "#abcbd1");
          for (let dx of [0, 60])
            rect(x + dx, y, 26, 52, ["#de705b", "#3d617a", "#233b51"][i], 8);
        }
      }
    }
    rect(0, 731, 1024, 37, "#305467");
  });
}
function floorMap(track) {
  return paint(({ rect, line, grad }) => {
    if (track) {
      rect(0, 0, 1024, 768, "#97c779");
      rect(0, 98, 1024, 580, grad("#cd644d", "#f5926d"));
      for (let y of [104, 247, 525, 667]) rect(0, y, 1024, 7, "#ffebd0");
      for (let i = 0; i < 9; i++) rect(i * 125 + 36, 588, 36, 6, "#fff0cd");
    } else {
      rect(0, 0, 1024, 768, "#e6ac78");
      for (let i = 0; i < 14; i++) {
        rect(0, i * 56, 1024, 53, ["#ecc08c", "#f2cb97", "#efc691"][i % 3]);
        for (let j = 0; j < 4; j++)
          rect(j * 354 + (i % 3) * 122, i * 56, 3, 56, "#d7a578");
      }
      rect(84, 125, 862, 541, "#477680", 34);
      rect(84, 114, 862, 540, "#75acac", 34);
      rect(103, 133, 824, 502, "#51878c", 23);
      rect(107, 137, 816, 494, "#71a5a6", 22);
    }
  });
}
function room(track) {
  const g = new T.Group(),
    mats = new Map();
  const box = (x, y, z, w, h, d, color) => {
    if (!mats.has(color))
      mats.set(color, new T.MeshStandardMaterial({ color, roughness: 0.8 }));
    let o = new T.Mesh(new T.BoxGeometry(w, h, d), mats.get(color));
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const panel = (w, h, map, x, y, z, rx, ry) => {
    const p = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
    );
    p.position.set(x, y, z);
    p.rotation.set(rx, ry, 0);
    g.add(p);
  };
  const [edge, base, trim] = track ? palette.stadium : palette.gym;
  box(0, -0.089, 0, W + 0.12, 0.166, D + 0.12, edge);
  box(0, -0.182, 0, W + 0.066, 0.051, D + 0.066, trim);
  box(0, H / 2, -D / 2 - 0.039, W + 0.12, H + 0.04, 0.071, edge);
  box(-W / 2 - 0.04, H / 2, 0, 0.073, H + 0.04, D + 0.087, edge);
  panel(W, H, track ? landscape(false) : gym(false), 0, H / 2, -D / 2, 0, 0);
  panel(D, H, track ? landscape(true) : gym(true), -W / 2, H / 2, 0, 0, pi / 2);
  panel(W, D, floorMap(track), 0, 0, 0, -pi / 2, 0);
  for (let x of [-1, 1])
    box(x * (W / 2 - 0.04), -0.088, D / 2 + 0.061, 0.066, 0.066, 0.009, base);
  if (track) {
    for (let j = 0; j < 2; j++) {
      let x = 1.09 + j * 0.251,
        z = -0.945 + j * 0.125;
      box(x, 0.019, z, 0.18, 0.035, 0.18, "#c7563b");
      const cone = new T.Mesh(
        new T.ConeGeometry(0.082, 0.221, 20),
        new T.MeshStandardMaterial({ color: "#ff7338" }),
      );
      cone.position.set(x, 0.142, z);
      g.add(cone);
      const stripe = new T.Mesh(
        new T.CylinderGeometry(0.034, 0.049, 0.039, 20),
        new T.MeshStandardMaterial({ color: "#fffcde" }),
      );
      stripe.position.set(x, 0.142, z);
      g.add(stripe);
    }
  } else {
    for (let j = 0; j < 2; j++) {
      const r = 0.217 - j * 0.048;
      const b = new T.Mesh(
        new T.SphereGeometry(r, 28, 18),
        new T.MeshStandardMaterial({ color: j ? "#f5a64d" : "#e8847c" }),
      );
      b.position.set(1.31 - 0.364 * j, r, -0.92);
      g.add(b);
    }
  }
  return g;
}
export function decorate(scene, id, angle, zoom) {
  const track = outdoor.has(id);
  if (!rooms.has(track)) {
    let g = room(track);
    scene.add(g);
    rooms.set(track, g);
  }
  for (const [key, group] of rooms) group.visible = key === track;
  const g = rooms.get(track);
  g.rotation.y = angle - 0.5;
  const factor = [
    "jav",
    "high",
    "broad",
    "box",
    "over",
    "shot",
    "chest",
  ].includes(id)
    ? 1.21
    : 1;
  g.scale.set(factor, factor, factor);
  scene.background.set(track ? 0xffeed9 : 0xd6eaed);
  return factor;
}
