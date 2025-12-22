<div align="center">

# ✨ ZenParticles

<p align="center">
  <strong>🌌 Real-time Interactive 3D Particle System Controlled by Gestures</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Three.js-0.181.2-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MediaPipe-0.10.22-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="MediaPipe" />
</p>

<p align="center">
  <a href="https://Nuyoahwjl.github.io/ZenParticles/">
    <img src="https://img.shields.io/badge/🚀_Live_Demo-Try_It_Now-00D4AA?style=for-the-badge" alt="Live Demo" />
  </a>
</p>

---

*A creative particle effects application combining computer vision and 3D graphics technology*

</div>

---

<div align="center">

## 🎯 About

</div>

<div align="center">

**ZenParticles** is a web-based real-time 3D particle system application that uses MediaPipe gesture recognition technology, allowing users to interact with particles through gestures via webcam.

</div>

---

<div align="center">

### 🛠️ Custom Controls

| Feature | Description |
|:------:|:------:|
| 🎨 **Color Selection** | Multiple preset colors + custom color picker |
| ⚡ **Rotation Speed** | Adjustable auto-rotation speed |
| 🔵 **Particle Size** | Flexible particle size control |
| 📹 **Camera Preview** | Toggleable gesture recognition display |
| 🖥️ **Fullscreen Mode** | Immersive experience |

</div>

---

<div align="center">

## 🚀 Quick Start

</div>

<div align="center">

### Requirements

</div>

<div align="center">

- **Node.js** (v18+ recommended)
- Modern browser with WebGL support
- Webcam (for gesture control)

</div>

<div align="center">

### Installation & Running

</div>

```bash
# Clone the repository
git clone https://github.com/Nuyoahwjl/ZenParticles.git

# Navigate to the project directory
cd ZenParticles

# Install dependencies
npm install

# Start the development server
npm run dev
```

<div align="center">

Visit `http://localhost:5173` to start the experience!

</div>

<div align="center">

### Production Build

</div>

```bash
npm run build
```

<div align="center">

Build output will be in the `dist` directory.

</div>

---

<div align="center">

## 🛠️ Tech Stack

| Technology | Purpose |
|:------:|:------:|
| ⚛️ **React 19** | UI Framework |
| 🎮 **Three.js** | 3D Graphics Rendering |
| 🌐 **React Three Fiber** | React renderer for Three.js |
| 👁️ **MediaPipe** | Gesture Recognition & Computer Vision |
| ⚡ **Vite** | Fast Development Build Tool |
| 📘 **TypeScript** | Type Safety |
| 🎨 **Tailwind CSS (CDN)** | Utility-first CSS Framework |
| 🎯 **Lucide React** | Icon Library |

</div>

---

<div align="center">

## 📁 Project Structure

</div>

```
ZenParticles/
├── index.html            # HTML Entry
├── index.tsx             # React Application Entry
├── App.tsx               # Main Application Component
├── types.ts              # TypeScript Type Definitions
├── metadata.json         # Application Metadata
├── components/
│   ├── ParticleScene.tsx # 3D Particle Scene
│   ├── HandTracker.tsx   # Gesture Tracking Module
│   └── Controls.tsx      # UI Control Panel
├── utils/
│   └── geometry.ts       # Particle Geometry Generation Algorithm
├── vite.config.ts        # Vite Configuration
└── tsconfig.json         # TypeScript Configuration
```

---

<div align="center">

## 🎮 Usage Tips

</div>

<div align="center">

1. **Allow Camera Permission** - Grant camera access when prompted for the first time
2. **Keep Hands Visible** - Ensure your hands are within the camera's field of view
3. **Proper Lighting** - Good lighting conditions improve gesture recognition accuracy
4. **Try Different Shapes** - Each particle shape offers unique visual effects

</div>

---

<div align="center">

**[⬆ Back to Top](#-zenparticles)**


