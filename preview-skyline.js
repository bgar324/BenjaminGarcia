// A little postcard of downtown LA from the hills.
export function drawSkyline(canvas) {
  const ctx = canvas.getContext("2d");
  let seed = 702;
  const random = (n) => ((seed = (seed * 16807) % 2147483647) / 2147483647) * n;
  const block = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  function line(x, y, u, v, color, width = 1) {
    const steps = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
    for (let i = 0; i <= steps; i++)
      block(x + (i * (u - x)) / steps, y + (i * (v - y)) / steps, width, 1, color);
  }
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(w * Math.sqrt(1 - (i * i) / h / h));
      block(x - r, y + i, 2 * r + 1, 1, color);
    }
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 101);
  ["#79bcf2", "#a1d7fb", "#cce6fc", "#ffe2c1", "#ffcca7"].forEach((c, i) => sky.addColorStop(i / 4, c));
  block(0, 0, 240, 150, sky);
  for (const [x, y, s] of [
    [9, 41, 16],
    [52, 50, 7],
    [194, 34, 14],
    [226, 42, 18],
    [130, 20, 4],
    [80, 64, 4],
  ]) {
    for (let i = 0; i < 25; i++) {
      const offset = random(s * 4) - 2 * s;
      const r = Math.ceil((1 - Math.abs(offset) / s / 3) * s * (0.25 + random(0.65)));
      oval(x + offset, y - r * 0.6, r, Math.ceil(r * 0.8), "#fff7ec");
    }
    for (let i = 0; i < 18; i++)
      block(x + random(s * 5) - s * 3, y + random(4) - 2, random(s * 2), 1, "#ffecde");
  }
  for (const [x, y] of [
    [86, 33],
    [93, 30],
    [98, 35],
  ]) {
    line(x - 2, y - 1, x, y, "#51789c");
    line(x, y, x + 2, y - 1, "#51789c");
  }
  for (let layer = 0; layer < 3; layer++) {
    let drift = 0;
    for (let x = 0; x < 240; x++) {
      drift = 0.94 * drift + random(1.7) - 0.85;
      const y =
        74 +
        layer * 8 +
        drift +
        6 * Math.sin(x / 19 + layer * 3) +
        3 * Math.cos(x / 7 + layer) -
        Math.abs(x - 120) * 0.07;
      block(x, y, 1, 110, ["#bdb6ce", "#9da7c3", "#8397b6"][layer]);
    }
  }
  function tower(x, y, w, shade, light) {
    block(x, y, w, 108 - y, shade);
    block(x, y, w * 0.4, 108 - y, light);
    for (let j = y + 2; j < 106; j += 2) {
      block(x, j, w, 1, "#ffffff27");
      if (random(1) > 0.58) block(x + random(w - 1), j, 1, 1, "#ffe4bd");
    }
  }
  for (let i = 0; i < 70; i++) tower(random(240), 82 + random(14), 3 + random(6), "#778ca9", "#b4b6c7");
  for (const [x, y, w] of [
    [75, 79, 6],
    [85, 72, 8],
    [94, 78, 6],
    [102, 68, 7],
    [110, 75, 6],
    [118, 58, 9],
    [128, 69, 5],
    [135, 76, 9],
    [147, 68, 8],
    [158, 78, 6],
    [169, 82, 7],
  ]) {
    tower(x, y, w, "#526e95", "#9bacc5");
    block(x + 1, y - 2, w - 3, 2, "#647da2");
  }
  block(120, 53, 5, 4, "#7087a7");
  block(122, 49, 1, 6, "#667c99");
  block(86, 64, 1, 9, "#617591");
  for (let i = 0; i < 450; i++) {
    const x = random(240),
      y = 95 + random(31);
    block(
      x,
      y,
      2 + random(7),
      2 + random(5),
      ["#8091a9", "#506e90", "#a29da9", "#b9a6a7"][Math.floor(random(4))],
    );
    block(x, y, random(5), 1, "#ffddbe");
  }
  function palm(x, y, size, color) {
    for (let j = 0; j < 150 - y; j++)
      block(x + j * j * 0.0006, y + j, Math.max(1, size / 11 + j * 0.012), 1, color);
    for (let i = 0; i < 15; i++) {
      const direction = i % 2 ? 1 : -1,
        reach = (0.21 + random(0.15) + i * 0.057) * size,
        rise = (1 - i * 0.061 + random(0.28)) * size,
        drop = random(size * 0.48);
      for (let j = 0; j < reach; j += 0.45) {
        const t = j / reach;
        const a = x + direction * j,
          b = y - 4 * t * (1 - t) * rise * 0.55 + drop * t * t;
        line(a, b, a - direction * size * 0.05, b + (1 - t) * random(size * 0.33) + 1, color);
      }
    }
    oval(x, y + 2, Math.ceil(size * 0.14), Math.ceil(size * 0.25), color);
  }
  for (const x of [9, 56, 64, 78, 154, 164, 182, 228]) palm(x, 85 + random(22), 4 + random(4), "#364f6a");
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < 245; x += 2) {
      const y = 112 + i * 11 + 8 * Math.sin(x / 38 + i) - Math.abs(x - 120) * 0.14 + random(4);
      const color = ["#446569", "#294c51", "#193442"][i];
      oval(x, y, 5, Math.round(2 + random(4)), color);
      block(x, y, 3, 65, color);
      if (random(1) < 0.5) block(x, y - 4, 2, 1, ["#829477", "#547566", "#355450"][i]);
    }
  palm(45, 67, 12, "#203c4a");
  palm(22, 40, 20, "#172e40");
  palm(210, 56, 16, "#193444");
  palm(232, 77, 11, "#23424d");
  for (let i = 0; i < 310; i++) {
    const x = random(240),
      y = 149 - random(9) - Math.abs(x - 110) * 0.1;
    line(x, y, x + random(5) - 2, y + 7, "#132e39");
    if (random(1) < 0.17) block(x, y, 2, 1, "#ef9e76");
  }
}
