
import { useRef, useState } from "react";
import {
  Brain,
  Pencil,
  RotateCcw,
  Sparkles
} from "lucide-react";

import DrawingCanvas from "./components/DrawingCanvas";
import "./App.css";

function App() {
  const canvasRef = useRef(null);

  const [prediction, setPrediction] = useState(null);
  const [confidence, setConfidence] = useState(null);
  const [topThree, setTopThree] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Clear the drawing and previous result
  const clearDrawing = () => {
    canvasRef.current.clear();

    setPrediction(null);
    setConfidence(null);
    setTopThree([]);
    setError("");
  };

  // Send drawing to Flask and get prediction
  const predictDigit = async () => {
    try {
      setLoading(true);
      setError("");

      const imageBlob = await canvasRef.current.getImage();

      if (!imageBlob) {
        throw new Error("Unable to capture drawing.");
      }

      const formData = new FormData();
      formData.append("image", imageBlob, "drawing.png");

      const response = await fetch(
        "http://127.0.0.1:5000/predict",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed.");
      }

      setPrediction(data.prediction);
      setConfidence(data.confidence);
      setTopThree(data.top_three || []);

    } catch (err) {
      console.error(err);

      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to Flask. Please start the backend."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      <header className="header">
        <div className="logo">
          <Brain size={30} />
          <h2>DigitAI</h2>
        </div>

        <span className="model-badge">LeNet-5 Model</span>
      </header>

      <main className="main-content">

        <section className="intro">
          <span className="tag">
            <Sparkles size={15} />
            AI POWERED RECOGNITION
          </span>

          <h1>
            Teach your drawings
            <br />
            to become <span>numbers.</span>
          </h1>

          <p>
            Draw any digit from 0 to 9 and let our
            LeNet-5 deep learning model recognize it.
          </p>
        </section>

        <section className="workspace">

          <div className="canvas-section">

            <div className="section-heading">
              <h3>
                <Pencil size={18} />
                Draw your digit
              </h3>

              <span>0 - 9</span>
            </div>

            <div className="drawing-area">
              <DrawingCanvas ref={canvasRef} />
            </div>

            <div className="actions">

              <button
                className="clear-button"
                onClick={clearDrawing}
                disabled={loading}
              >
                <RotateCcw size={16} />
                Clear
              </button>

              <button
                className="predict-button"
                onClick={predictDigit}
                disabled={loading}
              >
                <Sparkles size={16} />
                {loading ? "Predicting..." : "Predict Digit"}
              </button>

            </div>
          </div>

          <div className="result-section">

            <h3>Recognition Result</h3>

            <div className="result-card">
              <span>Predicted Digit</span>

              <div className="digit">
                {prediction ?? "—"}
              </div>

              <p>
                {loading
                  ? "Analyzing your drawing..."
                  : prediction !== null
                    ? "Digit recognized successfully!"
                    : "Waiting for your drawing..."}
              </p>
            </div>

            <div className="confidence-card">
              <span>Confidence Score</span>

              <h2>
                {confidence !== null
                  ? `${Number(confidence).toFixed(2)}%`
                  : "—"}
              </h2>
            </div>

            {topThree.length > 0 && (
              <div className="confidence-card">
                <span>Top 3 Predictions</span>

                {topThree.map((item) => (
                  <p key={item.digit}>
                    Digit {item.digit}:{" "}
                    {Number(item.confidence).toFixed(2)}%
                  </p>
                ))}
              </div>
            )}

            {error && (
              <p style={{ color: "red", marginTop: "15px" }}>
                {error}
              </p>
            )}

          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
