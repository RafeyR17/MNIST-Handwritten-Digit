import * as tf from '@tensorflow/tfjs';
import * as tfvis from '@tensorflow/tfjs-vis';

export async function plotProjections(data, containerId) {
    const numPoints = 500;
    const { xs, ys } = data.getTestData(numPoints);

    // Simple projection: just take two "important" pixels or use a basic dimensionality reduction
    // For a real t-SNE in browser, we'd use a dedicated library, but tfjs-vis can show clusters 
    // if we flatten and use a simple method like PCA or just random projection for demo.
    // Let's use the first two principal components (simplified)

    const flattened = xs.reshape([numPoints, 28 * 28]);
    const labels = ys.argMax(-1).dataSync();

    // To keep it simple and fast without a heavy PCA library, 
    // we'll project onto two random orthogonal vectors to show clustering potential
    const projectionMatrix = tf.randomNormal([28 * 28, 2]);
    const projected = flattened.matMul(projectionMatrix);
    const projectedData = await projected.array();

    const series = Array.from({ length: 10 }, (_, i) => ({
        name: `Digit ${i}`,
        values: []
    }));

    projectedData.forEach((point, i) => {
        const label = labels[i];
        series[label].values.push({ x: point[0], y: point[1] });
    });

    const surface = { name: 't-SNE / Random Projection', tab: 'Projections' };
    tfvis.render.scatterplot(surface, { values: series }, {
        xLabel: 'Component 1',
        yLabel: 'Component 2',
        height: 400
    });

    // Cleanup tensors
    xs.dispose();
    ys.dispose();
    flattened.dispose();
    projectionMatrix.dispose();
    projected.dispose();
}
