import * as T from "./three.module.min.js";
const V = (...a) => new T.Vector3(...a),
  add = (p, ...a) => p.clone().add(V(...a)),
  mix = (p, q, f) => p.clone().lerp(q, f);
const { sin, cos, PI, sqrt, max, min } = Math,
  clamp = (x) => max(0, min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  wave = (t) => 0.5 - 0.5 * cos(2 * PI * t);
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 50);
scene.background = new T.Color(0x10263c);
scene.add(new T.HemisphereLight(0xf9ffff, 0xb2c9ed, 1.8));
let key = new T.DirectionalLight(0xfff3df, 2.1);
key.position.set(3, 6, 4);
scene.add(key);
const grid = new T.GridHelper(12, 30, 0x467086, 0x28475d);
scene.add(grid);
let renderer,
  host,
  pool = [],
  idx = 0;
const ball = new T.SphereGeometry(1, 20, 14),
  tube = new T.CylinderGeometry(1, 1, 1, 20),
  cube = new T.BoxGeometry(),
  up = V(0, 1, 0);
const mint = 0x36d2c2,
  orange = 0xff8446,
  white = 0xf0f6ff,
  blue = 0x447bbe,
  navy = 0x213a58,
  steel = 0x96aec9,
  materials = {};
function mesh(g, c, p, w, h, d) {
  let m = pool[idx++];
  const mat = (materials[c] ??= new T.MeshStandardMaterial({
    color: c,
    roughness: 0.59,
  }));
  if (!m) {
    m = new T.Mesh(g, mat);
    scene.add(m);
    pool.push(m);
  }
  m.geometry = g;
  m.material = mat;
  m.visible = true;
  m.position.copy(p);
  m.scale.set(w, h, d);
  m.quaternion.identity();
  return m;
}
function dot(p, r, c = white, h = r, d = r) {
  return mesh(ball, c, p, r, h, d);
}
function block(x, y, z, w, h, d, c = blue) {
  return mesh(cube, c, V(x, y, z), w, h, d);
}
function rod(a, b, r, c = white, g = tube, width = r) {
  const dir = b.clone().sub(a),
    m = mesh(g, c, mix(a, b, 0.5), width, max(0.0001, dir.length()), r);
  if (dir.lengthSq() > 1e-8)
    m.quaternion.setFromUnitVectors(up, dir.normalize());
  return m;
}
// Two-link inverse kinematics. Pole chooses elbow or knee bend plane.
function joint(a, b, pole, len) {
  const v = b.clone().sub(a),
    l = v.length();
  v.normalize();
  pole.addScaledVector(v, -pole.dot(v)).normalize();
  return mix(a, b, 0.5).addScaledVector(
    pole,
    sqrt(max(0, len * len - (l * l) / 4)),
  );
}
function bar(p, light = false) {
  rod(add(p, -0.88, 0, 0), add(p, 0.88, 0, 0), 0.023, steel);
  for (const s of [-1, 1])
    rod(
      add(p, 0.61 * s, 0, 0),
      add(p, 0.71 * s, 0, 0),
      light ? 0.095 : 0.19,
      orange,
    );
}
function bench(z, h = 0.4, d = 0.5, w = 0.92, x = 0) {
  block(x, h / 2, z, w, h, d, blue);
  block(x, h, z, w + 0.01, 0.025, d + 0.01, mint);
}
function rail(z, h = 0.32, x = 0) {
  for (const s of [-1, 1]) {
    block(x + s * 0.47, h / 2, z, 0.035, h, 0.04, steel);
    block(x + s * 0.47, 0.02, z - 0.16, 0.05, 0.04, 0.36, steel);
  }
  block(x, h, z, 1, 0.055, 0.05, orange);
}
export function mount(el) {
  host = el;
  if (!renderer) {
    renderer = new T.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(min(2, devicePixelRatio));
  }
  host.replaceChildren(renderer.domElement);
}
const runs =
  "jog skip bound straight knees switchRun accel returnRun tempo sprint quick mini three two hurdle approach high".split(
    " ",
  );
const floors = "floor bird bug bridge back ytw plank copen rotate push".split(
  " ",
);
const wide = "jav over shot chest broad box approach hurdle high".split(" ");
export function frame(id, t, angle) {
  idx = 0;
  const is = (...ids) => ids.includes(id),
    q = wave(t),
    u = t * 2 * PI,
    fast = smooth(t / 0.25) * (1 - smooth((t - 0.43) / 0.57)),
    floor = floors.includes(id);
  let hip = V(0, 0.95, 0),
    lean = 0,
    yaw = 0,
    shoulder,
    head,
    gear,
    ballPos,
    flight = 0,
    shoeDir = 1,
    face = V(0, 0, 1),
    across = V(1, 0, 0),
    center = V(0, 0.96, 0),
    extent = 2.34;
  const settle = smooth(t / 0.23) * (1 - smooth((t - 0.81) / 0.19));
  let kind = id,
    phase = u,
    amp = 0.85,
    lift = 0.3,
    reach = 0;
  if (runs.includes(id)) {
    if (is("switchRun")) {
      kind = ["straight", "quick", "knees"][min(2, Math.floor(t * 3))];
      phase = u * 3;
    }
    const accel = is("accel", "approach");
    if (accel) {
      phase = u * (1.4 + t);
      lean = 0.37 - 0.29 * t;
      amp = 0.5 + 0.65 * t;
    } else lean = is("sprint") ? 0.17 : 0.08;
    if (is("returnRun")) {
      phase = u * 2;
      amp = 0.94 - 0.56 * smooth((t - 0.6) / 0.4);
      lift = 0.34;
      block(0, 0.01, 1.4 - t * 2.8, 1.4, 0.02, 0.07, white);
    }
    if (is("sprint")) {
      amp = 1.14;
      lift = 0.43;
    }
    if (is("three", "two", "mini", "hurdle")) {
      const count = is("three") ? 3 : is("two") ? 2 : is("mini") ? 4 : 1;
      phase = PI * (count * t - 0.5 * count + 0.5);
      const period = is("mini") ? 0.25 : 1,
        delta = ((t - 0.5 + period * 1.5) % period) - period * 0.5;
      reach =
        max(
          0,
          cos(
            (clamp(
              Math.abs(delta) /
                (is("mini") ? 0.12 : is("hurdle") ? 0.41 : 0.23),
            ) *
              PI) /
              2,
          ),
        ) ** 2;
      const z = -delta * (is("mini") ? 4.8 : 4);
      rail(z, is("hurdle") ? 0.72 : is("mini") ? 0.18 : 0.28);
      if (is("mini")) {
        rail(z - 1.2, 0.18);
        rail(z + 1.2, 0.18);
      }
      flight = reach * (is("hurdle") ? 0.38 : is("two") ? 0.27 : 0.12);
      lean += reach * (is("hurdle") ? 0.42 : 0.08);
    }
    if (is("high")) {
      flight = 0.46 * sin(PI * clamp((t - 0.29) / 0.7));
      hip.z = 0.54 * t - 0.25;
      rail(0.68, 1.23, 0.72);
      block(0.72, 0.22, 1.25, 1.8, 0.44, 0.9);
      phase = (PI / 2) * smooth(t / 0.44);
      extent = 2.9;
    }
    if (is("approach")) block(0, 0.01, 1.4 - t * 1.85, 1, 0.02, 0.18, white);
    if (is("bound")) flight = 0.19 * Math.abs(cos(phase)) ** 2;
    if (kind === "quick") {
      amp = 0.36;
      lift = 0.11;
      phase *= 2;
    }
    if (kind === "jog") {
      amp = 0.6;
      lift = 0.19;
    }
    if (kind === "knees" || kind === "skip") {
      lift = 0.46;
      amp = 1.05;
    }
    if (kind === "skip") flight = 0.11 * wave(4 * t);
    hip.y += flight + 0.04 * sin(phase) ** 2;
  } else if (is("dead", "rdl", "snap", "single", "row", "fastrow", "pull")) {
    const hinge = is("row", "fastrow")
      ? 1
      : is("snap", "pull")
        ? 1 - fast
        : is("dead")
          ? 1 - q
          : q;
    lean = hinge * (is("single") ? 1.28 : is("dead") ? 0.95 : 1.05);
    hip.z = -hinge * (is("single") ? 0.14 : 0.27);
    hip.y -= hinge * (is("dead") ? 0.34 : 0.12);
    if (is("dead", "rdl", "row", "fastrow", "pull")) {
      const pull = is("row") ? q : is("fastrow") ? fast : 0;
      gear = V(
        0,
        hip.y +
          0.5 * cos(lean) -
          0.65 -
          (is("dead") ? 0.06 * hinge : 0) +
          0.36 * pull +
          (is("pull") ? 0.61 * fast : 0),
        0.14 + 0.07 * hinge - 0.15 * pull,
      );
    }
  } else if (
    is(
      "front",
      "squat",
      "split",
      "barSplit",
      "bulgarian",
      "hold",
      "press",
      "step",
    )
  ) {
    const split = is("split", "barSplit", "bulgarian", "hold");
    const f = is("hold") ? settle : is("press") ? wave(min(1, t * 2.6)) : q;
    hip.y -= f * (is("press") ? 0.13 : split ? 0.27 : 0.37);
    hip.z = -f * (split ? 0.035 : 0.18);
    lean = f * (is("squat") ? 0.57 : is("front") ? 0.32 : 0.16);
    if (is("bulgarian")) bench(-0.55, 0.34, 0.36);
    if (is("step")) {
      bench(0.36, 0.32, 0.48);
      hip.set(0, 0.9 + 0.37 * fast, -0.07 + 0.4 * fast);
      lean = 0.22 * (1 - fast);
    }
  } else if (is("plate", "lunge", "shift", "side", "cross")) {
    hip.x = is("shift")
      ? 0.25 * sin(u)
      : is("side", "cross")
        ? 1.04 * (q - 0.5)
        : 0.4 * q;
    hip.y -= is("side", "cross") ? 0.09 : is("shift") ? 0.11 : 0.14 + 0.18 * q;
    lean = is("shift") ? 0.04 : 0.24 * q;
  } else if (is("calf", "raise")) hip.y += 0.105 * (is("calf") ? settle : q);
  else if (is("box", "broad", "cmj", "shrug", "pogo")) {
    const air = clamp((t - 0.29) / 0.4),
      dip = wave(min(1, t / 0.32)) + wave(clamp((t - 0.63) / 0.34));
    flight =
      sin(air * PI) *
      (is("pogo") ? 0.105 : is("cmj") ? 0.19 : is("box") ? 0.51 : 0.32);
    if (is("box")) {
      bench(0.54, 0.36, 0.72);
      flight += 0.36 * smooth(air);
      hip.z = -0.43 + air * 0.96;
    }
    if (is("broad")) hip.z = -0.65 + air * 1.3;
    hip.y += flight - dip * (is("pogo") ? 0.035 : 0.24);
    lean = 0.49 * dip * (is("pogo") ? 0.1 : 1);
    hip.z -= lean * 0.25;
  } else if (is("wall", "drive")) {
    lean = is("wall") ? 0.31 + 0.08 * q : 0.52;
    hip.z = 0.28;
    hip.y = is("drive") ? 0.82 : 0.91;
    for (const i of [-1, 1]) block(0.53 * i, 1, 1.09, 0.03, 2, 0.03, steel);
    for (const y of [0.04, 0.6, 1.35, 1.94])
      block(0, y, 1.09, 1.09, 0.026, 0.026, blue);
  } else if (is("jav", "shot", "over", "chest", "twist")) {
    yaw = is("twist")
      ? -0.74 + 1.48 * q
      : is("jav", "shot")
        ? -0.91 * (1 - fastThrow(t)) + 0.12
        : 0;
    hip.y -= 0.14 * (1 - fastThrow(t)) * (is("twist") ? 0 : 1);
    hip.z = 0.12 * fastThrow(t);
  }
  shoulder = add(hip, 0, 0.52 * cos(lean), 0.52 * sin(lean));
  across.set(cos(yaw), 0, -sin(yaw));
  face.set(sin(yaw), 0, cos(yaw));
  if (is("front", "squat", "barSplit", "press"))
    gear = add(
      shoulder,
      0,
      0.045 + (is("press") ? 0.59 * fastThrow(t) : 0),
      is("squat", "barSplit") ? -0.105 : 0.135,
    );
  if (is("plate")) ballPos = add(shoulder, 0, -0.14, 0.24);
  if (is("twist"))
    ballPos = add(hip, 0.43 * sin(yaw), 0.03 + 0.63 * q, 0.42 * cos(yaw));
  if (is("chest", "over", "shot", "jav")) {
    const f = fastThrow(t),
      after = clamp((t - 0.61) / 0.39);
    ballPos = is("chest")
      ? add(shoulder, 0, -0.1 + 0.17 * f, 0.22 + 0.46 * f)
      : is("over")
        ? add(shoulder, 0, 0.61 - 0.2 * f, -0.18 + 0.72 * f)
        : is("shot")
          ? add(shoulder, -0.16, 0.07 + 0.36 * f, 0.1 + 0.47 * f)
          : add(shoulder, -0.24, 0.05 + 0.36 * f, -0.65 + 1.16 * f);
    if (is("jav")) {
      ballPos.x = -0.24;
      ballPos.z += 0.32 * (1 - f);
    }
    const projectile = add(
      ballPos,
      0,
      after * 0.65 - 0.69 * after ** 2,
      after * 1.5,
    );
    if (is("jav")) {
      rod(
        add(projectile, 0, -0.21, -1.18),
        add(projectile, 0, 0.21, 1.18),
        0.019,
        orange,
      );
      dot(projectile, 0.04, white);
      extent = 3.5;
    } else dot(projectile, is("shot") ? 0.063 : 0.14, orange);
  }
  if (floor) {
    center.y = 0.51;
    extent = 2.36;
    if (is("floor", "bug", "bridge")) {
      const a = is("bridge") ? 0.35 * q : 0;
      hip.set(0, 0.125 + a, 0);
      shoulder.set(0, 0.135, -sqrt(0.52 ** 2 - a * a));
      face.set(0, 1, 0);
      shoeDir = 1;
      if (is("floor")) gear = add(shoulder, 0, 0.31 + 0.33 * q, 0.07);
    } else if (is("bird", "push", "back", "ytw")) {
      hip.set(0, is("bird") ? 0.53 : is("push") ? 0.54 - 0.14 * q : 0.13, 0);
      shoulder.set(
        0,
        is("bird")
          ? 0.58
          : is("push")
            ? 0.85 - 0.23 * q
            : 0.16 + (is("back") ? 0.18 * q : 0),
        0.5,
      );
      face.set(0, -1, 0);
      shoeDir = -1;
      if (is("push")) bench(0.62, 0.33, 0.46);
    } else {
      const roll = is("rotate") ? q * 1.32 : 0;
      hip.set(
        0,
        is("copen")
          ? 0.51 - 0.19 * (1 - settle)
          : 0.34 - (is("plank") ? 0.19 * (1 - settle) : 0),
        0,
      );
      shoulder.set(0, 0.47, 0.51);
      across.set(sin(roll), cos(roll), 0);
      face.set(cos(roll), -sin(roll), 0);
      if (is("copen")) bench(-0.45, 0.54, 0.26, 0.52);
    }
  }
  head = shoulder
    .clone()
    .addScaledVector(shoulder.clone().sub(hip).normalize(), 0.235);
  rod(hip, shoulder, 0.125, blue, ball, 0.18);
  dot(hip, 0.174, navy, 0.123, 0.133);
  rod(shoulder, head, 0.069, steel);
  dot(head, 0.119, white, 0.144, 0.124);
  dot(head.clone().addScaledVector(face, 0.105), 0.066, navy, 0.046, 0.066);
  rod(
    shoulder.clone().addScaledVector(across, -0.19),
    shoulder.clone().addScaledVector(across, 0.19),
    0.092,
    mint,
  );
  if (gear) bar(gear, is("fastrow", "pull"));
  if (is("plate", "twist"))
    rod(add(ballPos, 0, 0, -0.03), add(ballPos, 0, 0, 0.03), 0.174, orange);
  for (const s of [-1, 1]) {
    const R = s < 0,
      H = hip
        .clone()
        .addScaledVector(
          floor && is("plank", "rotate", "copen") ? up : V(1, 0, 0),
          s * 0.105,
        ),
      S = shoulder.clone().addScaledVector(across, s * 0.195);
    let A = V(0.15 * s, 0.075, 0),
      K,
      E,
      W = add(S, s * 0.075, -0.635, 0.075),
      toe = V(0, 0, 0.17),
      kPole = V(0.08 * s, 0, 1),
      ePole = V(s * 0.35, 0, -1);
    if (runs.includes(id)) {
      const cycle = phase + (R ? 0 : PI),
        swing = sin(cycle),
        forward = max(0, swing),
        back = max(0, -swing);
      let thigh = 0.16 + amp * swing,
        shin = thigh - (0.5 + 0.98 * max(0, -cos(cycle)) + 0.3 * forward);
      if (kind === "straight") {
        thigh = 0.58 * swing;
        shin = thigh - 0.06;
      }
      if (kind === "knees" || kind === "skip") {
        thigh = 0.04 + 1.46 * forward;
        shin = -0.28 * back - 0.22;
      }
      if (kind === "quick") {
        thigh = 0.28 * swing;
        shin = thigh - 0.29;
      }
      if (is("hurdle", "two", "three", "mini")) {
        const lead = R;
        thigh += ((lead ? 1.51 : 0.65) - thigh) * reach;
        shin +=
          ((lead && is("hurdle") ? 1.18 : lead ? 0.06 : -1.4) - shin) * reach;
      }
      if (is("high")) {
        thigh = R ? 1.42 * smooth(t / 0.45) : 0;
        shin = R ? -0.18 : -0.32;
      }
      K = add(H, 0, -0.44 * cos(thigh), 0.44 * sin(thigh));
      if (is("hurdle") && !R)
        K = add(
          H,
          0.41 * reach,
          -0.44 * cos(thigh) * (1 - reach),
          0.44 * sin(thigh),
        );
      A = add(K, 0, -0.44 * cos(shin), 0.44 * sin(shin));
      if (is("hurdle") && !R) A.x -= 0.23 * reach;
      // 支撐期固定落地高度，擺動期讓腳跟回收，再向前送膝。
      if (!is("high") && kind !== "straight") {
        const airK = K,
          airA = A;
        const recovery = max(0, cos(cycle));
        const z = 0.32 * amp * swing - 0.25 * recovery;
        A.set(
          H.x,
          0.075 +
            flight +
            lift * recovery ** 1.35 +
            0.135 * forward ** 3 +
            0.12 * back ** 3,
          z,
        );
        if (kind === "knees" || kind === "skip") {
          A.z = 0.31 * forward - 0.08 * back;
          A.y = 0.075 + flight + 0.44 * forward + 0.07 * recovery;
        }
        K = joint(H, A, V(0, 0, 1), 0.445);
        K = mix(K, airK, reach);
        A = mix(A, airA, reach);
      }
      A.y = max(0.075, A.y);
      toe.y = -min(0.11, A.y - 0.075) * back;
      const arm = -swing * 0.91;
      E = add(S, s * 0.045, -0.32 * cos(arm), 0.32 * sin(arm));
      W = add(E, 0, 0.305 * sin(arm), 0.305 * cos(arm));
      if (is("high")) {
        E = null;
        W = add(S, s * 0.045, 0.59 * max(0, sin(PI * t)), 0.23);
      }
    } else if (is("cross", "side")) {
      const p = clamp((t < 0.5 ? t : 1 - t) * 2),
        f = R ? smooth(p * 2) : smooth(p * 2 - 1),
        delta = R ? min(1, 2 * p) : max(0, 2 * p - 1);
      A.set(
        -0.52 + s * 0.16 + 1.04 * f,
        0.075 + 0.135 * sin(PI * delta),
        is("cross") && R ? 0.26 * (t < 0.5 ? 1 : -1) * sin(PI * p) : 0,
      );
      if (is("side")) {
        A.x = -0.52 + s * 0.16 + 1.04 * (R ? smooth(p * 2 - 1) : smooth(p * 2));
        A.y = 0.075 + 0.14 * sin(PI * (R ? max(0, 2 * p - 1) : min(1, 2 * p)));
      }
      if (is("cross")) {
        A.x = -0.52 + s * 0.16 + 1.04 * f;
        A.z = R ? 0.29 * (t < 0.5 ? 1 : -1) * sin(PI * p) : 0;
      }
      W = add(S, s * 0.23, -0.32, 0.32);
    } else if (is("shift", "plate", "lunge")) {
      A.x = s * (is("shift") ? 0.39 : 0.54);
      W = add(S, -s * 0.11, -0.13, 0.26);
      kPole.x = s * 0.45;
    } else if (is("split", "barSplit", "hold", "bulgarian")) {
      A.z = R ? 0.34 : -0.48;
      if (!R) {
        A.y = is("bulgarian") ? 0.4 : 0.155;
        toe.set(0, -0.08, is("bulgarian") ? -0.16 : 0.11);
      }
    } else if (is("step")) {
      if (R) A.set(-0.12, 0.4, 0.35);
      else A.set(0.12, 0.075 + 0.72 * fast, -0.19 + 0.86 * fast ** 2);
      W = add(S, 0, -0.39, s * (0.34 - 0.64 * fast));
    } else if (is("calf", "raise")) {
      A.y += hip.y - 0.95;
      toe.y = 0.075 - A.y;
      if (is("raise")) {
        rod(add(W, 0, 0, -0.14), add(W, 0, 0, 0.14), 0.024, steel);
        for (const i of [-1, 1]) dot(add(W, 0, 0, 0.115 * i), 0.075, orange);
      }
    } else if (is("toe")) toe.y = 0.13 * q;
    else if (is("single", "swing", "hip", "ankle", "balance")) {
      if (R) {
        if (is("single")) A = add(H, 0, -0.86 * cos(lean), -0.86 * sin(lean));
        if (is("swing"))
          A = add(H, 0, -0.86 * cos(0.84 * sin(u)), 0.86 * sin(0.84 * sin(u)));
        if (is("hip", "ankle", "balance")) {
          K = add(
            H,
            -0.39 * sin(q * 1.3) * (is("hip") ? 1 : 0),
            is("hip") ? -0.09 : -0.29,
            is("hip") ? 0.42 * cos(q * 1.3) : 0.31,
          );
          A = add(K, 0, -0.43, -0.025);
          if (is("ankle")) toe.y = 0.22 * q - 0.11;
        }
      }
      if (is("balance")) {
        K = null;
        A = mix(V(-0.15, 0.075, 0), A, settle);
      }
      if (!is("single")) W = add(S, s * 0.53, -0.31, 0.03);
    } else if (is("wall", "drive")) {
      if (is("drive")) {
        A.z = R ? 0.58 : -0.18;
        S.z += 0.025 * settle;
      }
      W.set(S.x, 1.35, 1.04);
      ePole.x = s;
    } else if (is("pogo", "cmj", "box", "broad", "shrug")) {
      A.y += flight;
      A.z = is("box", "broad") ? hip.z + lean * 0.25 : 0;
      if (is("box")) A.y += 0.13 * sin(PI * clamp((t - 0.29) / 0.4));
      if (is("shrug")) {
        S.y += flight * 0.25;
        W.y += flight * 0.25;
      } else if (!is("pogo")) {
        const a = 2.14 * sin(PI * clamp((t - 0.19) / 0.71)) - lean * 1.5;
        W = add(S, 0, -0.63 * cos(a), 0.63 * sin(a));
      }
    } else if (is("shot", "jav", "chest", "over", "twist")) {
      A.z = R ? -0.26 : 0.29;
      W = is("shot", "jav")
        ? R
          ? ballPos
          : add(S, 0.08, -0.14, 0.51 - 0.52 * fastThrow(t))
        : add(ballPos, s * 0.14, 0, 0);
      ePole.set(s, -0.7, -0.5);
    } else if (is("floor", "bug", "bridge")) {
      A.set(s * 0.16, 0.075, 0.65);
      kPole.set(0, 1, 0);
      toe.set(0, 0.055, 0.16);
      if (is("bridge") && R) A = add(H, 0, 0.48, 0.68);
      W = add(S, s * 0.12, -0.06, 0.61);
      if (is("bug")) {
        const f = wave(t),
          leg = R ? f : 1 - f,
          arm = 1 - leg;
        K = add(H, 0, 0.44 * cos(leg * 1.22), 0.44 * sin(leg * 1.22));
        A = add(K, 0, -0.08 * leg, 0.44);
        W = add(S, 0, 0.64 * cos(arm * 1.41), -0.64 * sin(arm * 1.41));
      }
    } else if (is("bird")) {
      const f = R ? max(0, sin(u)) : max(0, -sin(u)),
        g = R ? max(0, -sin(u)) : max(0, sin(u));
      K = add(H, 0, -0.445 * cos((f * PI) / 2), -0.445 * sin((f * PI) / 2));
      A = add(K, 0, 0.05, -0.43);
      toe.z = -0.17;
      W = add(S, 0, -0.53 * cos((g * PI) / 2), 0.57 * sin((g * PI) / 2));
      E = mix(S, W, 0.5);
    } else if (is("back", "ytw", "push")) {
      A.set(s * 0.13, 0.075, is("push") ? -0.76 : -0.87);
      toe.set(0, 0, -0.16);
      kPole.set(0, -1, 0);
      if (is("push")) {
        K = mix(H, A, 0.5);
        W.set(s * 0.26, 0.38, 0.63);
        ePole.set(s * 0.42, 0, -1);
      }
      if (is("back")) W = add(S, s * 0.095, -0.035, -0.62);
      if (is("ytw")) {
        const f = smooth(t * 3 - 0.55),
          g = smooth(t * 3 - 1.6),
          a = 0.58 + f * 0.99 + g * 0.66;
        E = add(S, s * 0.32 * sin(a), 0.025, 0.32 * cos(a));
        W = add(
          E,
          s * 0.31 * sin(a) * (1 - g),
          0.03,
          0.31 * (cos(a) * (1 - g) + g),
        );
      }
    } else if (is("plank", "rotate", "copen")) {
      A.set(0, is("copen") ? (R ? 0.23 : 0.68) : R ? 0.072 : 0.2, -0.83);
      toe.set(0.16, 0, 0);
      kPole.set(1, 0, 0);
      if (R) {
        E = V(0, 0.065, 0.51);
        W = V(0.31, 0.06, 0.51);
      } else
        W = add(
          S,
          0.61 * sin(q * 2.3) * (is("rotate") ? 1 : 0),
          0.61 * cos(is("rotate") ? q * 2.3 : 0),
          -0.04,
        );
    }
    if (gear) {
      W = add(gear, s * (is("floor") ? 0.31 : 0.286), 0, 0);
      if (is("front")) ePole.set(0.12 * s, -0.15, 1);
      if (is("press")) ePole.set(s, -1, 0.28);
      if (is("squat", "barSplit")) ePole.set(s, -1, -0.45);
      if (is("floor")) ePole.set(s, 0, 0.44);
      if (is("pull")) ePole.set(s, 1, 0);
    }
    K ??= joint(H, A, kPole, 0.445);
    E ??= joint(S, W, ePole, 0.325);
    rod(H, K, 0.083, blue);
    rod(K, A, 0.06, white);
    dot(K, 0.084, mint);
    dot(A, 0.061, navy);
    rod(A, A.clone().add(toe), 0.061, orange);
    dot(A.clone().add(toe), 0.06, orange);
    rod(S, E, 0.058, mint);
    rod(E, W, 0.046, white);
    dot(S, 0.075, mint);
    dot(E, 0.061, steel);
    dot(W, 0.061, white);
  }
  for (let i = idx; i < pool.length; i++) pool[i].visible = false;
  if (wide.includes(id)) extent = max(extent, 2.85);
  if (is("press", "over", "shrug", "box", "high", "cmj")) center.y = 1.17;
  if (is("press")) extent = 2.8;
  if (is("step")) {
    center.y = 1.14;
    extent = 2.58;
  }
  if (is("box", "high", "over")) {
    center.y = 1.36;
    extent = 3.13;
  }
  if (is("bound", "two", "three", "mini", "skip")) {
    center.y = 1.06;
    extent = 2.52;
  }
  if (is("cross", "side")) extent = 2.8;
  if (is("jav", "shot", "over", "chest")) center.z = 0.36;
  const w = host.clientWidth,
    h = host.clientHeight,
    aspect = w / h;
  if (!w || !h) return;
  if (
    renderer.domElement.clientWidth !== w ||
    renderer.domElement.clientHeight !== h
  )
    renderer.setSize(w, h);
  const scale = max(
    extent / 2,
    (floor ? 1.41 : wide.includes(id) ? 1.58 : 1.04) / aspect,
  );
  camera.left = -scale * aspect;
  camera.right = scale * aspect;
  camera.top = scale;
  camera.bottom = -scale;
  const a = [0, PI / 2, PI, is("jav", "shot") ? -0.98 : 0.86][angle],
    elev = floor ? (is("ytw") ? 1.17 : 0.42) : 0.13;
  camera.position.copy(
    add(center, 6 * sin(a) * cos(elev), 6 * sin(elev), 6 * cos(a) * cos(elev)),
  );
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
function fastThrow(t) {
  return smooth((t - 0.21) / 0.4);
}
