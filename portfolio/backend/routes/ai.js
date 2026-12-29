const express = require("express");

const router = express.Router();

const portfolioContext = `
Sunaina N. is an Artificial Intelligence and Machine Learning student and aspiring Software & AI Engineer at Government Tool Room and Training Centre, Magadi.
Known skills: HTML, CSS, JavaScript, Python, C, C++, Java.
Projects:
1. Firefighting Robot - a robot concept to detect, navigate toward and extinguish fires, reducing risk to firefighters. Technologies: robotics, automation and AI concepts.
2. Safe_Ride AI - a real-time driver monitoring concept using smartphone cameras and computer vision for drowsiness, distraction and unsafe phone usage detection, with intended safety alerts.
Achievements/interests: Smart India Hackathon participation, IndiaSkills state-level participation, state-level athletics, long jump, singing and dancing.
Career goal: become a skilled Software and AI Engineer and build innovative technology solutions.
`;

router.post("/", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim().slice(0, 500) : "";
  if (message.length < 2) {
    return res.status(400).json({ error: "Please enter a question." });
  }

  if (!process.env.AI_API_KEY || !process.env.AI_API_URL) {
    const normalized = message.toLowerCase();
    let answer = "I can introduce Sunaina's skills, projects, education and career goals. Ask me about Safe_Ride AI, the Firefighting Robot, her education, or how to navigate this portfolio.";
    if (normalized.includes("safe")) {
      answer = "Safe_Ride AI is a real-time driver monitoring concept using smartphone cameras and computer vision. It is intended to identify drowsiness, distraction and unsafe phone usage, and provide safety alerts.";
    } else if (normalized.includes("fire")) {
      answer = "The Firefighting Robot is a student project concept designed to detect fire, navigate toward it and extinguish it, reducing direct risks to firefighters. The listed technologies are robotics, automation and AI concepts.";
    } else if (normalized.includes("education") || normalized.includes("study")) {
      answer = "Sunaina is currently studying Artificial Intelligence and Machine Learning at Government Tool Room and Training Centre, Magadi.";
    } else if (normalized.includes("skill") || normalized.includes("technology")) {
      answer = "Sunaina lists HTML, CSS, JavaScript, Python, C, C++, Java, plus interests in AI, machine learning, computer vision and automation.";
    } else if (normalized.includes("career") || normalized.includes("goal") || normalized.includes("ambition")) {
      answer = "Sunaina's career goal is to become a skilled Software and AI Engineer, build innovative technology solutions and continue expanding her knowledge.";
    } else if (normalized.includes("contact") || normalized.includes("navigate")) {
      answer = "Use the navigation to explore About, Skills, Projects, Education, Achievements, Coding Journey and Contact. The contact form is in the Contact section.";
    }
    return res.json({ answer, mode: "demo", configured: false });
  }

  try {
    const response = await fetch(process.env.AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.AI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: `Answer only from this portfolio context. Be concise and never invent unconfirmed implementation details.\n${portfolioContext}` },
          { role: "user", content: message }
        ],
        max_tokens: 280
      })
    });
    if (!response.ok) throw new Error("AI provider request failed.");
    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content;
    if (!answer) throw new Error("AI provider returned no answer.");
    res.json({ answer, mode: "live", configured: true });
  } catch (error) {
    console.error("AI request failed:", error.message);
    res.status(502).json({ error: "The AI assistant is temporarily unavailable. Please try again later." });
  }
});

module.exports = router;
