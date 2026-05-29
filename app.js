const lessons = [
  {
    id: "f6cw3xwIUD8",
    title: "고양이를 처음 키우시는 분들이 꼭 알아야 하는 6가지",
    category: "basics",
    label: "기초",
    duration: "필수 1강",
    description: "처음 고양이와 살 때 놓치기 쉬운 생활 준비와 기본 태도를 빠르게 점검합니다.",
  },
  {
    id: "bh4Szf4c-kc",
    title: "입양을 고민하는 초보집사가 반드시 알아야 할 고양이 십계명",
    category: "adoption",
    label: "입양 전",
    duration: "필수 2강",
    description: "입양 결정을 앞둔 사람이 스스로 확인해야 할 책임, 환경, 습관을 정리합니다.",
  },
  {
    id: "mm5yvw6Thew",
    title: "고양이 입양 전, 반드시 알아야 할 것 총정리",
    category: "adoption",
    label: "입양 전",
    duration: "필수 3강",
    description: "고양이를 맞이하기 전 준비물과 집 안 세팅, 마음가짐을 한 번에 훑어봅니다.",
  },
  {
    id: "Ay7VRCnOqVU",
    title: "고양이 키우기전 꼭 알아야할 단점 8가지",
    category: "reality",
    label: "현실 점검",
    duration: "필수 4강",
    description: "귀여움 뒤에 따라오는 비용, 시간, 생활 변화까지 현실적인 기준으로 확인합니다.",
  },
];

const lessonRow = document.querySelector("#lessonRow");
const roadmapList = document.querySelector("#roadmapList");
const searchInput = document.querySelector("#searchInput");
const modal = document.querySelector("#playerModal");
const videoFrame = document.querySelector("#videoFrame");
const modalTitle = document.querySelector("#modalTitle");
const modalCategory = document.querySelector("#modalCategory");
const modalDescription = document.querySelector("#modalDescription");
const completeButton = document.querySelector("#completeButton");
const completedCount = document.querySelector("#completedCount");
const progressPercent = document.querySelector("#progressPercent");

let activeFilter = "all";
let activeLessonId = null;
const completedLessons = new Set(JSON.parse(localStorage.getItem("catflix-completed") || "[]"));

function thumbnailUrl(id) {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

function watchUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

function embedUrl(id, muted = false) {
  const muteParam = muted ? "&mute=1" : "";
  return `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0${muteParam}`;
}

function playOnYoutube(id) {
  window.location.href = `${watchUrl(id)}&autoplay=1`;
}

function saveProgress() {
  localStorage.setItem("catflix-completed", JSON.stringify([...completedLessons]));
}

function updateStats() {
  const completed = completedLessons.size;
  const percent = Math.round((completed / lessons.length) * 100);
  completedCount.textContent = completed;
  progressPercent.textContent = `${percent}%`;
}

function renderLessons() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleLessons = lessons.filter((lesson) => {
    const matchesFilter = activeFilter === "all" || lesson.category === activeFilter;
    const matchesQuery =
      !query ||
      lesson.title.toLowerCase().includes(query) ||
      lesson.description.toLowerCase().includes(query) ||
      lesson.label.toLowerCase().includes(query);

    return matchesFilter && matchesQuery;
  });

  lessonRow.innerHTML = visibleLessons
    .map((lesson) => {
      const completed = completedLessons.has(lesson.id);
      return `
        <article class="lesson-card ${completed ? "completed" : ""}" data-lesson-id="${lesson.id}">
          <span class="completed-badge">완료</span>
          <a class="thumbnail-button" href="${watchUrl(lesson.id)}" target="_blank" rel="noopener" data-play-inline aria-label="${lesson.title} 바로 재생">
            <img src="${thumbnailUrl(lesson.id)}" alt="${lesson.title} 썸네일" loading="lazy" />
            <span class="thumbnail-play" aria-hidden="true">▶</span>
          </a>
          <div class="lesson-body">
            <div class="lesson-meta">
              <span>${lesson.label}</span>
              <span>${lesson.duration}</span>
            </div>
            <h3>${lesson.title}</h3>
            <p>${lesson.description}</p>
            <a class="play-chip" href="${watchUrl(lesson.id)}" target="_blank" rel="noopener" data-play-inline aria-label="${lesson.title} 바로 재생">▶ 재생</a>
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" style="width: ${completed ? 100 : 18}%"></div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  if (!visibleLessons.length) {
    lessonRow.innerHTML = `<p class="empty-state">검색 결과가 없습니다. 다른 키워드로 찾아보세요.</p>`;
  }
}

function renderRoadmap() {
  roadmapList.innerHTML = lessons
    .map(
      (lesson) => `
        <li>
          <h3>${lesson.title}</h3>
          <p>${lesson.description}</p>
        </li>
      `,
    )
    .join("");
}

function openLesson(lessonId) {
  const lesson = lessons.find((item) => item.id === lessonId);
  if (!lesson) return;

  activeLessonId = lesson.id;
  modalTitle.textContent = lesson.title;
  modalCategory.textContent = lesson.label;
  modalDescription.textContent = lesson.description;
  completeButton.textContent = completedLessons.has(lesson.id) ? "완료 취소" : "학습 완료";
  videoFrame.innerHTML = `
    <iframe
      src="${embedUrl(lesson.id)}"
      title="${lesson.title}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen>
    </iframe>
  `;

  modal.showModal();
}

function playInlineLesson(card, muted = false) {
  const lesson = lessons.find((item) => item.id === card.dataset.lessonId);
  if (!lesson) return;

  const thumbnail = card.querySelector(".thumbnail-button");
  if (!thumbnail) return;

  thumbnail.outerHTML = `
    <div class="inline-player">
      <iframe
        src="${embedUrl(lesson.id, muted)}"
        title="${lesson.title}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen>
      </iframe>
    </div>
  `;
}

function closeModal() {
  modal.close();
  videoFrame.innerHTML = "";
  activeLessonId = null;
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderLessons();
  });
});

lessonRow.addEventListener("click", (event) => {
  const playTarget = event.target.closest("[data-play-inline]");
  if (!playTarget) return;

  const card = playTarget.closest("[data-lesson-id]");
  if (!card) return;
  event.preventDefault();
  playOnYoutube(card.dataset.lessonId);
});

searchInput.addEventListener("input", renderLessons);

document.querySelector("[data-play-first]").addEventListener("click", () => {
  const firstIncomplete = lessons.find((lesson) => !completedLessons.has(lesson.id)) || lessons[0];
  openLesson(firstIncomplete.id);
});

document.querySelector("[data-close]").addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

completeButton.addEventListener("click", () => {
  if (!activeLessonId) return;

  if (completedLessons.has(activeLessonId)) {
    completedLessons.delete(activeLessonId);
  } else {
    completedLessons.add(activeLessonId);
  }

  saveProgress();
  updateStats();
  renderLessons();
  completeButton.textContent = completedLessons.has(activeLessonId) ? "완료 취소" : "학습 완료";
});

renderRoadmap();
renderLessons();
updateStats();
