'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import { DrawnParticipant, GameDetails, GameStatus, Participant } from '@/types';
import { Loader2, PartyPopper, Rocket, Search, UserCheck } from 'lucide-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { suggestGiftIdeas, SuggestGiftIdeasOutput } from '@/ai/flows/suggest-gift-ideas';

interface DrawSectionProps {
    gameState: GameStatus['gameState'];
    isCreator: boolean;
    gameId: number;
    myParticipant: Participant;
    setDetails: Dispatch<SetStateAction<GameDetails>>;
    setStatus: Dispatch<SetStateAction<GameStatus>>;
}

export default function DrawSection({ gameState, isCreator, gameId, myParticipant, setStatus }: DrawSectionProps) {
    const [isDrawing, setIsDrawing] = useState(false);
    const [isRevealing, setIsRevealing] = useState(false);
    const [drawnParticipant, setDrawnParticipant] = useState<DrawnParticipant | null>(null);
    const [giftIdeas, setGiftIdeas] = useState<SuggestGiftIdeasOutput | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    

    const handleDraw = async () => {
        setIsDrawing(true);
        try {
            await api(`/games/${gameId}/draw`, { method: 'POST' });
            toast({
                title: 'Sorteio realizado com sucesso!',
                description: 'Todos os participantes foram notificados.',
            });
            setStatus(prev => ({...prev, gameState: 'DrawComplete' }));
        } catch (error: any) {
            toast({
                title: 'Erro ao realizar sorteio',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsDrawing(false);
        }
    };

    const handleReveal = async () => {
        setIsRevealing(true);
        setIsGenerating(true);
        try {
            const result = await api<{ drawnParticipant: DrawnParticipant }>(`/games/${gameId}/draw/my-result`);
            setDrawnParticipant(result.drawnParticipant);
            setStatus(prev => ({
                ...prev,
                participants: prev.participants.map(p => p.participantID === myParticipant.participantID ? {...p, hasViewedResult: true} : p)
            }));
            
            // Generate gift ideas
            try {
                const ideas = await suggestGiftIdeas({
                    giftWish1: result.drawnParticipant.giftWish1 || 'Qualquer presente',
                    giftWish2: result.drawnParticipant.giftWish2 || 'Algo criativo',
                    giftWish3: result.drawnParticipant.giftWish3 || 'Uma surpresa',
                });
                setGiftIdeas(ideas);
            } catch (aiError) {
                console.error("AI Error:", aiError);
                toast({
                    title: "Erro ao gerar ideias de presente",
                    description: "Não foi possível obter sugestões da IA no momento.",
                    variant: "destructive",
                });
            }
        } catch (error: any) {
             toast({
                title: 'Erro ao revelar resultado',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsRevealing(false);
            setIsGenerating(false);
        }
    }


    if (gameState === 'Finished') {
        return <Alert><UserCheck className="h-4 w-4" /><AlertTitle>Jogo Finalizado</AlertTitle><AlertDescription>Este jogo foi encerrado.</AlertDescription></Alert>;
    }

    if (gameState === 'Inviting') {
        return <Alert><Search className="h-4 w-4" /><AlertTitle>Aguardando Participantes</AlertTitle><AlertDescription>O sorteio estará disponível quando todos os convidados aceitarem.</AlertDescription></Alert>;
    }

    if (gameState === 'ReadyToDraw') {
        return (
            <Card className="text-center bg-primary/10 border-primary/20">
                <CardHeader>
                    <div className="mx-auto bg-background p-3 rounded-full w-fit">
                        <Rocket className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="mt-2">Todos aceitaram! 🚀</CardTitle>
                    <CardDescription>O jogo está pronto para o sorteio.</CardDescription>
                </CardHeader>
                {isCreator && (
                    <CardContent>
                        <Button onClick={handleDraw} disabled={isDrawing}>
                            {isDrawing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Realizar Sorteio!
                        </Button>
                    </CardContent>
                )}
                 {!isCreator && (
                    <CardContent>
                        <p className="text-muted-foreground">Aguardando o criador do jogo iniciar o sorteio.</p>
                    </CardContent>
                )}
            </Card>
        )
    }

    if (gameState === 'DrawComplete') {
        if (drawnParticipant) {
            return (
                <Card className="text-center bg-accent/10 border-accent/20">
                    <CardHeader>
                        <div className="mx-auto bg-background p-3 rounded-full w-fit">
                            <PartyPopper className="h-8 w-8 text-accent" />
                        </div>
                        <CardTitle className="mt-2">Seu Amigo Secreto é...</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-4xl font-bold font-headline text-primary">{drawnParticipant.userName}</p>
                        <div>
                            <h4 className="font-semibold">Lista de Desejos:</h4>
                            <ul className="list-disc list-inside text-muted-foreground">
                                {drawnParticipant.giftWish1 ? <li>{drawnParticipant.giftWish1}</li> : <li>Nenhum desejo cadastrado.</li>}
                                {drawnParticipant.giftWish2 && <li>{drawnParticipant.giftWish2}</li>}
                                {drawnParticipant.giftWish3 && <li>{drawnParticipant.giftWish3}</li>}
                            </ul>
                        </div>
                        {isGenerating && <div className="flex items-center justify-center text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Gerando ideias de presentes...</div>}
                        {giftIdeas && giftIdeas.giftSuggestions.length > 0 && (
                            <div className="pt-4">
                                <h4 className="font-semibold text-primary">💡 Sugestões de Presentes (IA)</h4>
                                 <ul className="list-decimal list-inside text-muted-foreground text-left max-w-md mx-auto">
                                    {giftIdeas.giftSuggestions.map((idea, index) => (
                                        <li key={index}>{idea}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )
        }

        if (myParticipant.hasViewedResult && !drawnParticipant) {
             // This state can happen if page is reloaded after viewing
             return (
                <Card className="text-center">
                    <CardContent className="pt-6">
                        <Button onClick={handleReveal} disabled={isRevealing}>
                            {isRevealing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Ver meu Amigo Secreto novamente
                        </Button>
                    </CardContent>
                </Card>
             )
        }
        
        return (
            <Card className="text-center">
                 <CardHeader>
                    <CardTitle>Sorteio Realizado!</CardTitle>
                    <CardDescription>Clique no botão abaixo para descobrir quem você tirou.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleReveal} disabled={isRevealing} size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                        {isRevealing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Revelar meu Amigo Secreto!
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return null;
}
