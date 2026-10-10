import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
	title: "Melamina 3D",
	description: "A simple web editor to design melamine furniture",
};

export default function RootLayout({ children }: { children: React.ReactNode }): React.ReactElement {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
