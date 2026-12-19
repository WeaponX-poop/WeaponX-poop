// The browser runs this after reading index.html.
// A selector beginning with # refers to an element with that id.
const themeButton = document.querySelector("#theme");

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  themeButton.title = label;
  themeButton.setAttribute("aria-label", label);
}

// The site still works when the browser blocks storage for local files.
try { setTheme(localStorage.getItem("portfolio-theme") === "dark"); } catch {}
themeButton.addEventListener("click", () => {
  const dark = !document.documentElement.classList.contains("dark");
  setTheme(dark);
  try { localStorage.setItem("portfolio-theme", dark ? "dark" : "light"); } catch {}
});

// Filters compare the button's data-filter to each project's data-subject.
const filters = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".project");

function showProjects(category) {
  let visible = 0;
  for (const button of filters) {
    button.setAttribute("aria-pressed", button.dataset.filter === category);
  }
  for (const project of projects) {
    project.hidden = category !== "all" && project.dataset.subject !== category;
    if (!project.hidden) visible++;
  }
  document.querySelector("#results").textContent = visible === 1 ? "1 project" : visible + " projects";
}

for (const button of filters) {
  button.addEventListener("click", () => showProjects(button.dataset.filter));
}
for (const button of document.querySelectorAll(".collapse")) {
  button.addEventListener("click", () => {
    const project = button.closest("details");
    project.open = false;
    project.querySelector("summary").focus({ preventScroll: true });
    project.scrollIntoView({ block: "nearest" });
  });
}

// Sharing a link ending in #fourier, #fmri or #eta opens that project.
function openLinkedProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.classList.contains("project")) {
    if (target.hidden) showProjects("all");
    target.open = true;
    target.scrollIntoView();
  }
}
window.addEventListener("hashchange", openLinkedProject);
openLinkedProject();

// Highlight the section that is currently in view.
const navLinks = document.querySelectorAll("nav a");
function markSection() {
  let active = "#top";
  const nearEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  if (document.querySelector("#work").getBoundingClientRect().top < innerHeight * 0.32) active = "#work";
  if (document.querySelector("#background").getBoundingClientRect().top < innerHeight * 0.32 || nearEnd) active = "#background";
  for (const link of navLinks) {
    if (link.hash === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

// A native dialog provides focus management and closes with Escape.
const cv = document.querySelector("#cv");
document.querySelector("#resume").addEventListener("click", () => {
  cv.showModal();
  cv.scrollTop = 0;
});
document.querySelector("#print").addEventListener("click", () => window.print());
cv.addEventListener("click", event => {
  const box = cv.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) cv.close();
});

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
