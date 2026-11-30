
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL=import.meta.env.BASE_URL+'assets/hex-dumbbell.glb';
export async function mountPremiumHero(host){
  const stage=host.querySelector('.premium-stage');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(navigator.connection?.saveData){host.dataset['3d']='fallback';return;}
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});}
  catch(error){host.dataset['3d']='fallback';throw error;}
  renderer.setClearColor(0,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.14;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,100);
  camera.position.set(3.1,2.1,9.7);camera.lookAt(0,.12,0);
  const pmrem=new THREE.PMREMGenerator(renderer);
  const room=new RoomEnvironment();
  const env=pmrem.fromScene(room,.05);
  scene.environment=env.texture;scene.environmentIntensity=1.0;room.dispose();pmrem.dispose();
  const key=new THREE.DirectionalLight(0xfff7e9,3.2);
  key.position.set(-3,6,4);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:20});
  key.shadow.normalBias=.025;key.shadow.bias=-.0003;key.shadow.radius=4;
  scene.add(key);
  const fill=new THREE.DirectionalLight(0xe7f2ff,1.0);fill.position.set(4,2,3);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xd3f69b,3.0);rim.position.set(1,4,-4);scene.add(rim);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.ShadowMaterial({opacity:.24}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-1.18;ground.receiveShadow=true;scene.add(ground);
  let gltf;
  try{gltf=await new GLTFLoader().loadAsync(MODEL);}
  catch(error){env.dispose();renderer.dispose();renderer.domElement.remove();host.dataset['3d']='fallback';throw error;}
  const original=gltf.scene;
  const box=new THREE.Box3().setFromObject(original),dimensions=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const max=Math.max(dimensions.x,dimensions.y,dimensions.z);
  if(!Number.isFinite(max)||max<=0){renderer.dispose();host.dataset['3d']='fallback';throw Error('Invalid model dimensions');}
  original.position.sub(center);
  original.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  const normalized=new THREE.Group();normalized.add(original);normalized.scale.setScalar(3.05/max);
  const hero=new THREE.Group(),secondary=new THREE.Group();
  hero.add(normalized);secondary.add(normalized.clone(true));secondary.scale.setScalar(.82);
  scene.add(hero,secondary);
  let visible=true,raf=0,previous=0,elapsed=0,slowFrames=0,still=false,disposed=false;
  const mouse=new THREE.Vector2(),target=new THREE.Vector2();
  function theme(){const dark=document.documentElement.dataset.theme==='black';
    scene.environmentIntensity=dark ? 0.84 : 1.2;
    key.intensity=dark?3.5:3.1;fill.intensity=dark ? 0.8 : 1.35;rim.intensity=dark?3.7:2;
    rim.color.set(dark?0xc4ed82:0xffffff);ground.material.opacity=dark ? 0.42 : 0.23;
    renderer.toneMappingExposure=dark?1.03:1.16;
  }
  function draw(delta=0){if(disposed)return;
    elapsed+=delta;
    mouse.lerp(target,.065);
    const t=motion.matches||still?0:elapsed;
    hero.position.set(-.72, -.13+Math.sin(t*.72)*.13,.58);
    secondary.position.set(.95,.64+Math.sin(t*.68+1.8)*.12,-.82);
    hero.rotation.set(.18+Math.sin(t*.43)*.12+mouse.y*.12,-.45+Math.sin(t*.37)*.27+mouse.x*.22,-.18);
    secondary.rotation.set(-.32+Math.sin(t*.4)*.16,-.95+Math.cos(t*.31)*.25+mouse.x*.15,.33);
    renderer.render(scene,camera);
  }
  function resize(){const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const mobile=rect.width<520;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.6));
    renderer.setSize(rect.width,rect.height,false);
    camera.aspect=rect.width/rect.height;camera.fov=mobile?43:35;camera.updateProjectionMatrix();draw();
  }
  function frame(now){raf=0;if(disposed||!visible||document.hidden||motion.matches||still)return;
    const gap=previous?now-previous:34;
    if(gap>=32){previous=now;draw(Math.min(gap,80)/1000);
      if(gap>105)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
      if(slowFrames>=25){still=true;host.dataset['3d']='still';draw();return;}
    }
    raf=requestAnimationFrame(frame);
  }
  function sync(){if(raf)cancelAnimationFrame(raf);raf=0;previous=0;if(disposed)return;
    if(visible&&!document.hidden){theme();draw();if(!motion.matches&&!still)raf=requestAnimationFrame(frame);}
  }
  function pointer(e){const r=host.getBoundingClientRect();if(!motion.matches&&!still)target.set((e.clientX-r.left)/r.width-.5,-((e.clientY-r.top)/r.height-.5));}
  host.addEventListener('pointermove',pointer,{passive:true});
  host.addEventListener('pointerleave',()=>target.set(0,0),{passive:true});
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;if(raf)cancelAnimationFrame(raf);host.dataset['3d']='fallback';});
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(host);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  motion.addEventListener('change',()=>{target.set(0,0);mouse.set(0,0);sync()});
  document.addEventListener('visibilitychange',sync);
  theme();resize();host.dataset['3d']='ready';sync();
}
