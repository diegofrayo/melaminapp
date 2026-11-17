import type { SheetLikeObject } from "./wood-sheet.types";

// Value of the prop when it's the same on every object, `null` otherwise
export function getSharedProp<TProps, TProp extends keyof TProps>({
	objects,
	prop,
}: {
	objects: { props: TProps }[];
	prop: TProp;
}): TProps[TProp] | null {
	const firstValue = objects[0]?.props[prop] ?? null;

	return objects.every(({ props }) => props[prop] === firstValue) ? firstValue : null;
}

// Whether every object has the same width, height and thickness, so their size can be edited at once
export function haveSameSize(objects: SheetLikeObject[]): boolean {
	return SIZE_PROPS.every((prop) => getSharedProp({ objects, prop }) !== null);
}

// --- CONSTANTS ---

const SIZE_PROPS = ["width", "height", "thickness"] as const;
