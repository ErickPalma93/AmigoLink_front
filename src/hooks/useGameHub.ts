'use client';
import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { getBackendToken } from '@/lib/api';

const hubUrl = process.env.NEXT_PUBLIC_SIGNALR_URL || "https://localhost:5001/hubs/game-status";

export const useGameHub = (gameId: number) => {
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);

  useEffect(() => {
    if (!gameId) return;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => getBackendToken() || '',
      })
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);

    return () => {
      newConnection.stop();
    };
  }, [gameId]);

  useEffect(() => {
    if (connection && connection.state === signalR.HubConnectionState.Disconnected) {
      connection.start()
        .then(() => {
          console.log('SignalR Conectado!');
          connection.invoke('JoinGameGroup', gameId.toString())
            .then(() => console.log(`Entrou no grupo do jogo ${gameId}`))
            .catch(err => console.error('Erro ao entrar no grupo do jogo: ', err));
        })
        .catch(err => console.error('Erro na conexão SignalR: ', err));
    }
  }, [connection, gameId]);

  return { connection };
};
