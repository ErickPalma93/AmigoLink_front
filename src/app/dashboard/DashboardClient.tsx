'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Game } from '@/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, ArrowRight, Check, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useEffect, useState } from 'react';

type GameState = 'Pending' | 'Accepted';

interface DashboardClientProps {
    initialGames: Game[];
}

export default function DashboardClient({ initialGames }: DashboardClientProps) {
    const [games, setGames] = useState(initialGames);

    // Here you could add SignalR listeners to update the games list in real-time
    // For now, we'll just use the initial data
    useEffect(() => {
        setGames(initialGames);
    }, [initialGames])

    const pendingInvites = games.filter(g => g.myParticipant?.status === 'Pending');
    const activeGames = games.filter(g => g.myParticipant?.status === 'Accepted');

    const GameCard = ({ game }: { game: Game }) => (
        <Card className="flex flex-col">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle className="font-headline text-xl">{game.gameName}</CardTitle>
                    {game.isCreator && <Badge variant="secondary">Criador</Badge>}
                </div>
                <CardDescription>
                    {format(new Date(game.gameDate), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-2">
                <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="mr-2 h-4 w-4" />
                    <span>{game.participantCount} participante(s)</span>
                </div>
                {game.myParticipant.status === 'Pending' && (
                    <div className="flex items-center text-sm text-amber-600">
                        <Clock className="mr-2 h-4 w-4" />
                        <span>Aguardando sua resposta</span>
                    </div>
                )}
                {game.myParticipant.status === 'Accepted' && (
                    <div className="flex items-center text-sm text-green-600">
                        <Check className="mr-2 h-4 w-4" />
                        <span>Você aceitou</span>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button asChild className="w-full">
                    <Link href={`/dashboard/jogo/${game.gameID}`}>
                        Ver Jogo <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    );

    return (
        <div className="space-y-8">
            <section>
                <h2 className="text-2xl font-bold mb-4 font-headline">Meus Convites</h2>
                {pendingInvites.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pendingInvites.map(game => <GameCard key={game.gameID} game={game} />)}
                    </div>
                ) : (
                    <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Nenhum convite pendente</AlertTitle>
                        <AlertDescription>Você não tem nenhum convite aguardando sua resposta.</AlertDescription>
                    </Alert>
                )}
            </section>

            <section>
                <h2 className="text-2xl font-bold mb-4 font-headline">Meus Jogos</h2>
                {activeGames.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {activeGames.map(game => <GameCard key={game.gameID} game={game} />)}
                    </div>
                ) : (
                     <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Nenhum jogo ativo</AlertTitle>
                        <AlertDescription>Você ainda não participa de nenhum jogo. Crie um ou aceite um convite!</AlertDescription>
                    </Alert>
                )}
            </section>
        </div>
    )
}
