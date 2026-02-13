// Sample rendering logic

export function renderSamples(samples, container) {
    container.innerHTML = '';

    samples.forEach(sample => {
        const item = document.createElement('div');
        item.className = 'sample-item';

        const canvas = document.createElement('canvas');
        canvas.width = 28;
        canvas.height = 28;
        const ctx = canvas.getContext('2d');

        const imageData = ctx.createImageData(28, 28);
        for (let i = 0; i < 28 * 28; i++) {
            const val = sample.image[i] * 255;
            imageData.data[i * 4] = val;
            imageData.data[i * 4 + 1] = val;
            imageData.data[i * 4 + 2] = val;
            imageData.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);

        item.appendChild(canvas);
        const label = document.createElement('span');
        label.textContent = sample.label;
        item.appendChild(label);

        container.appendChild(item);
    });
}
