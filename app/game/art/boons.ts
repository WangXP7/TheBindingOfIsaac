import { gem, glow, gold, icon, linear, mirror, orbit, spark, type Illustration } from "./vector";

// Each blessing is a freestanding enamel object. Frames belong to the card
// or inventory slot, leaving one readable silhouette when shrunk to 24 px.
const ink = "#0a0e21";
const shine = "#fffce0";
const gilt = "url(#gilt)";
const tint = "url(#color)";
const goldEdge = "#ffda7e";
const shade = "url(#shade)";
const ivory = "url(#ivory)";
const fire = "url(#fire)";
const path = (d:string, fill:string, stroke="none", line=1.5) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${line}"/>`;
const line = (d:string, color=shine, width=1.4) => path(d,"none",color,width);
const body = (d:string, fill=tint) => path(d,fill,ink,3.5);
const pose = (x:number,y:number,angle:number,size:number,mark:string) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${mark}</g>`;
const star = (x:number,y:number,size=1,color=shine) =>
  pose(x,y,0,size,`<g fill="${color}">${spark}</g>`);
const ring = (r:number, fill:string, stroke=ink, width=2) =>
  `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;

const fury = pose(2,-1,40,1,
  body("M-11 20Q-37 10-32-17L-21-5Q-18-13-23-32L-9-20 0-52 8-36 14-40Q22-26 16-8Q23-12 25-24Q40-1 13 20Z",fire)+
  path("M-8 16Q-31 6-27-8L-19 0-16-17-5-8 5-37 11-27 10-3Q20-5 25-13Q25 6 11 14Z","#ffbd2c")+
  path("M-8 11 0-44 8-29 6 11Z",ivory,ink,2.5)+
  path("M0-41 1 10 6 9 7-27Z","#ac3a24")+
  path("M0-30 3-18 0 9-3-17Z","#ff5d21")+
  path("M-5 16H5V43H-5Z","#782529",ink,3)+
  line("M-4 20L4 25-4 29 4 34-4 38",goldEdge,2.4)+
  body("M-26 2L-14 7-7 4 0 9 9 4 16 7 27 1 22 15 8 15 0 25-9 15-22 16Z",gilt)+
  line("M-23 6L-19 12-10 10M12 10L20 11 23 7")+
  gem(0,13,.91,"#ff4b29")+gem(0,43,.7,"#ff8632")+star(-10,-18,.79)
) + star(-32,-23,.8,"#ffb73d")+star(36,11,.68);

const tempo =
  pose(-3,4,8,1,orbit(10,body("M-11-27L-8-45H8L11-27Z",gilt))+
    ring(35,gilt)+ring(28,shade,"#ffe592",2)+
    orbit(5,path("M-4-28L-6-14 0-8 6-14 4-28Z",gilt))+
    ring(17,gilt,"#531c13")+ring(13,"#142137","#ffd58a",1.4))+
  pose(0,-3,47,1,body("M-5 30V-18L-19-9-6-42 0-55 8-40 19-9 5-18V30Z",ivory)+
    path("M0-51L15-15 0-29Z",tint)+
    path("M0-43L-12-18-1-26Z",shine)+
    body("M-1 7L-22-8-19 5-26 1-18 18-23 15-14 30 0 43 14 29 23 15 18 18 26 1 19 5 22-8Z",tint)+
    mirror(path("M3 14L19 1 14 11 3 20 3 24 17 16 12 25 3 31Z",shine))+
    line("M0-26V43",goldEdge,3.5)+gem(0,-20,.5,"#6defff")
  )+star(-38,-21,.88)+star(34,25,.65);

const well =
  body("M-12-30H12L14-13C45-3 42 35 16 43Q0 48-16 43C-42 35-45-3-14-13Z",ivory)+
  path("M-8-27H8L10-10Q36 1 30 23Q24 41 0 41T-30 23Q-36 2-10-10Z",shade)+
  path("M-29 6Q-12-6 2 5T30 5Q35 23 21 33Q0 49-21 33Q-35 21-29 6Z",tint,"#afffff",1.8)+
  path("M-27 7Q-13 4-4 10L5 16Q-13 9-27 7M-25 20Q-16 35 4 35Q-19 42-25 20",shine)+
  path("M0-4Q-26 19 0 31Q25 19 0-4Z","#0051bb","#b6ffff",1.6)+
  path("M-2 3Q-15 15-6 21Q-8 14-2 3",shine)+
  body("M-13-29L-16-44 0-49 16-44 13-29Z",gilt)+
  body("M-19-33Q0-37 19-33L18-23Q0-18-18-23Z",gilt)+
  line("M-15-30Q0-33 15-30M-14-11Q-30-4-29 12",shine,2.4)+
  path("M8-15Q31-26 42-16Q26-11 19-6Z","#54df94",ink,2)+
  line("M14-15L35-17","#c7ffb9",1.6)+gem(0,-27,.82,"#64e8ff")+
  star(-26,-6,1.22)+star(35,14,.69)+star(-34,-27,.51);

const heart =
  mirror(body("M-4 34Q31 39 50-5L35 1 43-22Q2-9-4 34Z",gilt)+
    path("M1 30Q28 25 43 5Q32 29 1 30M4 22Q26-1 38-13Q25 12 4 22","#8fecb0"))+
  pose(0,-27,0,1,mirror(path("M0 10Q10-16 29-15Q26 5 0 10Z",gilt,ink,2)+
    path("M2 8Q11-5 24-11Q17 0 2 8",shine))+
    body("M0 6Q-20-4 0-25Q19-4 0 6Z",tint)+
    path("M0-20Q-8-6-1 0Z",shine))+
  body("M0 43L-23 20Q-47-4-30-21Q-15-33 0-17Q16-34 31-20Q48-4 23 20Z",gilt)+
  path("M0 36L-24 11Q-38-4-26-17Q-13-25 0-10Q14-25 26-16Q38-4 24 11Z",tint,"#7a1829",1.6)+
  path("M-29 0Q-30-14-21-16L-14-15-23-10ZM-25 4L-19 4-10 18Z","#fff5ca")+
  path("M-17 3H-7L0-9 6 3H17L6 10 0 24-6 10Z","#ffcca6")+
  star(0,5,1.52)+gem(0,40,.84,"#ff6c85")+star(26,-19,1.14);

const gale =
  line("M-50 24Q-31 39-7 32Q23 25 43 39M-48 15Q-41 19-33 20", "#82f9fc",2.7)+
  body("M-24-33L21-25 8 11 17 17 36 16 47 26 44 36 20 40-20 36-31 30-28 11-17 1Z",shade)+
  path("M-19-28L15-20 2 8 13 22 36 20 42 28Q18 36-22 26L-23 18-10 2Z",tint)+
  body("M-30 24Q8 39 47 25L45 37Q20 48-12 38L-15 42-30 37Z",gilt)+
  body("M-29-39Q-5-28 25-32L19-16Q0-12-22-21Z",gilt)+
  line("M-23-34Q-1-24 20-29M18 19Q22 27 29 28",shine,2.3)+
  path("M-2-10L-14-5 3 1-9 7 8 13", "none",goldEdge,3.4)+
  body("M-8 19Q-42 10-50-31L-31-16-35-30-17-15-6 6Z",ivory)+
  path("M-12 8Q-30-12-44-22Q-36-6-12 8M-17 10L-38-3-30 6Z","#28baca")+
  path("M-20 14L-9 4 2 15-10 25Z",gilt,ink,2)+gem(-9,14,.84,"#52ffe8")+
  star(26,-19,.96)+star(-33,34,.73);

const hourglass =
  pose(0,0,12,1,
    mirror(path("M-1-30H32L27-20Q17-2 28 20L32 31H7L1 24Z",gilt,ink,2.6)+
      path("M11-28H26Q12-1 26 28H13Z",ink))+
    body("M-25-29H25C25-9 7-9 6 0C7 9 25 9 25 29H-25C-25 10-7 8-6 0C-7-9-25-10-25-29Z",ivory)+
    path("M-21-27H21Q21-17 7-8L2 0 6 7Q22 16 21 27H-21Q-21 16-6 7L-2 0-7-8Q-21-17-21-27Z",shade)+
    path("M-18-20Q-9-25 0-20T18-20Q15-13 2-7L1 16Q12 20 18 26H-18Q-9 18-1 16L-2-7Q-13-13-18-20Z",gilt)+
    line("M-17-19Q-4-19 1-17T14-18M-15 25L0 18 14 25",shine,2)+
    orbit(2,body("M-33-28L-34-36-26-41H26L34-36 33-28 16-26H-16Z",gilt)+
      line("M-27-35H26",shine,2)+gem(0,-34,.88,"#bc87ff"))+
    star(-10,13,.65)+star(14,-22,.78)+star(0,0,.69)
  )+star(-36,-7,1.08,"#d5beff")+star(33,17,.6);

const twin =
  pose(0,0,34,1,orbit(2,
    body("M9-40C-33-28-17 20 12 12Q30 9 32-9Q37 38-9 37C-66 24-57-48 9-40Z",tint)+
    path("M-6-37Q-35-12-14 9Q-37-7-30-24ZM-19 15Q3 27 21 10Q8 32-19 15Z",ivory)
  ))+
  pose(0,0,-24,1,orbit(2,
    line("M-47-3Q-43-36-16-41","#eab775",1.9)+
    gem(-8,-42,.88,"#c3cfff")
  ))+
  body("M-4-7L0-20 5-6 19 0 5 6 0 19-5 6-19 0Z",gilt)+star(0,0,1.27)+star(-38,-17,.72)+star(35,18,.92);

const bolt =
  pose(1,0,15,.94,
    orbit(3,body("M-34-22L-9-42 8-42 31-25 24-18 0-28-28-12Z",gilt)+
      path("M-25-22L-7-37 6-37 13-33-10-31Z",shine))+
    ring(33,shade,"#cba3ff",1.5)+ring(27,"none","#a481f6",1.9)+
    orbit(6,path("M-2-24L-4-18 0-16 4-18 2-24Z","#d080ff")))+
  path("M-23-42L-30-23-16-22-25-2-37-19-31-21-38-29ZM33 2L40-10 39 6 29 10 32 21 19 35 26 15 20 9Z",tint,shine,1.1)+
  body("M4-47L31-48 7-10 27-12-14 49-6 10-30 16Z",tint)+
  path("M7-43L23-44 0-5 20-8-8 32-1 4-24 10Z",shine)+
  path("M6-29L-14 4 4-2-6-1Z","#66e6ff")+
  star(-18,5,1)+star(19,-22,.9,"#e9baff");

const cinder =
  path("M-47 8Q-44-19-29-26L-31-11Q-17-17-15-44L-8-27 11-49 33-48 43-28 43-8 26-15 38-4Q36 12 16 16L22 29 1 34-20 29-16 46-31 41-37 22Z",fire,ink,3)+
  path("M-41 5Q-39-4-33-9L-35 3-23 0-15-16 14-39 22-36 34-40 32-20 39-10 24-14 30 1 11 10 16 26-4 27-25 21Z","#ffbb36")+
  pose(-1,0,42,1,
    body("M-3 32Q-23 24-26-7L-16-4-22-17Q-23-32-8-46L0-52Q18-43 19-32L9-18 23-25 23-11 13 1 25-4Q21 20 4 29Z",shade)+
    path("M-3 24Q-17 15-21 0L-7 7-14-14-8-10-11-34-3-45 3-44 12-37 4-11 18-19 11 4 19 0 11 14Z",fire)+
    path("M-6 18L-13 5-3 10-7-16-2-11 0-38 3 1 13-11 5 14 13 10 2 19Z",shine)+
    line("M0-21Q4 15 1 48",goldEdge,4)+
    gem(1,29,.83,"#f84927")
  )+
  star(-22,5,1.22)+star(28,14,.64)+star(19,-37,.93);

const siphon =
  pose(0,-9,0,1,mirror(
    body("M5-16L37-24Q42 13 15 38Q18 12 5-16Z",ivory)+
    path("M11-10L30-15Q36-2 22 23Q24 10 11-10Z",tint)+
    path("M31-21Q42-20 45-22Q46-4 36 2Z",gilt,ink,2)
  ))+
  body("M-40-34Q-17-29 0-42Q18-29 40-34L37-21 14-15 0-3-14-15-37-21Z",gilt)+
  path("M-36-31L-16-32-7-35-12-25-31-26M36-31L16-32 7-35 12-25 31-26",shade)+
  gem(0,-24,1.44,"#ff1f41")+
  body("M0-2Q-26 28-13 41Q0 54 13 41Q26 28 0-2Z",tint)+
  path("M-8 19Q-19 36-5 40L1 39Q-12 35-8 19Z",shine)+
  star(-6,20,.64)+star(32,-25,1)+star(-32,27,.52,"#ff8569");

const sanctum =
  mirror(
    body("M11-3Q29-1 47-27Q52-17 40-7L49-10Q49 0 36 5L46 4Q41 14 25 16L34 19Q29 24 19 24L11 17Z",ivory)+
    path("M16 4Q41-20 45-20Q38-4 16 4M19 8L44-5 31 6ZM21 13L36 8 30 13Z","#70b9cb")
  )+
  `<ellipse cx="0" cy="-35" rx="24" ry="8" fill="none" stroke="${ink}" stroke-width="7"/>
    <ellipse cx="0" cy="-35" rx="24" ry="8" fill="none" stroke="${goldEdge}" stroke-width="4"/>`+
  body("M0-27Q10-17 31-15L28 14Q25 32 0 45Q-25 32-28 14L-31-15Q-10-17 0-27Z",gilt)+
  path("M0-20Q9-12 25-10L22 13Q20 26 0 38Q-19 27-22 13L-25-10Q-8-12 0-20Z",shade,shine,1.8)+
  path("M0-17Q11-10 23-8L20 14 0 34Z",tint)+
  path("M0-18L7-3 18 2 7 9 0 29-6 10-17 2-7-2Z",gilt,"#124252",1.4)+
  gem(0,3,1.21,"#8dfff7")+star(0,-34,1.2)+star(32,15,.74);

const lens =
  pose(0,0,-16,1,
    orbit(3,
      line("M-25-35Q-9-52 19-42",goldEdge,2.8)+
      gem(0,-45,.76,"#e398ff")
    )+
    body("M0-38L30-19 37 9 0 44-37 9-30-19Z",tint)+
    path("M0-36L-19-5-34 8-28-18ZM0 42L-17-5 20-5Z",shade)+
    path("M0-36L18-5-18-5Z",ivory)+
    path("M28-18L17-5 33 8ZM0 41L19-4 35 8Z","#58cffe")+
    path("M-34 9L-18-5 0 42Z","#ff85cd")+
    path("M-16-3L0 31 14-3 0 8Z","#7950d9")+
    line("M0-36L18-5 0 42-18-5ZM-27-17L-18-5H18L28-17M-35 9L-18-5M18-5L35 9",shine,1.8)+
    star(0,0,1.72)+star(-25,-14,.8)
  )+
  star(38,-12,1.11)+star(-40,23,.67);

// The bright and dark stops are paired for specular metal and cut facets.
const boons = {
  fury:[pose(0,0,0,.96,fury), "#ff8140", "#bc2033"],
  tempo:[pose(0,1,0,.92,tempo), "#98f5ff", "#1871ab"],
  well:[well, "#73fff7", "#0d639a"],
  heart:[heart, "#ff6f90", "#bd0738"],
  gale:[pose(1,-1,0,.9,gale), "#7ef8ed", "#106558"],
  hourglass:[hourglass, "#ffe79b", "#5d33aa"],
  twin:[twin, "#99cdfd", "#6245d7"],
  bolt:[pose(-1,1,0,.91,bolt), "#e7aaff", "#7024de"],
  cinder:[pose(0,1,0,.92,cinder), "#ff9938", "#9f1132"],
  siphon:[pose(0,1,0,.96,siphon), "#ff5261", "#aa0033"],
  sanctum:[pose(0,1,0,.94,sanctum), "#abfff6", "#2871a2"],
  lens:[lens, "#fac6ff", "#8626ec"],
} as const;

export type BoonId = keyof typeof boons;

export function boonIcon(id:BoonId):Illustration {
  const [shape,bright,dark]=boons[id];
  return icon(112,112,`<defs>${gold}
    ${glow("aura",bright)}
    ${linear("color",[shine,bright,dark,bright])}
    ${linear("shade",[dark,"#151431",dark])}
    ${linear("ivory",["#fffde1","#d4fbff","#7cafd5","#f4f7c7"],true)}
    ${linear("fire",["#ff373c","#ff762c","#ffbe2c","#f63026","#a91348"])}
  </defs>
  <circle r="55" fill="url(#aura)" opacity=".68"/>
  <g stroke-linejoin="round" stroke-linecap="round">${shape}</g>`);
}
