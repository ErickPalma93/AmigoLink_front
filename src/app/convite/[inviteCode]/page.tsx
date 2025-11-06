'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Game } from '@/types';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from '@/hooks/use-toast';

export default function InviteHandlerPage({ params }: { params: { inviteCode: string } }) {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [game, setGame] = useState<Game | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!authLoading && !user) {
            // Redirect to registration page with invite code
            router.push(`/cadastrar?inviteCode=${params.inviteCode}`);
            return;
        }

        if (user) {
            const joinGame = async () => {
                setIsLoading(true);
                try {
                    const result = await api<{ gameID: number, participantID: number, message: string }>
                        (`/games/join/${params.inviteCode}`, { method: 'POST' });
                    // After joining, we don't have game details.
                    // We could fetch them, but the user needs to accept/decline first.
                    // The easiest path is to redirect them to the game dashboard page.
                    toast({
                        title: "Adicionado ao Jogo!",
                        description: "Agora você é um participante. Responda ao convite."
                    })
                    router.push(`/dashboard/jogo/${result.gameID}`);
                } catch (err: any) {
                    console.error(err);
                    setError(err.message || "Não foi possível entrar no jogo. O convite pode ser inválido ou expirado.");
                    toast({
                        title: "Erro ao entrar no jogo",
                        description: err.message,
                        variant: 'destructive'
                    })
                } finally {
                    setIsLoading(false);
                }
            };
            joinGame();
        }
    }, [user, authLoading, params.inviteCode, router]);

    if (authLoading || isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Processando seu convite...</p>
            </div>
        );
    }
    
    if (error) {
        return (
             <div className="flex justify-center items-center py-12">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle className="text-destructive">Erro no Convite</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>{error}</p>
                        <Button asChild className="mt-6">
                            <Link href="/dashboard">Voltar para o Painel</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Redirecionando para o jogo...</p>
        </div>
    );
}
