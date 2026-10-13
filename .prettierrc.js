const prettierConfig = {
	// global
	printWidth: 105,
	tabWidth: 2,
	useTabs: true,

	// common
	bracketSpacing: true,
	singleQuote: false,

	// js
	arrowParens: "always",
	semi: true,
	trailingComma: "all",

	// jsx
	bracketSameLine: false,
	singleAttributePerLine: true,

	// plugins
	plugins: ["@ianvs/prettier-plugin-sort-imports", "prettier-plugin-tailwindcss"],

	// plugin: @ianvs/prettier-plugin-sort-imports
	importOrder: [
		"<BUILTIN_MODULES>",
		"^react$",
		"<THIRD_PARTY_MODULES>",
		"",
		"^(@diegofrayo-pkg)(/.*)$",
		"",
		"^~/(.*)$",
		"",
		"^[./]",
		"",
		".css$",
	],
	importOrderParserPlugins: ["typescript", "jsx", "decorators"],

	// plugin: prettier-plugin-tailwindcss
	// NOTE: The stylesheet has the theme, so the custom utilities (e.g. `text-2xs`) are sorted like the built-in ones
	tailwindStylesheet: "./src/app/globals.css",
	tailwindFunctions: ["cva", "cn", "clsx", "tw"],
	tailwindAttributes: ["wrapperClassName", "contentClassName", "containerClassName"],
	tailwindPreserveWhitespace: false,
	tailwindPreserveDuplicates: false,
};

export default prettierConfig;
