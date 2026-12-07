
import tensorflow as tf
import tensorflow_datasets as tfds
import numpy as np
from pathlib import Path

# Load MNIST handwritten digits
print("Loading MNIST digits...")

(train_images, train_labels), _ = tf.keras.datasets.mnist.load_data()

# Load EMNIST handwritten letters
print("Loading EMNIST letters...")

letters_ds = tfds.load(
    "emnist/letters",
    split="train",
    as_supervised=True
)

letter_images = []
letter_labels = []

for image, label in tfds.as_numpy(letters_ds):
    letter_images.append(image.squeeze())
    letter_labels.append(label)

letter_images = np.array(letter_images)
print("Digits:", len(train_images))
print("Letters:", len(letter_images))

# Prepare digit and letter images
digit_images = train_images.astype("float32") / 255.0
letter_images = letter_images.astype("float32") / 255.0

# Resize all images to 28x28
letter_images = tf.image.resize(
    letter_images[..., np.newaxis],
    (28, 28)
).numpy().squeeze()

# Create binary labels:
# 1 = digit, 0 = non-digit
digit_targets = np.ones(len(digit_images), dtype="float32")
letter_targets = np.zeros(len(letter_images), dtype="float32")

# Combine datasets
images = np.concatenate(
    [digit_images, letter_images],
    axis=0
)

labels = np.concatenate(
    [digit_targets, letter_targets],
    axis=0
)

# Shuffle dataset
indices = np.random.permutation(len(images))
images = images[indices]
labels = labels[indices]

images = images[..., np.newaxis]

# Build binary classifier
model = tf.keras.Sequential([
    tf.keras.layers.Input(shape=(28, 28, 1)),
    tf.keras.layers.Conv2D(32, 3, activation="relu"),
    tf.keras.layers.MaxPooling2D(),
    tf.keras.layers.Conv2D(64, 3, activation="relu"),
    tf.keras.layers.MaxPooling2D(),
    tf.keras.layers.Flatten(),
    tf.keras.layers.Dense(128, activation="relu"),
    tf.keras.layers.Dropout(0.3),
    tf.keras.layers.Dense(1, activation="sigmoid")
])

model.compile(
    optimizer="adam",
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

print("Training digit vs non-digit classifier...")

model.fit(
    images,
    labels,
    epochs=5,
    batch_size=128,
    validation_split=0.1
)

# Save the new classifier separately
model_dir = Path("model")
model_dir.mkdir(exist_ok=True)

model.save(model_dir / "digit_validator.keras")

print("Training complete!")
print("Saved: model/digit_validator.keras")
