// Quiz Mode Logic
import * as tf from '@tensorflow/tfjs';

export class QuizGame {
    constructor(data, model, canvasId) {
        this.data = data;
        this.model = model;
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        this.userScore = 0;
        this.totalQuestions = 0;
        this.aiCorrect = 0;

        this.currentSample = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.nextQuestion();
    }

    setupEventListeners() {
        const options = document.querySelectorAll('.quiz-opt');
        options.forEach(opt => {
            opt.addEventListener('click', () => this.handleGuess(parseInt(opt.dataset.val), opt));
        });

        document.getElementById('next-quiz').addEventListener('click', () => this.nextQuestion());
    }

    nextQuestion() {
        const feedback = document.getElementById('quiz-feedback');
        feedback.classList.add('hidden');

        const options = document.querySelectorAll('.quiz-opt');
        options.forEach(opt => opt.classList.remove('correct', 'wrong'));

        // Get a random test sample
        const samples = this.data.getRandomSamples(1);
        this.currentSample = samples[0];

        // Render to quiz canvas
        this.renderSample(this.currentSample.image);
    }

    renderSample(pixels) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 28;
        tempCanvas.height = 28;
        const tempCtx = tempCanvas.getContext('2d');

        const imageData = tempCtx.createImageData(28, 28);
        for (let i = 0; i < 28 * 28; i++) {
            const val = pixels[i] * 255;
            imageData.data[i * 4] = val;
            imageData.data[i * 4 + 1] = val;
            imageData.data[i * 4 + 2] = val;
            imageData.data[i * 4 + 3] = 255;
        }
        tempCtx.putImageData(imageData, 0, 0);

        // Draw scaled to main quiz canvas
        this.ctx.imageSmoothingEnabled = false;
        this.ctx.drawImage(tempCanvas, 0, 0, 28, 28, 0, 0, 280, 280);
    }

    async handleGuess(guess, btn) {
        if (!this.currentSample) return;

        this.totalQuestions++;
        const actual = this.currentSample.label;

        // AI Predicton
        let aiPrediction = -1;
        if (this.model) {
            const input = tf.tensor4d(this.currentSample.image, [1, 28, 28, 1]);
            const pred = this.model.predict(input);
            aiPrediction = (await pred.argMax(-1).data())[0];
            input.dispose();
            pred.dispose();

            if (aiPrediction === actual) this.aiCorrect++;
        }

        const feedback = document.getElementById('quiz-feedback');
        feedback.classList.remove('hidden');

        if (guess === actual) {
            this.userScore++;
            btn.classList.add('correct');
            feedback.innerHTML = `<span class="correct-text">Correct!</span> It's a ${actual}.`;
        } else {
            btn.classList.add('wrong');
            feedback.innerHTML = `<span class="wrong-text">Wrong!</span> It's actually a ${actual}.`;
            // Highlight correct one
            document.querySelector(`.quiz-opt[data-val="${actual}"]`).classList.add('correct');
        }

        if (aiPrediction !== -1) {
            feedback.innerHTML += `<br>AI predicted: <strong>${aiPrediction}</strong> ${aiPrediction === actual ? '✅' : '❌'}`;
        }

        this.updateStats();
        this.currentSample = null; // Prevent multiple guesses
    }

    updateStats() {
        document.getElementById('user-score').textContent = `${this.userScore}/${this.totalQuestions}`;
        const aiAcc = this.totalQuestions > 0 ? (this.aiCorrect / this.totalQuestions * 100).toFixed(0) : 0;
        document.getElementById('ai-accuracy').textContent = `${aiAcc}%`;
    }
}
