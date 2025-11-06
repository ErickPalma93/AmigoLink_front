import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Gift, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-image');

  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 bg-card rounded-xl shadow-lg">
        <div className="container mx-auto text-center px-4">
          <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tight text-primary">
            AmigoLink
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            Organize seu amigo secreto de forma simples, divertida e 100% online!
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link href="/cadastrar">Criar Jogo Agora</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">Entrar</Link>
            </Button>
          </div>
        </div>
      </section>

      {heroImage && (
        <section className="w-full container mx-auto -mt-16">
          <div className="relative h-64 md:h-96 rounded-lg overflow-hidden shadow-2xl">
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
            />
             <div className="absolute inset-0 bg-black/20" />
          </div>
        </section>
      )}

      <section id="about" className="w-full py-24">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold font-headline">O que é o AmigoLink?</h2>
          <p className="mt-4 max-w-3xl mx-auto text-muted-foreground">
            AmigoLink é a plataforma definitiva para organizar sorteios de amigo secreto. Chega de papéis amassados e confusão. Com nossa plataforma, você cria jogos, convida amigos, define regras e realiza o sorteio de forma transparente e segura.
          </p>
        </div>
      </section>

      <section id="how-it-works" className="w-full py-24 bg-card rounded-xl shadow-lg">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center font-headline">Como funciona?</h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <Card>
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Gift className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">1. Crie o Jogo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Defina o nome, data, local e faixa de preço para os presentes. É rápido e fácil.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <Users className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">2. Convide Amigos</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Envie o link de convite exclusivo para seus amigos e familiares entrarem no jogo.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
                    <CheckCircle className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="mt-4">3. Realize o Sorteio</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Quando todos estiverem prontos, o criador realiza o sorteio com um clique e cada um descobre seu amigo secreto!
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
