import React from 'react'

// 2026-12-30 (user: "logo match details to details design except color" — the gold LF on black): the mark is redrawn off that reference,
// measured at 1:1 (the viewBox is the reference's own 1024-pixel grid, cropped to the mark). What the reference does, and this keeps:
//   · hollow letters: every bar is 120 wide — two 30-unit walls round a 60-unit cavity — so each wall is one 30-unit stroke on its centreline,
//     and each wall carries a thin lighter line down its middle (the second stroke set below)
//   · the L: small round top corners, straight walls, a big quarter-circle at the bottom-left (r 120 on the centreline), the foot running
//     under the F; the foot's inner wall stops short of the F's stem with a square end; the L's foot and the F's stem share one bottom
//     with a big round corner at the bottom-right (r 90)
//   · the F is two ribbons: the upper stem sweeps into the top arm with a big outer curve (r 109), and the crossbar turns down at its
//     left into the lower stem (outer wall r 45, inner wall r 29). Both free ends are fully round (round joins)
//   · the fold: where the two ribbons meet, the upper stem's left wall ends on a 45° cut just above the crossbar, and the crossbar's
//     upper wall tapers to a point as it turns down (a filled wedge) — the ribbon seen folding under itself
//   · the crossbar lies over the stem's right wall (that wall stops at the crossbar's cavity)
// Colour comes from CSS: --lf-gold for the strokes and the two small fills, and a lighter mix of it for the centre lines.
export function LfMark(props) {
  return (
    <svg viewBox="236 258 571 510" aria-hidden="true" focusable="false" {...props}>
      <g fill="none" strokeWidth="30" strokeLinecap="butt" strokeLinejoin="round">
        {/* L outline + the shared bottom + the stem's lower right wall: the foot's inner wall, up the L's right wall, over the top, down the
            left wall, the big bottom-left turn, along the bottom under the F, the big bottom-right turn, up to the crossbar */}
        <path className="lf-s" d="M481 655 H362.5 A22 22 0 0 1 340.5 633 V273 H252 V632 A120.5 120.5 0 0 0 372.5 752.5 H511 A89.5 89.5 0 0 0 600.5 663 V578" />
        {/* upper ribbon of the F: the stem's left wall from its cut, the big sweep into the top arm, the arm's round end, back under it,
            and down the stem's right wall to the crossbar */}
        <path className="lf-s" d="M511 446 V382 A109 109 0 0 1 620 273 H792 V363 H600.5 V450" />
        {/* lower ribbon of the F: the crossbar's upper wall turning down (outer turn), its round end, the lower wall turning down into the
            lower stem's left wall, which runs to the bottom */}
        <path className="lf-s" d="M511 512 A45 45 0 0 1 556 467 H758 V562 H540 A29 29 0 0 0 511 591 V753" />
      </g>
      {/* the fold: the upper stem's 45° cut, and the wedge where the crossbar's upper wall tapers as it turns down */}
      <path className="lf-fill" d="M496 446 H526 L496 476 Z M496 497 H526 L496 542 Z" />
      {/* the lighter centre line down every wall */}
      <g fill="none" strokeWidth="5" strokeLinecap="butt" strokeLinejoin="round">
        <path className="lf-hi" d="M481 655 H362.5 A22 22 0 0 1 340.5 633 V273 H252 V632 A120.5 120.5 0 0 0 372.5 752.5 H511 A89.5 89.5 0 0 0 600.5 663 V578" />
        <path className="lf-hi" d="M511 446 V382 A109 109 0 0 1 620 273 H792 V363 H600.5 V450" />
        <path className="lf-hi" d="M511 512 A45 45 0 0 1 556 467 H758 V562 H540 A29 29 0 0 0 511 591 V753" />
      </g>
    </svg>
  )
}

// the lockup: monogram + STUDIO (the body face, bold, tracked); sized by --lf / --lf-word in styles.css
export default function LfLogo() {
  return (
    <span className="lf-logo">
      <LfMark />
      <span className="lf-word">STUDIO</span>
    </span>
  )
}
