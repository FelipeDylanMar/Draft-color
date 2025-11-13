import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Canvas as FabricCanvas, FabricImage } from "fabric";

interface AIImageGeneratorProps {
  fabricCanvas: FabricCanvas | null;
}

export const AIImageGenerator = ({ fabricCanvas }: AIImageGeneratorProps) => {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Digite uma descrição para gerar a imagem");
      return;
    }

    if (!fabricCanvas) {
      toast.error("Canvas não está pronto");
      return;
    }

    setIsGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt }
      });

      if (error) {
        console.error('Error generating image:', error);
        toast.error(error.message || "Erro ao gerar imagem");
        return;
      }

      if (!data?.imageUrl) {
        toast.error("Nenhuma imagem foi gerada");
        return;
      }

      // Load the generated image into the canvas
      FabricImage.fromURL(data.imageUrl, {
        crossOrigin: 'anonymous'
      }).then((img) => {
        // Scale the image to fit the canvas
        const canvasWidth = fabricCanvas.width || 800;
        const canvasHeight = fabricCanvas.height || 600;
        
        const scale = Math.min(
          canvasWidth / (img.width || 1),
          canvasHeight / (img.height || 1)
        ) * 0.8;

        img.scale(scale);
        img.set({
          left: (canvasWidth - (img.width || 0) * scale) / 2,
          top: (canvasHeight - (img.height || 0) * scale) / 2,
        });

        fabricCanvas.add(img);
        fabricCanvas.renderAll();
        toast.success("Imagem gerada com sucesso!");
        setPrompt("");
      }).catch((error) => {
        console.error('Error loading image:', error);
        toast.error("Erro ao carregar imagem no canvas");
      });

    } catch (error) {
      console.error('Error:', error);
      toast.error("Erro ao gerar imagem");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Input
        placeholder="Descreva a imagem que deseja gerar com IA..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
        disabled={isGenerating}
        className="flex-1"
      />
      <Button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="bg-gradient-primary transition-smooth hover:shadow-glow"
      >
        {isGenerating ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Sparkles className="h-5 w-5" />
        )}
      </Button>
    </div>
  );
};
