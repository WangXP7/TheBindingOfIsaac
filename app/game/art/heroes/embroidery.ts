import { gem, linear, mirror } from "../vector";
import { p, l, g, star, oval, plate, silk, gilt, ink, halo, type Colors, type HeroId } from "./palette";

const edge = "url(#flute)";
const velvet = "url(#brocade)";
const fold = "url(#fold)";
const pearl = "#fffbe4";

// Edge light on turned metal, and a different weave on the lining of the
// cloak. These run across the figure, not along the existing vertical ramps.
export function textiles(c:Colors) {
  return `<defs>
    ${linear("flute",[c.metal[2],pearl,c.metal[1],c.metal[3],c.metal[1],pearl],true)}
    ${linear("brocade",[c.cloth[3],c.cloth[1],c.cloth[2],c.cloth[4],c.cloth[2]],true)}
    ${linear("fold",[c.steel[2],c.steel[0],c.steel[1],c.steel[3],c.steel[1]],true)}
  </defs>`;
}

function swallowtail(id:HeroId,c:Colors) {
  switch(id) {
    case "ember":
      return p("M-13 5Q-25 2-38-5L-33 6-39 11Q-25 17-12 10Z",velvet,ink,1.8)+
        p("M-33 0L-24 4-30 4-23 8-33 5ZM-34 9L-29 8-23 11Z",c.metal[1])+
        l("M-35 11Q-27 13-17 9",c.cloth[0],1.3);
    case "frost":
      return p("M-13 4Q-27-3-38-1L-28 5-38 10-27 14-33 17Q-23 21-11 12Z",velvet,ink,1.8)+
        p("M-33 9L-24 6-17 9-28 11ZM-25 14L-15 11-22 15Z",c.light)+
        p("M-14 5L-30-13-34-14-37-23-29-20-27-14-12 1Z",gilt,ink,1.3)+
        p("M-35-20L-32-15-27-14Z",c.light);
    case "storm":
      return p("M-12 6Q-24 6-39-3L-36 7-31 11-36 16Q-20 20-13 13Z",velvet,ink,1.9)+
        p("M-35 2L-28 7-32 7-26 13-35 8Z",c.light)+
        l("M-32 15L-22 14",c.metal[1],1.6);
    case "bloom":
      return p("M-13 9Q-27-12-39-12Q-37 2-28 6L-37 7Q-26 23-13 9Z",silk,ink,1.7)+
        p("M-35-8L-28-2-30-2-23 5-32 0ZM-32 8L-23 9-29 12Z",c.light)+
        l("M-35-7Q-26 5-18 7M-29 11L-21 9",c.metal[0],1.1);
  }
}

export function mantle(id:HeroId,c:Colors,stride:number,flutter:number) {
  const slope = stride*.67;
  const skirt = id==="bloom" ?
    p("M-17 3Q-20 14-31 21Q-29 27-21 25L-24 31-14 29-6 24 0 31 10 25 20 30 17 23 27 24 17 5Z",silk,ink,2.1)+
    mirror(p("M11 16Q20 21 21 26L12 23 14 26 6 23Z",c.cloth[1])) :
    p(`M-12-3C-25 5-21 16-34 ${23+slope}L-21 ${24+slope}-27 ${31+slope*.7}-6 27 0 30 25 26 16 9 15-1Z`,velvet,ink,2.2)+
    p(`M-15 6Q-21 17-31 ${22+slope}L-21 20-17 12-20 24-10 19Z`,c.cloth[1])+
    p(`M-28 ${22+slope}L-19 16-21 21-16 19-21 ${23+slope}Z`,c.metal[1])+
    l(`M-22 ${28+slope*.7}L-10 23M12 22L22 24`,c.metal[1],1.2);
  return skirt + g(`rotate(${flutter*2} -14 7) translate(0 ${slope*.6})`,swallowtail(id,c));
}

function shoulder(id:HeroId,c:Colors) {
  const arm=p("M9 2L18-1 22 6 20 16 11 14Z",plate,ink,1.8);
  switch(id) {
    case "ember": return arm+
      p("M10 4L15-1 21 0 24 8 17 11Z",gilt,ink,1.5)+
      p("M13 4L17 2 20 3 21 7 17 8Z",fold)+
      p("M13 4L16 0 20 1 16 2Z",pearl);
    case "frost": return arm+
      p("M9 5L16 0 25 1 19 7 22 7 15 13Z",fold,ink,1.4)+
      p("M11 6L18 2 23 2 16 6 17 9Z",c.metal[0]);
    case "storm": return arm+
      p("M10 3L17-6 25-3 29-6 28 1 33 4 26 6 29 13 19 10 13 14Z",gilt,ink,1.75)+
      p("M12 4L18-3 26 0 25 5 19 10Z",fold,ink,1.1)+
      p("M16 3L19-1 24 0 20 2 19 7Z",c.steel[0])+
      p("M17 8L25 4 23 8 27 11 19 10Z",c.metal[3])+
      l("M19-4L24-2M12 4L18 10",pearl,1.1);
    case "bloom": return arm+
      p("M10 2Q22-2 26 4L21 6 23 10 17 9 15 13Z",velvet,ink,1.4)+
      p("M15 2L22 4 17 5 19 8 14 6Z",c.cloth[0]);
  }
}

function tabard(id:HeroId,c:Colors) {
  switch(id) {
    case "ember":
      return p("M-12 5L0 10 12 5 11 13 16 22 6 20 0 27-9 21-15 23-11 14Z",plate,ink,1.9)+
        mirror(p("M1 11L11 6 10 10 3 14 1 18Z",edge)+
          p("M7 14L10 13 13 20 8 18Z",c.steel[1]))+
        p("M-10 15L0 17 10 14 9 18 5 20 0 26-6 20-10 18Z",velvet,ink,1.1)+
        l("M-9 16L0 19 9 16",c.metal[0],1.25)+gem(0,20,.32,c.glow);
    case "frost":
      return p("M-12 2L12 4 10 15 14 20 6 21 1 27-5 23-13 23-10 14Z",velvet,ink,2)+
        p("M-10 7L-3 3 13 18 7 20Z",fold,ink,1.1)+
        p("M11 6L-7 18-11 16 6 5Z",edge,ink,1.1)+
        p("M-8 18L3 14 9 17-2 26-1 21-8 23Z",silk,ink,1)+
        l("M-7 18L3 16 8 18",c.metal[0],1.5)+
        p("M-1 18L3 18 0 23Z",pearl);
    case "storm":
      return p("M-15 0H15L13 13 17 22 9 25 0 27-10 24-17 21-13 11Z",fold,ink,2.3)+
        mirror(p("M0 12L14 4 11 12 5 14 0 19Z",gilt,ink,1.25)+
          p("M5 16L11 13 14 19 10 20 9 17 2 19Z",c.steel[3])+
          p("M8 18L11 17 15 22 9 23Z",edge))+
        p("M-10 18H10L7 23 0 27-8 23Z",velvet,ink,1.4)+
        l("M-8 20H8",c.metal[1],1.7)+gem(0,20,.43,c.glow);
    case "bloom":
      return p("M-12 3H12L10 11 17 21 11 21 10 25 6 23 0 29-7 23-12 25-12 20-18 20-10 10Z",velvet,ink,2)+
        mirror(p("M2 13Q9 13 13 21L7 18 8 22 2 18Z",c.cloth[1])+
          l("M8 7L0 14 9 13",c.metal[0],1.4))+
        p("M0 13Q10 19 0 27Q-10 19 0 13Z",silk,ink,1.3)+
        p("M0 15L3 19 0 25Z",c.light)+gem(0,15,.32,"#ff80a7");
  }
}

function heraldry(id:HeroId,c:Colors) {
  const crest = {
    ember: p("M0 21C-10 18-6 13-5 11L-3 15 1 8 3 14 5 11Q9 18 0 21Z",gilt)+
      p("M0 20Q-3 18 0 14Q3 19 0 20",c.light),
    frost: mirror(p("M8 11L14 9 12 16 8 19Z",c.metal[0])),
    storm: p("M0 10L6 10 2 15 6 14-3 23-1 17-6 18Z",edge)+
      l("M-4 11L-8 16-6 19M8 12L9 15",c.cloth[0],1.2),
    bloom: mirror(p("M0 18Q3 11 9 13Q8 18 0 18Z",c.cloth[1]))+
      p("M0 13Q6 17 0 22Q-6 17 0 13Z","#ffad86")+star(0,17,.47),
  };
  return p("M-13 3Q0 0 13 3L11 12 17 23 9 22 0 28-9 22-17 23-11 12Z",velvet,ink,2)+
    mirror(p("M8 8L14 21 9 18 4 23 7 17Z",c.cloth[2]))+
    l("M-13 20L-9 20 0 25 9 20 13 20",c.metal[1],1.25)+crest[id];
}

function neckline(id:HeroId,c:Colors,back:boolean) {
  const collar=id==="frost" ?
    p("M-17-1L-11 2-8 0-1 3 7 1 9 3 18-1 14 7 9 6 4 10-2 8-9 10-12 6-15 7Z",fold,ink,1.55)+
    p("M-12 2L-8 5 1 3 10 5 13 1 10 7 1 6-4 8-10 6Z",c.metal[0]) :
    p("M-16-1Q-1 6 16-1L14 6 4 9 0 12-13 6Z",silk,ink,1.8)+
    p("M-12 3Q-1 8 13 2L10 5 0 8Z",c.cloth[0]);
  return collar + (back ? "" :
    id==="bloom" ?
      mirror(p("M1 8Q5 3 9 5Q7 10 1 8Z","#ff9f93",ink,.84))+gem(0,7,.46,c.light):
    id==="storm" ?
      p("M-8 4L0 8 8 4 5 10 0 13-6 10Z",gilt,ink,1.3)+gem(0,9,.46,c.glow) :
    gem(0,8,.48,c.light));
}

export function regalia(id:HeroId,c:Colors,back:boolean,stride:number) {
  const pauldrons=mirror(shoulder(id,c));
  const sword = id!=="ember" ? "" :
    p("M-5-8L-8-7-7-2-10 0-5 5-3 9 3 10 5 6 2 4Z",gilt,ink,1.45)+
    p("M-6 0L-18 9-20 16-3 5Z",fold,ink,1.6)+
    p("M-6 1L-16 10-19 15-4 4Z",pearl)+
    p("M-5 4L-17 14-5 8Z",c.glow)+
    l("M-9-1L-1 7",c.metal[1],2)+star(-14,9,.43);
  const fist = p("M-5-3L-1-6 5-3 4 4-2 5-5 2Z",plate,ink,1.8)+
    p("M-4-2L0-4 4-2 1 1 0-1-3 1Z",id==="bloom"?silk:edge);
  const glove=g(`translate(${-17+stride*.35} ${13+stride*.53})`,sword+fist);
  return (back ? pauldrons+heraldry(id,c) : tabard(id,c)+pauldrons)+glove+neckline(id,c,back);
}

export function boots(id:HeroId,c:Colors,stride:number,back:boolean) {
  return [-1,1].map(side=>g(`scale(${side} 1) translate(1 ${stride*side}) rotate(${-stride*2.4*side} 7 20)`,
    p("M1 14H12L13 27 17 31 16 34H2L3 30Z",plate,ink,2.2)+
    p("M2 21L13 19 13 24 7 27 3 24Z",id==="storm"?gilt:silk)+
    p(back?"M3 29L11 26 14 30 3 32Z":"M4 29L12 26 15 31 10 30 5 33Z",fold)+
    l(back?"M3 31L13 30":"M4 28L10 26 14 29",c.metal[1],1.28)
  )).join("");
}

// Keep the lantern pivot and the other weapon grips independent of head bob.
// Reflections live on broad facets, not outlines that disappear at 1×.
export function weapon(id:HeroId,c:Colors,stride:number,back:boolean,flutter:number) {
  switch(id) {
    case "ember":
      return g(`translate(23 ${18-stride*.45}) rotate(${stride*2+flutter})`,
        oval(0,0,18,18,halo,.84)+
        l("M-6-6Q-5-24 2-16Q7-14 6-7",ink,3.7)+
        l("M-6-6Q-5-24 2-16Q7-14 6-7",c.metal[1],1.9)+
        p("M-10-6L-3-12 0-15 3-12 10-6 8 7 3 10 0 14-3 10-8 7Z",edge,ink,1.8)+
        p("M-8-5L0-10 8-5 6 6 0 9-6 6Z","#8a2b1d")+
        p("M-6-4L0-6 6-4 4 6 0 8-4 6Z","#ffbb2e")+
        p(`M-3 3Q-4-2 ${flutter} -6Q4 0 3 4L0 6Z`,"#fffed6")+
        mirror(l("M2-6L5-4 4 6",c.metal[0],1.15))+
        l("M-8-6H8M-7 7H7",c.metal[2],1.45)+
        oval(0,1,15,15,halo,.46)+star(3,0,.57)+gem(0,11,.32,c.eye));
    case "frost":
      return g(`translate(0 ${stride*-.36}) rotate(${-flutter*.8} 27 12)`,
        l("M23-11L16 12 22 33",c.metal[1],1.28)+
        p("M21-13L29-9 33 0 32 6 39 11 33 16 32 23 22 34 22 28 27 20 27 4 24-4Z",fold,ink,1.85)+
        p("M24-9L30-3 30 1 26-3ZM31 16L29 24 23 31 27 21Z",c.light)+
        p("M25 3L36 0 33 8 31 11 33 15 36 21 26 17Z",velvet,ink,1.15)+
        p("M12 10L17 8 21 10H31L33 7 40 11 33 16 31 13H19L13 15 15 12Z",c.light,ink,1.2)+
        gem(28,11,.62,c.glow)+star(34,10,.51));
    case "storm":
      return g(`translate(23 14) scale(.94) rotate(${14-stride*1.5})`,
        p("M-3-6H3V22H-3Z",edge,ink,1.8)+
        p("M-5 19L4 18 4 22-1 25-5 23Z",gilt,ink,1.4)+
        p("M-14-10L-9-14 0-11 10-14 15-10 15 9 9 12 0 9-10 12-14 9Z",fold,ink,2)+
        mirror(p("M6-12L10-12 13-9 12 8 7 10 9 2Z",edge)+
          p("M10-11L13-9 12-2 10-7Z",c.metal[0]))+
        p("M-9-5L-4-7 0-13 8-6 9 3 0 10-8 5Z",velvet,ink,1.4)+
        p("M2-10L-6 1 0 0-2 8 6-3 1-3Z",c.light)+
        star(8,-9,.58)+star(-5,2,.35));
    case "bloom":
      return g(`translate(26 7) rotate(${10-stride})`,
        p("M-1 29Q-8 19-1 12Q2 8-6-3L3-4Q8 4 1 16L2 29Z",edge,ink,1.8)+
        p("M1 5Q-12 3-11-11L-6-7-1-16 5-8 11-11Q13-2 1 5Z",silk,ink,1.9)+
        p("M-9-7L-5-4-2 2-7-2ZM4-4L10-9 6-1Z",c.light)+
        oval(0,-6,13,13,halo)+
        mirror(p("M0-6Q5-13 8-7Q6-1 0-5Z",back?c.metal[1]:"#ffac94",ink,.9))+
        gem(0,-5,.78,c.light)+
        p("M0 15Q4 7 10 10L7 14Z",c.cloth[1],ink,1.2)+
        star(4,-9+flutter*.53,.59)+star(5,10,.35));
  }
}
