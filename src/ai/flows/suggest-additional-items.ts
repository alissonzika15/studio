'use server';

/**
 * @fileOverview An AI agent that suggests additional items related to the products already in the current transaction.
 *
 * - suggestAdditionalItems - A function that handles the suggestion of additional items.
 * - SuggestAdditionalItemsInput - The input type for the suggestAdditionalItems function.
 * - SuggestAdditionalItemsOutput - The return type for the suggestAdditionalItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAdditionalItemsInputSchema = z.object({
  currentItems: z
    .array(z.string())
    .describe('The list of items currently in the transaction.'),
});
export type SuggestAdditionalItemsInput = z.infer<
  typeof SuggestAdditionalItemsInputSchema
>;

const SuggestAdditionalItemsOutputSchema = z.object({
  suggestedItems: z
    .array(z.string())
    .describe('The list of suggested items to add to the transaction.'),
});
export type SuggestAdditionalItemsOutput = z.infer<
  typeof SuggestAdditionalItemsOutputSchema
>;

export async function suggestAdditionalItems(
  input: SuggestAdditionalItemsInput
): Promise<SuggestAdditionalItemsOutput> {
  return suggestAdditionalItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAdditionalItemsPrompt',
  input: {schema: SuggestAdditionalItemsInputSchema},
  output: {schema: SuggestAdditionalItemsOutputSchema},
  prompt: `You are a helpful sales assistant. Given the current items in the transaction, suggest additional items that the customer might want to add.\n\nCurrent items: {{{currentItems}}}\n\nSuggested items:`, // Corrected Handlebars syntax here
});

const suggestAdditionalItemsFlow = ai.defineFlow(
  {
    name: 'suggestAdditionalItemsFlow',
    inputSchema: SuggestAdditionalItemsInputSchema,
    outputSchema: SuggestAdditionalItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
