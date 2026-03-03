'use server';
/**
 * @fileOverview AI flow to enhance project descriptions for high-end architecture.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EnhanceProjectInputSchema = z.object({
  title: z.string().describe('The title of the architectural project.'),
  notes: z.string().describe('Basic notes or keywords about the project.'),
});

const EnhanceProjectOutputSchema = z.object({
  description: z.string().describe('A professional, high-end architectural description.'),
});

export type EnhanceProjectInput = z.infer<typeof EnhanceProjectInputSchema>;
export type EnhanceProjectOutput = z.infer<typeof EnhanceProjectOutputSchema>;

export async function enhanceProjectDescription(input: EnhanceProjectInput): Promise<EnhanceProjectOutput> {
  return enhanceProjectDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'enhanceProjectDescriptionPrompt',
  input: { schema: EnhanceProjectInputSchema },
  output: { schema: EnhanceProjectOutputSchema },
  prompt: `You are a world-class architectural copywriter for Soleman Construction Co. Ltd, a premium firm in Nairobi.
  
  Your task is to take a project title and some basic notes, and turn them into a sophisticated, professional, and evocative description suitable for a luxury portfolio.
  
  Guidelines:
  - Tone: Elegant, precise, visionary, and high-end.
  - Focus on craftsmanship, material honesty, spatial experience, and architectural significance.
  - Mention Nairobi or Kenyan contexts if appropriate (e.g., "Harmonizing with the lush landscapes of Karen").
  - Length: 3-5 sentences.
  
  Project Title: {{{title}}}
  Project Notes: {{{notes}}}`,
});

const enhanceProjectDescriptionFlow = ai.defineFlow(
  {
    name: 'enhanceProjectDescriptionFlow',
    inputSchema: EnhanceProjectInputSchema,
    outputSchema: EnhanceProjectOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) throw new Error('AI failed to generate a description.');
    return output;
  }
);
