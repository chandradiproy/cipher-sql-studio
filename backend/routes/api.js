const express = require("express");
const { v4: uuidv4 } = require("uuid");
const Assignment = require("../models/Assignment");
const { executeSandboxQuery } = require("../utils/sandbox");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

// fetch all the assignments
router.get("/assignments", async (req, res) => {
  try {
    const assignments = await Assignment.find(
      {},
      "title description question",
    ).sort({ createdAt: 1 });
    res.status(200).json(assignments);
  } catch (error) {
    console.error("Error fetching assignments: ", error);
    res.status(500).json({ error: `Failed tp fetch assignments` });
  }
});

//fetch specific assignment for workspace
router.get("/assignment/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      res.status(404).json({ error: "Assignment not found" });
    }
    res.status(200).json(assignment);
  } catch (error) {
    console.error("Error fetching assignment details: ", error);
    res.status(500).json({ error: "Failed to fetch assignments" });
  }
});

//execute sql query
router.post("/execute", async (req, res) => {
  const { assignmentId, query } = req.body;
  if (!assignmentId || !query) {
    res.status(400).json({ error: "Assignment id and query required" })
  }
  try {
    const assignment = await Assignment.findById(assignmentId).lean();
    if (!assignment) res.status(404).json({ error: "Assignment not found" })

    const sessionId = uuidv4(); // Generate a unique session ID for the sandbox environment

    const result = await executeSandboxQuery(sessionId, assignment, query);
    res.status(200).json({ result })
  } catch (error) {
    console.error("Error executing query: ", error)
    res.status(500).json({ success: false, error: "Failed to execute query" });
  }
});

router.post("/hint", async (req, res) => {
  const { question, userQuery, sqlError } = req.body;

  try {
    // Fallback if user forgot to add their API Key in backend/.env
    if (
      !process.env.GEMINI_API_KEY ||
      process.env.GEMINI_API_KEY.includes("your_gemini")
    ) {
      return res.json({
        hint: "⚠️ You must add your GEMINI_API_KEY to the backend/.env file to generate AI hints!\n\nStandard Check: Make sure you are joining the correct tables and filtering correctly in your WHERE clause.",
      });
    }

    // Initialize Gemini via the official @google/genai SDK

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `
            You are an expert SQL tutor assisting a student. 
            The assignment asks them to: "${question}"
            
            Their current SQL code:
            "${userQuery || "No code written yet."}"
            
            ${sqlError ? `They encountered this error: "${sqlError}"` : `The query executed successfully but their output did not match the required answer.`}
            
            Analyze their code and provide a short, encouraging hint to point them in the right direction. 
            CRITICAL RULE: NEVER provide the complete, correct SQL query. Only guide them conceptually or point out syntax mistakes. Max 3 sentences.
        `

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ hint: response.text })
  } catch (error) {
    console.error("Gemini Execution Error:", error);
    res
      .status(500)
      .json({
        hint: "We're having trouble connecting to the AI Tutor. Double check your column names and basic SQL syntax!",
      });
  }
});

module.exports = router;
