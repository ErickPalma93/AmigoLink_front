'use server';

/**
 * @fileOverview A gift suggestion AI agent.
 *
 * - suggestGiftIdeas - A function that suggests gift ideas based on a person's wishes.
 * - SuggestGiftIdeasInput - The input type for the suggestGiftIdeas function.
 * - SuggestGiftIdeasOutput - The return type for the suggestGiftIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestGiftIdeasInputSchema = z.object({
  giftWish1: z.string().describe('The first gift wish.'),
  giftWish2: z.string().describe('The second gift wish.'),
  giftWish3: z.string().describe('The third gift wish.'),
});
export type SuggestGiftIdeasInput = z.infer<typeof SuggestGiftIdeasInputSchema>;

const SuggestGiftIdeasOutputSchema = z.object({
  giftSuggestions: z.array(z.string()).describe('A list of gift suggestions.'),
});
export type SuggestGiftIdeasOutput = z.infer<typeof SuggestGiftIdeasOutputSchema>;

export async function suggestGiftIdeas(input: SuggestGiftIdeasInput): Promise<SuggestGiftIdeasOutput> {
  return suggestGiftIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestGiftIdeasPrompt',
  input: {schema: SuggestGiftIdeasInputSchema},
  output: {schema: SuggestGiftIdeasOutputSchema},
  prompt: `You are a gift suggestion expert. Given a person's gift wishes, you will suggest a list of gift ideas.

Gift Wish 1: {{{giftWish1}}}
Gift Wish 2: {{{giftWish2}}}
Gift Wish 3: {{{giftWish3}}}

Please provide 5 gift suggestions in a list.
`,
});

const suggestGiftIdeasFlow = ai.defineFlow(
  {
    name: 'suggestGiftIdeasFlow',
    inputSchema: SuggestGiftIdeasInputSchema,
    outputSchema: SuggestGiftIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
