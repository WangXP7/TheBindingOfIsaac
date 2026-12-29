import { glow, icon, linear, mirror, orbit, repeat, type Illustration } from "./vector";

const night="#0a0e17", brass="url(#brass)", stone="url(#stone)", glaze="url(#glaze)", edge="url(#edge)";
const leaf="url(#leaf)", wood="url(#wood)", wear="url(#wear)";
const p=(d:string,fill:string,stroke="none",w=1)=>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const line=(d:string,c:string,w=1)=>p(d,"none",c,w);
const oval=(x:number,y:number,rx:number,ry:number,c:string,stroke="none",w=1)=>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const place=(x:number,y:number,angle:number,s:number,body:string)=>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
const slab=(d:string,c=stone,w=1.45)=>p(d,c,night,w)+p(d,wear);
const teeth=(d:string)=>line(d,"#0c0c17",2.2)+line(d,"#ffd18b",.66);

const palettes=[
  // stone: moonlit edge, face, penumbra, deep recess; trim; reflected light
  ["#83a3a7","#506979","#253944","#0b1921","#89c2c5","#4bb3bf"],
  ["#baa877","#777447","#403f2a","#1b1a17","#c4cf88","#a1b965"],
  ["#ccb9d1","#847a9e","#494056","#21182e","#f0cfeb","#d099ff"],
  ["#b89b84","#756468","#433636","#1b121c","#efb174","#ff7325"],
];

function definitions(t:number) {
  const [rim,face,mid,dark,glint,reflect]=palettes[t];
  let seed=171+t;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Hand-shaped slivers in a shared stipple tile; no filter rasterization.
  const grain=repeat(113,i=>{
    const x=(rand()*19).toFixed(2), y=(rand()*19).toFixed(2);
    return `<path transform="translate(${x} ${y}) rotate(${i*43%117})" fill="${i%2?"#070711":"#fffada"}" opacity="${i%3?".23":".47"}" d="${i%4?"M0 0 .3-.46 .94.45Z":"M0 .1 .56-.4 1.84-.24 .2.3Z"}"/>`;
  });
  return `<defs>
    ${linear("stone",[rim,face,mid,dark])}
    ${linear("glaze",[face,rim,face,mid,dark,mid],true)}
    ${linear("edge",[glint,rim,face,mid])}
    ${linear("brass",t===2?["#645674","#dcc3d6","#a293b6","#604567","#37233a","#a996ad"]:["#785036","#eac786","#bd8247","#623920","#382522","#916438"],true)}
    ${linear("wood",["#835135","#432719","#99633e","#371e1a","#563125","#160f16"],true)}
    ${linear("leaf",["#c5c57a","#798c39","#354d25","#222d17"])}
    ${linear("fungus",["#ffd189","#b76229","#7a371d","#431d13"])}
    ${linear("patina",["#749283","#557671","#3d5450","#1a2a26"])}
    ${linear("rag",["#507470","#294746","#153336"])}
    ${linear("ore",["#f2daf4","#b38dff","#563888","#21133b"])}
    ${linear("coal",["#ffed9b","#ff8124","#94351a","#331318"])}
    ${glow("shade","#02030b") + glow("rim",reflect)}
    <pattern id="wear" width="19" height="19" patternUnits="userSpaceOnUse">${grain}</pattern>
  </defs>`;
}

function base(t:number, v:number) {
  const [rim,face,mid,dark]=palettes[t];
  const rubble=repeat(14,i=>{
    const a=i*2.4+v;
    const x=Math.round(Math.cos(a)*(30+(i*7)%9)), y=Math.round(Math.sin(a)*15+10);
    return place(x,y,i*7%36,.42+.2*(i%4),p("M-4 1-3-2 0-3 3-1 4 1 2 3-2 3Z",mid,dark)+
      p("M-4 1-2-2 0-3 3-1-1 1Z",i%3?face:rim));
  });
  return oval(2,12,46,34,"url(#shade)")+oval(4,15,41,20,"url(#shade)")+
    oval(0,18,37,14,"url(#shade)")+oval(1,17,30,9,"#04060a92")+rubble;
}

function rivet(x:number,y:number,r=1.4) {
  return oval(x,y,r,r,brass,night,.75)+oval(x-r*.26,y-r*.37,r*.48,r*.35,"#ffdfaa");
}

function chain(n:number) {
  return repeat(n,i=>place(5*i,0,0,1,
    oval(0,0,3.5,i%2?1.1:2.3,"none",night,2.5)+oval(0,0,3.5,i%2?1.1:2.3,"none",brass,1.4)));
}

function gouge(x:number,y:number,angle:number,s:number) {
  return place(x,y,angle,s,
    p("M-5 2-2-1 2 0 7-3 3 1 0 2-2 1Z","#140f17b3")+
    line("M-4 2-2 1 0 2 3 1","#f3e3bc99",.65));
}

function verdigris(x:number,y:number,angle:number,s:number) {
  return place(x,y,angle,s,
    p("M-8-3-4-5-2-2 2-3 7-1 4 2 3 0 1 4-1 7-3 3-5 3-5 1-8 0Z","url(#patina)")+
    line("M-6-1-4-2-2 0 0-1 3-1M-1 3V2","#8fb4a1",.75)+
    oval(-3,-5,1,.7,"#367466")+oval(3,4,1,1.1,"#406862"));
}

function bell() {
  return oval(0,-27,7,8,"none",night,6)+oval(0,-27,7,8,"none",brass,4)+
    slab("M-27 12Q-18 8-18-10Q-19-26-3-27L0-29 4-26Q19-25 18-10Q19 8 27 12L29 17-29 17Z",glaze,2.25)+
    line("M-15-16Q-16-21-3-24M-8-20Q-4-22-2-22M-15-7L-18 7","#a2caca",1.3)+
    p("M-19-12Q0-17 19-12L19-8Q0-12-19-8Z",brass,night,.85)+
    line("M-18-6Q-1-9 18-6","#9dbec1",.9)+
    mirror(line("M0 7Q6 2 5-3Q13-7 12 0Q9 4 8 0Q8-2 10-1M0 1Q3-2 2-6","#262121",1.7)+
      line("M0 6Q6 1 5-4Q13-8 12-1Q9 3 8-1Q8-3 10-2M0 0Q3-3 2-7",brass,1.1))+
    slab("M-28 9Q0 14 27 9L31 17Q29 24 5 25L-1 17-2 25Q-25 24-31 17Z",brass,2)+
    line("M-29 14Q0 21 29 14",night,1.7)+line("M-24 19Q-11 22-5 21","#ffdda5",.9)+
    p("M4 25-2 15 3 11 0 6 9 0 8-5 11 0 4 6 8 9 5 14 9 25Z","#0e1c20")+
    line("M6 23 2 15 5 12 3 6 8 1","#829d92",1.2)+
    verdigris(-10,14,20,.62)+verdigris(17,8,8,.6)+gouge(-18,18,15,.64)+
    place(-30,8,-54,.92,chain(7))+place(-13,-17,-10,1,chain(6))+place(14,-20,65,.85,chain(5));
}

function wheel(radius:number) {
  return place(0,0,-8,radius/24,
    orbit(8,slab("M-2 0-1-10-2-17-1-24-2-27 0-30 2-27 1-24 2-16 1-10 2 0Z",wood,1.2)+line("M0-28V-20","#e4ae74",1))+
    oval(0,0,19,19,"none",night,7)+oval(0,0,19,19,"none",brass,4.3)+
    orbit(8,rivet(0,-19,1.6))+oval(0,0,6,6,glaze,night,1.6)+rivet(0,0,3));
}

function wreck() {
  return place(-4,-10,0,1,wheel(21))+
    slab("M-30-14L-26-18-9-13 7-10 30-18 27 14 14 21-9 25-27 16Z",wood,2.2)+
    line("M-29-9L-7 2 28-10M-28-2L-6 9 28-4M-27 6L-6 17 27 4M-27 13L-7 24 27 12","#241016",2.3)+
    line("M-28-8L-7 3 26-8M-27 0L-6 10 26-3M-27 8L-6 18 27 5","#b78663",1)+
    slab("M-32-18-8-9 11-13 27-23 31-30 33-19 26-10 12-6-9-3-31-11Z",brass)+
    p("M-13-8-4-7-2 21-9 26-13 23Z M17-14 23-17 21 17 14 20Z",glaze,night,1.7)+
    repeat(4,i=>rivet(-9+i*.65,-4+i*8)+rivet(20-i*.55,-11+i*8))+
    slab("M-27 12Q-22-1-26-11Q-15-17-9-6L-4 14-9 18-11 8-13 21-17 18-16 12-22 17Z","url(#rag)")+
    line("M-24-8Q-15-10-13-3L-9 9M-20-12-21 0-18 15","#76908a",.8)+
    line("M-21-5-15 0-9-2M-17 1-15 8-13 1","#a78352",1)+
    line("M-23-7-18 11M-18-6-13 9M-16 0-14 4","#52867c",1.4)+
    verdigris(8,-10,15,.5)+gouge(7,7,4,.75)+
    place(0,-6,32,.87,chain(4))+place(14,2,-14,.9,chain(5));
}

function buttress() {
  return slab("M-32-9-20-25-8-26 7-30 13-23 27-21 32-11 28 17 13 25-16 23-28 16Z",glaze,2)+
    slab("M-33-9-20-26-12-24-9-31 2-31 15-23 27-24 32-11 19-3-11-1-19-4Z",edge)+
    p("M-21-12-11-22 0-23 17-14 7-8-4-10-9-7Z","#1b2b31",night)+
    line("M-16-9-8-17 0-18 10-13","#788789",1.6)+
    slab("M-29 12-13 18 16 17 30 10 33 17 18 25-15 26-32 19Z",stone)+
    mirror(p("M14-3 21-5 20 10 15 15 12 12Z",glaze,night)+
      line("M9 20 18 19 29 14M16 0 15 10","#829498",1.1))+
    place(1,7,0,.72,anchor())+verdigris(13,19,-12,.7)+gouge(18,-15,30,.74)+gouge(-14,18,-8,.67)+
    line("M-20-25-13-16-18-11-10-2-8 9-15 11-16 18M-10-5-3-12 2-12","#06151f",1.8)+
    line("M-20-22-15-16-20-11-11-2-10 7","#b2bdad",.85);
}
function anchor() {
  return oval(0,-13,4,4,"none",night,5)+oval(0,-13,4,4,"none",brass,2.5)+
    slab("M-2-10H2V-7L11-8V-4L2-3 3 10Q11 8 13 3L10 2 19-4 18 6 15 4Q10 13 0 17Q-10 13-15 4L-18 6-19-4-10 2-13 3Q-11 8-3 10L-2-3-11-4-11-8-2-7Z",brass,1.5)+
    line("M0-10V11","#f9d28e");
}

function sprig(count:number,scale=1) {
  return place(0,0,0,scale,line("M0 0Q-4 8 0 "+count*4,"#291e15",1.8)+
    repeat(count,i=>place(Math.round(-i*(count-i)*6/count/count),i*4,-23+i*21%49,.8+i%2*.14,
      mirror(p("M0 0Q3-4 10-1Q7 6 0 0Z",leaf,"#172119",.65)+line("M0 0L7-1","#aab15a",.67)))));
}

function cap(x:number,y:number,r:number) {
  return place(x,y,-11,r/12,slab("M-12 1Q-10-8-1-8Q9-9 12 1Q10 5 0 5Q-10 6-12 1Z","url(#fungus)",1.2)+
    p("M-11 1Q1 3 10-1Q5 5-9 3Z","#d99a5e")+
    line("M-9-3Q-4-8 3-6","#e3c381",1.4)+
    repeat(3,i=>oval(i*4-6,-(i%2)-2,1.1,.55,"#ffe4a7")));
}

function stump() {
  return slab("M-25-15-16-29-13-23 1-28 6-23 15-26 22-20 23 6 33 21 19 18 11 27-5 22-13 26-20 19-32 21-27 6Z",wood,2.15)+
    repeat(5,i=>place(i*9-19,0,8-i*3,1,
      line("M-2-11Q-6 0-2 14L-7 20M0-4 1 6 5 11","#1f1716",1.6)+line("M-1-11Q-4-1-1 12","#a78056",1.05)))+
    p("M-25-15Q-13-31 8-23L16-26 23-16Q20-7 5-7L-3-3-6-7Q-19-7-25-15Z","#c6a16c","#251b13",2)+
    repeat(4,i=>oval(-1,-16,18-i*3.7,6.6-i*1.3,i===3?"#45211a":"none","#745030",1.25))+
    p("M-7-25-3-16-12-23ZM23-18 12-17 19-13Z","#301c16")+
    place(-20,-18,12,.75,sprig(9))+place(12,-13,-11,.94,sprig(7))+
    cap(-21,8,8)+cap(-16,15,5)+cap(18,13,11)+cap(8,20,6);
}

function overgrown() {
  return slab("M-32-2-25-18-14-17-11-26 1-30 17-27 27-13 30 13 22 21-5 25-25 17Z",glaze,2)+
    slab("M-31 1-25-18-13-19-10-27 2-31 18-26 26-12 8-8 4-2-12-6Z",edge)+
    line("M-21 0-17 10-12 12-10 16 17 10 21 4","#28251c",2.7)+
    p("M-20-17-14-14-4-16-2-10 7-12 6-22 17-24 23-13 7-8 4-2-12-6-32 0Z",leaf)+
    line("M-1-28 6-18-4-14 0-3-6 6-3 14-10 21M-4-14-12-16-9-23","#151e14",1.7)+
    line("M-7-13-2-4-9 7-5 14","#b4a378")+
    slab("M-33 7-24-1-15 2-5 13-9 21-25 22-32 17Z",stone)+
    slab("M7 20 11 12 24 5 32 10 30 20 22 26 11 24Z",glaze)+
    place(18,-21,-5,.92,sprig(9))+place(2,-24,55,.87,sprig(9))+
    place(-15,6,8,.68,sprig(5))+cap(25,17,6);
}

function stag() {
  return slab("M-27 7-25-8-17-17 12-17 26-6 28 9 32 18 21 23 7 21 0 26-21 23-31 17Z",glaze,2)+
    slab("M-28 10-18 13 0 15 21 13 29 10 33 20 19 24 8 21 0 26-23 23-32 17Z",stone)+
    mirror(
      line("M6-8Q6-15 18-19Q28-22 24-34M14-17Q18-25 16-30M21-20Q30-21 32-28","#151510",5)+
      line("M6-8Q6-15 18-19Q28-22 24-34M14-17Q18-25 16-30M21-20Q30-21 32-28",brass,3.2)+
      line("M11-16Q25-22 24-30","#fcdb9c",.9)+
      slab("M4-10 22-15 16-3 7-1Z",brass)+p("M8-7 17-11 12-5Z",night)
    )+
    slab("M-11-10 0-18 11-10 9 2 5 6 5 13 0 16-5 13-5 6-10 2Z",glaze)+
    p("M0-17 6-6 3-2 0 11-4-2-6-7Z",edge)+line("M0-16-1-7 1 1","#8a7a50")+
    mirror(line("M2-4 8-7 5 1 3 0","#2d2113",1.65)+oval(5,-2,1.8,.9,"#eed082"))+
    p("M-4 10H4L0 14Z",night)+
    place(-25,-6,3,.86,sprig(8))+place(26,-3,19,.85,sprig(8))+
    line("M-21 20-8 21 0 18 7 20 17 18","#b7aa73",1.2);
}

function shard(x:number,y:number,a:number,s:number) {
  return place(x,y,a,s,slab("M-9-4-12-28-4-46 7-34 11-10 5-1Z","url(#ore)",1.7)+
    p("M-11-28-4-45-5-28-9-9Z","#dac9f7")+
    p("M-4-45 6-34 3-26-5-28Z","#8d71cb")+
    p("M-3-42 3-34-4-31ZM4-23 8-15 6-9Z","#c58aff73")+
    p("M4-26 7-33 10-9 3-3Z","#322547")+
    line("M-4-44-5-28 4-26 6-32M4-26 3-7M-9-16-3-21 3-19","#dfceff",.84)+
    p("M-4-26 2-24-4-15Z","#fff6ff94")+
    line("M-9-21-6-20 2-24M-6-12-4-18 1-19","#f4d7fd99",.65)+
    gouge(-3,-15,11,.54));
}
function geode() {
  return slab("M-31-8-22-15-7-17 25-18 32 1 26 19 11 24-20 23-31 17Z",stone,2)+
    oval(0,-5,45,38,"url(#rim)")+
    shard(-8,16,-38,.87)+shard(11,15,29,.92)+shard(2,12,-4,1.06)+
    shard(-17,17,-16,.65)+shard(17,18,40,.56)+shard(4,19,20,.63)+
    slab("M-33 11-24 5-18 7-14 14 0 17 5 12 17 16 24 7 33 15 28 23 10 23 4 27-16 23-30 20Z",stone)+
    p("M-29 10-23 6-16 9-19 14-25 14ZM5 13 14 16 10 19-1 17ZM21 13 24 8 31 14 28 17Z",edge)+
    gouge(-20,12,11,.65)+gouge(5,22,0,.73)+
    line("M-26 16-19 15-15 20-5 19M11 16 12 22","#ad81de",1.4);
}

function rosette() {
  return oval(0,0,19,19,"#1b1428",brass,2)+
    orbit(8,slab("M0-17Q7-10 0-3Q-7-10 0-17Z","url(#ore)",.8)+
      line("M0-16V-7","#e9c4f7",.62)+oval(0,-20,1.25,1.25,brass))+
    oval(0,0,4.8,4.8,stone,brass,1.4);
}

function archive() {
  return shard(-14,8,-21,.73)+shard(14,8,23,.7)+
    slab("M-30-9-18-21H21L30-13 29 18 20 22-20 23-30 17Z",glaze,1.95)+
    slab("M-30-12-16-27 11-26 20-22 26-25 30-13 21-4-22-3Z",edge)+
    line("M-16-22-25-12-21-8 3-9M13-24 24-13 20-8 12-9","#453548",2)+
    repeat(7,i=>place(i*7.8-24,3,0,.92,
      slab("M-3-7H3L2 14H-2Z",i%2?"#55415a":"#252033",.8)+p("M-2-6H2V-3H-2Z M-2 10H2V12H-2Z",brass)))+
    slab("M-31 15-23 18 22 17 30 14 32 20 25 25-25 25-32 20Z",glaze)+
    line("M-27 18-22 20 21 19 28 17","#c4b1c9")+
    place(-3,-13,-10,1.12,`<g transform="scale(1 .47)">${rosette()}</g>`)+
    place(-25,7,19,.76,chain(5))+place(-8,13,-14,.8,chain(10))+
    gouge(-19,19,15,.64)+gouge(14,-15,-40,.86)+
    line("M14-22 11-14 15-9 10-6","#230d37",1.4);
}

function owl() {
  return slab("M-30-5-24-16-13-20 0-15 23-19 32-4 26 18 14 23-17 24-30 17Z",glaze,2)+
    mirror(slab("M8-17 28-27 22-11 30-15 24 5 15 15 4 12Z",edge)+
      repeat(4,i=>place(10+i*4,-8+i,9-i*5,.89-i*.04,
        slab("M-5 2Q-2-9 5-12Q2-2 0 16Q-3 17-5 2Z",stone,.9)+
        line("M-2-2 0 10","#9287a4",.7))))+
    slab("M-18-31-8-26 0-25 9-26 17-32 15-14 10-6 5-2 2 7-7 2-14-7Z",glaze)+
    mirror(oval(7,-16,6,6,"#201c33",brass,1.4)+oval(7,-16,3,3,"#9371be",night,.9)+
      oval(7,-16,1.4,2.9,night)+line("M1-16 14-24","#d9c1d5",1.5))+
    p("M0-15 4-10 0-4-4-10Z",brass,night)+
    slab("M-31 11-21 13-7 10 6 14 26 8 31 17 13 22-9 26-25 22Z",stone)+
    mirror(shard(16,20,23,.44)+shard(20,20,41,.38))+
    line("M-7 11 3 14 0 21 7 21","#ab86f1",1.1);
}

function gear(x:number,y:number,a:number,s:number) {
  return place(x,y,a,s,
    orbit(12,p("M-3-17-2-23H2L3-17Z",brass,night,1.2))+
    oval(0,0,18,18,glaze,night,1.5)+oval(0,0,16,16,"#1f141a",brass,3)+
    orbit(6,p("M-3-14H3L2-5H-2Z",brass,night,.65)+rivet(0,-16,1))+
    oval(0,0,7,7,brass,night,1.2)+oval(0,0,4,4,"#2e1d18",night,.9));
}
function furnace() {
  return slab("M-28-15-18-24 15-26 29-15 27 18 19 24-20 24-29 16Z",glaze,2)+
    slab("M-30-15-21-26 13-29 28-19 30-12 19-5-20-6Z",edge)+
    oval(-1,-17,20,8,"#421e19",brass,2.8)+oval(-1,-16,16,5,"url(#coal)")+
    repeat(6,i=>oval(-14+i*5,-16+i%2*2,3.5,2.1,stone,night,.65))+
    slab("M-20 14-17-5 17-5 20 14 15 19H-15Z","url(#coal)")+
    oval(0,5,35,26,"url(#rim)")+
    repeat(7,i=>p(`M${-17+i*5.1}-5h3l.6 21h-5Z`,glaze,night,1.3))+
    mirror(slab("M19-5 28-13 30-6 27 5 31 14 25 19 20 19 23 8Z",brass)+rivet(25,-3,1.7)+rivet(26,12,1.8))+
    slab("M-30 14-23 17H23L29 14 32 20 19 25-18 25-32 20Z",glaze)+
    gouge(-21,-13,-26,.57)+gouge(17,-22,-15,.75)+
    teeth("M-27 18-17 21H17L27 18")+
    line("M-12 6-11-1M-2 5-1-2M8 8 9 1","#ff8d36",1.4);
}

function slag() {
  const vein="M-29 4-18 1-11-9-1-5 3-11 15-5 23-10 30-9M-11-9-7-17-10-23M3-11 11-17 10-27M-1-5-4 5 3 9-1 22M-4 5-12 9-14 15";
  return slab("M-32 4-29-10-18-15-14-26 2-31 14-28 22-19 31-12 33 4 26 18 15 24-7 25-25 19Z",stone,2)+
    slab("M-29-10-11-12-6-8-18 0-30 1ZM-17-15-13-25 4-30 14-26 4-15-8-12ZM3-11 14-27 21-14 31-10 13-5Z",glaze)+
    p("M-8-11 1-5-6 5-16 6ZM14-4 22-9 30-5 20 3ZM-6-27 3-29 0-26-8-23Z",edge)+
    line(vein,"#5a1f17",4.4)+line(vein,"#ff681a",2.25)+line(vein,"#ffbc56",.9)+
    oval(1,-3,31,22,"url(#rim)")+
    slab("M-31 5-21-1-11 4-16 10-9 17-10 23-25 20-33 13Z",stone)+
    slab("M3 11 9 1 22-3 29 2 33 14 19 20 13 26-4 24Z",stone)+
    p("M-31 5-21-1-12 4-20 7ZM3 11 12 2 19 1 25 6 14 7 11 14Z",edge)+
    gouge(14,6,3,.8)+gouge(-22,9,44,.72)+gouge(16,-14,5,.84)+
    line("M11 25 9 17 15 13 24 16 29 12M-28 13-18 15-15 21","#db632f",1.4);
}

function capstan() {
  return slab("M-31-12-27-22-9-27 27-18 30-7 31 15 19 24-19 24-31 16Z",glaze,2)+
    slab("M-30-13-20-22 1-20 29-15 19 9-19 7Z",stone)+
    gear(9,-12,0,.98)+gear(-16,-13,15,.77)+
    slab("M-31 1-22 3 3 8 18 5 32-2 27 18 17 26-20 24-31 16Z",wood)+
    line("M-29 6-12 12 12 12 29 5M-28 13-16 18 15 18 27 11","#221516",2)+
    mirror(slab("M14 6 19 4 19 24 13 25Z",brass)+rivet(16,10)+rivet(16,21))+
    place(-28,8,28,.97,chain(6))+place(-7,19,-20,.97,chain(9))+
    gear(2,11,4,.54);
}

// Low-relief wall lintels. Their highest contrast stays on the carved rail,
// leaving the playfield side clear of silhouettes or pickup-like glints.
function rail() {
  return mirror(
    slab("M0-13H51L60-7 54-2 48-1 44 5 18 6 13 11H0Z",glaze,1.25)+
    line("M1-10H50L55-7 49-4M16 5 21 2 43 2 48-1",brass,1.3)+
    line("M13 6Q30-16 39-5Q42 0 36 0Q31 0 34-4M29-5Q24 2 20-4Q14-10 12-5","#241717",2)+
    line("M13 5Q30-17 39-6Q42-1 36-1Q31-1 34-5M29-6Q24 1 20-5Q14-11 12-6",brass,1)+
    gouge(20,-10,2,.66)+gouge(44,-4,9,.8)+rivet(51,-7)+rivet(17,-7));
}

function escutcheon() {
  return slab("M0-19 7-15 18-14 17-4 13 7 8 14 0 19-12 9-16 0-18-14-9-15Z",brass)+
    slab("M0-16 14-11 12-3 9 7 0 15-9 7-13-1-14-11Z",glaze,.9)+
    mirror(line("M0-13 11-9 8 3 6 6","#c4b08d",.65)+rivet(11,-10,1));
}

function crown() {
  return mirror(slab("M0-6 7-13 15-8 25-19 22-6 39-16 31-5 19 1 15 8 6 3 0 9Z",brass)+
    line("M6 1 17-1 23-9M16 4 22 0 32-9","#5b402d",1.6))+
    p("M0-11 8-5 5 5 0 12-5 5-8-5Z",stone,night)+
    line("M0-9V6",brass,1.7);
}

function votive(x:number,y:number) {
  return place(x,y,0,1,
    p("M-6-8H6L4 8 0 11-4 8Z",glaze,night,1.6)+
    p("M-4-6H4L3 5 0 7-3 5Z","url(#coal)",night,.85)+
    line("M0-7V7M-6-4H6M-4 5H4",brass,1.5)+oval(0,0,17,17,"url(#rim)"));
}

function friezes(t:number):string[] {
  switch(t) {
    case 0:return [
      mirror(place(9,11,-17,.95,chain(10)))+escutcheon()+place(0,-1,0,.6,anchor()),
      mirror(place(23,4,0,.62,chain(8)))+wheel(16),
    ];
    case 1:return [
      mirror(place(10,0,-74,.82,sprig(14)))+place(0,2,0,.81,crown()),
      mirror(place(41,-10,42,.8,sprig(9)))+escutcheon()+
        place(0,-11,0,.78,sprig(7))+mirror(cap(32,7,6)),
    ];
    case 2:return [
      mirror(shard(26,6,45,.58)+shard(34,9,66,.44))+place(0,-1,0,.84,rosette()),
      mirror(place(29,-11,44,.84,chain(8))+shard(36,11,32,.34))+
        place(0,1,0,.93,crown())+place(0,9,0,.4,rosette()),
    ];
    default:return [
      mirror(gear(28,-1,7,.55))+gear(0,-1,-9,.91),
      mirror(votive(31,1)+place(35,7,-22,.75,chain(7)))+escutcheon()+
        place(0,0,0,.51,crown()),
    ];
  }
}

const covers = [
  [bell,wreck,buttress],
  [stump,overgrown,stag],
  [geode,archive,owl],
  [furnace,slag,capstan],
];

export function reliquary():Record<string,Illustration> {
  const art:Record<string,Illustration>={};
  covers.forEach((group,t)=>{
    const defs=definitions(t);
    const draw=(w:number,h:number,body:string)=>icon(w,h,
      defs+'<g stroke-linejoin="round" stroke-linecap="round">'+body+'</g>');
    group.forEach((stamp,v)=>{
      art["cover-"+t+"-"+v]=draw(96,88,base(t,v)+stamp());
    });
    friezes(t).forEach((stamp,v)=>{
      art["frieze-"+t+"-"+v]=draw(132,50,oval(1,2,66,22,"url(#shade)")+rail()+stamp);
    });
  });
  return art;
}
