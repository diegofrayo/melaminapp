import { t, type Dictionary } from "intlayer";

const editorToolbarContent = {
	key: "editor-toolbar",
	content: {
		appTitle: t({ es: "Melaminapp" }),
		addObjects: t({ es: "Añadir" }),
		toolbar: {
			undo: t({ es: "Deshacer (Ctrl/⌘ + Z)" }),
			redo: t({ es: "Rehacer (Ctrl/⌘ + Mayús + Z)" }),
			newScene: t({ es: "Nueva escena" }),
			newSceneDialog: {
				title: t({ es: "¿Crear una nueva escena?" }),
				description: t({
					es: "La escena actual se borrará y se creará una vacía, puedes perder el trabajo realizado en la escena y no se podrá recuperar.",
				}),
				cancel: t({ es: "Cancelar" }),
				confirm: t({ es: "Crear nueva escena" }),
			},
			importScene: t({ es: "Importar escena (.json)" }),
			exportScene: t({ es: "Exportar escena (.json)" }),
			copySceneJSON: t({ es: "Copiar el JSON de la escena al portapapeles" }),
			sceneJSONCopied: t({ es: "JSON copiado" }),
			boxSelection: t({
				es: "Selección por área (B): arrastra en la vista 3D para seleccionar varios objetos",
			}),
			movingMode: t({
				es: "Modo mover (M): arrastra los objetos seleccionados para moverlos",
			}),
			measureTool: t({
				es: "Medir (L): haz clic en dos puntos para medir la distancia y crear una guía",
			}),
			invalidSceneFile: t({ es: "no es un archivo de escena válido de Melaminapp." }),
		},
		presets: {
			title: t({ es: "Plantillas" }),
			select: t({ es: "Seleccionar" }),
			cancel: t({ es: "Cancelar" }),
			loading: t({ es: "Cargando plantillas…" }),
			loadError: t({ es: "No se pudieron cargar las plantillas. Inténtalo de nuevo." }),
			empty: t({ es: "Todavía no hay plantillas." }),
		},
		shortcuts: {
			title: t({ es: "Teclado y ratón" }),
			close: t({ es: "Cerrar" }),
		},
	},
} satisfies Dictionary;

export default editorToolbarContent;
