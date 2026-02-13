/**
 * @license
 * Copyright 2018 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */

import * as tf from '@tensorflow/tfjs';

/**
 * A class that helps load the MNIST dataset and provides a way to
 * get training, validation, and test data in the form of Tensors.
 */
export class MnistData {
    constructor() {
        this.MNIST_IMAGES_SPRITE_PATH =
            'https://storage.googleapis.com/learnjs-data/model-builder/mnist_images.png';
        this.MNIST_LABELS_PATH =
            'https://storage.googleapis.com/learnjs-data/model-builder/mnist_labels_uint8';

        this.NUM_DATASET_ELEMENTS = 65000;
        this.NUM_TRAIN_ELEMENTS = 55000;
        this.NUM_TEST_ELEMENTS = 10000;

        this.IMG_SIZE = 28;
        this.NUM_CLASSES = 10;
    }

    async load() {
        // Make a request for the MNIST sprited image.
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const imgRequest = new Promise((resolve, reject) => {
            img.crossOrigin = '';
            img.onload = () => {
                img.width = img.naturalWidth;
                img.height = img.naturalHeight;

                const datasetBytesBuffer =
                    new ArrayBuffer(this.NUM_DATASET_ELEMENTS * this.IMG_SIZE * this.IMG_SIZE * 4);

                const chunkRows = 10000;
                canvas.width = img.width;
                canvas.height = chunkRows;

                for (let i = 0; i < Math.ceil(this.NUM_DATASET_ELEMENTS / chunkRows); i++) {
                    const startRow = i * chunkRows;
                    const rowsToRead = Math.min(chunkRows, this.NUM_DATASET_ELEMENTS - startRow);

                    const datasetBytesView = new Uint8ClampedArray(
                        datasetBytesBuffer, startRow * this.IMG_SIZE * this.IMG_SIZE * 4,
                        rowsToRead * this.IMG_SIZE * this.IMG_SIZE * 4);

                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(
                        img, 0, startRow, img.width, rowsToRead, 0, 0, img.width,
                        rowsToRead);

                    const imageData = ctx.getImageData(0, 0, canvas.width, rowsToRead);

                    for (let j = 0; j < imageData.data.length; j++) {
                        datasetBytesView[j] = imageData.data[j];
                    }
                }
                this.datasetImages = new Float32Array(this.NUM_DATASET_ELEMENTS * this.IMG_SIZE * this.IMG_SIZE);

                for (let i = 0; i < this.NUM_DATASET_ELEMENTS; i++) {
                    for (let j = 0; j < this.IMG_SIZE * this.IMG_SIZE; j++) {
                        this.datasetImages[i * this.IMG_SIZE * this.IMG_SIZE + j] =
                            datasetBytesBuffer[i * this.IMG_SIZE * this.IMG_SIZE * 4 + j * 4] / 255;
                    }
                }

                resolve();
            };
            img.onerror = reject;
            img.src = this.MNIST_IMAGES_SPRITE_PATH;
        });

        const labelsRequest = fetch(this.MNIST_LABELS_PATH);
        const [imgResponse, labelsResponse] = await Promise.all([imgRequest, labelsRequest]);

        this.datasetLabels = new Uint8Array(await labelsResponse.arrayBuffer());

        // Slice the dataset into training and testing sets.
        this.trainImages =
            this.datasetImages.slice(0, this.NUM_TRAIN_ELEMENTS * this.IMG_SIZE * this.IMG_SIZE);
        this.testImages = this.datasetImages.slice(this.NUM_TRAIN_ELEMENTS * this.IMG_SIZE * this.IMG_SIZE);
        this.trainLabels =
            this.datasetLabels.slice(0, this.NUM_TRAIN_ELEMENTS * this.NUM_CLASSES);
        this.testLabels =
            this.datasetLabels.slice(this.NUM_TRAIN_ELEMENTS * this.NUM_CLASSES);
    }

    getTrainData() {
        const xs = tf.tensor4d(
            this.trainImages,
            [this.trainImages.length / (28 * 28), 28, 28, 1]);
        const ys = tf.tensor2d(
            this.trainLabels, [this.trainLabels.length / 10, 10]);
        return { xs, ys };
    }

    getTestData(numExamples) {
        let xs = tf.tensor4d(
            this.testImages,
            [this.testImages.length / (28 * 28), 28, 28, 1]);
        let ys = tf.tensor2d(
            this.testLabels, [this.testLabels.length / 10, 10]);

        if (numExamples != null) {
            xs = xs.slice([0, 0, 0, 0], [numExamples, 28, 28, 1]);
            ys = ys.slice([0, 0], [numExamples, 10]);
        }
        return { xs, ys };
    }

    getRandomSamples(numSamples = 100, digit = null) {
        const samples = [];
        const totalSamples = this.datasetLabels.length / 10;

        let indices = Array.from({ length: totalSamples }, (_, i) => i);
        // Shuffle indices
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }

        for (let i = 0; i < indices.length && samples.length < numSamples; i++) {
            const idx = indices[i];
            const labelIdx = this.datasetLabels.slice(idx * 10, idx * 10 + 10).indexOf(1);

            if (digit === null || labelIdx === parseInt(digit)) {
                samples.push({
                    image: this.datasetImages.slice(idx * 28 * 28, (idx + 1) * 28 * 28),
                    label: labelIdx
                });
            }
        }
        return samples;
    }
}
