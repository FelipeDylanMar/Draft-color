import { useEffect, useRef, useState } from "react";
import { Canvas as FabricCanvas, PencilBrush, FabricImage } from "fabric";
import { Toolbar } from "./Toolbar";
import { ColorPicker } from "./ColorPicker";
import { BrushSettings } from "./BrushSettings";
import { AIImageGenerator } from "./AIImageGenerator";
import { toast } from "sonner";

export type Tool = "select" | "draw" | "erase" | "shade" | "bucket";

export const PaintCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [activeColor, setActiveColor] = useState("#8B5CF6");
  const [activeTool, setActiveTool] = useState<Tool>("draw");
  const [brushSize, setBrushSize] = useState(5);
  const [brushOpacity, setBrushOpacity] = useState(100);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: window.innerWidth,
      height: window.innerHeight - 200,
      backgroundColor: "#ffffff",
      isDrawingMode: true,
    });

    const brush = new PencilBrush(canvas);
    brush.color = activeColor;
    brush.width = brushSize;
    canvas.freeDrawingBrush = brush;

    setFabricCanvas(canvas);
    toast("Canvas pronto! Comece a desenhar!");

    const handleResize = () => {
      canvas.setWidth(window.innerWidth);
      canvas.setHeight(window.innerHeight - 200);
      canvas.renderAll();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      canvas.dispose();
    };
  }, []);

  useEffect(() => {
    if (!fabricCanvas) return;

    fabricCanvas.isDrawingMode = activeTool === "draw" || activeTool === "erase" || activeTool === "shade";

    if (fabricCanvas.freeDrawingBrush) {
      const opacity = brushOpacity / 100;
      const hexToRgba = (hex: string, alpha: number) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };
      
      if (activeTool === "erase") {
        fabricCanvas.freeDrawingBrush.color = hexToRgba("#ffffff", opacity);
      } else if (activeTool === "shade") {
        // Sombreamento usa preto semi-transparente
        fabricCanvas.freeDrawingBrush.color = hexToRgba("#000000", opacity * 0.3);
      } else {
        fabricCanvas.freeDrawingBrush.color = hexToRgba(activeColor, opacity);
      }
      fabricCanvas.freeDrawingBrush.width = brushSize;
    }

    // Bucket fill functionality
    if (activeTool === "bucket") {
      fabricCanvas.isDrawingMode = false;
      fabricCanvas.selection = false;
      
      const handleCanvasClick = (e: any) => {
        if (!e.pointer) return;
        
        // Get the click coordinates
        const x = Math.floor(e.pointer.x / zoom);
        const y = Math.floor(e.pointer.y / zoom);
        
        // Create a temporary canvas to get the rendered image data
        const tempCanvas = document.createElement('canvas');
        const canvasEl = fabricCanvas.getElement();
        tempCanvas.width = canvasEl.width;
        tempCanvas.height = canvasEl.height;
        const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
        
        if (!tempCtx) return;
        
        // Draw the fabric canvas onto the temporary canvas
        tempCtx.drawImage(canvasEl, 0, 0);
        
        // Get image data
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        
        // Get target color at click position
        const targetColor = getPixelColor(imageData, x, y);
        const fillColor = hexToRgb(activeColor);
        
        // Don't fill if colors are the same
        if (colorsMatch(targetColor, fillColor)) {
          toast.info("A cor já é a mesma!");
          return;
        }
        
        // Perform flood fill
        floodFill(imageData, x, y, targetColor, fillColor, tempCanvas.width, tempCanvas.height);
        
        // Put the modified image data back
        tempCtx.putImageData(imageData, 0, 0);
        
        // Convert the temporary canvas to an image and add it to fabric canvas
        FabricImage.fromURL(tempCanvas.toDataURL()).then((img) => {
          // Clear the canvas first
          fabricCanvas.clear();
          fabricCanvas.backgroundColor = "#ffffff";
          
          // Add the filled image
          img.set({
            left: 0,
            top: 0,
            selectable: false,
            evented: false
          });
          
          fabricCanvas.add(img);
          fabricCanvas.renderAll();
          toast.success("Área preenchida!");
        });
      };
      
      fabricCanvas.on('mouse:down', handleCanvasClick);
      return () => {
        fabricCanvas.off('mouse:down', handleCanvasClick);
        fabricCanvas.selection = true;
      };
    } else {
      fabricCanvas.selection = activeTool === "select";
    }
  }, [activeTool, activeColor, fabricCanvas, brushSize, brushOpacity, zoom]);

  useEffect(() => {
    if (!fabricCanvas) return;
    fabricCanvas.setZoom(zoom);
    fabricCanvas.renderAll();
  }, [zoom, fabricCanvas]);

  const getPixelColor = (imageData: ImageData, x: number, y: number) => {
    if (x < 0 || x >= imageData.width || y < 0 || y >= imageData.height) {
      return { r: 0, g: 0, b: 0, a: 0 };
    }
    const index = (y * imageData.width + x) * 4;
    return {
      r: imageData.data[index],
      g: imageData.data[index + 1],
      b: imageData.data[index + 2],
      a: imageData.data[index + 3]
    };
  };

  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b, a: 255 };
  };

  const colorsMatch = (a: any, b: any, tolerance = 10) => {
    return (
      Math.abs(a.r - b.r) <= tolerance &&
      Math.abs(a.g - b.g) <= tolerance &&
      Math.abs(a.b - b.b) <= tolerance &&
      Math.abs(a.a - b.a) <= tolerance
    );
  };

  const floodFill = (
    imageData: ImageData, 
    startX: number, 
    startY: number, 
    targetColor: any, 
    fillColor: any,
    width: number,
    height: number
  ) => {
    const stack: [number, number][] = [[startX, startY]];
    const visited = new Set<string>();
    const maxIterations = width * height;
    let iterations = 0;

    while (stack.length > 0 && iterations < maxIterations) {
      iterations++;
      const [x, y] = stack.pop()!;
      const key = `${x},${y}`;
      
      if (visited.has(key)) continue;
      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      
      const currentColor = getPixelColor(imageData, x, y);
      if (!colorsMatch(currentColor, targetColor)) continue;
      
      visited.add(key);
      
      const index = (y * width + x) * 4;
      imageData.data[index] = fillColor.r;
      imageData.data[index + 1] = fillColor.g;
      imageData.data[index + 2] = fillColor.b;
      imageData.data[index + 3] = fillColor.a;
      
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.1, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.1, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  const handleClear = () => {
    if (!fabricCanvas) return;
    fabricCanvas.clear();
    fabricCanvas.backgroundColor = "#ffffff";
    fabricCanvas.renderAll();
    toast("Canvas limpo!");
  };

  const handleUndo = () => {
    if (!fabricCanvas) return;
    const objects = fabricCanvas.getObjects();
    if (objects.length > 0) {
      fabricCanvas.remove(objects[objects.length - 1]);
      fabricCanvas.renderAll();
    }
  };

  const handleSave = () => {
    if (!fabricCanvas) return;
    const dataURL = fabricCanvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 1,
    });
    
    const link = document.createElement('a');
    link.download = `desenho-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
    
    toast("Desenho salvo!");
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex-1 overflow-hidden relative">
        <canvas ref={canvasRef} className="touch-none" />
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 space-y-4">
        <div className="flex gap-2 items-center justify-between">
          <Toolbar
            activeTool={activeTool}
            onToolClick={setActiveTool}
            onClear={handleClear}
            onUndo={handleUndo}
            onSave={handleSave}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onResetZoom={handleResetZoom}
            zoom={zoom}
          />
        </div>
        
        <div className="flex gap-4 items-center">
          <ColorPicker color={activeColor} onChange={setActiveColor} />
          <BrushSettings
            size={brushSize}
            opacity={brushOpacity}
            onSizeChange={setBrushSize}
            onOpacityChange={setBrushOpacity}
          />
        </div>

        <AIImageGenerator fabricCanvas={fabricCanvas} />
      </div>
    </div>
  );
};