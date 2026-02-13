# 🧠 MNIST Explorer

[![Framework: TensorFlow.js](https://img.shields.io/badge/Framework-TensorFlow.js-FF6F00?logo=tensorflow)](https://www.tensorflow.org/js)
[![UI: p5.js](https://img.shields.io/badge/UI-p5.js-ED225D?logo=p5.js)](https://p5js.org/)
[![Vite](https://img.shields.io/badge/build-Vite-646CFF?logo=vite)](https://vitejs.dev/)

A premium, browser-based exploratory tool for the **MNIST Handwritten Digit Dataset**. Explore, train, predict, and visualize neural networks directly in your browser with real-time feedback and high-fidelity visualizations.

![App Showcase](./assets/screenshots/home_tab_samples_1770965611642.png)

## ✨ Key Features

- **📊 Interactive Dataset Overview**: Explore 70,000 grayscale images with real-time filtering and high-resolution previews.
- **🖌️ AI Drawing Canvas**: Draw digits with professional-grade tools (Brush, Eraser, Invert) and see a live 28x28 grayscale matrix preview.
- **🚀 In-Browser Training**: Choose between **CNN** and **MLP** architectures. Customize hyperparameters (Epochs, Batch Size) and watch the training process via live accuracy/loss charts.
- **📈 Advanced Insights**:
  - **Average Heatmaps**: Visualize the "class average" for each digit to understand prototypical patterns.
  - **t-SNE Projections**: See how the model clusters different digits in a 2D dimensionality-reduced space.
- **🎮 Gamified Learning**: Test your own recognition skills against the AI in **Quiz Mode**.
- **💾 Export Capabilities**: Save your drawings as PNGs or export your trained models as JSON for external use.

## 🛠️ Technology Stack

- **Core Logic**: Vanilla JavaScript (ES6+), [TensorFlow.js](https://www.tensorflow.org/js)
- **Visuals/Canvas**: [p5.js](https://p5js.org/), [tfjs-vis](https://github.com/tensorflow/tfjs-vis)
- **Styling**: Modern CSS with Glassmorphism, CSS Variables, and sophisticated animations.
- **Bundler**: [Vite](https://vitejs.dev/)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16.x or later)
- npm (v8.x or later)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/RafeyR17/MNIST-Handwritten-Digit.git
   cd MNIST-Handwritten-Digit
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## 📸 Screenshots

````carousel
![Live Training](./assets/screenshots/training_visor_1770966616922.png)
<!-- slide -->
![Recognition Engine](./assets/screenshots/prediction_result_1770966796502.png)
<!-- slide -->
![Average Heatmaps](./assets/screenshots/visualizations_heatmaps_1770965998979.png)
<!-- slide -->
![Quiz Mode](./assets/screenshots/quiz_demo_1770966878174.png)
````

## 🎓 Educational Insights

The MNIST Explorer is designed not just as a tool, but as a learning platform. Each section includes informational badges and tooltips explaining core ML concepts:
- **Convolutional Layers**: Why spatial features matter.
- **Softmax Probability**: How AI "chooses" between classes.
- **Loss vs Accuracy**: Understanding the soul of training.

---

Built with ❤️ by [Your Name/Antigravity AI]
