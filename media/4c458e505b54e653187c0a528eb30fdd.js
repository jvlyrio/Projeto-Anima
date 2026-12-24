/* efeitos das telas do Ânima (WebGPU) */
window.FX3=(()=>{let FXCV=null;
/* motor dos efeitos do draft (WebGPU), desenhado por cima da interface do jogo, em pixels da tela.
   F=await fx2(canvas,aoPerder)  F.carta({...})  F.q({tipo,...})  F.p({...})  F.anima(ms,fn)  F.tex(url|canvas) */
const FX_BASE=/*wgsl*/`
struct G{tela:vec4f,per:vec4f};
struct Ca{r:vec4f,g:vec4f,a:vec4f,b:vec4f,c:vec4f,d:vec4f,e:vec4f,f:vec4f,h:vec4f,i:vec4f,j:vec4f,k:vec4f,l:vec4f};
struct Qd{r:vec4f,g:vec4f,c:vec4f,d:vec4f};
struct Em{p:vec4f,v:vec4f,k:vec4f,c:vec4f,d:vec4f,f:vec4f};
@group(0) @binding(0) var<uniform> U:G;@group(0) @binding(1) var<storage,read> CA:array<Ca>;@group(0) @binding(2) var<storage,read> QD:array<Qd>;@group(0) @binding(3) var<storage,read> EM:array<Em>;
@group(0) @binding(4) var ru:texture_2d<f32>;@group(0) @binding(5) var sr:sampler;@group(0) @binding(6) var im:texture_2d_array<f32>;@group(0) @binding(7) var sl:sampler;
const TAU=6.2831853;
fn sat(x:f32)->f32{return clamp(x,0.,1.);}fn sm(a:f32,b:f32,x:f32)->f32{let k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}fn ga(x:f32,s:f32)->f32{return exp(-x*x/(s*s));}
fn h1(n:f32)->f32{return fract(sin(n*127.1+311.7)*43758.5453);}fn h3(n:f32)->vec3f{return vec3f(h1(n),h1(n+17.3),h1(n+41.9));}
fn nz(u:vec2f)->vec4f{return textureSampleLevel(ru,sr,u,0.);}
fn fb(u:vec2f)->f32{return nz(u).r*.55+nz(u*2.13+.3).g*.28+nz(u*4.7+.7).b*.17;}
fn gz(p:vec2f,a:f32)->vec2f{let c=cos(a);let s=sin(a);return vec2f(p.x*c-p.y*s,p.x*s+p.y*c);}
fn giro(p:vec3f,g:vec3f)->vec3f{var q=p;let a=gz(q.yz,g.x);q=vec3f(q.x,a);let b=gz(vec2f(q.x,q.z),g.y);q=vec3f(b.x,q.y,b.y);return vec3f(gz(q.xy,g.z),q.z);}
fn eixo(p:vec3f,k:vec3f,a:f32)->vec3f{return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
fn proj(p:vec3f)->vec4f{let w=max((U.per.z-p.z)/U.per.z,.05);let s=U.tela.xy*.5;let x=(p.xy-s)/w+s;return vec4f((x/U.tela.xy*2.-1.)*vec2f(1.,-1.)*w,.5*w,w);}
fn fogo(k:f32)->vec3f{return vec3f(1.,.95,.7)*sm(.72,1.,k)*2.4+vec3f(1.,.46,.10)*sm(.30,.85,k)*1.8+vec3f(.8,.08,.02)*sm(0.,.5,k)*.9;}
`;
const FX_CARTA=/*wgsl*/`
struct S{@builtin(position) q:vec4f,@location(0) u:vec2f,@location(1) n:vec3f,@location(2) b:vec3f,@location(3) @interpolate(flat) i:u32,@location(4) @interpolate(flat) z:f32,@location(5) p:vec3f};
@vertex fn v(@location(0) p:vec2f,@location(1) c:vec2f,@location(2) z:f32,@location(3) b:vec2f,@builtin(instance_index) i:u32)->S{
 let k=CA[i];let T=k.b.x;var o:S;var l=vec3f((p-.5)*k.r.zw,0.);var n=vec3f(0.,0.,1.);var ce=vec3f(k.r.xy,k.g.w);var w=vec3f(0.);
 l.z+=k.f.z*(1.-pow(abs(p.x*2.-1.),2.))*k.r.z;
 if(T>0.){let r=h3(z*331.+k.d.y);let cc=vec3f((c-.5)*k.r.zw,0.);let ax=normalize(r-.5+vec3f(.01));let an=T*(5.+13.*r.x)*(r.y-.5)*2.;let e=(1.-exp(-T*2.6))/2.6;
  let di=normalize(vec3f((c-k.e.xy)*k.r.zw/max(k.r.z,k.r.w)*2.2,.35+r.z*.9)+(r-.5)*.9);let f=k.e.z*(.35+1.1*r.z*r.z);
  l=eixo(l-cc,ax,an)*max(1.-T*.45,0.)+cc+di*e*f;n=eixo(n,ax,an);w=vec3f(0.,1.,0.)*k.f.w*T*T;}
 if(k.l.x>0.){let t=U.tela.w;let y=p.y;let m=y*y;l=vec3f((p.x-.5)*k.r.z*(1.-.03*m)+sin(y*3.2-t*1.25+k.d.y)*k.r.z*.030*m*k.l.x,(y-.5)*k.r.w,sin(p.x*8.+y*4.-t*1.9+k.d.y)*k.r.z*.05*m*k.l.x);}
 let q=giro(l,k.g.xyz)+ce+w;o.n=giro(n,k.g.xyz);o.q=proj(q);if(k.a.z<=0.){o.q=vec4f(3.,3.,3.,1.);}o.u=p;o.b=vec3f(b,1.-b.x-b.y);o.i=i;o.z=z;o.p=q;return o;}
fn cobre(u:vec2f,ia:f32,ca:f32,fy:f32)->vec2f{if(ia>ca){return vec2f((u.x-.5)*ca/ia+.5,u.y);}let s=ia/ca;return vec2f(u.x,u.y*s+fy*(1.-s));}
fn verso(u:vec2f,s:vec2f,co:vec3f)->vec4f{let q=(u-.5)*s;let d=min(s.x*.5-abs(q.x),s.y*.5-abs(q.y));let m=min(s.x,s.y);let l=fract((q.x+q.y)/(m*.13));var c=mix(vec3f(.085,.065,.115),vec3f(.13,.10,.17),step(.5,l));c*=.7+.6*fb(q/m*.35);
 let o=vec3f(.96,.72,.40);let t=max(m*.018,1.);c=mix(c,o,sm(t,0.,abs(d-m*.055)));c=mix(c,o*.6,sm(t*.6,0.,abs(d-m*.095))*.8);let R=length(q)/m;c=mix(c,o,sm(.012,0.,abs(R-.27)));c+=co*ga(R,.24)*.25;
 let e=q/(m*.36)+.5;let x=textureSampleLevel(im,sl,clamp(e,vec2f(0.),vec2f(1.)),0,1.);let dn=step(0.,min(min(e.x,e.y),min(1.-e.x,1.-e.y)));c=mix(c,x.rgb,x.a*dn);return vec4f(c,1.);}
/* pecas do emblema e da medalha: gema, moldura, topo, asa direita, placa, asa esquerda (mesmas medidas do jogo) · 7 e 8: metades */
fn peca(u:vec2f,k:Ca)->f32{let n=i32(k.j.z);if(n==0){return 1.;}if(n==7){return sm(.004,-.004,u.x-.5+(u.y-.5)*.22+.018*sin(u.y*31.)*sin(u.y*13.));}if(n==8){return sm(-.004,.004,u.x-.5+(u.y-.5)*.22+.018*sin(u.y*31.)*sin(u.y*13.));}
 let p=u*100.-k.i.xy;let a=length(p/k.i.zw);let b=length(p/k.j.xy);let e1=sm(1.02,.98,a);let e2=sm(1.02,.98,b);if(n==1){return e1;}if(n==2){return e2*(1.-e1);}
 var g=atan2(p.x,-p.y)*57.29578;if(g<0.){g+=360.;}let t=k.j.w;let l=select(142.,125.,t>39.);let w=1.2;var m=0.;if(n==3){m=max(sm(t+w,t-w,g),sm(360.-t-w,360.-t+w,g));}if(n==4){m=sm(t-w,t+w,g)*sm(l+w,l-w,g);}if(n==5){m=sm(l-w,l+w,g)*sm(360.-l+w,360.-l-w,g);}if(n==6){m=sm(360.-l-w,360.-l+w,g)*sm(360.-t+w,360.-t-w,g);}return m*(1.-e2);}
fn lu(u:vec2f,i:i32)->f32{let c=textureSampleLevel(im,sl,u,i,1.6);return dot(c.rgb,vec3f(.3,.59,.11))*c.a;}
fn metal(c0:vec3f,u:vec2f,i:i32,forca:f32,ang:f32,n0:vec3f)->vec3f{let e=.0075;let x=lu(u+vec2f(e,0.),i)-lu(u-vec2f(e,0.),i);let y=lu(u+vec2f(0.,e),i)-lu(u-vec2f(0.,e),i);let n=normalize(vec3f(-x*2.6,-y*2.6,1.)+vec3f(n0.xy*1.4,0.));let l=normalize(vec3f(cos(ang),sin(ang)*.8-.25,.62));let h=normalize(l+vec3f(0.,0.,1.));let g=dot(c0,vec3f(.3,.59,.11));let sp=pow(sat(dot(n,h)),42.)*(.25+g);let ri=pow(sat(1.-n.z),1.4)*sat(dot(n,l));return c0*mix(1.,.80+.42*dot(n,l),forca)+(vec3f(1.,.97,.92)*sp*1.05+c0*ri*1.1)*forca;}
/* estandarte: tecido na cor do rank com dobras, galao dourado, ponta em rabo de andorinha e o emblema bordado */
fn pano(u:vec2f,k:Ca,dx:f32)->vec4f{let ta=k.r.zw;let t=U.tela.w;let D=k.l.y;let px=u*ta;let ax=abs(u.x*2.-1.);let m=ta.x;let fu=ta.y-m*.20*(1.-ax);var al=sm(fu+.7*dx,fu-.7*dx,px.y)*sm(0.,1.6*dx,min(px.x,ta.x-px.x));
 let y=min(u.y,D);let f1=sin(u.x*8.+y*4.-t*1.9+k.d.y)*.6*(.35+.65*y)*k.l.x+(nz(vec2f(u.x*.9+k.d.y,y*.22-t*.03)).r-.5)*.9;let som=.62+.42*f1+.12*sin(u.x*21.+k.d.y);
 let tr=.90+.10*nz(px*.021).g+.05*sin(px.x*2.1)*sin(px.y*2.1);let ch=abs(fract((px.y-abs(px.x-ta.x*.5)*.55)/(m*.20))-.5);
 var c=k.c.rgb*k.c.rgb*.34+k.c.rgb*.10;c*=1.+.22*sm(.30,.34,ch);c*=som*tr*1.25;
 let bo=min(min(px.x,ta.x-px.x),(fu-px.y)*.96);let ou=vec3f(1.,.74,.36)*(.55+.75*som)*(.8+.35*sin((px.x+px.y)*1.1));c=mix(c,ou,sm(m*.052,m*.046,bo)*sm(m*.016,m*.020,bo));c=mix(c,ou*.8,sm(1.4*dx,0.,abs(bo-m*.072)));
 let e=(px-vec2f(ta.x*.5,k.l.z))/(m*.80)+.5;let dn=step(0.,min(min(e.x,e.y),min(1.-e.x,1.-e.y)));let x=textureSampleLevel(im,sl,clamp(e,vec2f(0.),vec2f(1.)),i32(k.a.x),.8);let g=dot(x.rgb,vec3f(.3,.59,.11));let fio=.78+.34*sin((px.x*.8+px.y*(1.2+.5*step(.5,g)))*2.4);
 c=mix(c,(vec3f(1.,.80,.46)*(.25+1.15*g)+x.rgb*.25)*fio*(.55+.6*som),x.a*dn*sat(k.l.w));c+=k.c.rgb*x.a*dn*k.b.z*1.4+vec3f(1.)*x.a*dn*max(k.b.z-.6,0.);
 // rolo que desce
 let ro=m*.085;let dr=(D*ta.y-px.y)/ro;if((D<.999)&&(dr<1.)){let z=sat(dr);c=(k.c.rgb*k.c.rgb*.5+.05)*(.25+1.3*sin(z*3.14159));c=mix(c,ou,sm(.10,.04,min(u.x,1.-u.x)));al=1.;}al*=step(0.,dr);
 return vec4f(c*k.f.y,1.)*al*k.a.z;}
@fragment fn f(s:S)->@location(0) vec4f{let k=CA[s.i];let ta=k.r.zw;let lado=s.n.z>=0.;let T=k.b.x;var u=s.u;let ra=k.c.w;
 let dx=max(fwidth(s.u.x)*ta.x,.0001);let q=abs((s.u-.5)*ta)-ta*.5+ra;let sd=length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-ra;var al=k.a.z*sm(.6*dx,-.6*dx,sd);
 let ca=ta.x/ta.y;let g1=dpdx(s.u);let g2=dpdy(s.u);if(k.l.x>0.){return pano(s.u,k,dx);}
 var c:vec4f;let vi=cobre(u,k.a.y,ca,k.e.w);let v2=cobre(u,k.h.y,ca,k.e.w);let fa=textureSampleGrad(im,sl,vi,i32(k.a.x),g1,g2);let fc=textureSampleGrad(im,sl,v2,i32(k.h.x),g1,g2);
 if(lado||(k.h.w<.5)){c=mix(fa,fc,k.h.z);}else{u.x=1.-u.x;c=verso(u,ta,k.c.rgb);}
 if(k.k.x>0.){c=vec4f(metal(c.rgb,vi,i32(k.a.x),k.k.x,k.k.z,s.n),c.a*peca(s.u,k));}
 al*=c.a;var o=c.rgb;
 if(k.k.y>0.){let g=.35+.9*dot(o,vec3f(.3,.59,.11));let q=k.k.y;o=mix(o,vec3f(1.,.30+.55*q*q,.06+.55*q*q*q)*(.5+1.5*q)*g*1.5,sat(q*1.6));}let gr=dot(o,vec3f(.3,.59,.11));o=mix(o,vec3f(gr),k.a.w);o=mix(o,o*vec3f(1.,.30,.32)+vec3f(.10,0.,0.),k.d.w);
 let n=select(-s.n,s.n,lado);let incl=1.-n.z;let L=dot(n,normalize(vec3f(-.35,-.55,.75)));o*=mix(1.,.45+.75*sat(L),sat(incl*6.));
 o+=vec3f(1.,.97,.9)*pow(sat(dot(reflect(vec3f(0.,0.,-1.),n),normalize(vec3f(-.3,-.5,.8)))),18.)*sat(incl*9.)*.8;
 let ld=(s.u.x-.5)*ta.x/ta.y*.9+(s.u.y-.5)*.45;o+=(vec3f(1.)*.55+k.c.rgb*.5)*ga(ld-k.d.z,.07)*step(-2.,k.d.z)*step(k.d.z,2.);
 o+=k.c.rgb*k.b.z+vec3f(max(k.b.z-1.,0.));o*=k.f.y;
 if(k.f.x>0.){let bo=sm(k.f.x+dx,k.f.x,-sd);o=mix(o,k.c.rgb*(1.+k.b.z*2.),bo);}
 // rachaduras que se espalham do ponto do golpe
 if(k.b.w>0.){let a=vec3f(s.b);let m=min(a.x,min(a.y,a.z))+step(.42,s.z)*.3;let di=length((s.u-k.e.xy)*vec2f(ca,1.));let on=sm(0.,-.12,di-k.b.w*1.5);let li=sm(.055,.0,m);if(k.k.x>0.){let w2=.5+.9*nz(s.u*3.1).r;let g=ga(di-k.b.w*1.5+.06,.22);o=mix(o,vec3f(.03),sm(.20,.06,m)*on*.55);o+=(k.c.rgb*1.5+vec3f(.35))*sm(.10*w2,0.,m)*on*(1.1+g*1.6)+k.c.rgb*sm(.30,0.,m)*on*(.22+g*.4);}o=mix(o,vec3f(.02),li*on*.5);o+=(k.c.rgb*1.8+.5)*sm(.03,0.,m)*on*(.35+ga(di-k.b.w*1.5+.1,.16)*2.);}
 // caco: fio de luz na borda e reflexo girando
 if(T>0.){let m=min(s.b.x,min(s.b.y,s.b.z));o+=(k.c.rgb*.8+.35)*sm(.08,.0,m)*exp(-T*1.6)*.5;al*=sm(1.75,1.15,T+h1(s.z*77.)*.35);o+=k.c.rgb*exp(-T*9.)*.55;}
 // queima com borda de brasa
 if(k.b.y>0.){let r=fb(s.u*vec2f(ca,1.)*.55+k.d.y);let r2=nz(s.u*vec2f(ca,1.)*2.3+k.d.y).g;let ds=length((s.u-k.e.xy)*vec2f(ca,1.));let h=ds*.62+(r-.5)*.62+(r2-.5)*.16+.18;let d=h-k.b.y*1.75;
  if(d<0.){discard;}let fl=.75+.5*nz(vec2f(s.u.x*2.,s.u.y*2.-U.tela.w*.35)).r;o=mix(o,vec3f(.03,.012,.008),sm(.17,.04,d));o+=fogo(sm(.075,.0,d)*fl*1.05)+vec3f(1.,.28,.05)*ga(d,.09)*.55*fl;}
 return vec4f(o*al,al);}
`;
const FX_QUAD=/*wgsl*/`
struct S{@builtin(position) q:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) i:u32};
const K6=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.));
@vertex fn v(@builtin(vertex_index) a:u32,@builtin(instance_index) i:u32)->S{var s:S;let k=QD[i];let e=K6[a];s.q=proj(vec3f(gz(e*k.r.zw*.5,k.g.x)+k.r.xy,0.));s.u=e;s.i=i;return s;}
fn ziguezague(x:f32,t:f32,s:f32)->f32{var y=0.;var f=2.3;var a=.5;for(var i=0;i<4;i++){let p=x*f+s*7.+floor(t*14.)*3.1*f32(i%2+1);let j=floor(p);y+=(mix(h1(j+s),h1(j+1.+s),fract(p))-.5)*a;f*=2.4;a*=.5;}return y;}
fn sdr(p:vec2f,b:vec2f,r:f32)->f32{let q=abs(p)-b+r;return length(max(q,vec2f(0.)))+min(max(q.x,q.y),0.)-r;}
@fragment fn f(s:S)->@location(0) vec4f{let k=QD[s.i];let u=s.u;let t=k.g.z;let m=u32(k.g.w);let c=k.c.rgb;let F=k.c.w;let px=u*k.r.zw*.5;let tm=U.tela.w;var o=vec3f(0.);var al=0.;let R=length(u);
 switch(m){
 case 0u:{let g=pow(sat(1.-R),2.2);o=c*g*F+vec3f(1.)*pow(sat(1.-R),9.)*F*k.d.x;}
 case 1u:{let r=1.-pow(1.-t,3.);let a=atan2(u.y,u.x)/TAU;let n=nz(vec2f(a*3.,t*.4+k.d.y)).r;let d=R-r*.92;let w=mix(.10,.018,t);let e=pow(1.-t,1.5);o=c*(ga(d,w)*2.2+sm(.0,-.35,d)*step(d,0.)*.16*n)*e*F+vec3f(1.)*ga(d,w*.35)*e*F*1.4;o*=.6+.8*n;o*=sm(1.,.94,R);}
 case 2u:{let h=t*2.6-.8;let x=u.x*.5+.5;let v=sm(h-.75,h,x)*sm(h+.03,h-.01,x);let af=pow(sat(1.-abs(u.x)),.55);let y=u.y+u.x*u.x*k.d.x;let e=af*mix(.34,.07,sat(t));let n=nz(vec2f(x*1.6-t,u.y*.2+k.d.y)).r;o=vec3f(1.)*ga(y,e*.32)*v*F*2.4+c*ga(y,e)*v*F*1.8*(.6+.8*n)+c*ga(y,.5)*v*F*.16;let p=sm(1.,.7,t);o*=p;}
 case 3u:{let b=k.r.zw*.5-k.d.y;let d=sdr(px,b,k.d.x);let a=atan2(px.y/b.y,px.x/b.x)/TAU+.5;let p=fract(a+.125);let ca=t*1.35;let ra=sm(ca-.42,ca,p)*step(p,ca)+sm(ca-.42,ca,p+.5)*step(p+.5,ca)*0.;let q=fract(p+.5);let rb=sm(ca-.42,ca,q)*step(q,ca);let li=max(ra,rb);let fi=sm(.62,.75,t)*sm(1.,.75,t);let n=.7+.6*nz(vec2f(p*3.,tm*.3)).r;
   o=(c*(ga(d,7.)*1.0+ga(d,2.2)*2.6)+vec3f(1.)*ga(d,1.1)*1.7)*(li*(1.-sm(.8,1.,t))+fi)*F*n;}
 case 4u:{let x=u.x;let y=u.y*.5+.5;let e=sm(0.,.18,t)*sm(1.,.45,t);let n=fb(vec2f(x*.35+k.d.y,y*.22+tm*.9));let n2=nz(vec2f(x*1.4+k.d.y,y*.12+tm*1.6)).g;let w=mix(.18,.85,sm(0.,.25,t))*(.7+.5*n);let b=ga(x,w);o=(c*(b*(.35+1.4*pow(n2,2.))+ga(x,w*.30)*1.1)+vec3f(1.)*ga(x,w*.13)*1.3)*e*F;o*=sm(0.,.35,y)*sm(1.,.65,y)*sm(1.,.72,abs(x));}
 case 5u:{let x=u.x*.5+.5;let y=ziguezague(x,tm,k.d.y)*(.55+.45*sin(x*3.14159))*sm(0.,.08,x)*sm(1.,.92,x)*1.5;let d=abs(u.y-y);let e=(.55+.45*step(.35,h1(floor(tm*26.)+k.d.y)))*sm(1.,.6,t);let hh=k.r.w*.5;o=(vec3f(1.)*ga(d*hh,1.8)*2.6+c*ga(d*hh,6.)*1.9+c*ga(d*hh,26.)*.35)*e*F;
   let x2=x*1.9-.5;let y2=y+ziguezague(x2,tm+5.,k.d.y+3.)*.9*sat(x2);let d2=abs(u.y-y2)*hh;o+=(vec3f(1.)*ga(d2,1.1)+c*ga(d2,4.))*step(0.,x2)*step(x2,1.)*sm(1.,.2,x2)*e*F;o*=step(x,t*4.+.02)*sm(1.,.62,abs(u.y))*sm(0.,.05,x)*sm(1.,.95,x);}
 case 6u:{let n=fb(u*.32*k.d.x+vec2f(k.d.y,k.d.y*.7)-u*t*.10+vec2f(0.,tm*.03));let n2=nz(u*.9+vec2f(tm*.05,-tm*.07)+k.d.y).g;let e=sm(1.15+t*.2,.15,R+(n-.5)*1.1);let a=sat(e*sm(.28,.72,n*.7+n2*.3+.12))*sm(0.,.12,t)*sm(1.,.45,t);al=a*F;o=c*(.35+.9*n)*al;}
 case 7u:{let e=sm(0.,.12,t)*sm(1.,.25,t);let x=abs(u.x);o=(c*(ga(u.y,.5)*pow(sat(1.-x),1.6)*.8+ga(u.y,.16)*pow(sat(1.-x),.8))+vec3f(1.)*ga(u.y,.07)*pow(sat(1.-x),1.4)*1.8)*e*F;}
 case 8u:{let a=atan2(u.y,u.x)/TAU;let e=sm(0.,.25,t)*sm(1.,.7,t);let g=tm*.12*k.d.x;let ab=sm(a+.5-.03,a+.5,t*3.);var l=ga(R-.86,.012)+ga(R-.80,.006)*.8+ga(R-.56,.008);l+=ga(R-.83,.03)*step(.5,fract((a+g)*36.))*.55;l+=ga(R-.68,.045)*step(.82,fract((a-g*1.6)*12.))*1.1;let q=u/.30;let ax=abs(q.x);let tp=select(mix(-.15,-.85,sat((ax-.42)/.58)),mix(-1.05,-.15,sat(ax/.42)),ax<.42);let dc=max(max(tp-q.y,q.y-.62),ax-1.);l+=(ga(dc,.09)*1.3+step(dc,0.)*.55+ga(q.y-.86,.05)*step(ax,1.)*1.2)*sm(.15,.4,t);o=(c*l*1.8+vec3f(1.)*l*.5)*e*F*ab;}
 case 9u:{let x=u.x*.5+.5;let n=nz(vec2f(x*.8-tm*1.6,u.y*.35+k.d.y)).r;let w=pow(x,1.6)*.75+.03;let b=ga(u.y,w);let hd=(1.-x)*k.r.z/max(k.r.w,1.)*2.;let e=pow(x,1.8)*sm(0.,1.1,hd)*sm(1.,.7,abs(u.y));o=(c*b*(.4+1.5*n*n)*1.4+vec3f(1.)*ga(u.y,w*.24)*1.2)*e*F*k.d.x;}
 case 10u:{let q=u*vec2f(k.r.z/max(k.r.w,1.),1.);al=F*mix(1.,sm(.15,1.25,length(q-k.d.xy)),k.d.z);o=c*al;}
 case 11u:{let x=u.x;let y=1.-(u.y*.5+.5);let n=fb(vec2f(x*.30*k.d.x+k.d.y,y*.42-tm*.55*-1.*-1.));let n2=nz(vec2f(x*1.1*k.d.x+k.d.y,y*.7-tm*1.1)).g;let h=(1.-y)*1.15-abs(x)*abs(x)*.55+(n-.5)*1.15+(n2-.5)*.5-.12;let e=sm(0.,.2,t)*sm(1.,.6,t);let kf=sat(h-.08)*e*sm(1.,.72,abs(x))*sm(0.,.10,y);o=fogo(kf)*F*sm(.0,.12,kf);al=sat(kf*.9)*F*.35;}
 case 12u:{let a=atan2(u.y,u.x)/TAU;let n=nz(vec2f(a*5.+k.d.y,.3)).r;let n2=nz(vec2f(a*13.+k.d.y,.7)).g;let h=pow(sat(n*.6+n2*.6-.25),2.2);let e=sm(0.,.1,t)*sm(1.,.3,t);o=(c+.35)*h*pow(sat(1.-R),1.4)*sm(.02,.2,R)*e*F*2.2;}
 case 13u:{let x=abs(u.x);let e=pow(1.-t,2.);o=vec3f(1.)*F*e;al=F*e;}
 case 14u:{let a=atan2(u.y,u.x)/TAU;let e=sm(0.,.25,t)*sm(1.,.86,t);let r=R/max(e,.05);let s=nz(vec2f(a*2.+log(max(r,.05))*.55-tm*.9,r*.35-tm*.25)).r;let s2=nz(vec2f(a*5.+log(max(r,.05))*1.1-tm*1.7,r*.6)).g;let d=ga(r-.50,.17)*(.25+1.6*pow(s,2.))+ga(r-.44,.035)*1.6*(.5+s2);o=(c*d*1.7+vec3f(1.)*pow(d,3.)*.35)*F*sm(1.,.8,r);let k=sm(.46,.40,r);o*=1.-k;al=max(k,sm(1.,.35,r)*.72)*step(.02,e);}
 case 15u:{let x=u.x*.5+.5;let on=sm(t+.02,t-.02,x);let cab=ga((x-t)*k.r.z,16.)*step(t,.995);o=(c*(ga(u.y,.10)*1.5+ga(u.y,.42)*.30)+vec3f(1.)*ga(u.y,.06))*on*F*(.75+.35*nz(vec2f(x*.6+k.d.y,tm*.25)).r)+(c+.6)*cab*ga(u.y,.5)*F*1.6;}
 case 16u:{let R2=R;let fl=ga(u.x,.035)*pow(sat(1.-abs(u.y)),2.)+ga(u.y,.035)*pow(sat(1.-abs(u.x)),2.);let b=.7+.3*sin(tm*3.+k.d.y*5.);o=(c*(pow(sat(1.-R2),4.)*.9+fl*1.2)+vec3f(1.)*(pow(sat(1.-R2),14.)*2.+fl*.5))*F*b;}
 default:{}
 }
 return vec4f(o,al);}
`;
const FX_PART=/*wgsl*/`
struct S{@builtin(position) q:vec4f,@location(0) u:vec2f,@location(1) @interpolate(flat) c:vec4f,@location(2) @interpolate(flat) t:vec4f};
const K6=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,-1.),vec2f(1.,1.),vec2f(-1.,1.));
fn curva(a:vec2f,b:vec2f,h:f32,x:f32)->vec2f{let e=x*x*(3.-2.*x);let m=(a+b)*.5+vec2f(0.,-h);return mix(mix(a,m,e),mix(m,b,e),e);}
@vertex fn v(@builtin(vertex_index) a:u32,@builtin(instance_index) ii:u32)->S{var s:S;let i=ii/2048u;let j=f32(ii%2048u);let k=EM[i];let sd=k.d.w+j*1.31;let r=h3(sd);let r2=h3(sd+53.7);let tp=u32(k.k.w);
 if(tp==7u){let T=k.k.x;let u=vec2f(.5,k.c.x)+(r.xy-.5)*2.*k.c.yz;let x=textureSampleLevel(im,sl,u,i32(k.v.w),1.5);if(x.a<.4){s.q=vec4f(3.,3.,3.,1.);return s;}let ini=k.p.xy+(r2.xy-.5)*k.p.zw;let fi=k.f.xy+(u-.5)*k.f.zw;let e0=sat((T-k.v.x-k.v.y*(.65*(1.-u.y)+.35*r.z))/k.v.z);let e=e0*e0*(3.-2.*e0);let d=fi-ini;let n=vec2f(-d.y,d.x)*(r2.z-.5)*.7;let p=mix(ini,fi,e)+n*sin(e*3.14159);let ap=sm(r.z*.45,r.z*.45+.25,T)*sm(k.k.y,k.k.y-.35,T);let t=k.k.z*mix(.8+2.2*r.z*r.z,.95,e);s.q=proj(vec3f(p+K6[a]*t,0.));s.u=K6[a];let cx=max(x.rgb,vec3f(.12))*1.15;s.c=vec4f(mix(vec3f(.75,.85,1.),cx,e),k.c.w*ap*mix(.55+.45*sin(T*7.+r.x*40.),.8,e));s.t=vec4f(7.,.5,r.x,T);return s;}
 let na=r2.x*k.d.z;let id=k.k.x-na;let vi=k.k.y*(.45+.75*r2.y);if((id<0.)||(id>vi)){s.q=vec4f(3.,3.,3.,1.);return s;}let x=id/vi;
 var o=k.p.xy+(r.xy-.5)*k.p.zw;if(k.d.x>0.){o=curva(k.f.xy,k.f.zw,k.d.y,sat(na/k.d.x))+(r.xy-.5)*k.p.zw;}
 let an=k.v.x+(r.z-.5)*2.*k.v.y;let ve=k.v.z*(.25+1.1*r2.z*r2.z);let ar=select(2.2,1.1,tp==1u);let e=(1.-exp(-id*ar))/ar;var p=o+vec2f(cos(an),sin(an))*ve*e+vec2f(0.,.5*k.v.w*id*id);var vl=vec2f(cos(an),sin(an))*ve*exp(-id*ar)+vec2f(0.,k.v.w*id);
 var t=k.k.z*(.45+1.1*r2.x*r2.x);var br=1.;
 if((tp==1u)||(tp==2u)||(tp==3u)){let w=sin(id*(2.+3.*r.x)+r.y*TAU)*vec2f(1.,.35)*(8.+22.*r.z)*sm(0.,.5,id);p+=w;br=.65+.35*sin(id*(9.+14.*r.x)+r.y*9.);}
 if(tp==4u){let q=1.-pow(1.-x,2.6);let c0=k.f.xy;let d=o-c0;let g=gz(d,(1.-x)*0.+x*x*1.4);p=c0+g*(1.-x*x*x);vl=-d;t*=sm(0.,.25,x);br=.5+x*1.4;}
 let fim=select(pow(1.-x,1.3),sm(0.,.2,x)*sm(1.,.5,x),(tp==2u)||(tp==6u)||(tp==3u));
 var f=K6[a];var w=vec2f(0.);if((tp==0u)||(tp==4u)){let l=length(vl)+.001;let d=vl/l;let co=t*(1.+min(l*.018,9.));w=d*f.x*co+vec2f(-d.y,d.x)*f.y*t*.55;}else if((tp==2u)||(tp==5u)){let g=id*(3.+8.*r.x)*(r.y-.5)*2.+r.z*TAU;w=gz(f*t*vec2f(1.,.25+.75*abs(cos(id*(4.+6.*r.y)+r.x*TAU))),g);}else if(tp==6u){w=gz(f*t*(.6+1.8*x),r.z*TAU+id*(r.x-.5));}else{w=f*t;}
 s.q=proj(vec3f(p+w,0.));s.u=f;s.c=vec4f(k.c.rgb,k.c.w*fim*br);s.t=vec4f(f32(tp),x,r.x,id);return s;}
@fragment fn f(s:S)->@location(0) vec4f{let tp=u32(s.t.x);let R=length(s.u);let F=s.c.a;let c=s.c.rgb;
 if((tp==0u)||(tp==4u)){let l=pow(sat(s.u.x*.5+.5),1.5)*sm(1.,.8,s.u.x);let b=ga(s.u.y,.42)*l;return vec4f((c*b*1.6+vec3f(1.)*ga(s.u.y,.17)*l*1.3)*F,0.);}
 if(tp==2u){let a=sm(1.,.86,max(abs(s.u.x)+abs(s.u.y)*.35*s.t.z,abs(s.u.y)))*F;let q=mix(vec3f(.07,.06,.065),c,.12);let b=ga(R,.9)*pow(max(1.-s.t.y*2.2,0.),2.);return vec4f((q+c*b*1.6)*a,a);}
 if(tp==5u){let d=abs(s.u.x)+abs(s.u.y);let a=sm(1.,.9,d);return vec4f((c*.7+vec3f(1.)*pow(abs(sin(s.t.w*9.+s.t.z*TAU)),12.)*2.)*a*F,a*F*.4);}
 if(tp==6u){let n=fb(s.u*.22+s.t.z*7.+vec2f(0.,s.t.w*.04));let a=sat(sm(1.,.1,R+(n-.5)*.9))*F*sm(.25,.75,n+.15);return vec4f(c*(.5+.8*n)*a,a);}
 let g=pow(sat(1.-R),2.5);return vec4f((c*g*1.8+vec3f(1.)*pow(sat(1.-R),9.)*1.6)*F,0.);}
`;
const FX_POS=/*wgsl*/`
@group(0) @binding(0) var a:texture_2d<f32>;@group(0) @binding(1) var b:texture_2d<f32>;@group(0) @binding(2) var s:sampler;
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn v(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,0.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
fn S(u:vec2f)->vec3f{return textureSampleLevel(a,s,u,0.).rgb;}
fn baixa(u:vec2f)->vec3f{let e=1./vec2f(textureDimensions(a));return S(u)*.25+(S(u+e*vec2f(1.,1.))+S(u+e*vec2f(-1.,1.))+S(u+e*vec2f(1.,-1.))+S(u+e*vec2f(-1.,-1.)))*.125+(S(u+e*vec2f(2.,0.))+S(u-e*vec2f(2.,0.))+S(u+e*vec2f(0.,2.))+S(u-e*vec2f(0.,2.)))*.0625;}
@fragment fn d0(f:F)->@location(0) vec4f{let c=min(baixa(f.u),vec3f(12.));let l=max(c.r,max(c.g,c.b));return vec4f(c*max(l-1.02,0.)/max(l,.001),1.);}
@fragment fn d(f:F)->@location(0) vec4f{return vec4f(baixa(f.u),1.);}
@fragment fn u(f:F)->@location(0) vec4f{let e=1./vec2f(textureDimensions(a));var c=S(f.u)*4.;for(var i=-1;i<2;i+=2){c+=(S(f.u+vec2f(f32(i),0.)*e)+S(f.u+vec2f(0.,f32(i))*e))*2.+S(f.u+vec2f(f32(i),1.)*e)+S(f.u+vec2f(f32(i),-1.)*e);}return vec4f(c/16.*.9,1.);}
/* imagem ate 1.0 passa igual (a carta troca pela do jogo sem salto de cor); o que passa de 1 vai para o branco */
@fragment fn f(f:F)->@location(0) vec4f{let x=textureSampleLevel(a,s,f.u,0.);var c=x.rgb+textureSampleLevel(b,s,f.u,0.).rgb*.42;let m=max(c.r,max(c.g,c.b));if(m>1.){let o=m-1.;c=mix(c/m,vec3f(1.),o/(o+2.2));}let g=(fract(sin(dot(f.q.xy,vec2f(12.9898,78.233)))*43758.5453)-.5)/255.;c=max(c+g*step(.002,m),vec3f(0.));return vec4f(c,clamp(max(x.a,max(c.r,max(c.g,c.b))),0.,1.));}
`;
async function fx2(d,cv,aoPerder,nivel0,guarda){const LX=[],nT=o=>{const x=d.createTexture(o);LX.push(x);return x},nB=o=>{const x=d.createBuffer(o);LX.push(x);return x};let fim=false;d.lost.then(x=>{if(!fim){fim=true;aoPerder&&aoPerder(x.message)}});
 const ctx=cv.getContext("webgpu"),fmt=navigator.gpu.getPreferredCanvasFormat(),BU=GPUBufferUsage,TU=GPUTextureUsage,HD="rgba16float",ESC=[1,.8,.62,.5],NC=48,NQ=96,NE=64,LT=512,NL=40,MIP=6;
 ctx.configure({device:d,format:fmt,alphaMode:"premultiplied"});
 let s=9;const R=()=>(s=(s*16807)%2147483647)/2147483647,V=[];
 /* carta dividida em cacos irregulares */
 (function corta(a,b,c,n){if(n){const l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),L=[l(a,b),l(b,c),l(c,a)],k=L.indexOf(Math.max(...L));if(k==1)[a,b,c]=[b,c,a];if(k==2)[a,b,c]=[c,a,b];const f=.34+R()*.32,m=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];corta(a,m,c,n-1);corta(m,b,c,n-1);return}
  const o=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],z=R();[[a,[1,0]],[b,[0,1]],[c,[0,0]]].forEach(([p,q])=>V.push(p[0],p[1],o[0],o[1],z,q[0],q[1]))}).call(null,[0,0],[1,0],[1,1],8);
 (function corta(a,b,c,n){if(n){const l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),L=[l(a,b),l(b,c),l(c,a)],k=L.indexOf(Math.max(...L));if(k==1)[a,b,c]=[b,c,a];if(k==2)[a,b,c]=[c,a,b];const f=.34+R()*.32,m=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];corta(a,m,c,n-1);corta(m,b,c,n-1);return}
  const o=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],z=R();[[a,[1,0]],[b,[0,1]],[c,[0,0]]].forEach(([p,q])=>V.push(p[0],p[1],o[0],o[1],z,q[0],q[1]))}).call(null,[0,0],[1,1],[0,1],8);
 const nv=V.length/7,vb=nB({size:V.length*4,usage:BU.VERTEX|BU.COPY_DST});d.queue.writeBuffer(vb,0,new Float32Array(V));
 const buf=(n,u)=>nB({size:n,usage:u|BU.COPY_DST}),ub=buf(32,BU.UNIFORM),cb=buf(NC*208,BU.STORAGE),qb=buf(NQ*64,BU.STORAGE),eb=buf(NE*96,BU.STORAGE);
 const N=256,ruT=nT({size:[N,N],format:"rgba8unorm",usage:TU.TEXTURE_BINDING|TU.COPY_DST});{const D=new Float32Array(N*N*4);for(let c=0;c<4;c++)for(let o=0,am=.5,fr=4;o<6;o++,am*=.5,fr*=2){const g=Float32Array.from({length:fr*fr},R);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/N*fr,Y=y/N*fr,i=X|0,j=Y|0,a=X-i,b=Y-j,q=a*a*(3-2*a),w=b*b*(3-2*b),i1=(i+1)%fr,j1=(j+1)%fr;D[(y*N+x)*4+c]+=am*((g[j*fr+i]*(1-q)+g[j*fr+i1]*q)*(1-w)+(g[j1*fr+i]*(1-q)+g[j1*fr+i1]*q)*w)}}
  d.queue.writeTexture({texture:ruT},Uint8Array.from(D,v=>Math.max(0,Math.min(255,((v/.985-.5)*1.7+.5)*255))),{bytesPerRow:N*4},[N,N])}
 /* imagens: camadas de 512, com reducoes para nao serrilhar quando ficam pequenas */
 const imT=nT({size:[LT,LT,NL],format:"rgba8unorm",mipLevelCount:MIP,usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT}),TX=new Map();let uso=0;
 function sobe(src,w,h,ch,fixa,B){let c=TX.get(ch);if(!c){let i=TX.size;if(i>=NL){let v=null;TX.forEach((x,k)=>{if(!x.fixa&&(!v||x.uso<TX.get(v).uso))v=k});i=TX.get(v).i;TX.delete(v)}c={i,a:w/h,uso:++uso,fixa};TX.set(ch,c)}else{c.a=w/h}if(B){B.forEach((b,m)=>d.queue.copyExternalImageToTexture({source:b},{texture:imT,mipLevel:m,origin:[0,0,c.i]},[LT>>m,LT>>m]));return c}
  const k=document.createElement("canvas");k.width=k.height=LT;const x=k.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.drawImage(src,0,0,LT,LT);let q=k;for(let m=0,n=LT;m<MIP;m++,n>>=1){if(m){const z=document.createElement("canvas");z.width=z.height=n;const y=z.getContext("2d");y.imageSmoothingQuality="high";y.drawImage(q,0,0,n,n);q=z}d.queue.copyExternalImageToTexture({source:q},{texture:imT,mipLevel:m,origin:[0,0,c.i]},[n,n])}return c}
 const esp=new Map();
 function tex(u,fixa){if(!u)return Promise.resolve({i:0,a:1});const c=TX.get(u);if(c){c.uso=++uso;return Promise.resolve(c)}if(esp.has(u))return esp.get(u);const p=new Promise(k=>{const i=new Image;i.onload=async()=>{try{const B=await Promise.all(Array.from({length:MIP},(_,m)=>createImageBitmap(i,{resizeWidth:LT>>m,resizeHeight:LT>>m,resizeQuality:m?"high":"medium"})));k(sobe(i,i.naturalWidth||1,i.naturalHeight||1,u,fixa,B));B.forEach(b=>b.close())}catch(e){k(sobe(i,i.naturalWidth||1,i.naturalHeight||1,u,fixa))}};i.onerror=()=>k({i:0,a:1});i.src=u}).finally(()=>esp.delete(u));esp.set(u,p);return p}
 const sr=d.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear"}),sl=d.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear",maxAnisotropy:4});
 const Vx=GPUShaderStage.VERTEX,Fg=GPUShaderStage.FRAGMENT,VF=Vx|Fg,ro={type:"read-only-storage"},L0=d.createBindGroupLayout({entries:[{binding:0,visibility:VF,buffer:{}},{binding:1,visibility:VF,buffer:ro},{binding:2,visibility:VF,buffer:ro},{binding:3,visibility:VF,buffer:ro},{binding:4,visibility:VF,texture:{}},{binding:5,visibility:VF,sampler:{}},{binding:6,visibility:VF,texture:{viewDimension:"2d-array"}},{binding:7,visibility:VF,sampler:{}}]});
 const g0=d.createBindGroup({layout:L0,entries:[ub,cb,qb,eb].map((b,i)=>({binding:i,resource:{buffer:b}})).concat([{binding:4,resource:ruT.createView()},{binding:5,resource:sr},{binding:6,resource:imT.createView({dimension:"2d-array"})},{binding:7,resource:sl}])});
 const mod=async c=>{const m=d.createShaderModule({code:c}),i=await m.getCompilationInfo(),e=i.messages.filter(x=>x.type=="error");if(e.length)throw Error(e.slice(0,4).map(x=>x.lineNum+":"+x.linePos+" "+x.message+" « "+(c.split("\n")[x.lineNum-1]||"").slice(Math.max(0,x.linePos-60),x.linePos+60)).join("\n"));return m};
 const[mc,mq,mp,mf]=await Promise.all([FX_BASE+FX_CARTA,FX_BASE+FX_QUAD,FX_BASE+FX_PART,FX_POS].map(mod)),pl=d.createPipelineLayout({bindGroupLayouts:[L0]}),pre={color:{srcFactor:"one",dstFactor:"one-minus-src-alpha"},alpha:{srcFactor:"one",dstFactor:"one-minus-src-alpha"}},MS={count:4},tg=[{format:HD,blend:pre}];
 const P=await Promise.all([[mc,[{arrayStride:28,attributes:[{shaderLocation:0,offset:0,format:"float32x2"},{shaderLocation:1,offset:8,format:"float32x2"},{shaderLocation:2,offset:16,format:"float32"},{shaderLocation:3,offset:20,format:"float32x2"}]}]],[mq,[]],[mp,[]]].map(([m,b])=>d.createRenderPipelineAsync({layout:pl,vertex:{module:m,entryPoint:"v",buffers:b},fragment:{module:m,entryPoint:"f",targets:tg},multisample:MS})));
 const lp=d.createBindGroupLayout({entries:[{binding:0,visibility:Fg,texture:{}},{binding:1,visibility:Fg,texture:{}},{binding:2,visibility:Fg,sampler:{}}]}),plp=d.createPipelineLayout({bindGroupLayouts:[lp]}),pos=(e,t,bl)=>d.createRenderPipelineAsync({layout:plp,vertex:{module:mf,entryPoint:"v"},fragment:{module:mf,entryPoint:e,targets:[bl?{format:t,blend:{color:{srcFactor:"one",dstFactor:"one"},alpha:{srcFactor:"one",dstFactor:"one"}}}:{format:t}]}}),[p0,pd,pu,pf]=await Promise.all([pos("d0",HD),pos("d",HD),pos("u",HD,1),pos("f",fmt)]);
 let W,H,cw,ch,k=0,al=null;
 function monta(n=k){k=n;cw=innerWidth;ch=innerHeight;const r=Math.min(devicePixelRatio||1,1.5)*ESC[k];W=Math.max(2,Math.min(2560,Math.round(cw*r)));H=Math.max(2,Math.round(W*ch/cw));cv.width=W;cv.height=H;if(al)al.T.forEach(t=>t.destroy());
  const T=[],mk=(w,h,f,u,s)=>{const t=d.createTexture({size:[w,h],format:f,usage:u,sampleCount:s||1});T.push(t);return t.createView()},A=TU.RENDER_ATTACHMENT,cor=mk(W,H,HD,A|TU.TEXTURE_BINDING),niv=[];for(let i=0,w=W>>1,h=H>>1;i<5;i++,w>>=1,h>>=1)niv.push(mk(Math.max(1,w),Math.max(1,h),HD,A|TU.TEXTURE_BINDING));
  const z=ruT.createView(),b=(a,c)=>d.createBindGroup({layout:lp,entries:[{binding:0,resource:a},{binding:1,resource:c},{binding:2,resource:sl}]});al={T,ms:mk(W,H,HD,A,4),cor,niv,bd:niv.map((_,i)=>b(i?niv[i-1]:cor,z)),bu:niv.map(v=>b(v,z)),bf:b(cor,niv[0])}}
 monta(Math.min(ESC.length-1,Math.max(0,nivel0||0)));
 const cartas=[],quads=[],ems=[],anis=[];let agora=0,ult=0,vivo=false,sm=0,nm=0,sem=1;
 const zC={r:[0,0,10,10],gx:0,gy:0,gz:0,z:0,tex:0,asp:1,alfa:1,cinza:0,quebra:0,queima:0,brilho:0,racha:0,cor:[1,1,1],raio:6,semente:0,luz:-9,tinta:0,ix:.5,iy:.5,forca:900,foco:.5,borda:0,claro:1,dobra:0,peso:900,tex2:0,asp2:1,mix:0,verso:1,geo:[50,50,10,10],geo2:[20,20,0,40],metal:0,calor:0,luzA:-2.2,pano:0,solta:1,borY:0,bordado:1};
 const F={
  carta(o){const c=Object.assign({},zC,{semente:(sem=(sem*7.13)%97)},o);if(o.im){c.tex=o.im.i;c.asp=o.im.a}if(o.im2){c.tex2=o.im2.i;c.asp2=o.im2.a}cartas.push(c);F.liga();return c},
  tira(c){const i=cartas.indexOf(c);if(i>=0)cartas.splice(i,1)},
  q(o){const q=Object.assign({r:[0,0,100,100],giro:0,cor:[1,1,1],f:1,d:[0,(sem=(sem*5.31)%61),0,0],dur:600,t:null,at:0,so:0},o);if(o.d)q.d=[o.d[0]||0,o.d[1]??(sem=(sem*5.31)%61),o.d[2]||0,o.d[3]||0];q.t0=agora+q.at;quads.push(q);F.liga();return q},
  tiraQ(q){const i=quads.indexOf(q);if(i>=0)quads.splice(i,1)},
  p(o){const e=Object.assign({n:80,r:[0,0,0,0],ang:-Math.PI/2,abre:Math.PI,vel:300,grav:0,dur:900,tam:3,tipo:0,cor:[1,.6,.3],f:1,jan:0,trilha:null,alvo:null,arco:0,at:0},o);e.sd=(sem=(sem*3.77)%911);e.t0=agora+e.at;ems.push(e);F.liga();return e},
  anima(ms,fn,at=0){return new Promise(ok=>{anis.push({t0:agora+at,ms,fn,ok});F.liga()})},
  espera:ms=>F.anima(ms,()=>{}),ruido:ruT,tex,sobe,monta,device:d,fmt,get agora(){return agora},get escala(){return ESC[k]},get tam(){return[W,H]},get vivos(){return cartas.length+quads.length+ems.length+anis.length},
  limpa(){cartas.length=quads.length=ems.length=0;anis.length=0;F.liga()}/* quem esperava uma animacao cancelada para ali mesmo */,
  liga(){if(!vivo&&!F.manual&&!fim){vivo=true;ult=0;requestAnimationFrame(laco)}},
  passo(dt){agora+=dt;for(let i=anis.length-1;i>=0;i--){const a=anis[i];if(!a||agora<a.t0)continue;const x=Math.min(1,(agora-a.t0)/a.ms);try{a.fn(x,agora-a.t0)}catch(e){console.error(e)}if(x>=1){anis.splice(anis.indexOf(a),1);a.ok()}}
   for(let i=quads.length-1;i>=0;i--)if(quads[i].t==null&&agora>quads[i].t0+quads[i].dur)quads.splice(i,1);for(let i=ems.length-1;i>=0;i--){const e=ems[i];if(agora>e.t0+e.jan+e.dur*1.25)ems.splice(i,1)}},
  desenha,dispose(){fim=true;F.limpa();if(al)al.T.forEach(t=>t.destroy());LX.forEach(x=>x.destroy());try{ctx.unconfigure()}catch(e){}}};
 const desl=o=>{let x=0,y=0,f=1;const a=o.an;if(a){const r=a.V(a.e);if(r[2]){a.x=r[0]-a.v[0];a.y=r[1]-a.v[1];if(a.s&&!corte){const q=a.s.getBoundingClientRect(),c=a.e.getBoundingClientRect();f=Math.max(0,Math.min(c.bottom,q.bottom)-Math.max(c.top,q.top))/c.height;f=Math.min(1,f*f*1.05)}}x=a.x||0;y=a.y||0}if(o.rol&&o.tipo!==10&&o.tipo!==13)y-=scrollY;return[x,y,f]},mv=(r,o)=>[r[0]+o[0],r[1]+o[1],...r.slice(2)];
 /* enquanto há efeito preso à página, a camada fica na página: o navegador rola as duas juntas */
 let lugar="",corte=null;function camada(){const T=[...cartas,...quads,...ems],s=T.length&&T[0].an&&T[0].an.s;corte=s&&T.every(o=>o.an&&o.an.s===s)?s:null;let n=T.some(o=>o.rol)&&scrollY>0?"position:absolute;bottom:auto;height:"+ch+"px;top:"+scrollY+"px;":"";
  /* só há brilho de carta da lista: ele não passa da borda da lista */
  if(corte){const q=s.getBoundingClientRect(),m=s.scrollTop>1?0:16,b=s.scrollTop+s.clientHeight<s.scrollHeight-1?0:16;n+="clip-path:inset("+Math.max(0,q.top-m)+"px "+Math.max(0,cw-q.right-16)+"px "+Math.max(0,ch-q.bottom-b)+"px "+Math.max(0,q.left-16)+"px)"}if(n!==lugar){lugar=n;cv.style.cssText=n}}
 function laco(ts){if(fim)return;const dt=ult?Math.min(F.teto||50,ts-ult):16;if(ult){sm+=ts-ult;if(++nm==16){const m=sm/16;sm=nm=0;F.fps=1000/m;if(m>19&&m<400&&k<ESC.length-1&&!F.semMedir){monta(k+1);if(guarda)guarda(k)}}}ult=ts;F.passo(dt);camada();desenha();if(F.vivos)requestAnimationFrame(laco);else vivo=false}
 function desenha(alvo){const D=new Float32Array(8);D.set([cw,ch,ch/H,agora/1000,0,0,1500,0]);d.queue.writeBuffer(ub,0,D);
  const cs=cartas.slice().sort((a,b)=>(a.so||0)-(b.so||0)).slice(-NC),C=new Float32Array(NC*52);cs.forEach((c,i)=>C.set([c.r[0],c.r[1]-(c.rol?scrollY:0),c.r[2],c.r[3],c.gx,c.gy,c.gz,c.z,c.tex,c.asp,c.alfa,c.cinza,c.quebra,c.queima,c.brilho,c.racha,c.cor[0],c.cor[1],c.cor[2],Math.min(c.raio,c.r[2]/2,c.r[3]/2),0,c.semente,c.luz,c.tinta,c.ix,c.iy,c.forca,c.foco,c.borda,c.claro,c.dobra,c.peso,c.tex2,c.asp2,c.mix,c.verso,...c.geo,...c.geo2,c.metal,c.calor,c.luzA,0,c.pano,c.solta,c.borY,c.bordado],i*52));d.queue.writeBuffer(cb,0,C);
  const ativo=q=>agora>=q.t0,qs=quads.filter(ativo).slice(-NQ).sort((a,b)=>a.so-b.so),Q=new Float32Array(NQ*16);qs.forEach((q,i)=>{const t=q.t==null?Math.min(1,(agora-q.t0)/q.dur):q.t,o=desl(q);Q.set([...mv(q.r,o),q.giro,0,t,q.tipo,...q.cor,q.f*o[2],...q.d],i*16)});d.queue.writeBuffer(qb,0,Q);
  const es=ems.filter(ativo).slice(-NE),E=new Float32Array(NE*24);es.forEach((e,i)=>{const o=desl(e);E.set([...mv(e.r,o),e.ang,e.abre,e.vel,e.grav,(agora-e.t0)/1000,e.dur/1000,e.tam,e.tipo,...e.cor,e.f*o[2],e.trilha?e.jan/1000:0,e.arco,Math.max(e.jan/1000,.001),e.sd,...(e.trilha?[e.trilha[0]+o[0],e.trilha[1]+o[1],e.trilha[2]+o[0],e.trilha[3]+o[1]]:e.alvo?[e.alvo[0]+o[0],e.alvo[1]+o[1],...e.alvo.slice(2),0,0].slice(0,4):[0,0,0,0])],i*24)});d.queue.writeBuffer(eb,0,E);
  const n=qs.findIndex(q=>q.so>=1),q0=n<0?qs.length:n,c=d.createCommandEncoder(),p=c.beginRenderPass({colorAttachments:[{view:al.ms,resolveTarget:al.cor,loadOp:"clear",storeOp:"discard",clearValue:[0,0,0,0]}]});p.setBindGroup(0,g0);
  if(q0){p.setPipeline(P[1]);p.draw(6,q0)}if(cs.length){p.setPipeline(P[0]);p.setVertexBuffer(0,vb);p.draw(nv,cs.length)}if(qs.length>q0){p.setPipeline(P[1]);p.draw(6,qs.length-q0,0,q0)}p.setPipeline(P[2]);es.forEach((e,i)=>p.draw(6,Math.min(e.n,2047),0,i*2048));p.end();
  const ps=(v,pp,b,l)=>{const p=c.beginRenderPass({colorAttachments:[{view:v,loadOp:l||"clear",storeOp:"store",clearValue:[0,0,0,0]}]});p.setPipeline(pp);p.setBindGroup(0,b);p.draw(3);p.end()};al.niv.forEach((v,i)=>ps(v,i?pd:p0,al.bd[i]));for(let i=4;i>0;i--)ps(al.niv[i-1],pu,al.bu[i],"load");ps(alvo||ctx.getCurrentTexture().createView(),pf,al.bf);d.queue.submit([c.finish()]);return d.queue.onSubmittedWorkDone()}
 return F}

/* efeitos de cada momento do draft. So le a posicao dos elementos da tela e desenha por cima: a interface nao muda.
   DFX(F) devolve as funcoes; cada uma recebe os elementos que o jogo ja tem e avisa quando a tela real pode aparecer. */
function DFX(F,rola){
const S=()=>rola?scrollY:0,V=(e)=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2+S(),r.width,r.height]},AN=e=>e.isConnected&&!e.closest("#tfg")?{e,V,v:V(e),s:e.closest(".fvg,.dgrid")}:null,Fb=F;
if(rola)F=Object.assign(Object.create(Fb),{carta:o=>Fb.carta({rol:1,...o}),q:o=>Fb.q({rol:1,...o}),p:o=>Fb.p({rol:1,...o})});
const L=(a,b,x)=>a+(b-a)*x,VL=(a,b,x)=>a.map((v,i)=>v+(b[i]-v)*x);
const so=x=>1-Math.pow(1-x,3),en=x=>x*x*x,io=x=>x*x*(3-2*x),volta=x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const VERM=[1,.20,.22],OURO=[1,.74,.34],FRIO=[.70,.80,1];
const raio=e=>e.raio!=null?e.raio:parseFloat(getComputedStyle(e).borderTopLeftRadius)||0,foco=e=>{const c=getComputedStyle(e),p=(e.tagName=="IMG"?c.objectPosition:c.backgroundPosition).split(" ")[1]||"50%";return p.endsWith("%")?parseFloat(p)/100:.5};
const some=(...es)=>es.forEach(e=>e&&(e.style.visibility="hidden")),mostra=(...es)=>es.forEach(e=>e&&(e.style.visibility=""));
/* cor da energia de cada personagem, tirada da arte dele */
const CO=new Map();function cor(u){if(CO.has(u))return CO.get(u);const p=new Promise(k=>{const i=new Image;i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=28;const x=c.getContext("2d");x.drawImage(i,0,0,28,28);let d;try{d=x.getImageData(0,0,28,28).data}catch(e){return k([1,.5,.5])}
  const B=Array.from({length:12},()=>[0,0,0,0]);for(let q=0;q<d.length;q+=4){const r=d[q]/255,g=d[q+1]/255,b=d[q+2]/255,M=Math.max(r,g,b),m=Math.min(r,g,b),s=M?(M-m)/M:0;if(M<.25||s<.3)continue;let h=M==r?((g-b)/(M-m)+6)%6:M==g?(b-r)/(M-m)+2:(r-g)/(M-m)+4;const pele=h>.2&&h<.75&&s<.55?.25:1,w=s*s*M*pele,z=B[Math.min(11,h*2|0)];z[0]+=r*w;z[1]+=g*w;z[2]+=b*w;z[3]+=w}
  const z=B.reduce((a,b)=>b[3]>a[3]?b:a);if(!z[3])return k([.8,.85,1]);let c3=[z[0]/z[3],z[1]/z[3],z[2]/z[3]],M=Math.max(...c3),m=Math.min(...c3);k(c3.map(v=>Math.max(.10,Math.pow((v-m*.55)/(M-m*.55),1.15))))};i.onerror=()=>k([1,.5,.5]);i.src=u});CO.set(u,p);return p}
/* peças que se repetem */
function treme(f=8,ms=260){const e=document.getElementById("dr");if(e)e.animate([[0,0],[-f,f*.6],[f*.8,-f*.5],[-f*.5,f*.3],[f*.25,-f*.15],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:ms})}
function batida(p,c,k=1,o={}){const[x,y]=p;F.q({tipo:1,r:[x,y,520*k,520*k],cor:c,f:1.1,dur:620,so:2});const g=F.q({tipo:0,r:[x,y,460*k,460*k],cor:c,f:1.5,d:[1.2],dur:320,so:2});F.anima(320,z=>{g.f=1.5*(1-z)*(1-z)});
  F.p({r:[x,y,(p[2]||60)*.6,(p[3]||60)*.5],n:Math.round(150*Math.sqrt(k)),vel:820*k,grav:520,dur:850,tam:2.6,cor:c,f:1.3});F.p({r:[x,y,(p[2]||60)*.8,(p[3]||60)*.8],n:40,tipo:3,vel:170*k,dur:1500,tam:4,cor:c,f:1})}
function contorno(e,c,o={}){const v=V(e);if(v[2]<4)return;return F.q(Object.assign({tipo:3,r:[v[0],v[1],v[2]+28,v[3]+28],cor:c,f:.9,dur:820,d:[raio(e),14],so:2,an:AN(e)},o))}
function rastro(a,b,c,ms,arco,f=1){F.p({r:[0,0,16,16],n:240,tipo:0,trilha:[a[0],a[1],b[0],b[1]],arco,jan:ms,vel:150,grav:160,dur:620,tam:2.2,cor:c,f:1.2*f});F.p({r:[0,0,34,34],n:150,tipo:1,trilha:[a[0],a[1],b[0],b[1]],arco,jan:ms,vel:40,grav:-20,dur:950,tam:5,cor:c,f:.9*f});F.p({r:[0,0,10,10],n:46,tipo:6,trilha:[a[0],a[1],b[0],b[1]],arco,jan:ms,vel:26,dur:700,tam:26,cor:c.map(v=>v*.55),f:.20*f})}
const curva=(a,b,h,x)=>{const e=io(x),m=[(a[0]+b[0])/2,(a[1]+b[1])/2-h],p=VL(a,m,e),q=VL(m,b,e);return[L(p[0],q[0],e),L(p[1],q[1],e)]};
/* espaço da coluna fica como estava (vazio) até a carta chegar */
function vazio(s){const bg=s.style.backgroundImage,kd=[...s.children].filter(x=>x.tagName!="SMALL"),cl=s.className;s.style.backgroundImage="none";s.className="dslot e";kd.forEach(x=>x.style.visibility="hidden");return()=>{s.className=cl;s.style.backgroundImage=bg;kd.forEach(x=>x.style.visibility="")}}
const imSlot=(s,o)=>{const d=s.querySelector(".dfc");return d&&getComputedStyle(d).display!="none"&&d.getBoundingClientRect().width>8?{e:d,u:o.f}:{e:s,u:o.b}};

/* 1. titulo de cada fase: um risco de luz abre o nome e as faiscas saem das pontas */
async function titulo(e,c=[1,.42,.50]){const v=V(e),y=v[1],W=innerWidth,an=AN(e);F.q({an:an&&{...an},tipo:7,r:[W/2,y,W*1.25,90],cor:c,f:1.25,dur:1000,so:2});F.q({an:an&&{...an},tipo:12,r:[W/2,y,Math.min(W*1.1,1100),Math.min(W*1.1,1100)],cor:c,f:.28,dur:1500,so:0});
  for(const s of[-1,1]){F.p({an:an&&{...an},r:[W/2+s*v[2]*.5,y,10,v[3]*.6],n:120,ang:s>0?0:Math.PI,abre:.55,vel:760,grav:240,dur:800,tam:2.4,cor:c,f:1.2,at:90})}
  F.p({an:an&&{...an},r:[W/2,y+v[3]*.2,v[2],v[3]],n:90,tipo:3,vel:60,dur:1900,jan:500,tam:3.6,cor:c,f:.9});await F.espera(900)}
/* tocar numa opcao: luz corre pela borda */
async function escolhe(e,u){const c=u?await cor(u):[1,.45,.52],v=V(e);contorno(e,c,{dur:640});F.p({an:AN(e),r:[v[0],v[1]+v[3]*.4,v[2]*.8,6],n:26,tipo:3,vel:90,abre:.7,grav:-60,dur:900,tam:3.2,cor:c,f:1})}
/* vez de um jogador */
function vez(col,lado){if(col)contorno(col,lado?[1,.36,.36]:FRIO,{f:.55,dur:1000})}

/* 2. votos confirmados */
async function votos(es){es.forEach((e,i)=>{setTimeout0(i*130,()=>{const v=V(e);contorno(e,OURO,{f:1.2,dur:900});F.q({an:AN(e),tipo:7,r:[v[0],v[1]-v[3]*.25,v[2]*1.7,v[3]*.5],cor:OURO,f:1.1,dur:520,so:2});F.p({an:AN(e),r:[v[0],v[1]-v[3]*.2,v[2]*.5,20],n:70,vel:420,grav:300,dur:700,tam:2.2,cor:OURO,f:1.1});F.p({an:AN(e),r:[v[0],v[1],v[2],v[3]],n:70,tipo:3,vel:70,grav:-90,dur:1100,tam:3.4,cor:OURO,f:1})})});await F.espera(950)}
const setTimeout0=(ms,f)=>ms?F.anima(1,()=>{},ms).then(f):f();

/* 3. sorteio do campo: as cartas de costas giram num carrossel em 3D, abrem em fila, as erradas viram cinza e a sorteada vira */
async function sorteio(palco,campos,g,fimEl){const v=V(palco),n=campos.length,im=await Promise.all(campos.map(c=>F.tex(c.u))),ch=Math.min(v[3]*.60,v[2]*.94/n*1.27),cw=ch*.70,cs=im.map((m,i)=>F.carta({r:[v[0],v[1],cw,ch],im:m,gy:Math.PI,alfa:0,raio:cw*.07,cor:OURO,k:campos[i].k,iy:1,ix:.5})),R=Math.min(v[2]*.36,360);
  F.q({tipo:6,r:[v[0],v[1]+ch*.55,v[2]*.95,ch*.9],cor:[.20,.15,.30],f:.7,dur:4200,d:[1.5]});F.p({r:[v[0],v[1]+ch*.5,v[2]*.8,20],n:120,tipo:3,vel:50,abre:.6,grav:-26,dur:2200,jan:2600,tam:3.2,cor:OURO,f:.8});
  let fase=0;await F.anima(2100,x=>{const giro=x<.12?0:(1-Math.pow(1-(x-.12)/.88,2.2))*Math.PI*2*2.4,ab=so(Math.min(1,x/.22)),fe=io(Math.max(0,(x-.80)/.20));cs.forEach((c,i)=>{const a=giro+i/n*Math.PI*2,cx=Math.sin(a)*R*ab,cz=(Math.cos(a)-1)*260*ab,fx=(i-(n-1)/2)*cw*1.13;c.alfa=Math.min(1,x*9);c.r[0]=v[0]+L(cx,fx,fe);c.r[1]=v[1]+Math.sin(x*7+i)*5*(1-fe);c.z=L(cz,0,fe);c.so=c.z;c.gy=Math.PI+L(Math.sin(a)*.5,0,fe);c.claro=L(1-Math.max(0,-cz)/900,1,fe);c.luz=x<.8?-9:L(-1,2,(x-.8)/.2)})});
  const er=cs.filter(c=>c.k!=g).sort(()=>Math.random()-.5),W=cs.find(c=>c.k==g);
  er.forEach((c,i)=>{const at=i*210;F.anima(720,x=>{c.queima=x+.001;c.r[1]=v[1]+x*x*26;c.gz=x*x*(i%2?.12:-.12)},at).then(()=>F.tira(c));F.q({tipo:11,r:[c.r[0],v[1]-ch*.12,cw*1.35,ch*1.25],f:.55,dur:800,at,so:2,d:[1]});F.p({r:[c.r[0],v[1]+ch*.2,cw,ch*.5],n:70,tipo:1,vel:170,abre:.5,grav:-70,dur:1100,jan:600,tam:4,cor:[1,.46,.13],f:1.3,at});F.p({r:[c.r[0],v[1],cw,ch*.7],n:34,tipo:2,vel:90,abre:.8,grav:-30,dur:1300,jan:650,tam:5,cor:[1,.4,.1],f:.9,at})});
  await F.espera(er.length*210+420);
  /* a sorteada sobe, vira e abre a luz do proprio campo */
  const co=await cor(campos.find(c=>c.k==g).u),x0=W.r[0];W.so=9;W.cor=co;F.p({r:[v[0],v[1],v[2]*.8,v[3]*.9],n:170,tipo:4,alvo:[v[0],v[1]],dur:560,jan:260,tam:2.6,cor:co,f:1.2});
  await F.anima(620,x=>{const e=io(x);W.r[0]=L(x0,v[0],e);W.z=e*190;W.gy=Math.PI*(1-e)-Math.sin(x*Math.PI)*.35;W.gx=Math.sin(x*Math.PI)*.18;W.brilho=en(x)*.7;W.r[1]=v[1]-Math.sin(x*Math.PI)*22});
  batida([v[0],v[1],cw,ch],co,1.5);F.q({tipo:12,r:[v[0],v[1],v[2]*1.5,v[2]*1.5],cor:co,f:.9,dur:1300});treme(7);
  const d=V(fimEl());const r0=W.r.slice();await F.anima(430,x=>{const e=so(x);W.r=VL(r0,d,e);W.z=190*(1-e);W.brilho=.7*(1-x);W.luz=L(-1,2.2,x);W.raio=L(cw*.07,14,e)});
  return()=>{F.p({r:[d[0],d[1],d[2],d[3]],n:90,tipo:3,vel:90,dur:1700,tam:3.6,cor:co,f:1});F.anima(260,x=>{W.alfa=1-x}).then(()=>F.tira(W))}}

/* 4. pré-líderes: as três saem da grade, viram de costas e param na mesa; a revelação vira uma por uma */
async function preSobe(de,alvos){const im=await Promise.all(de.map(o=>Promise.all([F.tex(o.f),F.tex(o.s)]))),cs=de.map((o,i)=>{const v=V(o.e);return F.carta({r:v,im:im[i][0],raio:raio(o.e),cor:OURO,k:o.k,v0:v})});cs.forEach(c=>{F.q({tipo:0,r:[c.v0[0],c.v0[1],c.v0[2]*2.4,c.v0[2]*2.4],cor:[1,.5,.55],f:1.1,dur:300,d:[.6]})});
  return{cs,async pousa(els){await Promise.all(cs.map((c,i)=>{const d=V(els[i]);rastro(c.v0,d,[1,.52,.56],560,70,.45);return F.anima(620,x=>{const e=io(x),p=curva(c.v0,d,70,x);c.r=[p[0],p[1],L(c.v0[2],d[2],e),L(c.v0[3],d[3],e)];c.gy=Math.PI*e;c.gz=Math.sin(x*Math.PI)*(i-1)*.25;c.raio=L(4,raio(els[i]),e);c.z=Math.sin(x*Math.PI)*160},i*70)}));cs.forEach((c,i)=>{c.im=im[i][1];c.tex=c.im.i;c.asp=c.im.a;c.foco=foco(els[i].querySelector(".ph")||els[i])});return cs}}}
async function chega(els,lado,o){const im=await Promise.all(o.map(x=>F.tex(x.s)));const cs=els.map((e,i)=>F.carta({r:[innerWidth*(lado?1.1:-.1),V(e)[1],V(e)[2],V(e)[3]],im:im[i],gy:Math.PI,raio:raio(e),cor:[1,.4,.4],k:o[i].k,foco:foco(e.querySelector(".ph")||e)}));
  await Promise.all(cs.map((c,i)=>{const d=V(els[i]),x0=c.r[0];return F.anima(520,x=>{const e=so(x);c.r[0]=L(x0,d[0],e);c.gz=(1-e)*(lado?.5:-.5);c.z=(1-e)*200},i*80)}));return cs}
async function vira(c,e,u){const co=await cor(u);c.cor=co;c.so=5;await F.anima(400,x=>{const k=io(x);c.gy=Math.PI*(1-k);c.z=Math.sin(x*Math.PI)*210;c.gx=Math.sin(x*Math.PI)*.22;c.brilho=ga1(x-.62,.16)*.9;c.luz=L(-1,1.8,x)});const v=V(e);F.q({tipo:1,r:[v[0],v[1],v[3]*2.1,v[3]*2.1],cor:co,f:.75,dur:480,so:2});F.p({r:[v[0],v[1],v[2]*.8,v[3]*.8],n:90,vel:480,grav:380,dur:650,tam:2.2,cor:co,f:1.1});contorno(e,co,{f:.7,dur:620});c.so=0}
const ga1=(x,s)=>Math.exp(-x*x/(s*s));
/* repetidos: o fogo liga as duas cartas iguais e as duas queimam a partir do ponto de contato */
async function queima(a,b,ea,eb){const p=V(ea),q=V(eb),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],dy=q[1]-p[1],dx=q[0]-p[0],F0=[1,.45,.12];
  for(const c of[a,b]){c.so=6;c.cor=F0}const len=Math.hypot(dx,dy);F.q({tipo:5,r:[m[0],m[1],len,120],giro:Math.atan2(dy,dx),cor:F0,f:1.1,dur:760,so:2});await F.anima(420,x=>{a.brilho=b.brilho=x*.35;a.gz=Math.sin(x*40)*.02;b.gz=-a.gz;a.z=b.z=x*60});
  const s=Math.abs(dy)>Math.abs(dx);a.ix=s?.5:(dx>0?1:0);a.iy=s?(dy>0?1:0):.5;b.ix=s?.5:(dx>0?0:1);b.iy=s?(dy>0?0:1):.5;treme(5);batida([...m,40,40],F0,.8);
  for(const[c,v]of[[a,p],[b,q]]){F.q({tipo:11,r:[v[0],v[1]-v[3]*.16,v[2]*1.5,v[3]*1.35],f:.85,dur:1350,so:2,d:[1]});F.p({r:[v[0],v[1]+v[3]*.1,v[2],v[3]*.7],n:190,tipo:1,vel:230,abre:.55,grav:-90,dur:1400,jan:950,tam:4.6,cor:F0,f:1.5});F.p({r:[v[0],v[1],v[2],v[3]*.8],n:70,tipo:2,vel:130,abre:.9,grav:-46,dur:1700,jan:1000,tam:6,cor:F0,f:1});F.p({r:[v[0],v[1]-v[3]*.2,v[2]*.7,30],n:16,tipo:6,vel:80,abre:.4,grav:-40,dur:1700,jan:900,tam:v[2]*.32,cor:[.13,.11,.12],f:.5})}
  await F.anima(1150,x=>{a.queima=b.queima=x+.001;a.brilho=b.brilho=.35*(1-x)});F.tira(a);F.tira(b)}

/* 5. líder secreto: a carta vira de costas, some numa névoa escura e o selo dourado tranca no espaço do líder */
async function lider(de,slot,o,lado,pronto){const d=prende(V(slot)),c0=lado?[1,.36,.36]:[.62,.5,1];const im=await F.tex(o?o.s:null),v=o?V(de):[innerWidth*1.08,innerHeight*.5+S(),150,200],c=F.carta({r:v,im,gy:o?0:Math.PI,raio:8,cor:OURO,foco:.3});if(o)some(de.closest(".dch")||de);
  if(o)await F.anima(420,x=>{c.gy=Math.PI*io(x);c.z=Math.sin(x*Math.PI)*160;c.luz=L(-1,2,x)});
  F.p({r:[0,0,30,30],n:60,tipo:6,trilha:[v[0],v[1],d[0],d[1]],arco:60,jan:520,vel:40,dur:1000,tam:46,cor:[.13,.09,.19],f:.6});rastro(v,d,c0,520,60,.55);const r0=c.r.slice(),tw=Math.min(d[3]*.8,d[2]*.8);
  await F.anima(560,x=>{prende(V(slot)).forEach((z,i)=>d[i]=z);const e=io(x),p=curva(v,d,60,x);c.r=[p[0],p[1],L(r0[2],tw*.72,e),L(r0[3],tw,e)];c.gz=e*Math.PI*2*(lado?-1:1);c.z=Math.sin(x*Math.PI)*120});
  pronto&&pronto();F.anima(180,x=>{c.alfa=1-x}).then(()=>F.tira(c));const S=Math.min(d[3]*1.9,d[2]*1.1);F.q({tipo:8,r:[d[0],d[1],S,S],cor:OURO,f:1,dur:1000,d:[2],so:2});F.q({tipo:6,r:[d[0],d[1],d[2]*1.25,d[3]*1.9],cor:[.12,.08,.18],f:.75,dur:1500,d:[1.2]});batida(d,OURO,.42);contorno({isConnected:false,getBoundingClientRect:()=>({left:d[0]-d[2]/2,top:d[1]-d[3]/2-S(),width:d[2],height:d[3]}),raio:4},OURO,{f:1,dur:900});await F.espera(700)}

/* 6. banimento. Versão 1, Corte: a lâmina atravessa e a carta estilhaça. Versão 2, Vazio: a carta é esmagada num buraco negro */
/* o personagem pode estar na parte rolada da grade: a carta sai da borda visivel */
function daGrade(e){const v=V(e),g=e.closest(".dgrid");if(g){const q=g.getBoundingClientRect();v[1]=Math.max(q.top+S(),Math.min(q.bottom+S(),v[1]))}v[1]=S()+Math.max(0,Math.min(innerHeight,v[1]-S()));return v}
/* no celular em pe a coluna do rival fica fora da tela: a carta aparece no centro e sai pela borda */
const fora=v=>v[1]-S()<-v[3]/2||v[1]-S()>innerHeight+v[3]*.2,prende=v=>{v[1]=S()+Math.max(-v[3]/2,Math.min(innerHeight+v[3]/2,v[1]-S()));return v};
async function ban(de,slot,o,vs=1,pronto){const v=daGrade(de),d=slot?V(slot):null,[ia,ib]=await Promise.all([F.tex(o.f),F.tex(o.s)]),H=Math.min(innerHeight*.42,330),w=H*.75,p=[Math.max(w*.7,Math.min(innerWidth-w*.7,v[0])),S()+Math.max(H*.62,Math.min(innerHeight-H*.6,v[1]-S())),w,H],c=F.carta({r:v,im:ia,im2:ib,raio:6,cor:VERM,so:5,ix:.5,iy:.45,forca:760,peso:760,foco:.2});
  const es=F.q({tipo:10,r:[innerWidth/2,innerHeight/2,innerWidth,innerHeight],cor:[.03,0,.012],f:0,t:0,so:0});es.t=.5;F.anima(200,x=>{es.f=x*.5});
  await F.anima(230,x=>{const e=so(x);c.r=VL(v,p,e);c.mix=e;c.raio=L(6,14,e);c.z=e*60;c.gz=(1-e)*-.12;c.gy=(1-e)*.6});
  if(vs==1){F.q({tipo:2,r:[p[0],p[1],H*1.75,H*.30],giro:-.78,cor:VERM,f:1.6,dur:330,so:2});F.q({tipo:2,r:[p[0],p[1],H*1.75,H*.30],giro:.78,cor:VERM,f:1.6,dur:330,at:130,so:2});F.anima(170,x=>{c.racha=x*.8;c.tinta=x*.30},60);await F.espera(270);treme(9);batida(p,VERM,1.05);F.p({r:[p[0],p[1],w,H],n:60,tipo:5,vel:560,grav:700,dur:1100,tam:4,cor:[1,.5,.5],f:.9});
    F.anima(1000,x=>{c.quebra=x*1.7+.001}).then(()=>F.tira(c))}
  else{const N=[.72,.12,1];F.q({tipo:14,r:[p[0],p[1],H*2.1,H*2.1],cor:N,f:1.2,dur:640,so:0});F.p({r:[p[0],p[1],H*2,H*2],n:260,tipo:4,alvo:[p[0],p[1]],dur:620,jan:330,tam:2.6,cor:N,f:1.4});F.q({tipo:5,r:[p[0],p[1],H*1.6,150],giro:.5,cor:N,f:1,dur:620,so:2});
    await F.anima(560,x=>{const e=en(x);c.r=[p[0]+Math.sin(x*60)*3*x,p[1],w*(1-e*.97),H*(1-e*.97)];c.gz=e*7;c.gy=e*2.2;c.tinta=x*.8;c.claro=1-x*.5;c.brilho=e*.6});F.tira(c);treme(10);batida(p,VERM,1.15);F.q({tipo:13,r:[innerWidth/2,innerHeight/2,innerWidth,innerHeight],f:.18,dur:160,so:2})}
  F.anima(420,x=>{es.f=.5*(1-x)},160).then(()=>F.tiraQ(es));
  if(d){rastro(p,d,VERM,430,40,.9);await F.espera(430);pronto&&pronto();const k=F.carta({r:d.slice(),im:ia,raio:raio(slot),cor:VERM,so:6});batida(d,VERM,.32);contorno(slot,VERM,{f:1.2,dur:620});F.q({tipo:2,r:[d[0],d[1],d[2]*2.1,d[2]*.42],giro:-.78,cor:VERM,f:1.4,dur:360,at:90,so:2});F.anima(330,x=>{k.r=[d[0],d[1],d[2]*(1+.7*(1-so(x))),d[3]*(1+.7*(1-so(x)))];k.cinza=x;k.brilho=(1-x)*.9;k.alfa=x>.75?(1-x)*4:1}).then(()=>F.tira(k))}else pronto&&pronto();
  await F.espera(520)}

/* 7. banimentos revelados: a carta cai de costas, vira no impacto e a faixa vermelha chicoteia por cima */
function faixaIm(e){const f=e.querySelector(".brFx");const r=f?f.getBoundingClientRect():null;const c=document.createElement("canvas");c.width=1024;c.height=170;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,"#d8344c");g.addColorStop(.12,"#b51230");g.addColorStop(.88,"#8d0a24");g.addColorStop(1,"#d8344c");x.fillStyle=g;x.fillRect(0,0,1024,170);x.fillStyle="#ffffff22";x.fillRect(0,9,1024,3);x.fillRect(0,158,1024,3);x.fillStyle="#fff";x.font="900 86px Inter,system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";try{x.letterSpacing="12px"}catch(e){}x.fillText("BANIDO",545,92);
  x.strokeStyle="#f5c26b";x.fillStyle="#2a0a0e";x.lineWidth=7;x.beginPath();x.arc(268,86,48,0,7);x.fill();x.stroke();x.lineWidth=9;x.beginPath();x.arc(268,76,17,Math.PI,0);x.stroke();x.fillStyle="#f5c26b";x.fillRect(243,78,50,34);return F.sobe(c,1024,170,"faixa",1)}
async function banReveal(cards,o,forte){const fa=faixaIm(cards[0]),im=await Promise.all(o.map(x=>F.tex(x.s)));some(...cards);
  await Promise.all(cards.map(async(e,i)=>{await F.espera(1+i*(forte?620:400));const b=e.querySelector(".bimg")||e,v=V(b),c=F.carta({r:v.slice(),im:im[i],gy:Math.PI,raio:raio(e)||8,cor:VERM,so:i,foco:foco(b),alfa:0}),y0=v[1]-innerHeight*.5;
    await F.anima(300,x=>{const q=en(x);c.alfa=Math.min(1,x*4);c.r[1]=L(y0,v[1],q);c.z=(1-q)*330;c.gx=(1-q)*-.9;c.gz=(1-q)*(i%2?.3:-.3)});batida([v[0],v[1]+v[3]*.46,v[2],10],[.9,.5,.5],.5);treme(4,180);
    await F.anima(300,x=>{c.gy=Math.PI*(1-io(x));c.z=Math.sin(x*Math.PI)*170;c.brilho=ga1(x-.6,.2)*.25;c.luz=L(-1,2,x)});await F.espera(110);
    const bw=v[2]*1.42,f=F.carta({r:[v[0],v[1],bw,bw*.166],im:fa,raio:0,so:i+.5,verso:0,gz:-.36,alfa:0,foco:.5});F.q({tipo:2,r:[v[0],v[1],v[2]*2,v[2]*.24],giro:-.36,cor:VERM,f:1.2,dur:300,so:2});
    await F.anima(190,x=>{const q=so(x);f.alfa=Math.min(1,x*3);f.r[0]=v[0]+(1-q)*v[2]*1.7;f.r[1]=v[1]-(1-q)*v[2]*.64;f.z=(1-q)*180+4;f.dobra=(1-q)*.5;f.gx=(1-q)*1.6});
    batida(v,VERM,forte?.95:.6);treme(forte?9:5,200);c.ix=.5;c.iy=.5;F.anima(260,x=>{c.racha=x*.7;c.cinza=x;c.claro=1-x*.35;c.brilho=(1-x)*.22});
    if(forte)F.q({tipo:5,r:[v[0],v[1],v[3]*1.6,170],giro:1.2,cor:VERM,f:1.2,dur:420,so:2});await F.anima(170,x=>{f.z=4+Math.sin(x*Math.PI)*18});await F.espera(130);mostra(e);await F.anima(200,x=>{c.alfa=f.alfa=1-x});F.tira(c);F.tira(f)}))}

/* 8. escolha. Versão 1, Salto: a carta sai da grade com o rastro da energia dela e entra no espaço. Versão 2, Invocação: aparece grande no centro antes */
async function pick(de,slot,o,lado,vs=1,pronto){const v=daGrade(de),d=V(slot),sl=imSlot(slot,o),dl=prende(V(sl.e));if(fora(d)){vs=2;prende(d)}const mira=()=>{const q=V(slot);(vs==2?prende(q):q).forEach((z,i)=>d[i]=z);prende(V(sl.e)).forEach((z,i)=>dl[i]=z)};const [ia,ib,is]=await Promise.all([F.tex(o.f),F.tex(sl.u),F.tex(o.s)]),co=await cor(o.s),c=F.carta({r:v,im:ia,im2:ib,raio:6,cor:co,so:5,foco:sl.e===slot?foco(slot):.5}),r1=raio(slot)||4;
  F.q({tipo:0,r:[v[0],v[1],v[2]*3,v[2]*3],cor:co,f:1.4,dur:300,d:[1]});
  if(vs==1){await F.anima(130,x=>{c.r=[v[0],v[1]-x*10,v[2]*(1+x*.35),v[3]*(1+x*.35)];c.brilho=x*.35;c.z=x*40});const a=c.r.slice();rastro(a,dl,co,400,90);const h=F.q({tipo:9,r:[a[0],a[1],10,60],cor:co,f:1.1,t:.5,d:[1],so:0});
    await F.anima(420,x=>{mira();const e=io(x),p=curva(a,dl,90,x),q=curva(a,dl,90,Math.max(0,x-.05));c.r=[p[0],p[1],L(a[2],dl[2],e),L(a[3],dl[3],e)];c.mix=sm1(.25,.8,x);c.gy=Math.sin(x*Math.PI)*(lado?-1:1)*.9;c.gz=Math.sin(x*Math.PI)*(lado?.35:-.35);c.z=40+Math.sin(x*Math.PI)*120;c.raio=L(6,r1,e);const an=Math.atan2(p[1]-q[1],p[0]-q[0]),lg=Math.min(320,Math.hypot(p[0]-a[0],p[1]-a[1]));h.r=[p[0]-Math.cos(an)*lg/2,p[1]-Math.sin(an)*lg/2,lg,Math.max(40,c.r[3]*.8)];h.giro=an;h.f=1.1*Math.sin(x*Math.PI)});F.tiraQ(h)}
  else{const H=Math.min(innerHeight*.62,480,innerWidth*.98),w=H*.75,p=[innerWidth/2,innerHeight*.47+S(),w,H];c.im2=is;c.tex2=is.i;c.asp2=is.a;c.foco=.2;const es=F.q({tipo:10,r:[innerWidth/2,innerHeight/2,innerWidth,innerHeight],cor:[.012,.01,.02],f:0,so:0});es.t=.5;F.anima(200,x=>{es.f=x*.72});F.q({tipo:12,r:[p[0],p[1],innerWidth*1.1,innerWidth*1.1],cor:co,f:.8,dur:1150,so:0});F.q({tipo:4,r:[p[0],p[1],w*2.1,innerHeight*1.15],cor:co,f:.75,dur:1100,so:0});
    await F.anima(330,x=>{const e=volta(x);c.r=VL(v,p,e);c.mix=sm1(0,.5,x);c.gy=(1-io(x))*Math.PI*(lado?-1:1)*.95;c.raio=L(6,16,Math.min(1,e));c.brilho=(1-x)*.8;c.z=Math.sin(x*Math.PI)*120});batida(p,co,1.4);treme(6);contorno2(p,16,co);
    await F.anima(520,x=>{c.gy=Math.sin(x*Math.PI)*.16*(lado?1:-1);c.gx=Math.sin(x*Math.PI)*-.05;c.luz=L(-1,1.9,x);c.r[2]=w*(1+x*.03);c.r[3]=H*(1+x*.03)});c.tex=is.i;c.asp=is.a;c.mix=0;c.tex2=ib.i;c.asp2=ib.a;const a=c.r.slice(),f0=c.foco,f1=sl.e===slot?foco(slot):.5;mira();rastro(a,dl,co,300,30);F.anima(300,x=>{es.f=.72*(1-x)}).then(()=>F.tiraQ(es));
    await F.anima(330,x=>{mira();const e=io(x),q=curva(a,dl,30,x);c.r=[q[0],q[1],L(a[2],dl[2],e),L(a[3],dl[3],e)];c.mix=sm1(.4,.95,x);c.foco=L(f0,f1,e);c.gy=Math.sin(x*Math.PI)*(lado?-1:1)*.8;c.raio=L(16,r1,e)})}
  /* chegada: o espaço acende na cor do personagem */
  pronto&&pronto();const im=lado?-1:1;batida([dl[0],dl[1],dl[2],dl[3]],co,.55);treme(4,160);contorno(slot,co,{f:1.25,dur:900});F.q({tipo:7,r:[d[0],d[1],d[2]*2.6,d[3]*.9],cor:co,f:1,dur:520,so:2});F.p({r:[d[0]+im*d[2]*.5,d[1],6,d[3]*.8],n:110,ang:lado?Math.PI:0,abre:.42,vel:820,grav:200,dur:760,tam:2.4,cor:co,f:1.3});F.p({r:[d[0],d[1]+d[3]*.45,d[2],6],n:50,tipo:1,vel:120,abre:.3,grav:-50,dur:1200,jan:350,tam:4,cor:co,f:1.1});
  await F.anima(300,x=>{c.brilho=(1-x)*.95;c.luz=L(-1,3,x);const k=1+.07*Math.sin(x*Math.PI);c.r=[dl[0],dl[1],dl[2]*k,dl[3]*k];c.alfa=x>.7?(1-x)/.3:1});F.tira(c)}
const sm1=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)};
function contorno2(p,r,c){F.q({tipo:3,r:[p[0],p[1],p[2]+28,p[3]+28],cor:c,f:1.1,dur:600,d:[r,14],so:2})}

/* 9. ban final: os dois lacres quebram e o líder aparece */
async function revelaLider(slot,o,lado){const s=imSlot(slot,o),v=V(slot),co=await cor(o.s),im=await F.tex(s.u),k=document.createElement("canvas");k.width=512;k.height=190;const x=k.getContext("2d"),g=x.createLinearGradient(0,0,512,190);g.addColorStop(0,"#15101c");g.addColorStop(1,"#2a1f33");x.fillStyle=g;x.fillRect(0,0,512,190);x.fillStyle="#f5c26b";x.font="900 italic 130px Inter,system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("?",256,100);
  const q=F.sobe(k,512,190,"lacre",1),c=F.carta({r:v.slice(),im:q,raio:raio(slot),cor:OURO,so:4,verso:0,forca:560,peso:520});F.q({tipo:8,r:[v[0],v[1],v[3]*1.9,v[3]*1.9],cor:OURO,f:1,dur:760,d:[5],so:2});
  await F.anima(430,x=>{c.racha=x*1.1;c.brilho=x*x*.5;c.r[0]=v[0]+Math.sin(x*70)*3*x});batida(v,OURO,.8);treme(6);F.anima(900,x=>{c.quebra=x*1.6+.001}).then(()=>F.tira(c));F.q({tipo:4,r:[v[0],v[1],v[2]*.9,v[3]*4.2],cor:OURO,f:.9,dur:900,so:2});contorno(slot,co,{f:1.3,dur:1100});F.p({r:[v[0],v[1]+v[3]*.4,v[2],10],n:90,tipo:1,vel:170,abre:.35,grav:-60,dur:1500,jan:500,tam:4,cor:OURO,f:1.3});await F.espera(650)}
/* líder que caiu: o espaço dele estilhaça */
async function liderCai(slot,o){const v=V(slot),s=imSlot(slot,o),im=await F.tex(s.u),c=F.carta({r:v.slice(),im,raio:raio(slot),cor:VERM,so:4,verso:0,forca:640,peso:760,foco:foco(slot)});some(slot);await F.anima(280,x=>{c.racha=x;c.tinta=x;c.brilho=x*.3});batida(v,VERM,.8);treme(9);F.p({r:v,n:60,tipo:5,vel:420,grav:640,dur:1100,tam:4.5,cor:OURO,f:1});await F.anima(950,x=>{c.quebra=x*1.7+.001});F.tira(c)}
/* novo líder: sai do espaço de escolha e sobe para o de líder com a coroa de luz */
async function novoLider(de,slot,o,lado,pronto){const v=V(de),d=V(slot),s=imSlot(slot,o),im=await F.tex(s.u),c=F.carta({r:v.slice(),im,raio:raio(slot),cor:OURO,so:5,verso:0,foco:foco(de)});contorno(de,OURO,{f:1,dur:600});await F.anima(260,x=>{c.z=x*70;c.brilho=x*.25});rastro(v,d,OURO,520,0);const lx=lado?-1:1;
  await F.anima(560,x=>{const e=io(x);c.r=[L(v[0],d[0],e)+Math.sin(x*Math.PI)*60*lx,L(v[1],d[1],e),L(v[2],d[2],e),L(v[3],d[3],e)];c.gy=Math.sin(x*Math.PI)*.6*lx;c.z=70+Math.sin(x*Math.PI)*70;c.luz=L(-1,2.4,x)});pronto&&pronto();batida(d,OURO,.8);treme(6);F.q({tipo:8,r:[d[0],d[1],d[3]*2.1,d[3]*2.1],cor:OURO,f:1.1,dur:1100,d:[2],so:2});F.q({tipo:4,r:[d[0],d[1],d[2]*.9,d[3]*4.4],cor:OURO,f:1,dur:1000,so:2});contorno(slot,OURO,{f:1.3,dur:1000});await F.anima(280,x=>{c.brilho=(1-x)*.8;c.alfa=x>.6?(1-x)/.4:1});F.tira(c);await F.espera(450)}
return{V,cor,some,mostra,vazio,titulo,escolhe,vez,votos,sorteio,preSobe,chega,vira,queima,lider,ban,banReveal,pick,revelaLider,liderCai,novoLider,batida,contorno,contorno2,rastro,treme,VERM,OURO,FRIO,io,so,L}}

const semF=K=>Math.min(innerWidth,innerHeight)<560?K.map(({filter,...k})=>k):K;
/* as duas telas finais: Times definidos e a apresentação do narrador. O fundo é WebGPU (campo da partida partido ao meio pela energia dos dois times) */
const FUNDO=/*wgsl*/`
struct G{tela:vec4f,a:vec4f,b:vec4f,k:vec4f,m:vec4f};
@group(0) @binding(0) var<uniform> U:G;@group(0) @binding(1) var im:texture_2d<f32>;@group(0) @binding(2) var ru:texture_2d<f32>;@group(0) @binding(3) var sl:sampler;@group(0) @binding(4) var sr:sampler;
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn v(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,0.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}fn sm(a:f32,b:f32,x:f32)->f32{let k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}fn ga(x:f32,s:f32)->f32{return exp(-x*x/(s*s));}
fn nz(u:vec2f)->vec4f{return textureSampleLevel(ru,sr,u,0.);}fn fb(u:vec2f)->f32{return nz(u).r*.55+nz(u*2.13+.3).g*.28+nz(u*4.7+.7).b*.17;}
fn h1(n:f32)->f32{return fract(sin(n*127.1+311.7)*43758.5453);}
/* k: x posicao da divisa (0..1), y força da energia, z foco no personagem (0..1), w clarao   m: x vertical?, y lado do foco, z zoom, w altura do foco */
@fragment fn f(f:F)->@location(0) vec4f{let t=U.tela.w;let as_=U.tela.x/U.tela.y;let p=(f.u-.5)*vec2f(as_,1.);let ve=U.m.x;
 let eixo=mix(p.x/as_+p.y*.22/as_*1.,p.y+p.x*.16,ve);let al=mix(p.y,p.x,ve);let D=eixo-(U.k.x-.5);
 let on=fb(vec2f(al*.55,t*.05))-.5;let on2=nz(vec2f(al*1.9,t*.22)).g-.5;let j=D+on*.075+on2*.022;let lado=sm(-.004,.004,j);
 // campo da partida, cada metade puxada para um lado
 let ia=1.5;let z=U.m.z;var c2=vec2f(p.x/as_,p.y)/z;if(as_>ia){c2.y*=ia/as_;}else{c2.x*=as_/ia;}
 let des=mix(vec2f(-.018,.006),vec2f(.018,-.006),lado)*(1.+.4*sin(t*.25));let on3=(nz(p*.35+t*.02).rg-.5)*.010;let ca=textureSampleLevel(im,sl,clamp(c2+.5+des+on3,vec2f(0.),vec2f(1.)),0.).rgb;
 let co=mix(U.a.rgb,U.b.rgb,lado);let lu=dot(ca,vec3f(.3,.59,.11));var c=mix(ca,vec3f(lu),.55)*.30;c+=co*(lu*lu*.55+.035);
 // nevoa e poeira
 let n=fb(p*vec2f(.42,.62)+vec2f(t*.02*(1.-2.*lado),-t*.015));c+=co*pow(sat(n*1.35-.35),2.)*.34;
 // energia subindo dos dois lados da divisa
 let d=abs(j);let E=U.k.y;let fl=nz(vec2f(al*.9-t*.10,d*1.3-t*.55)).r;let f2=nz(vec2f(al*2.6+t*.2,d*2.2-t*.9)).g;let ch=sat(1.-d*(3.4-1.8*fl)-(1.-f2)*.55);
 c+=co*pow(ch,2.2)*1.35*E;c+=co*ga(d,.16)*.34*E;let nu=ga(d,.0052+.004*f2);c+=(vec3f(1.)*1.4+co*1.6)*nu*E+co*ga(d,.022)*1.3*E;
 let ri=pow(sat(1.-abs(nz(vec2f(al*1.4+floor(t*11.)*.37,d*2.6)).b-.5)*22.),2.)*ga(d,.10);c+=(co+.6)*ri*E*1.1;
 // foco no personagem: raios saindo de tras dele
 let fo=vec2f(U.m.y*as_*mix(.20,0.,ve),U.m.w);let q=p-fo;let a=atan2(q.y,q.x)/6.2831853;let R=length(q);let r1=nz(vec2f(a*4.,t*.03)).r;let r2=nz(vec2f(a*11.,-t*.05)).g;let ra=pow(sat(r1*.8+r2*.55-.38),1.7);let lf=select(U.b.rgb,U.a.rgb,U.m.y<=0.);
 c+=lf*ra*sm(1.05,.05,R)*1.15*U.k.z;c+=lf*ga(R,.42)*.42*U.k.z;let li=nz(vec2f(p.y*3.1+r1*.02,p.x*.10-t*.9*sign(U.m.y+.001))).b;c+=lf*pow(li,7.)*2.2*U.k.z*sm(.12,.5,abs(q.y));
 // faiscas de fundo
 for(var i=0;i<26;i++){let k=f32(i);let s=h1(k+3.);let y=fract(h1(k)+t*(.03+.05*s));let x=h1(k+9.)+sin(t*.6+k)*.012;let e=length((f.u-vec2f(x,1.-y))*vec2f(as_,1.));c+=mix(U.a.rgb,U.b.rgb,step(.5,x))*ga(e,.0022+.002*s)*2.4*sm(0.,.2,y)*sm(1.,.6,y)*(.5+.5*sin(t*3.+k));}
 c*=1.-.62*sm(.35,1.05,length((f.u-.5)*vec2f(1.15,1.05))*1.42);c+=vec3f(1.)*U.k.w+co*U.k.w*.5;
 let m=max(c.r,max(c.g,c.b));if(m>1.){c=mix(c/m,vec3f(1.),(m-1.)/(m+1.6));}c+=(fract(sin(dot(f.q.xy,vec2f(12.9898,78.233)))*43758.5453)-.5)/128.;return vec4f(c,1.);}
`;
/* se a placa demorar a preparar o cenário, entra o fundo parado: a tela não fica preta esperando */
async function fundoVS(cv,F,campo){const pai=cv.parentNode;if(pai)pai.style.background='linear-gradient(#0008,#0008),url("'+campo+'") center/cover';if(!F.device)return fundoSimples(cv,campo);cv.style.visibility="hidden";const g=fundoPlaca(cv,F,campo);const r=await Promise.race([g,new Promise(k=>setTimeout(k,1200))]);if(r){const mostra=()=>{cv.style.visibility=""};if(F.manual)mostra();else requestAnimationFrame(()=>requestAnimationFrame(()=>F.device.queue.onSubmittedWorkDone().then(mostra,mostra)));return r}g.then(o=>o.fim(),()=>{});return fundoSimples(cv,campo)}
async function fundoPlaca(cv,F,campo){const d=F.device,ctx=cv.getContext("webgpu"),TU=GPUTextureUsage;ctx.configure({device:d,format:F.fmt,alphaMode:"opaque"});const m=d.createShaderModule({code:FUNDO}),i=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(i.length)throw Error(i[0].lineNum+" "+i[0].message);
 const pl=await d.createRenderPipelineAsync({layout:"auto",vertex:{module:m,entryPoint:"v"},fragment:{module:m,entryPoint:"f",targets:[{format:F.fmt}]}}),ub=d.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),im=new Image;im.src=campo;await im.decode().catch(()=>{});const b=await createImageBitmap(im,{resizeWidth:1280,resizeHeight:854,resizeQuality:"high"}),T=d.createTexture({size:[1280,854],format:"rgba8unorm",usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT});d.queue.copyExternalImageToTexture({source:b},{texture:T},[1280,854]);
 const sl=d.createSampler({magFilter:"linear",minFilter:"linear"}),sr=d.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear"}),bg=d.createBindGroup({layout:pl.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ub}},{binding:1,resource:T.createView()},{binding:2,resource:F.ruido.createView()},{binding:3,resource:sl},{binding:4,resource:sr}]});
 const o={a:[.3,.5,1],b:[1,.3,.3],div:.5,ener:0,foco:0,clarao:0,lado:-1,zoom:1.06,alt:0,vivo:true,dx:0,mede(){const r=Math.min(devicePixelRatio||1,1.25)*F.escala;cv.width=Math.max(2,Math.min(1920,innerWidth*r|0));cv.height=Math.max(2,cv.width*innerHeight/innerWidth|0)},
  desenha(t,alvo){const D=new Float32Array(20);D.set([cv.width,cv.height,0,t,...o.a,0,...o.b,0,o.div,o.ener,o.foco,o.clarao,innerHeight>innerWidth?1:0,o.lado,o.zoom,o.alt]);d.queue.writeBuffer(ub,0,D);const e=d.createCommandEncoder(),p=e.beginRenderPass({colorAttachments:[{view:alvo||ctx.getCurrentTexture().createView(),loadOp:"clear",storeOp:"store"}]});p.setPipeline(pl);p.setBindGroup(0,bg);p.draw(3);p.end();d.queue.submit([e.finish()])},
  fim(){if(!o.vivo)return;o.vivo=false;T.destroy();ub.destroy()}};o.mede();if(!F.manual){const l=t=>{if(!o.vivo)return;if(!cv.isConnected){o.fim();return}if(!document.hidden)o.desenha(t/1000);requestAnimationFrame(l)};requestAnimationFrame(l)}return o}
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const css3=c=>"rgb("+c.map(v=>Math.round(v*255)).join(",")+")";
const COROA="<svg viewBox='0 0 24 16' aria-hidden='true'><path d='M1 3l5.2 4.6L12 1l5.8 6.6L23 3l-2.4 12H3.4z' fill='currentColor'/></svg>";

/* ---------- Times definidos ----------
   d={campo:{n,d,u},times:[{nome,chip,lider,ativos:[...]}],vs,ann}  cada personagem: {k,n,s} */
async function telaTimes(raiz,F,X,d){const w=el("div","cf"),cv=el("canvas","cfbg");w.append(cv);const cs=await Promise.all(d.times.map(t=>X.cor((t.lider||t.ativos[0]).s)));
 const P=d.times.map((t,s)=>{const g=el("div","cfs s"+s),L=[t.lider&&Object.assign({ld:1},t.lider),...t.ativos].filter(Boolean),fx=L.map((c,i)=>{const e=el("button","cfp"+(c.ld?" ld":""),"<i class='cfi'><img src='"+c.s+"' alt=''></i><i class='cfg'></i>"+(c.bo||"")+(c.selo||"")+(c.ld?"<em>"+COROA+(d.ann?"Líder anulado":"Líder")+"</em>":"")+"<b>"+c.n+"</b>");e.type="button";e.title=c.n;e.dataset.k=c.k;if(d.toca)d.toca(e,c);return e});(s?[...fx.slice(1),fx[0]]:fx).forEach(e=>g.append(e));g.style.setProperty("--n",L.length);return{g,fx,L}});
 const nm=d.times.map((t,s)=>el("div","cfn s"+s,(t.chip||"")+"<span>"+t.nome+"</span>")),vs=el("div","cfv","<svg viewBox='0 0 120 120'><circle cx='60' cy='60' r='54'/><circle class='an' cx='60' cy='60' r='54' pathLength='100'/></svg><img src='"+d.vs+"' alt='VS'><span id='dtm'>"+(d.t??20)+"</span>");
 const pe=el("div","cfpe"),ca=el("div","cfc","<i style='background-image:url("+d.campo.u+")'></i><div><small>Campo de batalha</small><b>"+d.campo.n+"</b><p>"+d.campo.d+"</p></div>"),bt=el("div","cfb"),b1=el("button","dgo","Iniciar batalha"),b2=el("button","dlink","Refazer draft");bt.append(...(d.bts||[b1,b2]));pe.append(ca,bt);
 const tt=el("div","cft","Times definidos");w.append(tt,P[0].g,P[1].g,nm[0],nm[1],vs,pe);w.style.opacity=0;raiz.append(w);X.some(...P[0].fx,...P[1].fx,nm[0],nm[1],vs,pe,tt);
 const bg=await fundoVS(cv,F,d.campo.u);if(!w.isConnected){bg.fim();return new Promise(()=>{})}bg.a=cs[0];bg.b=cs[1];w.fundo=bg;w.b1=b1;w.b2=b2;window.FUNDO_=bg;const deita=innerWidth>innerHeight;
 F.anima(260,x=>{w.style.opacity=x}).then(()=>{[...raiz.children].forEach(e=>e!==w&&e.remove())});F.anima(700,x=>{bg.ener=x*.35;bg.zoom=1.22-.10*X.so(x)});
 const entra=async(e,c,s,i)=>{const co=await X.cor(c.s);e.style.setProperty("--c",css3(co));const v=X.V(e);X.mostra(e);const dx=deita?0:(s?1:-1)*innerWidth*.6,dy=deita?(i%2?1:-1)*innerHeight*.9:0;e.animate(semF([{transform:`translate(${dx}px,${dy}px)`,filter:"brightness(3)"},{transform:"none",filter:"brightness(1.9)",offset:.62},{transform:deita?`translateY(${(i%2?-1:1)*7}px)`:"none",filter:"brightness(1.3)",offset:.78},{transform:"none",filter:"brightness(1)"}]),{duration:520,easing:"cubic-bezier(.2,.8,.3,1)"});
  await F.espera(300);F.q({tipo:1,r:[v[0],v[1],v[3]*1.3,v[3]*1.3],cor:co,f:.6,dur:460,so:2});F.p({r:[v[0],v[1]+(deita?(i%2?-1:1)*v[3]*.45:0),v[2]*.9,deita?10:v[3]*.8],n:90,ang:deita?(i%2?Math.PI/2:-Math.PI/2):(s?Math.PI:0),abre:.9,vel:620,grav:260,dur:800,tam:2.5,cor:co,f:1.2});X.treme(3,140)};
 await F.espera(260);X.mostra(tt);tt.animate([{opacity:0,letterSpacing:".5em"},{opacity:1,letterSpacing:".08em"}],{duration:420,easing:"ease-out"});
 for(let i=1;i<Math.max(P[0].fx.length,P[1].fx.length);i++){for(const s of[0,1])if(P[s].fx[i])entra(P[s].fx[i],P[s].L[i],s,i);await F.espera(230)}
 /* os líderes entram por último, com a coroa acendendo */
 await F.espera(330);for(const s of[0,1]){const e=P[s].fx[0],c=P[s].L[0];if(!c||!c.ld)continue;entra(e,c,s,s).then(()=>{const v=X.V(e);X.batida([v[0],v[1],v[2],v[3]],X.OURO,.9);F.q({tipo:4,r:[v[0],innerHeight*.5,v[2]*1.4,innerHeight*1.1],cor:X.OURO,f:.8,dur:900,so:2});const m=e.querySelector("em").getBoundingClientRect();F.p({r:[m.left+m.width/2,m.top+m.height/2,m.width,m.height],n:60,tipo:3,vel:110,dur:1500,tam:4,cor:X.OURO,f:1.4});F.q({tipo:12,r:[m.left+m.width/2,m.top+m.height/2,260,260],cor:X.OURO,f:1,dur:1100,so:2})})}
 await F.espera(560);X.mostra(...nm);nm.forEach((e,s)=>e.animate([{opacity:0,transform:`translateX(${s?80:-80}px)`},{opacity:1,transform:"none"}],{duration:360,easing:"cubic-bezier(.2,.9,.3,1)"}));await F.espera(160);
 /* o VS racha a tela no meio */
 X.mostra(vs);const v=X.V(vs);vs.animate([{transform:"translate(-50%,-50%) scale(3.4)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.6},{transform:"translate(-50%,-50%) scale(1.1)",offset:.75},{transform:"translate(-50%,-50%)"}],{duration:460,easing:"ease-in"});await F.espera(270);
 X.treme(12,360);const lo=Math.hypot(innerWidth,innerHeight);for(let i=0;i<3;i++)F.q({tipo:5,r:[v[0],v[1],lo*(deita?.72:.8),230],giro:deita?Math.PI/2+.21+(i-1)*.05:-.16+(i-1)*.06,cor:[cs[0],[.9,.9,1],cs[1]][i],f:1.2,dur:560+i*120,so:0});X.batida(v,cs[0],1.7);X.batida(v,cs[1],1.5);F.q({tipo:12,r:[v[0],v[1],lo*.8,lo*.8],cor:[1,.9,.8],f:.8,dur:900,so:0});F.anima(420,x=>{bg.clarao=(1-x)*(1-x)*.55;bg.ener=.35+.65*X.so(x)});
 X.mostra(pe);pe.animate([{opacity:0,transform:"translateY(40px)"},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.2,.9,.3,1)"});await F.espera(700);return w}

/* ---------- Apresentação do narrador ----------
   mesma ordem de hoje: meus 3, VS, os 3 do rival; cada fala do narrador segura o personagem na tela.
   fala(k) devolve uma promessa que termina quando o narrador acaba de dizer o nome. */
async function telaNarrador(raiz,F,X,d,fala){const w=el("div","nr"),cv=el("canvas","cfbg");w.append(cv);const deita=innerWidth>innerHeight;
 const fila=d.times.map((t,s)=>{const f=el("div","nrf s"+s,"<div class='nrh'>"+(t.chip||"")+"<span>"+t.nome+"</span></div><div class='nrr'></div>");w.append(f);return f}),pal=el("div","nrp"),gn=el("div","nrn"),vs=el("div","nrv","<img src='"+d.vs+"' alt='VS'>");w.append(gn,pal,vs);
 const mini=d.times.map((t,s)=>t.ativos.map(c=>{const e=el("div","nrm vcd in",""+(c.vim||"<div class='vim'><img src='"+c.s+"' alt=''></div>")+(c.selo||"")+"<b>"+c.n+"</b>");fila[s].querySelector(".nrr").append(e);return e}));w.style.opacity=0;raiz.append(w);X.some(vs,...mini.flat());fila.forEach(f=>f.style.opacity=0);
 const bg=await fundoVS(cv,F,d.campo.u);if(!w.isConnected){bg.fim();return new Promise(()=>{})}window.FUNDO_=bg;w.fundo=bg;bg.alt=deita?-.06:-.10;const lcor=await Promise.all(d.times.map(t=>X.cor((t.lider||t.ativos[0]).s)));bg.a=lcor[0];bg.b=lcor[1];const vai=(ms,o)=>{const a={};for(const k in o)a[k]=bg[k];return F.anima(ms,x=>{const e=X.io(x);for(const k in o)bg[k]=X.L(a[k],o[k],e)})};
 F.anima(500,x=>{w.style.opacity=x});
 const lado=async s=>{fila[s].style.opacity=1;fila[s].animate([{opacity:0,transform:`translateY(${s&&!deita?-30:30}px)`},{opacity:1,transform:"none"}],{duration:400});bg.lado=s?1:-1;vai(520,{div:s?-.12:1.12,ener:.9});
  for(let i=0;i<d.times[s].ativos.length;i++){const c=d.times[s].ativos[i],m=mini[s][i],co=await X.cor(c.s);bg[s?"b":"a"]=co;w.style.setProperty("--c",css3(co));const g=el("div","nrc vcd in s"+s,""+(c.vim||"<div class='vim'><img src='"+c.s+"' alt=''></div>")+(c.selo||""));pal.append(g);
   const pt=c.n.replace(/\s*\([^)]*\)\s*$/,"").split(" "),mt=pt.length>2?Math.ceil(pt.length/2):1;gn.className="nrn s"+s;gn.innerHTML="<b>"+pt.slice(0,mt).join(" ")+"</b>"+(pt.length>1?"<b>"+pt.slice(mt).join(" ")+"</b>":"");gn.classList.toggle("lg",c.n.length>18);
   const v=X.V(g),sg=s?-1:1;g.animate(semF([{transform:`perspective(1400px) translateX(${-sg*innerWidth*.55}px) rotateY(${sg*72}deg) scale(1.25)`,filter:"brightness(4)"},{transform:`perspective(1400px) translateX(${sg*14}px) rotateY(${-sg*9}deg) scale(1.03)`,filter:"brightness(1.5)",offset:.7},{transform:"perspective(1400px) rotateY(0)",filter:"brightness(1)"}]),{duration:520,easing:"cubic-bezier(.16,.8,.3,1)"});
   [...gn.children].forEach((b,j)=>b.animate(semF([{opacity:0,transform:`translateX(${sg*innerWidth*.35}px) skewX(-14deg)`,filter:"blur(10px)"},{opacity:1,transform:"none",filter:"blur(0)"}]),{duration:430,delay:90+j*80,easing:"cubic-bezier(.12,.9,.25,1)",fill:"backwards"}));
   F.q({tipo:9,r:[v[0]-sg*innerWidth*.22,v[1],innerWidth*.7,v[3]*.9],giro:s?Math.PI:0,cor:co,f:.9,dur:340,d:[1],so:0});F.anima(420,x=>{bg.foco=X.so(x);bg.clarao=Math.max(0,.22-Math.abs(x-.5)*.5)});await F.espera(250);
   X.batida(v,co,1.35);X.contorno2(v,12,co);F.p({r:[v[0]+sg*v[2]*.5,v[1],8,v[3]*.9],n:170,ang:s?Math.PI:0,abre:.5,vel:1100,grav:240,dur:900,tam:3,cor:co,f:1.3});F.p({r:[v[0],v[1]+v[3]*.5,v[2]*1.5,20],n:80,tipo:1,vel:230,abre:.35,grav:-70,dur:1700,jan:900,tam:4.6,cor:co,f:1.2});X.treme(7,220);w.animate([{transform:"translate(0,0)"},{transform:`translate(${sg*9}px,3px)`},{transform:`translate(${-sg*5}px,-2px)`},{transform:"none"}],{duration:240});
   g.animate([{transform:"perspective(1400px) rotateY(0) scale(1)"},{transform:`perspective(1400px) rotateY(${sg*5}deg) scale(1.035)`}],{duration:2600,delay:290,easing:"linear",fill:"forwards"});
   await Promise.all([fala(c.k),F.espera(850)]);
   /* vai para a fila do time */
   const a=X.V(g),b=X.V(m);gn.animate([{opacity:1},{opacity:0,transform:`translateX(${-sg*60}px)`}],{duration:220,fill:"forwards"});g.getAnimations().forEach(z=>z.cancel());g.animate([{transform:"none"},{transform:`translate(${b[0]-a[0]}px,${b[1]-a[1]}px) scale(${m.offsetWidth/g.offsetWidth})`}],{duration:300,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"});X.rastro(a,b,co,280,0,.6);F.anima(260,x=>{bg.foco=1-x*.7});await F.espera(290);X.mostra(m);g.remove();X.batida(b,co,.4);X.contorno(m.querySelector(".vim")||m,co,{f:.9,dur:700});await F.espera(110);gn.getAnimations().forEach(z=>z.cancel());gn.innerHTML=""}
  await vai(240,{foco:0})};
 await F.espera(350);await lado(0);
 X.mostra(vs);const p=X.V(vs),lo=Math.hypot(innerWidth,innerHeight);vai(260,{div:.5,ener:1.1});vs.animate([{transform:"translate(-50%,-50%) scale(5) rotate(-12deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.55},{transform:"translate(-50%,-50%) scale(1.14)",offset:.7},{transform:"translate(-50%,-50%)"}],{duration:480,easing:"ease-in"});await F.espera(265);X.treme(13,380);w.animate([[0,0],[-12,7],[10,-6],[-6,4],[3,-2],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:380});
 for(let i=0;i<4;i++)F.q({tipo:5,r:[p[0],p[1],lo*.95,260],giro:(deita?Math.PI/2+.21:-.16)+(i-1.5)*.16,cor:[lcor[0],[.9,.9,1],lcor[1],[1,.8,.5]][i],f:1.3,dur:620+i*90,so:0});X.batida(p,[1,.62,.3],2);F.q({tipo:12,r:[p[0],p[1],lo,lo],cor:[1,.8,.55],f:1,dur:1100,so:0});F.anima(420,x=>{bg.clarao=(1-x)*(1-x)*.7});await Promise.all([fala("vs"),F.espera(700)]);if(!deita||innerHeight<520)vs.animate([{transform:"translate(-50%,-50%)"},{transform:"translate(-50%,-50%) scale(.6)"}],{duration:300,fill:"forwards"});else vs.animate([{transform:"translate(-50%,-50%)"},{transform:"translate(-50%,-50%) translateY(26vh) scale(.62)"}],{duration:340,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"});
 await lado(1);
 /* os dois times frente a frente antes da luta */
 await F.espera(360);bg.a=lcor[0];bg.b=lcor[1];w.classList.add("fim");{const de=getComputedStyle(vs).transform;vs.getAnimations().forEach(z=>z.cancel());vs.animate([{transform:de},{transform:"translate(-50%,-50%) scale("+(deita?.8:.6)+")"}],{duration:420,easing:"cubic-bezier(.4,1.2,.4,1)",fill:"forwards"})}await vai(420,{div:.5,ener:1.25});const q=[innerWidth/2,innerHeight/2];X.treme(8,300);for(let i=0;i<3;i++)F.q({tipo:5,r:[...q,lo*.9,220],giro:(deita?Math.PI/2+.21:-.16)+(i-1)*.09,cor:[lcor[0],[1,.95,.9],lcor[1]][i],f:1.1,dur:700,so:0});mini.flat().forEach((m,i)=>{const e=m.querySelector(".vim")||m;X.contorno(e,lcor[i<mini[0].length?0:1],{f:1,dur:900})});await F.espera(850);return w}

/* cenário vivo do lobby: a mesma arte do jogo, com refletores, tochas, bandeiras, nuvens, torcida e folhas em movimento.
   Cada aba leva a câmera para um canto do cenário. Metade do custo de uma tela cheia comum. */
const LOB=/*wgsl*/`
struct G{t:vec4f,ca:vec4f,cb:vec4f,cor:vec4f,k:vec4f,m:vec4f};
@group(0) @binding(0) var<uniform> U:G;@group(0) @binding(1) var ia:texture_2d<f32>;@group(0) @binding(2) var ib:texture_2d<f32>;@group(0) @binding(3) var ru:texture_2d<f32>;@group(0) @binding(4) var sl:sampler;@group(0) @binding(5) var sr:sampler;
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn v(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,0.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}fn sm(a:f32,b:f32,x:f32)->f32{let k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}fn ga(x:f32,s:f32)->f32{return exp(-x*x/(s*s));}
fn nz(u:vec2f)->vec4f{return textureSampleLevel(ru,sr,u,0.);}fn fb(u:vec2f)->f32{return nz(u).r*.55+nz(u*2.13+.3).g*.28+nz(u*4.7+.7).b*.17;}
fn h1(n:f32)->f32{return fract(sin(n*127.1+311.7)*43758.5453);}
fn A(u:vec2f)->vec3f{return textureSampleLevel(ia,sl,clamp(u,vec2f(0.),vec2f(1.)),0.).rgb;}fn B(u:vec2f)->vec3f{return textureSampleLevel(ib,sl,clamp(u,vec2f(0.),vec2f(1.)),0.).rgb;}
fn quente(c:vec3f)->f32{return sm(.34,.8,c.r)*sm(.10,.30,c.r-c.b);}
fn verm(c:vec3f)->f32{return sm(.10,.26,c.r-max(c.g,c.b)*1.35);}
const RF=array<vec3f,6>(vec3f(.063,.058,1.),vec3f(.180,.149,.75),vec3f(.282,.232,.5),vec3f(.718,.234,.5),vec3f(.829,.149,.75),vec3f(.946,.064,1.));
const TO=array<vec3f,6>(vec3f(.0745,.500,1.),vec3f(.229,.532,.72),vec3f(.383,.543,.5),vec3f(.618,.543,.5),vec3f(.773,.530,.72),vec3f(.928,.500,1.));
fn chama(q:vec2f,s:f32,t:f32)->f32{let y=-q.y;let n=nz(vec2f(q.x*1.6+s,q.y*.75+t*.62)).r-.5;let n2=nz(vec2f(q.x*3.7+s,q.y*1.5+t*1.15)).g-.5;let w=.30*sm(1.05,-.05,y)*sm(-.22,.12,y)+.03;let x=q.x+n*.42*sat(y)+n2*.14*sat(y);return sm(1.,.1,abs(x)/w)*sm(1.05,.45,y+n*.55)*sm(-.24,-.02,y);}
fn arena(p:vec2f)->vec3f{let t=U.t.w;var u=p;let ceu=sm(.30,.12,u.y);let nn=nz(u*vec2f(.7,1.1)+vec2f(t*.006,0.)).rg-.5;u+=nn*vec2f(.012,.004)*ceu;
 let base=A(u);let ban=verm(A(u+vec2f(0.,.004)))*sm(.03,.12,u.y)*sm(.50,.40,u.y);u.x+=sin(u.y*46.-t*1.5+floor(u.x*17.)*1.7)*.0011*ban;u.y+=sin(u.x*60.+t*1.1)*.0006*ban;let ch=sm(.60,.63,p.y);u.x+=(nz(vec2f(p.x*.8,p.y*3.2-t*.03)).r-.5)*.010*ch;
 var c=A(u);c*=1.+ban*.16*sin(p.y*46.-t*1.5+floor(p.x*17.)*1.7);let w=quente(c);c*=1.+w*(nz(vec2f(p.x*1.7+t*.20,p.y*1.9)).g-.45)*.85;
 // refletores: brilho, feixe e um piscar bem leve
 for(var i=0;i<6;i++){let r=RF[i];let d=(p-r.xy)*vec2f(1.777,1.);let li=(.86+.14*nz(vec2f(f32(i)*.21,t*.11)).r)*(1.+U.k.z*.9);c+=vec3f(1.,.72,.38)*ga(length(d),.085*r.z+.02)*.34*li;
  let al=normalize(vec2f(.5+(r.x-.5)*.18,.66)-r.xy);let e=dot(p-r.xy,al);let l=abs((p.x-r.x)*al.y-(p.y-r.y)*al.x);c+=vec3f(1.,.74,.46)*ga(l,.012+e*.085)*sm(0.,.06,e)*sm(.62,.12,e)*(.055+.11*U.k.z)*(.6+.8*nz(p*vec2f(.8,1.2)+vec2f(t*.012,t*.008)).r)*li;}
 // tochas acesas
 for(var i=0;i<6;i++){let r=TO[i];let q=(p-r.xy)*vec2f(1.777,1.)/(.050*r.z+.012);if(max(abs(q.x),abs(q.y+.4))<1.6){let k=chama(q,f32(i)*.37,t);c+=vec3f(1.,.50,.14)*pow(k,1.2)*1.0+vec3f(1.,.86,.5)*pow(k,4.)*.7;}c+=vec3f(1.,.42,.12)*ga(length(q),2.9)*.13*(.75+.5*nz(vec2f(t*.35,f32(i)*.3)).r);
  for(var j=0;j<3;j++){let s=f32(i*7+j);let y=fract(h1(s)+t*(.16+.1*h1(s+4.)));let o=(p-r.xy)*vec2f(1.777,1.)-vec2f(sin(t*1.3+s)*.010*y+(h1(s+2.)-.5)*.02,-y*.12*r.z);c+=vec3f(1.,.55,.2)*ga(length(o),.0016)*sm(0.,.1,y)*sm(1.,.4,y)*1.2;}}
 // lua e torcida
 c+=vec3f(.85,.62,.95)*ga(length((p-vec2f(.638,.039))*vec2f(1.777,1.)),.12)*(.12+.03*sin(t*.4));
 let g=floor(p*vec2f(150.,84.));let hh=h1(g.x*1.7+g.y*91.3);let ar=sm(.36,.40,p.y)*sm(.555,.53,p.y)*sm(.10,.14,abs(p.x-.5));let ti=fract(hh*31.+t*(.10+.05*hh));c+=vec3f(.95,.95,1.)*ga(ti-.03,.018)*step(.985-U.k.z*.14,hh)*ar*ga(length(fract(p*vec2f(150.,84.))-.5),.34)*1.1;
 // anel do chao na cor do rank; na busca ele pulsa como um radar
 let q=vec2f((p.x-.5)/.36,(p.y-.668)/.052);let R=length(q);let ang=atan2(q.y,q.x);let cc=U.cor.rgb;c+=cc*(ga(R-1.,.05)*.42+ga(R-1.,.18)*.13)*(U.k.x*.75+.18)*(.75+.35*sin(ang*2.-t*.7));
 if(U.k.y>0.){for(var i=0;i<3;i++){let f=fract(t*.42+f32(i)/3.);c+=cc*ga(R-f*1.9,.05+.05*f)*(1.-f)*(1.-f)*.9*U.k.y*ch;}c+=cc*sm(1.,0.,abs(fract((ang+3.14159)/6.28318-t*.22)-1.)*5.)*sm(1.02,.9,R)*.16*U.k.y;}
 return c;}
fn folha(q:vec2f)->f32{let a=atan2(q.y,q.x);let r=length(q);let k=.52+.34*pow(abs(cos(a*2.5)),.6)+.10*cos(a*5.);return sm(k,k-.18,r);}
fn dojo(p:vec2f)->vec3f{let t=U.t.w;var u=p;let ar=sm(.36,.20,p.y)*sm(.62,.52,p.x)*sm(.06,.12,p.x);u+=(nz(p*vec2f(1.3,1.7)+vec2f(t*.02,0.)).rg-.5)*.0055*ar;var c=B(u);let w=quente(c)*sm(.33,.5,c.g);c*=1.+w*(nz(vec2f(p.x*1.3+t*.13,p.y*1.4)).g-.45)*.5;
 c+=vec3f(1.,.62,.28)*ga(length((p-vec2f(.522,.425))*vec2f(1.777,1.)),.17)*(.20+.03*sin(t*.5));
 let ne=sm(.40,.47,p.y)*sm(.60,.52,p.y)*sm(.28,.34,p.x)*sm(.76,.70,p.x);c+=vec3f(.62,.50,.70)*pow(sat(fb(vec2f(p.x*.8-t*.012,p.y*2.2))*1.5-.45),1.5)*.45*ne;
 for(var i=0;i<16;i++){let k=f32(i);let s=.55+.9*h1(k+5.);let y=fract(h1(k)+t*(.026+.022*h1(k+3.)));let x=fract(h1(k+9.)*.9+y*.22*h1(k+1.))+sin(t*.8*s+k*2.)*.022;let q=(p-vec2f(x,y*1.1-.05))*vec2f(1.777,1.)/(.013*s);if(max(abs(q.x),abs(q.y))<1.4){let a=t*(.5+h1(k+7.))*sign(h1(k+2.)-.5)+k;let fl=.35+.65*abs(cos(t*(.9+.5*s)+k*3.));let z=vec2f(q.x*cos(a)-q.y*sin(a),(q.x*sin(a)+q.y*cos(a))/fl);let m=folha(z)*.92;c=mix(c,mix(vec3f(.62,.10,.10),vec3f(.95,.32,.20),fl)*(.65+.35*s),m);}}
 return c;}
@fragment fn f(f:F)->@location(0) vec4f{let as_=U.t.x/U.t.y;let ia_=1.777;var q=f.u-.5;if(as_>ia_){q.y*=ia_/as_;}else{q.x*=as_/ia_;}
 var c=vec3f(0.);let mx=U.m.x;let ve=U.m.y;
 if(mx<.999){let p=q/U.ca.z+U.ca.xy;c=arena(p);if(ve>.002){c=(c*2.+arena(p+vec2f(ve,0.))+arena(p-vec2f(ve,0.)))*.25;}}
 if(mx>.001){let p=q/U.cb.z+U.cb.xy;c=mix(c,dojo(p),mx);}
 c*=U.k.w;let t=U.t.w;
 // poeira no ar
 for(var i=0;i<18;i++){let k=f32(i)+40.;let s=h1(k+3.);let y=fract(h1(k)+t*(.012+.02*s));let x=h1(k+9.)+sin(t*.35+k)*.015;let e=length((f.u-vec2f(x,1.-y))*vec2f(as_,1.));c+=mix(vec3f(1.,.8,.55),U.cor.rgb,.45)*ga(e,.0011+.0016*s)*.75*sm(0.,.2,y)*sm(1.,.6,y)*(.45+.55*sin(t*1.3+k*4.));}
 c+=U.cor.rgb*U.m.z*sm(.9,.0,length((f.u-vec2f(.5,.42))*vec2f(as_*.62,1.)));
 c+=(fract(sin(dot(f.q.xy,vec2f(12.9898,78.233)))*43758.5453)-.5)/160.;return vec4f(clamp(c,vec3f(0.),vec3f(1.)),1.);}
`;
/* camera de cada aba: centro na arte (0 a 1) e aproximacao */
const CAMS={fila:[.5,.5,1.04],casual:[.5,.60,1.34],sala:[.5,.5,1.04],hist:[.235,.44,1.62],top:[.5,.27,1.72],mx:[.775,.50,2.05],pm:[.5,.505,2.15],promo:[.5,.34,1.5],chao:[.5,.60,1.7],pano:[.5,.24,1.5],ceu:[.5,.16,1.7]};
async function fundoLobby(cv,F,arena,dojo){const d=F.device,ctx=cv.getContext("webgpu"),TU=GPUTextureUsage;ctx.configure({device:d,format:F.fmt,alphaMode:"opaque"});const m=d.createShaderModule({code:LOB}),e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error("lobby "+e[0].lineNum+":"+e[0].linePos+" "+e[0].message);
 const pl=await d.createRenderPipelineAsync({layout:"auto",vertex:{module:m,entryPoint:"v"},fragment:{module:m,entryPoint:"f",targets:[{format:F.fmt}]}}),ub=d.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
 const TXS=[];const sobe=async u=>{const i=new Image;i.src=u;await i.decode();const w=1672,h=941,b=await createImageBitmap(i,{resizeWidth:w,resizeHeight:h,resizeQuality:"high"}),T=d.createTexture({size:[w,h],format:"rgba8unorm",usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT});d.queue.copyExternalImageToTexture({source:b},{texture:T},[w,h]);TXS.push(T);return T.createView()};
 const[a,b]=await Promise.all([sobe(arena),sobe(dojo)]),bg=d.createBindGroup({layout:pl.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ub}},{binding:1,resource:a},{binding:2,resource:b},{binding:3,resource:F.ruido.createView()},{binding:4,resource:d.createSampler({magFilter:"linear",minFilter:"linear"})},{binding:5,resource:d.createSampler({addressModeU:"repeat",addressModeV:"repeat",magFilter:"linear",minFilter:"linear"})}]});
 const o={cv,cam:CAMS.fila.slice(),cor:[.37,.88,.69],anel:1,busca:0,festa:0,luz:1,dojo:0,borrao:0,brilho:0,esc:.8,
  mede(){const r=Math.min(devicePixelRatio||1,1.5)*o.esc;cv.width=Math.max(2,Math.min(1600,innerWidth*r|0));cv.height=Math.max(2,Math.round(cv.width*innerHeight/innerWidth))},
  vai(aba,ms=720){const de=o.cam.slice(),pa=CAMS[aba]||CAMS.fila,dj=o.dojo,pd=aba=="sala"?1:0,far=Math.hypot(pa[0]-de[0],pa[1]-de[1]);return F.anima(ms,x=>{const e=x*x*x*(x*(x*6-15)+10);for(let i=0;i<3;i++)o.cam[i]=de[i]+(pa[i]-de[i])*e;o.dojo=dj+(pd-dj)*e;o.borrao=Math.sin(x*Math.PI)*.010*Math.min(1,far*3)})},
  /* ponto da arte (0 a 1) na tela, em pixels, para a camera de destino */
  onde(x,y,aba){const c=CAMS[aba],as=innerWidth/innerHeight,ey=as>1.777?.8885/as:.5,cy=Math.max(ey/c[2]+.008,Math.min(1-ey/c[2]-.008,c[1]));return[innerWidth*(.5+(x-.5)*c[2]*(as>1.777?1:1.777/as)),innerHeight*(.5+(y-cy)*c[2]*(as>1.777?as/1.777:1))]},
  desenha(t,alvo){const as=cv.width/cv.height,ex=as>1.777?[.5,.8885/as]:[.5*as/1.777,.5],pr=(v,e,z)=>Math.max(e/z+.008,Math.min(1-e/z-.008,v)),y=[pr(o.cam[0],ex[0],o.cam[2]),pr(o.cam[1],ex[1],o.cam[2]),o.cam[2]],D=new Float32Array(24);D.set([cv.width,cv.height,0,t%4096,y[0]+Math.sin(t*.09)*.005,y[1]+Math.sin(t*.07+1)*.003,y[2]*(1+.006*Math.sin(t*.05)),0,.5+Math.sin(t*.08)*.006,.5,1.03,0,...o.cor,0,o.anel,o.busca,o.festa,o.luz,o.dojo,o.borrao,o.brilho,0]);d.queue.writeBuffer(ub,0,D);const c=d.createCommandEncoder(),p=c.beginRenderPass({colorAttachments:[{view:alvo||ctx.getCurrentTexture().createView(),loadOp:"clear",storeOp:"store"}]});p.setPipeline(pl);p.setBindGroup(0,bg);p.draw(3);p.end();d.queue.submit([c.finish()])},fim(){TXS.forEach(x=>x.destroy());ub.destroy();try{ctx.unconfigure()}catch(e){}}};o.mede();return o}

/* emblema e medalha parados: metal com relevo, luz que passeia, gema acesa e, nos ranks altos, brilho crescente em volta */
const EMB=/*wgsl*/`
struct G{a:vec4f,g:vec4f,c:vec4f};
@group(0) @binding(0) var<uniform> U:G;@group(0) @binding(1) var im:texture_2d<f32>;@group(0) @binding(2) var ru:texture_2d<f32>;@group(0) @binding(3) var sl:sampler;@group(0) @binding(4) var sr:sampler;
struct F{@builtin(position) q:vec4f,@location(0) u:vec2f};
@vertex fn v(@builtin(vertex_index) i:u32)->F{var f:F;let p=vec2f(f32((i<<1u)&2u),f32(i&2u));f.q=vec4f(p*2.-1.,0.,1.);f.u=vec2f(p.x,1.-p.y);return f;}
fn sat(x:f32)->f32{return clamp(x,0.,1.);}fn sm(a:f32,b:f32,x:f32)->f32{let k=clamp((x-a)/(b-a),0.,1.);return k*k*(3.-2.*k);}fn ga(x:f32,s:f32)->f32{return exp(-x*x/(s*s));}
fn nz(u:vec2f)->vec4f{return textureSampleLevel(ru,sr,u,0.);}fn h1(n:f32)->f32{return fract(sin(n*127.1+311.7)*43758.5453);}
fn T(u:vec2f)->vec4f{let k=step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));return textureSampleLevel(im,sl,u,0.)*k;}
fn lu(u:vec2f)->f32{let e=.004;var s=0.;for(var i=0;i<4;i++){let o=vec2f(f32(i%2)-.5,f32(i/2)-.5)*e;let c=T(u+o);s+=dot(c.rgb,vec3f(.3,.59,.11))*c.a;}return s*.25;}
/* a: tempo, nivel de brilho 0..1, entrada 0..1, pulso   g: gema x,y,rx,ry em fracao */
@fragment fn f(f:F)->@location(0) vec4f{let t=U.a.x;let nv=U.a.y;let co=U.c.rgb;let p=(f.u-.5)*1.9;let rk=i32(U.c.w);var u=p+.5;if(rk>3){let l=sm(.13,.42,abs(p.x))*sm(.34,-.1,p.y);u.x-=sign(p.x)*l*(.010+.004*f32(rk-4))*sin(t*1.25);u.y+=l*.010*sin(t*1.25+.6);}let R=length(p);let c=T(u);let e=.0085;let x=lu(u+vec2f(e,0.))-lu(u-vec2f(e,0.));let y=lu(u+vec2f(0.,e))-lu(u-vec2f(0.,e));let n=normalize(vec3f(-x*2.4,-y*2.4,1.));let a=t*.55;let l=normalize(vec3f(cos(a),sin(a)*.6-.45,.62));let h=normalize(l+vec3f(0.,0.,1.));let g=dot(c.rgb,vec3f(.3,.59,.11));
 var o=c.rgb*(.84+.34*dot(n,l))+vec3f(1.,.97,.92)*pow(sat(dot(n,h)),46.)*(.22+g)*(.55+.55*nv);let fx=fract(t*.13)*3.2-1.1;let ld=(u.x-.5)+(u.y-.5)*.35-fx;o+=(vec3f(.7)+co*.5)*ga(ld,.055)*g*1.2;
 let q=(u-U.g.xy)/U.g.zw;let ge=sm(1.05,.55,length(q));let pu=.5+.5*sin(t*1.5);let fo=nz(vec2f(q.x*.16+t*.03,q.y*.16-t*.05)).r;o+=co*ge*(.10+.34*nv)*(.45+.55*pu)*(.4+1.2*fo);
 let al=c.a;var s=vec3f(0.);
 s+=co*pow(sat(1.-R/.92),2.4)*(.10+.42*nv)*(.85+.15*pu);
 if(nv>.40){let b=atan2(p.y,p.x)/6.28318;let r1=nz(vec2f(b*3.+t*.008,.2)).r;let r2=nz(vec2f(b*8.-t*.014,.6)).g;s+=co*pow(sat(r1*.75+r2*.6-.42),2.)*sm(.95,.25,R)*2.2*(nv-.40);}
 let ang=atan2(p.y,p.x);
 switch(rk){
 // 2 Discipulo: brasas que sobem da base
 case 2:{for(var i=0;i<9;i++){let k=f32(i);let y=fract(h1(k)+t*(.13+.10*h1(k+4.)));let z=vec2f((h1(k+8.)-.5)*.62+sin(t*1.1+k*2.)*.03,.44-y*.95);s+=vec3f(1.,.50,.18)*(ga(length(p-z),.011)*1.5+ga(length(p-z),.035)*.30)*sm(0.,.12,y)*sm(1.,.45,y);}}
 // 3 Desafiante: reflexo de lamina que pisca nas pontas
 case 3:{for(var i=0;i<4;i++){let k=f32(i);let f=fract(t*.19+k*.25);let e=pow(sin(sat(f*5.)*3.14159),2.);var z=vec2f(0.,-.37);if(i==1){z=vec2f(.31,.05);}if(i==2){z=vec2f(-.31,.05);}if(i==3){z=vec2f(0.,.36);}let q=p-z;let b=ga(q.x,.006)*pow(sat(1.-abs(q.y)*7.),2.)+ga(q.y,.006)*pow(sat(1.-abs(q.x)*7.),2.)+ga(length(q),.016)*.8;o+=vec3f(1.,1.,1.1)*b*e*1.3;s+=vec3f(.9,.95,1.1)*b*e*1.3;}}
 // 4 Guardiao: pulso de escudo que se abre devagar
 case 4:{let k6=cos(floor(.5+ang/1.0471976)*1.0471976-ang)*R;for(var i=0;i<2;i++){let f=fract(t*.21+f32(i)*.5);s+=co*(ga(k6-.30-f*.42,.010+.012*f)*.95+ga(k6-.30-f*.42,.05)*.22)*sm(0.,.15,f)*pow(1.-f,1.5)*(.55+.45*sin(ang*12.));}}
 // 5 Conquistador: fitas de vento em volta, passando por tras e pela frente
 case 5:{for(var i=0;i<3;i++){let k=f32(i);let q=vec2f(p.x,p.y*2.5+p.x*(.5-.5*k)+.06);let r=length(q);let b=atan2(q.y,q.x)/6.28318;let f=fract(b-t*(.16+.03*k)+k*.37);let l=ga(r-(.50+.07*k)-.02*sin(t+k),.009+.011*f)*pow(f,2.2)*sm(1.,.965,f);let fr=sm(-.05,.12,q.y);s+=co*l*1.5+vec3f(1.)*l*.35;o+=(co*l*1.1+vec3f(1.)*l*.25)*fr;}}
 // 6 Ascendente: fios de luz que sobem
 case 6:{for(var i=0;i<11;i++){let k=f32(i);let x=(k-5.)*.105+.02*sin(k*7.);let y=fract(h1(k+2.)+t*(.20+.16*h1(k)));let yy=.42-y*.92;let d=p-vec2f(x,yy);let l=ga(d.x,.0036)*sm(.15,.0,d.y)*sm(-.012,.0,d.y);s+=(co*1.0+vec3f(.18))*l*sm(0.,.2,y)*sm(1.,.45,y);}}
 // 7 Monarca: energia que gira em espiral e coroa de estrelas
 case 7:{let b=ang/6.28318;let lr=log(max(R,.05));let n=nz(vec2f(b*2.+lr*.5-t*.06,R*.7-t*.09)).r;let n2=nz(vec2f(b*4.-lr*.7-t*.10,R*1.1)).g;s+=mix(co,vec3f(1.,.55,.95),n2)*pow(sat(n*.8+n2*.5-.42),1.6)*sm(.66,.30,R)*sm(.12,.32,R)*1.15;for(var i=0;i<7;i++){let w=t*.35+f32(i)*.8976;let z=vec2f(cos(w)*.44,sin(w)*.115-.30);let fr=step(0.,sin(w));let d=p-z;let e=ga(length(d),.011)*1.7+(ga(d.x,.004)*sat(1.-abs(d.y)*18.)+ga(d.y,.004)*sat(1.-abs(d.x)*18.))*.8;s+=vec3f(1.,.82,.46)*e;o+=vec3f(1.,.82,.46)*e*fr;}}
 default:{}}
 for(var i=0;i<14;i++){let k=f32(i);if((k<nv*14.)&&(rk==0)){let w=t*(.22+.14*h1(k))+k*2.4;let r=.52+.24*h1(k+3.);let z=vec2f(cos(w)*r,sin(w)*r*.42-.02+.10*sin(t*.5+k));let at=sat(.5-.5*sin(w));let d=length(p-z);s+=(co*.8+.35)*ga(d,.012)*(.35+.65*sin(t*2.1+k*3.))*mix(1.,1.-al,at);}}
 let en=U.a.z;let r=o*al*en+max(s,vec3f(0.))*(1.-al*.92)*en+vec3f(1.)*U.a.w*al;return vec4f(r,sat(max(al*en,max(r.r,max(r.g,r.b)))));}
`;
let EMBP=null;
async function emblema(cv,F,o){const d=F.device,ctx=cv.getContext("webgpu"),TU=GPUTextureUsage;ctx.configure({device:d,format:F.fmt,alphaMode:"premultiplied"});if(!EMBP){const m=d.createShaderModule({code:EMB}),e=(await m.getCompilationInfo()).messages.filter(x=>x.type=="error");if(e.length)throw Error("emblema "+e[0].lineNum+":"+e[0].linePos+" "+e[0].message);EMBP=d.createRenderPipelineAsync({layout:"auto",vertex:{module:m,entryPoint:"v"},fragment:{module:m,entryPoint:"f",targets:[{format:F.fmt}]}})}const pl=await EMBP;
 const i=new Image;i.src=o.u;await i.decode();const N=384,b=await createImageBitmap(i,{resizeWidth:N,resizeHeight:N,resizeQuality:"high",premultiplyAlpha:"none"}),T=d.createTexture({size:[N,N],format:"rgba8unorm",usage:TU.TEXTURE_BINDING|TU.COPY_DST|TU.RENDER_ATTACHMENT});d.queue.copyExternalImageToTexture({source:b},{texture:T,premultipliedAlpha:false},[N,N]);
 const ub=d.createBuffer({size:48,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),s={magFilter:"linear",minFilter:"linear"},bg=d.createBindGroup({layout:pl.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:ub}},{binding:1,resource:T.createView()},{binding:2,resource:F.ruido.createView()},{binding:3,resource:d.createSampler(s)},{binding:4,resource:d.createSampler({addressModeU:"repeat",addressModeV:"repeat",...s})}]});
 const z={cv,entra:1,pulso:0,nivel:o.nivel,cor:o.cor,mede(){const w=Math.round(Math.max(24,cv.clientWidth)*Math.min(devicePixelRatio||1,2));if(cv.width!=w){cv.width=cv.height=w}},desenha(t,alvo){d.queue.writeBuffer(ub,0,new Float32Array([t%4096,z.nivel,z.entra,z.pulso,o.g[0]/100,o.g[1]/100,o.g[2]/100,o.g[3]/100,...z.cor,o.r||0]));const c=d.createCommandEncoder(),p=c.beginRenderPass({colorAttachments:[{view:alvo||ctx.getCurrentTexture().createView(),loadOp:"clear",clearValue:[0,0,0,0],storeOp:"store"}]});p.setPipeline(pl);p.setBindGroup(0,bg);p.draw(3);p.end();d.queue.submit([c.finish()])},fim(){T.destroy();ub.destroy()}};z.mede();return z}

/* efeitos do lobby. Regra da casa: nada passa de 0,4 s numa troca de aba e nenhum efeito fica por cima de texto que o jogador precisa ler */
const RKC3=[0,[.81,.85,.92],[.96,.62,.42],[.86,.91,.98],[1,.78,.30],[.36,.90,.70],[.36,.80,1],[.74,.48,1]],NIV=[0,.12,.2,.3,.45,.6,.8,1],MZC=n=>n<4?[.94,.62,.42]:n<7?[.86,.90,.98]:n<9?[1,.80,.30]:n<10?[.37,.90,.70]:[.62,.82,1];
const VERDE=[.36,.88,.56],VERMS=[1,.40,.38],DOURO=[1,.80,.42];
function LOBBY(F,X,B,D){const{V,L,io,so}=X,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];let EMS=[];
const im=k=>D.hd[k],geoR=k=>{const g=D.g[k];return{geo:[g[0],g[1],g[2],g[3]],geo2:[g[4],g[5],0,40]}},geoM=n=>{const g=D.mz[n];return{geo:[g[0],g[1],g[2],g[2]],geo2:[g[3],g[3],0,38]}};
const sobe=(e,at=0,y=14,ms=300)=>e&&e.animate([{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:"none"}],{duration:ms,delay:at,easing:"cubic-bezier(.2,.8,.3,1)",fill:"backwards"}),lado=(e,at=0,x=-22,ms=280)=>e&&e.animate([{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:"none"}],{duration:ms,delay:at,easing:"cubic-bezier(.2,.8,.3,1)",fill:"backwards"});
const brilha=(e,at=0,c="#fff5",ms=620)=>{if(!e)return;const s=document.createElement("i");s.className="lbz";s.style.setProperty("--b",c);if(getComputedStyle(e).position=="static")e.style.position="relative";e.append(s);s.animate([{transform:"translateX(-130%) skewX(-18deg)"},{transform:"translateX(330%) skewX(-18deg)"}],{duration:ms,delay:at,easing:"ease-in-out",fill:"both"}).onfinish=()=>s.remove()};
const conta=(e,a,b,ms,f=x=>Math.round(x))=>F.anima(ms,x=>{if(e)e.textContent=f(L(a,b,so(x)))});
/* emblema ou medalha viva em cima do elemento do jogo */
async function vivo(el,k,o={}){if(!el)return;const ve=EMS.find(z=>z.posto===k);if(o.posto&&ve){el.append(ve.cv);const i=$("img",el);if(i)i.style.visibility="hidden";$$(".rkeG,.rkeL",el).forEach(e=>e.style.display="none");return ve}const med=k.startsWith("mx"),n=+k.slice(3).split("_")[0],r=+k[3],c=document.createElement("canvas");c.className="lbem";el.append(c);const i=$("img",el);const z=await emblema(c,F,{u:im(k),g:med?geoM(n).geo:geoR(k).geo,r:med?0:r,cor:med?MZC(n):RKC3[r],nivel:o.nivel??(med?[0,.05,.1,.15,.25,.35,.45,.55,.65,.85,1][n]:NIV[r])});if(!c.isConnected){z.fim();return z}if(i)i.style.visibility="hidden";$$(".rkeG,.rkeL,.mzG,.mzL,.mzS,.mzT,.mzR",el).forEach(e=>e.style.display="none");z.posto=o.posto?k:0;EMS.push(z);if(o.entra!=null)z.entra=o.entra;return z}
function limpaEm(){EMS.forEach(z=>z.posto||z.fim());EMS=EMS.filter(z=>z.posto)}
const quadroEm=t=>{for(let i=EMS.length-1;i>=0;i--){const z=EMS[i];if(!z.cv.isConnected){if(z.posto)continue;z.fim();EMS.splice(i,1);continue}{const q=z.cv.getBoundingClientRect();if(!q.width||q.bottom<0||q.top>innerHeight||q.right<0||q.left>innerWidth)continue}z.mede();z.desenha(t+i*1.7)}};

/* chegada do posto do jogador: barra enche e os numeros contam */
function posto(cor){const l=$(".lbL");if(!l)return;const b=$(".rkbar i",l),s=$(".rkbar span",l);if(b){const w=parseFloat(b.style.width)||0,v=V(b.parentNode);b.style.transition="none";F.anima(700,x=>{b.style.width=w*so(x)+"%"});const h=F.q({tipo:0,r:[v[0]-v[2]/2,v[1],70,46],cor,f:.8,t:.5,d:[.7]});F.anima(700,x=>{h.r[0]=v[0]-v[2]/2+v[2]*w/100*so(x);h.f=.8*(1-x*x)}).then(()=>F.tiraQ(h));const m=(s.textContent.match(/^(\d+)(.*)$/)||[]);if(m[1])conta(s,0,+m[1],700,x=>Math.round(x)+m[2])}
 $$(".lbnum b",l).forEach((e,i)=>{const n=+e.textContent;if(n)conta(e,0,n,600+i*60)})}

/* troca de aba: luz corre na aba escolhida, a camera anda e o conteudo entra */
async function entra(k,cor,primeira){const on=$(".lbit.on"),R=$(".lbR"),deita=R&&getComputedStyle(R).flexDirection=="column";B.cor=cor;B.vai(k=="top0"||k=="top1"?"top":k=="casual1"?"casual":k,primeira?1:720);
 if(on){const v=V(on);X.contorno(on,cor,{f:.55,dur:620});F.p({r:[deita?v[0]-v[2]/2:v[0],deita?v[1]:v[1]+v[3]/2,deita?4:v[2],deita?v[3]*.7:4],n:22,tipo:3,vel:40,dur:900,tam:2.6,cor,f:.7});const i=$("img",on);i&&i.animate([{transform:"scale(.8)"},{transform:"scale(1.12)",offset:.6},{transform:"none"}],{duration:320})}
 if(primeira){lado($(".lbL"),0,-34,380);if(R)$$(".lbit",R).forEach((e,i)=>lado(e,60+i*35,26));posto(cor)}
 const C=$(".lbC"),pan=$(".lbpan>.rktop,.lbpan>.lbtopf>.rktop,.lbpan>.lbesc",C)||$(".lbpan",C);
 if(k=="fila"||k=="sala"){const fs=$$(".lbteam figure",C);fs.forEach((e,i)=>{const o=[1,0,2][i]??i;e.animate([{opacity:0,transform:"perspective(900px) translateY(46px) rotateX(-16deg) scale(.94)"},{opacity:1,transform:"none"}],{duration:420,delay:40+o*70,easing:"cubic-bezier(.2,.9,.3,1)",fill:"backwards"});brilha(e,300+o*90)});const v=$(".lbteam",C);if(v){const a=V(v);F.q({tipo:7,r:[a[0],a[1]+a[3]*.5+5,a[2]*1.1,34],cor,f:.55,dur:900,at:120})}sobe($(".lbgo",C),200);sobe($(".lbsub",C),240);brilha($(".lbgo",C),620,"#fff4")}
 else if(k=="casual"||k=="casual1"){const g=$$(".csgrid>*",C),n=g.length?Math.max(1,Math.round(V($(".csgrid",C))[2]/Math.max(1,V(g[0])[2]))):8;g.forEach((e,i)=>e.animate([{opacity:0,transform:"scale(.8)"},{opacity:1,transform:"none"}],{duration:180,delay:(i%n+(i/n|0))*16,fill:"backwards"}));sobe($(".csl",C),120);const a=V($(".cssel",C)||C);F.q({tipo:7,r:[a[0],a[1]-a[3]*.38,a[2]*1.2,40],cor,f:.5,dur:480})}
 else if(k=="hist"){$$(".rkhi",C).slice(0,9).forEach((e,i)=>{lado(e,40+i*42,-30);const vit=e.classList.contains("v"),c=vit?VERDE:VERMS;F.anima(1,()=>{},140+i*42).then(()=>{if(!e.isConnected)return;const v=V(e);if(v[1]<innerHeight&&v[2])F.q({tipo:7,r:[v[0]-v[2]*.30,v[1]+v[3]*.5,v[2]*.75,26],cor:c,f:.6,dur:460})});const p=$(".rkhpts",e);p&&p.animate([{transform:"scale(.6)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.7},{transform:"none"}],{duration:300,delay:180+i*42,fill:"backwards"})})}
 else if(k=="top0"){$$(".lbesc button",C).forEach((e,i)=>{sobe(e,60+i*80);brilha(e,320+i*120,"#ffd27a55")})}
 else if(k=="top1"||k=="mx"){const it=$$("button",C).filter(e=>$("img,.rke",e)).slice(0,14);it.forEach((e,i)=>e.animate([{opacity:0,transform:"translateY(-10px) scale(.9)"},{opacity:1,transform:"none"}],{duration:220,delay:i*26,fill:"backwards"}));const rs=linhas(C).slice(0,14);rs.forEach((e,i)=>lado(e,70+i*28,18,240));podio(rs)}
 else if(k=="pm"){$$(".pmpc",C).forEach((e,i)=>sobe(e,60+i*60));$$(".cqbar i",C).forEach((e,i)=>{const w=e.style.width;e.animate([{width:"0%"},{width:w}],{duration:620,delay:100+Math.min(i,14)*36,easing:"cubic-bezier(.2,.8,.3,1)",fill:"backwards"})});const c=$(".pmcont b",C);if(c){const m=c.textContent.split("/");conta(c,0,+m[0],600,x=>Math.round(x)+"/"+m[1])}F.anima(1,()=>{},760).then(()=>$$(".pmdl li.ok",C).slice(0,8).forEach((e,i)=>{const s=V(e),q=e.closest(".pmrol,.rkrol")?.getBoundingClientRect();if(q&&(s[1]<q.top||s[1]>q.bottom))return;F.p({r:[s[0]-s[2]*.42,s[1],14,10],n:14,tipo:3,vel:60,dur:700,tam:2.6,cor:VERDE,f:.8,at:i*50})}))}}
const linhas=C=>{const t=$("tbody",C);if(t)return[...t.children];const r=$(".rkrol,.rkl,.rklst",C)||$(".rktop",C);return r?[...r.querySelectorAll(".rkln,.rkli,tr,.rkrow")]:[]};
/* os três primeiros ganham o metal da posicao; a linha do jogador recebe a luz do rank */
function podio(rs){[[1,.80,.36],[.82,.88,.98],[.93,.60,.40]].forEach((c,i)=>{const e=rs[i];if(!e)return;F.anima(1,()=>{},260+i*110).then(()=>{if(!e.isConnected)return;const v=V(e);if(v[3]<4)return;F.q({tipo:7,r:[v[0],v[1]+v[3]*.5,v[2]*1.02,22],cor:c,f:.7,dur:720});F.p({r:[v[0]-v[2]*.46,v[1],10,v[3]*.5],n:16,tipo:3,vel:46,dur:900,tam:2.6,cor:c,f:.9})})});const eu=rs.find(e=>/\b(eu|me|on|vc)\b/.test(e.className));if(eu)F.anima(1,()=>{},520).then(()=>eu.isConnected&&X.contorno(eu,B.cor,{f:.6,dur:900}))}

/* escolher personagem na Fila Rapida: o rosto voa para o espaço */
async function escolhe(de,para,u,cor){const v=V(de),d=V(para),t=await F.tex(u),c=F.carta({r:v,im:t,raio:6,cor,so:3,verso:0});X.rastro(v,d,cor,300,46,.35);await F.anima(300,x=>{const e=io(x);c.r=[L(v[0],d[0],e),L(v[1],d[1],e)-Math.sin(x*Math.PI)*46,L(v[2],d[2],e),L(v[3],d[3],e)];c.z=Math.sin(x*Math.PI)*60});F.tira(c);X.contorno(para,cor,{f:.8,dur:560})}

/* busca: o anel do chao vira radar e o botao respira */
let onda=0;function busca(on){const b=$(".lbgo");const a=B.busca,z=on?1:0;F.anima(600,x=>{B.busca=L(a,z,io(x))});onda++;const id=onda;if(!on)return;(async()=>{while(id===onda&&b&&b.isConnected){const v=V(b);F.q({tipo:3,r:[v[0],v[1],v[2]+30,v[3]+30],cor:B.cor,f:.55,dur:1500,d:[4,15]});await F.espera(1900)}})()}

/* ---------- Partida encontrada ----------
   Versao 1, Duelo: os dois lados entram numa faixa e cada um acende quando aceita.
   Versao 2, Selo: o emblema esta partido ao meio; cada aceite acende uma metade e as duas se juntam. */
async function achou(o,vs=1){busca(false);const w=document.createElement("div");w.id="rkac";w.className="ac v"+vs;w.setAttribute("role","alertdialog");w.setAttribute("aria-label","Partida encontrada");
 w.innerHTML=`<div class="acb"></div><h2 class="act">Partida encontrada!</h2><div class="acl s0"><div class="ace"></div><b>${o.eu}</b><span class="acs">aguardando você</span></div><div class="acc"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53"/><circle class="an" cx="60" cy="60" r="53" pathLength="100"/></svg><strong>20</strong><small>para aceitar</small></div><div class="acl s1"><div class="ace"><img src="${im(o.rk)}" alt=""><u>?</u></div><b>Adversário</b><span class="acs">aguardando o adversário</span></div><div class="acf"><button class="lam lam-g acg"><b>Aceitar</b></button><button class="lam acr">Recusar</button><p>O nick dele aparece quando a partida começar.</p></div>`;
 document.body.append(w);const cor=B.cor,q=s=>$(s,w),mid=q(".acc"),E0=q(".s0 .ace"),E1=q(".s1 .ace"),luz0=B.luz;F.anima(320,x=>{B.luz=L(luz0,.42,io(x))});B.vai("fila",600);
 w.animate([{backgroundColor:"#07050a00"},{backgroundColor:"#07050ac4"}],{duration:240,fill:"forwards"});q(".acb").animate([{transform:"scaleX(0)",opacity:0},{transform:"none",opacity:1}],{duration:300,easing:"cubic-bezier(.2,.9,.2,1)"});
 const W=innerWidth,H=innerHeight,bv=V(q(".acb"));F.q({tipo:7,r:[W/2,bv[1]-bv[3]/2,W*1.3,60],cor,f:.8,dur:760});F.q({tipo:7,r:[W/2,bv[1]+bv[3]/2,W*1.3,60],cor:VERMS,f:.7,dur:760});
 q(".act").animate([{opacity:0,letterSpacing:".28em",filter:"blur(6px)"},{opacity:1,letterSpacing:"0",filter:"blur(0)"}],{duration:380,easing:"cubic-bezier(.2,.8,.2,1)",delay:80,fill:"backwards"});sobe(q(".acf"),260,20);mid.animate([{opacity:0,scale:.7},{opacity:1,scale:1}],{duration:320,delay:180,easing:"cubic-bezier(.2,1.4,.4,1)",fill:"backwards"});
 let Z=null,ha=null,hb=null;const cp=()=>V(q(".acsel")||mid);
 if(vs==1){lado(q(".s0"),60,-W*.18,420);lado(q(".s1"),60,W*.18,420);Z=await vivo(E0,o.rk,{nivel:.35})}
 else{lado(q(".s0"),120,-40,360);lado(q(".s1"),120,40,360);const t=await F.tex(im(o.rk)),sl=document.createElement("i");sl.className="acsel";q(".acc").append(sl);const p=V(sl),S=p[2],g=geoR(o.rk);[ha,hb]=[7,8].map(n=>F.carta({r:[p[0],p[1],S,S],im:t,raio:0,verso:0,...g,geo2:[g.geo2[0],g.geo2[1],n,40],metal:1,alfa:0,cor:n==7?cor:VERMS,so:2,claro:.55,cinza:n==8?1:.35}));const a0=[-1,1];[ha,hb].forEach((c,i)=>{c.lx=a0[i]*S*.16;c.base=p;F.anima(420,x=>{c.alfa=x;c.lx=a0[i]*S*L(.42,.16,so(x))});c.gira=1});(function flutua(){F.anima(2600,x=>{for(const[c,s]of[[ha,-1],[hb,1]])if(c.gira){const p=V(sl);c.r=[p[0]+c.lx,p[1]+Math.sin(x*6.283+s)*3,p[2],p[2]];c.gz=s*.05*Math.min(1,Math.abs(c.lx)/(p[2]*.16));c.luzA=-2.2+Math.sin(x*6.283)*.6}}).then(()=>{if(ha.gira&&w.isConnected)flutua()})})()}
 const an=q(".an"),num=q("strong");let ok=[0,0],fim=0;
 const tempo=s=>{num.textContent=Math.ceil(s);an.style.strokeDashoffset=100*(1-s/20)};
 async function aceita(i){if(ok[i])return;ok[i]=1;const l=q(".s"+i),e=l.querySelector(".ace"),s=l.querySelector(".acs"),c=i?VERMS:cor;s.textContent=i?"✓ o adversário aceitou":"✓ você aceitou";s.classList.add("on");l.classList.add("on");if(!i){q(".acg").disabled=true;q(".acg b").textContent="Aceita"}
  const m=cp(),v=vs==1?V(e):[m[0]+(i?1:-1)*m[2]*.2,m[1],m[2]*.4,m[2]*.4];F.q({tipo:1,r:[v[0],v[1],v[2]*1.7,v[2]*1.7],cor:c,f:.7,dur:560});F.p({r:[v[0],v[1],v[2]*.5,v[2]*.5],n:46,tipo:3,vel:130,dur:1000,tam:3.4,cor:c,f:1});
  if(vs==1){if(Z&&!i){F.anima(420,x=>{Z.nivel=L(.35,NIV[+o.rk[3]],x);Z.pulso=.7*Math.sin(x*Math.PI)})}const dx=m[0]-v[0],dy=m[1]-v[1],lg=Math.hypot(dx,dy);F.p({r:[0,0,10,10],n:120,tipo:0,trilha:[v[0],v[1],m[0],m[1]],arco:0,jan:340,vel:70,dur:480,tam:2.2,cor:c,f:.9});const f=F.q({tipo:9,r:[v[0],v[1],10,54],giro:Math.atan2(dy,dx),cor:c,f:.9,t:.5,d:[1]});await F.anima(340,x=>{const k=io(x);f.r=[v[0]+dx*k*.5,v[1]+dy*k*.5,lg*k,54];f.f=.9*Math.sin(Math.min(1,x*1.1)*Math.PI*.9)});F.tiraQ(f);F.q({tipo:1,r:[m[0],m[1],m[2]*1.9,m[2]*1.9],cor:c,f:.7,dur:420});mid.animate([{scale:1},{scale:1.07},{scale:1}],{duration:220})}
  else{const h=i?hb:ha,x0=h.lx;await F.anima(360,x=>{h.cinza=L(i?1:.35,0,x);h.claro=L(.55,1,x);h.brilho=.7*Math.sin(x*Math.PI);h.lx=L(x0,x0*.62,so(x))})}
  if(ok[0]&&ok[1])confirma()}
 async function confirma(){if(fim)return;fim=1;w.classList.add("vai");const m=cp(),R=vs==1?m[2]*.72:m[2]*.55;
  if(vs==1){for(const s of[0,1]){const v=V(q(".s"+s+" .ace"));F.q({tipo:5,r:[(v[0]+m[0])/2,(v[1]+m[1])/2,Math.hypot(v[0]-m[0],v[1]-m[1]),110],giro:Math.atan2(m[1]-v[1],m[0]-v[0]),cor:s?VERMS:cor,f:.9,dur:420})}await F.espera(200)}
  else{ha.gira=hb.gira=0;const p=V(q(".acsel")),x0=[ha.lx,hb.lx];await F.anima(210,x=>{const e=x*x*x;[ha,hb].forEach((c,i)=>{c.r=[p[0]+L(x0[i],0,e),p[1],p[2],p[2]];c.gz*=1-e})});F.q({tipo:5,r:[p[0],p[1],p[2]*1.25,90],giro:Math.PI/2-.22,cor:[1,.9,.75],f:1.1,dur:520,so:2});F.anima(700,x=>{ha.brilho=hb.brilho=.8*(1-x);ha.luz=hb.luz=L(-1,1.8,x)});ha.alfa=hb.alfa=1}
  X.treme(4,200);X.batida([m[0],m[1],R,R],[1,.86,.62],.4);F.q({tipo:12,r:[m[0],m[1],R*4.6,R*4.6],cor:[1,.84,.6],f:.45,dur:1300,so:0});F.anima(900,x=>{B.festa=Math.sin(x*Math.PI)*.8;B.brilho=.10*(1-x)});
  q(".act").textContent="A partida começa em";q(".s1 b").textContent=o.op;q(".acc small").textContent="";q(".acf").animate([{opacity:1},{opacity:0}],{duration:160,fill:"forwards"});an.style.transition="none";
  for(let n=3;n>0;n--){num.textContent=n;num.classList.add("ct");num.animate([{transform:"scale(1.9)",opacity:0},{transform:"scale(1)",opacity:1,offset:.22},{transform:"scale(.96)",opacity:1,offset:.82},{transform:"scale(.7)",opacity:0}],{duration:900,fill:"both"});F.q({tipo:1,r:[m[0],m[1],R*2.6,R*2.6],cor:n==1?DOURO:cor,f:.55,dur:640});await F.anima(900,x=>{an.style.strokeDashoffset=100*x})}}
 q(".acg").onclick=()=>aceita(0);w.aceita=aceita;w.tempo=tempo;w.sai=async()=>{const a=B.luz;for(const c of[ha,hb])if(c){c.gira=0;F.anima(200,x=>{c.alfa=1-x}).then(()=>F.tira(c))}F.anima(300,x=>{B.luz=L(a,1,x)});w.animate([{opacity:1},{opacity:0}],{duration:220,fill:"forwards"});await F.espera(230);w.remove()};q(".acr").onclick=()=>w.sai();tempo(20);await F.espera(360);return w}

/* ---------- pontos da partida: do numero para a barra, da barra para o emblema ---------- */
async function pontos(w,o){document.body.append(w);const c=o.win?B.cor:VERMS,n=$("#rkptv",w),f=$("#rkptf",w),pr=$("#rkptpr",w),b=$(".rkptn b",w),em=$(".rkptm .rke",w);w.className=o.win?"v":"d";b.textContent=o.win?"+":"−";n.textContent=0;n.classList.remove("fim");f.style.transition="none";f.style.width=o.de+"%";pr.textContent=o.num?o.num(o.de):o.de;const lz=B.luz;F.anima(260,x=>{B.luz=L(lz,.5,x)});const z=await vivo(em,o.rk);
 $(".rkptbx",w).animate([{opacity:0,transform:"translateY(18px) scale(.97)"},{opacity:1,transform:"none"}],{duration:300,easing:"cubic-bezier(.2,.8,.3,1)"});await F.espera(320);const a=V($(".rkptn",w)),v=V($(".rkptbar",w)),x0=v[0]-v[2]/2,px=k=>x0+v[2]*k/100;
 if(o.win)F.p({r:[a[0],a[1],a[2]*.8,a[3]*.5],n:130,tipo:4,alvo:[px((o.de+o.ate)/2),v[1]],dur:620,jan:900,tam:2.2,cor:c,f:.9});else F.p({r:[px((o.de+o.ate)/2),v[1],v[2]*Math.abs(o.de-o.ate)/100,6],n:60,tipo:2,ang:Math.PI/2,abre:.6,vel:60,grav:160,dur:900,jan:900,tam:3.2,cor:c,f:.8});
 const h=F.q({tipo:0,r:[px(o.de),v[1],90,60],cor:c,f:.9,t:.5,d:[.9]});await F.anima(1250,x=>{const e=so(x),k=L(o.de,o.ate,e);n.textContent=Math.round(o.pts*e);pr.textContent=o.num?o.num(k):Math.round(k);f.style.width=k+"%";h.r[0]=px(k);h.f=.9*(1-x*x*x)});F.tiraQ(h);n.classList.add("fim");
 if(o.win){const m=V(em);F.q({tipo:1,r:[px(o.ate),v[1],150,150],cor:c,f:.7,dur:460});X.rastro([px(o.ate),v[1]],m,c,380,30,.4);await F.espera(380);F.anima(520,x=>{z.pulso=.55*Math.sin(x*Math.PI)});F.q({tipo:1,r:[m[0],m[1],m[2]*1.7,m[2]*1.7],cor:c,f:.35,dur:560})}else{const l=$(".rkptbx",w);l.animate([[0],[-5],[4],[-2],[0]].map(([x])=>({transform:`translateX(${x}px)`})),{duration:240})}
 return z}

/* ---------- subida de elo: Tempestade ----------
   um raio desce do ceu para cada peça; ela nasce em brasa e esfria. O ultimo raio crava a gema.
   divisao = curta e contida; rank novo = arena inteira acende; Monarca = a tempestade fecha em volta dele */
const ORD=["placa","moldura","asaE","asaD","topo","gema"],NP={gema:1,moldura:2,topo:3,asaD:4,placa:5,asaE:6},DIRP={moldura:[0,0],asaE:[-1,0],asaD:[1,0],topo:[0,-1],placa:[0,1],gema:[0,0]};
async function elo(w,de,para){document.body.append(w);const el=$(".rke",w),K="rk_"+para[0]+"_"+para[1],kd="rk_"+de[0]+"_"+de[1],novo=para[0]!=de[0],mon=para[0]==7,c=RKC3[para[0]],g=D.g[K],G=geoR(K);w.style.setProperty("--rk","rgb("+c.map(x=>Math.round(255*Math.min(1,x*.7+.36)))+")");const tx=$$(".rkprtt,.rkprn,.rkprsub,.rkprgo",w);X.some(...tx);$$(".rkprglow",w).forEach(e=>e.style.display="none");$("img",el).style.visibility="hidden";$$(".rkeG,.rkeL",el).forEach(e=>e.style.display="none");
 const[ia,ib]=await Promise.all([F.tex(im(kd)),F.tex(im(K))]),v=V(el),S=v[2]*(novo?1.18:1.05),cx=v[0],cy=v[1],lz=B.luz;B.vai("promo",900);document.body.classList.add("cer");F.anima(500,x=>{B.luz=L(lz,novo?.5:.6,io(x))});w.animate([{backgroundColor:"#05040800"},{backgroundColor:"#05040866"}],{duration:400,fill:"forwards"});
 const a=F.carta({r:[cx,cy,S,S],im:ia,raio:0,verso:0,metal:1,alfa:0,so:1,cor:RKC3[de[0]]});await F.anima(260,x=>{a.alfa=x});await F.espera(260);const nu=[.10,.09,.13];
 for(let i=0;i<(novo?4:2);i++)F.q({tipo:6,r:[cx+(i-(novo?1.5:.5))*S*.9,cy-S*(novo?.95:.85),S*2.1,S*.95],cor:nu,f:.85,dur:novo?4300:3000,d:[1.3+i*.2],so:0});
 F.p({r:[cx,cy,S*2.2,S*2],n:150,tipo:4,alvo:[cx,cy],dur:640,jan:300,tam:2,cor:c,f:.8});await F.anima(420,x=>{a.brilho=x*.6;a.r=[cx+Math.sin(x*50)*1.5*x,cy,S*(1-x*.35),S*(1-x*.35)];a.alfa=x>.6?(1-x)/.4:1;a.luzA=-2.2+x*4});F.tira(a);F.q({tipo:1,r:[cx,cy,S*1.2,S*1.2],cor:c,f:.6,dur:420});
 const P=ORD.filter(p=>g[6].includes(p)),pas=novo?270:190,cs=[];
 P.forEach((p,i)=>{const gm=p=="gema",d=DIRP[p],x=cx+(g[0]-50)/100*S+d[0]*(g[4]+8)/100*S,y=cy+((p=="moldura"?g[1]-g[5]*.8:g[1])-50)/100*S+d[1]*(g[5]+(d[1]>0?4:9))/100*S,at=i*pas+(gm?(novo?260:90):0),q=F.carta({r:[cx,cy,S,S],im:ib,raio:0,verso:0,metal:1,...G,geo2:[G.geo2[0],G.geo2[1],NP[p],40],alfa:0,cor:c,so:gm?3:2});cs.push(q);
  F.q({tipo:5,r:[x+(novo?(i%2?1:-1)*S*.10:0),y/2,y,gm?190:130],giro:Math.PI/2,cor:c,f:gm?1.25:.85,dur:gm?420:300,at,so:0});
  F.anima(1,()=>{},at+60).then(()=>{const f=F.q({tipo:0,r:[x,y,S*(gm?1.7:.8),S*(gm?1.7:.8)],cor:c,f:gm?.8:.5,d:[1],t:.5});F.anima(300,z=>{f.f=(gm?.8:.5)*(1-z)*(1-z)}).then(()=>F.tiraQ(f));F.p({r:[x,y,S*.12,S*.08],n:gm?120:46,vel:gm?620:360,grav:460,dur:760,tam:2.1,cor:c,f:.95});F.q({tipo:1,r:[x,y,S*(gm?1.15:.45),S*(gm?1.15:.45)],cor:c,f:gm?.55:.4,dur:gm?620:360});X.treme(gm?(novo?7:4):2,gm?240:110);F.anima(200,z=>{B.brilho=(gm?.16:.07)*(1-z)});F.anima(gm?900:700,z=>{q.alfa=Math.min(1,z*9);q.calor=Math.pow(1-z,1.5);q.brilho=.5*Math.pow(1-z,3);const k=1+(gm?.5:.16)*Math.pow(1-Math.min(1,z*3.2),2);q.r=[cx+(d[0]*S*.10)*Math.pow(1-Math.min(1,z*3),2),cy+(d[1]*S*.10)*Math.pow(1-Math.min(1,z*3),2),S*k,S*k];q.luzA=-2.2+z*1.6})})});
 await F.espera((P.length-1)*pas+(novo?260:90)+380);
 F.q({tipo:12,r:[cx,cy,S*(novo?5.2:3.2),S*(novo?5.2:3.2)],cor:c,f:novo?.45:.28,dur:novo?2600:1500,so:0});
 if(novo){F.q({tipo:4,r:[cx,cy*.5,S*1.2,cy],cor:c,f:.22,dur:800,so:0});F.p({r:[cx,cy+S*.6,S*2.6,20],n:180,tipo:1,vel:190,abre:.35,grav:-50,dur:2300,jan:2100,tam:3.8,cor:c,f:.9});F.anima(3000,x=>{B.festa=Math.min(1,x*6)*(1-Math.max(0,(x-.6)/.4))});F.q({tipo:1,r:[cx,cy,S*2.2,S*2.2],cor:c,f:.32,dur:900,at:140});F.anima(700,x=>{B.luz=L(.5,1.15,io(x))});
  if(mon)[-.6,.55,-.3,.32].forEach((k,i)=>{const x=cx+k*S*1.5,y1=cy-S*.42,x1=cx+k*S*.12;F.q({tipo:5,r:[(x+x1)/2,y1/2,Math.hypot(x-x1,y1),150],giro:Math.atan2(y1,x1-x),cor:i%2?DOURO:c,f:.85,dur:520,at:i*150,so:0});F.anima(160,z=>{B.brilho=.10*(1-z)},i*150)})}
 F.anima(700,x=>{cs.forEach(q=>{q.luz=L(-1.2,2,x)})});
 X.mostra(...tx);$(".rkprn",w).animate([{opacity:0,transform:"translateY(10px) scale(1.12)",filter:"brightness(3)"},{opacity:1,transform:"none",filter:"none"}],{duration:420,easing:"cubic-bezier(.2,.8,.3,1)"});sobe($(".rkprtt",w),0,-10);sobe($(".rkprsub",w),180);sobe($(".rkprgo",w),320);brilha($(".rkprgo",w),900);
 const z=await vivo(el,K,{entra:0});$("canvas",el).style.scale=S/v[2];await F.anima(360,x=>{z.entra=x;cs.forEach(q=>q.alfa=1-x*x)});cs.forEach(F.tira);return z}

/* ---------- maestria: pontos e Forja ---------- */
async function ganho(w,L_){document.body.append(w);const it=$$(".mxgni",w);sobe($(".mxgnbx",w),0,16);it.forEach((e,i)=>{lado(e,60+i*70,-24);const b=$(".mxgnb i",e),m=$("em",e),o=L_[i];b.style.transition="none";b.style.width=o.a+"%";m.textContent="+0"});await F.espera(360);
 await Promise.all(it.map((e,i)=>{const o=L_[i],b=$(".mxgnb i",e),m=$("em",e),v=V(b.parentNode),x0=v[0]-v[2]/2,c=o.sobe?DOURO:[.95,.62,.70],h=F.q({tipo:0,r:[x0,v[1],60,40],cor:c,f:.8,t:.5,d:[.9]});let foi=0;return F.anima(1500,x=>{const y=so(x);let k=o.sobe?(x<.55?L(o.a,100,x/.55):L(0,o.b,(x-.55)/.45)):L(o.a,o.b,y);if(o.sobe&&x>=.55&&!foi){foi=1;X.contorno(e,DOURO,{f:.8,dur:800});F.p({r:[v[0]+v[2]/2,v[1],10,10],n:50,vel:300,grav:300,dur:650,tam:2,cor:DOURO,f:.9})}b.style.width=k+"%";m.textContent="+"+Math.round(o.t*y);h.r[0]=x0+v[2]*k/100;h.f=.8*(1-x*x)}).then(()=>F.tiraQ(h))}));await F.espera(420)}
const ORM=["base","moldura","asaE","asaD","fita","simbolo"],NM={simbolo:1,moldura:2,fita:3,asaD:4,base:5,asaE:6},DM={moldura:[0,0],asaE:[-1,0],asaD:[1,0],fita:[0,-1],base:[0,1],simbolo:[0,0]};
async function forja(w,n){document.body.append(w);const el=$(".mz",w),K="mx_"+String(n).padStart(2,"0"),kd="mx_"+String(n-1).padStart(2,"0"),c=MZC(n),g=D.mz[n],G=geoM(n),FO=[1,.55,.18],tx=$$(".mxfbx>b,.mxfbx>span,.mxfbx>small,.mxfbx>em",w);X.some(...tx);$("img",el).style.visibility="hidden";$$(".mzM,.mzG,.mzL,.mzS,.mzT,.mzR",el).forEach(e=>e.style.display="none");el.classList.remove("mzSub");
 const[ia,ib]=await Promise.all([F.tex(im(kd)),F.tex(im(K))]),v=V(el),S=v[2]*1.12,cx=v[0],cy=v[1],lz=B.luz;B.vai("mx",900);document.body.classList.add("cer");F.anima(500,x=>{B.luz=L(lz,.6,x)});
 const a=F.carta({r:[cx,cy,S,S],im:ia,raio:0,verso:0,metal:1,alfa:0,so:1});await F.anima(240,x=>{a.alfa=x});await F.espera(240);
 /* a medalha antiga volta para o fogo */
 F.p({r:[cx,cy+S*.35,S*.7,20],n:110,tipo:1,vel:200,abre:.35,grav:-60,dur:1100,jan:800,tam:3.6,cor:FO,f:1.1});await F.anima(620,x=>{a.calor=io(Math.min(1,x*1.3));a.r=[cx,cy+x*x*10,S*(1-.10*x),S*(1-.10*x)];a.alfa=x>.75?(1-x)*4:1});F.tira(a);
 const br=F.q({tipo:0,r:[cx,cy,S*1.8,S*1.6],cor:FO,f:.55,t:.5,so:0,d:[0]}),cs=[];
 ORM.forEach((p,i)=>{const ul=p=="simbolo",at=120+i*250,d=DM[p],x=cx+(g[0]-50)/100*S+d[0]*(g[3]+8)/100*S,y=cy+(g[1]-50)/100*S+d[1]*(g[3]+8)/100*S,q=F.carta({r:[cx,cy,S,S],im:ib,raio:0,verso:0,metal:1,...G,geo2:[G.geo2[0],G.geo2[1],NM[p],38],alfa:0,cor:c,so:ul?3:2});cs.push(q);
  F.anima(140,z=>{const k=1+.7*(1-z*z);q.alfa=Math.min(1,z*3);q.calor=1;q.r=[cx+d[0]*S*.25*(1-z),cy-S*.30*(1-z*z),S*k,S*k];q.z=0},at).then(()=>{q.r=[cx,cy,S,S];
   /* martelada */
   F.q({tipo:1,r:[x,y,S*(ul?1.3:.8),S*(ul?.8:.42)],cor:[1,.8,.5],f:ul?.9:.65,dur:ul?460:300});const f=F.q({tipo:0,r:[x,y,S*.9,S*.7],cor:FO,f:1.2,d:[1],t:.5});F.anima(220,z=>{f.f=1.2*(1-z)*(1-z)}).then(()=>F.tiraQ(f));F.p({r:[x,y,S*.10,6],n:ul?110:62,ang:-Math.PI/2,abre:1.25,vel:ul?640:480,grav:980,dur:780,tam:2.1,cor:FO,f:1.15});X.treme(ul?4:2,110);[...cs].forEach(o=>F.anima(110,z=>{o.r=[cx,cy+Math.sin(z*Math.PI)*2.5,S*(1+.012*Math.sin(z*Math.PI)),S*(1-.02*Math.sin(z*Math.PI))]}));
   F.anima(560,z=>{q.calor=L(1,.34,so(z));br.f=.55+.35*Math.sin(z*Math.PI)})})});
 await F.espera(120+5*250+140+430);
 /* tempera: o vapor sobe, o metal esfria e a luz passa por cima */
 for(const s of[-1,1])F.q({tipo:6,r:[cx+s*S*.28,cy-S*.12,S*1.0,S*1.2],cor:[.62,.66,.74],f:.32,dur:1500,d:[1.4],so:2});F.p({r:[cx,cy+S*.1,S*.7,S*.4],n:26,tipo:6,vel:90,abre:.5,grav:-60,dur:1300,jan:300,tam:S*.13,cor:[.6,.64,.72],f:.22});F.anima(520,x=>{br.f=.5*(1-x)}).then(()=>F.tiraQ(br));
 await F.anima(560,x=>{cs.forEach(q=>{q.calor=.34*(1-io(x));q.luzA=-2.2+x*2.4})});F.q({tipo:12,r:[cx,cy,S*3.2,S*3.2],cor:c,f:n>=9?.7:.4,dur:1900,so:0});F.q({tipo:1,r:[cx,cy,S*2.2,S*2.2],cor:c,f:.75,dur:700});F.p({r:[cx,cy,S*.6,S*.6],n:n>=9?110:60,tipo:3,vel:190,dur:1500,tam:3.6,cor:c,f:1});F.anima(620,x=>{cs.forEach(q=>q.luz=L(-1.2,2,x))});if(n==10)F.anima(2600,x=>{B.festa=Math.sin(x*Math.PI)*.8});
 X.mostra(...tx);tx.forEach((e,i)=>sobe(e,i*70,12));const z=await vivo(el,K,{entra:0});$("canvas",el).style.scale=1.12;await F.anima(320,x=>{z.entra=x;cs.forEach(q=>q.alfa=1-x*x)});cs.forEach(F.tira);return z}

/* todos os ranks ou todas as medalhas lado a lado, com o efeito parado de cada um */
async function vitrine(t,L_){const w=document.createElement("div");w.className="vt";w.innerHTML="<h2>"+t+"</h2><div class='vtg'>"+L_.map(x=>"<div class='vti'><div class='vte' data-k='"+x[0]+"'></div><b>"+x[1]+"</b></div>").join("")+"</div>";document.body.append(w);document.body.classList.add("cer");const lz=B.luz;F.anima(400,x=>{B.luz=L(lz,.45,x)});B.vai(L_[0][0][0]=="m"?"mx":"top",800);$$(".vti",w).forEach((e,i)=>sobe(e,i*60,20,360));for(const e of $$(".vte",w))await vivo(e,e.dataset.k);return w}
return{entra,posto,escolhe,busca,achou,pontos,elo,ganho,forja,vitrine,vivo,limpaEm,quadroEm,ELOS:SUBIDAS(F,X,B,{im,geoR,g:D.g,vivo,sobe}),para(){onda++},get ems(){return EMS}}}

/* subidas de rank: 4 versoes. Todas usam as pecas reais do emblema e terminam no emblema vivo do rank novo.
   P.novo = subiu de rank (completa) · senao, so de divisao (curta) · P.mon = chegou a Monarca (tem um final proprio) */
function SUBIDAS(F,X,B,{im,geoR,g:GE,vivo,sobe}){const{V,L,io,so}=X,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],OURO_=[1,.78,.36],PC={gema:1,moldura:2,topo:3,asaD:4,placa:5,asaE:6};
const mis=(a,b,x)=>a.map((v,i)=>L(v,b[i],x));
async function palco(w,de,para,cam){document.body.append(w);document.body.classList.add("cer");const el=$(".rke",w),K="rk_"+para.join("_"),kd="rk_"+de.join("_"),c=RKC3[para[0]],c0=RKC3[de[0]],tx=$$(".rkprtt,.rkprn,.rkprsub,.rkprgo",w);w.style.setProperty("--rk","rgb("+c.map(x=>Math.round(255*Math.min(1,x*.7+.36)))+")");X.some(...tx);$$(".rkprglow,.rkeG,.rkeL",w).forEach(e=>e.style.display="none");$("img",el).style.visibility="hidden";w.style.background="none";
 const[ia,ib]=await Promise.all([F.tex(im(kd)),F.tex(im(K))]),v=V(el),novo=para[0]!=de[0],P={w,el,K,tx,c,c0,ia,ib,v,novo,mon:para[0]==7&&novo,S0:v[2]*(novo?1.12:1.05),S:v[2]*(novo?1.12:1.05)*(1+Math.max(0,1-GE[K][5]/34)*.7),cx:v[0],cy:v[1],g:GE[K],G:geoR(K),G0:geoR(kd)};
 const lz=B.luz,co=B.cor.slice();B.vai(cam,900);F.anima(600,x=>{B.luz=L(lz,.5,io(x));B.cor=mis(co,c0,x)});
 P.velha=()=>F.carta({r:[P.cx,P.cy,P.S0,P.S0],tm:P.S0,im:ia,raio:0,verso:0,metal:1,alfa:0,so:3,cor:c0});
 P.nova=(n=0,o={})=>F.carta({r:[P.cx,P.cy,P.S,P.S],tm:P.S,im:ib,raio:0,verso:0,metal:1,...P.G,geo2:[P.G.geo2[0],P.G.geo2[1],n,40],alfa:0,cor:c,so:2,...o});return P}
/* brilho que nasce e some no mesmo lugar */
const clarao=(x,y,t,c,f,ms,so_=0)=>{const q=F.q({tipo:0,r:[x,y,t,t],cor:c,f,d:[1],t:.5,so:so_});F.anima(ms,z=>{q.f=f*(1-z)*(1-z)}).then(()=>F.tiraQ(q))};
const torcida=P=>{if(!P.novo)return F.anima(700,x=>{B.luz=L(.5,.8,io(x));B.festa=Math.sin(x*Math.PI)*.35});F.anima(3200,x=>{B.festa=Math.min(1,x*7)*(1-Math.max(0,(x-.6)/.4))});return F.anima(800,x=>{B.luz=L(.5,.88,io(x))})};
/* troca a peça desenhada pelo emblema vivo e passa os efeitos para tras do texto */
async function fecha(P,cs){const z=await vivo(P.el,P.K,{entra:0});$("canvas",P.el).style.scale=P.S/P.v[2];await F.anima(300,x=>{z.entra=x;cs.forEach(q=>q.alfa=1-x*x)});cs.forEach(F.tira);FXCV.style.zIndex=9100;X.mostra(...P.tx);const[tt,n]=[$(".rkprtt",P.w),$(".rkprn",P.w)];n.animate([{opacity:0,transform:"translateY(12px) scale(1.10)",filter:"brightness(2.6)"},{opacity:1,transform:"none",filter:"none"}],{duration:400,easing:"cubic-bezier(.2,.8,.3,1)"});sobe(tt,0,-10);sobe($(".rkprsub",P.w),160);sobe($(".rkprgo",P.w),280);return z}
const raios=(P,k=1)=>{F.q({tipo:12,r:[P.cx,P.cy,P.S*(P.novo?4.6:3)*k,P.S*(P.novo?4.6:3)*k],cor:P.c,f:P.novo?.42:.26,dur:P.novo?2800:1600,so:0});F.p({r:[P.cx,P.cy,P.S*.7,P.S*.7],n:P.novo?110:50,tipo:3,vel:230,grav:-20,dur:1900,tam:3.6,cor:P.c,f:.9})};

/* 1. LIMITE: o emblema antigo racha de dentro para fora, a luz do rank novo vaza e ele estoura */
async function limite(w,de,para){const P=await palco(w,de,para,"promo"),{cx,cy,S,c}=P,a=P.velha();await F.anima(280,x=>{a.alfa=x;a.luzA=-2.2+x});a.foco=.42;a.iy=(P.g[1])/100;a.cor=c;const n=P.novo?3:2;
 const casca=async(k,cc,golpes,ms)=>{const h=F.q({tipo:0,r:[cx,cy,S*1.7,S*1.7],cor:cc,f:0,d:[.2],t:.5,so:0});for(let i=0;i<golpes;i++){const r0=k.racha,b0=h.f;X.treme(2+i,130);F.p({r:[cx,cy,S*.42,S*.5],n:26+i*18,tipo:5,vel:260+i*90,grav:520,dur:800,tam:4.6,cor:mis(k===a?P.c0:[.8,.84,.92],[1,1,1],.25),f:.9});F.p({r:[cx,cy,S*.3,S*.3],n:50,vel:330,dur:520,tam:1.9,cor:cc,f:.9});
   await F.anima(ms-i*50,x=>{const p=Math.pow(1-x,3);k.racha=L(r0,[.34,.66,1.05][i+3-golpes],so(Math.min(1,x*2.2)));k.brilho=.42*p+.06*(i+1);k.r=[cx,cy,k.tm*(1+.055*p),k.tm*(1+.055*p)];h.f=L(b0,.16*(i+1),so(x))+.25*p})}
  /* a luz empurra: treme cada vez mais e para por um instante antes de estourar */
  await F.anima(420,x=>{const t=x*x*S*.010;k.r=[cx+Math.sin(x*71)*t,cy+Math.cos(x*83)*t,k.tm*(1+.03*x),k.tm*(1+.03*x)];k.brilho=.18+x*x*.65;h.f=L(.5,.95,x*x)});await F.anima(90,x=>{k.r[2]=k.r[3]=k.tm*(1.03-.09*so(x))});F.tiraQ(h)};
 const estoura=(k,cc,f=1)=>{k.so=4;k.brilho=.25;k.racha=0;k.forca=S*3.1*f;k.peso=S*1.7;F.anima(1500,x=>{k.quebra=.001+x*1.72}).then(()=>F.tira(k));clarao(cx,cy,S*2.3,cc,1.0*f,380);F.q({tipo:1,r:[cx,cy,S*2.1*f,S*2.1*f],cor:cc,f:.42,dur:700});F.p({r:[cx,cy,S*.4,S*.4],n:170,vel:S*3.4*f,grav:420,dur:900,tam:2.3,cor:cc,f:1});X.treme(P.novo?6:4,230);F.anima(240,x=>{B.brilho=.13*(1-x)})};
 await casca(a,c,n,P.novo?330:270);const nasce=(k,prata)=>F.anima(760,x=>{k.alfa=Math.min(1,x*9);const e=1+.16*Math.pow(1-x,2)*Math.cos(x*8);k.r=[cx,cy,S*e,S*e];k.brilho=1.15*Math.pow(1-x,2.6);k.luzA=-2.4+x*2;if(prata)k.cinza=1});
 if(P.mon){/* Monarca: por baixo ainda ha uma casca de prata; so depois dela vem o ouro e o roxo */const k=P.nova(0,{cor:OURO_,foco:.42,iy:P.g[1]/100});estoura(a,[.86,.9,1],.8);await nasce(k,1);await F.espera(120);await casca(k,OURO_,2,260);const b=P.nova();estoura(k,OURO_);raios(P);torcida(P);await nasce(b);return fecha(P,[b])}
 const b=P.nova();estoura(a,c);raios(P);torcida(P);await nasce(b);return fecha(P,[b])}

/* 2. CONSTELACAO: a arena apaga, estrelas surgem, um fio liga as pontas do emblema e a poeira de estrelas vira metal */
const pontas=async(u,n)=>{const i=new Image;i.src=u;await i.decode();const c=document.createElement("canvas"),N=96;c.width=c.height=N;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(i,0,0,N,N);const d=x.getImageData(0,0,N,N).data;let sx=0,sy=0,m=0;for(let q=0;q<N*N;q++)if(d[q*4+3]>110){sx+=q%N;sy+=q/N|0;m++}sx/=m;sy/=m;
  /* silhueta por angulo e, depois, so os cantos que mais mudam o desenho */
  const R=Array.from({length:72},(_,k)=>{const a=k/72*6.2832-1.5708;let r=N*.75;for(;r>0;r-=.5){const X_=Math.round(sx+Math.cos(a)*r),Y=Math.round(sy+Math.sin(a)*r);if(X_>=0&&Y>=0&&X_<N&&Y<N&&d[(Y*N+X_)*4+3]>110)break}return[(sx+Math.cos(a)*r)/N,(sy+Math.sin(a)*r)/N]});let P=R.slice();const ar=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]));while(P.length>n){let k=0,v=9;P.forEach((p,i)=>{const z=ar(P[(i+P.length-1)%P.length],p,P[(i+1)%P.length]);if(z<v){v=z;k=i}});P.splice(k,1)}return P};
async function constela(w,de,para){const P=await palco(w,de,para,"ceu"),{cx,cy,S,c,novo}=P,W=innerWidth,H=innerHeight,a=P.velha(),pt=(await pontas(im(P.K),novo?17:12)).map(p=>[cx+(p[0]-.5)*S,cy+(p[1]-.5)*S]);await F.anima(280,x=>{a.alfa=x});
 F.anima(700,x=>{B.luz=L(.5,.17,io(x))});F.p({r:[cx,cy,S*.55,S*.6],n:240,tipo:3,ang:-Math.PI/2,abre:.7,vel:330,grav:-120,dur:1500,jan:420,tam:3.2,cor:P.c0,f:1});await F.anima(560,x=>{a.alfa=1-x*x;a.brilho=x*.5;a.r=[cx,cy-x*x*18,P.S0,P.S0];a.cinza=x*.4});F.tira(a);
 const tot=novo?2900:2050,ini=novo?1.35:.78;for(let i=0;i<4;i++)F.p({tipo:7,r:[W/2,H*.42,W*1.05,H*.95],trilha:[cx,cy,S,S],ang:ini,abre:novo?.55:.35,vel:.62,grav:P.ib.i,dur:tot,n:2047,tam:Math.max(1.5,S*.0060),cor:[P.g[1]/100+.03,Math.min(.5,P.g[4]/100+.12),Math.min(.5,P.g[5]/100+.13)],f:.95});
 const E=pt.map((p,i)=>F.q({tipo:16,r:[p[0],p[1],0,0],cor:mis(c,[1,1,1],.3),f:0,t:.5,so:2})),passo=novo?46:34;E.forEach((q,i)=>F.anima(260,x=>{const k=S*.17*(1+.9*Math.pow(1-x,2));q.r[2]=q.r[3]=k;q.f=x*.95},i*passo));
 const fios=pt.map((p,i)=>{const b=pt[(i+1)%pt.length],dx=b[0]-p[0],dy=b[1]-p[1],q=F.q({tipo:15,r:[(p[0]+b[0])/2,(p[1]+b[1])/2,Math.hypot(dx,dy),13],giro:Math.atan2(dy,dx),cor:c,f:0,t:0,so:2});F.anima(150,x=>{q.f=.9;q.t=x},160+i*passo);return q});
 if(P.mon){/* Monarca: uma coroa de estrelas se acende por cima */const k=[[-.13,0],[-.16,.78],[-.07,.36],[0,1],[.07,.36],[.16,.78],[.13,0]].map(p=>{const y=cy+(P.g[1]-P.g[5]-50)/100*S-10;return[cx+p[0]*S,y-p[1]*Math.max(24,Math.min(S*.15,y-62))]});k.forEach((p,i)=>{const q=F.q({tipo:16,r:[p[0],p[1],0,0],cor:OURO_,f:0,t:.5,so:2});E.push(q);F.anima(240,x=>{q.r[2]=q.r[3]=S*.11;q.f=x},620+i*50);const b=k[(i+1)%7],dx=b[0]-p[0],dy=b[1]-p[1],f=F.q({tipo:15,r:[(p[0]+b[0])/2,(p[1]+b[1])/2,Math.hypot(dx,dy),13],giro:Math.atan2(dy,dx),cor:OURO_,f:0,t:0,so:2});fios.push(f);F.anima(150,x=>{f.f=.9;f.t=x},700+i*50)})}
 await F.espera(tot-520);
 /* a poeira assenta e vira metal: a luz varre de baixo para cima */
 const b=P.nova();F.anima(620,x=>{[...E,...fios].forEach(q=>{q.f*=x>.5?.86:.985})}).then(()=>[...E,...fios].forEach(F.tiraQ));clarao(cx,cy,S*1.8,c,.55,700);raios(P,.9);torcida(P);F.anima(900,x=>{B.brilho=.08*Math.sin(x*Math.PI)});await F.anima(720,x=>{b.alfa=io(Math.min(1,x*1.7));b.brilho=.55*Math.pow(1-x,2);b.luz=L(-1.1,1.6,io(x));b.luzA=-2.6+x*2.4});return fecha(P,[b])}

/* 3. ESTANDARTE: a bandeira do rank antigo se solta, a do novo desenrola na arena e o emblema sai do bordado */
async function estandarte(w,de,para){const P=await palco(w,de,para,"pano"),{cx,cy,S,c,novo}=P,W=innerWidth,lg=Math.min(P.S0*.96,W*.80),top=-14,alt=V(P.tx[0])[1]-V(P.tx[0])[3]/2-6-top,bor=Math.min(cy-top,alt-lg*.66),bx=(x,l,h,o)=>F.carta({r:[x,top+h/2,l,h],raio:0,verso:0,pano:1,solta:0,borY:bor,so:0,...o});
 const v=bx(cx,lg,alt,{im:P.ia,cor:P.c0});await F.anima(420,x=>{v.solta=so(x);v.alfa=Math.min(1,x*5)});v.solta=1;await F.espera(novo?260:160);let b1=v;
 if(novo){/* a corda arrebenta */F.p({r:[cx,2,lg,6],n:60,tipo:2,ang:Math.PI/2,abre:.9,vel:200,grav:420,dur:900,tam:4,cor:OURO_,f:.9});F.anima(720,x=>{v.r[1]=top+alt/2+x*x*x*innerHeight*1.35;v.gz=.16*x*x;v.gx=-.5*x*x;v.pano=1+x*1.6;v.claro=1-x*.4}).then(()=>F.tira(v));await F.espera(260);
  const desce=(x,l,h,o,at)=>{const n=bx(x,l,h,{im:P.ib,cor:c,...o});n.alfa=0;return F.anima(620,z=>{n.alfa=1;n.solta=Math.min(1,z<.86?1.03*Math.pow(z/.86,1.7):1);n.pano=1+1.1*Math.sin(z*Math.PI)},at).then(()=>{n.solta=1;X.treme(l>lg*.8?5:2,170);F.p({r:[x,top+h-l*.1,l*.8,8],n:l>lg*.8?90:40,tipo:3,vel:190,grav:-10,dur:1300,tam:3.4,cor:mis(c,OURO_,.5),f:.9});F.anima(900,z=>{n.pano=1+.9*Math.pow(1-z,2)*Math.cos(z*9)});return n})};
  if(P.mon)for(const s of[-1,1])desce(cx+s*lg*1.02,lg*.62,alt*.80,{so:-1,borY:bor*.78,claro:.72},190);b1=await desce(cx,lg,alt,{},0)}
 else{/* so a divisao: a mesma bandeira e um bordado novo, feito fio a fio */await F.anima(260,x=>{v.bordado=1-x});v.tex=P.ib.i;const y0=cy-S*.42;F.p({r:[cx,cy,S*.6,S*.7],n:90,tipo:3,vel:60,dur:900,jan:350,tam:2.8,cor:OURO_,f:.9});F.q({tipo:7,r:[cx,cy,S*1.1,46],cor:OURO_,f:.7,dur:420});await F.anima(380,x=>{v.bordado=x;v.brilho=.5*Math.sin(x*Math.PI)})}
 torcida(P);await F.espera(novo?220:80);
 /* o bordado acende e o metal se solta do tecido */
 await F.anima(330,x=>{b1.brilho=io(x)*.95});const k=P.nova(0,{so:3}),e0=lg*.80/P.S;clarao(cx,top+bor,S*1.4,c,.6,480);F.q({tipo:1,r:[cx,cy,S*1.7,S*1.7],cor:c,f:.34,dur:760});raios(P);F.p({r:[cx,cy,S*.5,S*.5],n:120,vel:S*2.2,grav:380,dur:800,tam:2.1,cor:OURO_,f:.95});
 await F.anima(820,x=>{const h=x<.38?so(x/.38):1,q=x<.38?0:(x-.38)/.62;k.alfa=Math.min(1,x*8);k.z=L(0,230,h)*(1-io(q));const s=S*L(e0,1,so(x));k.r=[cx,L(top+bor,cy,io(x)),s,s];k.gy=.42*Math.sin(x*Math.PI*1.5)*(1-x);k.gx=-.22*Math.sin(x*Math.PI);k.brilho=.95*Math.pow(1-x,2.5);k.luzA=-2.6+x*2.4;b1.brilho=.95*(1-x);b1.bordado=1-io(x);b1.claro=1-.34*io(x)});if(!P.mon)X.treme(novo?3:2,140);return fecha(P,[k])}

/* 4. ASCENSAO: o emblema afunda no anel do chao, a luz sobe e o novo vem girando e abre as asas */
async function ascensao(w,de,para){const P=await palco(w,de,para,"chao"),{cx,cy,S,c,novo}=P,W=innerWidth,H=innerHeight,[ax,ay]=B.onde(.5,.668,"chao"),rx=Math.abs(B.onde(.86,.668,"chao")[0]-ax),ry=Math.max(26,Math.abs(B.onde(.5,.72,"chao")[1]-ay)),lr=Math.min(rx,W*.62),a=P.velha();
 a.so=1;await F.anima(300,x=>{a.alfa=x});await F.espera(novo?380:220);const onda=(k,f,cor=c,at=0)=>F.q({tipo:1,r:[ax,ay,lr*2.5*k,lr*2.5*k*ry/rx],cor,f,dur:900,at,so:0});
 /* cai de lado, como uma moeda, e o chao engole */
 await F.anima(520,x=>{const e=x*x*x;a.r=[L(cx,ax,e),L(cy,ay,e)-Math.sin(x*Math.PI)*S*.10,P.S0*(1-.62*e),P.S0*(1-.62*e)];a.gy=x*x*Math.PI*3;a.alfa=x>.88?(1-x)/.12:1;a.brilho=e*.5});F.tira(a);
 const co=B.cor.slice();onda(1,.75);X.treme(3,150);F.anima(700,x=>{B.cor=mis(co,c,io(Math.min(1,x*1.6)));B.anel=L(1,2.6,io(x));B.busca=Math.sin(x*Math.PI)});F.p({r:[ax,ay,lr*1.5,ry*1.4],n:novo?220:110,tipo:3,ang:-Math.PI/2,abre:.35,vel:260,grav:-60,dur:1900,jan:1300,tam:3.4,cor:c,f:.95});
 F.p({r:[ax,ay,lr*2.1,ry*2.1],n:150,tipo:4,alvo:[ax,ay],dur:560,jan:420,tam:2.1,cor:c,f:.85});await F.espera(novo?520:300);
 if(P.mon)[-1.5,1.5,-.85,.85].forEach((k,i)=>{F.q({tipo:4,r:[ax+k*Math.min(S*.95,W*.30),ay*.75,S*.42,ay*1.5],cor:i<2?OURO_:c,f:.45,dur:2300,at:i*130,so:0})});
 F.q({tipo:4,r:[ax,ay*.75,S*(novo?1.35:1.0),ay*1.5],cor:c,f:novo?.36:.26,dur:novo?1900:1250,so:0});onda(1.25,.5,P.mon?OURO_:c);
 const tem=n=>P.g[6].includes(n),asas=tem("asaE"),pe=["placa","moldura","gema",...(asas?["asaE","asaD"]:[]),...(tem("topo")?["topo"]:[])].map(n=>({n,q:P.nova(PC[n],{so:n=="gema"?3:n=="moldura"?2.5:2})}));B.vai("promo",novo?1300:950);const ms=novo?1350:950,vt=novo?2.5:1.5,ca={asaE:1.32,asaD:-1.32};
 await F.anima(ms,x=>{const e=1-Math.pow(1-x,2.6),y=L(ay,cy,e),s=S*L(.34,1,e),gy=-(1-so(x))*vt*Math.PI*2;pe.forEach(({n,q})=>{q.r=[L(ax,cx,e),y,s,s];q.gy=gy+(ca[n]||0);q.alfa=n=="topo"?0:Math.min(1,x*7);q.brilho=.75*Math.pow(1-x,2)+.08;q.luzA=-2.4+x*1.4;q.claro=1})});
 F.p({r:[cx,cy+S*.3,S*.5,10],n:50,vel:200,dur:500,tam:1.9,cor:c,f:.8});
 if(asas){/* as asas se abrem com um vento para os lados */for(const s of[0,Math.PI])F.p({r:[cx,cy,S*.3,S*.5],n:novo?90:46,ang:s,abre:.42,vel:S*3,grav:30,dur:620,tam:2.1,cor:c,f:.95});F.anima(260,x=>{B.brilho=.09*(1-x)});await F.anima(460,x=>{const v=1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);pe.forEach(({n,q})=>{if(ca[n]){q.gy=ca[n]*(1-v);q.brilho=.5*(1-x)}})})}
 const t=pe.find(p=>p.n=="topo");if(t){t.q.so=4;await F.anima(190,x=>{t.q.alfa=Math.min(1,x*4);t.q.r=[cx,cy-S*.55*(1-x*x),S,S];t.q.brilho=.6});const ty=cy+(P.g[1]-P.g[5]-4)/100*S;F.p({r:[cx,ty,S*.14,6],n:80,vel:360,grav:520,dur:620,tam:2.1,cor:P.mon?OURO_:c,f:1});clarao(cx,ty,S*.7,P.mon?OURO_:c,.6,260);X.treme(3,120);F.anima(200,x=>{t.q.brilho=.6*(1-x)})}
 raios(P);F.q({tipo:1,r:[cx,cy,S*1.9,S*1.9],cor:c,f:.34,dur:760});torcida(P);F.anima(900,x=>{B.anel=L(2.6,1,x)});await F.anima(460,x=>{pe.forEach(({q})=>{q.luz=L(-1.1,1.7,x);q.brilho*=.9})});return fecha(P,pe.map(p=>p.q))}
return[limite,constela,estandarte,ascensao]}

/* sem placa (Médio, Leve, navegador sem WebGPU ou efeitos ainda baixando): as mesmas telas, com os movimentos e sem partículas */
function fxSimples(){const vv=new Set(),F={device:null,escala:1,semMedir:1,carta:o=>Object.assign({r:[0,0,0,0]},o),tira(){},q:o=>o,tiraQ(){},p(){},tex:()=>Promise.resolve({i:0,a:1}),sobe:()=>({i:0,a:1}),liga(){},monta(){},limpa(){vv.clear()},dispose(){vv.clear()},get vivos(){return vv.size},
 anima:(ms,fn,at=0)=>new Promise(ok=>{const k={},t0=performance.now()+at;vv.add(k);const f=()=>{if(!vv.has(k))return;const n=performance.now();if(n>=t0){const x=Math.min(1,(n-t0)/ms);try{fn(x)}catch(e){console.error(e)}if(x>=1){vv.delete(k);return ok()}}document.hidden?setTimeout(f,60):requestAnimationFrame(f)};f()})};F.espera=ms=>F.anima(ms,()=>{});return F}
function fundoSimples(cv,campo){const e=document.createElement("div");e.className="cfbg";cv.replaceWith(e);const deita=innerWidth>innerHeight,cr=c=>"rgba("+c.map(v=>Math.round(Math.min(1,v)*150)).join()+",.5)";let a=[.3,.5,1],b=[1,.3,.3];
 const pinta=()=>{const[u,v]=deita?[a,b]:[b,a];e.style.background=`linear-gradient(${deita?100:172}deg,${cr(u)} 49.7%,#fffc 49.9% 50.1%,${cr(v)} 50.3%),url("${campo}") center/cover`};pinta();
 return{get a(){return a},set a(v){a=v;pinta()},get b(){return b},set b(v){b=v;pinta()},div:.5,ener:0,foco:0,clarao:0,lado:-1,zoom:1,alt:0,vivo:true,mede(){},desenha(){},fim(){this.vivo=false}}}
return{simples(){const F=fxSimples();return{F,E:{X:DFX(F)}}},async abre(d,cv,aoPerder,nv,guarda){FXCV=cv;EMBP=null;const F=await fx2(d,cv,aoPerder,nv,guarda);return{F,E:Object.assign(DFX(F,1),{X:DFX(F)})}},telaTimes,telaNarrador,fundoLobby,emblema,LOBBY,CAMS,RKC3,NIV,MZC};

})();
