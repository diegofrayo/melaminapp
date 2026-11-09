import { create } from "zustand";

// Still image (data URL) of each preset already rendered, by preset id. It lasts for the session, so
// opening the "Plantillas" modal again doesn't render them again
export const usePresetThumbnailsStore = create<Record<string, string>>()(() => ({}));
