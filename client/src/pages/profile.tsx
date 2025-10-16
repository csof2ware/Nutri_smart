import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, User, Target, Activity, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const goalText = {
    lose_weight: "Emagrecer",
    gain_muscle: "Ganhar Massa Muscular",
    maintain: "Manter Peso",
  }[user.goal || "maintain"];

  const activityText = {
    sedentary: "Sedentário",
    light: "Leve",
    moderate: "Moderado",
    intense: "Intenso",
    veryIntense: "Muito Intenso",
  }[user.activityLevel || "moderate"];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Perfil</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* User Info Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback className="text-2xl">
                  {user.firstName?.[0] || user.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}` 
                    : user.firstName || "Usuário"}
                </h2>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>

            {user.targetCalories && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/30 rounded-xl">
                <StatItem label="Meta Diária" value={`${Math.round(user.targetCalories)} cal`} />
                <StatItem label="Proteínas" value={`${Math.round(user.targetProtein!)}g`} />
                <StatItem label="Carbos" value={`${Math.round(user.targetCarbs!)}g`} />
                <StatItem label="Gorduras" value={`${Math.round(user.targetFat!)}g`} />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Body Info */}
        {user.weight && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Informações Físicas
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <InfoItem label="Peso" value={`${user.weight} kg`} />
              <InfoItem label="Altura" value={`${user.height} cm`} />
              <InfoItem label="Idade" value={`${user.age} anos`} />
              <InfoItem label="Sexo" value={user.sex === "male" ? "Masculino" : "Feminino"} />
            </CardContent>
          </Card>
        )}

        {/* Activity & Goal */}
        {user.activityLevel && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Atividade e Objetivo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl">
                <span className="text-sm text-muted-foreground">Nível de Atividade</span>
                <span className="font-semibold">{activityText}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-primary/5 rounded-xl">
                <span className="text-sm text-muted-foreground">Objetivo</span>
                <span className="font-semibold text-primary">{goalText}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full justify-start h-14 rounded-xl"
            onClick={() => setLocation("/onboarding")}
            data-testid="button-edit-profile"
          >
            <Target className="w-5 h-5 mr-3" />
            Editar Perfil e Metas
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start h-14 rounded-xl text-destructive hover:text-destructive"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sair
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{label}</p>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground mb-1">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
