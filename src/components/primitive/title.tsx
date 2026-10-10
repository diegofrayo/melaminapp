import type { ComponentProps } from "react";

type TitleProps = ComponentProps<"h1"> & {
	// Optional props
	as?: "h1" | "h2" | "h3";
};

function Title({ as: Tag = "h1", ...rest }: TitleProps): React.ReactElement {
	return <Tag {...rest} />;
}

export default Title;
