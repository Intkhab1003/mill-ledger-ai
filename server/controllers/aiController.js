const { GoogleGenAI } = require('@google/genai');
const Worker = require('../models/Worker');

// Gemini client initialize karein
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @desc    Parse Roman Urdu / Urdu voice text into structured JSON
// @route   POST /api/ai/parse-voice
const parseVoiceCommand = async (req, res) => {
  try {
    const { text, date } = req.body;

    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Voice text is required',
      });
    }

    // Active workers ki list DB se nikalen taake AI exact naam/ID match kar sake
    const workers = await Worker.find({ isActive: true }).select('_id name defaultShift');
    const workerListText = workers
      .map((w) => `- ID: ${w._id}, Name: ${w.name}, DefaultShift: ${w.defaultShift}`)
      .join('\n');

    const today = date || new Date().toISOString().split('T')[0];

    const prompt = `
You are an AI assistant for a spinning mill contractor app called MillLedger AI in Pakistan.
Convert the following Roman Urdu, Urdu, or English voice command into STRICT JSON only (no markdown, no backticks, no extra explanation).

Available workers in database:
${workerListText}

Today's date: ${today}

Voice command: "${text}"

Return ONLY a valid JSON object matching this exact structure:
{
  "workerId": "matching _id from the list above or null",
  "workerName": "matched worker name or spoken name",
  "date": "${today}",
  "shift": "A" | "B" | "C",
  "attendanceStatus": "present" | "absent" | "half-day" | null,
  "machineNo": "machine number if mentioned else empty string",
  "advanceAmount": number (0 if no advance/peshgi mentioned),
  "advanceNote": "short note if advance mentioned else empty string",
  "confirmationUrdu": "A very short friendly Roman Urdu confirmation message to speak back to the user"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsedData = JSON.parse(response.text);

    res.status(200).json({
      success: true,
      message: 'Voice command parsed successfully',
      data: parsedData,
    });
  } catch (error) {
    console.error('AI Voice Parse Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to parse voice command',
      error: error.message,
    });
  }
};

// @desc    Scan handwritten register / parchi image using Gemini Vision
// @route   POST /api/ai/scan-register
const scanRegisterImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a register or parchi image',
      });
    }

    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const prompt = `
You are reading a photo of a handwritten spinning mill attendance register or advance parchi (slip).
Extract all readable worker entries and return STRICT JSON only (no markdown, no backticks).

Return a JSON object with this exact structure:
{
  "entries": [
    {
      "workerName": "name as written",
      "shift": "A" | "B" | "C",
      "status": "present" | "absent" | "half-day" | null,
      "advanceAmount": number (0 if none),
      "note": "any extra detail"
    }
  ],
  "summaryUrdu": "Short Roman Urdu summary of how many entries were found"
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        {
          inlineData: {
            mimeType,
            data: base64Image,
          },
        },
        prompt,
      ],
      config: {
        responseMimeType: 'application/json',
      },
    });

    const extractedData = JSON.parse(response.text);

    res.status(200).json({
      success: true,
      message: 'Register image scanned successfully',
      data: extractedData,
    });
  } catch (error) {
    console.error('AI Scan Error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to scan register image',
      error: error.message,
    });
  }
};

module.exports = {
  parseVoiceCommand,
  scanRegisterImage,
};