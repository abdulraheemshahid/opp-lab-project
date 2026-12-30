'use strict';
// A small orthographic 3D renderer. Positions use metres, with Y pointing up.
// Static geometry is built once. Moving joints use the same meshes as the equipment.
function GymFloor(canvas, occupied, onPick) {
  const sites=[[-4.95,1.55],[-3.3,1.55],[-1.02,1.55],[.75,1.55],[3.05,-1.93],[-.53,-1.9],[3.05,1.55],[4.8,1.55]];
  const steel=0x8b9aab, dark=0x303947, black=0x111720, orange=0xff602d, silver=0xd6e1e5;
  const {sin,cos,PI}=Math, sides=[-1,1], tau=2*PI;
  const plus=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,t)=>a.map(v=>v*t), norm=a=>mul(a,1/(Math.hypot(...a)||1));
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  let mesh=[], origin=[0,0,0];
  function face(vertices,color,light) {
    const rgb=[color>>16&255,color>>8&255,color&255].map(c=>Math.min(c*light,255)/255);
    for(let i=1;i<vertices.length-1;i++){
      for(const v of [vertices[0],vertices[i],vertices[i+1]]){
        mesh.push(v[0]+origin[0],v[1]+origin[1],v[2]+origin[2],...rgb);
      }
    }
  }
  function box(x,y,z,w,h,d,c){
    const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,n=z-d/2,f=z+d/2;
    const v=[[a,l,n],[b,l,n],[b,l,f],[a,l,f],[a,u,n],[b,u,n],[b,u,f],[a,u,f]];
    face([v[0],v[1],v[5],v[4]],c,.69);
    face([v[1],v[2],v[6],v[5]],c,.74);
    face([v[2],v[3],v[7],v[6]],c,.91);
    face([v[3],v[0],v[4],v[7]],c,.61);
    face(v.slice(4),c,1.13);face(v.slice(0,4),c,.48);
  }
  // Tapered cylinders between two 3D points, used for handles, plates and limbs.
  function rod(a,b,r,c,r2=r,n=8) {
    const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.8?[1,0,0]:[0,1,0])),v=cross(axis,u);
    const p=[],q=[],normal=[];
    for(let i=0;i<n;i++){
      const t=tau*i/n;
      const dir=plus(mul(u,cos(t)),mul(v,sin(t)));
      p.push(plus(a,mul(dir,r)));q.push(plus(b,mul(dir,r2)));normal.push(dir);
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n, [x,y,z]=normal[i];
      face([p[i],p[j],q[j],q[i]],c,.81+.26*y-.14*x+.12*z);
    }
    face(p,c,.84-.21*axis[1]);face(q,c,.92+.2*axis[1]);
  }
  function ball(x,y,z,r,c){
    let lower=[x,y-r,z],pr=.01;
    for(let i=1;i<=5;i++){
      const t=PI*i/5, upper=[x,y-r*cos(t),z],nr=Math.max(.01,r*sin(t));
      rod(lower,upper,pr,c,nr,10);lower=upper;pr=nr;
    }
  }
  function shadow(x,z,w,d,y=.014){
    const polygon=[];
    for(let i=0;i<20;i++)polygon.push([x+w*cos(tau*i/20),y,z+d*sin(tau*i/20)]);
    face(polygon,0x252b34,1);
  }
  function plate(x,y,z,r=.35){
    const disc=(w,rad,col)=>rod([x-w,y,z],[x+w,y,z],rad,col,rad,16);
    disc(.091,r,black);disc(.097,r*.83,dark);disc(.1,r*.76,black);disc(.105,r*.31,orange);disc(.117,r*.15,steel);
  }
  function bar(y,z){
    rod([-1.48,y,z],[1.48,y,z],.038,silver);
    for(const s of sides){plate(s*1.11,y,z);plate(s*1.32,y,z,.31);}
  }
  function room(back,left){
    box(0,-.195,0,12.5,.36,8.5,0x303946);
    box(0,-.29,0,12.53,.06,8.53,orange);
    box(0,-.41,0,12.25,.16,8.25,black);
    for(let i=-6;i<6;i++)for(let j=-4;j<4;j++){
      const c=i>=2&&j>=0?0x545961:i< -2&&j>=0?0x4e5865:0x444d5a;
      box(i+.5,-.02,j+.5,.98,.042,.98,c);
    }
    for(const s of sides){
      box(0,.003,4.03*s,12.2,.035,.09,steel);
      box(6.04*s,.003,0,.09,.035,8.1,steel);
    }
    for(let i=-5.75;i<6;i+=.5)box(i,.008,0,.29,.01,.052,0xc5ced3);
    for(const x of [-2.16,1.93])box(x,.008,2,.05,.011,3.88,0xf59a63);
    if(back){
      box(0,1.58,-4.14,12.38,3.18,.2,0x242d38);
      box(0,3.2,-4.12,12.48,.13,.34,0x536071);
      box(0,3.02,-3.99,12.25,.055,.05,0xff9b5f);
      box(0,.17,-4,12.22,.28,.09,black);
      for(let i=0;i<6;i++){
        let x=.02+i*1.01;
        box(x,1.65,-4.01,.96,2.54,.07,0x748da4);
        box(x,1.45,-3.96,.95,2.09,.05,0x4a6277);
        face([[x-.47,.62,-3.925],[x-.47,1.2,-3.925],[x+.47,2.32,-3.925],[x+.47,1.74,-3.925]],0x5d778c,1);
        box(x,1.26,-3.91,1,.045,.05,dark);
      }
      for(let i=0;i<3;i++){
        const x=-5.7+.36*i;
        face([[x,.5,-3.95],[x+.21,.5,-3.95],[x+1.02,2.72,-3.95],[x+.81,2.72,-3.95]],orange,1);
      }
      const letters=['111101111100100','101101101101111','100100100100111','111100111001111','111100111100111'];
      letters.forEach((code,k)=>[...code].forEach((bit,i)=>{
        if(bit==='1')box(-3.96+k*.68+(i%3)*.17,2.31-Math.floor(i/3)*.21,-3.94,.18,.22,.08,0xfff4df);
      }));
      box(-2.46,1.24,-3.94,3.28,.07,.08,orange);
      for(const x of [-5.92,-.55,5.79])box(x,1.53,-3.91,.12,3.06,.22,black);
    }
    if(left){
      box(-6.1,1.55,0,.22,3.13,8.24,0x333d4a);
      for(let k=0;k<23;k++)box(-5.96,1.45,k*.34-3.8,.08,2.9,.05,0x1c2531);
      for(const z of [-3.55,-.4,3.55]){
        box(-5.89,1.59,z,.13,3.14,.15,black);
        box(-5.81,1.62,z,.04,2.8,.056,0xff7745);
      }
      box(-6.04,3.15,0,.36,.15,8.24,steel);
      box(-5.91,2.93,0,.12,.05,8.04,0xffba82);
      for(let j=0;j<2;j++){
        box(-5.87,1.76,1+j*1.34,.12,1.24,1.17,black);
        box(-5.79,1.76,1+j*1.34,.05,1.07,1,0x273748);
        for(let k=0;k<5;k++)box(-5.75,1.47+k*.14,1+j*1.34,.03,.035,(k%3)*.12+.38,k===4?orange:silver);
      }
    }
    // Two-tier dumbbell stand and a ball rack.
    for(const x of [-5.35,-2.53])box(x,.55,-2.75,.09,1.06,.58,black);
    for(let j=0;j<2;j++){
      const y=.45+j*.5,z=-2.6-j*.23;
      box(-3.95,y,z,3.1,.1,.42,steel);
      for(let i=0;i<7;i++){
        let x=-5.21+i*.42;
        rod([x,y+.19,z-.24],[x,y+.19,z+.24],.036,silver);
        for(const s of sides)rod([x,y+.19,z+s*.15],[x,y+.19,z+s*.27],.138,black,.138,8);
      }
    }
    for(let i=0;i<3;i++){
      shadow(-5.25+i*.97,-1.3,.47,.4);
      ball(-5.25+i*.97,.44,-1.3,.43,[0xff612a,0x9aabb9,0x293344][i]);
    }
    // Plant in the back corner.
    rod([5.47,0,-3.21],[5.47,.68,-3.21],.27,steel,.38);
    for(let i=0;i<11;i++){
      let t=i*2.41;
      rod([5.47,.53,-3.21],[5.47+cos(t)*.46,1.28+.43*sin(i*13.8),-3.21+sin(t)*.46],.125,i%2?0x429d75:0x246655,.015,5);
    }
  }
  function equipment(i){
    shadow(0,0,i<4?.72:i<6?1.38:.68,1.21);
    if(i<2){
      box(0,.165,0,1.25,.26,2.46,black);
      box(0,.3,0,1.05,.05,2.22,0x424952);
      for(let k=0;k<12;k++)box(0,.33,k*.17-.87,1,.014,.025,0x303844);
      for(const s of sides){
        box(.58*s,.31,0,.11,.09,2.4,steel);box(.62*s,.31,0,.035,.055,2.38,orange);
        rod([s*.53,.31,-.95],[s*.53,1.53,-.65],.067,steel);
        box(.53*s,1.39,-.36,.12,.12,.77,black);
      }
      box(0,1.55,-.74,1.16,.42,.19,dark);
      box(0,1.57,-.637,.77,.28,.03,black);box(0,1.56,-.613,.57,.04,.02,0x80efcf);
      box(0,1.36,-.66,1.04,.048,.14,orange);
    }else if(i<4){
      for(const z of [-.7,.7])box(0,.07,z,.85,.13,.15,black);
      rod([0,.1,.7],[0,.11,-.7],.07,steel);
      plate(0,.48,-.46,.42);
      rod([0,.13,.59],[0,1.17,-.57],.074,orange);
      rod([0,.08,-.15],[0,1.02,.38],.065,steel);
      rod([0,.31,-.49],[0,1.29,-.49],.05,steel);
      box(0,1.29,-.49,.84,.09,.11,black);box(0,1.01,.38,.44,.115,.47,black);
    }else if(i===4){
      for(const s of sides){
        box(0,.27,s*.77,.19,.51,.15,steel);box(0,.05,s*.77,.85,.09,.21,black);
        box(s*.86,.66,-.57,.093,1.3,.125,steel);box(s*.86,.07,-.46,.14,.13,.99,black);
      }
      box(0,.51,0,.69,.17,2.13,orange);
      if(!occupied[i])bar(1.34,-.55);
    }else if(i===5){
      box(0,.045,0,2.97,.07,2.43,0x976f4b);
      for(const s of sides){
        box(s*1.16,.09,0,.65,.04,2.43,dark);
        box(s*.89,.17,0,.16,.18,2.27,black);
        box(s*.89,1.37,-.68,.14,2.55,.15,orange);
        for(let k=0;k<9;k++)box(s*.89,.81+k*.17,-.59,.059,.051,.033,black);
        box(s*.89,.89,-.24,.14,.08,1,steel);
      }
      box(0,2.63,-.68,1.94,.15,.17,black);
      if(!occupied[i])bar(1.67,-.52);
    }else{
      box(0,.052,0,1.22,.063,2.55,i===6?0xf47741:0x6d8fa9);
      for(const z of [-1.1,1.1])box(0,.089,z,1.16,.012,.05,silver);
      rod([-.61,.2,1.21],[.61,.2,1.21],.13,black);
    }
  }
  function person(i,t){
    const shirt=[0xff5924,0x68b9ee,0xecd886,0xc389fa,0xbf94ff,0x69d2b2,0x3b517d,0xff9363][i];
    const skin=[0xd58c5b,0xffbb80,0xc68254][i%3], hair=0x2b211e;
    function torso(hips,shoulders,head){
      rod(hips,shoulders,.185,shirt,.27);
      rod(shoulders,head,.093,skin);
      ball(...head,.164,skin);
      ball(...plus(head,[0,.096,.025]),.153,hair);
      if(i===1||i===5)ball(...plus(head,[0,.18,.08]),.094,hair);
    }
    function arm(a,b,c){
      rod(a,b,.089,shirt,.073,6);rod(b,c,.072,skin,.054,6);
      rod(plus(c,[0,-.055,0]),plus(c,[0,.06,0]),.072,skin,.073,6);
    }
    function leg(a,b,c){
      rod(a,b,.121,dark,.094,7);rod(b,c,.091,black,.058,7);
      box(...c,.16,.115,.29,silver);
    }
    if(i<2){
      const stride=t*5.7+i*1.7,bob=.06*Math.abs(sin(stride));
      const hip=1.196+bob;
      torso([0,hip,.18],[0,hip+.55,.055],[0,hip+.83,-.02]);
      for(const s of sides){
        const kick=s*sin(stride),lift=Math.max(0,s*cos(stride));
        leg([s*.115,hip,.18],[s*.135,hip-.39+.12*kick,-.01-.2*kick],
            [s*.13,.396+.16*lift+.13*kick*kick,.18-.42*kick+.2*lift]);
        arm([s*.24,hip+.01+.49,.055],[s*.29,hip+.19,.1+.23*kick],
            [s*.26,hip+.24-.17*kick,-.19+.23*kick]);
      }
    }else if(i<4){
      torso([0,1.145,.37],[0,1.563,.01],[0,1.77,-.16]);
      for(const s of sides){
        const h=.45+s*.202*sin(t*5),z=.1+s*.202*cos(t*5);
        rod([s*.17,.45,.1],[s*.17,h,z],.03,steel);
        leg([s*.12,1.14,.37],[s*.18,1.01+(h-.45)*.93,-.117+z*.5],[s*.175,h,z]);
        arm([s*.22,1.56,.01],[s*.28,1.32,-.16],[s*.31,1.33,-.46]);
      }
    }else if(i===4){
      const lift=(1+sin(2.65*t))*.5,h=.998+.425*lift;
      torso([0,.73,.29],[0,.765,-.29],[0,.78,-.67]);
      bar(h,-.245);
      for(const s of sides){
        leg([s*.14,.72,.32],[s*.35,.62,.81],[s*.47,.092,.97]);
        arm([s*.22,.785,-.29],[s*(.59-.23*lift),.69+lift*.39,-.24],[s*.485,h,-.245]);
      }
    }else if(i===5){
      const down=(1+sin(t*2.35))*.5,h=1.116-.405*down;
      torso([0,h,.14-.33*down],[0,h+.54-.059*down,.14-.09*down],[0,h+.81-.058*down,.22-.064*down]);
      bar(h+.57-.059*down,.04-.09*down);
      for(const s of sides){
        leg([s*.14,h,.14-.33*down],[s*.28,.638,.18+.29*down],[s*.32,.19,.14]);
        arm([s*.23,h+.483,.12-.09*down],[s*.44,h+.27,-.064-.09*down],[s*.58,h+.57-.059*down,.04-.09*down]);
      }
    }else{
      const h=.35+(1+sin(3*t))*.21;
      torso([0,h*.71+.049,.05],[0,h,-.56],[0,h+.026,-.87]);
      for(const s of sides){
        leg([s*.12,h*.71+.049,.05],[s*.137,h*.46+.08,.51],[s*.145,.16,.96]);
        arm([s*.224,h,-.49],[s*(.65-.4*h),h*.6+.03,-.38],[s*.33,.153,-.54]);
      }
    }
  }

  // WebGL handles hidden surfaces. The CPU fallback uses the same triangles
  // and a depth buffer when hardware acceleration is unavailable.
  function renderer(){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false});
    if(!gl){
      const ctx=canvas.getContext('2d');
      let lastStatic, background, depths, lastAxes;
      return function drawCPU(parts,project,axes){
        const w=canvas.width,h=canvas.height,frame=ctx.createImageData(w,h);
        const zbuffer=new Float32Array(w*h).fill(-Infinity);
        const signature=JSON.stringify(axes)+w+','+h;
        for(const part of parts){
          if(part===lastStatic && signature===lastAxes){
            frame.data.set(background);zbuffer.set(depths);continue;
          }
          for(let k=0;k<part.length;k+=18){
          const a=project(...part.subarray(k,k+3)),b=project(...part.subarray(k+6,k+9)),c=project(...part.subarray(k+12,k+15));
          const u=sub(b,a),v=sub(c,a),det=u[0]*v[1]-v[0]*u[1];
          if(Math.abs(det)<.025) continue;
          const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
          const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
          for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
            const p=((x-a[0])*v[1]-(y-a[1])*v[0])/det,q=((y-a[1])*u[0]-(x-a[0])*u[1])/det;
            if(p<0||q<0||p+q>1) continue;
            const z=a[2]+p*u[2]+q*v[2],index=y*w+x;
            if(z<=zbuffer[index])continue;
            zbuffer[index]=z;
            for(let j=0;j<3;j++)frame.data[index*4+j]=part[k+3+j]*255;
            frame.data[index*4+3]=255;
          }
        }
          if(part===parts[0]){
            lastStatic=part; lastAxes=signature;
            background=frame.data.slice();depths=zbuffer.slice();
          }
        }
        ctx.putImageData(frame,0,0);
      };
    }
    function shader(kind,source){
      const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,`
      attribute vec3 pos, rgb;
      uniform vec3 rightAxis, upAxis, depthAxis, center;
      varying lowp vec3 color;
      void main(){
        vec3 p = pos - center;
        gl_Position=vec4(dot(p,rightAxis),dot(p,upAxis),-dot(p,depthAxis),1.0);
        color=rgb;
      }`));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying lowp vec3 color;
      void main(){gl_FragColor=vec4(color,1.0);}`));
    gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const pos=gl.getAttribLocation(program,'pos'),rgb=gl.getAttribLocation(program,'rgb');
    gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(rgb);
    const buffers=[gl.createBuffer(),gl.createBuffer()];
    let previous;
    function run(parts,project,axes){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const [key,value] of Object.entries(axes))gl.uniform3fv(gl.getUniformLocation(program,key),value);
      parts.forEach((part,i)=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);
        if(i||part!==previous)gl.bufferData(gl.ARRAY_BUFFER,part,i?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(rgb,3,gl.FLOAT,false,24,12);
        gl.drawArrays(gl.TRIANGLES,0,part.length/6);
      });
      previous=parts[0];
    }
    run.gpu=true;
    run.dispose=()=>gl.getExtension('WEBGL_lose_context')?.loseContext();
    return run;
  }
  let yaw=.48,tilt=.49,zoom=1,center=[0,1.46,0],target=-1,drag=null,frame;
  let building,orientation='',last=0,t=0,dirty=true,stopped=false,visible=true;
  let playing=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=renderer();
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  let hits=[];
  function paint(){
    const w=canvas.width,h=canvas.height;
    if(!w||!h)return;
    const back=cos(yaw)>0,left=sin(yaw)>0;
    if(orientation!==String(back)+left){
      orientation=String(back)+left;
      mesh=[];origin=[0,0,0];room(back,left);
      sites.forEach(([x,z],i)=>{origin=[x,0,z];equipment(i);});
      building=new Float32Array(mesh);
    }
    mesh=[];
    sites.forEach(([x,z],i)=>{
      origin=[x,0,z];
      if(occupied[i])person(i,t);
      if(i===target){
        const a=i===4||i===5?1.51:.74;
        for(const s of sides){
          box(a*s,.133,0,.05,.05,2.71,0xff9b4a);
          box(0,.133,1.36*s,2*a,.05,.05,0xff9b4a);
        }
      }
    });
    const sx=sin(yaw),cx=cos(yaw),sy=sin(tilt),cy=cos(tilt);
    const scale=zoom*Math.min(w/15.5,h/(Math.abs(sx)*12.4*sy+Math.abs(cx)*8.4*sy+3.8*cy+1.26));
    const rightAxis=mul([cx,0,-sx],2*scale/w),upAxis=mul([-sx*sy,cy,-cx*sy],2*scale/h);
    const depthAxis=mul([sx*cy,sy,cx*cy],.05);
    const project=(x,y,z)=>{
      x-=center[0];y-=center[1];z-=center[2];
      const d=x*sx+z*cx;
      return [w*.5+(x*cx-z*sx)*scale,h*.5+(d*sy-y*cy)*scale,d*cy+y*sy];
    };
    hits=sites.map(([x,z])=>project(x,.69,z).concat(scale));
    draw([building,new Float32Array(mesh)],project,{rightAxis,upAxis,depthAxis,center});
  }
  function loop(now){
    if(stopped)return;
    if(visible&&(dirty||(playing&&occupied.some(Boolean)&&now-last>=(draw.gpu?32:65)))){
      if(playing)t+=Math.min(.09,(now-last)/1000);
      last=now;dirty=false;paint();
    }
    frame=requestAnimationFrame(loop);
  }
  const resize=new ResizeObserver(()=>{
    const ratio=draw.gpu?Math.min(2,devicePixelRatio||1):Math.min(1,820/canvas.clientWidth);
    canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);dirty=true;
  });
  resize.observe(canvas);
  const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;dirty=true;});
  observer.observe(canvas);
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,tilt};};
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.009;tilt=clamp(drag.tilt+(e.clientY-drag.y)*.006,.17,1.41);dirty=true;
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointerup=e=>{
    if(drag&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6){
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
      const ds=hits.map(([a,b,_,s])=>Math.hypot(a-x,b-y)/s),best=Math.min(...ds);
      if(best<1.27)onPick(ds.indexOf(best));
    }
    drag=null;
  };
  frame=requestAnimationFrame(loop);
  return {
    playing:()=>playing,
    reset(){yaw=.48;tilt=.49;zoom=1;center=[0,1.46,0];dirty=true;},
    select(i){target=i;if(zoom>1.6)center=[sites[i][0],1,sites[i][1]];dirty=true;},
    focus(i){zoom=2.27;center=[sites[i][0],1,sites[i][1]];dirty=true;},
    zoom(dir){zoom=clamp(zoom+dir*.23,.6,3);if(zoom<1.45)center=[0,1.46,0];dirty=true;},
    toggle(){playing=!playing;last=performance.now();dirty=true;return playing;},
    destroy(){stopped=true;resize.disconnect();observer.disconnect();cancelAnimationFrame(frame);draw.dispose?.();}
  };
}
