import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getBackendToken, api } from '@/lib/api';
import { Game } from '@/types';
import { PlusCircle } from 'lucide-react';
import { cookies } from 'next/headers';
import Link from 'next/link';
import DashboardClient from './DashboardClient';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

async function getGames(token: string) {
    try {
        return await api<Game[]>('/games', {
            headers: { 'Authorization': `Bearer ${token}` },
            cache: 'no-store' 
        });
    } catch (error) {
        console.error("Failed to fetch games:", error);
        return null;
    }
}

export default async function DashboardPage() {
    // This is a workaround to pass the auth token from a server component
    // In a real app, you might handle auth differently (e.g. httpOnly cookies)
    const nextCookies = cookies();
    const token = nextCookies.get('auth-token')?.value ?? null;
    
    let games: Game[] = [];
    if (token) {
        const fetchedGames = await getGames(token);
        if (fetchedGames) {
            games = fetchedGames;
        }
    } else {
        // This is a server component. We can't use useRouter to redirect.
        // The protected layout will handle client-side redirection.
        // We can show a message here.
        return (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Não autenticado</AlertTitle>
              <AlertDescription>
                Você precisa estar logado para ver esta página. Você será redirecionado.
              </AlertDescription>
            </Alert>
        )
    }

    const pendingInvites = games.filter(g => g.myParticipant?.status === 'Pending');
    const activeGames = games.filter(g => g.myParticipant?.status === 'Accepted');

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Meu Painel</h1>
                <Button asChild>
                    <Link href="/dashboard/novo-jogo">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Criar Novo Jogo
                    </Link>
                </Button>
            </div>
            
            <DashboardClient initialGames={games} />
        </div>
    );
}
