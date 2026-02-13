import p5 from 'p5';

export class DrawingCanvas {
    constructor(containerId, previewId) {
        this.containerId = containerId;
        this.previewId = previewId;
        this.tool = 'brush';
        this.canvasSize = 280;
        this.mnistSize = 28;
        this.scale = this.canvasSize / this.mnistSize;

        this.init();
    }

    init() {
        const sketch = (p) => {
            this.p = p;
            p.setup = () => {
                const canvas = p.createCanvas(this.canvasSize, this.canvasSize);
                canvas.parent(this.containerId);
                p.background(0);
                p.strokeWeight(20);
                p.stroke(255);
            };

            p.draw = () => {
                if (p.mouseIsPressed) {
                    if (this.tool === 'brush') {
                        p.stroke(255);
                        p.strokeWeight(20);
                    } else if (this.tool === 'eraser') {
                        p.stroke(0);
                        p.strokeWeight(30);
                    }
                    p.line(p.pmouseX, p.pmouseY, p.mouseX, p.mouseY);
                    this.updatePreview();
                }
            };
        };

        new p5(sketch);
    }

    setTool(tool) {
        this.tool = tool;
    }

    clear() {
        this.p.background(0);
        this.updatePreview();
    }

    invert() {
        this.p.filter(this.p.INVERT);
        this.updatePreview();
    }

    // Capture 28x28 grayscale data
    getPixelData() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.mnistSize;
        tempCanvas.height = this.mnistSize;
        const ctx = tempCanvas.getContext('2d');

        // Draw the main canvas onto the small 28x28 canvas
        ctx.drawImage(this.p.canvas, 0, 0, this.canvasSize, this.canvasSize, 0, 0, this.mnistSize, this.mnistSize);

        const imgData = ctx.getImageData(0, 0, this.mnistSize, this.mnistSize);
        const grayscale = new Float32Array(this.mnistSize * this.mnistSize);

        for (let i = 0; i < imgData.data.length; i += 4) {
            // MNIST is white on black, so use the red channel (since it's grayscale)
            grayscale[i / 4] = imgData.data[i] / 255;
        }

        return grayscale;
    }

    updatePreview() {
        const data = this.getPixelData();
        const previewContainer = document.getElementById(this.previewId);
        if (!previewContainer) return;

        // Use a small canvas for preview
        let previewCanvas = previewContainer.querySelector('canvas');
        if (!previewCanvas) {
            previewCanvas = document.createElement('canvas');
            previewCanvas.width = this.mnistSize;
            previewCanvas.height = this.mnistSize;
            previewContainer.appendChild(previewCanvas);
        }

        const ctx = previewCanvas.getContext('2d');
        const imgData = ctx.createImageData(this.mnistSize, this.mnistSize);

        for (let i = 0; i < data.length; i++) {
            const val = data[i] * 255;
            imgData.data[i * 4] = val;
            imgData.data[i * 4 + 1] = val;
            imgData.data[i * 4 + 2] = val;
            imgData.data[i * 4 + 3] = 255;
        }

        ctx.putImageData(imgData, 0, 0);
    }
}
