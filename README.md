# LifeBridge AI 🧠

**From Confusion to Clarity in Seconds**

LifeBridge AI is a Gemini-powered intelligent assistant designed to bridge the gap between messy, unstructured human intent and complex, high-stakes systems. It specializes in emergency, healthcare, and real-world decision-making scenarios, converting chaos into structured, verified, and actionable outputs.

## 🚀 Features

- **Messy Input Processing**: Handles unstructured text, images, and voice inputs.
- **Intelligent Analysis**: Powered by Gemini to extract intent, urgency, and critical insights.
- **Actionable Outputs**: Provides clear, prioritized steps for any situation.
- **Google Maps Integration**: Automatically finds nearby help (hospitals, emergency services).
- **Firebase Logging**: Securely stores logs for future reference and system improvement.
- **Safety First**: Built-in disclaimers and urgency detection (Low to Emergency).
- **Modern UI**: Clean, responsive, and accessible design with Dark Mode support.

## 🛠️ Tech Stack

- **Frontend**: React, Tailwind CSS, Framer Motion, Lucide Icons.
- **AI**: Google Gemini API (@google/genai).
- **Backend**: Firebase (Firestore, Authentication).
- **Maps**: Google Maps Platform (@vis.gl/react-google-maps).
- **Build Tool**: Vite.

## 🏃 How to Run

1. **Clone the repository**.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Set up Environment Variables**:
   - `GEMINI_API_KEY`: Your Google AI Studio API key.
   - `GOOGLE_MAPS_PLATFORM_KEY`: Your Google Maps API key.
4. **Start the development server**:
   ```bash
   npm run dev
   ```

## 🤖 Gemini Usage

LifeBridge AI uses Gemini to:
- **Categorize Scenarios**: Medical, Accident, Disaster, or General.
- **Detect Urgency**: Assigns priority levels from Low to Emergency.
- **Extract Insights**: Identifies key risks and facts from messy inputs.
- **Generate Actions**: Provides step-by-step instructions for the user.

---

*Disclaimer: LifeBridge AI is an AI-powered assistant. In case of a life-threatening emergency, always contact your local emergency services (e.g., 911) immediately.*
