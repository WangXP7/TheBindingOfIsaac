import { gem, icon, mirror, type Illustration } from "../vector";
import { paint, g, p, l, oval, star, inks, ink, silk, hair, plate, skin, gilt, type HeroId, type Colors } from "./palette";
import { boots, mantle, regalia, textiles, weapon } from "./embroidery";

function face(id: HeroId, c: Colors) {
  const king = id === "storm";
  const cheeks = king ? "M-15-19L16-20 14-5 10 0 4 3-5 3-13-2Z" :
    "M-15-21L16-20 14-8Q11 0 1 2Q-10 0-13-7Z";
  const eye = king ? "M2-11L12-13Q11-6 5-7Z" : "M2.3-10Q6-15 12-12L10-7Q5-4 3-7Z";
  return p(cheeks, skin, ink, 2.5) + p("M-14-19L15-18 11-13 2-14-11-11Z", c.skin[2]) +
    mirror(
      p(eye, "#fff9ef") +
      oval(6.6, -9.8, king ? 2.8 : 3, king ? 2.8 : 3.7, "url(#iris)") +
      oval(6.5, -10, 1.35, 1.8, ink) +
      p(king ? "M1-13L14-16 12-12 3-10Z" : "M2-9Q3-14 9-14L14-15 12-10Q8-14 2-9", ink) +
      oval(5.5, -11, .98, .98, "#fff") +
      p(king ? "M1-14L11-18 2-15Z" : "M3-14L11-17 6-16Z", c.hair[4]) +
      p(id === "bloom" ? "M9-6L12-8 10-4 7-5Z" : "M10-7L12-7 10-5Z", c.cloth[2])
    ) +
    l(king ? "M-3-2L3-2" : "M-1-2Q1-1 3-2", c.skin[3], 1) +
    (king ? p("M-14-7L-7-2-3 0 4 0 12-6 15-10 13-1 1 6-10 2Z", c.hair[4]) : "");
}

function hood(c: Colors, back: boolean, flutter: number) {
  return p("M-18 1Q-30-10-20-24L-16-27-17-30Q-4-36 1-37Q18-32 23-19Q28-4 14 2Z", silk, ink, 2.6) +
    p("M-22-10Q-18-28 1-35L15-28Q1-31-6-23L-4-27Q-15-22-22-10Z", c.cloth[0]) +
    (back ? p("M-20-12Q-12-1 1-4L-8-7Q9-9 18-21Q19-11 11-7L20-10Q15-4 8 0L-13 0Z", c.cloth[3]) +
      l("M-13-27L0-33 12-27", c.metal[1], 1.4) + star(0,-22, .7, c.metal[1])
      : p("M-16-1Q-24-16 1-29Q26-16 16-1L0 3Z", ink, c.metal[1], 1.9) + face("ember", c) +
        p("M-16-3Q-23-18 1-27Q16-23 17-15L15 0 12-11 5-19Q5-15 0-12L0-17-9-12-7-16-13-13Z", hair, ink, 1.2) +
        p("M-11-16L0-24 10-21 4-21 3-18 1-21Z", c.hair[0]) +
        mirror(p("M14-14Q19-10 16 3L19 7 13 4 12-4Z", hair)) +
        gem(1,-28,.44,c.glow)) +
    g(`rotate(${flutter * 1.5} -18 -14)`,
      p("M-16-14Q-17-26-31-30L-28-20-32-21-25-12Z", gilt, ink, 1.8) +
      p("M-19-15L-27-25-23-16Z", c.cloth[2]) + gem(-19,-13,.47,c.eye));
}

function ice(c: Colors, back: boolean, flutter: number) {
  return p("M-21 3Q-26-23-13-29Q0-37 16-28Q25-20 20-2L24 10 16 6 13 7 10-5-11-4-14 7-17 4-21 13Z", hair, ink, 2.4) +
    mirror(p("M16-7Q17 2 20 7L16 4 15 1Z",c.hair[2]))+
    mirror(p("M10-15L28-20Q22-7 13-6Z", skin, ink, 1.8) +
      p("M15-12L24-17 20-11Z", c.skin[2]) + gem(19,-6,.45,c.glow)) +
    (back ? p("M-20-10Q-3-5 9-24L5-15 18-22Q13-7 6-4L16-10 13 3-5 11-1 4-14 4Z", c.hair[2]) +
      g(`rotate(${-flutter * 3} 0 -6)`, p("M-9-6Q0 0 9-6Q10 5 6 8L9 7 4 18 1 26-6 18-8 8-5 10Z", hair, ink, 1.8) +
        p("M-6-1L4 5 8 0 1 10 5 9-2 15 3 21-3 19-6 9 0 10Z", c.hair[0])) + gem(0,-5,.72,c.glow)
      : face("frost", c) +
        p("M-18-5Q-26-28 1-31Q20-32 18-13L15-6 11-16 5-20Q-2-12-10-12L-6-17-13-13-15 3Z", hair, ink, 1.3) +
        p("M-17-15Q-15-29 4-29L-2-26 3-26-4-21-10-18-6-23Z", "#ffffff") +
        mirror(p("M14-15Q13-6 13 8L17 12 16 5 21 10Q16-2 19-12Z", hair, c.hair[3], 1))) +
    mirror(p("M14-20L22-34 23-27 33-33 27-22 31-24 24-16 16-14Z", silk, ink, 1.8) +
      p("M16-18L21-28 21-22 29-28 23-20Z", c.light) +
      l("M2-20L15-24 19-19", c.metal[1], 1.5)) +
    p("M-11-27L-4-25 0-36 5-25 11-27 0-16Z", gilt, ink, 1.4) +
    gem(0,-25,.62,c.glow);
}

function tempest(c: Colors, back: boolean) {
  return p("M-19 2Q-26-9-21-21L-25-31-14-27-15-35-7-32 4-37 17-29 23-21 20 3Z", hair, ink, 2.6) +
    (back ? p("M-17-9L0-18 17-9 0 4Z", plate, ink) +
      mirror(p("M0 2L17-8 9 2 1 6Z", gilt)) + gem(0,-9,.7,c.glow) :
      face("storm", c) + p("M-16-16L-9-23 13-26 16-13 9-18-4-18 1-15-9-15-12-10Z", hair) +
      p("M-11-21L1-31 0-26 12-30 4-24Z", c.hair[1])) +
    mirror(p("M14-8L12-24 17-29 24-25 30-36 31-23 21-13 21 0 14-3Z", gilt, ink, 2.2) +
      p("M18-21L24-19 29-28 23-24 18-27Z", c.cloth[3]) +
      p("M15-18L22-18 21-8 16-4 19-13Z", plate) +
      p("M1-20L12-27 17-25 15-19 6-16Z", gilt, ink, 1.5)) +
    p("M0-36L7-25 0-13-7-25Z", gilt, ink, 1.8) + gem(0,-25,.64,c.glow);
}

function spring(c: Colors, back: boolean, flutter: number) {
  return p("M-21 5Q-26-16-15-27L-18-32-7-30Q8-36 19-23Q22-14 17-8L23 10 13 2 11-6-10-4-14 4Z", hair, ink, 2.4) +
    mirror(g(`rotate(${flutter * 1.5} 14 -4)`,p("M14-8Q26-10 24 3L27 8Q16 11 15 3L10 1Z", hair, ink, 1.6)) +
      p("M11-7L28-17Q26-6 15-4Z", skin, ink, 1.9) +
      p("M13-13L15-26 22-38 22-28 29-32 26-27 31-24 23-23Z", gilt, ink, 1.9) +
      p("M19-20Q22-24 32-21L25-17Z", c.hair[1], c.cloth[4], 1.2)) +
    (back ? p("M-18-9Q5-18 9-24L6-16 17-20Q12-7 17 0L8-3 2 10 0 5-10 8-7 3-19 0Z", hair) +
      p("M-12-7Q5-17 3-21L5-11 11-12 3-4 1 2-3-3Z", c.hair[1]) :
      face("bloom", c) +
      p("M-16-7Q-20-21-10-25Q2-35 16-20L16-10Q6-15 4-20Q0-13-9-13L-6-16-13-14Z", hair, ink, 1.2) +
      p("M-14-17Q-9-25 4-27L1-23-7-19-5-22Z", c.hair[0])) +
    mirror(p("M2-24Q14-32 18-25L13-23 22-25 17-18 10-19Z", silk, c.cloth[4], 1.3) +
      gem(17,-12,.4,"#ff9fac") + gem(20,-6,.34,c.light)) +
    p("M-8-25L-3-26Q-5-33 0-36L4-27 11-30Q10-21 0-20Z", "#ff9c93", ink, 1.6) +
    gem(0,-22,.5,c.metal[1]);
}


// Orthogonal to the vertical hair gradients: the light always catches one
// plane while the adjacent lock turns away from it.
function detail(id:HeroId,c:Colors,back:boolean,flutter:number) {
  switch(id) {
    case "ember":
      return (back ?
        p("M-17-20Q-7-30 0-31Q12-26 19-16L12-9 5-11 0-5-5-11-12-10Z", "url(#brocade)",c.cloth[3],1.15)+
        mirror(p("M0-9Q10-17 9-24L14-21Q13-14 0-9Z",c.cloth[1])+
          p("M1-14L5-22 6-17 11-19 6-14Z",gilt))+
        p("M-3-19L0-28 3-19 0-13Z",c.metal[1])+star(0,-18,.53)+
        l("M-17-10Q-9-6-3-7M4-4L13-8",c.cloth[2],1.36) :
        p("M-12-17L-5-23-8-18-3-20-10-14Z",c.hair[0])+
        p("M6-22Q15-19 16-9L12-17Z",c.hair[1])+
        l("M-17-14L-15-19-6-24M6-25L12-21",c.metal[0],1.13)+
        p("M12-8L16-4 15 3 18 6 14 4Z",c.hair[1]))+
        p("M3-35Q15-33 21-22L16-26 16-23Z",c.cloth[1])+
        g(`rotate(${flutter*1.5} -18 -14)`,
          p("M-22-17L-29-28-24-24-21-21Z",c.metal[0])+
          l("M-29-19L-25-14-22-14",c.metal[1],1.15));
    case "frost":
      return (back ?
        mirror(p("M4-15Q13-22 17-18L11-13 15-13 7-8 3-9 7-12Z",c.hair[1])+
          l("M7-8L13-11 15-14",c.hair[3],1.05))+
        g(`rotate(${-flutter*3} 0 -6)`,
          p("M-5-1L4 4 1 7-7 3ZM-5 8L1 12-1 16-5 12Z",c.hair[1])+
          p("M6 1L1 7 6 6ZM-1 11L5 9 2 13Z",c.hair[3])+
          p("M-4 15L3 16 2 19-3 19Z",gilt,ink,.95)+
          p("M-3 19L2 19 0 25-4 22Z",c.hair[1])) :
        p("M-17-16L-8-26-10-21 1-26-5-18-10-16-8-20Z",c.hair[1])+
        p("M6-19L11-22 17-17 13-18 14-12Z",c.hair[2])+
        mirror(p("M15-7Q17 1 19 6L16 4 15 7 14 1Z",c.hair[1])))+
        mirror(p("M16-17L21-28 21-21 29-28 24-21 27-21 20-17Z",c.light)+
          p("M16-16L24-19 21-16Z",c.metal[2]))+
        star(1,-29,.37);
    case "storm":
      return (back ?
        p("M-17-22L-14-12-4-16 0-12 4-16 13-14 17-20 11-16 0-18-11-16Z",c.hair[2])+
        mirror(p("M1-1L14-10 14-6 7 0 3 1Z",c.steel[1])+
          l("M4-13L11-10",c.metal[0],1.2)) :
        p("M-11-5L-4-2 1 0 11-4 7 1 4 0 0 4-2 1-5 2Z",c.hair[3])+
        l("M-9-4L-6-1M6 0L10-4",c.hair[2],1.15)+
        p("M-4-17L-10-16-6-19 7-20 4-17 2-18 1-16Z",c.hair[2]))+
        mirror(p("M16-26L22-23 28-28 23-20 17-22Z",c.metal[0])+
          p("M14-19L21-17 18-12Z",c.steel[0])+
          p("M17-10L21-15 19-6 16-4Z",c.steel[2])+
          l("M5-21L12-25 15-24",c.metal[0],1.05))+
        p("M-17-30L-12-27-13-32-3-29-7-26-13-25Z",c.hair[1])+
        star(1,-30,.36);
    case "bloom":
      return (back ?
        mirror(p("M2-16Q11-20 15-16L9-14 15-15 7-9 13-10 8-4 2-2 1-6Z",hair,c.hair[3],1.2)+
          p("M3-11L10-15 7-11 10-12 4-7Z",c.hair[0]))+
        g(`rotate(${flutter*3} 0 -4)`,
          p("M-9-3L-4-9 0-5 5-9 10-4 6-1 8 2 1 1-5 4Z","#ff8f88",ink,1.25)+
          p("M-7-3L-3-6 0-2 5-6 7-3 0 0Z","#ffe1af")+
          gem(0,-3,.39,c.light)+p("M-4 2L0 4 4 1 0 9Z",c.hair[1])) :
        p("M-16-18L-12-22-7-24-10-20-4-21-8-17Z",c.hair[1])+
        p("M4-19L8-21 14-18 10-18 14-14Z",c.hair[1]))+
        mirror(p("M13-25L17-22 12-21 17-20 10-20 7-25Z",c.cloth[1])+
          p("M22-26L24-29 22-23 18-20Z",c.metal[0])+
          p("M23-20L29-21 24-19Z",c.light)+
          p("M17-3Q22-2 23 4L19 1 19 5 16 3Z",c.hair[1]))+
        p("M-4-25L-1-25 0-32 2-25 7-27 3-23Z","#ffe0b0");
  }
}

const heads = { ember: hood, frost: ice, storm: tempest, bloom: spring };
export function heroSprite(id: HeroId, frame: number, back = false): Illustration {
  const index = frame & 3;
  const stride = [0, 4, 0, -4][index] * (back ? -1 : 1);
  const flutter = [3, 1, -3, -1][index];
  const c = paint[id];
  const feet = boots(id,c,stride,back);
  const body = mantle(id,c,stride,flutter) + regalia(id,c,back,stride);
  const head = heads[id](c,back,flutter) + detail(id,c,back,flutter);
  const hand = weapon(id,c,stride,back,flutter);
  const embers = star(-31,-3+flutter,.39,c.light) + star(29,21-flutter,.39,c.light);
  return icon(84,84,inks(c) + textiles(c) + `<g stroke-linejoin="round" stroke-linecap="round">${feet}${
    g(`translate(0 ${index % 2 ? -2 : 0})`, body + head + hand + embers)
  }</g>`);
}
