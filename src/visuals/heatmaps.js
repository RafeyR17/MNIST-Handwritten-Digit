export function calculateAverageImages(data) {
    const averages = Array.from({ length: 10 }, () => new Float32Array(28 * 28).fill(0));
    const counts = new Array(10).fill(0);

    const totalElements = data.datasetLabels.length / 10;
    for (let i = 0; i < totalElements; i++) {
        const labelIdx = data.datasetLabels.slice(i * 10, i * 10 + 10).indexOf(1);
        const imageData = data.datasetImages.slice(i * 28 * 28, (i + 1) * 28 * 28);

        counts[labelIdx]++;
        for (let j = 0; j < 28 * 28; j++) {
            averages[labelIdx][j] += imageData[j];
        }
    }

    for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 28 * 28; j++) {
            averages[i][j] /= counts[i];
        }
    }

    return averages;
}

export function renderHeatmaps(averages, container) {
    container.innerHTML = '';

    const grid = document.createElement('div');
    grid.className = 'heatmap-grid';

    averages.forEach((avg, digit) => {
        const card = document.createElement('div');
        card.className = 'heatmap-card glass';

        const canvas = document.createElement('canvas');
        canvas.width = 28;
        canvas.height = 28;
        const ctx = canvas.getContext('2d');

        const imageData = ctx.createImageData(28, 28);
        for (let i = 0; i < 28 * 28; i++) {
            // Heatmap color mapping: blue (0) to red (1)
            const val = avg[i];
            const r = Math.floor(val * 255);
            const g = Math.floor((1 - Math.abs(val - 0.5) * 2) * 255);
            const b = Math.floor((1 - val) * 255);

            imageData.data[i * 4] = r;
            imageData.data[i * 4 + 1] = g;
            imageData.data[i * 4 + 2] = b;
            imageData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);

        card.appendChild(canvas);
        const label = document.createElement('span');
        label.textContent = `Digit ${digit}`;
        card.appendChild(label);

        grid.appendChild(card);
    });

    container.appendChild(grid);
}
