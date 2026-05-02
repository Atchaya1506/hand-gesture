# ✍️ Air Doodle — AI-Powered Air Drawing App

Draw in the air with your hand using real-time gesture recognition powered by **MediaPipe Hands** and **React**.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **Python** ≥ 3.9
- Webcam

---

### 1. Frontend (React + Vite + Tailwind)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.  
Allow webcam access when prompted.

---

### 2. Backend (Optional — FastAPI fallback)

The app uses **browser-side MediaPipe via CDN** by default (no backend needed).  
The backend is only required if you want server-side processing or the CDN is blocked.

```bash
cd backend

# Create a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
```

Server runs at **http://localhost:8000**

---

## 🖐️ Gesture Controls

| Gesture | Mode | Description |
|---|---|---|
| ☝️ Index finger up | **Draw** | Tracks index fingertip to draw smooth lines |
| 🖐️ Open palm (4+ fingers) | **Erase** | Erases with a large circle around fingertip |
| 🤌 Thumb + Index pinch | **Drag** | Drag the entire canvas content |
| 👋 Full hand swipe | **Clear** | Swipe left/right fast to clear the canvas |

---

## 🎨 Features

- **Smooth drawing** with Catmull-Rom interpolation
- **7 preset colors** + custom color picker
- **Adjustable brush size** (2–40px) with live preview
- **Undo / Redo** (Ctrl+Z / Ctrl+Y or toolbar buttons)
- **Save as PNG** — downloads your drawing
- **Dark / Light mode** toggle
- **Picture-in-Picture** camera feed with background toggle
- **Real-time mode indicator** badge
- **60 FPS** target using requestAnimationFrame

---

## 🏗️ Project Structure

```
Air doodle/
├── frontend/
│   ├── src/
│   │   ├── App.jsx                   # Root component
│   │   ├── main.jsx                  # Entry point
│   │   ├── index.css                 # Global styles + animations
│   │   ├── components/
│   │   │   ├── DrawingCanvas.jsx     # Full-screen canvas
│   │   │   ├── CameraFeed.jsx        # Webcam PiP / background
│   │   │   ├── GestureCursor.jsx     # Custom cursor overlay
│   │   │   ├── ModeIndicator.jsx     # Mode badge (top-centre)
│   │   │   ├── Toolbar.jsx           # Left toolbar (all controls)
│   │   │   └── Toast.jsx             # Action notifications
│   │   └── hooks/
│   │       ├── useHandTracking.js    # MediaPipe Hands via CDN
│   │       ├── useGesture.js         # Gesture → action state machine
│   │       └── useDrawing.js         # Canvas drawing + undo/redo
│   ├── index.html
│   └── vite.config.js
└── backend/
    ├── main.py                        # FastAPI + MediaPipe server
    └── requirements.txt
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 (functional components + hooks) |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| AI / Hand Tracking | MediaPipe Hands (CDN) |
| Backend (optional) | FastAPI + uvicorn |
| Server-side CV | OpenCV + MediaPipe Python |
| Communication | WebSocket / REST |

---

## 💡 Tips

- Works best in **good lighting** conditions
- Keep your hand **30–60 cm from the camera**
- Raise only your **index finger** clearly for Draw mode
- Spread **all fingers wide** for Erase mode
- **Pinch** thumb and index together tightly for Drag
