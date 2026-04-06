import React, { useState, useRef } from "react";
import CanvasDraw from "react-canvas-draw";

function App() {
  const [color, setColor] = useState("#444");
  const [responseData, setResponseData] = useState(""); // State to hold backend response
  const canvasRef = useRef(null);

  const colors = ["#444", "#f00", "#0f0", "#00f", "#ff0", "#f0f", "#0ff"];

  const ColorPalette = () => {
    return (
      <div style={{ display: "flex", gap: "10px" }}>
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => setColor(c)}
            style={{
              backgroundColor: c,
              width: "30px",
              height: "30px",
              border: "none",
              cursor: "pointer",
            }}
          />
        ))}
      </div>
    );
  };

  async function handleSave() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasData = canvas.getDataURL(); // Get canvas image as Base64
    const data = {
      image: canvasData,
    };

    try {
      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json(); // Parse JSON response
        setResponseData(result.result || "No content generated"); // Update response state
      } else {
        console.error("Failed to upload image.");
        setResponseData("Error: Failed to upload image.");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      setResponseData("Error: Unable to process the image.");
    }
  }

  return (
    <div
      styles={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ColorPalette />
      <br />
      <div>
        <CanvasDraw
          ref={canvasRef}
          brushColor={color}
          brushRadius={1}
          canvasWidth={800}
          canvasHeight={600}
          catenaryColor={color}
          hideGrid={true}
          lazyRadius={1}
          canvasStyle={{ backgroundColor: "#000000" }}
        />
      </div>
      <button onClick={handleSave}>Display Result</button>
      <span>{responseData}</span>
    </div>
  );
}

export default App;
