import { gem, icon, mirror, type Illustration } from "../vector";
import { paint, g, p, l, oval, star, inks, ink, silk, hair, plate, skin, gilt, halo, type HeroId, type Colors } from "./palette";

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
  return p("M-21 3Q-26-23-13-29Q0-37 16-28Q25-20 20-2L24 12 14 6-12 6-21 13Z", hair, ink, 2.4) +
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
  return p("M-21 5Q-26-16-15-27L-18-32-7-30Q8-36 19-23Q22-14 17-8L23 10 10 4-9 10Z", hair, ink, 2.4) +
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

// At combat scale, broad weapon shapes read more clearly than their filigree.
function weapon(id: HeroId, c: Colors, stride: number) {
  switch (id) {
    case "ember":
      return g(`translate(23 ${18 - stride * .45}) rotate(${stride * 2})`,
        oval(0,0,18,18,halo) +
        l("M-5-6Q-6-22 0-16Q7-14 5-7",c.metal[1],2) +
        p("M-9-6L0-13 9-6 7 8 0 12-7 8Z", gilt, ink, 1.7) +
        p("M-5-4L0-8 5-4 4 6 0 8-4 6Z", "#ffea5e") + p("M-3 4L2-7 3 3 0 6Z","#fff") +
        l("M-8-6H8M-6 7H6",c.metal[2],1.4) + oval(0,1,15,15,halo,.46) + star(2,1,.76));
    case "frost":
      return p("M22-4L27 13 21 33Q33 26 32 14L39 10 32 6Q33-2 23-13Z", silk, ink, 1.9) +
        l("M22-6L17 12 21 32M29 8L31 13 26 24",c.light,1.6) +
        p("M13 13L31 10 35 7 40 10 34 15 32 13Z", "#dfffff", ink, .8) + gem(28,12,.5,c.glow);
    case "storm":
      return g(`translate(23 14) scale(.94) rotate(${14 - stride * 1.5})`,
        p("M-3-4H3V21H-3Z", gilt, ink, 1.9) +
        p("M-13-10L-8-13 0-10 9-13 14-9 13 8 8 11 0 7-9 11-13 8Z",plate,ink,2) +
        mirror(p("M6-11L10-11 12-8 11 8 6 9 9 2Z",gilt)) +
        p("M-9-5L-3-6 1-12 8-6 9 2 0 9-7 5Z",silk,ink,1.5) +
        p("M2-10L-6 1 0 0-2 8 6-3 1-3Z",c.light));
    case "bloom":
      return g(`translate(26 7) rotate(${10 - stride})`,
        p("M-1 29Q-8 19-1 12Q2 8-6-3L3-4Q8 4 1 16L2 29Z",gilt,ink,1.8) +
        p("M1 5Q-11 2-10-11L-4-6-1-15 5-7 11-11Q13-2 1 5Z",silk,ink,1.9) +
        oval(0,-6,13,13,halo) + gem(0,-5,.78,c.light) +
        p("M0 15Q4 7 10 10L7 14Z",c.cloth[1],ink,1.2) + star(4,-9,.56));
  }
}

function mantle(id: HeroId, c: Colors, stride: number) {
  const tail = stride * .82;
  const flare = id==="storm" ? 1.01 : 1;
  return g(`scale(${flare} 1)`,
    p(`M-13-2C-25 5-22 ${17 + tail}-34 ${24 + tail}L-21 25-26 30-7 26 0 29 23 25 15 11 16 1Z`, silk, ink, 2.4) +
    p(`M-16 3Q-21 18-30 ${22 + tail}L-17 20-21 28-11 21Z`,c.cloth[2]) +
    l(`M-30 ${23 + tail}Q-17 20-13 14M-21 27L-9 22`,c.metal[1],1.3) +
    p(`M-11 3Q-25 7-37 ${1 + tail}L-31 ${9 + tail}-38 ${13 + tail}Q-21 ${18 + tail}-11 8Z`,silk,ink,2) +
    l(`M-34 ${5 + tail}Q-22 ${11 + tail}-12 7`,c.cloth[0],1.4)) +
    (id==="frost" ? g(`rotate(${-10 + stride * 2} -21 6)`,
      p("M-18 1L-25-8-29-8-31-18-25-16-12 3ZM-16 1L-23-11-23-19-19-11Z",gilt,ink,1.4)) :
    id==="bloom" ? g(`rotate(${stride * 1.5} -20 7)`,
      p("M-11 8Q-35-12-38-10Q-35 2-30 5L-37 7Q-27 17-11 8Z",silk,ink,1.6) +
      l("M-34-6L-29 1-17 7M-31 8L-17 8",c.light,1.5)) : "");
}

function boots(id: HeroId, stride: number) {
  return [-1,1].map(side => g(`scale(${side} 1) translate(1 ${stride * side}) rotate(${-stride * 2.4 * side} 7 20)`,
    p("M1 14H12L13 27 17 31 16 34H2L3 30Z",plate,ink,2.3) +
    p("M2 21L13 19 13 23 7 26 3 24Z",id==="storm"?gilt:silk) +
    l("M3 21L13 20M7 31L12 29", id==="frost"?"#c7fcff":"#ffdb8a",1.5)
  )).join("");
}

function regalia(id: HeroId, c: Colors, back: boolean, stride: number) {
  const armor = p("M-12 2L1-1 14 1 12 14 16 21 4 23 0 26-13 21-10 15Z", back?silk:plate,ink,2.5) +
    (back ? p("M-9 9Q-2 17-10 20L0 24 10 20Q3 16 9 9Z",c.cloth[3]) +
        star(0,15,1.1,c.metal[1]) + l("M-12 20L0 24 13 20",c.metal[1],1.2)
      : p("M-10 6L0 11 10 6 9 14 0 19-9 14Z",gilt,ink,1.6) +
        p("M-8 11L0 15 8 11 7 15 0 20-7 15Z",plate) +
        p("M-10 17L0 20 10 17 12 20 0 24-11 20Z",silk,ink,1) +
        l("M-9 16L0 19 9 16",c.metal[1],1.3));
  const shoulders = mirror(
    p("M10 2L17-2 23 7 18 16 12 12Z",plate,ink,2) +
    p(id==="storm" ? "M8 4L19-5 29 1 25 10 28 14 12 9Z" : "M9 3L17 0 22 6 14 10Z", id==="bloom"?silk:gilt,ink,1.6) +
    p(id==="storm" ? "M13 4L21-1 26 2 20 8Z" : "M12 4L17 2 18 5 15 8Z",plate)
  );
  const clasp = p("M-17 0Q0 7 17 0L13 7 0 11-15 7Z",silk,ink,2) +
    l("M-13 3Q1 9 13 3",c.cloth[0],1.3) +
    gem(0,8,.49,c.light);
  const blade = id === "ember" ? g(`translate(${-18 + stride * .4} ${14 + stride * .55}) rotate(${stride * 2})`,
    p("M-4-4L2 4 5 6 3 9-3 5-20 16-16 9-6 1-9-5-6-6Z",gilt,ink,1.8) +
    p("M-6 1L-17 10-20 16-4 4Z","#ffffdc",ink,.9) +
    p("M-4 4L-19 15-6 10Z",c.glow)) : "";
  return (back ? shoulders + armor : armor + shoulders) + blade +
    g(`translate(${-17 + stride * .4} ${13 + stride * .55})`,
      p("M-5-3L0-6 5-3 4 4-2 5-5 2Z",plate,ink,1.8) + l("M-4-2L2-4",c.metal[1],1.6)) + clasp;
}

const heads = { ember: hood, frost: ice, storm: tempest, bloom: spring };
export function heroSprite(id: HeroId, frame: number, back = false): Illustration {
  const index = frame & 3;
  const stride = [0, 4, 0, -4][index] * (back ? -1 : 1);
  const flutter = [3, 1, -3, -1][index];
  const c = paint[id];
  const feet = boots(id, stride);
  const body = mantle(id,c,stride) + regalia(id,c,back,stride);
  const head = heads[id](c,back,flutter);
  const hand = weapon(id,c,stride);
  const embers = star(-31,-3+flutter,.39,c.light) + star(29,21-flutter,.39,c.light);
  return icon(84,84,inks(c) + `<g stroke-linejoin="round" stroke-linecap="round">${feet}${
    g(`translate(0 ${index % 2 ? -2 : 0})`, body + head + hand + embers)
  }</g>`);
}
