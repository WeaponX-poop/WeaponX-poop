// Optional 3D illustration. No library, downloads or server required.
// Everything inside this function belongs to the drawing.
(() => {
  const canvas = document.querySelector("#knot");
  const ctx = canvas.getContext("2d");
  const spin = document.querySelector("#spin");
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  const rings = 168;
  const sides = 32;
  const radius = 0.62;
  const width = 540;
  const height = 375;
  const initial = { pitch: 0.58, yaw: -0.22 };
  let { pitch, yaw } = initial;

  function unit([x, y, z]) {
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length];
  }

  // Put a circle perpendicular to the tangent at each point of the trefoil.
  // Joining neighboring circles produces a tube.
  function makeTube() {
    const points = [];
    for (let i = 0; i < rings; i++) {
      const t = tau * i / rings;
      const x = sin(t) + 2 * sin(2 * t);
      const y = cos(t) - 2 * cos(2 * t);
      const z = -1.08 * sin(3 * t);
      const [a, b, c] = unit([cos(t) + 4*cos(2*t), -sin(t) + 4*sin(2*t), -3.24*cos(3*t)]);
      const [u, v] = unit([-b, a, 0]);
      for (let j = 0; j < sides; j++) {
        const angle = tau * j / sides;
        const s = sin(angle), d = cos(angle);
        const nx = u * d - c * v * s;
        const ny = v * d + c * u * s;
        const nz = (a * v - b * u) * s;
        points.push([x + radius * nx, y + radius * ny, z + radius * nz, nx, ny, nz]);
      }
    }
    return points;
  }
  const points = makeTube();
  const faces = [];
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const start = i * sides;
      const next = (i + 1) % rings * sides;
      const k = (j + 1) % sides;
      faces.push([start + j, next + j, next + k, start + k]);
    }
  }

  // A fixed turn in the page, followed by two rotations controlled by the visitor.
  function project(x, y, z) {
    const u = x * cos(0.39) - y * sin(0.39);
    const v = x * sin(0.39) + y * cos(0.39);
    const depth = z * cos(yaw) - u * sin(yaw);
    return [u * cos(yaw) + z * sin(yaw),
            v * cos(pitch) - depth * sin(pitch),
            v * sin(pitch) + depth * cos(pitch)];
  }

  function draw() {
    const dark = document.documentElement.classList.contains("dark");
    const mesh = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
    const view = points.map(([x, y, z, nx, ny, nz]) => [...project(x,y,z), ...project(nx,ny,nz)]);
    const xs = view.map(p => p[0]), ys = view.map(p => p[1]);
    const xmin = Math.min(...xs), xmax = Math.max(...xs);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    const scale = Math.min((width-30)/(xmax-xmin), (height-19)/(ymax-ymin));

    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(width/2 - scale*(xmin+xmax)/2, height/2 - scale*(ymin+ymax)/2);
    ctx.scale(scale, scale);
    ctx.lineJoin = "round";
    ctx.strokeStyle = mesh;
    ctx.lineWidth = 0.79 / scale;

    // Draw the far side first so nearby tube sections hide distant ones.
    const visible = [];
    for (const [i,j,k,l] of faces) {
      const a = view[i], b = view[j], c = view[k], d = view[l];
      if (a[5] + b[5] + c[5] + d[5] < -0.12) continue;
      visible.push({ a, b, c, d, depth: a[2]+b[2]+c[2]+d[2] });
    }
    visible.sort((p,q) => p.depth - q.depth);
    for (const {a,b,c,d} of visible) {
      const light = Math.max(0, -0.3*a[3] - 0.55*a[4] + 0.77*a[5]);
      ctx.fillStyle = dark ? "hsl(225 45% " + (14+light*18) + "%)" :
                             "hsl(224 96% " + (81+light*18.8) + "%)";
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Animate only on request, and only while the figure is visible.
  let running = false, inView = true, lastTime = 0, frame;
  function tick(now) {
    if (!running || !inView) return;
    if (now - lastTime >= 32) {
      yaw += Math.min(now - lastTime, 60) * 0.00042;
      lastTime = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function setRunning(value) {
    cancelAnimationFrame(frame);
    running = value;
    spin.classList.toggle("running", value);
    spin.title = value ? "Pause rotation" : "Start rotation";
    spin.setAttribute("aria-label", spin.title);
    if (value && inView) frame = requestAnimationFrame(tick);
  }
  function reset() {
    setRunning(false);
    ({ pitch, yaw } = initial);
    draw();
  }
  spin.addEventListener("click", () => setRunning(!running));
  document.querySelector("#reset").addEventListener("click", reset);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    setRunning(running);
  }).observe(canvas);

  let drag;
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    setRunning(false);
    drag = { x: event.clientX, y: event.clientY, pitch, yaw };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || !event.isPrimary) return;
    yaw = drag.yaw + (event.clientX - drag.x) * 0.011;
    pitch = drag.pitch - (event.clientY - drag.y) * 0.011;
    draw();
  });
  canvas.addEventListener("lostpointercapture", () => { drag = null; });
  canvas.addEventListener("keydown", event => {
    if (event.key === "Home") return reset();
    if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    setRunning(false);
    if (event.key === "ArrowLeft") yaw -= 0.14;
    if (event.key === "ArrowRight") yaw += 0.14;
    if (event.key === "ArrowUp") pitch += 0.14;
    if (event.key === "ArrowDown") pitch -= 0.14;
    draw();
  });
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["class"] });
  canvas.width = width * 3;
  canvas.height = height * 3;
  draw();
})();
