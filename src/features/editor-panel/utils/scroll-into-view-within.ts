type ScrollIntoViewWithinParams = {
	container: HTMLElement;
	element: HTMLElement;
};

// Scrolls only the container (not the page nor other scrollable ancestors, unlike
// `element.scrollIntoView`) the minimum needed to make the element fully visible
export function scrollIntoViewWithin({ container, element }: ScrollIntoViewWithinParams): void {
	const containerRect = container.getBoundingClientRect();
	const elementRect = element.getBoundingClientRect();

	if (elementRect.top < containerRect.top) {
		container.scrollBy({ top: elementRect.top - containerRect.top, behavior: "smooth" });
	} else if (elementRect.bottom > containerRect.bottom) {
		container.scrollBy({ top: elementRect.bottom - containerRect.bottom, behavior: "smooth" });
	}
}
