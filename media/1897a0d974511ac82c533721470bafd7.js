/* arenas do Ânima: clima e destruição (WebGPU) */
window.ANIMAR=(()=>{
const ARENAS={};
ARENAS.maria={nome:'Muralha Maria',regra:'No início do turno, o time perde 10 de HP máximo.',reacao:['Quando tira HP máximo','Atingir seu time','Atingir o inimigo'],fy:.058,dur:3.2,ordem:['calmo','vento','noite','cerco'],tinge:`return mix(mix(c,c*vec3f(.24,.33,.66),u.noite),c*vec3f(1.05,.80,.70),ss(.8,1.4,u.calor));`,n:[226,396],par:['nuv','som','noite','calor','vap','cam','raio','luz','vento','av','vfa'],int:['nuv','vfa'],
climas:{calmo:{n:'Fim de tarde',d:'Nuvens lentas, vapor subindo, canal brilhando e alguns pássaros.',v:{nuv:.0045,som:.55,noite:0,calor:.35,vap:.9,vfa:.9,cam:.7,raio:.8,luz:1,vento:0,av:3}},vento:{n:'Ventania',d:'Nuvens rápidas, sombras correndo pela cidade e bandos de pássaros.',v:{nuv:.0150,som:1,noite:0,calor:.35,vap:1.5,vfa:1.5,cam:1.2,raio:1.15,luz:1,vento:1,av:6}},noite:{n:'Anoitecer',d:'Céu azul-escuro e as luzes da cidade piscando.',v:{nuv:.0050,som:.35,noite:.92,calor:.75,vap:.95,vfa:.95,cam:.8,raio:.55,luz:1,vento:0,av:1}},cerco:{n:'Cerco do Titã',d:'Vapor forte, brasas no ar e o Titã aceso entre os músculos.',v:{nuv:.0085,som:.8,noite:0,calor:1.5,vap:1.9,vfa:1.9,cam:1,raio:.35,luz:1,vento:.25,av:2}}},
abalo:`return exp(-max(q-.35,0.)*2.6)*ss(.25,.4,q)+.25*ss(0.,.35,q)*step(q,.35);`,
lib:/*wgsl*/`const DV=vec2f(.70,-.66);const FONTE=vec2f(.7125,.735);
fn jato(q:f32)->f32{return ss(.30,.48,q)*(1.-ss(1.5,2.7,q));}
fn nuvem(v:vec2f,vel:f32,ch:u32,z:f32)->vec4f{let p=vec2f(v.x-vel,v.y);let n=ru(p*vec2f(2.1,1.6)*z+vec2f(0.,u.t*.010));let w=(ru(p*1.3+u.t*.007).rg-.5)*.012;let q=p+w;let m=A(tM,q);let a0=select(m.g,m.r,ch==0u);if(a0<.004){return vec4f(0.);}let a=ss(.02+.20*n.r,.62+.38*n.r,a0*1.02)*sat(a0*3.);return vec4f(A(tN,q).rgb,a);}
fn poe(c:vec3f,n:vec4f)->vec3f{return mix(c,n.rgb,n.a);}
`,
fs:/*wgsl*/` var v=v0;let ja=select(0.,jato(q),q>=0.);
 // camera com profundidade: o muro anda mais que a cidade
 let cm=camera();let d=A(t2,v).g;v+=cm*(d-.4)*.020;let m2=A(t2,v);
 // calor em volta do tita
 let e=(v-vec2f(.70,.86))*vec2f(1.5,1.);let pe=exp(-dot(e,e)*26.);let tre=(ru(v*vec2f(5.,3.)+vec2f(0.,t*.35)).rg-.5)*.0026*pe*(u.calor+ja*.9);
 // peito do tita respira
 let ti0=m2.r;let res=sin(t*1.25);let vv=v+tre+ti0*vec2f((.703-v.x)*.030*res*ss(.98,.78,v.y),.0010*res);
 var c=ruina(A(tF,vv).rgb,vv,vec3f(1.,.30,.06)*.16);
 // canal: ondulacao e brilho do sol
 let ag=A(tA,v).r;if(ag>.01){let n=ru(v*vec2f(9.,13.)+vec2f(t*.05,t*.035));let k=ru(v*vec2f(14.,20.)-vec2f(t*.06,t*.02));let w=A(tF,v+(n.rg-.5)*.010).rgb;let br=pow(ss(.38,1.,n.r*k.g*1.75),1.6);c=mix(c,w*(.86+.35*n.b)+vec3f(1.,.86,.55)*br*(.48-.22*u.noite),ag);}
 let L=dot(c,vec3f(.3,.59,.11));
 // sombra das nuvens correndo na cidade
 let vs_=v+vec2f(.030,-.050);let pA=vec2f(vs_.x-u.nuv,vs_.y);let pB=vec2f(vs_.x-u.nuv*1.55,vs_.y);let sb=max(A(tM,pA).r,A(tM,pB).g);let gr=ru(vec2f(v.x*.62-u.nuv*.8,v.y*.8)).r;let so=sat(sb*.75+ss(.52,.78,gr)*.85)*u.som;c*=1.-so*.52*(1.-ti0*.5);c+=vec3f(1.,.62,.22)*L*(1.-so)*.13*u.som*m2.b;
 // janelas da cidade
 let cx=ru(v*vec2f(23.,31.));let tw=.62+.38*sin(t*(1.+2.*cx.g)+cx.r*40.);let jan=ss(.30,.62,L)*m2.b*tw;
 if(u.noite>0.){let fr=c*vec3f(.24,.33,.66)+vec3f(.006,.012,.035);c=mix(c,fr,u.noite);c+=vec3f(1.,.56,.16)*jan*.82*u.noite+vec3f(1.,.42,.10)*m2.b*ss(.10,.5,L)*.16*u.noite;}
 else{c+=vec3f(1.,.55,.15)*jan*.16*u.luz;}
 // tita: brasa entre os musculos
 {let vr=ss(.25,.62,c.r-c.g*1.1)*ti0;let pu=.5+.5*sin(t*1.25+.6);c+=vec3f(1.,.16,.03)*vr*(u.calor*.32*pu+ja*1.5)+vec3f(1.,.45,.15)*ti0*pow(L,1.5)*ja*1.6;}
 // vapor do tita: duas fases do mesmo vapor avancando, para subir sem fim e sem emenda
 {let k=sat((v.x-FONTE.x)*3.4);let dir=normalize(mix(vec2f(.50,-.86),vec2f(.93,-.36),ss(.25,.9,k)));let lg=(.050+.035*k)*(1.+.6*ja);var sc=vec3f(0.);var sa=0.;for(var j=0;j<2;j++){let ph=fract(u.vfa*.17+f32(j)*.5);let w=1.-abs(2.*ph-1.);let n=(ru(v*vec2f(2.6,2.6)-DV*u.vfa*.05+f32(j)*.37).rg-.5)*.030;let z=v-dir*(ph-.5)*lg+n*(ph-.5)*1.6;let a=A(tM,z).b;sc+=A(tN,z).rgb*w*a;sa+=a*w;}
  let n=ru(v*vec2f(1.9,2.1)-DV*u.vfa*.075);let n2=ru(v*vec2f(4.3,4.7)-DV*u.vfa*.13);let den=ss(.02,.60,sa*(.62+.75*n.r)-.10*n2.r);let lz=.86+.36*n2.g;var vc=sc/max(sa,.001)*lz;vc=mix(vc,vc*vec3f(.42,.50,.86),u.noite);vc=mix(vc,vc*vec3f(1.05,.76,.62)+vec3f(.08,.015,0.),sat(u.calor*.55)*exp(-k*1.8));c=mix(c,vc,den*.97);}
 // nuvens andando
 {var a=nuvem(v,u.nuv,0u,1.);var b=nuvem(v,u.nuv*1.55,1u,.8);let nt=vec3f(.33,.40,.74);a=vec4f(mix(a.rgb,a.rgb*nt,u.noite),a.a*.97);b=vec4f(mix(b.rgb,b.rgb*nt,u.noite),b.a*.98);let qu=vec3f(.90,.72,.62);let kc=sat(u.calor-.6);a=vec4f(a.rgb*mix(vec3f(1.),qu,kc),a.a);b=vec4f(b.rgb*mix(vec3f(1.),qu,kc),b.a);c=poe(c,a);c=poe(c,b);}
 // ventania: fiapos de nuvem rapidos por cima
 if(u.vento>0.){let y=v.y+.10*v.x+.03*sin(v.x*2.6+1.);let n=ru(vec2f(v.x*.26-t*.045,y*.85));let n2=ru(vec2f(v.x*.50-t*.090,y*2.1+.3));let n3=ru(vec2f(v.x*1.1-t*.16,y*5.1));let f=ss(.48,1.,n.r*.62+n2.g*.42)*(.45+.75*n3.r)*u.vento;c=mix(c,vec3f(.96,.82,.66),f*.42);}
 // raios de sol
 {let o=v-vec2f(1.10,-.42);let an=atan2(o.y,-o.x);let l=length(o);let n=ru(vec2f(an*1.15+t*.006,t*.010)).r;let n2=ru(vec2f(an*3.1-t*.010,.4+t*.014)).g;let f=ss(.42,.95,n*.7+n2*.45)*ss(1.35,.45,l);c+=mix(vec3f(1.,.66,.24),vec3f(.35,.50,1.)*.65,u.noite)*f*.42*u.raio*(1.-ti0*.4);}
 // cerco: ar quente e cinza
 if(u.calor>.8){let g=dot(c,vec3f(.3,.59,.11));c=mix(vec3f(g),c,.90)*vec3f(1.08,.86,.76);let n=ru(v*vec2f(1.1,1.4)+vec2f(-t*.02,t*.03));c+=vec3f(.55,.13,.03)*ss(.45,.95,n.r)*ss(.35,1.,v.y)*.26*(.8+.2*sin(t*2.1));}
 // ---- a Muralha cobra o HP maximo ----
 if(q>=0.&&q<3.2){
  // clarao no tita e onda no muro
  let o=(v-FONTE)*vec2f(1.5,1.);let l=length(o);let ca=ss(0.,.34,q)*(1.-ss(.34,.62,q));c+=vec3f(1.,.42,.14)*(exp(-l*9.)*ca*1.5+exp(-l*30.)*ca*2.);let R=(q-.36)*1.5;if(R>0.){c+=vec3f(1.,.74,.50)*exp(-pow((l-R)*34.,2.))*exp(-R*2.4)*.8;}
  // onda de vapor que varre o lado atingido
  let lx=select(1.-s.x,s.x,u.lado<.5);let sg=select(-1.,1.,u.lado>.5);let rr=length(o);let aa=atan2(o.y,o.x*sg);let fr=ss(rr-.05,rr+.35,(q-.36)*2.3);let n=ru(vec2f(rr*.55-q*1.05,aa*.42+.2));let n2=ru(vec2f(rr*1.4-q*2.1,aa*1.25));let cone=ss(1.25,.35,abs(aa+.12));let de=fr*cone*ss(.50,.95,n.r*.68+n2.g*.44)*(1.-ss(1.,2.2,q));let vq=mix(vec3f(1.,.93,.86),vec3f(1.,.52,.26),ss(.95,.35,q));c=mix(c,mix(vq,vq*vec3f(.46,.54,.92),u.noite*ss(.5,1.,q)),de*.46);
  c+=vec3f(1.,.20,.07)*ss(.26,0.,lx)*(ss(.7,1.0,q)*(1.-ss(1.2,2.2,q)))*.30;}
return c;`,
sp:/*wgsl*/` var P=vec2f(0.);var r=vec2f(.01);var g=0.;var c=vec4f(1.);var k=vec4f(0.,a);var prof=.6;
 if(i<54u){ // passaros em bandos
  let bd=i/9u;let j=f32(i%9u);let f=f32(bd);if(f>=u.av){return fora();}let T=34.+13.*ha(f+3.);let ph=fract(t/T*(1.+.35*u.vento)+ha(f*5.1+.7));let sg=select(-1.,1.,bd%2u==0u);
  let l=vec2f(select(1.15,-.15,sg>0.)+sg*1.30*ph,.18+.62*ha(f*3.3+1.)-.16*ph+.05*sin(ph*9.+f));let s=(.55+.75*l.y)*(.8+.4*a.y);
  let lin=select(-1.,1.,(i%2u)==0u)*ceil(j*.5);P=l+vec2f(-sg*abs(lin)*.017,lin*.012)*(.7+.5*l.y)+vec2f(sin(t*.7+a.x*20.),cos(t*.9+a.y*20.))*.0035;r=vec2f(.0098*s);g=sg*(-.10+.12*sin(t*.5+n));
  let ba=sin(t*(7.+3.*a.z)+a.x*6.28)*ss(-.35,.25,sin(t*.8+a.y*9.));k=vec4f(1.,ba,sg,0.);c=vec4f(mix(vec3f(.16,.10,.07),vec3f(.05,.06,.12),u.noite),.92);prof=.8;}
 else if(i<96u){ // fumaca das chamines
  let j=i-54u;let ch=f32(j%14u);let L=5.5+2.*a.z;let e=fract(t/L+a.x);let p0=vec2f(.36+.36*ha(ch*3.7+1.),.40+.29*ha(ch*7.9+4.));P=p0+vec2f(.020*e+.010*e*e*(1.+3.*u.vento),-.045*e);r=vec2f(.004+.013*e);k=vec4f(2.,a.x,a.y,.55+.4*e);c=vec4f(mix(vec3f(.86,.74,.62),vec3f(.26,.28,.44),u.noite),.30*ss(0.,.15,e)*ss(1.,.35,e));prof=.45;}
 else if(i<136u){ // baforadas novas saindo da nuca do tita
  let e=fract(u.vfa/3.4+n*.0247*1.0+a.x*.3);let e2=e*e;let D=mix(vec2f(.50,-.80),vec2f(.95,-.42),e);P=FONTE+D*(.010+.235*e)*vec2f(.86,1.15)+(a.yz-.5)*.075*e;r=vec2f(.007+.047*e*(.7+.6*b.x));g=a.y*6.28+t*(a.z-.5)*.5;k=vec4f(5.,.55+.40*a.x,a.y,.10+.62*e);let q0=mix(vec3f(1.06,1.04,1.02),vec3f(.98,.66,.50),sat(u.calor-.5));r*=1.35;c=vec4f(mix(q0,vec3f(.42,.50,.86),u.noite),.72*ss(0.,.08,e)*ss(1.,.45,e)*min(u.vap,1.25));prof=.85;}
 else if(i<226u){ // poeira de luz (calmo) ou brasa e cinza (cerco)
  let L=8.+7.*a.z;let e0=t/L+a.x;let e=fract(e0);let s=floor(e0);let x=ha(n*1.3+s*3.1);let br=u.calor>.8;let sobe=select(.16,.62,br);P=vec2f(x+.05*sin(e*6.+n)+u.vento*.45*e,1.02*ha(n*2.9+s)+.10-sobe*e);let bz=b.z*b.z;r=vec2f(.0011+.0021*bz)*select(1.,1.35,br);k=vec4f(3.,a.x,a.y,0.);let ci=.45+.55*sin(t*(2.+5.*a.y)+n);let cor=select(mix(vec3f(1.,.78,.40),vec3f(1.,.62,.28),u.noite),mix(vec3f(1.,.30,.06),vec3f(1.,.62,.20),b.y),br);c=vec4f(cor*(.55+.9*bz)*ci*sin(PI*e)*select(.75,1.5,br),0.);if(!br&&i>180u){return fora();}prof=.9;}
 else if(i<316u){ // reacao: jato de vapor
  let q1=u.rt-.34-.75*a.x;if(u.rt<0.||q1<0.||q1>1.55){return fora();}let e=q1/1.55;let sg=select(-1.,1.,u.lado>.5);let al=select(.74,.34,u.lado>.5);let an=(b.y-.62)*.95;let v=vec2f(sg*al*(.35+.95*b.x)*cos(an),sin(an)*.62-.05);let av=1.-exp(-q1*2.7);P=FONTE+v*av+vec2f(0.,-.06*q1*q1);let ta=.020+.120*av*(.55+.75*b.z);r=vec2f(ta*(1.25+.5*exp(-q1*3.)),ta*.80);g=atan2(v.y*1.5,v.x)+select(0.,PI,sg<0.)+(a.z-.5)*.5;k=vec4f(5.,a.y,a.z,.02+.86*e);let qt=exp(-q1*4.2);let dia=mix(vec3f(1.05,1.02,1.),vec3f(.46,.54,.92),u.noite);c=vec4f(mix(dia,vec3f(1.25,.60,.30),qt),.66*ss(0.,.05,e)*ss(1.,.35,e));prof=.9;}
 else if(i<356u){ // reacao: pedras que caem do topo do muro
  let q1=u.rt-.40-.35*a.x;if(u.rt<0.||q1<0.||q1>1.5){return fora();}let x=.24+.56*b.x;let topo=.742+.02*cos((x-.52)*5.)-.32*max(x-.72,0.)*2.2-.10*pow(max(.30-x,0.)*8.,2.)*.1;P=vec2f(x+(a.y-.5)*.05*q1,topo-.05*a.z*q1*2.+.42*q1*q1);r=vec2f(.0028+.0085*b.z*b.z);g=n+q1*(a.z-.5)*14.;k=vec4f(4.,a.x,a.y,a.z);c=vec4f(vec3f(.62,.50,.36)*mix(1.,.4,u.noite),ss(1.5,1.1,q1));prof=.95;}
 else{ // reacao: po das pedras
  let q1=u.rt-.42-.3*a.x;if(u.rt<0.||q1<0.||q1>1.7){return fora();}let x=.22+.60*b.x;P=vec2f(x,.752+.10*q1+.06*b.y);r=vec2f(.018+.050*q1);g=a.y*6.;k=vec4f(2.,a.y,a.z,.45+.3*q1);c=vec4f(vec3f(.70,.58,.44)*mix(1.,.4,u.noite),.26*ss(0.,.15,q1)*ss(1.7,.4,q1));prof=.95;}
 return mk(P,r,g,k,c,prof);`};
ARENAS.cell={nome:'Arena do Cell',regra:'Campo neutro, sem regra extra.',reacao:null,fy:-.055,dur:3,ordem:['dia','vento','tarde','noite','temp'],tinge:`return mix(mix(mix(c,c*vec3f(1.,.60,.45),u.tarde),c*vec3f(.165,.250,.480),u.noite),c*vec3f(.36,.44,.52),u.temp);`,n:[330,330],par:['nuv','cam','vento','tarde','temp','sol','poe','vfa','folh','noite'],int:['nuv','vfa'],
climas:{dia:{n:'Dia claro',d:'Nuvens passando, brisa na grama e pontinhos de luz no ar.',v:{nuv:.0050,cam:.7,vento:.30,vfa:.45,sol:1,poe:1,folh:.15}},
 vento:{n:'Ventania no campo',d:'A grama ondula de verdade, nuvens rápidas, sombras correndo e capim voando.',v:{nuv:.0190,cam:1.1,vento:1,vfa:1.25,sol:1,poe:.5,folh:1}},
 tarde:{n:'Pôr do sol',d:'Céu laranja e roxo, luz baixa no ringue e vaga-lumes na grama.',v:{nuv:.0040,cam:.7,vento:.25,vfa:.4,tarde:1,sol:.7,poe:1,folh:.1}},
 noite:{n:'Noite',d:'Lua cheia, estrelas, o ringue prateado e vaga-lumes na grama.',v:{nuv:.0035,cam:.6,vento:.25,vfa:.4,noite:1,poe:1,folh:.1}},
 temp:{n:'Tempestade',d:'Nuvens pesadas, chuva, raios e o ringue molhado refletindo o clarão.',v:{nuv:.0230,cam:1,vento:.85,vfa:1.1,temp:1,poe:0,folh:.35}}},
fs:/*wgsl*/`var v=v0;let d=A(t2,v).g;v+=camera()*(d-.4)*.020;
 let m=A(tM,v);let m2=A(t2,v);let gr=m.b;let W=max(m.g,caiu(v)*ss(.186,.150,v.y));let pz=ss(.24,1.,v.y);
 // onda de vento que corre pela grama
 let oc=vec2f(v.x*mix(3.2,1.1,pz)-u.vfa*.16,v.y*mix(9.,3.,pz)+u.vfa*.02);let o1=ru(oc*.55);let o2=ru(oc*1.7+.3);let on=o1.r*.65+o2.g*.35;
 let dx=(on-.5)*mix(.003,.013,pz)*(.35+u.vento)*gr+sin(v.x*160.+t*7.+on*9.)*.0007*u.vento*gr*pz;var c=ruina(A(tF,v+vec2f(dx,dx*.35)).rgb,v+vec2f(dx,dx*.35),vec3f(0.));let ca=caiu(v);
 let br=ss(.50,.86,on);c*=1.+gr*(br*.52-.16)*(.35+.75*u.vento);c+=vec3f(.30,.34,.06)*br*gr*lum(c)*(.25+.6*u.vento)*(1.-u.temp);
 // sombra de nuvem no chao
 let sn=ru(vec2f(v.x*.42-u.nuv*.9,v.y*.75+.1)).r;let so=ss(.46,.88,sn)*(1.-W)*ss(.27,.40,v.y);c*=1.-so*mix(.25,.12,u.temp)*(1.-.75*m2.b);
 let L=lum(c);
 // ceu
 if(W>.003){let y=v.y;var ceu=c;
  let g1=mix(vec3f(.20,.10,.36),vec3f(1.,.47,.20),ss(.00,.205,y));let g2=mix(vec3f(.075,.10,.14),vec3f(.27,.33,.38),ss(.0,.24,y));ceu=mix(ceu,g1+vec3f(.55,.32,.08)*exp(-pow((y-.215)*16.,2.)),u.tarde);ceu=mix(ceu,g2,u.temp);if(u.noite>0.){ceu=mix(ceu,mix(vec3f(.010,.020,.075),vec3f(.085,.150,.340),ss(0.,.23,y)),u.noite)+vec3f(.82,.90,1.)*estrela(v,t)*u.noite*ss(.23,.12,y);let lu=lua(v,vec2f(.640,.110),.046);ceu=ceu*(1.-lu.a*u.noite)+lu.rgb*u.noite;}
  // sol
  let sp_=(v-vec2f(mix(.80,.505,u.tarde),mix(-.03,.198,u.tarde)))*vec2f(1.5,1.);let sl=length(sp_);ceu+=mix(vec3f(1.,.96,.80),vec3f(1.,.62,.22),u.tarde)*(exp(-sl*7.)*.30+exp(-sl*sl*900.)*1.2*u.tarde+exp(-sl*22.)*.55*u.tarde)*u.sol;
  // duas camadas da nuvem pintada, em profundidades diferentes
  let w=(ru(v*1.7+t*.008).rg-.5)*.010;for(var k=0;k<2;k++){let fk=f32(k);var p=vec2f(v.x*mix(.70,1.,fk)-u.nuv*mix(.55,1.,fk)+.33*(1.-fk),v.y*mix(1.25,1.,fk))+w;let a0=A(tM,p).r;if(a0>.004){var nc=A(tN,p).rgb;let nl=lum(nc);nc=mix(nc,mix(vec3f(.42,.20,.38),vec3f(1.,.70,.48),ss(.45,1.,nl)),u.tarde);nc=mix(nc,vec3f(.30,.34,.40)*nl,u.temp);nc=mix(nc,vec3f(.17,.24,.46)*(.4+.8*nl),u.noite);ceu=mix(ceu,nc,ss(.03,.75,a0)*mix(.70,.97,fk));}}
  if(u.temp>0.){let n=ru(vec2f(v.x*.55-u.nuv*.7,y*1.35));let n2=ru(vec2f(v.x*1.5-u.nuv*1.6,y*3.6)+n.rg*.12);let de=ss(.28,.80,n.r*.62+n2.g*.42+.20*(1.-y*4.));ceu=mix(ceu,mix(vec3f(.075,.095,.125),vec3f(.40,.45,.50),n2.r*n.g*1.5),de*u.temp*.93*ss(.225,.12,y));}
  c=mix(c,ceu,W);}
 // horizonte: nevoa clara
 c+=mix(vec3f(.55,.70,.75),vec3f(.95,.45,.20),u.tarde)*exp(-pow((v.y-.235)*18.,2.))*.10*(1.-u.temp)*(1.-m2.b)*(1.-.8*u.noite);
 // fim de tarde e tempestade no chao
 let ch=1.-W;let ga_=mix(c*vec3f(1.02,.66,.50)+vec3f(.050,.012,.045),vec3f(1.,.52,.22)*L,.30);let cs=ss(.95,.25,abs(v.x-.505)*1.6)*ss(1.,.25,v.y);c=mix(c,ga_*(.72+.50*cs),u.tarde*ch);c=mix(c,mix(vec3f(L),c,.62)*vec3f(.36,.44,.52),u.temp*ch);c=mix(c,vec3f(.225,.275,.315),exp(-pow((v.y-.225)*13.,2.))*.72*u.temp*(1.-m2.b));
 c=mix(c,c*vec3f(.165,.250,.480)+vec3f(.30,.42,.75)*pow(L,2.4)*(.14+.20*ss(.7,.1,distance(v,vec2f(.62,.55))))+vec3f(.004,.009,.024),u.noite*ch);
 // reflexo no ringue
 let ri=m2.r*(1.-m2.b);if(ri>.01){let po=ru(v*vec2f(2.2,3.6)+.13).r;let re=ru(vec2f(v.x*.9+u.nuv,(1.05-v.y)*.7)).g;c+=ri*vec3f(1.,.55,.28)*exp(-pow((v.x-.505)*mix(9.,4.5,v.y),2.))*(.10+.32*re)*u.tarde;let x=v.x*70.;let mo=ss(.22,1.,po);c+=ri*u.temp*(vec3f(.22,.27,.33)*mo*(.12+.42*re));
  // pingos no ringue
  if(u.temp>.05){let g=vec2f(v.x*26.,v.y*30.);let ce=floor(g);for(var j=0;j<2;j++){let h=h2(ce+f32(j)*31.);let ph=fract(t*1.5+h.z*9.+f32(j)*.5);let l=length((fract(g)-.25-.5*h.xy)*vec2f(1.,1.9));c+=ri*u.temp*vec3f(.65,.78,.90)*exp(-pow((l-ph*.40)*30.,2.))*(1.-ph)*.15;}}}
 // raios de sol
 {let f=leque(v,vec2f(mix(1.02,.505,u.tarde),mix(-.45,.17,u.tarde)),t,1.);let l=length((v-vec2f(mix(1.02,.505,u.tarde),mix(-.45,.17,u.tarde)))*vec2f(1.5,1.));c+=mix(vec3f(1.,.95,.70),vec3f(1.,.55,.22),u.tarde)*f*u.sol*(mix(ss(1.6,.5,l),ss(.9,.05,l),u.tarde))*.17;}
 // tempestade: relampago e chuva
 if(u.temp>.02){let r1=relam(t,4.7);let r2=relam(t+2.3,7.1);let fl=(r1.x+.7*r2.x)*u.temp;c+=c*vec3f(1.5,1.7,2.1)*fl+vec3f(.10,.12,.18)*fl*W;if(r1.x>.03){c+=vec3f(.80,.88,1.)*galho(v,.15+.7*ha(r1.z),.235,r1.z*3.)*min(r1.x*1.5,1.2)*W*u.temp;}if(r2.x>.03){c+=vec3f(.80,.88,1.)*galho(v,.15+.7*ha(r2.z+40.),.235,r2.z*5.+9.)*min(r2.x*1.5,1.2)*W*u.temp;}c=mix(c,vec3f(.42,.48,.54),.10*u.temp*(1.-W)*ss(.2,.5,ru(vec2f(v.x*.7-t*.05,v.y*2.)).r));c+=vec3f(.60,.70,.80)*chuva(s,t,.16)*.30*u.temp;}
 return c;`,
sp:/*wgsl*/`
 if(i<120u){ // luzinhas no ar / vaga-lumes
  let L=9.+7.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let bz=b.z*b.z;let x=ha(n*1.3+z*3.1)+.04*sin(e*7.+n)+u.vento*.35*e;let y=mix(1.02*ha(n*2.9+z)-.14*e,.36+.62*ha(n*2.9+z)-.05*e+.02*sin(t*.9+n),max(u.tarde,u.noite));let ci=.5+.5*sin(t*(1.6+4.*a.y)+n);let nt=max(u.tarde,u.noite);return mk(vec2f(x,y),vec2f(.0012+.0030*bz),0.,vec4f(3.,a.x,a.y,0.),vec4f(mix(vec3f(1.,.90,.55),vec3f(1.,.82,.28)*mix(1.,ci*1.6,.8),nt)*(.35+.9*bz)*sin(PI*e)*u.poe*1.1,0.),.9);}
 if(i<200u){ // capim e folhinhas
  let L=mix(7.,2.6,u.vento)*(.75+.6*a.z);let e0=t/7.*(1.+u.vento*1.7)*(1./(.75+.6*a.z))+a.x;let e=fract(e0);let z=floor(e0);if(ha(n*7.+1.)>u.folh){return fora();}let y0=.30+.75*ha(n*2.1+z*1.7);let pz=ss(.25,1.,y0);let P=vec2f(-.08+1.16*e,y0-.10*sin(e*3.+n)*pz-.07*sin(e*11.+n)*(.3+pz));return mk(P,vec2f(.0045,.0030)*(.35+1.1*pz)*(.7+.6*b.x),e*14.*(a.y-.3)+n,vec4f(6.,cos(t*(4.+5.*a.z)+n),0.,0.),vec4f(mix(vec3f(.42,.62,.14),vec3f(.80,.72,.26),b.y)*mix(1.,.62,u.temp)*mix(vec3f(1.),vec3f(1.,.62,.42),u.tarde),.95),.3+.6*pz);}
 if(i<224u){ // passaros
  let j=f32((i-200u)%8u);let f=f32((i-200u)/8u);let T=46.+17.*f;let ph=fract(t/T+ha(f*5.1+.7));let sg=select(-1.,1.,f!=1.);let l=vec2f(select(1.15,-.15,sg>0.)+sg*1.3*ph,.07+.05*f+.025*sin(ph*8.+f));let li=select(-1.,1.,(i%2u)==0u)*ceil(j*.5);let ba=sin(t*(7.+3.*a.z)+a.x*6.28)*ss(-.35,.25,sin(t*.8+a.y*9.));if(u.temp>.5){return fora();}
  return mk(l+vec2f(-sg*abs(li)*.012,li*.0065)+vec2f(sin(t*.7+a.x*20.),cos(t*.9+a.y*20.))*.002,vec2f(.0055),sg*-.06,vec4f(1.,ba,sg,0.),vec4f(mix(vec3f(.10,.14,.20),vec3f(.16,.06,.10),u.tarde),.80*(1.-u.temp)*(1.-.8*u.noite)),.1);}
 if(i<264u){ // poeira que o vento levanta da terra
  let e=fract(t/(3.6+2.*a.z)+a.x);let ld=select(0.,1.,b.x>.5);let y0=.55+.36*b.y;let P=vec2f(mix(.10-.05*b.z,.86+.1*b.z,ld)+.20*e,y0-.03*e);return mk(P,vec2f(.020+.055*e),a.y*6.,vec4f(2.,a.y,a.z,.50+.4*e),vec4f(mix(vec3f(.86,.68,.42),vec3f(.75,.42,.28),u.tarde),.34*ss(0.,.2,e)*ss(1.,.4,e)*u.vento*(1.-u.temp)),.7);}`};
ARENAS.konoha={nome:'Konoha',regra:'Quando alguém cai, os aliados recuperam 35 de HP e ganham +5 de dano.',reacao:['Quando um personagem cai','Curar seu time','Curar o inimigo'],fy:-.045,dur:3.2,ordem:['folha','outono','noite','chuva'],tinge:`return mix(mix(c,c*vec3f(.185,.270,.520),u.noite),c*vec3f(.50,.58,.64),u.chu);`,n:[300,480],par:['nuv','cam','vento','noite','out','chu','sol','vfa','folh','vag'],int:['nuv','vfa'],
climas:{folha:{n:'Vento da Folha',d:'Copas balançando, folhas verdes voando e nuvens finas no céu.',v:{nuv:.0040,cam:.7,vento:.55,vfa:.8,sol:1,folh:.45}},
 outono:{n:'Outono',d:'As árvores ficam laranja e vermelhas e a vila se enche de folhas caindo.',v:{nuv:.0060,cam:.8,vento:.8,vfa:1,sol:1.1,out:1,folh:1}},
 noite:{n:'Noite na vila',d:'Lua cheia, janelas acesas e vaga-lumes entre as árvores.',v:{nuv:.0030,cam:.6,vento:.3,vfa:.5,noite:1,folh:.12,vag:1}},
 chuva:{n:'Chuva',d:'Céu cinza, chuva fina, telhados molhados e um raio de vez em quando.',v:{nuv:.0110,cam:.7,vento:.75,vfa:1,chu:1,folh:.3}}},
abalo:`return .35*ss(.0,.3,q)*exp(-q*2.2);`,
lib:/*wgsl*/`fn sopro()->f32{return select(0.,janela(u.rt,.05,.5,1.6,2.9),u.rt>=0.);}
`,
fs:/*wgsl*/`var v=v0;let d=A(t2,v).g;v+=camera()*(d-.4)*.024;let sf=sopro();
 var W=A(tM,v).g;let f0=A(tM,v).b;let ve=u.vento+sf*.7;
 // folhagem: balanco grande do galho + tremor das folhas
 let g1=ru(vec2f(v.x*.9-u.vfa*.10,v.y*.8+u.vfa*.02)).rg-.5;let g2=ru(vec2f(v.x*3.6-u.vfa*.28,v.y*3.6)).rg-.5;let g3=ru(vec2f(v.x*11.-t*.35,v.y*11.+t*.12)).rg-.5;
 let de=(g1*.0165+g2*.0075)*(.3+ve)+g3*.0022*(.4+ve);var c=ruina(A(tF,v+de*f0).rgb,v+de*f0,vec3f(0.));let ca=caiu(v);let fo=A(tM,v+de*f0).b*f0;
 var L=lum(c);let lz=ss(.10,.40,g1.x+g2.y*.7+.08);c+=vec3f(.30,.34,.05)*lz*fo*L*(.35+.5*ve)*(1.-u.chu)*(1.-u.out*.5);
 // outono
 if(u.out>0.){let n=ru(v*vec2f(1.7,1.4)+.3);let q0=mix(vec3f(1.55,.62,.12),vec3f(1.35,.26,.10),ss(.35,.70,n.r));let q1=mix(q0,vec3f(1.6,1.02,.22),ss(.60,.85,n.g));let oc=q1*L*(.80+.65*L);c=mix(c,oc,u.out*sat(fo*1.25));c=mix(c,c*vec3f(1.06,.97,.86),u.out*(1.-fo));}
 W=max(W,ca*ss(.04,.16,c.b-c.r)*ss(.165,.140,v.y));let jan=A(t2,v).r*(1.-ca);
 // ceu
 if(W>.003){var ceu=c;let y=v.y;ceu=mix(ceu,mix(vec3f(.008,.016,.060),vec3f(.055,.105,.260),ss(0.,.20,y)),u.noite);ceu=mix(ceu,mix(vec3f(.27,.32,.37),vec3f(.50,.55,.58),ss(0.,.19,y)),u.chu);
  if(u.noite>0.){ceu+=vec3f(.80,.88,1.)*estrela(v,t)*u.noite;let lu=lua(v,vec2f(.262,.078),.040);ceu=ceu*(1.-lu.a*u.noite)+lu.rgb*u.noite;}
  let w=(ru(v*1.7+t*.008).rg-.5)*.012;for(var k=0;k<2;k++){let fk=f32(k);let p=vec2f(v.x*mix(.72,1.,fk)-u.nuv*mix(.6,1.,fk)+.37*(1.-fk),v.y*mix(1.2,1.,fk))+w;let a0=A(tM,p).r;var nc=A(tN,p).rgb;nc=mix(nc,vec3f(.20,.27,.50),u.noite);nc=mix(nc,vec3f(.62,.66,.68),u.chu);ceu=mix(ceu,nc,ss(.05,.8,a0)*mix(.6,.95,fk));}
  let n=ru(vec2f(v.x*.55-u.nuv*1.3,y*2.0+.05*v.x));let n2=ru(vec2f(v.x*1.4-u.nuv*2.4,y*6.));let fi=ss(mix(.60,.25,u.chu),mix(1.,.8,u.chu),n.r*.65+n2.b*.42);ceu=mix(ceu,mix(mix(vec3f(1.),vec3f(.24,.31,.55),u.noite),mix(vec3f(.33,.37,.41),vec3f(.60,.64,.66),n2.r),u.chu),fi*mix(.55,.92,u.chu));c=mix(c,ceu,W);}
 // sol em leque, por tras da montanha
 {let o=vec2f(.90,-.35);let l=length((v-o)*vec2f(1.5,1.));c+=vec3f(1.,.86,.52)*leque(v,o,t,1.2)*ss(1.7,.4,l)*.11*u.sol;}
 // sombras de nuvem na montanha
 let sn=ru(vec2f(v.x*.5-u.nuv*1.1,v.y*.8+.2)).r;c*=1.-ss(.52,.82,sn)*.26*(1.-W)*u.sol;
 // noite: tudo azul, janelas acesas
 if(u.noite>0.){let ch=1.-W;L=lum(c);let lu=ss(.6,0.,distance(v*vec2f(1.5,1.),vec2f(.40,.12)));let nt=c*vec3f(.165,.245,.500)+vec3f(.005,.009,.027)+vec3f(.30,.42,.75)*pow(L,2.2)*(.16+.22*lu);c=mix(c,nt,u.noite*ch);
  let pi=.80+.20*sin(t*1.7+floor(v.x*60.)*2.1)*sin(t*.9+floor(v.y*50.));c=mix(c,vec3f(1.,.66,.26)*1.05*pi,jan*.92*u.noite);let jg=A(t2,v+vec2f(.006,.0)).r+A(t2,v-vec2f(.006,.0)).r+A(t2,v+vec2f(0.,.010)).r+A(t2,v-vec2f(0.,.010)).r+A(t2,v+vec2f(.012,.012)).r+A(t2,v+vec2f(-.012,.012)).r*(1.-ca);c+=vec3f(1.,.48,.13)*jg*.085*u.noite*(1.-ca);
  let ne=ru(vec2f(v.x*.6-t*.010,v.y*1.8)).r;c=mix(c,vec3f(.10,.15,.30),ss(.45,.9,ne)*ss(.40,.58,v.y)*ss(.85,.62,v.y)*.50*u.noite*(1.-f0));}
 // chuva
 if(u.chu>.02){let ch=1.-W;L=lum(c);c=mix(c,mix(vec3f(L),c,.62)*vec3f(.50,.58,.64),u.chu*ch);let te=ss(.32,.62,A(tF,v).b-A(tF,v).r*.6)*ch;c+=vec3f(.45,.55,.62)*te*ss(.55,.9,ru(v*vec2f(7.,16.)+vec2f(0.,-t*.22)).b)*.10*u.chu;let r1=relam(t,8.3);c+=c*vec3f(1.1,1.25,1.5)*r1.x*u.chu;if(r1.x>.03){c+=vec3f(.8,.88,1.)*galho(v,.2+.6*ha(r1.z),.20,r1.z*3.)*W*min(r1.x*1.4,1.)*u.chu;}
  let ne=ru(vec2f(v.x*.7-t*.018,v.y*1.6)).r;c=mix(c,vec3f(.55,.61,.65),ss(.35,.85,ne)*ss(.16,.40,v.y)*ss(.72,.45,v.y)*.42*u.chu*(1.-f0*.8));c+=vec3f(.66,.75,.82)*chuva(s,t,.13)*.26*u.chu;}
 // ---- os aliados de quem caiu se curam: a Vontade do Fogo levanta as folhas ----
 if(q>=0.&&q<DR){let cx=select(.18,.82,u.lado>.5);let k=janela(q,.10,.55,1.7,3.);let x=(s.x-cx)/.20;let ao=exp(-x*x*1.6);let y=s.y;let n=ru(vec2f(s.x*2.3+.1*sin(t),y*.55+q*.55));let n2=ru(vec2f(s.x*6.1,y*1.3+q*1.1));let su=ss(.36,.86,n.r*.62+n2.g*.45);let fr=ss(y-.25,y+.1,1.25-ss(.05,.9,q)*1.35+.0)*0.+ss(1.05-q*1.5,1.35-q*1.5,y);let co=mix(vec3f(1.,.72,.24),vec3f(.42,1.,.34),ss(.95,.35,y+.12*n.g));c+=co*ao*k*fr*(su*.26+.04);c+=c*co*ao*k*fr*.30;
  let e=(v-vec2f(cx,.93))*vec2f(1.5,4.2);let R=q*.75;c+=vec3f(.85,1.,.42)*exp(-pow((length(e)-R)*13.,2.))*exp(-q*1.9)*.85;}
 return c;`,
sp:/*wgsl*/`
 if(i<150u){ // folhas ao vento
  let vl=.55+.75*u.vento;let e0=t/(8.+5.*a.z)*vl+a.x;let e=fract(e0);let z=floor(e0);if(ha(n*7.+1.)>u.folh){return fora();}let y0=-.12+1.0*ha(n*2.1+z*1.7);let px=.35+1.25*b.x*b.x*b.x;let P=vec2f(-.10+1.20*e+.02*sin(e*17.+n),y0+(.24+.30*a.y)*e+.045*sin(e*9.+n)*px);
  let ver=mix(vec3f(.46,.74,.12),vec3f(.80,.92,.22),b.y);let ou=mix(vec3f(.92,.30,.08),vec3f(1.,.66,.14),b.y);var c=mix(ver,ou,u.out);c=mix(c,c*vec3f(.16,.24,.46),u.noite);c=mix(c,c*vec3f(.55,.62,.62),u.chu);
  return mk(P,vec2f(.0088,.0068)*px,e*9.*(a.y-.3)+n+.5*sin(t*1.3+n),vec4f(6.,cos(t*(2.2+3.*a.z)+n),0.,0.),vec4f(c,.97),.4+.5*px*.6);}
 if(i<210u){ // vaga-lumes
  let L=7.+6.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let P=vec2f(ha(n*1.3+z*3.1)+.05*sin(t*.5+n),.52+.46*ha(n*2.9+z)+.025*sin(t*.8+n*2.));let ci=ss(.1,1.,sin(t*(1.3+1.8*a.y)+n));return mk(P,vec2f(.0042+.0030*b.z),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(.78,1.,.30)*ci*sin(PI*e)*1.5*u.vag,0.),.8);}
 if(i<290u){ // po dourado no sol
  let L=9.+7.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let bz=b.z*b.z;return mk(vec2f(ha(n*1.3+z*3.1)+.15*u.vento*e,1.02*ha(n*2.9+z)-.10*e),vec2f(.0010+.0022*bz),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(1.,.86,.50)*(.3+.8*bz)*sin(PI*e)*min(u.sol,1.)*(.5+.5*sin(t*(2.+3.*a.y)+n)),0.),.85);}
 if(i<300u){return fora();}
 let cx=select(.18,.82,u.lado>.5);
 if(i<400u){ // redemoinho de folhas que sobe em volta do time
  let q1=q-.10-.75*a.x;if(q<0.||q1<0.||q1>2.1){return fora();}let e=q1/2.1;let h=1.10-1.25*e*(.75+.5*b.y);let an=a.y*TAU+q1*(4.2-1.4*b.x);let R=(.050+.105*b.x)*(1.+1.4*ss(.65,1.,e));let P=vec2f(cx+cos(an)*R,h+sin(an)*R*.38);let fr=.70+.45*sin(an);let ver=mix(vec3f(.40,.80,.14),vec3f(.95,.90,.26),b.y);let ou=mix(vec3f(1.,.34,.08),vec3f(1.,.74,.18),b.y);
  return mk(P,vec2f(.0098,.0076)*fr,an+n,vec4f(6.,cos(q1*(6.+5.*a.z)+n),0.,0.),vec4f(mix(ver,ou,u.out)*mix(1.,.75,u.noite),ss(0.,.1,e)*ss(1.,.8,e)),.95);}
 { // brasas verdes e douradas da cura
  let q1=q-.15-1.0*a.x;if(q<0.||q1<0.||q1>1.6){return fora();}let e=q1/1.6;let P=vec2f(cx+(b.x-.5)*.27+.012*sin(q1*7.+n),1.02-(.25+.80*b.y)*(1.-exp(-q1*1.9)));return mk(P,vec2f(.0035+.0065*b.z*b.z),0.,vec4f(3.,0.,0.,0.),vec4f(mix(vec3f(.40,1.,.34),vec3f(1.,.76,.26),step(.55,a.z))*sin(PI*sqrt(e))*1.7,0.),.95);}`};
ARENAS.carth={nome:'Templo de Carthenon',regra:'Todas as ultimates ficam bloqueadas.',reacao:['Quando tentam uma ultimate','Seu time tentou','O inimigo tentou'],fy:-.055,dur:2.8,ordem:['silencio','nevoa','luz','julg'],pre:`fn tom(c:vec3f)->vec3f{let L=lum(c);let v=mix(L*vec3f(1.75,.23,.17)+L*L*vec3f(.9,.50,.30),c,.10);let o=mix(L*vec3f(1.75,1.12,.44)+L*L*vec3f(1.1,.8,.35),c,.10);return mix(mix(c,v,u.rub),o,u.our);}`,tinge:`return tom(c)*mix(vec3f(.42,.66,1.12),vec3f(1.15),max(u.rub,u.our));`,n:[270,360],par:['cam','nev','feixe','rub','our','oho','run','nfa','poe'],int:['nfa'],
climas:{silencio:{n:'Silêncio',d:'O feixe azul oscila, névoa baixa no chão e os círculos respirando.',v:{cam:.8,nev:.55,nfa:.6,feixe:.8,oho:0,run:.35,poe:.8}},
 nevoa:{n:'Névoa do salão',d:'A névoa cobre o piso em ondas e as estátuas somem e reaparecem.',v:{cam:.9,nev:1.35,nfa:1.1,feixe:.55,oho:.35,run:.25,poe:.4}},
 julg:{n:'Julgamento',d:'Tudo fica vermelho, os olhos das estátuas acendem e as runas pulsam.',v:{cam:1,nev:.75,nfa:.9,feixe:.55,rub:1,oho:1,run:1,poe:.7}},
 luz:{n:'Luz sagrada',d:'O feixe vira ouro, atravessa o salão e acende o chão inteiro.',v:{cam:.8,nev:.45,nfa:.5,feixe:1.7,our:1,oho:.25,run:.8,poe:1.6}}},
abalo:`return ss(.62,.70,q)*exp(-max(q-.70,0.)*3.2)*1.15;`,
lib:/*wgsl*/`const CE=vec2f(.4167,.4800);
fn corl()->vec3f{return mix(mix(vec3f(.28,.66,1.),vec3f(1.,.16,.10),u.rub),vec3f(1.,.78,.36),u.our);}
// selo que tranca a ultimate
fn selo(p:vec2f,q:f32)->f32{let l=length(p);if(l>1.5){return 0.;}let a=atan2(p.y,p.x);var o=0.;o+=exp(-abs(l-1.)*70.)+.7*exp(-abs(l-.90)*90.)+.8*exp(-abs(l-.56)*80.);let b=abs(fract((a+q*1.3)/TAU*24.)-.5);o+=ss(.30,.18,b)*ss(.012,.0,abs(l-.95)-.022)*.75;
 for(var i=0;i<2;i++){let g=a-q*.9*select(1.,-1.,i==1)+f32(i)*PI/3.;let k=PI*2./3.;let m=(fract(g/k)-.5)*k;let dd=abs(l*cos(m)-.45);o+=exp(-dd*75.)*step(l,.915)*.75;}
 let c=abs(fract((a-q*.7)/TAU*6.)-.5);o+=exp(-pow((c-.5)*14.,2.))*exp(-abs(l-.73)*30.)*.9;return o;}
`,
fs:/*wgsl*/`var v=v0;let d=A(t2,v).g;v+=camera()*(d-.4)*.030;let m=A(tM,v);let m2=A(t2,v);let ma=m.g*(1.-caiu(v)*step(v.x,.86));let ca=caiu(v);var c=tom(ruina(A(tF,v).rgb,v,vec3f(.10,.45,1.)*.85));let kl=corl();
 let rz=select(0.,janela(q,.10,.35,1.2,2.4),q>=0.);
 // feixe que desce do teto: abre, fecha e varre de leve
 let o=v-vec2f(.977+.02*sin(t*.13),-.293);let an=atan2(o.y,-o.x*1.5);let l=length(o*vec2f(1.5,1.));let n=ru(vec2f(an*1.7+t*.010,t*.021));let n2=ru(vec2f(an*5.3-t*.016,.4+t*.03));let cone=exp(-pow((an-.735-.03*sin(t*.21))*5.6,2.));let f=cone*(ss(.25,.95,n.r*.65+n2.g*.45)*.9+.10)*ss(1.62,.55,l)*(.75+.25*sin(t*.7));let fg=ru(vec2f(v.x*2.-t*.03,v.y*2.+t*.02)).g;c+=kl*f*u.feixe*(.30+.22*fg)*(1.-ma*.9)*(1.-.75*rz);
 // luz no centro do circulo
 let e=(v-CE)*vec2f(1.5,3.35);let r=length(e);c+=kl*exp(-r*r*3.8)*(.10+.16*u.feixe)*(.8+.2*sin(t*.9))*m2.r;
 // runas do piso: pulso que sai do centro
 let ru_=m.r*(1.-ca);let pu=pow(.5+.5*cos(r*3.6-t*1.35),6.);c+=kl*ru_*(.18+1.25*pu)*u.run*(1.+.5*u.rub)+kl*ru_*rz*1.9;c+=kl*m2.r*pow(.5+.5*cos(r*3.6-t*1.35),14.)*.070*u.run*ss(4.2,1.,r);
 // relevos da parede
 let pw=ru(vec2f(v.x*1.2-t*.03,.3)).r;c+=(1.-ca)*kl*m.b*(ss(.45,.85,pw)*(.35+.8*u.run)+rz*.9)*.62;
 // fio do machado
 {let bx=ss(.0,.12,ma)*(1.-ss(.55,.95,A(tM,v+vec2f(-.007,-.003)).g))*ss(.72,.69,v.x)*0.+exp(-pow((v.x-.694-.55*pow(v.y-.44,2.))*85.,2.))*ma*ss(.23,.30,v.y)*ss(.86,.60,v.y);let va=exp(-pow((v.y-fract(t*.085)*1.8+.2)*9.,2.));c+=kl*bx*(.20+1.5*va+rz*1.2);c*=1.-ma*.25*u.rub;}
 // nevoa rasteira em perspectiva
 {let pz=ss(.18,1.,v.y);let ps=vec2f((v.x-.5)*1.10,v.y*2.1);let a1=ru(ps*.55+vec2f(-u.nfa*.020,u.nfa*.006));let a2=ru(ps*1.35+vec2f(-u.nfa*.045,-u.nfa*.010)+a1.rg*.18);let de=ss(.36,.88,a1.r*.62+a2.g*.46)*ss(.17,.36,v.y);let al=sat(de*.62*u.nev)*(1.-ma*.55);let nz=mix(kl*.13+vec3f(.020,.035,.075)*(1.-u.rub),kl*.46+vec3f(.10),a2.r*a1.g*1.3);c=mix(c,nz*(.55+.6*exp(-r*r*.7)),al);}
 // ---- ultimate bloqueada: o juizo cai em quem tentou ----
 if(q>=0.&&q<DR){let cx=select(.17,.83,u.lado>.5);let as_=u.res.x/u.res.y;let b=vec2f((s.x-cx)*as_,s.y-.50);let k=janela(q,.60,.70,.95,2.3);let w=.17+.05*s.y;c+=mix(kl,vec3f(1.),.35)*exp(-pow(b.x/w,2.)*1.7)*k*(.36+.22*ru(vec2f(s.x*4.,s.y*.6-q*1.5)).r);c*=1.-.45*janela(q,.05,.5,1.4,2.6)*(1.-exp(-pow(b.x/.30,2.)));
  let z=mix(2.1,1.,ss(.08,.66,q))*(1.+.10*exp(-max(q-.68,0.)*9.)*step(.68,q));let R=.335*z;let se=selo(b/R,q*(1.-.8*ss(.6,.75,q)))*janela(q,.05,.30,1.5,2.5);c+=mix(kl,vec3f(1.),.30)*se*.95;c+=kl*exp(-abs(length(b)-(q-.66)*.95)*16.)*step(.66,q)*exp(-(q-.66)*3.)*1.1;
  // barra que risca o selo
  let g=vec2f(b.x*.7071+b.y*.7071,-b.x*.7071+b.y*.7071)/.335;let va=ss(.66,.80,q)*janela(q,.6,.7,1.5,2.5);c+=mix(vec3f(1.,.25,.18),vec3f(1.),.25)*exp(-abs(g.y)*36.)*step(abs(g.x),va*.98)*1.25;}
 return c;`,
sp:/*wgsl*/`
 if(i<150u){ // po no feixe
  let L=9.+8.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let al=ha(n*1.3+z*3.1);let P=vec2f(mix(.76,.44,al)+(b.x-.5)*.22,mix(-.02,.46,al)+(b.y-.5)*.10+.06*e);let bz=b.z*b.z;return mk(P,vec2f(.0009+.0022*bz),0.,vec4f(3.,0.,0.,0.),vec4f(mix(corl(),vec3f(1.),.45)*(.35+.9*bz)*sin(PI*e)*(.55+.45*sin(t*(1.+3.*a.y)+n))*u.poe,0.),.5);}
 if(i<240u){ // brasas do julgamento e centelhas da luz sagrada
  let L=6.+5.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let bz=b.z*b.z;let f=max(u.rub,u.our*.8);if(f<.02){return fora();}return mk(vec2f(ha(n*1.3+z*3.1)+.03*sin(e*8.+n),1.05-.75*e*(.5+.6*b.y)),vec2f(.0012+.0026*bz),0.,vec4f(3.,0.,0.,0.),vec4f(mix(vec3f(1.,.24,.08),vec3f(1.,.80,.40),u.our)*(.4+.9*bz)*sin(PI*e)*f*1.3,0.),.9);}
 if(i<270u){ // olhos das estatuas
  let j=(i-240u)/2u;let l=f32((i-240u)%2u)*2.-1.;if(j>5u){return fora();}let C=array<vec2f,6>(vec2f(.0925,.139),vec2f(.1765,.134),vec2f(.7520,.143),vec2f(.8575,.124),vec2f(.9560,.166),vec2f(.4235,.030))[j];let g=select(1.,2.1,j==5u);let pi=ss(-.93,-.80,sin(t*.8+f32(j)*1.7));let rz=select(0.,janela(q,.08,.25,1.6,2.6),q>=0.);let f=max(u.oho*(.75+.25*sin(t*1.3+f32(j)))*pi,rz*1.5);return mk(C+vec2f(l*.0036*g,0.),vec2f(.0052,.0034)*g*(1.+.5*rz),l*.22,vec4f(3.,0.,0.,0.),vec4f(mix(mix(vec3f(.45,.80,1.),vec3f(1.,.14,.07),max(u.rub,rz*(1.-u.our))),vec3f(1.,.80,.36),u.our)*f*2.1,0.),.12);}
 // estilhacos de luz do selo
 let q1=q-.68-.10*a.x;if(q<0.||q1<0.||q1>1.5){return fora();}let cx=select(.17,.83,u.lado>.5);let an=a.y*TAU;let R=.13+.30*(1.-exp(-q1*3.))*(.3+b.x);return mk(vec2f(cx+cos(an)*R*.62,.48+sin(an)*R+.10*q1*q1),vec2f(.0085*(1.-q1/1.6),.0014),atan2(sin(an),cos(an)*.9),vec4f(7.,0.,0.,0.),vec4f(mix(corl(),vec3f(1.),b.z*.6)*ss(1.5,.2,q1)*1.7,0.),.95);`};
ARENAS.aincrad={nome:'Aincrad',regra:'Nenhum personagem pode reviver.',reacao:['Quando alguém não pode reviver','Seu personagem','O inimigo'],fy:-.045,dur:2.8,frente:1,grav:.02,ordem:['ceu','tarde','noite','temp'],tinge:`return mix(mix(mix(c,c*vec3f(1.05,.70,.62),u.tarde),c*vec3f(.24,.31,.56),u.noite),c*vec3f(.46,.53,.62),u.temp);`,n:[220,420],par:['nuv','cam','tarde','noite','temp','ven','vfa','sol','poe'],int:['nuv','vfa'],
climas:{ceu:{n:'Céu aberto',d:'O mar de nuvens corre, o vento gira em volta do castelo e as ilhas flutuam.',v:{nuv:.055,cam:.9,ven:.85,vfa:.8,sol:1,poe:.5}},
 tarde:{n:'Pôr do sol',d:'Nuvens rosa e laranja, com a luz batendo de lado no castelo.',v:{nuv:.045,cam:.8,ven:.6,vfa:.6,tarde:1,sol:1.1,poe:1}},
 noite:{n:'Noite estrelada',d:'Lua cheia, estrelas e as janelas de cada andar acesas.',v:{nuv:.040,cam:.8,ven:.45,vfa:.5,noite:1,poe:.7}},
 temp:{n:'Tempestade',d:'Nuvens de chumbo girando rápido e raios caindo perto da torre.',v:{nuv:.105,cam:1.3,ven:1.35,vfa:1.8,temp:1}}},
abalo:`return .7*ss(.05,.15,q)*exp(-max(q-.15,0.)*3.);`,
lib:/*wgsl*/`
// fita de vento em volta do castelo; lado=1 passa na frente, -1 atras
fn fita(v:vec2f,lado:f32)->f32{var o=0.;for(var i=0;i<3;i++){let f=f32(i);let cy=array<f32,3>(.300,.455,.625)[i];let rx=array<f32,3>(.250,.300,.235)[i];let ry=array<f32,3>(.040,.055,.036)[i];let ti=array<f32,3>(-.22,-.10,-.17)[i];var p=(v-vec2f(.487,cy+.004*sin(u.t*.6+f*2.)))*vec2f(1.5,1.);let c=cos(ti);let s=sin(ti);p=vec2f(p.x*c-p.y*s*-1.,-p.x*s*-1.*-1.+p.y*c);p=vec2f(p.x,p.y);let e=vec2f(p.x/rx,p.y/ry);let l=length(e);if(l>1.9||l<.45||e.y*lado<-.03){continue;}let a=atan2(e.y,e.x);let g=a/TAU-u.vfa*(.060+.012*f)+f*.31;let n=ru(vec2f(g*1.,(l-1.)*.34+f*.27));let n2=ru(vec2f(g*3.,(l-1.)*1.5+.4+f*.13));let w=.16+.24*n.g;let b=exp(-pow((l-1.-(n.r-.5)*.30)/w,2.));let cab=ss(.25,.70,ru(vec2f(g*1.,f*.37+.1)).r);o+=b*cab*ss(.18,.75,n2.g*.6+n2.b*.5)*ss(-.03,.10,e.y*lado)*(.70+.45*n.b);}return sat(o);}
// ceu e nuvens recoloridos pela "quantidade de nuvem" (canal vermelho da pintura)
fn clima(c:vec3f,v:vec2f,t:f32)->vec3f{let k=ss(.04,.92,c.r);let y=v.y;let L=lum(c);let s1=mix(vec3f(.17,.12,.40),vec3f(1.,.50,.27),ss(.04,.60,y));let n1=mix(mix(vec3f(.52,.25,.47),vec3f(.80,.36,.36),ss(.3,.8,y)),vec3f(1.05,.80,.58),k*k*(.6+.4*k));var o=mix(c,mix(s1,n1,ss(.03,.55,k)),u.tarde);
 let s2=mix(vec3f(.006,.014,.052),vec3f(.030,.070,.190),ss(0.,.75,y));let n2=mix(vec3f(.050,.085,.215),vec3f(.46,.57,.86),k*k);o=mix(o,mix(s2,n2,ss(.03,.60,k)),u.noite);let s3=mix(vec3f(.045,.062,.090),vec3f(.13,.17,.21),ss(0.,.7,y));let n3=mix(vec3f(.12,.145,.18),vec3f(.40,.45,.50),k*k);return mix(o,mix(s3,n3,ss(.02,.65,k)),u.temp);}
`,
fs:/*wgsl*/`var v=v0;let cm=camera();let y0=v.y;let vb=v+cm*(ss(.35,1.,v.y)*.7-.4)*.022;
 // mar de nuvens: duas fases do mesmo ceu avancando; embaixo anda mais rapido
 let z=ss(.30,1.,vb.y);let lg=mix(.045,.150,z);let ag=mix(1.,.65,z);var c=vec3f(0.);var nu=0.;for(var j=0;j<2;j++){let x=u.nuv*ag+f32(j)*.5;let ph=fract(x);let w=1.-abs(2.*ph-1.);let n=(ru(vb*vec2f(1.6,2.4)+floor(x)*.37+f32(j)*.21).rg-.5)*.020;let p=vb-vec2f(1.,.06*(vb.x-.5)*2.)*(ph-.5)*lg+n*(ph-.5);c+=A(tF,esp(p)).rgb*w;}
 let ce=c.r;c=clima(c,vb,t);
 // estrelas e lua
 if(u.noite>0.){c+=vec3f(.82,.90,1.)*estrela(vb,t)*ss(.32,.06,ce)*ss(.62,.20,vb.y)*u.noite;let lu=lua(vb,vec2f(.815,.165),.062);let tp=1.-ss(.18,.7,ce)*.85;c=c*(1.-lu.a*u.noite*tp)+lu.rgb*u.noite*mix(1.,tp,lu.a);}
 // sol baixo
 {let o=mix(vec2f(1.05,-.10),vec2f(.93,.50),u.tarde);let l=length((vb-o)*vec2f(1.5,1.));c+=mix(vec3f(1.,.95,.82),vec3f(1.,.60,.26),u.tarde)*(exp(-l*3.2)*.40+exp(-l*l*160.)*1.1*u.tarde)*u.sol;}
 if(u.temp>.02){let r1=relam(t,3.9);let r2=relam(t+1.7,5.3);let fl=(r1.x+.8*r2.x)*u.temp;c+=c*vec3f(1.5,1.8,2.3)*fl;if(r1.x>.02){c+=vec3f(.78,.88,1.)*galho(vb,.10+.22*ha(r1.z)+.55*step(.5,ha(r1.z+9.)),.70,r1.z*3.)*min(r1.x*1.6,1.3)*u.temp;}if(r2.x>.02){c+=vec3f(.72,.82,1.)*galho(vb,.16+.66*ha(r2.z+40.),.62,r2.z*5.+9.)*min(r2.x*1.6,1.1)*u.temp;}}
 let vt=mix(mix(vec3f(1.),vec3f(1.,.80,.68),u.tarde),vec3f(.50,.60,.90),u.noite)*mix(1.,.72,u.temp);
 c=mix(c,vt,fita(v+cm*.004,-1.)*.62*u.ven);
 // ilhas pequenas: cada uma sobe e desce no seu tempo
 let is=v+cm*.000+vec2f(0.,select(.0050*sin(t*.55+2.),.0042*sin(t*.47),v.x<.5));let mi=A(tM,is).g;
 // castelo flutuando
 var vc=v+cm*.010+vec2f(0.,.0038*sin(t*.38));{let g=u.des*u.des*.085;let e=(vc-vec2f(.485,.56))*vec2f(1.5,1.);vc=vec2f(.485,.56)+vec2f(e.x*cos(g)-e.y*sin(g),e.x*sin(g)+e.y*cos(g))/vec2f(1.5,1.)-vec2f(0.,.030*u.des*u.des);}let mc=A(tM,vc);let cq=caiu(vc);let al=mc.r*(1.-vazio(vc));
 let rl=(relam(t,3.9).x+.8*relam(t+1.7,5.3).x)*u.temp;
 for(var k=0;k<2;k++){let p=select(is,vc,k==1);let a=select(mi,al,k==1);if(a<.004){continue;}var o=A(tN,p).rgb;if(k==1){o=ruina(o,p,vec3f(1.,.42,.12)*.55);}let L=lum(o);let la=ss(.30,.66,p.x+.05);let t1=o*vec3f(1.02,.66,.60)+vec3f(1.,.48,.20)*L*la*.62+vec3f(.050,.012,.060);let t2_=o*vec3f(.20,.27,.50)+vec3f(.35,.48,.85)*pow(L,1.8)*la*.45+vec3f(.004,.008,.022);let t3=mix(vec3f(L),o,.4)*vec3f(.52,.60,.70);o=mix(o,t1,u.tarde);o=mix(o,t2_,u.noite);o=mix(o,t3,u.temp);o+=o*vec3f(1.6,2.,2.6)*rl;
  if(k==1){let lj=A(tM,p).b*(1.-cq);let pi=.70+.30*sin(t*(1.+2.*ha(floor(p.x*90.)))+floor(p.y*70.)*3.);o+=mix(vec3f(1.,.86,.55),vec3f(1.,.70,.30),u.noite)*lj*pi*(.10+1.25*u.noite+.45*u.tarde+.55*u.temp);
   // andares acesos a noite
   let an=A(t2,p).r*ss(.16,.20,p.y)*ss(.56,.52,p.y);let gx=vec2f(floor(p.x*210.),floor(p.y*112.));let h=h2(gx);let ce_=fract(vec2f(p.x*210.,p.y*112.));let q0=ss(.12,.28,ce_.x)*ss(.88,.72,ce_.x)*ss(.25,.42,ce_.y)*ss(.80,.62,ce_.y);let ld=ss(.04,.16,L)*0.+1.;o+=vec3f(1.,.66,.28)*q0*step(.80,h.x)*an*(1.-cq)*(1.-.6*u.des)*(.45+.55*sin(t*(.4+h.y)+h.z*30.)*.5+.2)*(u.noite*1.15+u.temp*.35+u.tarde*.30)*ld;}
  c=mix(c,o,a);}
 c=mix(c,vt*1.02,fita(v+cm*.012,1.)*.80*u.ven);
 // farrapos de nuvem correndo na frente
 {let vf=v+cm*.03;let y=vf.y+.10*(vf.x-.5)*(vf.x-.5);let n=ru(vec2f(vf.x*.34-u.nuv*.42,y*1.25));let n2=ru(vec2f(vf.x*.95-u.nuv*.95,y*4.2));let f=ss(.52,1.02,n.r*.62+n2.g*.46)*ss(.62,.98,vf.y)*(.5+.5*u.ven);c=mix(c,vt*(.80+.25*n2.r),f*.62);}
 // raios de luz
 {let o=mix(vec2f(1.15,-.35),vec2f(1.08,.40),u.tarde);let l=length((v-o)*vec2f(1.5,1.));c+=mix(vec3f(1.,.96,.82),vec3f(1.,.62,.30),u.tarde)*leque(v,o,t,1.)*ss(1.6,.3,l)*.17*u.sol;}
 if(u.temp>.02){c+=vec3f(.62,.72,.82)*chuva(s,t,.24)*.20*u.temp;}
 // ---- ninguem volta: a barreira hexagonal acende e o corpo vira vidro ----
 if(q>=0.&&q<DR){let as_=u.res.x/u.res.y;let cx=select(.17,.83,u.lado>.5);let k=janela(q,.05,.35,1.3,2.6);let g=vec2f(s.x*as_,s.y)*15.;let r3=vec2f(1.,1.7320508);let ha_=r3*.5;let a1=g-r3*floor(g/r3)-ha_;let g2=g-ha_;let a2=g2-r3*floor(g2/r3)-ha_;let gv=select(a2,a1,dot(a1,a1)<dot(a2,a2));let id=g-gv;let hx=max(abs(gv.x),dot(abs(gv),vec2f(.5,.8660254)));let bo=exp(-abs(.5-hx)*26.);let ho=h2(floor(id*3.+.5));
  let dc=length(vec2f((s.x-cx)*as_,s.y-.5));let on=exp(-pow((dc-(q-.12)*1.25)*5.,2.))*ss(1.05,.30,dc);let per=ss(.55,.10,dc);let co=mix(vec3f(.25,.72,1.),vec3f(1.,.35,.62),ss(.75,.95,ho.x));c+=co*(bo*(on*.95+per*k*.42)+(on*.30+per*k*.16*step(.62,ho.y)*(.5+.5*sin(q*9.+ho.z*20.))));
  let li=exp(-abs(s.y-(1.1-q*1.15))*70.)*ss(.34,.16,abs(s.x-cx)*as_);c+=vec3f(.55,.92,1.)*li*1.0;c=mix(c,c*vec3f(.62,.74,.92),per*k*.55);}
 return c;`,
sp:/*wgsl*/`
 if(i<120u){let L=9.+8.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let bz=b.z*b.z;return mk(vec2f(ha(n*1.3+z*3.1)+.10*e,1.02*ha(n*2.9+z)-.09*e),vec2f(.0010+.0026*bz),0.,vec4f(3.,0.,0.,0.),vec4f(mix(mix(vec3f(1.),vec3f(1.,.74,.45),u.tarde),vec3f(.62,.80,1.),u.noite)*(.35+.8*bz)*sin(PI*e)*(.5+.5*sin(t*(1.5+3.*a.y)+n))*u.poe,0.),.8);}
 if(i<156u){ // bandos longe, em volta da torre
  let j=f32((i-120u)%9u);let f=f32((i-120u)/9u);let an=t*(.055+.012*f)*select(1.,-1.,f==1.)+f*1.9;let o=vec2f(.49+(.24+.05*f)*cos(an),.30+.11*f+.055*sin(an));let sg=select(-1.,1.,-sin(an)*select(1.,-1.,f==1.)>0.);let li=select(-1.,1.,(i%2u)==0u)*ceil(j*.5);let ba=sin(t*(7.+3.*a.z)+a.x*6.28)*ss(-.35,.25,sin(t*.8+a.y*9.));let lo=.55+.45*sin(an);return mk(o+vec2f(-sg*abs(li)*.011,li*.0062)+vec2f(sin(t*.7+a.x*20.),cos(t*.9+a.y*20.))*.002,vec2f(.0044+.0020*lo),-.05*sg,vec4f(1.,ba,sg,0.),vec4f(mix(vec3f(.92,.95,1.),vec3f(.14,.05,.12),u.tarde)*(1.-.8*u.noite),.85*(1.-u.temp)*(1.-u.noite*.6)),.4);}
 if(i<220u){return fora();}
 let cx=select(.17,.83,u.lado>.5);let as_=u.res.x/u.res.y;
 if(i<330u){ // o corpo quebra em poligonos de vidro que sobem
  let q1=q-.22-.40*a.x;if(q<0.||q1<0.||q1>1.9){return fora();}let e=q1/1.9;let an=a.y*TAU;let R=(.35+.65*b.x)*.17*(1.-exp(-q1*2.8));let P=vec2f(cx+(cos(an)*R+(b.z-.5)*.06)/as_*1.78*.9,.50+sin(an)*R*1.05-.34*q1*q1*(.25+.6*b.y)+(a.z-.5)*.20);return mk(P,vec2f(.0065+.0165*b.z*b.z)*(1.-.35*e),q1*(a.z-.5)*7.+n,vec4f(8.,a.x,b.x,b.y),vec4f(mix(vec3f(.35,.80,1.),mix(vec3f(.70,.96,1.),vec3f(1.,.52,.78),step(.86,a.z)),b.y),1.25)*ss(0.,.08,e)*ss(1.,.45,e),.95);}
 {let q1=q-.22-.5*a.x;if(q<0.||q1<0.||q1>1.6){return fora();}let e=q1/1.6;return mk(vec2f(cx+(b.x-.5)*.20,.80-.55*b.y-.30*q1),vec2f(.0022+.0040*b.z*b.z),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(.50,.88,1.)*sin(PI*sqrt(e))*1.6,0.),.95);}`};
ARENAS.makai={nome:'Reino Makai',regra:'Todas as habilidades custam +1 de Energia e Essência.',reacao:['Quando alguém paga o custo extra','Seu time usou','O inimigo usou'],fy:-.055,dur:2.2,frente:1,grav:.55,ordem:['crep','viol','erup','temp'],tinge:`return mix(mix(mix(c,c*vec3f(.80,.62,.60),u.erup),vec3f(lum(c))*vec3f(.75,.42,1.1),u.viol),c*vec3f(.62,.40,.42),u.temp);`,n:[330,450],par:['nuv','cam','viol','temp','erup','bra','lav','vfa','luz','mete'],int:['nuv','vfa'],
climas:{crep:{n:'Crepúsculo',d:'Céu vermelho em movimento, luzes da torre piscando e lava respirando nas pedras.',v:{nuv:.040,cam:.8,bra:.6,lav:.7,vfa:.6,luz:1}},
 erup:{n:'Erupção',d:'O vulcão do horizonte explode, caem pedras em fogo e o ar treme de calor.',v:{nuv:.055,cam:1.1,bra:1.5,lav:1.6,vfa:1,luz:.8,erup:1,mete:1}},
 viol:{n:'Noite roxa',d:'O Makai à noite: céu violeta, estrelas e a torre toda acesa.',v:{nuv:.035,cam:.7,bra:.5,lav:1,vfa:.6,luz:1.7,viol:1}},
 temp:{n:'Tempestade vermelha',d:'Nuvens pretas girando e raios vermelhos caindo atrás da torre.',v:{nuv:.095,cam:1.2,bra:.8,lav:.9,vfa:1.6,luz:1.1,temp:1}}},
abalo:`return .25*ss(.75,.85,q)*exp(-max(q-.85,0.)*4.);`,
lib:/*wgsl*/`const TO=vec2f(.722,.560);
fn curva(k:f32,l:vec2f,s:f32)->vec2f{let m=mix(l,TO,.5)+vec2f(0.,-.26-.16*s);let a=mix(l,m,k);let b=mix(m,TO,k);return mix(a,b,k);}
`,
fs:/*wgsl*/`var v=v0;let cm=camera();let vb=v-cm*.007;let paga=select(0.,janela(q,.70,.90,1.1,2.1),q>=0.);
 // ceu vivo: duas fases com redemoinho lento
 let k=ss(.80,.45,vb.y);var c=vec3f(0.);for(var j=0;j<2;j++){let x=u.nuv+f32(j)*.5;let ph=fract(x);let w=1.-abs(2.*ph-1.);let n=(ru(vb*vec2f(1.3,2.0)+floor(x)*.37+f32(j)*.21).rg-.5);let p=vb-vec2f(.120,.0)*(ph-.5)*k+n*vec2f(.075,.040)*(ph-.5)*k;c+=A(tF,esp(p)).rgb*w;}c*=mix(vec3f(.93,.90,.90),vec3f(.74,.55,.52),u.erup);
 let L0=lum(c);
 // nuvens escuras passando por cima
 {let n=ru(vec2f(vb.x*.60-u.vfa*.012,vb.y*1.5));let n2=ru(vec2f(vb.x*1.7-u.vfa*.030,vb.y*4.)+n.rg*.15);let de=ss(mix(.52,.30,u.temp),mix(.95,.78,u.temp),n.r*.62+n2.g*.46)*ss(.66,.25,vb.y);c=mix(c,mix(vec3f(.16,.008,.020),vec3f(.60,.07,.05),n2.r*n.g*1.4)*mix(1.,.55,u.temp),de*mix(.45,.92,u.temp));}
 let L=lum(c);
 // noite roxa
 if(u.viol>0.){let w=mix(mix(vec3f(.018,.008,.060),vec3f(.40,.13,.62),ss(.05,.60,L)),vec3f(.86,.44,.80),ss(.50,1.05,L));c=mix(c,w,u.viol);c+=vec3f(.90,.80,1.)*estrela(vb,t)*ss(.34,.08,L)*ss(.55,.15,vb.y)*u.viol;let lu=lua(vb,vec2f(.235,.205),.072);c=c*(1.-lu.a*u.viol)+lu.rgb*mix(vec3f(1.15,.5,1.),vec3f(1.,.80,.98),lu.a)*u.viol;}
 // sol pulsando no horizonte
 {let l=length((vb-vec2f(.10,.60))*vec2f(1.1,1.8));c+=mix(vec3f(1.,.62,.20),vec3f(.75,.25,.85),u.viol)*exp(-l*4.)*.10*(.8+.2*sin(t*.8))*(1.-.7*u.temp);}
 c=mix(c,mix(c,vec3f(1.15,.13,.10)*lum(c),.62)*vec3f(.62,.50,.55),u.temp);
 // vulcao no horizonte
 if(u.erup>.01){let o=(vb-vec2f(.260,.722))*vec2f(1.5,1.);let pu=.75+.25*sin(t*3.1)*sin(t*1.7);c+=vec3f(1.,.34,.07)*exp(-length(o*vec2f(1.,.75))*7.)*pu*u.erup*.95;let h=-o.y;let w=.028+.30*pow(max(h,0.),.85);let x=o.x-.30*h*h-.02*sin(h*9.-t*.5)*h;let n=ru(vec2f(x*.9/(.35+h)+.3,h*.95+t*-.0+t*.030));let n2=ru(vec2f(x*2.6/(.45+h),h*2.5+t*.075)+n.rg*.16);let de=ss(.10,.62,1.-abs(x)/w+(n.r-.5)*.85+(n2.g-.5)*.34)*ss(-.004,.02,h)*ss(.72,.30,h+(n.g-.5)*.2);let lz=ss(.15,1.,n2.r*.45+n.r*.45+.10-x/w*.28);let fm=mix(vec3f(.085,.028,.032),vec3f(.44,.15,.095),lz)+vec3f(1.,.33,.07)*ss(.24,.0,h)*(.30+.9*n2.g)*pu;c=mix(c,fm,de*.94*u.erup);c+=vec3f(1.,.45,.12)*exp(-abs(o.x)*60.)*ss(.13,.0,h)*ss(-.004,.004,h)*pu*u.erup;}
 // raios
 if(u.temp>.02){let r1=relam(t,3.3);let r2=relam(t+1.4,4.7);let fl=(r1.x+.8*r2.x)*u.temp;c+=c*vec3f(1.9,.9,1.0)*fl;if(r1.x>.02){c+=vec3f(1.,.42,.40)*galho(vb,.12+.76*ha(r1.z),.76,r1.z*3.)*min(r1.x*1.7,1.4)*u.temp;}if(r2.x>.02){c+=vec3f(1.,.55,.60)*galho(vb,.12+.76*ha(r2.z+40.),.68,r2.z*5.+9.)*min(r2.x*1.7,1.2)*u.temp;}}
 // torre e montanhas na frente, com o ar tremendo perto da lava
 let d=A(t2,v).g;var p=v+cm*(.003+.012*d);p+=(ru(vec2f(p.x*5.,p.y*4.+t*.30)).rg-.5)*.0020*ss(.62,.95,p.y)*u.lav;let m=A(tM,p);let cq=caiu(p);let a=m.r*(1.-vazio(p));
 if(a>.004){var o=ruina(A(tN,p).rgb,p,vec3f(1.,.30,.05)*1.1);let lq=cq*ss(.30,.62,o.r-o.b)*ss(.70,.76,p.y);let l=lum(o);let to=A(t2,p).r;let vi=mix(vec3f(l),o,.35)*vec3f(.62,.34,.98)+vec3f(.55,.20,.75)*l*l*.7;o=mix(o,vi,u.viol*(1.-max(m.g*.8,lq)));o=mix(o,o*vec3f(.62,.46,.48),u.temp);let fl=(relam(t,3.3).x+.8*relam(t+1.4,4.7).x)*u.temp;o+=o*vec3f(2.6,1.2,1.3)*fl;
  // lava nas pedras
  let nl=ru(p*vec2f(2.3,3.)+vec2f(t*.012,-t*.02));let pu=.45+.55*sin(t*(.8+nl.g)+nl.r*14.);c=c;o+=vec3f(1.,.33,.06)*m.g*pu*u.lav*1.15+vec3f(1.,.26,.05)*ss(.35,.75,o.r-o.b*.9)*(1.-to)*ss(.74,.95,p.y)*nl.b*.24*u.lav;
  // luzes da torre: piscam em ordem, de baixo para cima
  let se=.35+.65*ss(.2,.9,sin(t*1.6+p.y*26.));o+=mix(vec3f(1.,.90,.72),vec3f(1.,.75,1.),u.viol)*m.b*(1.-cq)*(se*.95*u.luz+paga*2.2);o+=mix(vec3f(1.,.40,.16),vec3f(.80,.30,1.),u.viol)*to*(paga*(.16+.55*exp(-pow((p.y-(.62-(q-.8)*.75))*9.,2.)))+.05*u.luz*exp(-pow((p.y-(.75-fract(t*.16)*.95))*8.,2.))*3.);
  c=mix(c,o,a);}
 // ---- custo extra: o Makai suga Energia (azul) e Essencia (roxa) de quem usou ----
 if(q>=0.&&q<DR){let l0=vec2f(select(.12,.93,u.lado>.5),.62);let e=(v-TO)*vec2f(1.5,1.);let l=length(e);c+=vec3f(.65,.35,1.)*exp(-l*8.)*paga*.55;let R=(q-.85)*.9;if(R>0.){c+=vec3f(.70,.55,1.)*exp(-pow((l-R)*22.,2.))*exp(-R*3.6)*.7;}
  let ap=length((v-l0)*vec2f(1.5,1.));let ja=janela(q,0.,.2,.7,1.5);c*=1.-.62*exp(-ap*ap*5.)*ja;c*=1.-.40*exp(-l*l*6.)*ja;c+=vec3f(.12,.30,.62)*exp(-ap*ap*20.)*ja*.55;}
 return c;`,
sp:/*wgsl*/`
 if(i<170u){ // brasas subindo
  let L=7.+6.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let bz=b.z*b.z;if(ha(n*5.+2.)>u.bra*.75){return fora();}return mk(vec2f(ha(n*1.3+z*3.1)+.05*sin(e*7.+n)+.12*e,1.05-(.35+.75*b.y)*e),vec2f(.0011+.0028*bz),0.,vec4f(3.,0.,0.,0.),vec4f(mix(mix(vec3f(1.,.30,.06),vec3f(1.,.66,.22),b.x),vec3f(.95,.36,1.),u.viol*step(.35,a.y))*(.45+.95*bz)*sin(PI*e)*(.55+.45*sin(t*(3.+5.*a.y)+n))*1.4,0.),.85);}
 if(i<215u){ // cinza
  let L=11.+8.*a.z;let e0=t/L+a.x;let e=fract(e0);let z=floor(e0);let f=max(u.erup,u.temp);if(f<.05){return fora();}return mk(vec2f(ha(n*1.3+z*3.1)+.14*e+.02*sin(e*20.+n),-.05+1.1*e),vec2f(.0018+.0026*b.z),e*9.+n,vec4f(4.,a.x,a.y,0.),vec4f(vec3f(.20,.14,.14),.60*f),.8);}
 if(i<245u){ // fonte de lava do vulcao
  if(u.erup<.05){return fora();}let L=1.5+.9*a.z;let e=fract(t/L+a.x);let q1=e*L;let an=(b.x-.5)*.95;let V=.17+.17*b.y;let P=vec2f(.260+sin(an)*V*q1*.7,.722-cos(an)*V*q1*1.5+.115*q1*q1);let ve=vec2f(sin(an)*V*.7*1.5,-cos(an)*V*1.5+.23*q1);return mk(P,vec2f(.0055,.0016)*(.6+.8*b.z),atan2(ve.y,ve.x),vec4f(7.,0.,0.,0.),vec4f(mix(vec3f(1.,.35,.06),vec3f(1.,.80,.36),b.z)*ss(0.,.05,e)*ss(1.,.7,e)*2.*u.erup,0.),.1);}
 if(i<275u){ // meteoros: cabeca e rastro
  if(u.mete<.05){return fora();}let j=(i-245u)/2u;let f=f32(j);let L=4.5+4.*ha(f*3.+1.);let e0=t/L+ha(f*7.+2.);let e=fract(e0);let z=floor(e0);let k=e*2.6;if(k>1.){return fora();}let x0=.12+1.05*ha(f*1.9+z*2.3);let y1=.80+.12*ha(f*2.7+z);let D=vec2f(-.30,1.);let P=vec2f(x0,-.15)+D*vec2f(.62,1.)*(y1+.15)*k;let an=atan2(1.*(y1+.15),-.30*.62*(y1+.15)*1.5);let g=.5+.7*ha(f*4.4+z);if((i%2u)==1u){return mk(P,vec2f(.0085*g),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(1.,.78,.40)*2.1*u.mete,0.),.6);}return mk(P-vec2f(cos(an)/1.5,sin(an))*.060*g,vec2f(.044*g,.0062*g),an,vec4f(7.,0.,0.,0.),vec4f(vec3f(1.,.32,.07)*1.7*u.mete,0.),.6);}
 if(i<300u){ // clarao e fumaca onde o meteoro bate
  if(u.mete<.05){return fora();}let j=(i-275u);if(j>14u){return fora();}let f=f32(j);let L=4.5+4.*ha(f*3.+1.);let e0=t/L+ha(f*7.+2.);let e=fract(e0);let z=floor(e0);let k=(e*2.6-1.)*L/2.6;if(k<0.||k>1.1){return fora();}let x0=.12+1.05*ha(f*1.9+z*2.3);let y1=.80+.12*ha(f*2.7+z);let P=vec2f(x0,-.15)+vec2f(-.186,1.)*(y1+.15);return mk(P,vec2f(.030+.030*k),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(1.,.42,.10)*exp(-k*4.5)*1.9*u.mete,0.),.8);}
 if(i<330u){return fora();}
 // fios de Energia e Essencia sugados pela torre
 let l0=vec2f(select(.12,.93,u.lado>.5)+(b.x-.5)*.14,.62+(b.y-.5)*.55);let q1=q-.02-.55*a.x;if(q<0.||q1<0.||q1>.85){return fora();}let e=q1/.85;let k=e*e*(1.6-.6*e);let P=curva(k,l0,(a.y-.4)*1.2)+vec2f(sin(e*9.+n),cos(e*8.+n))*.006*(1.-e);let P2=curva(min(k+.03,1.),l0,(a.y-.4)*1.2);let ve=(P2-P)*vec2f(1.5,1.);let ess=step(.5,a.z);let co=mix(vec3f(.25,.70,1.),vec3f(.82,.36,1.),ess);if(b.z>.55){return mk(P,vec2f(.0045+.0040*b.z)*(1.-.4*e),0.,vec4f(3.,0.,0.,0.),vec4f(mix(co,vec3f(1.),.10)*ss(0.,.12,e)*ss(1.,.93,e)*1.35,0.),.9);}return mk(P,vec2f(.018+.018*e,.0022),atan2(ve.y,ve.x),vec4f(7.,0.,0.,0.),vec4f(co*ss(0.,.12,e)*ss(1.,.93,e)*1.7,0.),.9);`};
// motor das arenas do Anima: 1 passe de tela cheia + 1 passe de sprites instanciados. tudo depende so do tempo t
const LIB=(P,FY,DR)=>/*wgsl*/`
struct U{res:vec2f,t:f32,rt:f32,lado:f32,${P.map(p=>p+':f32,').join('')}${Array.from({length:11-P.length},(_,i)=>`_${i}:f32,`).join('')}des:f32,d0:f32,d1:f32,hq:f32,hl:f32,hf:f32,_x:f32,_y:f32};
@group(0)@binding(0)var<uniform> u:U;@group(0)@binding(1)var sm:sampler;@group(0)@binding(2)var tR:texture_2d<f32>;@group(0)@binding(3)var tF:texture_2d<f32>;@group(0)@binding(4)var tN:texture_2d<f32>;@group(0)@binding(5)var tM:texture_2d<f32>;@group(0)@binding(6)var t2:texture_2d<f32>;@group(0)@binding(7)var tA:texture_2d<f32>;@group(0)@binding(8)var tD:texture_2d<f32>;@group(0)@binding(9)var tO:texture_2d<f32>;@group(0)@binding(10)var tE:texture_2d<f32>;@group(0)@binding(11)var tQ:texture_2d<f32>;
const PI=3.14159265;const TAU=6.2831853;const DR=${DR.toFixed(2)};
fn sat(x:f32)->f32{return clamp(x,0.,1.);}
fn ss(a:f32,b:f32,x:f32)->f32{let k=sat((x-a)/(b-a));return k*k*(3.-2.*k);}
fn ru(p:vec2f)->vec3f{return textureSampleLevel(tR,sm,p,0.).rgb;}
fn A(t:texture_2d<f32>,p:vec2f)->vec4f{return textureSampleLevel(t,sm,p,0.);}
fn ha(n:f32)->f32{return fract(sin(n*127.1+3.7)*43758.547);}
fn h2(p:vec2f)->vec3f{let q=vec3f(dot(p,vec2f(127.1,311.7)),dot(p,vec2f(269.5,183.3)),dot(p,vec2f(419.2,371.9)));return fract(sin(q)*43758.547);}
fn lum(c:vec3f)->f32{return dot(c,vec3f(.3,.59,.11));}
fn lad()->f32{return select(-1.,1.,u.lado>.5);}
fn cob()->vec2f{let a=u.res.x/u.res.y/1.5;return select(vec2f(a,1.),vec2f(1.,1./a),a>1.);}
fn treme()->vec2f{let q=u.rt;let hs=u.hf*exp(-u.hq*3.2)*.0062;let h=vec2f(sin(u.hq*83.)+.5*sin(u.hq*137.),cos(u.hq*97.))*hs;if(q<0.){return h;}return h+vec2f(sin(q*71.)+.5*sin(q*113.),cos(q*83.))*.0042*abalo(q);}
fn camera()->vec2f{return vec2f(sin(u.t*.11),.6*sin(u.t*.083+1.))*u.cam;}
// em tela larga o corte e deslocado (FY) para o que importa aparecer inteiro
fn foco()->vec2f{let f=(1.-cob().y*.965)*.5;return vec2f(.5,.5+clamp(${FY.toFixed(3)},-f,f));}
fn pra_uv(s:vec2f)->vec2f{return (s-.5)*cob()*.965+foco()+treme();}
fn pra_tela(v:vec2f,d:f32)->vec2f{return (v-camera()*(d-.4)*.020-foco()-treme())/(cob()*.965)+.5;}
fn janela(q:f32,a:f32,b:f32,c:f32,d:f32)->f32{return ss(a,b,q)*(1.-ss(c,d,q));}
// relampago: um sorteio a cada 'per' segundos; x=clarao y=quando nasceu z=semente
fn relam(t:f32,per:f32)->vec3f{let s=floor(t/per);let h=h2(vec2f(s,7.));let q=t-s*per-h.x*per*.6;let f=select(0.,exp(-q*9.)+.8*exp(-max(q-.16,0.)*7.)*step(.16,q),q>0.);return vec3f(f*step(.18,h.z),q,s);}
fn gx(y:f32,x0:f32,s:f32,a:f32)->f32{let q=y*26.;let k=floor(q);let r=mix(ha(k+s*17.),ha(k+1.+s*17.),fract(q))-.5;return x0+(ru(vec2f(y*.75+s*.37,s*.171+a)).r-.5)*.26+(ru(vec2f(y*3.1+s*.73,s*.31+a)).g-.5)*.055+r*.020;}
fn fio(v:vec2f,x0:f32,s:f32,a:f32)->f32{let x=gx(v.y,x0,s,a);let m=(gx(v.y+.004,x0,s,a)-x)/.004*1.5;return abs(v.x-x)*1.5/sqrt(1.+m*m);}
fn galho(v:vec2f,x0:f32,y1:f32,s:f32)->f32{let l=fio(v,x0,s,0.);let f=ss(y1,y1-.05,v.y);let yb=y1*(.22+.3*ha(s+3.));let lb=fio(v,x0+(v.y-yb)*(ha(s+5.)-.5)*1.6+.0,s,0.);let fb=step(yb,v.y)*ss(yb+y1*.55,yb+y1*.2,v.y);return f*(exp(-l*330.)*1.7+exp(-l*46.)*.42)+fb*(exp(-lb*560.)*1.0+exp(-lb*80.)*.20);}
// chuva em tres camadas de riscos
fn chuva(s:vec2f,t:f32,incl:f32)->f32{var o=0.;let a=u.res.x/u.res.y;for(var i=0;i<3;i++){let f=f32(i);let e=1.+f*.75;var p=vec2f(s.x*a+s.y*incl,s.y)*vec2f(26.,1.7)*e;let c=floor(p.x);let h=h2(vec2f(c,f+3.));p.y-=t*(3.4+1.5*h.x)*(1.-.12*f);let r=fract(p.y+h.y*7.);let k=h2(vec2f(c,floor(p.y+h.y*7.)));let x=abs(fract(p.x)-.25-.5*k.x);o+=ss(.045*e*.75,0.,x)*ss(0.,.20,r)*ss(.42,.20,r)*step(.35,k.y)*(.55-.13*f);}return o;}
fn estrela(v:vec2f,t:f32)->f32{var o=0.;for(var i=0;i<2;i++){let e=48.+f32(i)*46.;let p=v*vec2f(1.5,1.)*e;let c=floor(p);let h=h2(c+f32(i)*19.);let d=length(fract(p)-.2-.6*h.xy);let b=pow(h.z,9.);o+=exp(-d*d*(150.-90.*b))*(.22+1.5*b)*step(.55,h.z)*(.65+.35*sin(t*(1.+3.*h.x)+h.y*40.));}return o;}
fn lua(v:vec2f,c:vec2f,r:f32)->vec4f{let q=(v-c)*vec2f(1.5,1.);let l=length(q);let m=ss(r*1.03,r*.97,l);let n=ru(q*1.6/r*.12+.3);return vec4f(vec3f(.93,.95,1.)*(.80+.28*n.r)*m,m)+vec4f(vec3f(.42,.55,.95)*(exp(-max(l-r,0.)*20.)*.45+exp(-max(l-r,0.)*5.)*.18)*(1.-m),0.);}
fn esp(p:vec2f)->vec2f{return vec2f(1.-abs(1.-fract(p.x*.5)*2.),clamp(p.y,.002,.998));}
// destruicao em duas camadas: tD/tO.r = primeira metade do dano, tE/tQ.r = segunda. tO.g = rachadura, tO.b = quando ela aparece; tQ.g e .b = pedaco que vira vazio
fn passou(o:f32)->f32{return ss(o-.001,o+.005,u.des);}
fn ordem_(p:vec2f)->f32{let a=A(tO,p).r*1.2;let b=A(tQ,p).r*1.2;return select(a,b,(b<1.05)&&((a>1.05)||(b<=u.des+.004)));}
fn caiu(p:vec2f)->f32{if(u.des<.005){return 0.;}return max(passou(A(tO,p).r*1.2),passou(A(tQ,p).r*1.2));}
fn vazio(p:vec2f)->f32{if(u.des<.005){return 0.;}let q=A(tQ,p);return max(passou(A(tO,p).r*1.2)*q.g,passou(q.r*1.2)*q.b);}
fn ruina(c0:vec3f,p:vec2f,fo:vec3f)->vec3f{if(u.des<.005){return c0;}let o=A(tO,p);let r1=o.r*1.2;let r2=A(tQ,p).r*1.2;let k1=passou(r1);let k2=passou(r2);var c=mix(c0,A(tD,p).rgb,k1);if(k2>0.){c=mix(c,A(tE,p).rgb,k2);}let k=max(k1,k2);let kr=o.g*ss(o.b,o.b+.05,u.des)*(1.-k*.8);c*=1.-.62*kr;c+=fo*kr*(.55+.45*sin(u.t*1.7+p.x*30.));let r=select(r1,r2,k2>.5);let nv=k*exp(-max(u.des-r,0.)*26.)*exp(-max(u.hq-.5,0.)*1.5)*step(u.d0,r);c+=vec3f(1.,.40,.10)*nv*.55;return c;}
// golpe na tela, po e fumaca que se acumulam no ar
fn guerra(c0:vec3f,s:vec2f,ti:vec3f)->vec3f{var c=c0;let d=u.des;let nt=ss(.40,.72,1.-lum(ti));if(nt>.01){let e=(s-vec2f(.5,.47))*vec2f(1.15,1.);c*=1.-nt*(.12+.46*ss(.22,.72,length(e)));if(d>.05){let v=pra_uv(s);var lz=0.;for(var i=0;i<FO;i++){let g=FO_[i];let k=ss(g.w,g.w+.05,d);if(k<=0.){continue;}let w=(v-g.xy)*vec2f(1.5,1.)/(g.z*3.6);let f=f32(i);lz+=k*exp(-dot(w,w))*(.82+.12*sin(u.t*8.3+f*2.1)+.10*sin(u.t*13.1+f*5.3));}c+=c*vec3f(3.1,1.35,.42)*min(lz,1.5)*nt;}}if(d>.005){let L=lum(c);c=mix(c,vec3f(L)*vec3f(1.06,.93,.84),d*.26);let n=ru(vec2f(s.x*.75-u.t*.013,s.y*.9+u.t*.004));let n2=ru(vec2f(s.x*2.1-u.t*.030,s.y*2.4)+n.rg*.12);let h=ss(.40,.92,n.r*.62+n2.g*.46)*ss(-.1,.75,s.y);c=mix(c,(vec3f(.36,.30,.26)+vec3f(.20,.15,.11)*n2.r)*ti,h*d*.27);}
 if(u.hq<1.6){let a=u.res.x/u.res.y;let e=vec2f((s.x-select(.18,.82,u.hl>.5))*a,s.y-.52);let l=length(e);let f=u.hf*exp(-u.hq*7.);c+=vec3f(1.,.72,.42)*exp(-l*5.)*f*.75;c+=vec3f(1.,.85,.65)*exp(-pow((l-u.hq*1.5)*14.,2.))*u.hf*exp(-u.hq*4.5)*.40;}return c;}
fn leque(v:vec2f,o:vec2f,t:f32,k:f32)->f32{let e=v-o;let an=atan2(e.y,e.x);let n=ru(vec2f(an*1.15*k+t*.006,t*.010)).r;let n2=ru(vec2f(an*3.1*k-t*.010,.4+t*.014)).g;return ss(.42,.95,n*.7+n2*.45);}
`;
const VTX=/*wgsl*/`struct V{@builtin(position)p:vec4f,@location(0)s:vec2f};
@vertex fn vs(@builtin(vertex_index)i:u32)->V{let c=vec2f(f32((i<<1u)&2u),f32(i&2u));var o:V;o.p=vec4f(c.x*2.-1.,1.-c.y*2.,0.,1.);o.s=c;return o;}
@fragment fn fs(i:V)->@location(0)vec4f{var c=guerra(cena(i.s,pra_uv(i.s),u.t,u.rt),i.s,tinge(vec3f(1.)));c+=(fract(sin(dot(i.p.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;return vec4f(max(c,vec3f(0.)),1.);}
`;
// sprites: 1 passaro 2 fumaca 3 brilho 4 pedra 5 nuvem pintada 6 folha 7 risco de luz 8 caco de vidro
const SPV=/*wgsl*/`
struct S{P:vec2f,r:vec2f,g:f32,k:vec4f,c:vec4f,d:f32};
struct V{@builtin(position)p:vec4f,@location(0)q:vec2f,@location(1)c:vec4f,@location(2)@interpolate(flat)k:vec4f};
fn fora()->S{return S(vec2f(9.),vec2f(0.),0.,vec4f(0.),vec4f(0.),0.);}
@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)i:u32)->V{let q=vec2f(f32(vi&1u)*2.-1.,f32(vi>>1u)*2.-1.);let n=f32(i);
 let s=sp(i,n,vec3f(ha(n),ha(n+71.3),ha(n+139.9)),vec3f(ha(n*1.7+5.),ha(n*2.3+9.),ha(n*3.1+2.)),u.t,u.rt);var o:V;if(s.P.x>5.){o.p=vec4f(3.,3.,0.,1.);return o;}
 let ce=cos(s.g);let se=sin(s.g);let e=q*s.r*vec2f(1.5,1.5);let w=vec2f(e.x*ce-e.y*se,e.x*se+e.y*ce)*vec2f(1./1.5,1.);let z=pra_tela(s.P+w,s.d);o.p=vec4f(z.x*2.-1.,1.-z.y*2.,0.,1.);o.q=q;o.c=s.c;o.k=s.k;return o;}
fn tinta(q:vec2f,id:f32)->vec4f{let C=array<vec4f,6>(vec4f(.380,.201,.115,.104),vec4f(.213,.583,.150,.140),vec4f(.356,.486,.079,.100),vec4f(.880,.340,.083,.110),vec4f(.800,.535,.074,.110),vec4f(.912,.903,.070,.083))[u32(id*5.99)];let v=C.xy+q*C.zw;let m=A(tM,v).rgb;return vec4f(A(tN,v).rgb,max(m.r,max(m.g,m.b)));}
@fragment fn fs(o:V)->@location(0)vec4f{let q=o.q;let k=o.k;
 if(k.x<1.5){let x=q.x*k.z;let w=.05;let b=k.y;let ax=abs(x-.02);let cur=-b*.62*ax+.42*b*ax*ax-.10*sin(ax*3.);let y=q.y-cur;let la=(.150*(1.-ax*.98))*step(ax,1.)+.02;let as_=ss(la+w,la-w,abs(y+.06*ax))*ss(1.,.93,ax);let co=ss(w,-w,length(q*vec2(1.,3.))-.36);let a=max(as_,co)*o.c.a;return vec4f(o.c.rgb*a,a);}
 if(k.x<2.5){let l=length(q);if(l>1.){return vec4f(0.);}let n=ru(q*.17+k.yz*3.);let n2=ru(q*.41+k.zy*5.+u.t*.02);let d=(1.-l*l)*1.25-k.w*1.05+(n.r-.5)*1.0+(n2.r-.5)*.42;let a=ss(0.,.55,d)*ss(1.,.72,l)*o.c.a;let lz=.72+.38*n2.g+.16*dot(q,vec2f(.6,-.7));return vec4f(o.c.rgb*lz*a,a);}
 if(k.x<3.5){let l=length(q);let g=exp(-l*l*7.)+.35*exp(-l*l*2.2)*(1.-l);return vec4f(o.c.rgb*max(g,0.)*step(l,1.),0.);}
 if(k.x<4.5){let an=atan2(q.y,q.x);let sx=TAU/5.;let s0=floor((an+PI)/sx);let am=(an+PI)-(s0+.5)*sx;let R=(.62+.20*ha(s0+k.y*50.))*.81/cos(am);let a=ss(R,R-.10,length(q))*o.c.a;let f=.42+.75*ha(s0+k.z*50.)+.25*ss(-.4,.5,q.x-q.y);return vec4f(o.c.rgb*f*a,a);}
 if(k.x<5.5){let l=length(q);if(l>1.){return vec4f(0.);}let n=ru(q*.20+k.yz*3.);let x=tinta(q*.92+(n.rg-.5)*.16,k.y);let d=x.a*ss(1.,.55,l)*1.35-k.w*.95+(n.b-.5)*.45;let a=ss(.05,.60,d)*o.c.a;return vec4f(x.rgb*o.c.rgb*(.92+.22*n.g)*a,a);}
 if(k.x<6.5){let gx=max(abs(k.y),.12);let y=q.y/gx+.22*sin(q.x*2.2)*k.y;let w=.46*(1.-pow(abs(q.x),1.7))*(1.+.35*q.x);let d=abs(y)-w;let a=ss(.05,-.05,d)*step(abs(q.x),1.)*o.c.a;let nv=exp(-abs(y)*22.)*.35+.10*ss(.35,.5,abs(fract(q.x*3.2-abs(y)*1.7)-.5));let lz=mix(.62,1.18,ss(-.4,.4,y*sign(k.y)))+nv;return vec4f(o.c.rgb*lz*a,a);}
 if(k.x<7.5){let y=abs(q.y);let g=(exp(-y*y*40.)+.35*exp(-y*y*6.))*ss(-1.,.75,q.x)*ss(1.,.80,q.x)*ss(1.,.6,y);return vec4f(o.c.rgb*g,0.);}
 if(k.x>9.5){ // labareda
  let h=(1.-q.y)*.5;let se=k.y*7.;let n=ru(vec2f(q.x*.13+se,q.y*.17+u.t*(.24+.10*k.z)+k.z*3.));let n2=ru(vec2f(q.x*.36+k.z*5.,q.y*.40+u.t*.56)+n.rg*.12);let x=q.x+(n.r-.5)*1.05*h*h+(n2.r-.5)*.30*h;let w=.80*(1.-pow(h,1.35))+.03;let li=ss(.42,.0,h)*.55;let e=1.-abs(x)/w+(n2.g-.5)*1.7*(.10+h)+(n.b-.5)*.7*h-.42*h;let a=ss(.02,.50,e)*ss(1.,.60,h)*ss(.0,.07,h+(n2.b-.5)*.05);let ca=e-h*.62+li*.3;let c=mix(mix(vec3f(.72,.075,.015),vec3f(1.,.40,.05),ss(.02,.50,ca)),mix(vec3f(1.,.74,.22),vec3f(1.,.95,.68),ss(.75,1.15,ca)),ss(.42,.80,ca));return vec4f(c*a*1.12,a*.80)*o.c.a;}
 if(k.x>8.5){ // pedaco da propria arte caindo
  let an=atan2(q.y,q.x);let sx=TAU/6.;let s0=floor((an+PI)/sx);let am=(an+PI)-(s0+.5)*sx;let R=(.34+.58*ha(s0+k.w*50.))*.92/cos(am)*(1.-.45*abs(sin(an+k.w*6.)));let l=length(q);let a=ss(R,R-.06,l);let uvh=k.yz+q*o.c.x*vec2f(1.,1.5);let tx=select(A(tF,uvh).rgb,A(tN,uvh).rgb,FRENTE);let lz=.50+.70*ss(-.6,.6,q.x*.5-q.y)+.22*(ha(s0+k.w*9.)-.5);let bo=ss(R-.22,R-.06,l);let c=tinge(tx)*lz*(1.-.45*bo)+vec3f(1.,.38,.08)*bo*o.c.y*.7;return vec4f(c*a,a)*o.c.a;}
 // caco de vidro: triangulo com borda acesa e reflexo
 {let r=k.y*6.28;var p=q;let a1=vec2f(cos(r),sin(r));let a2=vec2f(cos(r+2.+.5*k.z),sin(r+2.+.5*k.z));let a3=vec2f(cos(r+4.1+.4*k.w),sin(r+4.1+.4*k.w));let d=max(dot(p,a1)-.42,max(dot(p,a2)-.38,dot(p,a3)-.40));let m=ss(.03,-.03,d);let bo=exp(-abs(d)*16.);let lz=.25+.75*ss(-.4,.6,dot(p,a1)+.3*sin(u.t*5.+r*3.));return vec4f(o.c.rgb*(m*lz*.55+bo*.85),m*.16*lum(o.c.rgb))*o.c.a*ss(1.,.8,length(q));}
}
`;
// destruicao: fogo, colunas de fumaca, po e pedacos caindo. usa so listas fixas + o dano, sem estado
const DSP=/*wgsl*/`
fn sp(i0:u32,n:f32,a:vec3f,b:vec3f,t:f32,q:f32)->S{var i=i0;let D=u.des;if(D<.005){return fora();}
 if(i<u32(FO)*4u){var f=FO_[i/4u];let j=i%4u;let k=ss(f.w,f.w+.05,D);if(k<=0.){return fora();}if(FRENTE&&(A(tM,f.xy).r<.5||vazio(f.xy)>.5)){return fora();}if(GRAV<.1){f.y+=.030*D*D;}let z=f.z*(.55+.45*k)*(1.+.25*ss(.6,1.,D));
  if(j==0u){return mk(f.xy-vec2f(0.,z*.4),vec2f(z*3.2),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(1.,.36,.08)*(.34+.07*sin(t*9.+n)+.06*sin(t*13.7+n))*k,0.),.6);}
  if(j==3u){let e=fract(t*(.35+.3*a.y)+a.x);return mk(f.xy+vec2f((b.x-.5)*z+.02*sin(e*8.+n),-z*(.4+3.2*e)),vec2f(.0016+.0016*b.y),0.,vec4f(3.,0.,0.,0.),vec4f(vec3f(1.,.50,.14)*sin(PI*e)*1.6*k,0.),.6);}
  let g=j==1u;let y=z*select(.62+.25*b.x,1.05+.35*b.y,g);let l=select(select(-1.,1.,b.z>.5)*(.62+.25*a.z),0.,g);return mk(f.xy+vec2f(l*z*.72,-y*.80*1.5*.5*2.*.5-.0),vec2f(y*select(.72,.80,g),y*.80),0.,vec4f(10.,a.x,a.y,0.),vec4f(1.,1.,1.,k),.6);}
 i-=u32(FO)*4u;
 if(i<u32(FU)*16u){let f=FU_[i/16u];let k=ss(f.w,f.w+.08,D);if(k<=0.){return fora();}let e=fract(t*.060+f32(i%16u)/16.);let sw=sin(e*5.-t*.35+f32(i/16u)*2.)*.020*e;let P=f.xy+vec2f(.150*e*e+sw+(a.x-.5)*.022*(.3+e),-.44*pow(e,.86)*(.70+.5*k));let r=f.z*(.26+1.35*e)*(.75+.5*b.x);let co=mix(vec3f(.10,.085,.08),vec3f(.46,.41,.38),e*.85+.25*b.y)*tinge(vec3f(1.))+vec3f(.62,.19,.04)*exp(-e*15.);return mk(P,vec2f(r,r*.86),a.y*TAU+t*(a.z-.5)*.22,vec4f(2.,a.y,b.z,.16+.60*e),vec4f(co,.52*k*ss(0.,.10,e)*ss(1.,.35,e)),.55);}
 i-=u32(FU)*16u;let sobe=u.d1>u.d0+.0001;
 if(i<u32(QA)*5u){let g=QA_[i/5u];let w=QB_[i/5u];if(!sobe||w.x<=u.d0||w.x>u.d1){return fora();}let tr=(w.x-u.d0)/(u.d1-u.d0)*.7;let q1=u.hq-tr-.10*a.x;if(q1<0.||q1>1.9){return fora();}let e=q1/1.9;let P=g.xy+(a.xy-.5)*g.zw*1.6+vec2f((a.z-.5)*.09,.03-.07*b.x)*(1.-exp(-q1*2.4))+vec2f(0.,select(.03,0.,FRENTE)*q1);return mk(P,vec2f((.018+.055*max(g.z,g.w)*2.)*(.45+1.1*(1.-exp(-q1*3.)))),a.y*TAU+q1*(a.z-.5),vec4f(2.,a.y,b.z,.12+.72*e),vec4f(vec3f(.60,.51,.43)*tinge(vec3f(1.)),.72*ss(0.,.05,e)*ss(1.,.35,e)),.65);}
 i-=u32(QA)*5u;
 // pedacos: cada um nasce num ponto que acabou de cair e leva a textura dali
 let j=i%u32(QA);let g=QA_[j];let p0=g.xy+(a.xy-.5)*2.*g.zw*.9;let o=ordem_(p0);if(o>1.02||o>u.des+.004){return fora();}if(FRENTE&&A(tM,p0).r<.5){return fora();}
 let bz=b.z*b.z;let sz=(.0055+.0170*bz*b.x)*(.75+2.2*max(g.z,g.w));let novo=sobe&&o>u.d0;let tr=max(o-u.d0,0.)/max(u.d1-u.d0,.001)*.7;let q1=u.hq-tr;let D_=normalize(p0-g.xy+vec2f((a.z-.5)*.03,-.012));
 if(GRAV<.1){ // Aincrad: nao cai, fica boiando
  if(i>120u){return fora();}let z=select(30.,max(q1,0.),novo);if(novo&&q1<0.){return fora();}let af=(1.-exp(-z*.75));let P=p0+D_*(.030+.105*b.y)*af+vec2f(.004*sin(t*.4+n),.007*sin(t*.55+n*2.)+.045*af*b.x);return mk(P,vec2f(sz)*.95,n+t*(a.z-.5)*.35+z*0.,vec4f(9.,p0,a.x),vec4f(sz,.55*exp(-z*.5)+.10,0.,ss(0.,.1,z)),.6);}
 if(!novo||q1<0.||q1>2.){return fora();}let v=vec2f(D_.x*(.05+.26*b.y),-.06-.30*b.x*(1.-.4*bz));let P=p0+v*q1+vec2f(0.,GRAV*q1*q1);return mk(P,vec2f(sz),n+q1*(a.z-.5)*11.,vec4f(9.,p0,a.x),vec4f(sz,.9*exp(-q1*2.2),0.,ss(2.,1.6,q1)),.75);
}
`;
async function arena(d,cv,dados,nome,clima){
 const G=ARENAS[nome],TX=[],nova=o=>{const x=d.createTexture(o);TX.push(x);return x},fmt=navigator.gpu.getPreferredCanvasFormat(),ctx=cv.getContext('webgpu');ctx.configure({device:d,format:fmt,alphaMode:'opaque'});
 const vazio=()=>nova({size:[1,1],format:'rgba8unorm',usage:6}).createView();
 const tex=async(src,w)=>{if(!src)return vazio();const b=new Blob([Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),x=>x.charCodeAt(0))],{type:'image/webp'});let im=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'});if(w&&w<im.width){const h=Math.round(im.height*w/im.width),m=await createImageBitmap(im,{resizeWidth:w,resizeHeight:h,resizeQuality:'high'});im.close();im=m}
  const x=nova({size:[im.width,im.height],format:'rgba8unorm',usage:22});d.queue.copyExternalImageToTexture({source:im},{texture:x},[im.width,im.height]);im.close();return x.createView()};
 const alvo=Math.max(640,Math.min(1920,Math.round(Math.max(cv.width,cv.height*1.5)*1.1))),D=dados[nome];
 const vw=await Promise.all([tex(dados.ruido),tex(D.fundo,alvo),tex(D.nuvem,alvo),tex(D.masc,alvo),tex(D.masc2),tex(D.agua),tex(D.ruina,alvo),tex(D.ordem),tex(D.ruina2,alvo),tex(D.ordem2)]);
 const ub=d.createBuffer({size:96,usage:72}),sm=d.createSampler({magFilter:'linear',minFilter:'linear',addressModeU:'repeat',addressModeV:'repeat'});
 const bl=d.createBindGroupLayout({entries:[{binding:0,visibility:3,buffer:{}},{binding:1,visibility:3,sampler:{}},...vw.map((_,i)=>({binding:i+2,visibility:3,texture:{}}))]});
 const bg=d.createBindGroup({layout:bl,entries:[{buffer:ub},sm,...vw].map((resource,binding)=>({binding,resource}))}),layout=d.createPipelineLayout({bindGroupLayouts:[bl]});
 const pipe=(code,topology,blend)=>{const module=d.createShaderModule({code});module.getCompilationInfo().then(i=>i.messages.forEach(m=>m.type=='error'&&console.warn('wgsl',nome,m.lineNum+':'+m.linePos,m.message,code.split('\n')[m.lineNum-1]?.substr(Math.max(0,m.linePos-60),140))));return d.createRenderPipelineAsync({layout,vertex:{module},fragment:{module,targets:[{format:fmt,...(blend?{blend:{color:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}}}:{})}]},primitive:{topology}})};
 const ls=(n,v)=>`const ${n}=${v.length};const ${n}_=array<vec4f,${v.length}>(${v.map(x=>`vec4f(${x.map(y=>y.toFixed(4)).join(',')})`).join(',')});\n`,gd=dados.golpes[nome];
 const lib=LIB(G.par,G.fy||0,G.dur||3)+(G.pre||'')+`const FRENTE=${!!G.frente};const GRAV=${(G.grav??.62).toFixed(3)};fn tinge(c:vec3f)->vec3f{${G.tinge||'return c;'}}\n`+ls('FO',gd.fogo.length?gd.fogo:[[0,0,0,9]])+ls('FU',gd.fum)+ls('QA',gd.qb.map(q=>q.slice(0,4)))+ls('QB',gd.qb.map(q=>[q[4],q[5],0,0]))+(G.lib||'')+(G.abalo?`fn abalo(q:f32)->f32{${G.abalo}}\n`:'fn abalo(q:f32)->f32{return 0.;}\n');
 const fab=x=>SPV.replace('struct V{',`fn mk(P:vec2f,r:vec2f,g:f32,k:vec4f,c:vec4f,d:f32)->S{return S(P,r,g,k,c,d);}\n${x}\nstruct V{`),nd=(gd.fogo.length||1)*4+gd.fum.length*16+gd.qb.length*5+260;
 const[pf,ps,pq]=await Promise.all([pipe(lib+`fn cena(s:vec2f,v0:vec2f,t:f32,q:f32)->vec3f{${G.fs}}\n`+VTX,'triangle-list'),pipe(lib+fab(`fn sp(i:u32,n:f32,a:vec3f,b:vec3f,t:f32,q:f32)->S{${G.sp}${/return mk\([^;]*;\s*$/.test(G.sp)?'':' return fora();'}}`),'triangle-strip',1),pipe(lib+fab(DSP),'triangle-strip',1)]);
 // params em G.int viram distancia percorrida (velocidade somada no tempo): trocar de clima nao da salto
 // troca de clima suave: os numeros do clima antigo viram os do novo em 1,6 s
 const val=c=>G.par.map(p=>G.climas[c].v[p]||0);let de=val(clima),pr=de,at=de,tc=-99,ta=0,td=1.6;const fase=G.par.map(()=>0);
 let dn={de:0,para:0,t:-99,lado:0,f:0};const dv=t=>{const k=Math.min(1,Math.max(0,(t-dn.t)/.7));return dn.de+(dn.para-dn.de)*(1-(1-k)**2)};
 const o={device:d,fmt,
  // golpe: leva a destruicao ate 'para' (0..1). lado 0 esquerda, 1 direita; f = forca 0..1.5
  golpe(t,para,lado=0,f=.6){dn={de:dv(t),para,t,lado,f}},destruicao:t=>dv(t),
  nome,clima(c,t,dur=1.6){de=at;pr=val(c);tc=t??-99;td=dur},
  quadro(t,rt=-1,lado=0,view){const k=Math.min(1,Math.max(0,(t-tc)/td)),e=k*k*(3-2*k);at=pr.map((x,i)=>de[i]+(x-de[i])*e);const w=view?view.w:cv.width,h=view?view.h:cv.height,b=new Float32Array(24);const dt=t-ta;ta=t;G.par.forEach((p,i)=>{if(G.int?.includes(p))fase[i]+=dt*at[i]});b.set([w,h,t,rt,lado,...at.map((x,i)=>G.int?.includes(G.par[i])?fase[i]:x)]);b.set([dv(t),dn.de,dn.para,Math.min(t-dn.t,99),dn.lado,dn.f],16);d.queue.writeBuffer(ub,0,b);
   const c=d.createCommandEncoder(),p=c.beginRenderPass({colorAttachments:[{view:view?view.v:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]});p.setBindGroup(0,bg);p.setPipeline(pf);p.draw(3);p.setPipeline(ps);p.draw(4,rt>=0?G.n[1]:G.n[0]);if(dv(t)>.004){p.setPipeline(pq);p.draw(4,nd)}p.end();d.queue.submit([c.finish()])},
  fim(){TX.forEach(x=>x.destroy());ub.destroy()}};return o}


return{arena,ARENAS}})();
