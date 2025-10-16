import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Camera, Loader2, ArrowLeft, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LogMeal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<File | null>(null);
  const [mealType, setMealType] = useState<string>("lunch");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      if (!capturedImage) throw new Error("Nenhuma imagem selecionada");
      
      const formData = new FormData();
      formData.append("image", capturedImage);
      formData.append("mealType", mealType);
      
      const response = await fetch("/api/meals/analyze", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) throw new Error("Erro ao analisar refeição");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meals/today"] });
      toast({
        title: "Refeição registrada!",
        description: "Seus valores nutricionais foram atualizados.",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao registrar refeição",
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
            const file = new File([blob], "meal.jpg", { type: "image/jpeg" });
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

  const resetPhoto = () => {
    setImagePreview(null);
    setCapturedImage(null);
    stopCamera();
  };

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
            <CardTitle className="text-2xl">Registrar Refeição</CardTitle>
            <CardDescription>
              Tire uma foto do prato para calcular automaticamente os valores nutricionais
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Meal Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de Refeição</label>
              <Select value={mealType} onValueChange={setMealType}>
                <SelectTrigger data-testid="select-meal-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Café da Manhã</SelectItem>
                  <SelectItem value="lunch">Almoço</SelectItem>
                  <SelectItem value="dinner">Jantar</SelectItem>
                  <SelectItem value="snack">Lanche</SelectItem>
                </SelectContent>
              </Select>
            </div>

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

            {imagePreview && !analyzeMutation.isPending && (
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
                    onClick={() => analyzeMutation.mutate()}
                    data-testid="button-save-meal"
                  >
                    <Check className="w-5 h-5 mr-2" />
                    Salvar Refeição
                  </Button>
                </div>
              </div>
            )}

            {analyzeMutation.isPending && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-16 h-16 animate-spin text-primary mb-4" />
                <p className="text-lg font-semibold">Analisando refeição...</p>
                <p className="text-sm text-muted-foreground">A IA está calculando os valores nutricionais</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
