const root = document.documentElement;
const body = document.body;
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const settingsToggle = document.getElementById("settings-toggle");
const settingsClose = document.getElementById("settings-close");
const themePanel = document.getElementById("theme-panel");
const panelBackdrop = document.getElementById("panel-backdrop");
const panelMode = document.getElementById("panel-mode");
const backToTop = document.getElementById("back-to-top");
const contactForm = document.getElementById("contact-form");
const submitButton = document.getElementById("submit-button");
const formStatus = document.getElementById("form-status");
const scrollProgress = document.querySelector("#scroll-progress span");
const cursorDot = document.querySelector(".cursor-dot");
const accentColor = document.getElementById("accent-color");

const driverScenario = document.getElementById("driver-scenario");
const driverDemoOutput = document.getElementById("driver-demo-output");
document.getElementById("run-driver-demo").addEventListener("click", () => {
  const scenarios = {
    normal: ["Normal attentive driving", "No immediate intervention indicated. Continue normal monitoring."],
    drowsy: ["Possible drowsiness", "Prioritize an alert and encourage the driver to take a break."],
    distracted: ["Possible distraction", "Prioritize an attention reminder and continue monitoring."],
    phone: ["Unsafe phone use", "Prioritize an immediate safety alert and advise the driver to stop using the phone."]
  };
  const [title, result] = scenarios[driverScenario.value];
  driverDemoOutput.textContent = `${title}: ${result} This is a rules-based educational scenario, not live computer vision.`;
});

const fireConfidence = document.getElementById("fire-confidence");
const fireConfidenceValue = document.getElementById("fire-confidence-value");
const fireDistance = document.getElementById("fire-distance");
const fireDemoOutput = document.getElementById("fire-demo-output");
fireConfidence.addEventListener("input", () => {
  fireConfidenceValue.textContent = `${fireConfidence.value}%`;
});
document.getElementById("run-fire-demo").addEventListener("click", () => {
  const confidence = Number(fireConfidence.value);
  const distance = fireDistance.value;
  let priority = "Lower";
  let advice = "Continue observation and verify the indication.";
  if (confidence >= 80 && distance !== "far") {
    priority = "High";
    advice = "Prioritize verification and a safer approach plan.";
  } else if (confidence >= 50) {
    priority = "Medium";
    advice = "Continue monitoring and prepare a controlled response.";
  }
  fireDemoOutput.textContent = `${priority} priority: ${advice} This rules-based demonstration does not control a physical robot.`;
});

const apiBase = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:5000"
  : "";

function setMode(mode) {
  root.dataset.mode = mode;
  body.dataset.mode = mode;
  themeIcon.textContent = mode === "dark" ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", `Switch to ${mode === "dark" ? "light" : "dark"} mode`);
  panelMode.textContent = `Switch to ${mode === "dark" ? "light" : "dark"} mode`;
  localStorage.setItem("portfolio-theme-mode", mode);
}

const savedMode = localStorage.getItem("portfolio-theme-mode");
setMode(savedMode || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));

const savedBackground = localStorage.getItem("portfolio-background") || "navy";
body.dataset.theme = savedBackground;
document.querySelectorAll(".theme-swatch").forEach(button => {
  button.classList.toggle("active", button.dataset.themeChoice === savedBackground);
});

themeToggle.addEventListener("click", () => setMode(root.dataset.mode === "dark" ? "light" : "dark"));
panelMode.addEventListener("click", () => setMode(root.dataset.mode === "dark" ? "light" : "dark"));

const savedAccent = localStorage.getItem("portfolio-accent") || "#5e7cff";
root.style.setProperty("--primary", savedAccent);
body.style.setProperty("--primary", savedAccent);
accentColor.value = savedAccent;
accentColor.addEventListener("input", () => {
  root.style.setProperty("--primary", accentColor.value);
  body.style.setProperty("--primary", accentColor.value);
  localStorage.setItem("portfolio-accent", accentColor.value);
});

function setThemePanel(open) {
  themePanel.classList.toggle("open", open);
  themePanel.setAttribute("aria-hidden", String(!open));
  settingsToggle.setAttribute("aria-expanded", String(open));
  panelBackdrop.hidden = !open;
}

settingsToggle.addEventListener("click", () => setThemePanel(!themePanel.classList.contains("open")));
settingsClose.addEventListener("click", () => setThemePanel(false));
panelBackdrop.addEventListener("click", () => setThemePanel(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setThemePanel(false);
});

document.querySelectorAll(".theme-swatch").forEach(button => {
  button.addEventListener("click", () => {
    const theme = button.dataset.themeChoice;
    body.dataset.theme = theme;
    localStorage.setItem("portfolio-background", theme);
    document.querySelectorAll(".theme-swatch").forEach(item => item.classList.toggle("active", item === button));
  });
});

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

document.querySelectorAll(".nav-links a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    document.querySelectorAll(".nav-links a").forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  });
}, { rootMargin: "-35% 0px -55% 0px" });

document.querySelectorAll(".section-anchor").forEach(section => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
  revealObserver.observe(element);
});

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
  backToTop.classList.toggle("visible", window.scrollY > 520);
  const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${documentHeight > 0 ? (window.scrollY / documentHeight) * 100 : 0}%`;
}, { passive: true });

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  window.addEventListener("mousemove", event => {
    cursorDot.style.opacity = "1";
    cursorDot.style.left = `${event.clientX}px`;
    cursorDot.style.top = `${event.clientY}px`;
  });
  document.querySelectorAll("a, button, summary, input, select, textarea").forEach(element => {
    element.addEventListener("mouseenter", () => cursorDot.classList.add("hovering"));
    element.addEventListener("mouseleave", () => cursorDot.classList.remove("hovering"));
  });
}

const particles = document.createElement("div");
particles.className = "particles";
particles.setAttribute("aria-hidden", "true");
for (let index = 0; index < 18; index++) {
  const particle = document.createElement("span");
  particle.style.setProperty("--x", `${(index * 37) % 100}%`);
  particle.style.setProperty("--delay", `${-(index % 9)}s`);
  particle.style.setProperty("--duration", `${10 + (index % 7)}s`);
  particles.appendChild(particle);
}
document.body.appendChild(particles);

let projectCards = [...document.querySelectorAll(".project-card")];
const projectSearch = document.getElementById("project-search");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let activeFilter = "all";

document.querySelectorAll("[data-skill-filter]").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.skillFilter;
    document.querySelectorAll("[data-skill-filter]").forEach(item => item.classList.toggle("active", item === button));
    document.querySelectorAll("[data-skill-category]").forEach(card => {
      card.hidden = category !== "all" && card.dataset.skillCategory !== category;
    });
  });
});

async function loadPublicContent() {
  try {
    const [projectResponse, skillResponse, achievementResponse] = await Promise.all([
      fetch(`${apiBase}/api/projects`),
      fetch(`${apiBase}/api/content/skills`),
      fetch(`${apiBase}/api/content/achievements`)
    ]);
    if (![projectResponse, skillResponse, achievementResponse].every(response => response.ok)) return;

    const [projectData, skillData, achievementData] = await Promise.all([
      projectResponse.json(),
      skillResponse.json(),
      achievementResponse.json()
    ]);

    if (projectData.projects?.length) renderProjects(projectData.projects);
    if (skillData.skills?.length) renderCards("skills-grid", skillData.skills, "skill");
    if (achievementData.achievements?.length) renderCards("achievements-grid", achievementData.achievements, "achievement");
  } catch {
    // Static portfolio content remains available when the API is offline.
  }
}

function renderCards(containerId, items, type) {
  const container = document.getElementById(containerId);
  container.replaceChildren(...items.map(item => {
    const card = document.createElement("article");
    card.className = "skill-card reveal visible";
    const icon = document.createElement("span");
    icon.textContent = type === "skill" ? "◆" : "★";
    const title = document.createElement("h3");
    title.textContent = item.name || item.title;
    const description = document.createElement("p");
    description.textContent = item.category
      ? `${item.category}${item.description ? ` — ${item.description}` : ""}`
      : item.description || item.date || "";
    card.append(icon, title, description);
    return card;
  }));
}

function renderProjects(items) {
  const container = document.getElementById("projects-grid");
  container.replaceChildren(...items.map((item, index) => {
    const card = document.createElement("article");
    card.className = "project-card reveal visible";
    card.dataset.projectTags = (item.tags || []).join(" ").toLowerCase();
    card.dataset.projectName = [item.title, ...(item.technologies || [])].join(" ").toLowerCase();

    const top = document.createElement("div");
    top.className = "project-top";
    const icon = document.createElement("span");
    icon.className = "project-icon";
    icon.textContent = "◆";
    const number = document.createElement("span");
    number.className = "project-number";
    number.textContent = String(index + 1).padStart(2, "0");
    top.append(icon, number);

    const title = document.createElement("h3");
    title.textContent = item.title;
    const summary = document.createElement("p");
    summary.textContent = item.summary;
    const tech = document.createElement("div");
    tech.className = "tech";
    (item.technologies || []).forEach(value => {
      const tag = document.createElement("span");
      tag.textContent = value;
      tech.appendChild(tag);
    });

    const github = document.createElement("a");
    github.className = "project-link";
    github.href = "https://github.com/SunainaGowda30";
    github.target = "_blank";
    github.rel = "noopener noreferrer";
    github.textContent = "GitHub Profile ↗";

    const details = document.createElement("details");
    details.className = "project-details";
    const summaryControl = document.createElement("summary");
    summaryControl.textContent = "View project details";
    const detailBody = document.createElement("div");
    const detailFields = [
      ["Problem", item.details?.problem],
      ["Solution", item.details?.solution],
      ["Objectives", item.details?.objectives],
      ["My contribution", item.details?.contribution]
    ];
    detailFields.forEach(([label, value]) => {
      if (!value) return;
      const heading = document.createElement("h4");
      heading.textContent = label;
      const paragraph = document.createElement("p");
      paragraph.textContent = value;
      detailBody.append(heading, paragraph);
    });
    details.append(summaryControl, detailBody);
    card.append(top, title, summary, tech, github, details);
    return card;
  }));
  projectCards = [...container.querySelectorAll(".project-card")];
  filterProjects();
}

loadPublicContent();

function filterProjects() {
  const query = projectSearch.value.trim().toLowerCase();
  let visibleCount = 0;
  projectCards.forEach(card => {
    const tags = card.dataset.projectTags.toLowerCase();
    const name = card.dataset.projectName.toLowerCase();
    const matchesFilter = activeFilter === "all" || tags.includes(activeFilter);
    const matchesSearch = !query || name.includes(query) || tags.includes(query);
    const visible = matchesFilter && matchesSearch;
    card.hidden = !visible;
    card.style.display = visible ? "" : "none";
    if (visible) visibleCount++;
  });
  document.getElementById("empty-projects").hidden = visibleCount !== 0;
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    filterProjects();
  });
});
projectSearch.addEventListener("input", filterProjects);

document.getElementById("copy-email").addEventListener("click", async event => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText("sunaina30042007@gmail.com");
    button.textContent = "Email Copied!";
  } catch {
    button.textContent = "sunaina30042007@gmail.com";
  }
  setTimeout(() => { button.textContent = "Copy Email"; }, 1800);
});

const resumeForm = document.getElementById("resume-form");
const resumeStatus = document.getElementById("resume-status");
const resumeResults = document.getElementById("resume-results");
const analyzeButton = document.getElementById("analyze-button");

resumeForm.addEventListener("submit", async event => {
  event.preventDefault();
  const file = document.getElementById("resume-file").files[0];
  if (!file) {
    resumeStatus.textContent = "Choose a resume file first.";
    resumeStatus.className = "form-status error";
    return;
  }

  const formData = new FormData();
  formData.append("resume", file);
  analyzeButton.disabled = true;
  analyzeButton.textContent = "Analyzing...";
  resumeStatus.textContent = "Securely analyzing the resume locally on the server...";
  resumeStatus.className = "form-status";
  resumeResults.hidden = true;

  try {
    const response = await fetch(`${apiBase}/api/resume/analyze`, { method: "POST", body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Resume analysis failed.");

    document.getElementById("match-percentage").textContent = `${data.matchPercentage}%`;
    const detectedSkills = document.getElementById("detected-skills");
    detectedSkills.replaceChildren(...data.detectedSkills.map(skill => {
      const item = document.createElement("span");
      item.textContent = skill;
      return item;
    }));
    const suggestions = document.getElementById("resume-suggestions");
    suggestions.replaceChildren(...data.suggestions.map(suggestion => {
      const item = document.createElement("li");
      item.textContent = suggestion;
      return item;
    }));
    document.getElementById("resume-disclaimer").textContent = data.disclaimer;
    resumeResults.hidden = false;
    resumeStatus.textContent = "Analysis complete.";
    resumeStatus.className = "form-status success";
  } catch (error) {
    resumeStatus.textContent = error.message;
    resumeStatus.className = "form-status error";
  } finally {
    analyzeButton.disabled = false;
    analyzeButton.textContent = "Analyze Resume";
  }
});

const assistantForm = document.getElementById("assistant-form");
const assistantInput = document.getElementById("assistant-input");
const assistantMessages = document.getElementById("assistant-messages");
const assistantMode = document.getElementById("assistant-mode");
const voiceInputButton = document.getElementById("voice-input");
const voiceOutputToggle = document.getElementById("voice-output-toggle");
const voiceStatus = document.getElementById("voice-status");
let voiceRepliesEnabled = true;
let speechRecognition = null;

function speakAnswer(text) {
  if (!voiceRepliesEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN";
  utterance.rate = 0.95;
  utterance.pitch = 1;
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(voice =>
    voice.lang === "en-IN" && /natural|neural|enhanced/i.test(voice.name)
  ) || voices.find(voice =>
    voice.lang === "en-IN"
  ) || voices.find(voice =>
    /^en-(GB|US)$/.test(voice.lang)
  );
  if (preferredVoice) utterance.voice = preferredVoice;
  utterance.onstart = () => {
    voiceStatus.textContent = "Assistant reply is speaking.";
  };
  utterance.onend = utterance.onerror = () => {
    voiceStatus.textContent = "Voice reply complete.";
  };
  window.speechSynthesis.speak(utterance);
}

function initializeSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    voiceInputButton.classList.add("voice-input-listening");
    voiceInputButton.textContent = "Listening...";
    voiceStatus.textContent = "Listening for your question.";
  };
  recognition.onresult = event => {
    assistantInput.value = event.results[0][0].transcript;
    voiceStatus.textContent = "Voice question captured.";
    assistantForm.requestSubmit();
  };
  recognition.onerror = event => {
    const message = event.error === "not-allowed"
      ? "Microphone permission was denied."
      : "Voice input is unavailable. Please type your question.";
    voiceStatus.textContent = message;
  };
  recognition.onend = () => {
    voiceInputButton.classList.remove("voice-input-listening");
    voiceInputButton.textContent = "🎤 Voice";
  };
  return recognition;
}

speechRecognition = initializeSpeechRecognition();
if (!speechRecognition) {
  voiceInputButton.disabled = true;
  voiceInputButton.title = "Speech recognition is not supported in this browser.";
  voiceStatus.textContent = "Voice input is not supported. Text questions remain available.";
}

voiceInputButton.addEventListener("click", () => {
  if (!speechRecognition) return;
  try {
    speechRecognition.start();
  } catch {
    voiceStatus.textContent = "Voice input is already active.";
  }
});

voiceOutputToggle.addEventListener("click", () => {
  voiceRepliesEnabled = !voiceRepliesEnabled;
  voiceOutputToggle.setAttribute("aria-pressed", String(voiceRepliesEnabled));
  voiceOutputToggle.textContent = `Voice replies: ${voiceRepliesEnabled ? "On" : "Off"}`;
  if (!voiceRepliesEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
});

assistantForm.addEventListener("submit", async event => {
  event.preventDefault();
  const message = assistantInput.value.trim();
  if (!message) return;

  const userBubble = document.createElement("p");
  userBubble.className = "assistant-bubble user";
  userBubble.textContent = message;
  assistantMessages.appendChild(userBubble);
  assistantInput.value = "";
  assistantMessages.scrollTop = assistantMessages.scrollHeight;

  const pending = document.createElement("p");
  pending.className = "assistant-bubble";
  pending.textContent = "Thinking...";
  assistantMessages.appendChild(pending);

  try {
    const response = await fetch(`${apiBase}/api/ai`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The assistant is unavailable.");
    pending.textContent = data.answer;
    speakAnswer(data.answer);
    assistantMode.textContent = data.mode === "demo"
      ? "Demo mode — no AI API key is configured."
      : "Live AI assistant";
  } catch (error) {
    pending.textContent = error.message;
  }
  assistantMessages.scrollTop = assistantMessages.scrollHeight;
});

const typingWords = ["AI & ML Student", "Aspiring Software Engineer", "AI Engineer in the Making"];
const typingText = document.getElementById("typing-text");
let wordIndex = 0;
let characterIndex = typingWords[0].length;
let deleting = true;

function type() {
  const word = typingWords[wordIndex];
  if (deleting) {
    characterIndex--;
    typingText.textContent = word.slice(0, characterIndex);
    if (characterIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % typingWords.length;
      setTimeout(type, 350);
      return;
    }
  } else {
    const nextWord = typingWords[wordIndex];
    characterIndex++;
    typingText.textContent = nextWord.slice(0, characterIndex);
    if (characterIndex === nextWord.length) {
      deleting = true;
      setTimeout(type, 1800);
      return;
    }
  }
  setTimeout(type, deleting ? 55 : 85);
}
setTimeout(type, 1400);

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    formStatus.textContent = "Please complete all fields with valid information.";
    formStatus.className = "form-status error";
    return;
  }

  submitButton.disabled = true;
  submitButton.querySelector("span").textContent = "Sending...";
  formStatus.textContent = "";
  formStatus.className = "form-status";

  const payload = Object.fromEntries(new FormData(contactForm).entries());
  try {
    const response = await fetch(`${apiBase}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to send your message.");

    formStatus.textContent = data.message;
    formStatus.className = "form-status success";
    contactForm.reset();
  } catch (error) {
    formStatus.textContent = error.message || "Unable to send your message. Please try again.";
    formStatus.className = "form-status error";
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector("span").textContent = "Send Message";
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
window.addEventListener("load", () => setTimeout(() => document.querySelector(".loader").classList.add("loaded"), 280));
