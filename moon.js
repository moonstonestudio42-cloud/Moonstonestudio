try{
  const s=$('#stage'),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50),gl=new THREE.WebGLRenderer({antialias:true,alpha:true});
  gl.setPixelRatio(Math.min(devicePixelRatio,2));s.append(gl.domElement);
  /* crescent moon lamp */
  const lamp=new THREE.Group();scene.add(lamp);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=(x-i)**2*(3-2*(x-i)),v=(y-j)**2*(3-2*(y-j));
    return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
  const R=1.6,cx=-.78,cy=.48,r2=1.63,U=360,V=110,a0=-136*Math.PI/180,a1=73*Math.PI/180;
  const point=(a,v)=>{const x=Math.cos(a),y=Math.sin(a),d=x*cx+y*cy,inner=Math.min(R,d+Math.sqrt(d*d-cx*cx-cy*cy+r2*r2)),r=inner+(R-inner)*v;return [x*r,y*r,R-inner]};
  const craters=[];
  for(let i=0;i<90;i++){const q=point(a0+(a1-a0)*(.08+rnd()*.84),.15+rnd()*.7);craters.push([q[0],q[1],Math.min(q[2]*.3,.025+rnd()**3*.17)])}
  const pos=[],col=[],idx=[],cream=new THREE.Color(0xe9dfca),gold=new THREE.Color(0xf2c45f),c=new THREE.Color();
  for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
    const v=j/V,[x,y,width]=point(a0+(a1-a0)*i/U,v);
    let z=Math.sqrt(Math.max(0,Math.sin(Math.PI*v)))*width*.2+noise(x*14,y*14)*.035+noise(x*40,y*40)*.014;
    for(const [px,py,r] of craters){const d=Math.hypot(x-px,y-py)/r;
      if(d<1.5)z+=r*((d<1?-(1-d*d)*.45:0)+.14*Math.exp(-(((d-1)/.16)**2)))}
    pos.push(x,y,z);c.copy(cream).lerp(gold,v**4);col.push(c.r,c.g,c.b);
    if(i<U&&j<V){const a=i*(V+1)+j,b=a+V+1;idx.push(a,a+1,b,a+1,b+1,b)}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  lamp.add(new THREE.Mesh(geo,new THREE.MeshPhongMaterial({vertexColors:true,shininess:4,side:THREE.DoubleSide})));
  const ring=(r,t,color,z)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,16,180),new THREE.MeshBasicMaterial({color}));m.position.z=z;lamp.add(m)};
  ring(R+.03,.04,0xfff0c2,.05);ring(R+.14,.035,0x2a2418,0);
  const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');
  const f=g.createRadialGradient(256,256,0,256,256,256);
  [[.4,0],[.6,.14],[.71,.65],[.78,.2],[1,0]].forEach(([s,o])=>f.addColorStop(s,`rgba(255,200,95,${o})`));
  g.fillStyle=f;g.fillRect(0,0,512,512);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(4.6,4.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.position.z=-.08;lamp.add(glow);
  const side=new THREE.DirectionalLight(0xffdf9a,.55);side.position.set(3,-2,1.2);
  const roam=new THREE.PointLight(0xffc247,.7,5);lamp.add(roam);
  scene.add(side,new THREE.AmbientLight(0xfff0d8,.38));
  let mx=0,my=0;
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  gl.setAnimationLoop(t=>{
    const w=s.clientWidth,h=s.clientHeight;if(!w)return;
    gl.setSize(w,h);cam.aspect=w/h;cam.position.z=Math.max(7,5.5*h/w);cam.updateProjectionMatrix();
    lamp.rotation.y=Math.sin(t/2200)*.22+mx*.5;lamp.rotation.x=Math.sin(t/3100)*.08+my*.3;
    roam.position.set(1.45*Math.cos(t/1600),1.45*Math.sin(t/1600),.7);
    glow.material.opacity=.85+Math.sin(t/900)*.15;
    gl.render(scene,cam)});
}catch(e){}
