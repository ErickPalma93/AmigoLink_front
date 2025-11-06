'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import { GameDetails, GameStatus, Participant } from '@/types';
import { CheckCircle, Clock, Eye, Trash2, XCircle } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

interface ParticipantsListProps {
  participants: Participant[];
  status: GameStatus;
  isCreator: boolean;
  gameId: number;
  setDetails: Dispatch<SetStateAction<GameDetails>>;
}

export default function ParticipantsList({
  participants,
  status,
  isCreator,
  gameId,
  setDetails
}: ParticipantsListProps) {

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
  };

  const handleRemove = async (participantId: number) => {
    try {
        await api(`/games/${gameId}/participants/${participantId}`, { method: 'DELETE' });
        toast({ title: "Participante removido com sucesso."});
        setDetails(prev => ({
            ...prev,
            participants: prev.participants.filter(p => p.participantID !== participantId)
        }));
    } catch(error: any) {
        toast({
            title: "Erro ao remover participante",
            description: error.message,
            variant: "destructive"
        })
    }
  }

  const statusIcons = {
    Accepted: <CheckCircle className="h-5 w-5 text-green-500" />,
    Pending: <Clock className="h-5 w-5 text-amber-500" />,
    Declined: <XCircle className="h-5 w-5 text-red-500" />,
  };

  const getStatusText = (s: Participant['status']) => ({
    Accepted: 'Aceitou',
    Pending: 'Pendente',
    Declined: 'Recusou',
  }[s]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Participantes ({status.acceptedParticipants}/{status.totalParticipants} aceitaram)</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {participants.map(p => (
            <li key={p.participantID} className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${p.userName}`}
                    alt={p.userName}
                  />
                  <AvatarFallback>{getInitials(p.userName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{p.userName}</p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {statusIcons[p.status]}
                    <span>{getStatusText(p.status)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {status.gameState === 'DrawComplete' && p.hasViewedResult && (
                     <Badge variant="outline" className="flex items-center gap-1">
                        <Eye className="h-3 w-3" /> Viu
                    </Badge>
                )}
                {isCreator && status.gameState !== 'DrawComplete' && status.gameState !== 'Finished' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remover {p.userName}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta ação não pode ser desfeita. O participante será removido permanentemente do jogo.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleRemove(p.participantID)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Remover
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
