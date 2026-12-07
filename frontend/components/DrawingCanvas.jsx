
import {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle
} from "react";

const DrawingCanvas = forwardRef((props, ref) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const startDrawing = (event) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    ctx.beginPath();
    ctx.moveTo(x, y);

    canvas.setPointerCapture(event.pointerId);
    setIsDrawing(true);
  };

  const draw = (event) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;

    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "black";

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getImage = () => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;

      const outputCanvas = document.createElement("canvas");
      outputCanvas.width = canvas.width;
      outputCanvas.height = canvas.height;

      const outputCtx = outputCanvas.getContext("2d");
      outputCtx.fillStyle = "white";
      outputCtx.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
      outputCtx.drawImage(canvas, 0, 0);

      outputCanvas.toBlob(resolve, "image/png");
    });
  };

  useImperativeHandle(ref, () => ({
    clear: clearCanvas,
    getImage: getImage
  }));

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={280}
      style={{
        width: "100%",
        height: "280px",
        background: "white",
        borderRadius: "12px",
        cursor: "crosshair",
        touchAction: "none"
      }}
      onPointerDown={startDrawing}
      onPointerMove={draw}
      onPointerUp={() => setIsDrawing(false)}
      onPointerCancel={() => setIsDrawing(false)}
    />
  );
});

export default DrawingCanvas;
