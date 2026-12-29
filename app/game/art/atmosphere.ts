import { glow, icon, linear, repeat, spark, type Illustration } from "./vector";

const hues=["#ffab56","#6cedff","#c68fff","#99ff9c"];
const shapes=[
  '<path fill="url(#fil)" d="M-27 0C-13 2-15-7-7-6L-11-9Q-1-9 6-3Q14 1 2 6Q-9 9-17 3L-11 3Z"/><path fill="#fff4ad" d="M-17 0Q-8 2-6-4L-5-1L1-4Q10 0 2 4L-7 4Z"/>',
  '<path d="M-30 0H7M-10-6L-3 0-10 6M-21-4L-16 0-21 4" stroke="#a9f9ff" stroke-width="2" fill="none"/><path d="M-11-1L0-6 11 0 0 6-11 1-3 0Z" fill="url(#fil)" stroke="#d4fcff"/><path d="M0-5L9 0H1Z" fill="#fff"/>',
  '<path d="M-29 4L-12-3-17 3-2-4-8 2 6-2" stroke="#d5aeff" stroke-width="2.6" fill="none"/><path d="M0-8L7-3 6 5-3 8-8 0Z" fill="url(#fil)" stroke="#fbccff"/><path d="M-3 5L-1 1H-5L4-5 1-1H4Z" fill="#fff"/>',
  '<path d="M-21 1Q-4-7 7 0Q-4 7-21 1M-8 0Q-11-11 0-4L4 0Q-2-2-5 0Q-11 9-15 6Z" fill="url(#fil)" stroke="#e0ffb0"/><circle r="4" fill="#ffe9ad"/>',
];

export function atmosphere():Record<string,Illustration>{
  const art:Record<string,Illustration>={};
  ["ember","frost","storm","bloom"].forEach((id,i)=>{
    art["bolt-"+id]=icon(64,48,`<defs>${glow("l",hues[i])}${linear("fil",["#fff",hues[i],"#3943ac"])}</defs>
      <ellipse rx="22" ry="18" fill="url(#l)"/>${shapes[i]}<circle r="2.9" fill="white"/>`);
  });
  art["sun-shaft"]=icon(360,320,`<defs>
    <linearGradient id="shaft" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/>
    <stop offset=".2" stop-color="#fff" stop-opacity=".5"/><stop offset=".67" stop-color="#fff" stop-opacity=".11"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs><g fill="url(#shaft)">${repeat(19,i=>{
      const x=-156+(i*65%116);
      const w=2+((i*11+5)%23);
      return `<path opacity="${.18+(i%3)*.18}" d="M${x}-160h${w}l${160+i*3} 320h-${w*2}Z"/>`;
    })}</g>`);
  art["petal-0"]=icon(44,28,'<g fill="none" stroke="#87eeff" stroke-width="1.2"><ellipse rx="18" ry="6" opacity=".72"/><ellipse rx="12" ry="4"/><path d="M-11 8Q0 11 11 8M-8-9Q0-11 9-9"/></g>');
  art["petal-1"]=icon(31,31,'<path d="M-10 10Q-15-6 11-10Q7 9-10 10Z" fill="#b8e568"/><path d="M-12 13L7-6" stroke="#ffe5a6" stroke-width="1.7"/>');
  art["petal-2"]=icon(30,30,`<g fill="#d4afff">${spark}<g transform="rotate(26) scale(1.6)" opacity=".55">${spark}</g></g>`);
  art["petal-3"]=icon(25,42,'<path d="M-3 0L2-15 4-2-1 17Z" fill="#ffc37d"/><path d="M-1-2L1-8 2 3-2 7Z" fill="#fff3ab"/>');
  art["halo"]=icon(214,214,`<defs>${glow("halo","#fff")}</defs><circle r="107" fill="url(#halo)"/>`);
  art["impact-flare"]=icon(82,64,`<g fill="white">${repeat(9,i=>`<path transform="rotate(${i*40})" d="M1-4L0-${i%3?19:29}-2-6Z"/>`)}</g>`);
  return art;
}
