import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'PostgreSQL connection string used by Prisma'
	},
	OPENROUTER_API_KEY: {
		description: 'OpenRouter API key used by the chatbot (the rest of the site works without it)',
		schema: (value) => value
	},
	OPENROUTER_MODEL: {
		description: 'OpenRouter model id used by the chatbot',
		schema: (value) => value || 'google/gemma-4-31b-it:free'
	}
});
