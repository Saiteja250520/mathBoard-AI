const { GoogleGenerativeAI } = require("@google/generative-ai");
const { data } = require("react-router-dom");
const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
const port = 5000;

app.use(express.json());
app.use(cors());

GEMINI_API_KEY = "YOUR GEMINI API KEY HERE";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const prompt =
  "You have been given an image with some mathematical expressions, equations, or graphical problems, and you need to solve them. " +
  "Note: Use the PEMDAS rule for solving mathematical expressions. PEMDAS stands for the Priority Order: Parentheses, Exponents, Multiplication and Division (from left to right), Addition and Subtraction (from left to right). Parentheses have the highest priority, followed by Exponents, then Multiplication and Division, and lastly Addition and Subtraction. " +
  "For example: " +
  "2 + 3 * 4 " +
  "(3 * 4) => 12, 2 + 12 = 14. " +
  "2 + 3 + 5 * 4 - 8 / 2 " +
  "5 * 4 => 20, 8 / 2 => 4, 2 + 3 => 5, 5 + 20 => 25, 25 - 4 => 21. " +
  "YOU CAN HAVE FIVE TYPES OF EQUATIONS/EXPRESSIONS IN THIS IMAGE, AND ONLY ONE CASE SHALL APPLY EVERY TIME: " +
  "Following are the cases: " +
  "1. Simple mathematical expressions like 2 + 2, 3 * 4, 5 / 6, 7 - 8, etc.: In this case, return the question and the answer in the format: " +
  "[expression] => [answer]. " +
  "2. Set of Equations like x^2 + 2x + 1 = 0, 3y + 4x = 0, 5x^2 + 6y + 7 = 12, etc.: In this case, solve for the given variable and return the question and the answer in the format: " +
  "[equation] => [solution]. " +
  "3. Assigning values to variables like x = 4, y = 5, z = 6, etc.: In this case, return the assignment and the result in the format: " +
  "[variable] = [value] => [assigned value]. " +
  "4. Analyzing Graphical Math problems, which are word problems represented in drawing form, such as cars colliding, trigonometric problems, problems on the Pythagorean theorem, adding runs from a cricket wagon wheel, etc. These will have a drawing representing some scenario and accompanying information with the image. PAY CLOSE ATTENTION TO DIFFERENT COLORS FOR THESE PROBLEMS. You need to return the question and the answer in the format: " +
  "[problem description] => [solution]. " +
  "5. Detecting Abstract Concepts that a drawing might show, such as love, hate, jealousy, patriotism, or a historic reference to war, invention, discovery, quote, etc. In this case, return the abstract concept in the format: " +
  "[problem description] => [concept]. " +
  "Analyze the equation or expression in this image and return the question and the direct answer according to the given rules: " +
  "Make sure to use extra backslashes for escape characters like \\\\f -> \\\\\\\\f, \\\\n -> \\\\\\\\n, etc. " +
  "DO NOT USE BACKTICKS OR MARKDOWN FORMATTING. " +
  "PROPERLY QUOTE THE KEYS AND VALUES IN THE DICTIONARY FOR EASIER PARSING WITH Python's ast.literal_eval.";
let imagee;  

app.post("/upload", async (req, res) => {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image data received" });
    }
  
    const base64Data = image.replace(/^data:image\/png;base64,/, "");
    imagee = {
      inlineData: {
        data: base64Data,
        mimeType: "image/png",
      },
    };
  
    try {
      const result = await model.generateContent([prompt, imagee]);
      const generatedContent = result.response?.text(); // Extract generated content
      if (!generatedContent) {
        return res.status(500).json({ error: "No content generated" });
      }
  
      res.status(200).json({ result: generatedContent }); // Send generated content to the frontend
    } catch (error) {
      console.error("Error generating content:", error);
      res.status(500).json({ error: "Error generating content" });
    }
  });
  

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});