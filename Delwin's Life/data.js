/* ==========================================================================
   Default Milestones, Keepsake Wishes, and Archival Plates for Delwin
   ========================================================================== */

(function attachAlbumData(global) {
  const DEFAULT_SETTINGS = {
    childName: "Delwin",
    birthDate: "2025-12-14",
    editionLabel: "First Birthday Edition · December 14, 2026",
    dedication:
      "An archival collection of quiet mornings, first sounds, small triumphs, and every fleeting moment from day one to age one."
  };

  const DEFAULT_MILESTONES = [
    {
      id: "m-arrival",
      title: "Welcome to the World",
      date: "2025-12-14",
      detail: "Day One · Winter Morning",
      story:
        "The quiet morning everything changed. Tiny curled fingers, a warm blanket, and the very first time we heard your voice. From that moment on, the world felt softer and brighter.",
      motif: "star",
      favorite: true,
      photoData: "assets/welcome-to-the-world.jpg",
      photoPosition: "50% 38%",
      audioData: null
    },
    {
      id: "m-babble",
      title: "First Time Babbling",
      date: "2026-03-19",
      detail: "3 Months · Sunrise Conversations",
      story:
        "Soft 'ba-ba' and 'ma-ma' rhythms practiced carefully at the ceiling fan as if you had a very important story to tell. Everyone stopped talking just to listen.",
      motif: "wave",
      favorite: true,
      photoData: null,
      videoData: "assets/first-time-babbling.mp4",
      audioData: null
    },
    {
      id: "m-roll",
      title: "First Time Crawling",
      date: "2026-05-11",
      detail: "Nearly 5 Months · Living Room Rug",
      story:
        "One determined kick, a careful pause on your side, and suddenly you had flipped yourself over—looking just as surprised and proud as we were.",
      motif: "orbit",
      favorite: false,
      photoData: null,
      videoData: "assets/first-time-crawling.mp4",
      audioData: null
    },
    {
      id: "m-sit",
      title: "Sitting Tall & First Tastes",
      date: "2026-07-04",
      detail: "6 Months · High Chair Debut",
      story:
        "Steady on your own for the first time, taking in the world from upright—shortly followed by wide-eyed curiosity over your very first spoonful of avocado.",
      motif: "arch",
      favorite: false,
      photoData: null,
      videoData: "assets/sitting-tall-first-tastes.mp4",
      audioData: null
    },
    {
      id: "m-crawl",
      title: "On the Move",
      date: "2026-09-08",
      detail: "9 Months · Explorer Era",
      story:
        "Once you figured out how to coordinate knees and hands, there was no stopping you. Every sunlit patch on the floor and every low bookshelf became an expedition.",
      motif: "path",
      favorite: false,
      photoData: null,
      audioData: null
    },
    {
      id: "m-steps",
      title: "First Wobbly Steps",
      date: "2026-11-03",
      detail: "10 Months · Between Open Arms",
      story:
        "You let go of the sofa, balanced for one breathless beat, and took three brave steps straight into waiting arms—beaming at the applause.",
      motif: "steps",
      favorite: true,
      photoData: null,
      audioData: null
    },
    {
      id: "m-one",
      title: "Happy First Birthday, Delwin",
      date: "2026-12-14",
      detail: "One Year Old · December 14, 2026",
      story:
        "Three hundred and sixty-five days of wonder, laughter, and growing right before our eyes. Today we celebrate your very first year—and every chapter still to come.",
      motif: "candle",
      favorite: true,
      photoData: null,
      audioData: null
    }
  ];

  const DEFAULT_WISHES = [
    {
      id: "w-1",
      author: "Your Uncle",
      relation: "December 14, 2026",
      message:
        "Happy 1st birthday, Delwin. May you always stay this curious, joyful, and surrounded by people who adore you. Save a slice of cake for me when you're older."
    }
  ];

  /**
   * Renders a minimalist archival fine-art plate SVG when no photograph is attached yet.
   * Pure vector, subtle gold & charcoal linework on warm museum paper.
   */
  function renderArchivalPlateSVG(motif, indexLabel) {
    const plates = {
      star: `
        <circle cx="200" cy="145" r="56" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
        <path d="M200 76 L209 136 L269 145 L209 154 L200 214 L191 154 L131 145 L191 136 Z" fill="none" stroke="#9A7432" stroke-width="1.35"/>
        <circle cx="200" cy="145" r="3" fill="#9A7432"/>`,
      sun: `
        <circle cx="200" cy="145" r="34" fill="none" stroke="#9A7432" stroke-width="1.35"/>
        <circle cx="200" cy="145" r="58" fill="none" stroke="currentColor" stroke-opacity="0.18" stroke-dasharray="3 6" stroke-width="1"/>
        <path d="M200 68 V88 M200 202 V222 M123 145 H143 M257 145 H277 M146 91 L160 105 M240 185 L254 199 M254 91 L240 105 M160 185 L146 199" stroke="#9A7432" stroke-width="1.2" stroke-linecap="round"/>`,
      wave: `
        <path d="M90 150 Q125 110 160 150 T230 150 T300 150" fill="none" stroke="#9A7432" stroke-width="1.4"/>
        <path d="M90 168 Q125 128 160 168 T230 168 T300 168" fill="none" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.1"/>
        <path d="M90 132 Q125 92 160 132 T230 132 T300 132" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>`,
      orbit: `
        <ellipse cx="200" cy="145" rx="82" ry="34" transform="rotate(-18 200 145)" fill="none" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <ellipse cx="200" cy="145" rx="82" ry="34" transform="rotate(18 200 145)" fill="none" stroke="#9A7432" stroke-width="1.3"/>
        <circle cx="200" cy="145" r="8" fill="none" stroke="#9A7432" stroke-width="1.3"/>`,
      arch: `
        <path d="M145 205 V130 A55 55 0 0 1 255 130 V205" fill="none" stroke="#9A7432" stroke-width="1.35"/>
        <path d="M165 205 V134 A35 35 0 0 1 235 134 V205" fill="none" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <line x1="120" y1="205" x2="280" y2="205" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`,
      path: `
        <path d="M105 200 C150 200, 145 135, 200 135 C255 135, 250 92, 295 92" fill="none" stroke="#9A7432" stroke-width="1.4"/>
        <circle cx="105" cy="200" r="3.5" fill="#9A7432"/>
        <circle cx="200" cy="135" r="3.5" fill="none" stroke="#9A7432" stroke-width="1.3"/>
        <circle cx="295" cy="92" r="4" fill="#9A7432"/>`,
      steps: `
        <path d="M125 198 H165 V170 H205 V142 H245 V114 H280" fill="none" stroke="#9A7432" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="280" cy="100" r="4" fill="#9A7432"/>`,
      candle: `
        <rect x="188" y="132" width="24" height="72" rx="3" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>
        <path d="M200 92 C209 106, 209 118, 200 124 C191 118, 191 106, 200 92 Z" fill="none" stroke="#9A7432" stroke-width="1.4"/>
        <circle cx="200" cy="110" r="24" fill="none" stroke="#9A7432" stroke-opacity="0.25" stroke-dasharray="2 5" stroke-width="1"/>
        <line x1="160" y1="204" x2="240" y2="204" stroke="currentColor" stroke-opacity="0.3" stroke-width="1"/>`
    };

    const inner = plates[motif] || plates.star;
    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minimalist archival keepsake plate ${indexLabel}">
        <rect x="18" y="18" width="364" height="264" fill="none" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
        ${inner}
        <text x="200" y="256" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="3" fill="currentColor" fill-opacity="0.48">PLATE ${indexLabel} · ADD PHOTOGRAPH</text>
      </svg>`;
  }

  global.AlbumData = {
    DEFAULT_SETTINGS,
    DEFAULT_MILESTONES,
    DEFAULT_WISHES,
    renderArchivalPlateSVG
  };
})(window);
