import { Button } from "@/components/ui/button";
import { Pencil, Hand, Eraser, Trash2, Undo, Download, CircleDot, PaintBucket, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Tool } from "./PaintCanvas";

interface ToolbarProps {
  activeTool: Tool;
  onToolClick: (tool: Tool) => void;
  onClear: () => void;
  onUndo: () => void;
  onSave: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  zoom: number;
}

export const Toolbar = ({ activeTool, onToolClick, onClear, onUndo, onSave, onZoomIn, onZoomOut, onResetZoom, zoom }: ToolbarProps) => {
  return (
    <div className="flex gap-2 flex-wrap">
      <Button
        variant={activeTool === "select" ? "default" : "outline"}
        size="icon"
        onClick={() => onToolClick("select")}
        className="transition-smooth hover:shadow-glow"
      >
        <Hand className="h-5 w-5" />
      </Button>
      
      <Button
        variant={activeTool === "draw" ? "default" : "outline"}
        size="icon"
        onClick={() => onToolClick("draw")}
        className="transition-smooth hover:shadow-glow"
      >
        <Pencil className="h-5 w-5" />
      </Button>

      <Button
        variant={activeTool === "erase" ? "default" : "outline"}
        size="icon"
        onClick={() => onToolClick("erase")}
        className="transition-smooth hover:shadow-glow"
      >
        <Eraser className="h-5 w-5" />
      </Button>

      <Button
        variant={activeTool === "shade" ? "default" : "outline"}
        size="icon"
        onClick={() => onToolClick("shade")}
        className="transition-smooth hover:shadow-glow"
        title="Sombreamento"
      >
        <CircleDot className="h-5 w-5" />
      </Button>

      <Button
        variant={activeTool === "bucket" ? "default" : "outline"}
        size="icon"
        onClick={() => onToolClick("bucket")}
        className="transition-smooth hover:shadow-glow"
        title="Preencher área"
      >
        <PaintBucket className="h-5 w-5" />
      </Button>

      <div className="w-px bg-border mx-1" />

      <Button
        variant="outline"
        size="icon"
        onClick={onUndo}
        className="transition-smooth hover:shadow-glow"
      >
        <Undo className="h-5 w-5" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        onClick={onClear}
        className="transition-smooth hover:shadow-glow"
      >
        <Trash2 className="h-5 w-5" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        onClick={onSave}
        className="transition-smooth hover:shadow-glow"
      >
        <Download className="h-5 w-5" />
      </Button>

      <div className="w-px bg-border mx-1" />

      <Button
        variant="outline"
        size="icon"
        onClick={onZoomOut}
        className="transition-smooth hover:shadow-glow"
        title="Zoom Out"
      >
        <ZoomOut className="h-5 w-5" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        onClick={onResetZoom}
        className="transition-smooth hover:shadow-glow"
        title={`Zoom: ${Math.round(zoom * 100)}%`}
      >
        <Maximize2 className="h-5 w-5" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        onClick={onZoomIn}
        className="transition-smooth hover:shadow-glow"
        title="Zoom In"
      >
        <ZoomIn className="h-5 w-5" />
      </Button>
    </div>
  );
};
