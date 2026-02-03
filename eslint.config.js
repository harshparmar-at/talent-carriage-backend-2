const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');

module.exports = [
	// Ignore generated and build output
	{ ignores: ['dist/**', 'node_modules/**'] },

	// Base TypeScript rules
	{
		files: ['**/*.ts', '**/*.tsx'],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				ecmaVersion: 2020,
				sourceType: 'module'
			}
		},
		plugins: {
			'@typescript-eslint': tsPlugin
		},
		rules: {
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-unused-vars': 'warn',
			'no-return-await': 'off',
			'@typescript-eslint/return-await': 'error',
			eqeqeq: 'error',
			'prefer-template': 'error',
			'max-params': 'off',
			'prefer-const': 'error'
		}
	},

	// Enable type-aware linting for source files using the project tsconfig
	{
		files: ['./src/**/*.ts', './src/**/*.tsx'],
		languageOptions: {
			parser: tsParser,
			parserOptions: {
				tsconfigRootDir: __dirname,
				project: ['./tsconfig.json'],
				ecmaVersion: 2020,
				sourceType: 'module'
			}
		}
	}
];
