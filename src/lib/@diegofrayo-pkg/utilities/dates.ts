import { padTwoDigits } from "./strings";

export function removeTimezoneOffset(dateParam?: Date): Date {
	const date = dateParam || new Date();
	const timezoneOffset = date.getTimezoneOffset() * 60000;

	return new Date(date.valueOf() - timezoneOffset);
}

export function startOfDay(dateParam?: Date): Date {
	const date = new Date(dateParam || new Date());

	date.setHours(0, 0, 0, 0);

	return date;
}

export function formatDate(date: Date = new Date()): string {
	return `${date.getFullYear()}/${padTwoDigits(date.getMonth() + 1)}/${padTwoDigits(date.getDate())}`;
}
