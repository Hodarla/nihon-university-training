// Screen-space keyframes. Interpolate points, never images or silhouettes.
window.Cel = (() => {
  const scenes = {
    student: "高專庭院",
    teacher: "任教操場",
    unmasked: "夕照天台",
  };
  const cache = new Map();
  function get(url, bitmap = false) {
    if (cache.has(url)) return cache.get(url);
    const src = url + "?v=motionMatch2";
    const task = bitmap
      ? (async () => {
          const im = new Image();
          im.src = src;
          await im.decode();
          return im;
        })()
      : fetch(src).then((r) => {
          if (!r.ok) throw Error(url);
          return r.json();
        });
    cache.set(url, task);
    if (cache.size > 6)
      cache.delete([...cache.keys()].find((k) => k.endsWith(".json")));
    task.catch(() => cache.delete(url));
    return task;
  }
  async function load(id, era) {
    const [bg, img, keys] = await Promise.all([
      get("chapters.webp", true),
      get("portraits.webp", true),
      get("motion/" + id + ".json"),
    ]);
    return {
      id,
      bg,
      img,
      keys,
      row: Object.keys(scenes).indexOf(era),
      steps: keys.length - 1,
    };
  }
  function blend(a, b, k) {
    if (typeof a === "number") return a + (b - a) * k;
    if (!a || typeof a !== "object") return a;
    if (Array.isArray(a)) {
      if (a.length !== b.length)
        return blend(k < 0.5 ? a : b, k < 0.5 ? a : b, 0);
      return a.map((v, i) => blend(v, b[i], k));
    }
    const out = {};
    for (const name in a) out[name] = blend(a[name], b[name], k);
    return out;
  }
  function paint(canvas, { id, bg, img, keys, row, steps }, t, plain = false) {
    const c = canvas.getContext("2d"),
      w = canvas.width,
      h = canvas.height;
    const sw = Math.min(bg.width, (508 * w) / h),
      sh = (sw * h) / w;
    if (plain) c.clearRect(0, 0, w, h);
    else
      c.drawImage(
        bg,
        (bg.width - sw) / 2,
        row * 512 + (512 - sh) / 2,
        sw,
        sh,
        0,
        0,
        w,
        h,
      );
    const frame = Math.max(0, Math.min(steps, t * steps)),
      i = Math.min(steps - 1, Math.floor(frame));
    const m = blend(keys[i], keys[i + 1], frame - i);
    const d = Math.min(w, h);
    c.save();
    c.translate((w - d) / 2, (h - d) * 0.8);
    c.scale(d / N, d / N);
    try {
      draw(c, id, t, row, m, img);
    } finally {
      c.restore();
    }
  }
  const N = 384,
    PI = Math.PI,
    atan = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]),
    len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const ink = "#14142a",
    cream = "#ffdecf",
    dark = "#161627",
    gray = "#777c99";
  const school = ["#303a52", "#20283b", "#485674"],
    jacket = ["#29263f", "#19182e", "#514d75"],
    pants = ["#29293b", "#181823", "#44455b"];
  function draw(c, id, t, e, m, img) {
    let { scale, head, face, shoulder, hip, axis, pose, props, ground } = m;
    const u = N / (scale * 2),
      map = (p) => {
        p[0] *= N;
        p[1] *= N;
      };
    [head, face, shoulder, hip, axis, ground, ...pose.flat()].forEach(map);
    const layers = [],
      layer = (z, f) => layers.push({ z, f });
    const place = (p, a, f) => {
      c.save();
      c.translate(p[0], p[1]);
      c.rotate(a);
      f();
      c.restore();
    };
    const shape = (fill, stroke = ink, width = 1.45) => {
      c.lineJoin = "round";
      c.lineCap = "round";
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    };
    const oval = (x, y, w, h, color, line = null) => {
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, PI * 2);
      shape(color, line);
    };
    const poly = (pts, col, line = null, width = 1.2) => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      shape(col, line, width);
    };
    const segment = (a, b, r, R, colors, kind = "") => {
      const d = Math.max(1, len(a, b)),
        v = r * u,
        w = R * u;
      place(a, atan(a, b), () => {
        c.beginPath();
        c.moveTo(0, -v);
        c.quadraticCurveTo(-v * 1.6, 0, 0, v);
        c.lineTo(0.56 * d, 0.47 * v + 0.57 * w);
        c.lineTo(0.76 * d, w * 0.96);
        c.lineTo(0.82 * d, w * 1.12);
        c.lineTo(d, w);
        c.quadraticCurveTo(d + w * 1.45, 0, d, -w);
        c.lineTo(d * 0.88, -w * 1.08);
        c.lineTo(d * 0.8, -w * 0.94);
        c.lineTo(d * 0.45, -0.55 * v - 0.5 * w);
        c.closePath();
        shape(colors[0]);
        c.save();
        c.clip();
        poly(
          [
            [-v, v * 0.28],
            [d * 0.34, v * 0.48],
            [d * 0.78, w * 0.38],
            [d * 0.9, w * 0.15],
            [d + w, w * 0.43],
            [d + w, 2 * v],
            [-v, 2 * v],
          ],
          colors[1],
        );
        poly(
          [
            [0, -v * 0.9],
            [d * 0.34, -v * 0.85],
            [d * 0.67, -w * 0.93],
            [d * 0.32, -v * 0.59],
          ],
          colors[2],
        );
        poly(
          [
            [d * 0.8, -w],
            [d * 0.92, 0.17 * w],
            [d * 0.86, -w * 0.8],
            [d * 0.92, -w],
          ],
          colors[1],
        );
        c.restore();
        if (kind) {
          c.fillStyle = kind;
          c.fillRect(d - 3, -w, 2, w * 2);
        }
      });
    };
    const shirt =
        e === 0 ? school : e === 1 ? jacket : ["#252946", "#141930", "#514f7f"],
      tilt = atan(hip, shoulder) + PI / 2;
    const fw =
      (face[0] - shoulder[0]) * Math.cos(tilt) +
      (face[1] - shoulder[1]) * Math.sin(tilt);
    const dir = fw < 0 ? -1 : 1;
    const front = Math.min(1, len(pose[0][3], pose[1][3]) / (u * 0.39));
    const clothes = front * 0.065 + 0.136;
    const z = (p, q) => (p[2] + q[2]) / 2;
    const shadow = ground[1];
    const floor =
      /^(bird|bridge|back|bug|ytw|push|copen|plank|rotate|floor)$/.test(id);
    if (m.mat) {
      m.mat.forEach(map);
      poly(
        m.mat.map(([x, y]) => [x, y + 3]),
        "#1f3858",
        ink,
      );
      poly(m.mat, "#448694", "#d4f7f2", 1.3);
      const [a, b, c1, d] = m.mat;
      for (let n = 1; n < 17; n++) {
        const l = mix(a, d, n / 17),
          r = mix(b, c1, n / 17);
        poly([l, r, [r[0], r[1] + 0.9], [l[0], l[1] + 0.9]], "#a4e3da36");
      }
      oval(ground[0], shadow, 0.51 * u, 0.064 * u, "#11233e33");
    }
    if (!floor && id !== "box" && id !== "step")
      oval(ground[0], shadow, u * 0.41, u * 0.039, "#23153924");
    if (!floor)
      for (const leg of pose) {
        let ankle = leg[2],
          toe = leg[6],
          y = Math.max(ankle[1], toe[1]) + 0.065 * u;
        if (
          Math.abs(y - shadow) < u * 0.11 ||
          ((id === "box" || id === "step") &&
            Math.abs(y - shadow + u * 0.34) < u * 0.07)
        )
          oval((ankle[0] + toe[0]) / 2, y, 0.13 * u, 0.022 * u, "#18122f50");
      }
    for (let [i, [H, K, A, S, E, W, F]] of pose.entries()) {
      let accent = i ? "#ffba46" : "#ff6740";
      layer(z(H, K) - 0.02, () => segment(H, K, 0.099, 0.073, pants));
      layer(z(K, A), () => segment(K, A, 0.075, 0.051, pants, accent));
      layer(A[2] + 0.015, () =>
        place(A, 0, () => {
          const r = Math.max(0.052 * u, len(A, F)),
            side = F[0] < A[0] ? -1 : 1;
          c.scale(side, 1);
          c.rotate(Math.atan2(F[1] - A[1], Math.abs(F[0] - A[0])));
          let s = 0.06 * u;
          poly(
            [
              [-s, -s * 0.56],
              [-s * 0.78, -s],
              [s * 0.65, -s * 0.72],
              [r * 0.69, -s * 0.15],
              [r + s * 0.26, 0],
              [r + s * 0.39, s * 0.75],
              [r, s * 1.14],
              [-s, s],
            ],
            "#202134",
            ink,
          );
          poly(
            [
              [-s, s * 0.66],
              [r, s * 0.82],
              [r + s * 0.36, s * 0.53],
              [r + s * 0.24, s * 0.97],
              [r, s * 1.17],
              [-s, s],
            ],
            accent,
            ink,
            0.85,
          );
          poly(
            [
              [0, -0.48 * s],
              [r * 0.77, 0.16 * s],
              [0.22 * r, -0.03 * s],
            ],
            gray,
          );
          poly(
            [
              [0.12 * r, -0.21 * s],
              [0.46 * r, 0.15 * s],
              [0.89 * r, 0.12 * s],
              [0.45 * r, 0.38 * s],
            ],
            "#a6b2cc",
          );
          for (let n = 0; n < 3; n++) {
            let x = r * (0.22 + 0.14 * n);
            poly(
              [
                [x, -0.43 * s],
                [x + 0.18 * s, -0.36 * s],
                [x - 0.04 * s, 0.03 * s],
                [x - 0.19 * s, 0],
              ],
              "#e6edff",
            );
          }
        }),
      );
      layer(z(S, E) + 0.008, () => segment(S, E, 0.074, 0.057, shirt));
      layer(z(E, W) + 0.014, () => segment(E, W, 0.059, 0.039, shirt, accent));
      const grip = [
        "jav",
        "shot",
        "squat",
        "press",
        "pull",
        "dead",
        "rdl",
        "barSplit",
        "front",
        "floor",
        "row",
        "shrug",
        "slowRdl",
        "fastrow",
        "suitcase",
        "raise",
      ].includes(id);
      let handAngle = atan(E, W);
      if (id === "wall" || id === "drive") handAngle = -PI / 2;
      if (id === "push") handAngle = PI - 0.18;
      if (id === "bird") {
        const reach = Math.max(
          0,
          i ? Math.sin(2 * PI * t) : -Math.sin(2 * PI * t),
        );
        handAngle = PI - 0.18 + 0.45 * reach;
      }
      layer(W[2] + 0.04, () =>
        place(W, handAngle, () => {
          const w = 0.043 * u;
          if (!grip) c.translate(0.46 * w, 0);
          const open =
            /^(jog|sprint|tempo|accel|approach|returnRun|hurdle|three|two|cmj|box|broad|wall|drive|push|bird|ytw|high|bound|skip|knees|straight|quick|switchRun|mini)$/.test(
              id,
            ) ||
            (/^(jav|shot|chest|over|sideToss)$/.test(id) && t > 0.65);
          if (open) {
            c.scale(1, i ? 1 : -1);
            poly(
              [
                [-w, -0.74 * w],
                [w, -0.87 * w],
                [2.4 * w, -0.49 * w],
                [2.57 * w, -0.23 * w],
                [2.27 * w, 0.2 * w],
                [w, 0.6 * w],
                [-w, 0.72 * w],
              ],
              cream,
              ink,
              1,
            );
            poly(
              [
                [-w, 0.4 * w],
                [2.35 * w, -0.06 * w],
                [2.2 * w, 0.25 * w],
                [w, 0.59 * w],
                [-w, 0.7 * w],
              ],
              "#df9e89",
            );
            oval(0.21 * w, -0.62 * w, 0.85 * w, 0.33 * w, cream, ink);
            return;
          }
          oval(0, 0, 1.19 * w, w, cream, ink);
          poly(
            [
              [-0.75 * w, 0.5 * w],
              [0.58 * w, 0.42 * w],
              [w, 0],
              [0.64 * w, 0.82 * w],
              [0, w],
            ],
            "#e5a491",
          );
          for (let k = 0; k < 3; k++)
            oval(
              (0.58 - k * 0.52) * w,
              0.27 * w,
              0.33 * w,
              0.57 * w,
              cream,
              "#a96457",
            );
          oval(-0.19 * w, -0.66 * w, 0.68 * w, 0.41 * w, cream, ink);
        }),
      );
    }
    layer(hip[2] - 0.04, () =>
      place(hip, tilt, () =>
        oval(0, 0, u * (0.122 + 0.057 * front), u * 0.103, pants[0], ink),
      ),
    );
    layer(z(hip, shoulder), () =>
      place(shoulder, tilt, () => {
        const d = len(hip, shoulder),
          w = u * clothes;
        c.beginPath();
        c.moveTo(0, -0.38 * w);
        c.quadraticCurveTo(-1.25 * w, -w * 0.42, -1.04 * w, 0.47 * w);
        c.lineTo(-0.9 * w, d * 0.64);
        c.lineTo(-w, d * 0.84);
        c.lineTo(-0.91 * w, d * 0.87);
        c.lineTo(-w, d + 0.35 * w);
        c.quadraticCurveTo(0, d + 0.55 * w, w, d + 0.31 * w);
        c.lineTo(0.92 * w, d * 0.8);
        c.lineTo(0.87 * w, d * 0.65);
        c.lineTo(1.03 * w, 0.45 * w);
        c.quadraticCurveTo(w, -w * 0.39, 0, -0.38 * w);
        shape(shirt[0]);
        poly(
          [
            [-w, 0.24 * w],
            [-w * 0.6, 0.9 * w],
            [-w * 0.32, d * 0.64],
            [-w * 0.62, d * 0.77],
            [0.5 * w, d * 0.55],
            [-0.55 * w, d * 0.86],
            [-w * 0.66, d + 0.29 * w],
            [-w * 0.94, d + 0.26 * w],
            [-0.87 * w, d * 0.66],
          ],
          shirt[1],
        );
        poly(
          [
            [-w * 0.93, 0],
            [-w * 0.5, -w * 0.28],
            [w * 0.64, -w * 0.09],
            [0.06 * w, 0.07 * w],
          ],
          shirt[2],
        );
        poly(
          [
            [w * 0.9, d * 0.64],
            [w * 0.55, d * 0.8],
            [w * 0.85, d * 0.74],
          ],
          shirt[1],
        );
        poly(
          [
            [-w * 0.96, d * 0.87],
            [w * 0.89, d * 0.83],
            [w * 0.65, d * 0.9],
            [-w * 0.75, d * 0.95],
          ],
          shirt[1],
        );
        poly(
          [
            [w * 0.76, 0.13 * w],
            [w * 0.88, d * 0.54],
            [w * 0.68, d * 0.4],
          ],
          shirt[2],
        );
        if (face[2] > shoulder[2]) {
          let x = (1 - front) * dir * w * 0.91;
          poly(
            [
              [x, 0],
              [x + 1, d + 0.35 * w],
              [x - 1, d * 0.86],
            ],
            ink,
          );
          if (!e)
            oval(x + w * 0.39, w * 0.17, 0.014 * u, 0.014 * u, "#ebb768", ink);
        }
      }),
    );
    layer(shoulder[2] + 0.005, () =>
      place(shoulder, tilt, () => {
        const h = u * (e ? 0.133 : 0.094),
          w = u * (e ? 0.117 : 0.09);
        poly(
          [
            [-w, -h],
            [w, -h * 0.83],
            [w * 0.88, w * 0.25],
            [-w * 0.75, w * 0.13],
          ],
          shirt[1],
          ink,
        );
        poly(
          [
            [-w, -h],
            [w, -0.83 * h],
            [w * 0.24, -0.64 * h],
            [-w, -0.89 * h],
          ],
          shirt[2],
        );
      }),
    );
    layer(head[2] + 0.025, () => {
      const a = atan(shoulder, axis) + PI / 2,
        dx =
          (face[0] - shoulder[0]) * Math.cos(a) +
          (face[1] - shoulder[1]) * Math.sin(a),
        flip = dx < 0 ? -1 : 1;
      const profile = face[2] - shoulder[2];
      const col = /^(jav|shot|hurdle|three|two)$/.test(id)
        ? 1
        : profile > 0.83
          ? 0
          : profile > 0.35
            ? 1
            : 2;
      place(head, a, () => {
        c.scale(col === 0 ? 1 : flip, 1);
        const size = u * (e === 1 ? 0.493 : 0.465);
        c.drawImage(
          img,
          418 * col + 3,
          418 * e + 3,
          412,
          412,
          -size * [0.538, 0.508, 0.49][col],
          -size * 0.656,
          size,
          size,
        );
      });
    });
    for (let g of props) {
      const { p, q, r, dim, c: color, corners } = g;
      [p, q, r].forEach(map);
      layer(p[2] + (id === "shot" ? 0.65 : 0), () => {
        if (g.g === "ball") {
          const r = dim[0] * u;
          const gloss = c.createRadialGradient(
            p[0] - r * 0.36,
            p[1] - r * 0.44,
            0,
            p[0],
            p[1],
            r,
          );
          gloss.addColorStop(0, "#ffe5b6");
          gloss.addColorStop(0.38, color);
          gloss.addColorStop(1, "#a04326");
          oval(p[0], p[1], r, dim[1] * u, gloss, ink);
        } else if (g.g === "rod") {
          const w = u * dim[0],
            d = len(q, r),
            depth = Math.max(0.02, Math.min(1, Math.abs(q[2] - r[2]) / dim[1]));
          place(q, atan(q, r), () => {
            poly(
              [
                [0, -w],
                [d, -w],
                [d, w],
                [0, w],
              ],
              color,
              ink,
            );
            oval(q[2] > r[2] ? 0 : d, 0, w * depth, w, color, ink);
          });
        } else {
          corners.forEach(map);
          const faces = [
            [0, 1, 3, 2],
            [4, 5, 7, 6],
            [0, 4, 6, 2],
            [1, 5, 7, 3],
            [0, 1, 5, 4],
            [2, 3, 7, 6],
          ]
            .map((v) => v.map((i) => corners[i]))
            .sort((a, b) => a.reduce((n, v, i) => n + v[2] - b[i][2], 0));
          faces.slice(-3).forEach((pts, i) => {
            poly(pts, color, ink, 0.98);
            poly(pts, ["#11182a50", "#3424401a", "#ffffff27"][i]);
          });
        }
      });
    }
    layers.sort((a, b) => a.z - b.z).forEach((l) => l.f());
  }
  return { load, paint, scenes };
})();
