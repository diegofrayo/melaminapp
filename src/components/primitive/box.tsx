import type { ComponentProps } from "react";

type BoxProps = ComponentProps<"div">;

function Box(props: BoxProps): React.ReactElement {
	return <div {...props} />;
}

export default Box;
