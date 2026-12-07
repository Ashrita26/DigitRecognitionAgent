
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image

app = Flask(__name__)
CORS(app)

# Load both trained models
digit_model = tf.keras.models.load_model(
    "model/lenet_model.keras"
)

validator_model = tf.keras.models.load_model(
    "model/digit_validator.keras"
)

@app.route("/")
def home():
    return "Digit Recognition API is running!"


@app.route("/predict", methods=["POST"])
def predict():

    try:
        # Receive image from frontend
        file = request.files["image"]

        # Convert image to grayscale
        image = Image.open(file).convert("L")
        image = np.array(image)

        # Convert black drawing on white background
        # into white drawing on black background
        image = 255 - image

        # Find drawing boundaries
        rows = np.any(image > 30, axis=1)
        cols = np.any(image > 30, axis=0)

        # Reject empty canvas
        if not np.any(rows) or not np.any(cols):
            return jsonify({
                "error": "Please draw a digit first."
            }), 400

        image = image[rows][:, cols]

        # Resize while preserving aspect ratio
        h, w = image.shape
        scale = 20.0 / max(h, w)

        new_w = max(1, int(w * scale))
        new_h = max(1, int(h * scale))

        digit = Image.fromarray(image).resize(
            (new_w, new_h),
            Image.Resampling.LANCZOS
        )

        # Place drawing in center of 28x28 canvas
        canvas = np.zeros((28, 28), dtype=np.uint8)

        x_offset = (28 - new_w) // 2
        y_offset = (28 - new_h) // 2

        canvas[
            y_offset:y_offset + new_h,
            x_offset:x_offset + new_w
        ] = np.array(digit)

        # Normalize image
        canvas = canvas.astype("float32") / 255.0

        # Prepare input for validator
        validator_input = canvas.reshape(1, 28, 28, 1)

        # Check whether drawing looks like a digit
        digit_score = float(
            validator_model.predict(
                validator_input, verbose=0
            )[0][0]
        )

        print("Digit validation score:", digit_score)

        # Reject non-digit inputs
        if digit_score < 0.5:
            return jsonify({
                "error": "This doesn't look like a digit. Please draw a number from 0 to 9.",
                "is_digit": False,
                "digit_score": round(digit_score * 100, 2)
            }), 400

        # Prepare input for LeNet-5
        padded_image = np.pad(
            canvas,
            ((2, 2), (2, 2))
        )

        input_image = padded_image.reshape(
            1, 32, 32, 1
        )

        # Recognize the digit
        predictions = digit_model.predict(
            input_image, verbose=0
        )[0]

        predicted_digit = int(np.argmax(predictions))
        confidence = float(np.max(predictions))

        # Get top three predictions
        top_indices = np.argsort(predictions)[-3:][::-1]

        top_three = [
            {
                "digit": int(i),
                "confidence": round(
                    float(predictions[i]) * 100, 2
                )
            }
            for i in top_indices
        ]

        return jsonify({
            "prediction": predicted_digit,
            "confidence": round(confidence * 100, 2),
            "top_three": top_three,
            "is_digit": True,
            "digit_score": round(digit_score * 100, 2)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
