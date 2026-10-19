// Solid background of the 3D view. The axes fade their ends into it (see `scene-axes.tsx`)
export const SCENE_BACKGROUND_COLOR = "#f4f4f5";

// NOTE: Three.js units in the scene are meters. Keeping the camera within this distance of its target keeps
// the depth precision good enough to avoid the floor axes flickering with the grid (see `scene-axes.tsx`)
export const CAMERA_MAX_DISTANCE = 20;
