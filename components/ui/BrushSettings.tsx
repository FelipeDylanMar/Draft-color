import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface BrushSettingsProps {
  size: number;
  opacity: number;
  onSizeChange: (size: number) => void;
  onOpacityChange: (opacity: number) => void;
}

export const BrushSettings = ({
  size,
  opacity,
  onSizeChange,
  onOpacityChange,
}: BrushSettingsProps) => {
  return (
    <div className="flex gap-4 flex-1">
      <div className="flex flex-col gap-2 flex-1">
        <Label className="text-sm text-muted-foreground">
          Tamanho: {size}px
        </Label>
        <Slider
          value={[size]}
          onValueChange={(value) => onSizeChange(value[0])}
          min={1}
          max={50}
          step={1}
          className="flex-1"
        />
      </div>

      <div className="flex flex-col gap-2 flex-1">
        <Label className="text-sm text-muted-foreground">
          Opacidade: {opacity}%
        </Label>
        <Slider
          value={[opacity]}
          onValueChange={(value) => onOpacityChange(value[0])}
          min={0}
          max={100}
          step={1}
          className="flex-1"
        />
      </div>
    </div>
  );
};
