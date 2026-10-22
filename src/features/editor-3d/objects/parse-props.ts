// Helpers for `ObjectDefinition.parseProps`: each one returns the value when it's valid, or the fallback
// (the default of the prop) otherwise

export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

type ParseNumberPropParams = {
	fallback: number;
	min: number;
	value: unknown;
};

// A finite number greater than or equal to `min`
export function parseNumberProp({ fallback, min, value }: ParseNumberPropParams): number {
	return typeof value === "number" && Number.isFinite(value) && value >= min ? value : fallback;
}

type ParseOptionPropParams<TOption> = {
	fallback: TOption;
	options: readonly TOption[];
	value: unknown;
};

// One of the given options (e.g. the values of a string union)
export function parseOptionProp<TOption>({
	fallback,
	options,
	value,
}: ParseOptionPropParams<TOption>): TOption {
	return options.find((option) => option === value) ?? fallback;
}

type ParsePropParams<TValue> = {
	fallback: TValue;
	value: unknown;
};

export function parseStringProp({ fallback, value }: ParsePropParams<string>): string {
	return typeof value === "string" ? value : fallback;
}

export function parseBooleanProp({ fallback, value }: ParsePropParams<boolean>): boolean {
	return typeof value === "boolean" ? value : fallback;
}
