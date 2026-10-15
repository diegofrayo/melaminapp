import { t, type Dictionary } from "intlayer";

const editorPanelContent = {
	key: "editor-panel",
	content: {
		appTitle: t({ es: "Melamina 3D" }),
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
			invalidSceneFile: t({ es: "no es un archivo de escena válido de Melamina 3D." }),
		},
		library: {
			title: t({ es: "Añadir" }),
		},
		objectsList: {
			title: t({ es: "Objetos" }),
			emptyScene: t({ es: "La escena está vacía. Añade un tablero para empezar." }),
			showAll: t({ es: "Mostrar todo" }),
			showAllTitle: t({ es: "Mostrar todos los objetos ocultos (Mayús + H)" }),
			hiddenCount: t({ es: "ocultos" }),
			rename: t({ es: "Renombrar" }),
			doubleClickToRename: t({ es: "Doble clic para renombrar" }),
			dragToReorder: t({ es: "Arrastra para reordenar" }),
			show: t({ es: "Mostrar" }),
			hide: t({ es: "Ocultar" }),
		},
		inspector: {
			name: t({ es: "Nombre" }),
			inGroup: t({ es: "en" }),
			properties: t({ es: "Propiedades" }),
			position: t({ es: "Posición" }),
			rotation: t({ es: "Rotación" }),
			actions: t({ es: "Acciones" }),
			multipleSelection: t({ es: "Selección múltiple" }),
			boards: t({ es: "tableros" }),
		},
		position: {
			elevation: t({ es: "Elevación" }),
			cornerHint: t({ es: "Medida desde la esquina izquierda, inferior y trasera." }),
		},
		rotation: {
			rotateAround: t({ es: "Rotar alrededor de" }),
		},
		actions: {
			group: t({ es: "Agrupar" }),
			groupTitle: t({ es: "Agrupar como un mueble (Ctrl/⌘ + G)" }),
			ungroup: t({ es: "Desagrupar" }),
			ungroupTitle: t({ es: "Desagrupar (Ctrl/⌘ + Mayús + G)" }),
			show: t({ es: "Mostrar" }),
			hide: t({ es: "Ocultar" }),
			duplicate: t({ es: "Duplicar" }),
			duplicateTitle: t({ es: "Duplicar (Ctrl/⌘ + D)" }),
			delete: t({ es: "Eliminar" }),
			deleteTitle: t({ es: "Eliminar (Supr / Retroceso)" }),
		},
		shortcuts: {
			title: t({ es: "Teclado y ratón" }),
		},
	},
} satisfies Dictionary;

export default editorPanelContent;
