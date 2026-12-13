/* Lightweight optional Three.js ambience; gracefully falls back to CSS-only effects. */
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
  const page = location.pathname.split('/').pop() || 'index.html';
  const enabled = ['index.html','admin.html','student-dashboard.html','guardian-dashboard.html','teacher-dashboard.html'].includes(page);
  if (reduce || !enabled || small || !window.WebGLRenderingContext) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'motion-scene';
  canvas.setAttribute('aria-hidden','true');
  document.body.prepend(canvas);

  const start = () => {
    if (!window.THREE) return;
    let renderer, scene, camera, mesh, points, frame = 0, raf = 0;
    try {
      renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:false, powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(window.innerWidth, window.innerHeight);
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(55, window.innerWidth/window.innerHeight, .1, 100);
      camera.position.z = 8;
      const geometry = new THREE.IcosahedronGeometry(1.7, 1);
      const material = new THREE.MeshBasicMaterial({color:0x16b981, wireframe:true, transparent:true, opacity:.13});
      mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(3.3, .2, -1);
      scene.add(mesh);
      const count = 65, positions = new Float32Array(count*3);
      for(let i=0;i<count;i++){
        positions[i*3]=(Math.random()-.5)*16;
        positions[i*3+1]=(Math.random()-.5)*10;
        positions[i*3+2]=(Math.random()-.5)*5-2;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position',new THREE.BufferAttribute(positions,3));
      points = new THREE.Points(pg,new THREE.PointsMaterial({color:0x55c9a1,size:.035,transparent:true,opacity:.5}));
      scene.add(points);
      document.body.classList.add('has-motion-scene');
      const draw = () => {
        raf = requestAnimationFrame(draw);
        if (++frame % 2) return;
        mesh.rotation.x += .0008; mesh.rotation.y += .0012;
        points.rotation.y += .00015;
        renderer.render(scene,camera);
      };
      draw();
      const resize = () => {
        camera.aspect=window.innerWidth/window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth,window.innerHeight);
      };
      window.addEventListener('resize',resize,{passive:true});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else draw();});
    } catch(e) {
      canvas.remove();
    }
  };
  const script=document.createElement('script');
  script.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
  script.onload=start;
  script.onerror=()=>canvas.remove();
  document.head.appendChild(script);
})();
