<div align="center">

# ✨ ZenParticles

<p align="center">
  <strong>🌌 用手势操控的实时交互式 3D 粒子系统</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2.0-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Three.js-0.181.2-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MediaPipe-0.10.22-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="MediaPipe" />
</p>

<p align="center">
  <a href="https://Nuyoahwjl.github.io/ZenParticles/">
    <img src="https://img.shields.io/badge/🚀_在线演示-点击体验-00D4AA?style=for-the-badge" alt="Live Demo" />
  </a>
</p>

---

*一个融合计算机视觉与 3D 图形技术的创意粒子特效应用*

</div>

## 🎯 项目简介

**ZenParticles** 是一个基于 Web 的实时 3D 粒子系统应用，利用 MediaPipe 手势识别技术，让用户可以通过摄像头用手势与粒子进行交互。

捏合手指聚拢粒子，张开手掌释放它们——体验指尖上的宇宙！

## ✨ 核心特性

<table>
<tr>
<td width="50%">

### 🖐️ 手势控制
- **捏合 (Pinch)** - 聚拢粒子
- **张开手掌** - 扩散/爆炸效果
- **左右滑动** - 切换粒子形态

</td>
<td width="50%">

### 🎨 丰富的粒子形态
- ❤️ 心形 (Heart)
- 🌸 花朵 (Flower)
- 🪐 土星 (Saturn)
- 🧬 DNA 螺旋 (DNA Helix)
- 🌀 银河 (Galaxy)
- 🎇 烟花 (Fireworks)
- 🧘 冥想 (Meditate)
- 🔗 环面纽结 (Torus Knot)

</td>
</tr>
</table>

### 🛠️ 自定义控制

| 功能 | 说明 |
|------|------|
| 🎨 **颜色选择** | 多种预设颜色 + 自定义取色器 |
| ⚡ **旋转速度** | 可调节的自动旋转速度 |
| 🔵 **粒子大小** | 灵活的粒子尺寸控制 |
| 📹 **摄像头预览** | 可开关的手势识别画面 |
| 🖥️ **全屏模式** | 沉浸式体验 |

## 🚀 快速开始

### 环境要求

- **Node.js** (推荐 v18+)
- 支持 WebGL 的现代浏览器
- 摄像头 (用于手势控制)

### 安装与运行

```bash
# 克隆仓库
git clone https://github.com/Nuyoahwjl/ZenParticles.git

# 进入项目目录
cd ZenParticles

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 `http://localhost:5173` 开始体验！

### 生产构建

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| ⚛️ **React 19** | 用户界面框架 |
| 🎮 **Three.js** | 3D 图形渲染 |
| 🌐 **React Three Fiber** | React 的 Three.js 渲染器 |
| 👁️ **MediaPipe** | 手势识别与计算机视觉 |
| ⚡ **Vite** | 快速的开发构建工具 |
| 📘 **TypeScript** | 类型安全 |
| 🎨 **Tailwind CSS (CDN)** | 原子化 CSS 样式 |
| 🎯 **Lucide React** | 图标库 |

## 📁 项目结构

```
ZenParticles/
├── index.html            # HTML 入口
├── index.tsx             # React 应用入口
├── App.tsx               # 应用主组件
├── types.ts              # TypeScript 类型定义
├── metadata.json         # 应用元数据
├── components/
│   ├── ParticleScene.tsx # 3D 粒子场景
│   ├── HandTracker.tsx   # 手势追踪模块
│   └── Controls.tsx      # UI 控制面板
├── utils/
│   └── geometry.ts       # 粒子几何生成算法
├── vite.config.ts        # Vite 配置
└── tsconfig.json         # TypeScript 配置
```

## 🌐 部署

本项目已配置 GitHub Actions 自动部署到 GitHub Pages。

每次推送到 `main` 分支时，应用会自动构建并部署。

### 手动部署

1. 进入仓库 **Settings → Pages**
2. 选择 **GitHub Actions** 作为部署源
3. 推送代码到 `main` 分支即可触发部署

## 🎮 使用提示

1. **允许摄像头权限** - 首次使用时需要授权摄像头访问
2. **保持手部可见** - 确保手部在摄像头视野内
3. **适当光线** - 良好的光线条件能提升手势识别准确度
4. **尝试不同形态** - 每种粒子形态都有独特的视觉效果

## 📄 许可证

本项目采用 MIT 许可证开源。

---

<div align="center">

**[⬆ 回到顶部](#-zenparticles)**

<p>
  <sub>使用 ❤️ 和 ✨ 创建</sub>
</p>

</div>
