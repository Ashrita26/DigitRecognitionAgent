import {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle
} from "react";

const DrawingCanvas = forwardRef((props, ref) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  };

  const getImage = () => {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      const output = document.createElement("canvas");
      output.width = canvas.width;
      output.height = canvas.height;

      const ctx = output.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, output.width, output.height);
      ctx.drawImage(canvas, 0, 0);
      output.toBlob(resolve, "image/png");
    });
  };

  useImperativeHandle(ref, () => ({
    clear: clearCanvas,
    getImage: getImage
  }));

  const startDrawing = (event) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    ctx.beginPath();
    ctx.moveTo(
      (event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height
    );

    canvas.setPointerCapture(event.pointerId);
    setIsDrawing(true);
  };

  const draw = (event) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();

    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "black";

    ctx.lineTo(
      (event.clientX - rect.left) * canvas.width / rect.width,
      (event.clientY - rect.top) * canvas.height / rect.height
    );

    ctx.stroke();
  };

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
