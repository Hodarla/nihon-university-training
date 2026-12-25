// World axes in metres: +Z forward, +Y up, negative X on athlete's right.
import { Vector3 as V3 } from "./three.module.min.js";
const v = (...a) => new V3(...a),
  offset = (p, ...a) => p.clone().add(v(...a));
const { PI, sin, cos, min, max, sqrt } = Math;
const unit = (x) => max(0, min(1, x)),
  ease = (x) => unit(x) ** 2 * (3 - 2 * unit(x)),
  step = (t, a, b) => ease((t - a) / (b - a)),
  mix = (a, b, t) => a + (b - a) * t;
const frac = (x) => x - Math.floor(x);
// Shape-preserving cubic interpolation. Flatten tangents at local extrema.
function curve(t, rows) {
  let i = 0;
  while (i < rows.length - 2 && t > rows[i + 1][0]) i++;
  const a = rows[i],
    b = rows[i + 1],
    dt = b[0] - a[0],
    u = unit((t - a[0]) / dt);
  return a.slice(1).map((x, j) => {
    const k = j + 1,
      slope = (n) =>
        (rows[n + 1][k] - rows[n][k]) / (rows[n + 1][0] - rows[n][0]);
    const tangent = (n) => {
      if (n === 0 || n === rows.length - 1) return 0;
      const l = slope(n - 1),
        r = slope(n);
      return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
    };
    return (
      mix(x, b[k], ease(u)) +
      dt * u * (1 - u) * ((1 - u) * tangent(i) - u * tangent(i + 1))
    );
  });
}
const running =
  "jog skip bound straight knees switchRun accel returnRun tempo sprint quick mini three two hurdle approach high".split(
    " ",
  );
const jumping = "pogo box broad cmj shrug".split(" ");
const throwing = "shot jav over chest".split(" ");
export const sports = [...running, ...jumping, ...throwing];
function swingArm(S, s, a, b = 1.53) {
  const E = offset(S, s * 0.027, -0.318 * cos(a), 0.318 * sin(a));
  return {
    E,
    W: offset(E, -s * 0.036, -0.316 * cos(a + b), 0.316 * sin(a + b)),
  };
}
function foot(pitch = 0, turn = 0) {
  return v(
    0.17 * sin(turn) * cos(pitch),
    0.17 * sin(pitch),
    0.17 * cos(pitch) * cos(turn),
  );
}
const stride = [
  // step, ankle fore/aft, clearance, shoe pitch, humerus angle
  [-0.12, 0.32, 0.165, 0.09, -0.93],
  [0, 0.115, 0, 0, -0.45],
  [0.105, -0.095, 0, 0, 0.04],
  [0.215, -0.315, 0.084, -0.51, 0.59],
  [0.3, -0.493, 0.237, -0.81, 0.88],
  [0.42, -0.46, 0.454, -1.06, 0.74],
  [0.54, -0.215, 0.561, -0.87, 0.25],
  [0.68, 0.135, 0.51, -0.35, -0.52],
  [0.77, 0.305, 0.394, -0.04, -0.9],
  [0.88, 0.32, 0.165, 0.09, -0.93],
  [1, 0.115, 0, 0, -0.45],
  [1.105, -0.095, 0, 0, 0.04],
];
function run(id, t, env) {
  const is = (...a) => a.includes(id),
    hurdles = is("hurdle", "mini", "two", "three"),
    full = is("hurdle");
  let cycle = t,
    lean = 0.095,
    len = 1,
    height = 1,
    arm = 1,
    hop = 0.057,
    base = 0.887;
  if (is("jog")) {
    len = 0.72;
    height = 0.56;
    arm = 0.6;
    hop = 0.035;
  }
  if (is("sprint")) {
    height = 1.12;
    arm = 1.08;
    lean = 0.16;
    hop = 0.069;
  }
  if (is("quick")) cycle = t * 2;
  if (is("switchRun")) cycle = 4 * t;
  if (is("bound")) {
    len = 1.13;
    height = 1.11;
    hop = 0.157;
    arm = 1.14;
  }
  if (is("approach", "accel")) {
    cycle = 1.45 * t + 0.55 * t * t;
    lean = mix(0.35, 0.085, t);
    len = 0.62 + 0.44 * t;
    arm = 0.75 + 0.32 * t;
    height = 0.64 + 0.45 * t;
  }
  if (is("returnRun")) {
    cycle = 2.38 * t - 0.38 * t * t;
    const decel = step(t, 0.54, 1);
    len = 1 - 0.48 * decel;
    height = 1 - 0.56 * decel;
    arm = 1 - 0.52 * decel;
    lean = 0.13 - 0.09 * decel;
  }
  const straight = is("straight")
    ? 1
    : is("switchRun")
      ? 1 - step(t, 0.21, 0.29)
      : 0;
  const knees = is("knees", "skip")
    ? 1
    : is("switchRun")
      ? step(t, 0.71, 0.79)
      : 0;
  const quick = is("quick") ? 1 : is("switchRun") ? 1 - straight - knees : 0;
  len *= 1 - 0.63 * quick;
  height *= 1 - 0.75 * quick;
  arm *= 1 - 0.56 * quick - 0.35 * straight;
  hop *= 1 - 0.62 * quick;
  if (knees || straight) lean = 0.028;
  if (is("skip")) {
    const n = frac(t * 2);
    cycle =
      (Math.floor(t * 2) +
        curve(n, [
          [0, 0],
          [0.27, 0.27],
          [0.5, 0.32],
          [0.72, 0.58],
          [1, 1],
        ])[0]) /
      2;
  }
  if (is("mini")) cycle = 2 * t;
  // Start from a right-foot landing. Three intervening steps: L R L.
  // Two-step example: L R. The landing leg then alternates.
  const rhythm = is("three", "two"),
    interval = is("three") ? 0.179 : 0.234,
    last = is("three") ? 0.537 : 0.468;
  if (rhythm) cycle = t / (2 * interval);
  if (full)
    cycle = mix(
      0.5 + (t - 0.045) * 1.26,
      1 + (t - 0.851) * 1.25,
      step(t, 0.21, 0.77),
    );
  const p = frac(2 * cycle),
    loft = sin(PI * unit((p - 0.28) / 0.72)) ** 2;
  let y = base - 0.026 * sin(PI * unit(p / 0.32)) + hop * loft;
  if (straight) y = mix(y, 0.948 + 0.024 * loft, straight);
  if (is("skip")) y = 0.906 + 0.087 * sin(PI * frac(t * 4)) ** 2;
  const stepWidth = 1.01 * len;
  const distance = is("returnRun")
    ? 2 * (cycle - (0.52 * max(0, cycle - 1) ** 2) / 2)
    : is("accel", "approach")
      ? 2 * cycle * (0.62 + 0.22 * t)
      : 2 * cycle * stepWidth;
  env.lane(distance);
  if (is("approach", "returnRun"))
    env.block(
      0,
      0.004,
      (is("approach") ? 4.1 : 2.55) - cycle * 2,
      0.99,
      0.008,
      is("approach") ? 0.18 : 0.065,
      0xf4f6ff,
    );
  let crossing = 0,
    lead = -1,
    local = t;
  if (hurdles) {
    if (is("mini")) {
      local = frac(4 * t);
      lead = Math.floor(4 * t) % 2 ? -1 : 1;
      for (let j = -1; j <= 4; j++) env.rail((j + 0.64 - 4 * t) * 1.06, 0.155);
      crossing = sin(PI * unit((local - 0.17) / 0.83)) ** 2;
      y += 0.085 * crossing;
      lean += 0.045 * crossing;
    } else {
      if (rhythm) lead = is("two") ? 1 : -1;
      const z = full
        ? (0.55 - t) * 4.65
        : ((is("three") ? 0.823 : 0.79) - t) / interval;
      env.rail(z, full ? 0.738 : 0.25);
      const start = full ? 0.182 : last + 0.34 * interval,
        end = full ? 0.851 : 1;
      local = unit((t - start) / (end - start));
      crossing = 4 * local * (1 - local);
      y = mix(
        y,
        0.931 + (full ? 0.265 : is("two") ? 0.203 : 0.105) * crossing,
        step(t, full ? 0.08 : last, start) * (1 - step(t, end, end + 0.075)),
      );
      lean += (full ? 0.49 : 0.11) * crossing;
    }
  }
  const hip = v(0, y, 0),
    yaw = -0.115 * cos(2 * PI * (cycle - 0.18)) * arm;
  return {
    hip,
    lean,
    yaw,
    pelvis: -yaw * 0.62,
    limb(s, H, S) {
      const phase = frac(cycle + (s < 0 ? 0 : 0.5));
      let [z, h, pitch, a] = curve(phase, stride);
      z *= len;
      h *= height;
      a *= arm;
      if (quick) {
        pitch *= 1 - 0.48 * quick;
      }
      if (straight) {
        const angle = 0.48 * sin(2 * PI * (phase - 0.59));
        z = mix(z, 0.882 * sin(angle), straight);
        h = mix(h, 0.882 * (1 - cos(angle)) + 0.018 * loft, straight);
        pitch = mix(pitch, max(-0.16, angle * 0.35), straight);
        a = mix(a, -angle * 1.42, straight);
      }
      if (knees) {
        const f = curve(phase, [
          [0, 0],
          [0.21, 0],
          [0.42, 0.24],
          [0.65, 1],
          [0.81, 0.94],
          [1, 0],
        ])[0];
        z = mix(z, 0.394 * f - 0.064 * sin(phase * 2 * PI), knees);
        h = mix(h, 0.444 * f, knees);
        pitch = mix(pitch, 0.066 * f, knees);
        a = mix(a, 0.72 * sin(2 * PI * (phase - 0.04)), knees);
      }
      if (is("skip")) {
        const beat = frac(t * 2),
          support = (Math.floor(t * 2) % 2 === 0) === s < 0,
          bounce = sin(PI * frac(t * 4)) ** 2;
        const lifted = support
          ? step(beat, 0.62, 1)
          : 1 - step(beat, 0.5, 0.935);
        h = 0.088 * bounce + 0.455 * lifted;
        z = 0.376 * lifted - 0.073 * sin(PI * beat);
        a = 0.73 - 1.46 * lifted;
        pitch = 0.06 * lifted;
      }
      let A = v(H.x, 0.075 + h, z),
        pole = v(0, 0, 1),
        turn = 0,
        elbow = 1.55 + 0.17 * sin(phase * PI * 2);
      if (hurdles) {
        const front = s === lead;
        if (is("mini")) {
          A.y = mix(A.y, front ? 0.513 : 0.47, crossing);
          A.z = mix(A.z, front ? 0.246 : -0.28, crossing);
          pitch *= 1 - crossing;
        } else {
          const active = full
            ? step(t, 0.086, 0.182) * (1 - step(t, 0.851, 0.998))
            : step(t, last, last + 0.34 * interval);
          const row = front
            ? curve(local, [
                [0, 0.11, 0.36, -0.68, -0.74],
                [0.23, 0.485, 0.89, 0.01, -0.99],
                [0.44, 0.793, 0.985, 0.035, -1.05],
                [0.62, 0.716, 0.875, 0.04, -0.78],
                [0.83, 0.43, 0.32, -0.04, -0.34],
                [1, 0.092, 0.075, 0, 0.22],
              ])
            : curve(local, [
                [0, -0.36, 0.193, -0.8, 0.81],
                [0.22, -0.535, 0.508, -1.03, 1.03],
                [0.45, -0.401, 0.871, -0.46, 0.9],
                [0.66, -0.245, 0.999, -0.2, 0.36],
                [0.8, -0.055, 0.892, -0.29, -0.32],
                [1, 0.245, 0.535, -0.37, -0.88],
              ]);
          let [az, ay, ap, aa] = row;
          const fold = sin(PI * unit((local - 0.16) / 0.84)) ** 2;
          if (!full) {
            az *= 0.66;
            ay = 0.075 + (ay - 0.075) * (is("two") ? 0.75 : 0.6);
            if (!front) {
              ay += 0.039 * (1 - step(local, 0, 0.22));
              az += 0.05 * (1 - step(local, 0, 0.22));
            }
            if (front) ay += 0.156 * (1 - step(local, 0, 0.27));
          }
          if (!front) {
            pole.set(s * (full ? 2.05 : 0.25) * fold, 0, 1 - 0.58 * fold);
            turn = s * fold * (full ? 1.08 : 0.17);
          }
          A.lerp(
            v(H.x + (front ? 0 : s * fold * (full ? 0.245 : 0.06)), ay, az),
            active,
          );
          if (full && !front) {
            aa += 0.34 * crossing;
            elbow = mix(elbow, 0.37, crossing);
          }
          // Plant the takeoff foot and pivot about the forefoot before leaving the track.
          if (rhythm && !front && t >= last && t <= last + 0.34 * interval) {
            const roll = step(
              t,
              last + 0.109 * interval,
              last + 0.34 * interval,
            );
            A.y = 0.075 + 0.111 * roll;
            A.z = 0.115 - (t - last) / interval + 0.038 * roll;
            ap = -Math.asin((0.111 * roll) / 0.17);
            pitch = ap;
          }
          a = mix(a, aa, active);
          pitch = mix(pitch, ap, active);
        }
      }
      // Keep the shoe within reach on the airborne leg, retaining ground contact in stance.
      const reach = H.distanceTo(A);
      if (reach > 0.884) A.lerp(H, 1 - 0.884 / reach);
      const toe = foot(
        max(pitch, -Math.asin(min(1, max(0, A.y - 0.075) / 0.17))),
        turn,
      );
      return { A, toe, kPole: pole, ...swingArm(S, s, a, elbow) };
    },
  };
}
function jump(id, t, env) {
  const box = id === "box",
    broad = id === "broad",
    pogo = id === "pogo",
    shrug = id === "shrug",
    high = id === "high";
  const time = pogo ? frac(t * 3) : t;
  const launch = high ? 0.47 : 0.315,
    land = high ? 1.28 : 0.696;
  const f = unit((time - launch) / (land - launch)),
    arc = 4 * f * (1 - f);
  const up =
    step(time, launch - 0.105, launch) * (1 - step(time, launch, land));
  const dip =
    curve(time, [
      [0, 0],
      [launch * 0.53, 1],
      [launch, 0],
      [land, 0],
      [land + 0.115, 0.87],
      [1.45, 0],
    ])[0] *
    (1 - step(time, 0.83, 1));
  let dz = box ? 0.92 : broad ? 1.42 : 0,
    dy = box ? 0.36 : 0;
  const ground = dy * f,
    depth = pogo ? 0.045 : shrug ? 0.16 : 0.252;
  let z = dz * (f - 0.5),
    y =
      0.95 +
      ground +
      arc *
        (box ? 0.365 : broad ? 0.269 : pogo ? 0.083 : shrug ? 0.233 : 0.18) -
      depth * dip +
      0.068 * up;
  let lean = (pogo ? 0.04 : shrug ? 0.3 : 0.58) * dip;
  let arm = curve(time, [
    [0, 0],
    [0.125, -0.94],
    [0.37, 2.14],
    [0.47, 2.27],
    [0.68, 1.08],
    [0.8, 1.43],
    [1, 0],
  ])[0];
  if (box) env.bench(0.49, 0.36, 0.69);
  if (broad) env.block(0, 0.003, -0.49, 1.14, 0.006, 0.05, 0xf6ffff);
  if (high) {
    const drive = step(t, 0.08, 0.49);
    z = -0.245 + 0.368 * drive + 0.31 * f;
    y = 0.9 - 0.058 * sin(PI * drive) + 0.12 * drive + 0.425 * arc;
    lean = -0.16 * (1 - drive);
    arm = -0.9 + 3.22 * drive;
    env.highBar();
  }
  const hip = v(
    0,
    y,
    z - (pogo || high ? 0 : 0.19 * dip) - (broad ? 0.09 * arc : 0),
  );
  return {
    hip,
    lean,
    yaw: high ? -0.21 + 0.42 * f : 0,
    limb(s, H, S) {
      let A = v(
        s * 0.145,
        0.075 +
          ground +
          0.085 * up +
          arc *
            (box ? 0.585 : broad ? 0.372 : pogo ? 0.083 : shrug ? 0.233 : 0.18),
        z,
      );
      let pitch = -Math.asin(0.5 * up) + 0.12 * arc;
      if (box || broad) {
        const tuck = step(f, 0, 0.56) * (1 - step(f, 0.63, 1));
        A.z += tuck * (box ? 0.175 : 0.261) + 0.074 * sin(PI * f) * f;
        pitch += 0.15 * arc;
      }
      if (high) {
        if (s < 0) {
          const a = step(t, 0.04, 0.493);
          A.set(H.x, 0.19 + 0.415 * a + 0.41 * arc, z - 0.37 + 0.71 * a);
          pitch = -0.64 + 0.64 * a;
        } else {
          A.set(H.x, 0.075 + 0.105 * up + 0.504 * arc, 0.035 + 0.1 * f);
          pitch = -Math.asin((0.105 * up) / 0.17);
        }
      }
      if (shrug)
        S.y += 0.077 * step(time, 0.22, 0.36) * (1 - step(time, 0.39, 0.65));
      const a = pogo ? 0.055 : shrug ? 0.025 : arm;
      const E = offset(S, s * 0.055, -0.313 * cos(a), 0.313 * sin(a));
      const b = a + (high ? 0.97 : shrug || pogo ? 0.1 : 0.18);
      return {
        A,
        toe: foot(pitch),
        E,
        W: offset(E, s * 0.007, -0.316 * cos(b), 0.316 * sin(b)),
      };
    },
  };
}
function release(id, t, env) {
  const jav = id === "jav",
    shot = id === "shot",
    one = jav || shot,
    over = id === "over";
  const load = step(t, 0, 0.2),
    drive = step(t, 0.19, 0.555),
    turn = step(t, 0.29, 0.62),
    push = step(t, 0.435, 0.65),
    follow = step(t, 0.65, 0.97);
  const yaw = one ? mix(jav ? -1.18 : -0.88, 0.32, turn) + 0.18 * follow : 0;
  const pelvis = one ? mix(-0.74, 0.17, drive) + 0.16 * follow : 0;
  const hip = v(
    one ? -0.08 + 0.17 * drive : 0,
    0.846 - 0.082 * load + 0.147 * drive - 0.077 * follow,
    one ? -0.116 + 0.227 * drive + 0.034 * follow : 0,
  );
  const lean =
    (jav ? -0.19 : over ? -0.13 : 0.08) * (1 - turn) +
    0.08 * turn +
    0.18 * follow;
  const shoulder = offset(hip, 0, 0.52 * cos(lean), 0.52 * sin(lean));
  const line = v(cos(yaw), 0, -sin(yaw)),
    right = shoulder.clone().addScaledVector(line, -0.195);
  const target = (tt) => {
    const p = step(tt, 0.435, 0.65);
    if (jav) {
      const [x, y, z] = curve(tt, [
        [0, -0.108, 0.055, -0.582],
        [0.25, -0.104, 0.06, -0.622],
        [0.41, -0.109, 0.162, -0.501],
        [0.51, -0.143, 0.328, -0.236],
        [0.572, -0.116, 0.489, 0.008],
        [0.65, -0.03, 0.504, 0.384],
        [0.79, 0.092, 0.032, 0.59],
        [1, 0.26, -0.47, 0.31],
      ]);
      return offset(right, x, y, z);
    }
    if (shot)
      return offset(
        right,
        0.045 + 0.016 * follow,
        0.082 + 0.313 * p - 0.71 * follow,
        0.076 + 0.431 * p - 0.135 * follow,
      );
    if (over)
      return offset(
        shoulder,
        0,
        0.558 - 0.077 * p - 0.714 * follow,
        -0.259 + 0.674 * p + 0.123 * follow,
      );
    return offset(
      shoulder,
      0,
      -0.11 + 0.226 * p - 0.423 * follow,
      0.227 + 0.386 * p - 0.123 * follow,
    );
  };
  const hand = target(t);
  let object = hand.clone();
  if (t > 0.65) {
    const dt = (t - 0.65) / 0.35;
    const origin = v(
      one ? 0.09 : 0,
      0.911 + 0.52 * cos(0.08),
      (one ? 0.111 : 0) + 0.52 * sin(0.08),
    );
    if (one) origin.addScaledVector(v(cos(0.32), 0, -sin(0.32)), -0.195);
    const release = jav
      ? v(-0.03, 0.504, 0.384)
      : shot
        ? v(0.045, 0.395, 0.507)
        : over
          ? v(0, 0.481, 0.415)
          : v(0, 0.116, 0.613);
    object = origin
      .add(release)
      .add(
        v(
          0,
          (jav || shot ? 0.88 : over ? 0.51 : 0.22) * dt - 0.42 * dt * dt,
          1.47 * dt,
        ),
      );
  }
  if (shot) object.add(v(0, 0.035, 0.033));
  env.projectile(object, jav, shot, t);
  return {
    hip,
    lean,
    yaw,
    pelvis,
    limb(s, H, S) {
      let A = v(
        s * (one ? 0.197 : 0.188),
        0.075,
        one ? (s < 0 ? -0.262 : 0.352) : 0,
      );
      if (s < 0 && one) A.y += 0.17 * sin(0.69 * drive);

      let W = one
        ? s < 0
          ? hand
          : offset(S, 0.061, -0.05 - 0.23 * turn, 0.599 - 0.46 * turn)
        : offset(hand, s * 0.13, 0, 0);
      const ePole =
        one && s < 0
          ? v(-0.8, jav ? 0.28 : 0.03, -0.3 + 1.23 * (1 - push))
          : v(s, -0.62, -0.8);
      return {
        A,
        W,
        ePole,
        kPole: v(s * (1 - drive) * 0.58, 0, 1),
        toe: foot(
          s < 0 && one ? -0.69 * drive : 0,
          one && s < 0 ? -0.94 * (1 - drive) : 0,
        ),
      };
    },
  };
}
export function sportPose(id, t, env) {
  if (jumping.includes(id) || id === "high") return jump(id, t, env);
  if (throwing.includes(id)) return release(id, t, env);
  return run(id, t, env);
}
