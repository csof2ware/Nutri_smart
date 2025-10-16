import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Loader2, ArrowLeft, ChefHat } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { FridgePhoto, Recipe } from "@shared/schema";

export default function FridgePhoto() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<File | null>(null);
  const [fridgePhotoId, setFridgePhotoId] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const { data: suggestedRecipes } = useQuery<Recipe[]>({
    queryKey: ["/api/recipes/suggested", fridgePhotoId],
    enabled: !!fridgePhotoId,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const response = await fetch("/api/fridge/analyze", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!response.ok) throw new Error("Erro ao analisar foto");
      return response.json();
    },
    onSuccess: (data: FridgePhoto) => {
      setFridgePhotoId(data.id);
      toast({
        title: "Foto analisada!",
        description: `Identificamos ${data.identifiedIngredients.length} ingredientes.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao analisar foto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
      setCameraActive(true);
    } catch (error) {
      toast({
        title: "Erro ao acessar câmera",
        description: "Permita o acesso à câmera para continuar",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "fridge.jpg", { type: "image/jpeg" });
            setCapturedImage(file);
            setImagePreview(URL.createObjectURL(blob));
            stopCamera();
          }
        }, "image/jpeg", 0.9);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCapturedImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const analyzePhoto = () => {
    if (capturedImage) {
      uploadMutation.mutate(capturedImage);
    }
  };

  const resetPhoto = () => {
    setImagePreview(null);
    setCapturedImage(null);
    setFridgePhotoId(null);
    stopCamera();
  };

  if (suggestedRecipes && fridgePhotoId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-accent/20 p-4">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-2xl">Receitas Recomendadas</CardTitle>
              <CardDescription>Baseadas nos ingredientes da sua geladeira</CardDescription>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {suggestedRecipes.map((recipe) => (
              <RecipeCard 
                key={recipe.id} 
                recipe={recipe}
                onClick={() => setLocation(`/recipe/${recipe.id}`)}
              />
            ))}
          </div>

          {suggestedRecipes.length === 0 && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <ChefHat className="w-16 h-16 text-muted-foreground/50 mb-4" />
                <p className="text-lg font-semibold mb-2">Nenhuma receita encontrada</p>
                <p className="text-muted-foreground mb-6">
                  Tente com mais ingredientes ou confira nossas receitas
                </p>
                <Button onClick={resetPhoto} data-testid="button-try-again">
                  Tentar Novamente
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20 p-4">
      <div className="max-w-2xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Foto da Geladeira</CardTitle>
            <CardDescription>
              Tire uma foto dos ingredientes disponíveis e receba receitas personalizadas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!imagePreview && !cameraActive && (
              <div className="space-y-4">
                <Button
                  size="lg"
                  className="w-full h-24 text-lg rounded-2xl"
                  onClick={startCamera}
                  data-testid="button-open-camera"
                >
                  <Camera className="w-6 h-6 mr-3" />
                  Abrir Câmera
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">ou</span>
                  </div>
                </div>

                <label className="block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-file"
                  />
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-24 text-lg rounded-2xl"
                    asChild
                  >
                    <span>Escolher da Galeria</span>
                  </Button>
                </label>
              </div>
            )}

            {cameraActive && (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] bg-black rounded-2xl overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    size="lg"
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={stopCamera}
                    data-testid="button-cancel"
                  >
                    Cancelar
                  </Button>
                  <Button
                    size="lg"
                    className="flex-1 rounded-xl"
                    onClick={capturePhoto}
                    data-testid="button-capture"
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Capturar
                  </Button>
                </div>
              </div>
            )}

            {imagePreview && !uploadMutation.isPending && !fridgePhotoId && (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    size="lg"
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={resetPhoto}
                    data-testid="button-retake"
                  >
                    Tirar Outra
                  </Button>
                  <Button
                    size="lg"
                    className="flex-1 rounded-xl"
                    onClick={analyzePhoto}
                    data-testid="button-analyze"
                  >
                    Analisar Ingredientes
                  </Button>
                </div>
              </div>
            )}

            {uploadMutation.isPending && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-16 h-16 animate-spin text-primary mb-4" />
                <p className="text-lg font-semibold">Analisando foto...</p>
                <p className="text-sm text-muted-foreground">A IA está identificando os ingredientes</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RecipeCard({ recipe, onClick }: { recipe: Recipe; onClick: () => void }) {
  return (
    <Card className="hover-elevate active-elevate-2 cursor-pointer transition-all" onClick={onClick}>
      <div className="aspect-[4/3] relative overflow-hidden rounded-t-xl bg-muted">
        {recipe.imageUrl ? (
          <img 
            src={recipe.imageUrl} 
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ChefHat className="w-16 h-16 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-card/90 backdrop-blur px-3 py-1 rounded-full text-sm font-semibold">
          {Math.round(recipe.calories)} cal
        </div>
      </div>
      <CardContent className="pt-4">
        <h3 className="font-semibold text-lg mb-2">{recipe.name}</h3>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>⏱️ {recipe.prepTime} min</span>
          <span>🍽️ {recipe.servings} porções</span>
          <span className="capitalize">📊 {recipe.difficulty === 'easy' ? 'Fácil' : recipe.difficulty === 'medium' ? 'Médio' : 'Difícil'}</span>
        </div>
      </CardContent>
    </Card>
  );
}
