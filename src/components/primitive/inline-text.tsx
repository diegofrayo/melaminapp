import type { ComponentProps } from "react";

type InlineTextProps = ComponentProps<"span">;

function InlineText(props: InlineTextProps): React.ReactElement {
	return <span {...props} />;
}

export default InlineText;
