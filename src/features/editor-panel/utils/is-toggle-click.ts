// NOTE: Cmd (macOS) or Ctrl click adds/removes an item from the selection instead of replacing it
export function isToggleClick(event: React.MouseEvent): boolean {
	return event.metaKey || event.ctrlKey;
}
