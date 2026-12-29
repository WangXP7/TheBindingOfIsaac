import type * as Phaser from "phaser";
import type { Marker } from "./encounter";

const turn = Math.PI * 2;
const ink = "#080e1d", gilt = "#ffe195", spark = "#fffddd", cyan = "#87faff";
const gold = 0xffdb68, sea = 0x66fcf4, warning = 0xff5a49;
const side = 128, density = 2;
type Paint = string | CanvasGradient;

/** One local coordinate system for embossed miniatures and radial dials.
 * Rasterized only on first use, at twice the size of the in-game art. */
class Brush {
  constructor(readonly c: CanvasRenderingContext2D) {
    c.scale(density,density);
    c.translate(side/2,side/2);
    c.lineJoin = c.lineCap = "round";
  }

  blend(x0:number, y0:number, x1:number, y1:number, ...stops:string[]) {
    const gradient = this.c.createLinearGradient(x0,y0,x1,y1);
    stops.forEach((color,i) => gradient.addColorStop(i/(stops.length-1),color));
    return gradient;
  }

  get brass() { return this.blend(-35,-18,34,16,"#b65c2a","#fff1a1","#9f4923","#f3ac4d","#ffefab"); }
  get bronze() { return this.blend(-28,0,28,0,"#633a2e","#f8b950","#fff8ba","#874531","#2b1c21","#d48932"); }
  get slate() { return this.blend(-23,-8,30,20,"#6d8598","#214561","#24314a","#091325"); }
  get glass() { return this.blend(-9,-24,9,13,"#faffff","#59faff","#028cbd","#0a295d"); }
  get ruby() { return this.blend(-19,-28,20,22,"#ffd4bc","#ff7d58","#e6294c","#701339","#ff7547"); }

  path(d:string, fill?:Paint, stroke?:Paint, width=1.5) {
    const p = new Path2D(d);
    if (fill) { this.c.fillStyle=fill; this.c.fill(p); }
    if (stroke) { this.c.lineWidth=width; this.c.strokeStyle=stroke; this.c.stroke(p); }
  }

  oval(x:number,y:number,rx:number,ry:number,fill?:Paint,stroke?:Paint,width=1.5) {
    const c=this.c;
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,turn);
    if(fill) { c.fillStyle=fill; c.fill(); }
    if(stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(); }
  }

  glow(x:number,y:number,r:number,hue:string) {
    const g=this.c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hue+"e8");g.addColorStop(.36,hue+"7a");g.addColorStop(1,hue+"00");
    this.oval(x,y,r,r,g);
  }

  star(x:number,y:number,r:number,color:Paint=spark) {
    this.c.save();this.c.translate(x,y);this.c.scale(r,r);
    this.path("M0-1 Q.08-.08 .77 0 Q.08 .08 0 1 Q-.08 .08-.77 0 Q-.08-.08 0-1Z",color);
    this.c.restore();
  }

  repeat(n:number,fn:(index:number)=>void) {
    this.c.save();
    for(let i=0;i<n;i++) { fn(i); this.c.rotate(turn/n); }
    this.c.restore();
  }

  mirror(fn:()=>void) {
    fn();this.c.save();this.c.scale(-1,1);fn();this.c.restore();
  }
}

function sanctuary(b:Brush) {
  b.oval(0,0,50,50,"#135a6850",ink,5);
  b.oval(0,0,50,50,undefined,gilt,1.8);
  b.oval(0,0,45,45,undefined,"#ffdf8eba",1);
  b.repeat(24,i=>{
    if (i%6===0) {
      b.path("M0-57 6-50 0-42-6-50Z",b.brass,ink,1.1);
      b.path("M0-54 2.5-50 0-46-2.5-50Z",spark);
      b.path("M-7-49-16-46-8-46M7-49 16-46 8-46",gilt);
    } else if (i%3===0) {
      b.path("M-3-47 0-42 3-47 0-52Z",gilt,ink,1);
    } else b.path("M0-49V-45",undefined,gilt,1);
  });
}

function compass(b:Brush) {
  b.oval(0,0,48,48,"#10254565","#76ddd7aa",1.15);
  b.repeat(8,i=>{
    b.path("M-13-31-4-33 0-45 4-33 13-31 4-28 0-19-4-28Z",i%2?"#77fff245":"#88e9ff80","#a9fff693",1.1);
    b.path("M0-45V-18M-5-36 0-32 5-36",undefined,cyan,1.2);
    b.oval(0,-49,1.5,1.5,spark);
  });
}

function moon(b:Brush) {
  const g=b.c.createRadialGradient(0,0,7,0,0,51);
  g.addColorStop(0,"#a5fff323");g.addColorStop(.75,"#4bcde941");g.addColorStop(1,"#78fff677");
  b.oval(0,0,50,50,g,"#142137",3.3);
  b.oval(0,0,50,50,undefined,cyan,1.65);
  b.oval(0,0,47,47,undefined,"#ddffff9c",.6);
  b.repeat(12,i=>{
    if(i%3===0){
      b.path("M-5-50Q0-54 5-50Q0-47-5-50Z",gilt,ink,1);
      b.star(0,-50,4);
    } else b.star(0,-44,1.55,cyan);
  });
  b.path("M8-17C-8-14-10 3 2 9Q11 14 22 6C13 24-12 22-17 5Q-21-18 8-17Z","#dcffff9c","#cafff2",.9);
  b.star(6,-3,6,cyan);b.star(14,-11,2.8,cyan);
}

function rune(b:Brush) {
  b.oval(0,0,38,38,"#0d2338",gilt,1.85);
  b.oval(0,0,30,30,b.slate,"#ffe7b68a",1);
  b.repeat(8,()=>{
    b.path("M-6-34-3-36 0-30 4-35 7-33",undefined,gilt,1.8);
    b.path("M0-40 4-38 0-35-4-38Z",spark);
  });
}

function beacon(b:Brush) {
  // Stepped octagonal stone foot, patinated ribs and a suspended flame.
  b.oval(0,27,33,10,"#060918b3");
  b.path("M-29 18-16 9H16L29 18V25L15 33H-15L-29 25Z",b.slate,ink,4);
  b.path("M-29 18-16 9H16L29 18 15 26H-15Z",b.glass,b.brass,2);
  b.path("M-28 25-15 32H15L28 25M-15 26V32M15 26V32",undefined,gilt,1.5);
  b.path("M-10-11H10L18 18 9 23H-9L-18 18Z",b.slate,ink,3.2);
  b.path("M-8-11H8L10 22H-10Z",b.bronze,ink);
  b.path("M0-6 7 7 0 20-7 7Z",b.glass,ink,2);
  b.star(0,6,5.6);
  b.path("M0-49 17-31 13-10 0-6-13-10-17-31Z",ink,ink,4);
  b.path("M-15-29H15L11-9-11-9Z",b.blend(0,-26,0,-9,"#8b2922","#f2781d","#ffea69"));
  b.path("M-22-29-8-40 0-54 8-40 22-29 0-26Z",b.bronze,ink,3);
  b.mirror(()=>{
    b.path("M0-49 9-31H21L8-40ZM10-29 16-31 12-10 7-9Z",b.brass,gilt,1.15);
    b.path("M29-19Q28-5 14 0L6-7 19-10 22-18 22-11Z",b.bronze,ink,2.5);
    b.path("M11 19Q17-3 27 0L22 5 20 18 15 21Z",b.brass,ink,1.8);
    b.path("M0-4 14-9 22-14 M0-27 20-29",undefined,gilt,2);
  });
  b.glow(0,-19,29,"#ff9829");
  b.path("M0-8Q-11-12-6-21L-4-16Q-4-25 2-28Q1-22 5-19L8-23Q12-10 0-8Z","#ffed63");
  b.star(0,-17,8);
  b.star(0,-49,7,gilt);
}

function skiff(b:Brush) {
  // Three-quarter hull and a high swan prow. The sail catches the moon.
  b.oval(-3,26,46,9,"#020e1fa1");
  b.path("M-48 2C-36 12 26 10 42 3L24 16-28 18Z",b.slate,ink,3);
  b.path("M-6-48-2-49 2 11H-4Z",b.bronze,ink,1.8);
  b.path("M-4-42Q10-52 25-45L15-41 26-38Q9-42-4-34Z",b.brass,ink,2);
  b.path("M-3-38-36 8M-3-34 35 7",undefined,gilt,1);
  b.path("M-8-34C-24-27-30-17-33 4L-9-1Z",b.glass,ink,3);
  b.path("M0-34 Q28-23 30 1Q18-3 2 6Q-4-14 0-34Z",b.blend(0,-24,23,9,"#fff4d7","#d7faff","#4fbed1","#227a96"),ink,3);
  b.path("M0-34Q24-20 30 1M0-32 2 4 24-1M-9-33Q-26-20-29 1L-9-4",undefined,spark,1.3);
  b.path("M11-22 19-12 11-3 5-12Z","#166c88",gilt,1.3);
  b.star(11,-12,6);
  b.path("M-50-4Q-34 9-7 10Q43 10 37-4L33-15 38-23 47-20 53-15 43-14 46 2Q45 16 25 25Q2 34-28 24L-45 12Z",b.blend(0,5,0,26,"#9f5522","#653422","#432433","#181832"),ink,4.7);
  b.path("M-46 0Q-21 18 22 8Q48 1 36-14L38-21 47-20 51-15 42-14 43-1Q43 13-6 16L-31 13Z",b.brass,gilt,1.1);
  b.path("M-40 12Q-7 26 34 15M-25 23Q-4 31 27 22",undefined,b.brass,2);
  for(const x of [-21,-5,11,27]) {
    b.oval(x,17-.006*x*x,4.8,5,b.glass,ink,1.7);
    b.oval(x,17-.006*x*x,4,4,undefined,gilt,1);
  }
  b.path("M-34-9 1 32",undefined,ink,5);b.path("M-34-9 1 32",undefined,b.brass,2.5);
  b.path("M-9 19 1 24 11 37 4 40-7 29Z",b.brass,ink,1.8);
  b.star(42,-18,4);
  b.path("M-51 23Q-38 24-28 28M16 33Q38 28 49 16M-36 32Q-27 36-17 36",undefined,cyan,1.7);
}

function seed(b:Brush) {
  b.glow(0,-1,54,"#ffa82a");
  b.mirror(()=>{
    b.path("M-1 21Q-16 30-20 15L-31 8-28 1-39-14-31-12-37-27Q-9-21-1 11Z",b.brass,ink,4.8);
    b.path("M-31-20Q-16-14-9 6L-29-10M-25-2-7 15-20 11Z",spark);
    b.path("M-10 0Q-14-19-33-24M-9 14Q-24 3-34-9",undefined,"#c25423",1.55);
  });
  b.path("M0-34Q6-21 14-8Q22 12 0 27Q-20 12-14-8Z",b.brass,ink,4);
  b.path("M0-27Q17-3 10 10L0 20-11 7Q-15-3 0-27Z",b.blend(0,-29,0,16,"#ffffb4","#ffbc0b","#df4c11"),gilt,1.5);
  b.path("M0-19 8 1 0 16-9 1Z","#fff474");
  b.star(0,0,12);
}

function soul(b:Brush) {
  b.glow(-2,-2,60,"#3aeac5");
  b.path("M-9 20C-39 3-8-27-10-37Q-5-36-2-24 8-33 23-33 14-24 12-16L24-20Q11-10 19 0Q19 19 2 24L-5 34Z",b.glass,ink,4);
  b.path("M-13-1Q-7-23 14-29L4-14 14-16 11-6Z","#a1fff6");
  b.path("M-9 12C-17 25-32 29-41 14Q-25 18-17 1M9 12C17 25 32 29 41 14Q25 18 17 1",b.brass,ink,2.5);
  b.oval(0,5,15,16,"#0b536f","#9efffa",2.3);
  b.oval(-5,3,2.7,5.3,spark);b.oval(5,3,2.7,5.3,spark);
  b.path("M-6 16 0 14 6 16 0 23Z",gilt);
  b.oval(-1,-24,20,6,undefined,gilt,2.4);
  b.star(-19,-23,6.5);
}

function altar(b:Brush) {
  b.oval(0,27,31,10,"#060819b0");
  b.path("M-31 19-18 9H18L31 19 29 27 14 32H-14L-29 27Z",b.slate,ink,4);
  b.path("M-31 19-18 9H18L31 19 13 24H-13Z",b.bronze,ink,1.3);
  b.path("M-25 26-13 30H13L25 26",undefined,"#cf7946",2);
  b.mirror(()=>{
    b.path("M-9 25-27 18-22 12-24 4-36-6-28-33-22-13-19-22-15-6-3 8Z",b.slate,ink,4);
    b.path("M-27-27-27-6-12 6-25 0-33-8ZM-20 8-10 13-11 20-20 17Z",b.brass);
    b.path("M-26 3-9 11M-14-4-19-14",undefined,"#eeae67",1.8);
  });
  b.glow(0,-15,36,"#b63df2");
  b.path("M0-43 17-16 0 14-17-16Z",b.blend(-9,-30,6,0,"#ffe5ff","#d357fe","#7f2ef1","#260840"),ink,3.8);
  b.path("M0-43 17-16 0 14-17-16Z M0-42V10 M-15-16 0-8 16-16",undefined,gilt,1.65);
  b.path("M-17-15Q-2-32 17-15Q-2 2-17-15Z","#fffcb0",ink,2.7);
  b.oval(0,-15,5,8,"#401647");b.oval(2,-18,2,3,spark);
  b.path("M-9 16 0 9 9 16 0 27Z",b.brass,ink,2);
  b.path("M-5 16 0 12 5 16 0 22Z","#fa8aff");
}

function danger(b:Brush) {
  b.oval(0,0,50,50,"#ff1c2231","#230721",6);
  b.oval(0,0,50,50,undefined,"#ff543d",3.9);
  b.oval(0,0,44,44,undefined,"#ffad95",1.2);
  b.repeat(12,i=>{
    if (i%3===0) b.path("M-8-53 0-35 8-53 0-49Z",b.ruby,ink,1.7);
    else b.path("M-6-47H5L0-41Z","#ff9c81");
  });
}
function aperture(b:Brush) {
  b.oval(0,0,44,44,"#170e26db","#ff653d",2.6);
  b.glow(0,0,48,"#ff2453");
  b.repeat(6,()=>{
    b.path("M-4-29Q15-42 0-53Q25-51 21-28L29-29 18-18Q-4-27-11-10Z",b.ruby,ink,2.2);
    b.path("M0-31Q16-45 7-47M15-23 0-26",undefined,"#ffd3b3",2);
  });
  b.oval(0,0,24,23,"#16081ed9");
  b.path("M-24 0Q0-31 24 0Q0 31-24 0Z","#f6624c",ink,1.8);
  b.path("M-18 0Q0-21 18 0Q0 21-18 0Z","#ffe7b2");
  b.path("M0-14Q12 0 0 14Q-12 0 0-14Z",ink);
}

function emblem(b:Brush) {
  b.mirror(()=>{
    b.path("M0 21-25 10-48-18-36-12-43-30-14-15Z",b.brass,ink,4);
    b.path("M-35-20-12-7-20-4ZM-35-9-12 1-19 4Z",spark);
  });
  b.path("M0-31 20-5 0 27-20-5Z",b.brass,ink,4.7);
  b.path("M0-22 11-5 0 15-11-5Z","#201024",gilt,2);
  b.star(0,-5,11);
}

function pennant(b:Brush) {
  b.path("M-11 22V-38Q8-28 29-34L20-19 29-10Q9-14-8-8V22Z",b.brass,ink,4);
  b.path("M-5-30 20-29 14-20 19-15-5-14Z",b.glass);
  b.oval(-9,-40,4,4,spark);
  b.oval(0,22,21,6,undefined,gilt,3);
}

function roost(b:Brush) {
  b.oval(0,4,37,29,"#0d2537",ink,3);
  b.oval(0,-2,37,28,b.slate,b.brass,3);
  b.oval(0,-3,28,19,ink,gilt,2);
  b.glow(0,-2,30,"#49ffdf");
  b.path("M-18-13-8-16 0-5 8-16 18-13 0 9Z",gilt,ink,2.5);
  b.path("M-10 15 0 11 10 15 0 30Z",b.brass,ink,2.5);
  b.mirror(()=>b.path("M8 20Q31 3 41-5L36 11 27 13 30 17 17 20 12 24Z",b.brass,ink,1.7));
}

const miniatures: Record<string,(brush: Brush)=>void> = {
  sanctuary, compass, moon, rune, beacon, skiff, seed, soul, altar, danger, aperture, emblem, pennant, roost,
  spark: b=>{ b.glow(0,0,52,"#fff982"); b.star(0,0,38); },
  wake: b=>{
    b.path("M-53 8Q-43-3-20-5M-24 14Q3 11 20 4M30 1L44-3M-39-12-24-14",undefined,"#d4fff6",2.2);
    b.path("M-47 14L-30 11M-22 6Q7 6 16-1M21-5Q30-5 51-14",undefined,"#33cce4",1.6);
  },
  water: b=>b.glow(0,0,59,"#4fedff"),
  fire: b=>b.glow(0,0,59,"#ff3321"),
  warning: b=>{
    b.path("M0-31 30 20-30 20Z","#8b111a",ink,6);
    b.path("M0-31 30 20-30 20Z",undefined,"#ff865b",3);
    b.path("M-4-13H4L2 5H-2Z",spark);
    b.oval(0,12,3.3,3.3,spark);
  },
  crosshair: b=>b.repeat(4,()=>{
    b.path("M-17-45-6-49 0-58 6-49 17-45 6-43 0-33-6-43Z",b.brass,ink,2.4);
    b.path("M0-52 3-46 0-41-3-46Z",spark);
  }),
};

function keyOf(scene:Phaser.Scene, name:string) {
  const key="objective-"+name;
  if (!scene.textures.exists(key)) {
    const art=document.createElement("canvas");
    art.width=art.height=side*density;
    const brush = new Brush(art.getContext("2d")!);
    miniatures[name](brush);
    scene.textures.addCanvas(key,art);
  }
  return key;
}

/** Reuse slots up to this room's peak, with no independent timers. The
 * encounter clock drives movement, so the effects pause with the encounter. */
export class ObjectiveVfx {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private readonly texts: Phaser.GameObjects.Text[] = [];
  private paths?: Phaser.GameObjects.Graphics;
  private used=0;
  private labels=0;

  constructor(private readonly scene:Phaser.Scene, private readonly calm:()=>boolean) {}

  clear():void {
    this.paths?.destroy();
    this.paths=undefined;
    for(const item of this.images) item.destroy();
    for(const label of this.texts) label.destroy();
    this.images.length=this.texts.length=0;
  }

  private image(name:string,x:number,y:number,width:number,z:number,alpha=1,angle=0) {
    const key=keyOf(this.scene,name);
    const index=this.used++;
    let image=this.images[index];
    if(!image) image=this.images[index]=this.scene.add.image(x,y,key);
    if(image.texture.key!==key) image.setTexture(key);
    if(image.depth!==z) image.setDepth(z);
    image.setPosition(x,y).setScale(width/(side*density)).setRotation(angle).setAlpha(alpha).setVisible(true);
  }

  private label(value:string,x:number,y:number,size:number,alpha=1) {
    if(!value) return;
    const i=this.labels++;
    let text=this.texts[i];
    if(!text) {
      text=this.texts[i]=this.scene.add.text(x,y,value,{
        resolution:density, fontFamily:'Georgia, "Microsoft YaHei UI", sans-serif', fontStyle:"bold",
        fontSize:"32px", color:"#fff8c9", stroke:"#060e24", strokeThickness:6,
      }).setOrigin(.5).setDepth(17.8);
    }
    text.setVisible(true).setText(value).setPosition(x,y).setScale(size/32).setAlpha(alpha);
  }

  private meter(m:Marker, color:number, radius=m.radius, width=4) {
    const g=this.paths!;
    g.lineStyle(width+2,0x080e1a,.8).strokeCircle(m.x,m.y,radius);
    if(m.progress<=0) return;
    const end=turn*(m.progress-.25);
    g.lineStyle(width,color,1).beginPath().arc(m.x,m.y,radius,-turn/4,end).strokePath();
    const x=m.x+Math.cos(end)*radius, y=m.y+Math.sin(end)*radius;
    g.fillStyle(0xfff7d9).fillCircle(x,y,width*.75);
  }

  private embers(x:number, y:number, t:number, spread:number) {
    for(let i=0;i<3;i++) {
      const f=(t*.69+i/3)%1;
      const drift=Math.sin(i*8.3+f)*spread;
      this.image("spark",x+drift,y-f*spread*1.64,12+i*2,16.9,Math.sin(f*Math.PI));
    }
  }

  update(markers:Marker[], timeMs:number):void {
    this.used=this.labels=0;
    if(!this.paths && markers.length) this.paths=this.scene.add.graphics().setDepth(13);
    this.paths?.clear().setVisible(markers.length>0);
    const quiet=this.calm();
    const time=quiet?0:timeMs*.001;
    for(const m of markers) {
      const { type,x,y,radius:r,active,progress:p,label }=m;
      const d=r*2.56; // The 100-unit circle inside a 128-unit padded texture.
      const t=quiet?0:time+(type==="soul"||type==="pylon"?(x+y)*.021:0);
      const breath=Math.sin(t*3.3);
      const glow=.82+.15*breath;
      switch(type) {
        case "beacon":
          this.image("sanctuary",x,y,d,10,.88);
          this.meter(m,p>.3?gold:warning,r-4,4);
          this.image("beacon",x,y-3,124,15);
          this.image("spark",x,y-20,23+6*breath,15.5,glow);
          if(!quiet) this.embers(x,y-11,t,28);
          this.label(label,x,y+33,21);
          break;
        case "rune":
          this.image("sanctuary",x,y,d,10,active?1:.45);
          this.image("rune",x,y,d,11,active?1:.64,active?time*.28:0);
          if(active) this.image("crosshair",x,y,d,13.5,glow);
          this.label(label,x,y-1,active?31:23,active?1:.68);
          break;
        case "zone":
          this.image("compass",x,y,d,10,.86,time*.27);
          this.image("sanctuary",x,y,d,11,.95);
          this.image("rune",x,y,78,12);
          this.label(label,x,y,24);
          this.meter(m,sea,r-5,5);
          break;
        case "seed":
          if(active) this.image("sanctuary",x,y,d,10,.91);
          if(active && !quiet) this.embers(x,y+10,t,22);
          this.image("seed",x,y+breath*(active?3:1),active?86:39,17.1);
          break;
        case "home":
          this.image("sanctuary",x,y,d,10,active ? .98 : .46);
          this.image("roost",x,y,109,11,active?1:.65);
          if(active) this.image("crosshair",x,y,d,13.5,glow);
          break;
        case "mark":
          this.image("crosshair",x,y,d,18.8,1,time*.75);
          this.image("emblem",x,y-r-10+breath*2,66,23.1);
          break;
        case "boat":
          this.image("sanctuary",x,y,d,10,active ? .85 : 1);
          if(active) {
            this.image("water",x,y+14,156,11,.59);
            if(!quiet) {
              for(let i=0;i<2;i++) {
                const f=(time*.77+i*.5)%1;
                this.image("wake",x-6-24*f,y+21+23*f,87+21*f,13.8,Math.sin(f*Math.PI)*.83);
              }
            }
          }
          else this.image("crosshair",x,y,d,11,glow);
          this.meter(m,active?sea:gold,r-6,3);
          this.image("skiff",x,y+breath*2.3,112,15.4,1,Math.sin(t*2.4)*.07);
          break;
        case "waypoint":
          this.image("pennant",x,y+breath*2,d*1.11,11);
          break;
        case "meteor":
          this.image("danger",x,y,d,12.5);
          this.image("fire",x,y,d,12.6,.24+.64*p);
          this.image("warning",x,y,77+15*p,13.1);
          this.meter(m,warning,r-6,4);
          this.paths!.lineStyle(2.5,0xffac96,.93).strokeCircle(x,y,r*(1-p));
          break;
        case "pylon":
          this.image("crosshair",x,y,d,11,glow);
          this.image("altar",x,y,118,19.2);
          this.image("spark",x,y-37,15+4*breath,19.4,glow);
          break;
        case "soul":
          this.image("water",x,y,97,10,.66);
          this.image("soul",x,y+breath*3,71,17.2,.94);
          if(!quiet) this.embers(x,y+8,t,23);
          this.meter(m,p<.25?gold:sea,r-1,2.5);
          break;
        case "moon":
          this.image("moon",x,y,d,10,1,time*.095);
          if(!active) this.image("crosshair",x,y,d,11,glow);
          if(!quiet) for(let i=0;i<6;i++) {
            const a=t*.32+i*turn/6;
            const drift=r*(.66+.11*Math.cos(i+t*1.6));
            this.image("spark",x+drift*Math.cos(a),y+drift*Math.sin(a),14,12,.54+.39*Math.sin(i+t*3.1));
          }
          if(p>0) this.meter(m,warning,r+6,3.5);
          break;
        case "gate":
          this.image("aperture",x,y,d*(.79+p*.21),12.5,.85+.15*p,time*1.17);
          this.meter(m,warning,r,3);
          this.label(label,x,y,17);
          break;
      }
    }
    for(let i=this.used;i<this.images.length;i++) this.images[i].setVisible(false);
    for(let i=this.labels;i<this.texts.length;i++) this.texts[i].setVisible(false);
  }
}
