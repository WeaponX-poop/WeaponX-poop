// Interactive example in the Fourier project.
// For each x, sum the first n odd sine harmonics of a square wave.
const slider = document.querySelector("#terms");
function drawWave() {
  const n = Number(slider.value);
  const line = [];
  for (let i = 0; i <= 1200; i++) {
    const x = (i / 600 - 1) * Math.PI;
    let y = 0;
    for (let j = 0; j < n; j++) {
      const k = 2 * j + 1;
      y += Math.sin(k * x) / k;
    }
    const px = 10 + 620 * i / 1200;
    const py = 107.5 - 65.5 * 4 * y / Math.PI;
    line.push((i === 0 ? "M" : "L") + px.toFixed(2) + "," + py.toFixed(2));
  }
  document.querySelector("#approx").setAttribute("d", line.join(""));
  document.querySelector("#count").textContent = n;
  document.querySelector("#plot").setAttribute("aria-label", "Square wave with " + n + " odd harmonics");
}
slider.addEventListener("input", drawWave);
drawWave();
