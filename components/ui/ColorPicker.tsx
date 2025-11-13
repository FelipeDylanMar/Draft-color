import { Label } from "@/components/ui/label";

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

const presetColors = [
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#F59E0B", // orange
  "#10B981", // green
  "#3B82F6", // blue
  "#EF4444", // red
  "#000000", // black
  "#FFFFFF", // white
];

export const ColorPicker = ({ color, onChange }: ColorPickerProps) => {
  return (
    <div className="flex flex-col gap-2 flex-1">
      <Label htmlFor="color-picker" className="text-sm text-muted-foreground">
        Cor
      </Label>
      <div className="flex gap-2 items-center flex-wrap">
        {presetColors.map((presetColor) => (
          <button
            key={presetColor}
            className="w-8 h-8 rounded-lg border-2 transition-smooth hover:scale-110"
            style={{
              backgroundColor: presetColor,
              borderColor: color === presetColor ? "hsl(var(--primary))" : "hsl(var(--border))",
            }}
            onClick={() => onChange(presetColor)}
          />
        ))}
        <input
          id="color-picker"
          type="color"
          value={color}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-lg cursor-pointer border-2 border-border"
        />
      </div>
    </div>
  );
};
