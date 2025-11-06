'use client';

import { GameDetails, GameStatus, Participant, User } from '@/types';
import { useEffect, useState } from 'react';
import { useGameHub } from '@/hooks/useGameHub';
import { useAuth } from '@/context/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Calendar,
  Check,
  ClipboardCopy,
  Clock,
  Coins,
  Loader2,
  MapPin,
  PartyPopper,
  Rocket,
  Users,
  X,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';

import InviteFriends from './InviteFriends';
import MyWishes from './MyWishes';
import ParticipantsList from './ParticipantsList';
import DrawSection from './DrawSection';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface GameDashboardClientProps {
  initialDetails: GameDetails;
  initialStatus: GameStatus;
}

export default function GameDashboardClient({
  initialDetails,
  initialStatus,
}: GameDashboardClientProps) {
  const { user } = useAuth();
  const [details, setDetails] = useState<GameDetails>(initialDetails);
  const [status, setStatus] = useState<GameStatus>(initialStatus);
  const [isResponding, setIsResponding] = useState(false);

  const { connection } = useGameHub(details.gameID);

  useEffect(() => {
    if (connection) {
      const handleStatusUpdate = (participant: { participantID: number; status: 'Accepted' | 'Declined' }) => {
        toast({ title: 'Status de participante atualizado!' });
        setDetails(prev => ({
            ...prev,
            participants: prev.participants.map(p => p.participantID === participant.participantID ? {...p, status: participant.status} : p)
        }));
        // Refetch status for counts
        api<GameStatus>(`/games/${details.gameID}/status`).then(setStatus);
      };

      const handleDrawReady = () => {
        toast({ title: 'Tudo pronto para o sorteio! 🚀' });
        setStatus(prev => ({...prev, gameState: 'ReadyToDraw'}));
      }
      
      const handleDrawCompleted = () => {
        toast({ title: 'Sorteio Realizado!', description: 'Confira quem você tirou!' });
        setStatus(prev => ({...prev, gameState: 'DrawComplete'}));
      }
      
      const handleParticipantViewed = (participantId: number) => {
          setStatus(prev => ({
              ...prev,
              participants: prev.participants.map(p => p.participantID === participantId ? {...p, hasViewedResult: true} : p),
              viewedResults: prev.viewedResults + 1,
              notViewedResults: prev.notViewedResults - 1
          }));
      }

      connection.on('ParticipantStatusChanged', handleStatusUpdate);
      connection.on('DrawReady', handleDrawReady);
      connection.on('DrawCompleted', handleDrawCompleted);
      connection.on('ParticipantViewed', handleParticipantViewed);

      return () => {
        connection.off('ParticipantStatusChanged', handleStatusUpdate);
        connection.off('DrawReady', handleDrawReady);
        connection.off('DrawCompleted', handleDrawCompleted);
        connection.off('ParticipantViewed', handleParticipantViewed);
      };
    }
  }, [connection, details.gameID]);

  const copyInviteLink = () => {
    const inviteLink = `${window.location.origin}/convite/${details.inviteCode}`;
    navigator.clipboard.writeText(inviteLink);
    toast({
      title: 'Link de convite copiado!',
      description: 'Agora é só compartilhar com seus amigos.',
    });
  };

  const myParticipant = details.participants.find(p => p.userID === user?.userID);

  const handleResponse = async (accept: boolean) => {
    setIsResponding(true);
    try {
      await api(`/games/${details.gameID}/participants/respond`, {
        method: 'PUT',
        body: JSON.stringify({ accept }),
      });
      toast({
        title: `Convite ${accept ? 'aceito' : 'recusado'}!`,
      });
      // Refresh all data
      const [newDetails, newStatus] = await Promise.all([
        api<GameDetails>(`/games/${details.gameID}`),
        api<GameStatus>(`/games/${details.gameID}/status`)
      ]);
      setDetails(newDetails);
      setStatus(newStatus);
    } catch(error: any) {
      toast({
        title: "Erro ao responder convite",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsResponding(false);
    }
  }

  if (!myParticipant) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Acesso Negado</AlertTitle>
        <AlertDescription>Você não é um participante deste jogo.</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-8">
      {myParticipant.status === 'Pending' && (
        <Card className="bg-amber-50 border-amber-200">
          <CardHeader>
            <CardTitle>Você foi convidado!</CardTitle>
            <CardDescription>Você foi convidado para o jogo "{details.gameName}". Deseja participar?</CardDescription>
          </CardHeader>
          <CardFooter className="gap-4">
            <Button onClick={() => handleResponse(true)} disabled={isResponding} className="bg-green-600 hover:bg-green-700">
              {isResponding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Check className="mr-2 h-4 w-4" /> Aceitar
            </Button>
            <Button variant="destructive" onClick={() => handleResponse(false)} disabled={isResponding}>
              {isResponding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <X className="mr-2 h-4 w-4" /> Recusar
            </Button>
          </CardFooter>
        </Card>
      )}

      <div className="flex items-start justify-between">
        <div>
            <div className="flex items-center gap-4">
                <h1 className="text-3xl font-bold font-headline">{details.gameName}</h1>
                <Badge variant={status.gameState === 'DrawComplete' ? "default" : "secondary"}>
                    {
                        {
                            'Draft': 'Rascunho',
                            'Inviting': 'Convidando',
                            'ReadyToDraw': 'Pronto para Sorteio',
                            'DrawComplete': 'Sorteio Realizado',
                            'Finished': 'Finalizado'
                        }[status.gameState]
                    }
                </Badge>
            </div>
            <p className="text-muted-foreground">Organizado por {details.creator.name}</p>
        </div>
        {details.isCreator && status.gameState === 'Inviting' && (
             <Button onClick={copyInviteLink} variant="outline">
                <ClipboardCopy className="mr-2 h-4 w-4" /> Copiar Link de Convite
            </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <DrawSection 
                gameState={status.gameState}
                isCreator={details.isCreator}
                gameId={details.gameID}
                myParticipant={myParticipant}
                setDetails={setDetails}
                setStatus={setStatus}
            />
            <ParticipantsList participants={details.participants} status={status} isCreator={details.isCreator} gameId={details.gameID} setDetails={setDetails} />
        </div>
        <div className="space-y-8">
            <Card>
                <CardHeader><CardTitle>Detalhes do Jogo</CardTitle></CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="flex items-start"><Calendar className="h-4 w-4 mr-3 mt-1 shrink-0 text-muted-foreground" /> <span>{format(new Date(details.gameDate), "EEEE, dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}</span></div>
                    {details.location && <div className="flex items-start"><MapPin className="h-4 w-4 mr-3 mt-1 shrink-0 text-muted-foreground" /> <span>{details.location}</span></div>}
                    {(details.minPrice || details.maxPrice) && <div className="flex items-start"><Coins className="h-4 w-4 mr-3 mt-1 shrink-0 text-muted-foreground" /> <span>Faixa de preço: R${details.minPrice || '0'} - R${details.maxPrice || '...'}</span></div>}
                    <div className="flex items-start"><Users className="h-4 w-4 mr-3 mt-1 shrink-0 text-muted-foreground" /> <span>{status.totalParticipants} participantes</span></div>
                </CardContent>
            </Card>

            {details.isCreator && status.gameState === 'Inviting' && <InviteFriends gameId={details.gameID} />}

            {myParticipant.status === 'Accepted' && status.gameState !== 'DrawComplete' && status.gameState !== 'Finished' && <MyWishes gameId={details.gameID} myParticipant={myParticipant} setDetails={setDetails} />}
        </div>
      </div>
    </div>
  );
}
