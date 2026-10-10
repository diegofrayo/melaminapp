import type { ComponentProps } from "react";

type TextProps = ComponentProps<"p">;

function Text(props: TextProps): React.ReactElement {
	return <p {...props} />;
}

export default Text;
