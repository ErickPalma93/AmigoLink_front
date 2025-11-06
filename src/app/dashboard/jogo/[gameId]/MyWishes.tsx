'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dispatch, SetStateAction, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { GameDetails, Participant } from '@/types';

const formSchema = z.object({
  giftWish1: z.string().max(100).optional(),
  giftWish2: z.string().max(100).optional(),
  giftWish3: z.string().max(100).optional(),
});

interface MyWishesProps {
    gameId: number;
    myParticipant: Participant;
    setDetails: Dispatch<SetStateAction<GameDetails>>;
}

export default function MyWishes({ gameId, myParticipant, setDetails }: MyWishesProps) {
    const [isLoading, setIsLoading] = useState(false);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: { 
            giftWish1: myParticipant.giftWish1 || '',
            giftWish2: myParticipant.giftWish2 || '',
            giftWish3: myParticipant.giftWish3 || '',
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setIsLoading(true);
        try {
            await api(`/games/${gameId}/participants/my-wishes`, {
                method: 'PUT',
                body: JSON.stringify(values),
            });
            toast({
                title: 'Desejos atualizados!',
                description: 'Sua lista de presentes foi salva.',
            });
            setDetails(prev => ({
                ...prev,
                participants: prev.participants.map(p => p.participantID === myParticipant.participantID ? {...p, ...values} : p)
            }));
        } catch (error: any) {
             toast({
                title: 'Erro ao atualizar desejos',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <Card>
            <CardHeader>
                <CardTitle>Meus Desejos de Presente</CardTitle>
                <CardDescription>Dê uma dica para seu amigo secreto. (Opcional)</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="giftWish1"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Desejo 1</FormLabel>
                                <FormControl>
                                    <Input placeholder="Um livro de ficção" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="giftWish2"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Desejo 2</FormLabel>
                                <FormControl>
                                    <Input placeholder="Uma caneca divertida" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="giftWish3"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Desejo 3</FormLabel>
                                <FormControl>
                                    <Input placeholder="Me surpreenda!" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Salvar Desejos
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
