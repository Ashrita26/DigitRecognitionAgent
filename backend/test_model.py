
import tensorflow as tf
import numpy as np
import matplotlib.pyplot as plt

# Load trained model
model = tf.keras.models.load_model("model/lenet_model.keras")

# Load MNIST test dataset
(_, _), (x_test, y_test) = tf.keras.datasets.mnist.load_data()

# Preprocess test images
x_test = x_test.astype("float32") / 255.0
x_test = np.pad(x_test, ((0, 0), (2, 2), (2, 2)))
x_test = np.expand_dims(x_test, axis=-1)

# Select one image
index = 25

image = x_test[index]
actual_digit = y_test[index]

# Add batch dimension
image_input = np.expand_dims(image, axis=0)

# Make prediction
predictions = model.predict(image_input, verbose=0)

predicted_digit = np.argmax(predictions[0])
confidence = np.max(predictions[0]) * 100

# Display result
print("Actual Digit:", actual_digit)
print("Predicted Digit:", predicted_digit)
print("Confidence:", round(confidence, 2), "%")

# Display image
plt.imshow(image.squeeze(), cmap="gray")
plt.title(f"Predicted: {predicted_digit} | Actual: {actual_digit}")
plt.axis("off")
plt.show()
