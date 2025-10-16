import { Button } from "@/components/ui/button";
import { Camera, ChefHat, Target, TrendingUp } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      {/* Hero Section */}
      <div className="relative h-[70vh] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-chart-2/20" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center items-center text-center">
          <div className="flex items-center gap-2 mb-6">
            <ChefHat className="w-12 h-12 text-primary" />
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary to-chart-2 bg-clip-text text-transparent">
              NutriIA
            </h1>
          </div>
          
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 max-w-4xl">
            Transforme Seus Ingredientes em Refeições Saudáveis
          </h2>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
            Tire foto da geladeira, receba receitas personalizadas e acompanhe suas metas nutricionais com inteligência artificial
          </p>
          
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 rounded-xl"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            Começar Agora
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Camera className="w-10 h-10" />}
            title="Foto da Geladeira"
            description="Tire foto dos ingredientes disponíveis e nossa IA identifica automaticamente o que você tem"
            color="from-primary to-primary/70"
          />
          <FeatureCard
            icon={<ChefHat className="w-10 h-10" />}
            title="Receitas Personalizadas"
            description="Receba sugestões de receitas fáceis baseadas nos seus ingredientes e objetivos"
            color="from-chart-2 to-chart-2/70"
          />
          <FeatureCard
            icon={<Target className="w-10 h-10" />}
            title="Tracking Nutricional"
            description="Acompanhe calorias, proteínas e macros em tempo real com alertas inteligentes"
            color="from-chart-3 to-chart-3/70"
          />
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-card py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center mb-12">Como Funciona</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StepCard number="1" title="Configure Objetivos" description="Peso, altura e meta (emagrecer, ganhar massa)" />
            <StepCard number="2" title="Foto da Geladeira" description="IA identifica ingredientes disponíveis" />
            <StepCard number="3" title="Escolha Receita" description="Receitas personalizadas para seu objetivo" />
            <StepCard number="4" title="Acompanhe Progresso" description="Dashboard em tempo real de nutrientes" />
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-3xl p-12">
          <TrendingUp className="w-16 h-16 mx-auto mb-6 text-primary" />
          <h3 className="text-3xl font-bold mb-4">Pronto para Começar?</h3>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Junte-se a milhares de pessoas que já transformaram sua alimentação
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 rounded-xl"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-get-started"
          >
            Entrar com Google, GitHub ou Email
          </Button>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, color }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  color: string;
}) {
  return (
    <div className="group hover-elevate rounded-2xl p-8 bg-card border border-card-border transition-all duration-300">
      <div className={`inline-flex p-4 rounded-xl bg-gradient-to-br ${color} text-white mb-4`}>
        {icon}
      </div>
      <h4 className="text-xl font-semibold mb-3">{title}</h4>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-4">
        {number}
      </div>
      <h5 className="text-lg font-semibold mb-2">{title}</h5>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
