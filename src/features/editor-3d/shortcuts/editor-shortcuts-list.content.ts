import { t, type Dictionary } from "intlayer";

const editorShortcutsListContent = {
	key: "editor-shortcuts-list",
	content: {
		sections: [
			{
				title: t({ es: "Ratón" }),
				items: [
					{ keys: t({ es: "Arrastrar (modo mover)" }), action: t({ es: "Mover" }) },
					{
						keys: t({ es: "Mayús + arrastrar (modo mover)" }),
						action: t({ es: "Mover arriba / abajo" }),
					},
					{
						keys: t({ es: "Arrastrar un tirador (sin modo mover)" }),
						action: t({ es: "Redimensionar" }),
					},
					{
						keys: t({ es: "Alt + arrastrar (modo mover)" }),
						action: t({ es: "Mover sin imán" }),
					},
					{
						keys: t({ es: "Clic en una esquina y clic en el destino (modo mover)" }),
						action: t({
							es: "Mover de esquina a esquina (Alt: sin imán; Esc o clic derecho: cancelar)",
						}),
					},
					{
						keys: t({ es: "Clic en dos puntos (Medir)" }),
						action: t({
							es: "Medir la distancia y crear una guía (Shift: eje Z; Alt: sin imán; Esc o clic derecho: cancelar)",
						}),
					},
					{
						keys: t({ es: "Botón de añadir y clic en la vista 3D" }),
						action: t({
							es: "Insertar el objeto en ese punto; la cinta métrica, con dos clics (Alt: sin imán; Esc o clic derecho: cancelar)",
						}),
					},
					{ keys: t({ es: "Ctrl/⌘ + clic" }), action: t({ es: "Añadir a la selección" }) },
					{ keys: t({ es: "Doble clic" }), action: t({ es: "Seleccionar un tablero de un grupo" }) },
					{
						keys: t({ es: "Arrastrar (selección por área)" }),
						action: t({ es: "Seleccionar varios (Mayús: añadir)" }),
					},
					{ keys: t({ es: "Arrastrar (clic derecho)" }), action: t({ es: "Desplazar la cámara" }) },
				],
			},
			{
				title: t({ es: "Teclado" }),
				items: [
					{ keys: t({ es: "Flechas" }), action: t({ es: "Mover 10 mm (Mayús: 100 mm)" }) },
					{ keys: t({ es: "Ctrl/⌘ + C / V" }), action: t({ es: "Copiar / pegar" }) },
					{ keys: t({ es: "Ctrl/⌘ + D" }), action: t({ es: "Duplicar" }) },
					{ keys: t({ es: "Ctrl/⌘ + G" }), action: t({ es: "Agrupar (Mayús: desagrupar)" }) },
					{ keys: t({ es: "Ctrl/⌘ + A" }), action: t({ es: "Seleccionar todo" }) },
					{ keys: t({ es: "B" }), action: t({ es: "Activar / desactivar la selección por área" }) },
					{ keys: t({ es: "M" }), action: t({ es: "Activar / desactivar el modo mover" }) },
					{ keys: t({ es: "L" }), action: t({ es: "Activar / desactivar la herramienta Medir" }) },
					{ keys: t({ es: "H" }), action: t({ es: "Ocultar / mostrar (Mayús: mostrar todo)" }) },
					{ keys: t({ es: "Supr" }), action: t({ es: "Eliminar" }) },
					{ keys: t({ es: "Ctrl/⌘ + Z" }), action: t({ es: "Deshacer (Mayús: rehacer)" }) },
					{
						keys: t({ es: "Esc" }),
						action: t({
							es: "Cancelar el movimiento de esquina, la medición o la inserción / salir de Medir o de la selección por área / quitar la selección",
						}),
					},
				],
			},
		],
	},
} satisfies Dictionary;

export default editorShortcutsListContent;
