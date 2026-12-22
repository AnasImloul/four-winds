// What every feature is handed when it's installed: the game's shared services. A feature reaches the rest of the game
// only through these. It never imports another feature.
/** Declares a feature with its asset types checked against what install() reads. */
export const feature = (f) => f;
