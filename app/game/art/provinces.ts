import { icon, linear, mirror, orbit, repeat, spark } from "./vector";

// Low-contrast, incised heraldry. The smaller central motif is repeated on
// the travel chart; never use the bright fill or pulsation of a real target.
const emblems = [
  // Sunken harbour: a bell above three courses of tide.
  "M-8-43A8 8 0 1 1 8-43M0-45C-33-42-18-7-38 5H38C18-7 33-42 0-45ZM-27-6H27M-12 6Q0 26 12 6M-45 24Q-33 14-22 24T0 24T22 24T45 24M-30 35Q-19 25-7 35T16 35T39 35",
  // Luminous grove: hawthorn, crescent and acorn.
  "M0 49Q-2 27-20 13Q-33-2-18-21Q0-35 18-21Q33-2 20 13Q2 27 0 49ZM-21-8Q0-21 21-8M0-28L7-40M0-27Q-30-30-30-47Q-9-46 0-27ZM27-32Q45-16 41 8Q40 25 16 37M-27-32Q-45-16-41 8Q-40 25-16 37M-11-3L0 14 11-3",
  // Mirror priory: a break through the rose window.
  "M0-51Q-50-24-32 15Q-24 32 0 32Q24 32 32 15Q50-24 0-51ZM0-40L-20-1-3-7-13 19M12-29L3-4 18-10 5 19M0 32V50M-19 50H19M-42 35L-19 23M42 35L19 23",
  // Watchtower: suspended anchor, split iron keystone.
  "M0-32V42M-3-32A11 11 0 1 1 3-32ZM-27-13H27M-39 16Q-28 44 0 47Q28 44 39 16M-23 24L-42 8-46 34M23 24L42 8 46 34M-40-34L-30-44-20-34-30-24ZM40-34L30-44 20-34 30-24Z",
  // Lost armada.
  "M-50 17L49 17 32 36H-27ZM0-53V14M-7-40Q-25-28-36 6H-7ZM7-38Q42-16 40 6H7Q23-11 7-38ZM0-48H26L12-42H0M-13 45H13M-26 25H26",
  // White stag.
  "M-21-5L-16 24 0 42 16 24 21-5 0 4ZM-20-4L-38-8-45-22-25-16M20-4L38-8 45-22 25-16M-9 0Q-40-20-26-47M-18-14L-13-36M9 0Q40-20 26-47M18-14L13-36M-13 10L-5 16M13 10L5 16M-5 30H5M-5-17L0-24 5-17 0-10Z",
  // Archive: constellation written on the first page.
  "M0-8Q-8-20-42-18V27Q-18 24 0 36Q18 24 42 27V-18Q8-20 0-8V36M-31-4L-9 3M-31 7L-9 13M31-4L9 3M31 7L9 13M0-54L4-40 17-36 4-32 0-20-4-32-17-36-4-40Z",
  // Abandoned school: crown and broken quill.
  "M-31 4L-40-24-16-12 0-42 16-12 40-24 31 4ZM-26 14H26M-35 42L6 23 18 24 27 14 43 15 26 32 19 32 13 38ZM0-21L7-10 0-4-7-10Z",
  // Ferryman's lantern.
  "M-22-25L0-36 22-25 16 9H-16ZM-10-29Q-18-49 0-50Q18-49 10-29M0-14Q-17-1 0 7Q17-1 0-14ZM-42 18Q0 30 42 18L26 36H-26ZM-22 46H22M-34-15L-44-5-34 5M34-15L44-5 34 5",
  // Amber cicada.
  "M0-42L10-25 6 18 0 42-6 18-10-25ZM9-24Q45-47 45-17L23 11 12-1 38-18M-9-24Q-45-47-45-17L-23 11-12-1-38-18M9 3Q43 24 22 37L7 17M-9 3Q-43 24-22 37L-7 17M-10-43Q0-19 10-43",
  // Stair to the moon.
  "M5-47A31 31 0 1 0 30-1Q-16-3 5-47ZM-36 36H-21V25H-6V14H9V3H24M-39 44H0V33H14V22H29V11H42M25-45L28-34 39-31 28-28 25-17 22-28 11-31 22-34Z",
  // First sunrise.
  "M-46 13H46M-28 13A28 28 0 1 1 28 13M0-30V-50M-17-25L-29-42M17-25L29-42M-35-10L-48-19M35-10L48-19M-36 21Q-6 22-3 45H3Q6 22 36 21M-21 45H21M0-7L6 1 0 9-6 1Z",
];

const alloys=[
  ["#86c6cc","#e0c686"],["#b0d7a4","#e5b968"],["#b5bee6","#d5b3de"],["#c48557","#f3ac61"],
];
export function province(region:number) {
  const [light,gilt]=alloys[region%4];
  const engraving=`<path d="${emblems[region]}"/>
    <circle r="61"/><circle r="65" stroke-width="1"/>
    ${orbit(8,`<path d="M0-65Q13-84 25-61M-25-61Q-13-84 0-65"/><path d="M0-72 5-82 0-92-5-82Z" stroke-width="1.2"/>`)}`;
  const leaf=mirror(`<path d="M68-9Q83-27 104-18T130-5Q145-3 160-15Q153-3 137 0L174 5M74 16Q103-10 118 11T163 13Q143 35 116 18T78 23M83-6Q90-16 101-13T119-8M90 0H147" stroke-width="1.5"/>`);
  return icon(368,200,`<defs>${linear("metal",[light,gilt,light])}</defs>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g transform="translate(1 2)" stroke="#040711" stroke-width="4">${engraving}${leaf}</g>
      <g stroke="url(#metal)" stroke-width="2.4">${engraving}${leaf}</g>
    </g>
    <g fill="${gilt}">${repeat(4,i=>`<g transform="rotate(${45+90*i}) translate(0 -88) scale(.68)">${spark}</g>`)}</g>`);
}
