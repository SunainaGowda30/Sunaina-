const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];
    callback(null, allowedTypes.includes(file.mimetype));
  }
});

const roleRequirements = {
  "Python": ["python"],
  "Machine Learning": ["machine learning", "machine-learning", "ml"],
  "Artificial Intelligence": ["artificial intelligence", "ai"],
  "Computer Vision": ["computer vision", "opencv", "image processing"],
  "HTML": ["html"],
  "CSS": ["css"],
  "JavaScript": ["javascript", "js"],
  "C/C++": ["c++", "cpp", "c programming"],
  "Java": ["java"],
  "Git": ["git", "github"],
  "Problem Solving": ["problem solving", "problem-solving", "projects"]
};

function extractText(file) {
  if (file.mimetype === "application/pdf") return pdfParse(file.buffer).then(result => result.text);
  if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return mammoth.extractRawText({ buffer: file.buffer }).then(result => result.value);
  }
  return Promise.resolve(file.buffer.toString("utf8"));
}

function hasExpectedFileSignature(file) {
  if (file.mimetype === "application/pdf") {
    return file.buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return file.buffer.subarray(0, 2).toString("ascii") === "PK";
  }
  return !file.buffer.includes(0);
}

function analyzeResume(text) {
  const normalized = text.toLowerCase();
  const detected = [];
  const missing = [];

  Object.entries(roleRequirements).forEach(([skill, aliases]) => {
    if (aliases.some(alias => normalized.includes(alias))) detected.push(skill);
    else missing.push(skill);
  });

  const weightedRequirements = Object.keys(roleRequirements).filter(skill =>
    ["Python", "Machine Learning", "Artificial Intelligence", "Computer Vision", "Git", "Problem Solving"].includes(skill)
  );
  const weightedMatches = weightedRequirements.filter(skill => detected.includes(skill)).length;
  const matchPercentage = Math.round((weightedMatches / weightedRequirements.length) * 100);
  const experienceSignals = ["intern", "project", "developed", "built", "implemented", "participation", "student"]
    .filter(signal => normalized.includes(signal));

  const suggestions = [];
  if (!detected.includes("Git")) suggestions.push("Add a Git/GitHub section and include repository links for your project work.");
  if (!detected.includes("Machine Learning")) suggestions.push("Add only verified coursework or project experience related to machine learning.");
  if (!detected.includes("Computer Vision")) suggestions.push("Highlight any computer vision work, tools or practical projects you have completed.");
  if (!experienceSignals.length) suggestions.push("Add concise project bullets describing the problem, your contribution and technologies.");
  suggestions.push("Quantify project outcomes only when you have verified numbers or measurable results.");

  return {
    matchPercentage,
    detectedSkills: detected,
    missingSkills: missing,
    experienceSignals,
    suggestions,
    disclaimer: "This is a keyword-based screening aid. It does not replace recruiter review and does not assess claimed proficiency."
  };
}

router.post("/", upload.single("resume"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Upload a PDF, DOCX or TXT resume under 2 MB." });
  }
  if (!hasExpectedFileSignature(req.file)) {
    return res.status(400).json({ error: "The uploaded file type does not match its content." });
  }

  try {
    const text = (await extractText(req.file)).replace(/\u0000/g, " ").trim();
    if (text.length < 40) {
      return res.status(400).json({ error: "The resume could not be read. Upload a text-based PDF or DOCX." });
    }
    return res.json(analyzeResume(text.slice(0, 50000)));
  } catch {
    return res.status(422).json({ error: "Unable to extract resume text. Try a text-based PDF, DOCX or TXT file." });
  }
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "Resume files must be 2 MB or smaller." });
    }
    return res.status(400).json({ error: "Invalid resume upload." });
  }
  if (error) {
    return res.status(400).json({ error: "Invalid resume upload." });
  }
  return next();
});

module.exports = router;
