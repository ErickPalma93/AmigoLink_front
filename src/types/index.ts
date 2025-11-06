export interface User {
  userID: number;
  name: string;
  email: string;
  whatsAppNumber?: string;
  createdAt: string;
}

export interface Game {
  gameID: number;
  gameName: string;
  gameDate: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  inviteCode: string;
  gameState: 'Draft' | 'Inviting' | 'ReadyToDraw' | 'DrawComplete' | 'Finished';
  creatorUserID: number;
  isCreator: boolean;
  participantCount: number;
  myParticipant: {
    participantID: number;
    status: 'Pending' | 'Accepted' | 'Declined';
    giftWish1?: string;
    giftWish2?: string;
    giftWish3?: string;
    hasViewedResult: boolean;
  };
}

export interface GameDetails extends Omit<Game, 'isCreator' | 'participantCount' | 'myParticipant'> {
    creator: {
        userID: number;
        name: string;
        email: string;
    };
    participants: Participant[];
    isCreator: boolean;
    myParticipantID: number;
}


export interface Participant {
  participantID: number;
  userID: number;
  userName: string;
  userEmail: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  giftWish1?: string;
  giftWish2?: string;
  giftWish3?: string;
  hasViewedResult: boolean;
}

export interface DrawnParticipant {
  participantID: number;
  userName: string;
  giftWish1?: string;
  giftWish2?: string;
  giftWish3?: string;
}

export interface GameStatus {
    gameID: number;
    gameState: 'Draft' | 'Inviting' | 'ReadyToDraw' | 'DrawComplete' | 'Finished';
    totalParticipants: number;
    acceptedParticipants: number;
    declinedParticipants: number;
    pendingParticipants: number;
    viewedResults: number;
    notViewedResults: number;
    isReadyToDraw: boolean;
    participants: {
        participantID: number;
        userName: string;
        status: 'Accepted' | 'Pending' | 'Declined';
        hasViewedResult: boolean;
    }[];
}
