// The opening's vortex act, beat by beat, in real milliseconds (shared by Hero.jsx, which needs the total up front, and vortex3d.js).
// Modelled on the reference clip's order: logo → the wall of films → film after film opens, plays and closes → the vortex → logo.
export const VX = {
  LOGO: 900,    // the logo alone
  BORN: 700,    // the wall lights up tile by tile while the logo shrinks away
  WALL: 900,    // the wall on its own
  FILMS: 3,     // how many films open one after another
  IN: 700, PLAY: 1600, OUT: 600, // per film: fly in · it plays full screen · back out to the wall
  TUNNEL: 3400, // the wall peels into the twisting tunnel, the rush, the flood of light, and the logo comes out of that light (last ~1 s)
}
export const VX_FILM0 = VX.LOGO + VX.BORN + VX.WALL
export const VX_FILM = VX.IN + VX.PLAY + VX.OUT
export const VX_TUNNEL0 = VX_FILM0 + VX.FILMS * VX_FILM
export const VX_TOTAL = VX_TUNNEL0 + VX.TUNNEL
