import { t, type Dictionary } from "intlayer";

const accountControlsContent = {
	key: "account-controls",
	content: {
		projects: t({ es: "Mis proyectos" }),
		templates: t({ es: "Plantillas" }),
		signIn: t({ es: "Iniciar sesión" }),
		signOut: t({ es: "Cerrar sesión" }),
		signInModal: {
			title: t({ es: "Iniciar sesión" }),
			description: t({
				es: "Te enviaremos un enlace a tu correo. Ábrelo en este navegador para iniciar sesión.",
			}),
			email: t({ es: "Correo electrónico" }),
			send: t({ es: "Enviar enlace" }),
			sending: t({ es: "Enviando…" }),
			cancel: t({ es: "Cancelar" }),
			close: t({ es: "Cerrar" }),
			sent: t({ es: "Revisa tu correo. Te enviamos un enlace para iniciar sesión a" }),
			sendError: t({ es: "No se pudo enviar el enlace. Revisa el correo e inténtalo de nuevo." }),
		},
	},
} satisfies Dictionary;

export default accountControlsContent;
