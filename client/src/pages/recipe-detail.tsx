import { useQuery } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Clock, Users, ChefHat, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Recipe } from "@shared/schema";
import { Separator } from "@/components/ui/separator";

export default function RecipeDetail() {
  const [, params] = useRoute("/recipe/:id");
  const [, setLocation] = useLocation();

  const { data: recipe, isLoading } = useQuery<Recipe>({
    queryKey: ["/api/recipes", params?.id],
    enabled: !!params?.id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ChefHat className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-muted-foreground">Carregando receita...</p>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold mb-4">Receita não encontrada</p>
          <Button onClick={() => setLocation("/")}>Voltar ao Início</Button>
        </div>
      </div>
    );
  }

  const difficultyText = {
    easy: "Fácil",
    medium: "Médio",
    hard: "Difícil",
  }[recipe.difficulty];

  const difficultyColor = {
    easy: "bg-green-500",
    medium: "bg-yellow-500",
    hard: "bg-red-500",
  }[recipe.difficulty];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/fridge")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Hero Image */}
        <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-muted">
          {recipe.imageUrl ? (
            <img 
              src={recipe.imageUrl} 
              alt={recipe.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ChefHat className="w-24 h-24 text-muted-foreground/30" />
            </div>
          )}
        </div>

        {/* Title & Meta */}
        <div>
          <h1 className="text-4xl font-bold mb-4">{recipe.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {recipe.prepTime} min
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {recipe.servings} porções
            </Badge>
            <Badge variant="secondary" className={`gap-1.5 ${difficultyColor} text-white`}>
              <ChefHat className="w-3.5 h-3.5" />
              {difficultyText}
            </Badge>
            {recipe.tags && recipe.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Nutrition Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-chart-2" />
              Valores Nutricionais (por porção)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <NutritionItem label="Calorias" value={Math.round(recipe.calories)} unit="kcal" />
              <NutritionItem label="Proteínas" value={Math.round(recipe.protein)} unit="g" color="text-chart-3" />
              <NutritionItem label="Carboidratos" value={Math.round(recipe.carbs)} unit="g" color="text-chart-4" />
              <NutritionItem label="Gorduras" value={Math.round(recipe.fat)} unit="g" color="text-chart-5" />
            </div>
          </CardContent>
        </Card>

        {/* Ingredients */}
        <Card>
          <CardHeader>
            <CardTitle>Ingredientes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-semibold flex-shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <span className="flex-1">{ingredient}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Modo de Preparo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-line text-foreground">{recipe.instructions}</p>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border-primary/20">
          <CardContent className="pt-6 text-center">
            <ChefHat className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-bold mb-2">Pronto para Cozinhar?</h3>
            <p className="text-muted-foreground mb-6">
              Não esqueça de registrar sua refeição depois para acompanhar suas metas!
            </p>
            <Button 
              size="lg" 
              className="rounded-xl"
              onClick={() => setLocation("/log-meal")}
              data-testid="button-log-after-cook"
            >
              Registrar Refeição Depois
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function NutritionItem({ 
  label, 
  value, 
  unit, 
  color = "text-foreground" 
}: { 
  label: string; 
  value: number; 
  unit: string; 
  color?: string;
}) {
  return (
    <div className="text-center">
      <p className={`text-3xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-sm text-muted-foreground mt-1">{unit}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}
