let allProjects = [];

async function loadProjects() {
  try {
    const res = await fetch("data/projects.json");
    allProjects = await res.json();
    renderProjects();
  } catch (error) {
    console.error("Error loading projects:", error);
  }
}

function renderProjects() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  grid.innerHTML = "";

  allProjects.forEach((project) => {
    const card = document.createElement("div");
    card.className = "project-card";

    const daysText =
      project.duration > 1
        ? window.translations?.["duration.days"] || "dagen"
        : window.translations?.["duration.day"] || "dag";

    // 🌍 Берём переводы из JSON
    const beforeText = window.translations?.["projects.before"] || "Voor";
    const afterText = window.translations?.["projects.after"] || "Na";

    // Проверяем: массив или одна картинка
    const isMultiImage = Array.isArray(project.image);

    if (isMultiImage && project.image.length === 2) {
      // Если две фотки - делаем split view
      card.innerHTML = `
        <div class="project-image-container">
          <div class="before-after-split">
            <div class="split-side split-before">
              <img src="${project.image[0]}" alt="${beforeText}" loading="lazy">
              <span class="split-label">${beforeText}</span>
            </div>
            <div class="split-side split-after">
              <img src="${project.image[1]}" alt="${afterText}" loading="lazy">
              <span class="split-label">${afterText}</span>
            </div>
            <div class="split-divider"></div>
          </div>
        </div>
        <div class="project-info">
          <h4>${project.title}</h4>
          <p>📍 ${project.location}</p>
          <p>⏱️ ${project.duration} ${daysText}</p>
        </div>
      `;
    } else {
      // Если одна фотка - обычный вид
      const imageSrc = isMultiImage ? project.image[0] : project.image;

      card.innerHTML = `
        <div class="project-image-container">
          <div class="single-image-effect">
            <img src="${imageSrc}" alt="${project.title}" loading="lazy">
            <div class="overlay-labels">
              <span class="overlay-label">${beforeText}</span>
              <span class="overlay-label">${afterText}</span>
            </div>
          </div>
        </div>
        <div class="project-info">
          <h4>${project.title}</h4>
          <p>📍 ${project.location}</p>
          <p>⏱️ ${project.duration} ${daysText}</p>
        </div>
      `;
    }

    grid.appendChild(card);
  });
}

loadProjects();
