export const channels = [
  "#8499aa", // Graphite alloy
  "#c2d2dd", // Brushed highlights
  "#303f4c", // Tinted visor
  "#7edafd", // Ice-blue optics
  "#deffff", // Optical highlights
  "#536878", // Recessed hardware
  "#608396", // Anodized seams
];

// Each point is [x, y, z, channel, brightness]. Y is up and the face points +z.
export function buildRobot() {
  let seed = 0x4a696e74;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const points = [];
  const tau = Math.PI * 2;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = value => Math.min(1, Math.max(0, value));
  const push = (x, y, z, channel, light) => {
    points.push([x, y, z, channel, clamp(light)]);
  };
  const rings = [
    [-.810, .23, .27, .030],
    [-.785, .43, .39, .025],
    [-.715, .54, .46, .025],
    [-.570, .64, .54, .025],
    [-.365, .72, .59, .010],
    [-.140, .77, .62, -.010],
    [ .095, .82, .65, -.025],
    [ .350, .84, .66, -.025],
    [ .560, .81, .64, -.045],
    [ .735, .72, .58, -.075],
    [ .870, .57, .48, -.120],
    [ .957, .36, .34, -.145],
    [1.003, .135, .17, -.165],
    [1.014, .004, .006, -.171],
  ];
  function fit(y) {
    const index = Math.max(1, rings.findIndex(ring => ring[0] >= y));
    const [y1, ax, az, ac] = rings[index - 1];
    const [y2, bx, bz, bc] = rings[index];
    const t = clamp((y - y1) / (y2 - y1));
    return [mix(ax, bx, t), mix(az, bz, t), mix(ac, bc, t)];
  }
  const signedPow = (value, power) => Math.sign(value) * Math.abs(value) ** power;
  function shell(y, angle) {
    const [ax, az, center] = fit(y);
    return [ax * signedPow(Math.sin(angle), .77), y, center + az * signedPow(Math.cos(angle), .79)];
  }
  function front(x, y) {
    const [ax, az, center] = fit(y);
    const sine = clamp(Math.abs(x) / ax) ** (1 / .77);
    return center + az * Math.sqrt(1 - sine * sine) ** .79;
  }
  const visorWidth = .747;
  const brow = t => .40 + .035 * Math.sin(t * Math.PI) - .105 * t ** 9;
  const cheek = t => -.21 + .22 * t ** 3 + .062 * t ** 11;

  // Shell points include the recessed window and shallow graphite panel breaks.
  for (let i = 0; i < 10500; i++) {
    const angle = random() * tau;
    const y = mix(-.809, 1.013, random());
    const [x, , z] = shell(y, angle);
    const t = Math.abs(x) / visorWidth;
    const face = t < 1 && z > .22 && y < brow(t) && y > cheek(t);
    const foreheadLight = Math.max(0, Math.cos(angle + .53)) * .20;
    const edge = Math.abs(Math.sin(angle)) ** 11;
    let brightness = .32 + foreheadLight + (y + .5) * .15 + random() * .31 + .16 * edge;
    const panel = Math.sin(angle) > .79 && y > -.61 && y < -.37;
    let channel = brightness > .76 && random() > .52 ? 1 : 0;
    if (face) {
      channel = 2;
      brightness = .36 + .50 * random() + Math.max(0, y) * .18;
    } else if (panel) {
      channel = 5;
      brightness *= .88;
    }
    push(x, y, z, channel, brightness);
  }

  // The two narrow optical strips follow the curvature of the tinted window.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 420; i++) {
      const t = random();
      const x = side * (.115 + .487 * t);
      const thickness = .024 * Math.sin(t * Math.PI) ** .44;
      const center = .118 + .019 * Math.sin(Math.PI * t) - .016 * t;
      const d = random() * 2 - 1;
      const y = center + d * thickness;
      const highlight = Math.abs(d) < .3;
      push(x, y, front(x, y) + .018, highlight ? 4 : 3, .73 + random() * .26);
    }
  }

  for (let i = 0; i < 720; i++) {
    const x = mix(-visorWidth, visorWidth, random());
    const t = Math.abs(x) / visorWidth;
    const top = i < 450;
    const y = (top ? brow(t) : cheek(t)) + (random() - .50) * (top ? .020 : .014);
    const z = front(x, y) + .012;
    const shine = random() > (top ? .82 : .98);
    push(x, y, z, shine ? 1 : 6, (top ? .52 : .31) + random() * .33);
  }

  // Crown and lower housing seams remain subtle and do not cross the face.
  for (let i = 0; i < 480; i++) {
    const top = i < 200;
    const angle = top ? mix(.34, tau - .34, random()) : random() * tau;
    const y = (top ? .785 - .035 * Math.cos(angle) : -.557 + .11 * Math.cos(angle)) + (random() - .5) * .011;
    const [x, , z] = shell(y, angle);
    push(x * 1.008, y, z * 1.009, top ? 1 : 6, .42 + random() * .34);
  }

  // Recessed circular pivots and their low-profile collars.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 1080; i++) {
      const angle = random() * tau;
      const layer = random();
      const u = random();
      let radius, edge, channel;
      if (layer < .32) {
        radius = mix(.231, .279, u);
        edge = .851 + .055 * Math.sin(Math.PI * u);
        channel = random() > .59 ? 1 : 0;
      } else if (layer < .56) {
        radius = mix(.180, .230, u);
        edge = .930 - .019 * u;
        channel = 5;
      } else if (layer < .76) {
        radius = mix(.148, .178, u);
        edge = .952;
        channel = 6;
      } else {
        radius = .149 * Math.sqrt(u);
        edge = .961 + .018 * (1 - u);
        channel = u < .48 ? 5 : 2;
      }
      const y = .118 + radius * Math.sin(angle);
      const z = -.058 + radius * Math.cos(angle);
      const shine = .35 + .24 * Math.max(0, Math.sin(angle + .57)) + random() * .34;
      push(side * edge, y, z, channel, shine);
    }
  }

  // Neck bearing, fine radial ribs, and a softly bevelled bust base.
  for (let i = 0; i < 1400; i++) {
    const angle = random() * tau;
    const y = mix(-1.09, -.752, random());
    const coil = Math.abs(Math.sin((y + .755) * 52)) ** 12;
    const r = .270 + .018 * Math.cos((y + .78) * 15) + .017 * coil;
    const x = r * Math.sin(angle);
    const z = -.022 + .90 * r * Math.cos(angle);
    const light = .30 + .26 * Math.max(0, Math.cos(angle + .65)) + random() * .26;
    push(x, y, z, coil > .67 ? 6 : 5, light);
  }
  for (let i = 0; i < 1030; i++) {
    const angle = random() * tau;
    const t = random();
    const radius = .26 + .50 * t ** .75;
    const x = radius * Math.sin(angle);
    const z = -.05 + .73 * radius * Math.cos(angle);
    const y = -1.046 - .175 * t + .012 * Math.cos(angle);
    const channel = t > .93 ? 6 : 5;
    push(x, y, z, channel, .26 + .33 * Math.max(0, Math.cos(angle + .50)) + random() * .28);
  }
  return points;
}
