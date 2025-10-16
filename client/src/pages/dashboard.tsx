import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Camera, ChefHat, User, TrendingUp, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import type { User as UserType, Meal } from "@shared/schema";
import { format, startOfDay, endOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/auth/user"],
  });

  const { data: todayMeals = [] } = useQuery<Meal[]>({
    queryKey: ["/api/meals/today"],
  });

  if (!user?.targetCalories) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-chart-2" />
            <CardTitle>Configure Seu Perfil</CardTitle>
            <CardDescription>
              Você precisa completar seu perfil para começar a usar o app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full" 
              size="lg"
              onClick={() => setLocation("/onboarding")}
              data-testid="button-go-onboarding"
            >
              Configurar Agora
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const consumedCalories = todayMeals.reduce((sum, meal) => sum + meal.totalCalories, 0);
  const consumedProtein = todayMeals.reduce((sum, meal) => sum + meal.totalProtein, 0);
  const consumedCarbs = todayMeals.reduce((sum, meal) => sum + meal.totalCarbs, 0);
  const consumedFat = todayMeals.reduce((sum, meal) => sum + meal.totalFat, 0);

  const caloriePercent = Math.min((consumedCalories / user.targetCalories!) * 100, 100);
  const proteinPercent = Math.min((consumedProtein / user.targetProtein!) * 100, 100);
  const carbsPercent = Math.min((consumedCarbs / user.targetCarbs!) * 100, 100);
  const fatPercent = Math.min((consumedFat / user.targetFat!) * 100, 100);

  const remainingCalories = Math.max(user.targetCalories! - consumedCalories, 0);
  const remainingProtein = Math.max(user.targetProtein! - consumedProtein, 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ChefHat className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">NutriIA</h1>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setLocation("/profile")}
            data-testid="button-profile"
          >
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome Message */}
        <div>
          <h2 className="text-3xl font-bold mb-2">
            Olá, {user.firstName || 'Usuário'}! 👋
          </h2>
          <p className="text-muted-foreground">
            {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            size="lg"
            className="h-24 text-lg rounded-2xl justify-start px-6 gap-4"
            onClick={() => setLocation("/fridge")}
            data-testid="button-fridge-photo"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary-foreground/20">
              <Camera className="w-6 h-6" />
            </div>
            <div className="text-left">
              <div className="font-semibold">Foto da Geladeira</div>
              <div className="text-sm opacity-90 font-normal">Descubra o que cozinhar</div>
            </div>
          </Button>

          <Button
            size="lg"
            variant="outline"
            className="h-24 text-lg rounded-2xl justify-start px-6 gap-4"
            onClick={() => setLocation("/log-meal")}
            data-testid="button-log-meal"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-chart-2/10">
              <ChefHat className="w-6 h-6 text-chart-2" />
            </div>
            <div className="text-left">
              <div className="font-semibold">Registrar Refeição</div>
              <div className="text-sm text-muted-foreground font-normal">Tire foto do prato</div>
            </div>
          </Button>
        </div>

        {/* Main Calorie Progress */}
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Progresso do Dia</CardTitle>
            <CardDescription>Calorias consumidas vs. meta diária</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center">
              <CircularProgress
                value={caloriePercent}
                size={200}
                strokeWidth={12}
                label={`${Math.round(consumedCalories)} / ${Math.round(user.targetCalories!)}`}
                subtitle="calorias"
              />
            </div>
            
            {remainingCalories > 0 && (
              <div className="text-center p-4 bg-primary/5 rounded-xl">
                <p className="text-sm text-muted-foreground mb-1">Restam para hoje</p>
                <p className="text-2xl font-bold text-primary">{Math.round(remainingCalories)} cal</p>
              </div>
            )}

            {remainingProtein > 5 && (
              <div className="flex items-start gap-3 p-4 bg-chart-3/5 rounded-xl">
                <AlertCircle className="w-5 h-5 text-chart-3 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-sm">Faltam {Math.round(remainingProtein)}g de proteína!</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Que tal frango, ovos ou iogurte grego na próxima refeição?
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Macros Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MacroCard
            title="Proteínas"
            consumed={consumedProtein}
            target={user.targetProtein!}
            unit="g"
            color="bg-chart-3"
            percent={proteinPercent}
          />
          <MacroCard
            title="Carboidratos"
            consumed={consumedCarbs}
            target={user.targetCarbs!}
            unit="g"
            color="bg-chart-4"
            percent={carbsPercent}
          />
          <MacroCard
            title="Gorduras"
            consumed={consumedFat}
            target={user.targetFat!}
            unit="g"
            color="bg-chart-5"
            percent={fatPercent}
          />
        </div>

        {/* Recent Meals */}
        {todayMeals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Refeições de Hoje</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {todayMeals.map((meal) => (
                <div key={meal.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                  <div>
                    <p className="font-semibold capitalize">{meal.mealType}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(meal.mealDate), "HH:mm")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{Math.round(meal.totalCalories)} cal</p>
                    <p className="text-sm text-muted-foreground">
                      P: {Math.round(meal.totalProtein)}g · C: {Math.round(meal.totalCarbs)}g · G: {Math.round(meal.totalFat)}g
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {todayMeals.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <ChefHat className="w-16 h-16 text-muted-foreground/50 mb-4" />
              <p className="text-lg font-semibold mb-2">Nenhuma refeição registrada</p>
              <p className="text-muted-foreground mb-6">Comece tirando uma foto da sua refeição</p>
              <Button onClick={() => setLocation("/log-meal")} data-testid="button-first-meal">
                Registrar Primeira Refeição
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function CircularProgress({ 
  value, 
  size = 200, 
  strokeWidth = 12, 
  label, 
  subtitle 
}: { 
  value: number; 
  size?: number; 
  strokeWidth?: number; 
  label: string;
  subtitle: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted/20"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-primary transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-2xl font-bold tabular-nums">{label}</div>
        <div className="text-sm text-muted-foreground">{subtitle}</div>
      </div>
    </div>
  );
}

function MacroCard({ 
  title, 
  consumed, 
  target, 
  unit, 
  color,
  percent 
}: { 
  title: string; 
  consumed: number; 
  target: number; 
  unit: string; 
  color: string;
  percent: number;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 mb-4">
          <div className={`w-3 h-3 rounded-full ${color}`} />
          <h4 className="font-semibold text-sm">{title}</h4>
        </div>
        <p className="text-2xl font-bold tabular-nums mb-2">
          {Math.round(consumed)} <span className="text-base text-muted-foreground">/ {Math.round(target)}{unit}</span>
        </p>
        <Progress value={percent} className="h-2" />
        <p className="text-xs text-muted-foreground mt-2">
          {Math.round(Math.max(target - consumed, 0))}{unit} restantes
        </p>
      </CardContent>
    </Card>
  );
}
