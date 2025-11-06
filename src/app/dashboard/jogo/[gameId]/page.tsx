import { api } from '@/lib/api';
import { GameDetails, GameStatus } from '@/types';
import { cookies } from 'next/headers';
import GameDashboardClient from './GameDashboardClient';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

async function getGameData(gameId: string, token: string): Promise<{ details: GameDetails | null, status: GameStatus | null }> {
    try {
        const [details, status] = await Promise.all([
            api<GameDetails>(`/games/${gameId}`, { headers: { 'Authorization': `Bearer ${token}` }, cache: 'no-store' }),
            api<GameStatus>(`/games/${gameId}/status`, { headers: { 'Authorization': `Bearer ${token}` }, cache: 'no-store' })
        ]);
        return { details, status };
    } catch (error) {
        console.error(`Failed to fetch game data for game ${gameId}:`, error);
        return { details: null, status: null };
    }
}


export default async function GameDashboardPage({ params }: { params: { gameId: string } }) {
    const nextCookies = cookies();
    const token = nextCookies.get('auth-token')?.value ?? null;

    if (!token) {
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

    const { details, status } = await getGameData(params.gameId, token);

    if (!details || !status) {
         return (
             <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Jogo não encontrado</AlertTitle>
              <AlertDescription>
                Não foi possível carregar os dados deste jogo. Verifique se você é um participante.
              </AlertDescription>
            </Alert>
        )
    }

    return <GameDashboardClient initialDetails={details} initialStatus={status} />;
}
