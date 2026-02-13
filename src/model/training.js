import * as tf from '@tensorflow/tfjs';
import * as tfvis from '@tensorflow/tfjs-vis';

export async function trainModel(model, data, params) {
    const { epochs, batchSize, learningRate } = params;

    model.compile({
        optimizer: tf.train.adam(learningRate),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy'],
    });

    const trainData = data.getTrainData();
    const testData = data.getTestData(1000); // Use a subset for validation speed

    const metrics = ['loss', 'val_loss', 'acc', 'val_acc'];
    const container = { name: 'Model Training', tab: 'Training' };
    const callbacks = tfvis.show.fitCallbacks(container, metrics);

    return await model.fit(trainData.xs, trainData.ys, {
        batchSize,
        epochs,
        validationData: [testData.xs, testData.ys],
        shuffle: true,
        callbacks: [
            callbacks,
            {
                onEpochEnd: (epoch, logs) => {
                    console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
                }
            }
        ]
    });
}
