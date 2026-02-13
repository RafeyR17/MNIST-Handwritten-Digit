// Main App Entry Point
import './ui/theme.js';
import * as tf from '@tensorflow/tfjs';
import { MnistData } from './data.js';
import { setupTabs } from './ui/components.js';
import { renderSamples } from './ui/samples.js';
import { DrawingCanvas } from './canvas/drawing.js';
import { createCNNModel, createMLPModel } from './model/architecture.js';
import { trainModel } from './model/training.js';
import { calculateAverageImages, renderHeatmaps } from './visuals/heatmaps.js';
import { plotProjections } from './visuals/projections.js';
import { QuizGame } from './ui/quiz.js';

let data;
let canvas;
let model;
let quiz;

document.addEventListener('DOMContentLoaded', () => {
    console.log('MNIST Explorer Initialized');

    // Initialize UI Components
    setupTabs();

    // Initialize Data
    initApp();
});

async function initApp() {
    const samplesGrid = document.getElementById('samples-grid');
    const digitFilter = document.getElementById('digit-filter');
    const refreshBtn = document.getElementById('refresh-samples');
    const heatmapsContainer = document.getElementById('heatmaps-container');

    // Initialize Canvas
    canvas = new DrawingCanvas('p5-canvas-container', 'matrix-preview');
    setupCanvasTools();
    setupTrainingTools();
    setupPredictionTools();

    try {
        data = new MnistData();
        await data.load();
        console.log('MNIST Data Loaded');

        // Initial render of samples
        updateSamples();

        // Render average image heatmaps
        const averages = calculateAverageImages(data);
        renderHeatmaps(averages, heatmapsContainer);

        // Plot projections
        const tsneContainer = document.getElementById('tsne-plot');
        plotProjections(data, tsneContainer);

        // Initialize Quiz
        quiz = new QuizGame(data, model, 'quiz-canvas');

        // Event Listeners
        if (digitFilter) digitFilter.addEventListener('change', updateSamples);
        if (refreshBtn) refreshBtn.addEventListener('click', updateSamples);

    } catch (error) {
        console.error('Failed to load MNIST data:', error);
        if (samplesGrid) {
            samplesGrid.innerHTML = `<p class="error">Error loading data: ${error.message}</p>`;
        }
    }
}

function setupCanvasTools() {
    const brushBtn = document.getElementById('brush-tool');
    const eraserBtn = document.getElementById('eraser-tool');
    const clearBtn = document.getElementById('clear-canvas');
    const invertBtn = document.getElementById('invert-canvas');
    const uploadInput = document.getElementById('image-upload');
    const downloadBtn = document.getElementById('download-canvas');

    brushBtn.addEventListener('click', () => {
        canvas.setTool('brush');
        brushBtn.classList.add('active');
        eraserBtn.classList.remove('active');
    });

    eraserBtn.addEventListener('click', () => {
        canvas.setTool('eraser');
        eraserBtn.classList.add('active');
        brushBtn.classList.remove('active');
    });

    clearBtn.addEventListener('click', () => canvas.clear());
    invertBtn.addEventListener('click', () => canvas.invert());
    downloadBtn.addEventListener('click', () => {
        canvas.p.saveCanvas('my-digit', 'png');
    });

    uploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleImageUpload(file);
        }
    });
}

function handleImageUpload(file) {
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            // Draw uploaded image onto p5 canvas
            canvas.p.background(0);

            // Calculate scale to fit while maintaining aspect ratio
            const scale = Math.min(280 / img.width, 280 / img.height);
            const w = img.width * scale;
            const h = img.height * scale;
            const x = (280 - w) / 2;
            const y = (280 - h) / 2;

            canvas.p.image(img, x, y, w, h);
            canvas.updatePreview();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function setupTrainingTools() {
    const startBtn = document.getElementById('start-training');
    const modelTypeSelect = document.getElementById('model-type');
    const epochsSlider = document.getElementById('epochs-slider');
    const batchSlider = document.getElementById('batch-slider');
    const epochsVal = document.getElementById('epochs-val');
    const batchVal = document.getElementById('batch-val');

    epochsSlider.addEventListener('input', () => epochsVal.textContent = epochsSlider.value);
    batchSlider.addEventListener('input', () => batchVal.textContent = batchSlider.value);

    startBtn.addEventListener('click', async () => {
        startBtn.disabled = true;
        startBtn.textContent = 'Training...';

        const type = modelTypeSelect.value;
        model = type === 'cnn' ? createCNNModel() : createMLPModel();

        const params = {
            epochs: parseInt(epochsSlider.value),
            batchSize: parseInt(batchSlider.value),
            learningRate: 0.001
        };

        try {
            await trainModel(model, data, params);
            startBtn.textContent = 'Training Complete!';

            // Update quiz with new model
            if (quiz) quiz.model = model;

        } catch (e) {
            console.error('Training failed:', e);
            startBtn.textContent = 'Training Failed';
        } finally {
            setTimeout(() => {
                startBtn.disabled = false;
                startBtn.textContent = 'Start Training';
            }, 3000);
        }
    });

    document.getElementById('load-pretrained').addEventListener('click', async () => {
        alert('Pre-trained models feature coming soon! Please train from scratch for now.');
    });

    document.getElementById('export-model').addEventListener('click', async () => {
        if (!model) {
            alert('Please train a model first!');
            return;
        }
        await model.save('downloads://mnist-model');
    });

    document.getElementById('view-filters-btn').addEventListener('click', () => {
        if (!model) {
            alert('Please train a model first!');
            return;
        }
        visualizeFilters();
    });
}

async function visualizeFilters() {
    const layer = model.getLayer(undefined, 0); // Get first conv layer
    if (!layer || !layer.kernel) {
        alert('Please train a CNN model to view filters.');
        return;
    }

    const filters = layer.kernel.val;
    const shape = filters.shape; // [width, height, in, out]

    // Use tfjs-vis to show weights
    const surface = { name: 'Convolutional Filters', tab: 'Model Internals' };
    await tfvis.show.layer(surface, layer);
}

function setupPredictionTools() {
    const predictBtn = document.getElementById('predict-btn');
    const resultDiv = document.getElementById('prediction-result');

    predictBtn.addEventListener('click', async () => {
        if (!model) {
            alert('Please train a model first!');
            return;
        }

        const pixels = canvas.getPixelData();
        const input = tf.tensor4d(pixels, [1, 28, 28, 1]);

        const prediction = model.predict(input);
        const scores = await prediction.data();
        const predictedClass = prediction.argMax(-1).dataSync()[0];
        const confidence = scores[predictedClass] * 100;

        resultDiv.classList.remove('hidden');
        resultDiv.innerHTML = `
            <h3>Result: <span class="gradient-text">${predictedClass}</span></h3>
            <p>Confidence: ${confidence.toFixed(2)}%</p>
            <div class="prob-bars">
                ${Array.from(scores).map((s, i) => `
                    <div class="prob-bar-container">
                        <span class="digit-label">${i}</span>
                        <div class="prob-bar-bg">
                            <div class="prob-bar" style="width: ${s * 100}%"></div>
                        </div>
                        <span class="prob-val">${(s * 100).toFixed(1)}%</span>
                    </div>
                `).join('')}
            </div>
        `;
    });
}

function updateSamples() {
    const samplesGrid = document.getElementById('samples-grid');
    const digitFilter = document.getElementById('digit-filter');
    const filter = digitFilter.value === 'all' ? null : digitFilter.value;

    const samples = data.getRandomSamples(100, filter);
    renderSamples(samples, samplesGrid);
}
