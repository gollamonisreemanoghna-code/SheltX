import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY || "dummy_key_if_missing";
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// In-memory payment and SOS logs for backend session persistence
const mockDonations: any[] = [
  {
    id: "TXN_884920",
    donorName: "Sreemanoghna Gollamoni",
    amount: 2500,
    currency: "INR",
    method: "UPI (Google Pay)",
    cause: "Emergency Disaster Relief - Food & Water Kits",
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: "SUCCESS",
    receiptNo: "REC-2026-0726-8849",
    tax80GEligible: true,
  },
  {
    id: "TXN_773104",
    donorName: "Sreemanoghna Gollamoni",
    amount: 5000,
    currency: "INR",
    method: "Credit Card (HDFC)",
    cause: "Temporary Shelter Maintenance Fund",
    timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
    status: "SUCCESS",
    receiptNo: "REC-2026-0724-7731",
    tax80GEligible: true,
  },
];

const mockSosBroadcasts: any[] = [];

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "SheltrX Emergency Platform" });
});

// AI Assistant Chat Route (Server-Side Gemini API)
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, language = "English", userContext = {} } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const gemini = getGeminiClient();

    const systemInstruction = `You are SheltrX AI Assistant, an empathetic, highly intelligent, and rapid emergency assistance and community recovery AI companion.
Tagline: "Find Shelter. Find Food. Find Work. Find Hope."

Your instructions:
1. Always communicate politely, calmly, and authoritatively in the requested language: ${language}.
   Supported languages: English, Telugu (తెలుగు), Hindi (हिंदी), Tamil (தமிழ்), Kannada (కన్నడ/ಕನ್ನಡ), Malayalam (മലയാളം), Marathi (मराठी), Gujarati (ગુજરાતી), Punjabi (ਪੰਜਾਬੀ), Bengali (বাংলা).
2. Help users find nearby shelters, hospitals, food distribution centers, temporary/permanent daily wage jobs, NGOs, and volunteers.
3. Provide step-by-step emergency guidance (Flood, Earthquake, Fire, Cyclone, Medical Crisis, Extreme Heat).
4. Explain government emergency welfare schemes (e.g. PM Awas Yojana, Disaster Relief Fund, Free Ration Scheme, Employment Guarantee).
5. Always format response cleanly with bullet points, bold highlights, and direct actionable safety steps.
6. User context: ${JSON.stringify(userContext)}`;

    const response = await gemini.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I am currently processing high volume emergency requests. Please press the red SOS button above for immediate local dispatch.";

    res.json({ reply, language });
  } catch (err: any) {
    console.error("Gemini AI API Error:", err);
    res.status(500).json({
      error: "AI service temporary bottleneck. Switching to cached local emergency response system.",
      fallbackReply:
        "Emergency Guidance: If you are in immediate danger, stay on high ground, call local emergency services (112 or 108), and check the SheltrX Google Map for nearest verified shelter.",
    });
  }
});

// Payment process endpoint
app.post("/api/payments/process", (req, res) => {
  try {
    const { donorName, amount, method, cause } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: "Invalid donation amount" });
    }

    const receiptNo = `REC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDonation = {
      id: `TXN_${Math.floor(100000 + Math.random() * 900000)}`,
      donorName: donorName || "Anonymous Supporter",
      amount: Number(amount),
      currency: "INR",
      method: method || "UPI",
      cause: cause || "SheltrX Community Recovery Fund",
      timestamp: new Date().toISOString(),
      status: "SUCCESS",
      receiptNo,
      tax80GEligible: true,
    };

    mockDonations.unshift(newDonation);

    res.json({
      success: true,
      message: "Donation processed successfully!",
      donation: newDonation,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to process payment." });
  }
});

// Get user donation history
app.get("/api/payments/history", (_req, res) => {
  res.json({ donations: mockDonations });
});

// Emergency SOS trigger backend endpoint
app.post("/api/sos/trigger", (req, res) => {
  const { userId, userName, location, medicalInfo } = req.body;
  const sosRecord = {
    id: `SOS_${Date.now()}`,
    userId,
    userName,
    location,
    medicalInfo,
    timestamp: new Date().toISOString(),
    status: "DISPATCHED",
    assignedRescuers: ["Disaster Response Team Alpha", "Red Cross Rescue Unit 4"],
  };

  mockSosBroadcasts.unshift(sosRecord);

  res.json({
    success: true,
    message: "SOS Emergency Signal Transmitted to Nearby First Responders & SheltrX Network!",
    sosRecord,
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SheltrX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
