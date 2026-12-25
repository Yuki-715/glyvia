// Glyvia interactive design study. Model dimensions are illustrative.
(()=>{
  const host=document.querySelector('#viewer'), pane=host.querySelector('.viewport'), cv=pane.querySelector('canvas');
  const T=window.THREE;
  let renderer;
  try{const opts={alpha:true,antialias:true,powerPreference:'low-power'};const context=cv.getContext('webgl2',opts)||cv.getContext('webgl',opts);renderer=context?new T.WebGLRenderer({canvas:cv,context,...opts}):planar(cv)}
  catch{renderer=planar(cv)}
  // Project the same parts on a 2D canvas on devices without GPU acceleration.
  function planar(canvas){
    const c=canvas.getContext('2d');
    let ratio=1;
    return {
      setPixelRatio(r){ratio=r}, getPixelRatio(){return ratio},
      setSize(w,h){canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio)},
      render(scene,cam){
        scene.updateMatrixWorld();
        const w=canvas.width,h=canvas.height;
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
        function point(obj,x,y,z){
          const p=V(x,y,z).applyMatrix4(obj.matrixWorld).project(cam);
          return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z]
        }
        const rect=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
        function line(x,y,x1,y1,thick,color){
          c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=thick;c.lineCap='round';c.stroke()
        }
        function layer(obj,d,draw){
          const [x,y]=point(obj,0,d,0),u=point(obj,1,d,0),v=point(obj,0,d,1);
          c.setTransform(u[0]-x,u[1]-y,v[0]-x,v[1]-y,x,y);draw()
        }
        const up=cam.position.y>0;
        function satin(lo,hi,a,b,c0){
          const g=c.createLinearGradient(lo,0,hi,6);
          [[0,a],[.19,b],[.25,c0],[.32,b],[.6,a],[.74,b],[.8,c0],[1,b]].forEach(([k,v])=>g.addColorStop(k,v));return g
        }
        function slab(obj,y0,y1,a,b,r,col,cap){
          const n=Math.ceil((y1-y0)*w/(cam.right-cam.left));
          for(let j=0;j<=n;j++)layer(obj,up?y0+(y1-y0)*j/n:y1-(y1-y0)*j/n,()=>rect(-a/2,-b/2,a,b,r,j===n?cap:col))
        }
        const objects=(up?[bottom,pcb,strip,top]:[top,strip,pcb,bottom]).filter(o=>o.visible);
        for(const o of objects){
          if(o===top){
            slab(top,.7,4.4,55,22,5,satin(-28,28,'#735941','#bea282','#f2dcc1'),'#ccb594');
            if(up)layer(top,4.5,()=>{
              rect(-26.6,-10,53.2,20,4.6,'#715840');rect(-26.4,-9.8,52.8,19.6,4.4,satin(-26,26,'#d7c7b6','#f2e9dd','#fffdf6'));
              c.drawImage(logo,-16.5,-3.82,23,7.65);rect(18,-4,1.1,8,.5,'#'+led.color.getHexString())
            })
          }else if(o===bottom){
            slab(bottom,-4.4,.44,55,22,5,satin(-28,28,'#68523c','#a58b75','#c6b298'),'#51473f')
          }else if(o===pcb){
            layer(pcb,0,()=>{
              rect(-36,-4,12,8,.7,'#b2afa7');rect(-27,-10,54,20,2,'#226845');
              if(!up&&rearTexture.image){c.save();c.clip();c.scale(-1,1);c.drawImage(rearTexture.image,-27,-10,54,20);c.restore()}
              if(boardTexture.image&&up){c.save();c.clip();c.drawImage(boardTexture.image,348,131,1572,533,-27,-10,54,20);c.restore()}
            })
          }else{
            const moduleView=()=>layer(strip,-2.3,()=>{
              rect(-10.5,-1.8,7.6,3.85,.22,'#16634d');
              for(const sign of [-1,1])rect(-7.36+sign*2.36,-.55,1.32,1.32,.33,shine.visible?(sign>0?'#ff635e':'#9667fc'):'#e4e2db');
              rect(-7.5,-.7,1.6,1.6,.18,'#122228');rect(-7.12,-.32,.84,.84,.4,'#738aa8')
            });
            if(up&&optics.visible)moduleView();
            if(shine.visible&&state===1){
              c.setTransform(1,0,0,1,0,0);
              for(const s of [-1,1]){
                const a=point(strip,-6.7+s*2.36,-2.2,0),b=point(strip,-6.7+s*.9,.34,0),e=point(strip,-6.7,-2.3,0);
                line(a[0],a[1],b[0],b[1],2*ratio,s===1?'#df5661':'#8454dc');line(b[0],b[1],e[0],e[1],2*ratio,s===1?'#df5661':'#8454dc')
              }
            }
            slab(strip,-.36,.36,36,6,1.5,'#85a19e',satin(-18,18,'#adcecb','#dcf1f0','#f9ffff'));
            layer(strip,.4,()=>{
              for(let j=0;j<6;j++)rect(-17.6,j*.94-2.62,4,.54,.1,'#b99045');
              rect(-10,-1.5,6.5,3.65,.9,'#'+well.material.color.getHexString());
              for(const x of [2,4.4])rect(x,-1.2,2,2,1,'#173632');
              rect(14.6,-1,2.2,2.2,1.1,'#128572');
              for(let j=0;j<2;j++){
                const q=clamp((amount-.39)/(j?.56:.37)),x=j?-6:4,z=j?1.6:-1.6;
                line(15.6,0,12,z,.26,'#739f98');line(12,z,x,z,.26,'#739f98');
                if(state===1&&q>0){line(15.6,0,12,z,.42,'#0abaa3');line(12,z,12+(x-12)*q,z,.42,'#0abaa3')}
              }
            })
            if(!up&&optics.visible)moduleView();
          }
        }
        if(swab.visible){
          const a=point(swab,0,0,0),b=point(swab,0,33,0),d=point(swab,0,3,0),l=w/(cam.right-cam.left);
          c.setTransform(1,0,0,1,0,0);
          line(a[0],a[1],b[0],b[1],l*.8,'#bcaf9b');line(a[0],a[1],d[0],d[1],l*1.85,'#e4d6be')
        }
      }
    }
  }

  const scene=new T.Scene(), camera=new T.OrthographicCamera(-55,55,31,-31,.1,400);
  const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
  const group=parent=>{const g=new T.Group();parent.add(g);return g};
  const root=group(scene),top=group(root),bottom=group(root),pcb=group(root),strip=group(root),swab=group(root);
  const mat=(color,metalness=.15,roughness=.37,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
  const flat=color=>new T.MeshBasicMaterial({color});
  const gold=mat(0xb79c7d,.84,.19), pearl=mat(0xf4ebda,.22,.38), wire=mat(0xd7ad63,.66,.21),edge=mat(0xf2d9b4,.76,.23),silver=mat(0xd3d3ca,.84,.22),seam=mat(0x4b392b,.55,.44),ink=mat(0x17272a),led=flat(0x54d9bc),clear=mat(0x8ebdbb,.1,.23,{transparent:true,opacity:.44,depthWrite:false}),mint=flat(0x1cbeaf);
  // Broad light panels and narrow flags move across the machined surfaces as the camera turns.
  function finish(material, strength, pitch, grain=0) {
    material.customProgramCacheKey=()=>[strength,pitch,grain].join('/');
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 studioPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n studioPos = position;');
      shader.fragmentShader='varying vec3 studioPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 N = normalize(inverseTransformDirection(normal, viewMatrix));
        vec3 V = normalize(inverseTransformDirection(vec3(0.,0.,1.),viewMatrix));
        vec3 R = reflect(-V, N);
        float face = abs(N.y);
        float a = dot(studioPos,vec3(.038,.029,.022))*${pitch.toFixed(3)} + dot(R,vec3(.6,.18,.5));
        float v = fract(a*.52+.26);
        float sh = smoothstep(.14,.32,v) * (1.-smoothstep(.36,.54,v));
        float white = exp(-abs(v-.323)*60.) + .35*exp(-abs(v-.684)*75.);
        float stripLight = .5+.5*cos(6.283*(a*1.34+N.x*.55-N.z*.18));
        float metal = .18 + .81*stripLight + .96*pow(stripLight,12.) + white;
        float satin = .83+.33*sh-.16*smoothstep(.44,.77,v)*(1.-smoothstep(.78,1.,v));
        float glint = pow(1.-clamp(dot(N,V),0.,1.),3.);
        float brush = fract(sin(dot(floor(studioPos*vec3(.65,21.,18.)),vec3(15.29,3.7,14.5)))*1829.5)-.5;
        float gain = ${strength.toFixed(3)};
        outgoingLight *= mix(1.,mix(metal,satin,face),gain) + brush*${grain.toFixed(3)};
        outgoingLight += gain * vec3(1.,.98,.95)*(.14*white + .095*sh+.23*glint+.28*pow(stripLight,15.)*(1.-face));
        #include <opaque_fragment>`);
    };
    return material
  }
  finish(gold,.91,.79,.058);finish(silver,1,2.9,.085);finish(edge,1,1.2);
  finish(pearl,.82,1,.013);finish(wire,1,4);finish(clear,1,1.65);
  gold.roughness=.145;silver.roughness=.115;wire.roughness=.15;
  pearl.color.set(0xfff6e6);pearl.roughness=.19;pearl.metalness=.32;
  clear.opacity=.61;clear.color.set(0xaccbd2);clear.roughness=.12;
  function mesh(g,geo,m,x,y,z){let a=new T.Mesh(geo,m);a.position.set(x,y,z);g.add(a);return a}
  function rounded(g,m,w,d,h,r,x,y,z,b=.04){
    const a=w/2,c=d/2,s=new T.Shape();
    s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.absarc(a-r,-c+r,r,-PI/2,0,false);
    s.lineTo(a,c-r);s.absarc(a-r,c-r,r,0,PI/2,false);
    s.lineTo(-a+r,c);s.absarc(-a+r,c-r,r,PI/2,PI,false);
    s.lineTo(-a,-c+r);s.absarc(-a+r,-c+r,r,PI,1.5*PI,false);
    const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});
    geo.translate(0,0,-h/2);geo.rotateX(-PI/2);return mesh(g,geo,m,x,y,z)
  }
  const box=(g,m,w,h,d,x,y,z)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
  const disc=(g,m,r,h,x,y,z)=>mesh(g,new T.CylinderGeometry(r,r,h,42),m,x,y,z);
  const sphere=(g,m,r,x,y,z)=>mesh(g,new T.SphereGeometry(r,28,16),m,x,y,z);
  const loader=new T.TextureLoader();
  function tex(url){const t=loader.load(url,()=>invalidate());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
  // A small studio with long light panels for reflections on the milled edges.
  const env=document.createElement('canvas');env.width=1024;env.height=512;
  const ctx=env.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512);
  [[0,'#fffdf8'],[.32,'#e8e0d6'],[.46,'#50483c'],[.52,'#a59787'],[.62,'#fffdfd'],[1,'#b8afa0']].forEach(([stop,c])=>gradient.addColorStop(stop,c));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);ctx.fillStyle='#ffffff';ctx.fillRect(80,30,220,240);ctx.fillRect(650,60,115,290);ctx.fillStyle='#35312b';ctx.fillRect(360,185,90,150);
  ctx.fillStyle='rgba(23,22,20,.21)';ctx.fillRect(0,0,1024,512);scene.environment=new T.CanvasTexture(env);scene.environment.mapping=T.EquirectangularReflectionMapping;scene.environment.colorSpace=T.SRGBColorSpace;
  scene.add(new T.HemisphereLight(0xfffdf6,0xcbb69b,.46));
  function light(x,y,z,color,power){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
  light(-30,45,10,0xfff6e8,.74);light(20,10,-35,0xe7f3ff,.9);
  // Top housing. Brushed bevel, inset, logo and small status window.
  rounded(top,gold,55,22,2.55,5.2,0,2.42,0,.44);
  rounded(top,edge,54.4,21.4,.22,4.9,0,4.17,0,.13);
  rounded(top,seam,52.6,19.8,.09,4.5,0,4.31,0,.04);
  rounded(top,pearl,52.39,19.56,.1,4.4,0,4.42,0,.1);
  rounded(top,gold,1.28,8.8,.08,.63,19,4.59,0);
  rounded(top,led,.88,8.35,.11,.43,19,4.65,0);
  const aura=mesh(top,new T.PlaneGeometry(5,12),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),19,4.76,0);
  aura.rotation.x=-PI/2;
  const lens=document.createElement('canvas');lens.width=128;lens.height=256;
  const glow=lens.getContext('2d');glow.shadowBlur=23;glow.shadowColor='#33faba';glow.fillStyle='#d2fff0';glow.beginPath();glow.roundRect(55,38,18,180,9);glow.fill();glow.fill();
  aura.material.map=new T.CanvasTexture(lens);
  const logo=document.createElement('canvas');logo.width=768;logo.height=256;
  const pen=logo.getContext('2d');pen.fillStyle='#624523';pen.textAlign='center';pen.font='213px Arial';pen.fillText('glyvia',384,180);
  const stampTexture = new T.CanvasTexture(logo);
  stampTexture.anisotropy=4;
  let nameplate=mesh(top,new T.PlaneGeometry(23,7.65),new T.MeshBasicMaterial({map:stampTexture,transparent:true,opacity:1}),-5,4.61,0);nameplate.rotation.x=-PI/2;
  rounded(bottom,gold,55,22,2.6,5.2,0,-2.78,0,.5);
  rounded(bottom,seam,54.9,21.94,.14,5.1,0,-.91,0,.1);
  rounded(bottom,ink,50.8,18.8,.1,3.9,0,-.77,0);
  rounded(bottom,gold,55,22,1.32,5.15,0,-.05,0,.12);rounded(bottom,seam,55.12,22.12,.17,5.19,0,.62,0,.11);
  box(bottom,ink,.65,1.76,7.6,27.56,.8,0);
  for(const side of [-1,1]){
    box(bottom,gold,34,3.1,.22,-1,-2.2,side*11.44);
    for(let k=0;k<5;k++)box(bottom,edge,32,.075,.14,-1,-1.4-k*.41,side*11.59)
  }
  // PCB and USB connector. The texture uses only the board face of the team's render.
  rounded(pcb,mat(0x226845),53.6,20,.64,2.1,0,-.32,0);
  const boardTexture=tex('assets/board.webp');
  const face=rounded(pcb,new T.MeshBasicMaterial({map:boardTexture}),53.53,19.94,.02,2.1,0,.061,0,0);
  const rearTexture=tex('assets/pcb-rear.svg');
  const rear=rounded(pcb,new T.MeshBasicMaterial({map:rearTexture}),53.53,19.94,.02,2.1,0,-.705,0,0);
  const rearUV=rear.geometry.attributes.uv,rearPos=rear.geometry.attributes.position;
  for(let i=0;i<rearUV.count;i++){
    rearUV.setXY(i,.5-rearPos.getX(i)/53.53,.5-rearPos.getZ(i)/19.94);
  }
  const uv=face.geometry.attributes.uv,pos=face.geometry.attributes.position;
  for(let i=0;i<uv.count;i++){
    const a=pos.getX(i)/53.53+.5,b=pos.getZ(i)/19.94+.5;
    uv.setXY(i,(350+a*1551+b*(a*63-18))/2048,1-(108+a*28+b*(554-a*24))/788);
  }
  const solder=mat(0xb5ad94,.66),chip=mat(0x282a28,.12,.6);
  // Rear view in the original artwork's pixel coordinates, USB on the right.
  const rearParts=new Map(), ceramic=mat(0xb69f60,.23,.44), tin=mat(0xdadcd8,.78,.25);
  function component(m,u,v,w,d,h,offset=0){
    if(!rearParts.has(m))rearParts.set(m,[]);
    rearParts.get(m).push([u,v,w,d,h,offset])
  }
  for(const [u,v,w,d,pins,h] of [[384,192,39,85,3,1.1],[370,314,39,85,3,1.1],[203,398,39,85,3,1.1],[555,217,84,46,5,1.05],[381,556,90,89,8,1.35],[196,575,86,39,3,1.1],[1262,597,46,86,5,1.05],[1521,414,49,85,6,1.15]]){
    const x=(913-u)*53.53/1550,z=(v-415)*19.94/570;
    rounded(pcb,chip,w*.0345,d*.035,h-.13,.11,x,-.815-h/2,z,.055);
    disc(pcb,mat(0x525659),.086,.022,x+w*.011,-.84-h,z-d*.011);
    const side=w<d;
    for(const s of [-1,1]){
      const n=s===1?Math.ceil(pins/2):Math.floor(pins/2);
      for(let k=0;k<n;k++){
        const a=(k-(n-1)/2)*(n===4?19:n===1?0:57/(n-1));
        component(tin,u+(side?s*(w/2+8):a),v+(side?a:s*(d/2+8)),side?20:8,side?8:20,.17);
        component(tin,u+(side?s*w/2:a),v+(side?a:s*d/2),side?6:8,side?8:6,.52);
      }
    }
  }
  for(const [u,v,vertical,large] of [[205,314,0,1],[296,394,0,1],[463,177],[623,194],[624,253],[624,283],[677,283],[678,317],[485,361],[495,426,1],[549,413],[549,445],[385,451],[316,486],[299,435],[300,611],[290,658,0,1],[495,629,1],[546,613],[546,645],[1147,334],[1193,437],[1175,472],[1066,571],[1157,616,1],[1187,616,1],[1326,609,1],[1382,616,1,1],[1286,249],[1340,249],[1403,259],[1455,309,1,1],[1520,334],[1521,514]]){
    const a=large?48:29,b=large?27:14,h=large?.78:.48;
    component(large?chip:ceramic,u,v,vertical?b:a,vertical?a:b,h);
    for(const s of [-1,1])component(tin,u+(vertical?0:s*a*.44),v+(vertical?s*a*.44:0),vertical?b+1:a*.22,vertical?a*.22:b+1,h+.025)
  }
  for(const u of [1225,1301,1377,1453,1529,1523])component(tin,u,u===1523?254:187,45,27,.14);
  for(const [material,parts] of rearParts){
    const batch=new T.InstancedMesh(new T.BoxGeometry(),material,parts.length);
    parts.forEach(([u,v,w,d,h,off],i)=>batch.setMatrixAt(i,new T.Matrix4().makeScale(w*.03454,h,d*.03498).setPosition((913-u)*.03454,-.715-off-h/2,(v-415)*.03498)));
    pcb.add(batch)
  }
  for(const [x,z,w,d,count] of [[-13,-1,5.4,5.3,9],[-3.1,.6,7.1,7.1,12],[5,3.7,3,3,5]]){
    box(pcb,chip,w,1.14,d,x,.6,z);disc(pcb,mat(0x727372),.21,.04,x-w*.34,1.2,z-d*.33);
    for(let i=0;i<count;i++)for(const sign of [-1,1]){
      box(pcb,solder,.22,.5,.67,x+w*((i+.5)/count-.5),.29,z+sign*d/2);
      box(pcb,solder,.65,.5,.22,x+sign*w/2,.29,z+d*((i+.5)/count-.5))
    }
  }
  for(const x of [-10,-8,-6,-4,-2,0,2])for(let z of [-7.2,7.5])box(pcb,solder,.84,.52,1.25,x,.28,z);
  finish(solder,1,3.4);finish(chip,.42,3.2);
  const plug=rounded(pcb,silver,11.7,8.4,2.55,1.1,-30,.04,0,.19);
  box(pcb,ink,.1,1.65,6.7,-36.07,.04,0);box(pcb,silver,.13,.52,5.85,-36.1,0,0);
  rounded(pcb,ink,11.5,7.6,.67,.9,21.15,.45,0);
  for(let i=0;i<6;i++)box(pcb,wire,3.1,.33,.55,16,.94,(i-2.5)*.95);
  // Disposable strip (36 x 6). Its left side sits inside the case.
  rounded(strip,clear,36,6,.57,1.8,0,0,0,.12);
  const rim=finish(mat(0xd7eeed,.56,.14,{transparent:true,opacity:.85}),.85,1.8);
  for(const side of [-1,1])rounded(strip,rim,32.4,.11,.10,.052,0,.29,side*2.99,.035);
  for(const [x,z,w,d,r] of [[-6.7,.34,6.05,3.34,.88],[4.2,0,6.28,3.62,1.63]]){
    rounded(strip,rim,w+.24,d+.24,.13,r,x,.24,z,.05)
  }
  const lip=mesh(strip,new T.TorusGeometry(1.19,.095,14,48),rim,15.74,.44,0);lip.rotation.x=-PI/2;
  rounded(strip,mat(0xf6f6f3,.18,.38,{transparent:true,opacity:.52}),35.6,5.7,.08,1.65,0,-.28,0);
  for(let i=0;i<6;i++){
    rounded(strip,wire,3.6,.57,.04,.21,-15.45,.36,(i-2.5)*.94,0);
    if(i<4)box(strip,wire,16.6,.08,.105,-5.5,.32,-2.5+i*.22)
  }
  box(strip,pearl,1.15,.22,5.86,-12.9,.39,0);
  const well=rounded(strip,finish(mat(0x78b6bb,.25,.13),.63,3),6,3.2,.16,.84,-6.7,.31,.34);
  rounded(strip,finish(mat(0x98c2bf,.24,.13),.65,3),6.2,3.48,.12,1.6,4.2,.34,0);
  for(let sign of [-1,1]){
    disc(strip,ink,.78,.17,4.2+sign*.99,.49,-.18);
    mesh(strip,new T.TorusGeometry(1.28,.19,10,36,PI*.92),ink,4.2+sign*1.51,.49,0).rotation.set(PI/2,0,sign===1?-1.43:1.7);
  }
  box(strip,silver,1.65,.14,.48,4.2,.49,1.06);
  disc(strip,mat(0x86b3aa),1.17,.09,15.74,.36,0);
  const channels=[];
  for(const points of [[[15.74,0],[13,0],[11.6,-1],[7,-1],[6,0]],[[15.74,0],[13,0],[10,2],[1,2],[-3,1.15],[-6.7,1.15]]]){
    let curve=new T.CurvePath();
    points.slice(1).forEach(([x,z],j)=>curve.add(new T.LineCurve3(V(points[j][0],.44,points[j][1]),V(x,.44,z))));
    mesh(strip,new T.TubeGeometry(curve,64,.16,8,false),mat(0x376e6d),0,0,0);
    const flow=mesh(strip,new T.TubeGeometry(curve,64,.2,8,false),mint,0,0,0);
    channels.push(flow.geometry)
  }
  const drop=sphere(strip,finish(mat(0x2ccabd,.24,.09,{transparent:true,opacity:.89}),.98,6),1,15.74,.91,0);
  const shine=group(strip),optics=group(strip);
  rounded(optics,mat(0x165941),7.6,3.85,.32,.26,-6.7,-2.82,.12);
  for(const side of [-1,1]){
    box(optics,ink,.16,1.45,2.65,-6.7+side*1.24,-1.92,.12);
    box(optics,silver,1.65,.19,1.65,-6.7+side*2.36,-2.56,.12);
    disc(optics,pearl,.66,.52,-6.7+side*2.36,-2.22,.12);
  }
  disc(optics,mat(0x344969,.32,.14),.52,.1,-6.7,-1.94,.12);
  for(const sign of [-1,1]){
    const lamp=flat(sign===1?0xff5e55:0x8854fa);
    disc(shine,lamp,.675,.56,-6.7+sign*2.36,-2.23,.12);
    const ray=new T.CurvePath();
    ray.add(new T.LineCurve3(V(-6.7+sign*2.36,-2,.12),V(-6.7+sign*.9,.48,.12)));
    ray.add(new T.LineCurve3(V(-6.7+sign*.9,.48,.12),V(-6.7,-2,.12)));
    mesh(shine,new T.TubeGeometry(ray,20,.10,8,false),lamp,0,0,0)
  }
  box(optics,ink,1.5,.7,1.5,-6.7,-2.3,.12);
  const bud=sphere(swab,mat(0xfffcf4,0,.92),1.05,0,2,0);bud.scale.y=2.35;
  disc(swab,pearl,.42,28,0,18,0);swab.rotation.z=-.84;

  const sceneTabs=[...host.querySelectorAll('[data-scene]')], control=host.querySelector('input'), action=host.querySelector('.do'), caption=host.querySelector('.instructions'), groupNames=host.querySelector('.partName');
  const zh=()=>document.documentElement.lang==='zh-CN';
  const tr=(cn,en)=>zh()?cn:en;
  let state=0, amount=0, yaw=0, elevation=0, zoom=1, selected='', frame=0, anim=0;
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
  function ease(v){v=clamp(v);return v*v*(3-2*v)}
  const pickNames={
    cover:['金属外壳 · 指示灯显示工作状态','Housing · The light indicates reader status'],
    board:['读出器主板 · 采集并传输信号','Circuit board · Acquires and transfers signals'],
    usb:['USB-C 接头 · 连接手机','USB-C plug · Connects to the phone'],
    strip:['一次性试纸 · 末端圆孔接收唾液','Disposable strip · The round inlet receives saliva'],
    fluid:['采集棒 · 将唾液送到吸样口','Swab · Transfers saliva to the inlet'],
    light:['光学模块 · 接收反射光','Optical module · Receives reflected light']
  };
  function labels(){
    const p=amount;
    const cn=[
      p<.96?'试纸的金色触点朝向读出器，沿插槽推入。':'试纸已就位。拖动模型，可以从侧面查看接口。',
      p<.4?'采集棒轻触试纸末端的圆形吸样口。':p<.97?'唾液沿两条流道，分别进入电化学腔和光学腔。':'样本已进入两个腔室。转动试纸，看看下方的反射光路。',
      '拉开上下外壳，点选电路板、试纸或 USB-C 接头。'
    ],en=[
      p<.96?'Slide the contacts into the reader.':'The strip is in place. Rotate the reader to inspect the slot.',
      p<.4?'The swab touches the round inlet at the tip of the strip.':p<.97?'Saliva flows into the electrochemical and optical chambers.':'Both chambers have filled. Rotate the strip to see the light paths below it.',
      'Separate the casing and select the board, strip or USB-C plug.'
    ];
    caption.textContent=(zh()?cn:en)[state];
    groupNames.textContent=selected?tr(...pickNames[selected]):'';
    groupNames.hidden=!selected;
    const verbs=[['插入试纸','Insert strip'],['送入样本','Apply sample'],['拆开外壳','Open case']];
    action.textContent=anim?tr('暂停','Pause'):p>=.995?state===2?tr('合上外壳','Close case'):tr('重新播放','Replay'):p>.005?tr('继续','Resume'):tr(...verbs[state]);
    control.setAttribute('aria-label',tr(...verbs[state]));
    control.value=Math.round(p*100);
  }
  function render(){
    frame=0;
    const w=pane.clientWidth,h=pane.clientHeight;
    if(!w||!h)return;
    if(cv.clientWidth!==w||cv.clientHeight!==h||cv.width!==Math.floor(w*renderer.getPixelRatio())||cv.height!==Math.floor(h*renderer.getPixelRatio())){
      renderer.setSize(w,h,false);
    }
    let p=amount, split=state===2?p:0, close=state===1;
    top.visible=bottom.visible=pcb.visible=!close;
    top.position.y=split*13;bottom.position.y=split*-11;
    strip.position.set(close?0:29+(state===0?(1-p)*17:0),close?0:1.06,0);
    swab.visible=close&&p<.83;
    swab.position.set(15.74+6*(1-ease(p/.38))+9*ease((p-.48)/.35),.92+7*(1-ease(p/.38))+9*ease((p-.48)/.35),0);
    drop.visible=close;drop.scale.setScalar(.01+ease((p-.27)/.15)*(.98-.67*ease((p-.5)/.3)));
    optics.visible=close;shine.visible=close&&p>=.95;
    channels.forEach((geo,i)=>geo.setDrawRange(0,Math.floor(clamp((p-.39)/(i?.56:.37))*64)*48));
    well.material.color.set(close&&p>.84?0x179d91:0x78b6bb);
    aura.material.opacity=state===0?ease((p-.8)/.2):1;
    led.color.set(state===0&&p<.95?0x806c53:0x74fcd7);
    let aspect=w/h;
    const width=close?46:state===0?116:98,height=close?24:state===0?55:61;
    let scale=Math.max(width,height*aspect)/zoom;
    camera.left=-scale/2;camera.right=scale/2;camera.top=scale/2/aspect;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    let target=V(close?1:state===0?13-8*p:5,0,0);
    let a=(close?-.17:state===2?-.38:.46)+yaw,b=clamp((close?.49-.19*ease((p-.8)/.2):state===0?.79:.54)+elevation,-1.53,1.53);
    camera.position.copy(target).addScaledVector(V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),160);
    camera.lookAt(target);camera.updateMatrixWorld();renderer.render(scene,camera)
  }
  function invalidate(){if(!frame)frame=requestAnimationFrame(render)}
  renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio||1));
  let firstVisit=true, targetAmount=1;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function stop(){cancelAnimationFrame(anim);anim=0;labels()}
  function run(to){
    firstVisit=false;targetAmount=to;
    const from=amount,start=performance.now(), duration=[2400,5200,2250][state]*Math.abs(to-from);
    selected='';
    function tick(now){
      let t=clamp((now-start)/Math.max(240,duration));
      amount=from+(to-from)*(state===1?t:ease(t));
      anim=t<1?requestAnimationFrame(tick):0;labels();invalidate()
    }
    anim=requestAnimationFrame(tick)
  }
  function reset(){zoom=1;yaw=elevation=0;selected='';labels();invalidate()}
  sceneTabs.forEach((el,i)=>el.onclick=()=>{
    stop();state=i;amount=0;reset();sceneTabs.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));firstVisit=false;if(!reduced.matches)run(1);
  });
  action.onclick=()=>{
    if(anim)return stop();
    if(amount>=.995&&state!==2)amount=0;
    run(amount>=.995?0:amount<=.005?1:targetAmount)
  };
  control.oninput=()=>{firstVisit=false;targetAmount=1;amount=+control.value/100;selected='';stop();invalidate()};
  const resize=d=>{zoom=clamp(zoom*d,.6,3);invalidate()};
  host.querySelector('.in').onclick=()=>resize(1.25);
  host.querySelector('.out').onclick=()=>resize(.8);
  cv.ondblclick=host.querySelector('.reset').onclick=reset;
  const raycaster=new T.Raycaster();
  function inspect(e){
    const rect=cv.getBoundingClientRect();
    raycaster.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height),camera);
    const surfaces=[top,bottom,pcb,strip,swab].filter(g=>g.visible);
    const hit=raycaster.intersectObjects(surfaces,true).find(x=>x.object.parent.visible);
    selected='';
    if(hit){let m=hit.object;
      selected=m===plug||(m.parent===pcb&&hit.point.x<-27)?'usb':m.parent===strip?'strip':m.parent===swab?'fluid':(m.parent===shine||m.parent===optics)?'light':m.parent===pcb?'board':'cover';
    }
    labels()
  }
  let drag=null,pointers=new Map(),lastGap=0;
  cv.onpointerdown=e=>{
    firstVisit=false;cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
    if(pointers.size===1)drag={x:e.clientX,y:e.clientY,yaw,elevation,moved:false};
    else{drag=null;lastGap=0}
  };
  cv.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,e);
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],gap=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if(lastGap)resize(gap/lastGap);lastGap=gap;return
    }
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<4)return;
    drag.moved=true;yaw=drag.yaw-dx*.011;elevation=clamp(drag.elevation+dy*.011,-2.67,1);invalidate()
  };
  cv.onpointerup=e=>{if(drag&&!drag.moved)inspect(e);pointers.delete(e.pointerId);drag=null};
  cv.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
  cv.onwheel=e=>{if(!e.ctrlKey&&!e.shiftKey&&document.activeElement!==cv)return;e.preventDefault();resize(Math.exp(-e.deltaY*.0014))};
  cv.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){e.preventDefault();yaw+=e.key==='ArrowLeft'?.16:e.key==='ArrowRight'?-.16:0;elevation+=e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0;invalidate()}
    if(e.key==='Home')reset()
  };
  new ResizeObserver(invalidate).observe(pane);
  new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  new IntersectionObserver(([entry])=>{
    if(firstVisit&&entry.intersectionRatio>=.42&&!document.hidden){
      firstVisit=false;
      if(!reduced.matches)run(1)
    }
    if(!entry.isIntersecting&&anim)stop();
  },{threshold:[0,.42]}).observe(pane);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&anim)stop()});
  labels();invalidate();
})();
