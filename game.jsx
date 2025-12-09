const { useState, useEffect, useRef } = React;

function DesertShooter() {
  const mountRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, paused, gameOver
  const [wave, setWave] = useState(1);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [health, setHealth] = useState(150); // Santé augmentée de 100 à 150
  const [ammo, setAmmo] = useState(30);
  const [enemiesRemaining, setEnemiesRemaining] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [joystickActive, setJoystickActive] = useState(false);
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef(null);

  // Initialiser le contexte audio
  useEffect(() => {
    if (typeof window !== 'undefined' && !audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  }, []);

  // Fonction pour créer des sons synthétiques
  const playSound = (type) => {
    if (!soundEnabled || !audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const now = ctx.currentTime;
    
    try {
      switch(type) {
        case 'shoot': {
          // Son de tir - court et percutant
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
          
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }
        
        case 'hit': {
          // Son d'impact - explosion courte
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          
          osc.type = 'square';
          osc.frequency.setValueAtTime(150, now);
          osc.frequency.exponentialRampToValueAtTime(50, now + 0.2);
          
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(500, now);
          
          gain.gain.setValueAtTime(0.4, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
        
        case 'kill': {
          // Son d'élimination - plus long et satisfaisant
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(200, now);
          osc1.frequency.exponentialRampToValueAtTime(50, now + 0.3);
          
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(400, now);
          osc2.frequency.exponentialRampToValueAtTime(100, now + 0.3);
          
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
          
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);
          
          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + 0.3);
          osc2.stop(now + 0.3);
          break;
        }
        
        case 'damage': {
          // Son de dégâts reçus - alerte
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.setValueAtTime(300, now + 0.05);
          osc.frequency.setValueAtTime(400, now + 0.1);
          
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 0.15);
          break;
        }
        
        case 'reload': {
          // Son de rechargement
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'square';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.setValueAtTime(500, now + 0.1);
          
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 0.2);
          break;
        }
        
        case 'waveComplete': {
          // Son de vague complétée - victoire
          const notes = [523.25, 659.25, 783.99]; // C, E, G
          notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.1);
            
            gain.gain.setValueAtTime(0.2, now + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(now + i * 0.1);
            osc.stop(now + i * 0.1 + 0.3);
          });
          break;
        }
        
        case 'gameOver': {
          // Son de game over - descendant
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.exponentialRampToValueAtTime(100, now + 1);
          
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 1);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(now);
          osc.stop(now + 1);
          break;
        }
      }
    } catch (error) {
      console.log('Erreur audio:', error);
    }
  };

  // Musique d'ambiance en boucle
  const playAmbientMusic = () => {
    if (!soundEnabled || !audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const playDroneNote = () => {
      if (!soundEnabled) return;
      
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      
      // Drone atmosphérique
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(110, now);
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(165, now);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 2);
      gain.gain.setValueAtTime(0.05, now + 8);
      gain.gain.linearRampToValueAtTime(0, now + 10);
      
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 10);
      osc2.stop(now + 10);
      
      setTimeout(playDroneNote, 10000);
    };
    
    playDroneNote();
  };

  useEffect(() => {
    setIsMobile('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    if (gameState !== 'playing') return;

    let scene, camera, renderer, player, enemies = [], bullets = [], particles = [];
    let clock = new THREE.Clock();
    let keys = {};
    let mouseMovement = { x: 0, y: 0 };
    let cameraAngle = { horizontal: 0, vertical: 0.3 };
    let playerVelocity = new THREE.Vector3();
    let isJumping = false;
    let touchControls = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 } };
    let currentWave = wave;
    let currentEnemies = wave * 3 + 2;
    let spawnTimer = 0;

    // Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xe8c4a0, 50, 200);
    scene.background = new THREE.Color(0xe8c4a0);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    // Lighting - warm desert lighting
    const ambientLight = new THREE.AmbientLight(0xffd89b, 0.5);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    sunLight.position.set(50, 80, 30);
    sunLight.castShadow = true;
    sunLight.shadow.camera.left = -100;
    sunLight.shadow.camera.right = 100;
    sunLight.shadow.camera.top = 100;
    sunLight.shadow.camera.bottom = -100;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    scene.add(sunLight);

    // Ground - desert floor
    const groundGeometry = new THREE.PlaneGeometry(500, 500, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xd4a76a,
      roughness: 0.9,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    
    // Add terrain variation
    const positions = groundGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      positions.setZ(i, Math.random() * 2 - 1);
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();
    
    scene.add(ground);

    // Add rocks and cacti for desert atmosphere
    const addDesertProp = (x, z, type) => {
      if (type === 'rock') {
        const rockGeometry = new THREE.DodecahedronGeometry(Math.random() * 2 + 1, 0);
        const rockMaterial = new THREE.MeshStandardMaterial({ 
          color: 0x8b7355,
          roughness: 1
        });
        const rock = new THREE.Mesh(rockGeometry, rockMaterial);
        rock.position.set(x, Math.random() * 0.5, z);
        rock.rotation.set(Math.random(), Math.random(), Math.random());
        rock.castShadow = true;
        rock.receiveShadow = true;
        scene.add(rock);
      } else if (type === 'cactus') {
        const cactusGroup = new THREE.Group();
        const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.4, 3, 8);
        const cactusMaterial = new THREE.MeshStandardMaterial({ color: 0x4a6e3c });
        const trunk = new THREE.Mesh(trunkGeometry, cactusMaterial);
        trunk.position.y = 1.5;
        trunk.castShadow = true;
        cactusGroup.add(trunk);
        
        // Arms
        const armGeometry = new THREE.CylinderGeometry(0.2, 0.25, 1.5, 8);
        const arm1 = new THREE.Mesh(armGeometry, cactusMaterial);
        arm1.position.set(0.5, 2, 0);
        arm1.rotation.z = Math.PI / 2;
        arm1.castShadow = true;
        cactusGroup.add(arm1);
        
        cactusGroup.position.set(x, 0, z);
        scene.add(cactusGroup);
      }
    };

    // Scatter props
    for (let i = 0; i < 40; i++) {
      const x = (Math.random() - 0.5) * 200;
      const z = (Math.random() - 0.5) * 200;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 15) {
        addDesertProp(x, z, Math.random() > 0.6 ? 'rock' : 'cactus');
      }
    }

    // Player setup
    const playerGroup = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.BoxGeometry(1, 1.8, 0.6);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5d3f });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.9;
    body.castShadow = true;
    playerGroup.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xf4d4a8 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 2.2;
    head.castShadow = true;
    playerGroup.add(head);

    // Weapon
    const weaponGeometry = new THREE.BoxGeometry(0.15, 0.15, 1.2);
    const weaponMaterial = new THREE.MeshStandardMaterial({ color: 0x2c2c2c });
    const weapon = new THREE.Mesh(weaponGeometry, weaponMaterial);
    weapon.position.set(0.4, 1.2, -0.8);
    weapon.castShadow = true;
    playerGroup.add(weapon);

    player = playerGroup;
    player.position.set(0, 0, 0);
    scene.add(player);

    // Enemy creation
    const createEnemy = () => {
      const enemyGroup = new THREE.Group();
      
      const bodyGeo = new THREE.BoxGeometry(1, 1.6, 0.5);
      const enemyMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
      const enemyBody = new THREE.Mesh(bodyGeo, enemyMat);
      enemyBody.position.y = 0.8;
      enemyBody.castShadow = true;
      enemyGroup.add(enemyBody);

      const headGeo = new THREE.SphereGeometry(0.35, 12, 12);
      const headMat = new THREE.MeshStandardMaterial({ color: 0xd2a679 });
      const enemyHead = new THREE.Mesh(headGeo, headMat);
      enemyHead.position.y = 1.9;
      enemyHead.castShadow = true;
      enemyGroup.add(enemyHead);

      // Spawn at random position far from player
      const angle = Math.random() * Math.PI * 2;
      const distance = 40 + Math.random() * 30;
      enemyGroup.position.set(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
      );

      enemyGroup.userData = {
        health: 100,
        speed: 0.015 + Math.random() * 0.01, // Vitesse réduite de moitié
        lastShot: 0
      };

      enemies.push(enemyGroup);
      scene.add(enemyGroup);
      setEnemiesRemaining(prev => prev + 1);
    };

    // Initial enemy spawn
    for (let i = 0; i < currentEnemies; i++) {
      setTimeout(() => createEnemy(), i * 500);
    }

    // Bullet creation
    const shootBullet = () => {
      if (ammo <= 0) return;
      
      setAmmo(prev => prev - 1);
      playSound('shoot'); // Son de tir
      
      // Bullet plus visible
      const bulletGeometry = new THREE.SphereGeometry(0.3, 16, 16);
      const bulletMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 2
      });
      const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
      
      // Ajouter un halo lumineux autour de la balle
      const glowGeometry = new THREE.SphereGeometry(0.5, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        transparent: true,
        opacity: 0.3
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      bullet.add(glow);
      
      const direction = new THREE.Vector3(0, 0, -1);
      direction.applyEuler(new THREE.Euler(cameraAngle.vertical, cameraAngle.horizontal, 0, 'YXZ'));
      
      bullet.position.copy(player.position);
      bullet.position.y += 1.6;
      bullet.position.add(direction.multiplyScalar(2));
      
      bullet.userData = {
        velocity: direction.multiplyScalar(2),
        life: 100
      };
      
      bullets.push(bullet);
      scene.add(bullet);
    };

    // Particle system for effects
    const createParticles = (position, color, count = 15) => {
      for (let i = 0; i < count; i++) {
        const particleGeo = new THREE.SphereGeometry(0.1, 4, 4);
        const particleMat = new THREE.MeshBasicMaterial({ color });
        const particle = new THREE.Mesh(particleGeo, particleMat);
        
        particle.position.copy(position);
        particle.userData = {
          velocity: new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            Math.random() * 0.4,
            (Math.random() - 0.5) * 0.3
          ),
          life: 30
        };
        
        particles.push(particle);
        scene.add(particle);
      }
    };

    // Input handling
    const onKeyDown = (e) => { keys[e.code] = true; };
    const onKeyUp = (e) => { keys[e.code] = false; };
    const onMouseMove = (e) => {
      if (document.pointerLockElement === renderer.domElement) {
        mouseMovement.x = e.movementX;
        mouseMovement.y = e.movementY;
      }
    };
    const onClick = (e) => {
      if (document.pointerLockElement !== renderer.domElement) {
        renderer.domElement.requestPointerLock();
      } else {
        shootBullet();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onClick);

    // Touch controls for mobile
    let touchStartPos = { x: 0, y: 0 };
    let lookTouchStart = { x: 0, y: 0 };
    let lookTouchId = null;
    let moveTouchId = null;

    const onTouchStart = (e) => {
      Array.from(e.changedTouches).forEach(touch => {
        const x = touch.clientX;
        if (x < window.innerWidth / 2) {
          // Left side - movement joystick
          moveTouchId = touch.identifier;
          touchStartPos = { x: touch.clientX, y: touch.clientY };
          setJoystickActive(true);
          setJoystickPos({ x: touch.clientX, y: touch.clientY });
        } else {
          // Right side - look/aim control
          lookTouchId = touch.identifier;
          lookTouchStart = { x: touch.clientX, y: touch.clientY };
        }
      });
    };

    const onTouchMove = (e) => {
      e.preventDefault();
      Array.from(e.touches).forEach(touch => {
        if (touch.identifier === moveTouchId) {
          const deltaX = touch.clientX - touchStartPos.x;
          const deltaY = touch.clientY - touchStartPos.y;
          touchControls.move = { 
            x: Math.max(-1, Math.min(1, deltaX / 50)),
            y: Math.max(-1, Math.min(1, deltaY / 50))
          };
        } else if (touch.identifier === lookTouchId) {
          // Calculate camera rotation from touch movement
          const deltaX = touch.clientX - lookTouchStart.x;
          const deltaY = touch.clientY - lookTouchStart.y;
          
          // Update camera angles based on touch drag
          cameraAngle.horizontal -= deltaX * 0.005;
          cameraAngle.vertical -= deltaY * 0.005;
          cameraAngle.vertical = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, cameraAngle.vertical));
          
          // Update start position for continuous dragging
          lookTouchStart = { x: touch.clientX, y: touch.clientY };
        }
      });
    };

    const onTouchEnd = (e) => {
      Array.from(e.changedTouches).forEach(touch => {
        if (touch.identifier === moveTouchId) {
          moveTouchId = null;
          touchControls.move = { x: 0, y: 0 };
          setJoystickActive(false);
        } else if (touch.identifier === lookTouchId) {
          lookTouchId = null;
          // Shoot when releasing right side
          shootBullet();
        }
      });
    };

    if (isMobile) {
      renderer.domElement.addEventListener('touchstart', onTouchStart, { passive: false });
      renderer.domElement.addEventListener('touchmove', onTouchMove, { passive: false });
      renderer.domElement.addEventListener('touchend', onTouchEnd, { passive: false });
    }

    // Animation loop
    const animate = () => {
      const animationId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Camera rotation
      if (!isMobile) {
        cameraAngle.horizontal -= mouseMovement.x * 0.002;
        cameraAngle.vertical -= mouseMovement.y * 0.002;
        cameraAngle.vertical = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, cameraAngle.vertical));
        mouseMovement.x = 0;
        mouseMovement.y = 0;
      }
      // La rotation mobile est maintenant gérée dans onTouchMove

      // Player movement
      const moveSpeed = 0.25; // Augmenté de 0.15 à 0.25 pour être plus rapide que les ennemis
      const rotationSpeed = 0.05; // Vitesse de rotation
      const inputVector = new THREE.Vector3();

      if (!isMobile) {
        // Rotation avec A/D et flèches gauche/droite
        if (keys['KeyA'] || keys['ArrowLeft']) {
          cameraAngle.horizontal += rotationSpeed;
        }
        if (keys['KeyD'] || keys['ArrowRight']) {
          cameraAngle.horizontal -= rotationSpeed;
        }
        
        // Déplacement avant/arrière avec W/S et flèches haut/bas
        if (keys['KeyW'] || keys['ArrowUp']) inputVector.z -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputVector.z += 1;
        
        // Déplacement latéral avec Q/E pour strafe
        if (keys['KeyQ']) inputVector.x -= 1;
        if (keys['KeyE']) inputVector.x += 1;
      } else {
        inputVector.x = touchControls.move.x;
        inputVector.z = touchControls.move.y;
      }

      if (inputVector.length() > 0) {
        inputVector.normalize();
        inputVector.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraAngle.horizontal);
        playerVelocity.x = inputVector.x * moveSpeed;
        playerVelocity.z = inputVector.z * moveSpeed;
      } else {
        playerVelocity.x *= 0.8;
        playerVelocity.z *= 0.8;
      }

      // Jumping
      if ((keys['Space'] || keys['KeyW']) && !isJumping && player.position.y <= 0.1) {
        playerVelocity.y = 0.3;
        isJumping = true;
      }

      // Gravity
      playerVelocity.y -= 0.02;
      player.position.add(playerVelocity);

      if (player.position.y < 0) {
        player.position.y = 0;
        playerVelocity.y = 0;
        isJumping = false;
      }

      // Keep player in bounds
      player.position.x = Math.max(-100, Math.min(100, player.position.x));
      player.position.z = Math.max(-100, Math.min(100, player.position.z));

      // Camera follow player
      const cameraDistance = 8;
      const cameraHeight = 3;
      camera.position.x = player.position.x + Math.sin(cameraAngle.horizontal) * cameraDistance * Math.cos(cameraAngle.vertical);
      camera.position.y = player.position.y + cameraHeight + Math.sin(cameraAngle.vertical) * cameraDistance;
      camera.position.z = player.position.z + Math.cos(cameraAngle.horizontal) * cameraDistance * Math.cos(cameraAngle.vertical);
      camera.lookAt(player.position.x, player.position.y + 1.5, player.position.z);

      // Update enemies
      enemies.forEach((enemy, idx) => {
        const dirToPlayer = new THREE.Vector3()
          .subVectors(player.position, enemy.position)
          .normalize();
        
        enemy.position.add(dirToPlayer.multiplyScalar(enemy.userData.speed));
        enemy.lookAt(player.position);

        // Enemy shooting
        const distToPlayer = enemy.position.distanceTo(player.position);
        if (distToPlayer < 30 && Date.now() - enemy.userData.lastShot > 2500) { // Tir moins fréquent
          enemy.userData.lastShot = Date.now();
          // Chance to damage player
          if (Math.random() > 0.6) { // Chance réduite de toucher
            playSound('damage'); // Son de dégâts
            setHealth(prev => {
              const newHealth = Math.max(0, prev - 5); // Dégâts réduits de 10 à 5
              if (newHealth === 0) {
                playSound('gameOver'); // Son de game over
                setTimeout(() => setGameState('gameOver'), 100);
              }
              return newHealth;
            });
          }
        }

        // Check collision with player
        if (distToPlayer < 2) {
          playSound('damage'); // Son de dégâts
          setHealth(prev => {
            const newHealth = Math.max(0, prev - 3); // Dégâts de collision réduits de 5 à 3
            if (newHealth === 0) {
              playSound('gameOver'); // Son de game over
              setTimeout(() => setGameState('gameOver'), 100);
            }
            return newHealth;
          });
        }
      });

      // Update bullets
      bullets = bullets.filter(bullet => {
        bullet.position.add(bullet.userData.velocity);
        bullet.userData.life--;

        if (bullet.userData.life <= 0) {
          scene.remove(bullet);
          return false;
        }

        // Check collision with enemies
        for (let i = enemies.length - 1; i >= 0; i--) {
          if (bullet.position.distanceTo(enemies[i].position) < 2) {
            enemies[i].userData.health -= 50;
            createParticles(bullet.position, 0xff0000);
            playSound('hit'); // Son d'impact
            scene.remove(bullet);

            if (enemies[i].userData.health <= 0) {
              createParticles(enemies[i].position, 0xff4500, 25);
              playSound('kill'); // Son d'élimination
              scene.remove(enemies[i]);
              enemies.splice(i, 1);
              setKills(prev => prev + 1);
              setScore(prev => prev + 100);
              setEnemiesRemaining(prev => prev - 1);
            }
            return false;
          }
        }

        return true;
      });

      // Update particles
      particles = particles.filter(particle => {
        particle.position.add(particle.userData.velocity);
        particle.userData.velocity.y -= 0.01;
        particle.userData.life--;
        particle.scale.multiplyScalar(0.95);

        if (particle.userData.life <= 0) {
          scene.remove(particle);
          return false;
        }
        return true;
      });

      // Wave system
      if (enemies.length === 0 && enemiesRemaining === 0) {
        currentWave++;
        setWave(currentWave);
        currentEnemies = currentWave * 3 + 2;
        setAmmo(30);
        setHealth(prev => Math.min(150, prev + 30)); // Régénération augmentée
        playSound('waveComplete'); // Son de vague complétée
        
        for (let i = 0; i < currentEnemies; i++) {
          setTimeout(() => createEnemy(), i * 500);
        }
      }

      // Ammo reload
      if (keys['KeyR'] && ammo < 30) {
        setAmmo(30);
        playSound('reload'); // Son de rechargement
        keys['KeyR'] = false; // Empêcher le spam
      }

      renderer.render(scene, camera);
    };

    const animationId = requestAnimationFrame(function gameLoop() {
      animate();
      requestAnimationFrame(gameLoop);
    });

    // Window resize
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      
      // Nettoyer TOUS les objets de la scène
      enemies.forEach(enemy => scene.remove(enemy));
      bullets.forEach(bullet => scene.remove(bullet));
      particles.forEach(particle => scene.remove(particle));
      enemies = [];
      bullets = [];
      particles = [];
      
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [gameState, wave, ammo, isMobile]);

  const startGame = () => {
    setGameState('playing');
    setWave(1);
    setScore(0);
    setKills(0);
    setHealth(150); // Santé initiale à 150
    setAmmo(30);
    setEnemiesRemaining(0);
    
    // Démarrer la musique d'ambiance
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    setTimeout(() => playAmbientMusic(), 100);
    playSound('waveComplete'); // Son de début
  };

  const pauseGame = () => {
    setGameState('paused');
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const returnToMenu = () => {
    setGameState('menu');
  };

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      margin: 0, 
      padding: 0, 
      overflow: 'hidden',
      fontFamily: '"Rajdhani", "Teko", sans-serif',
      position: 'relative',
      background: 'linear-gradient(135deg, #2c1810 0%, #5a3a2a 100%)'
    }}>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=Teko:wght@500;700&display=swap" rel="stylesheet" />
      
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Menu Screen */}
      {gameState === 'menu' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, rgba(44, 24, 16, 0.95) 0%, rgba(90, 58, 42, 0.95) 100%)',
          backdropFilter: 'blur(10px)',
          color: '#f4d4a8',
          textAlign: 'center',
          padding: '20px',
          animation: 'fadeIn 0.5s ease-in'
        }}>
          <h1 style={{ 
            fontSize: 'clamp(3rem, 10vw, 7rem)', 
            margin: '0 0 20px 0',
            fontFamily: '"Teko", sans-serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '4px',
            textShadow: '0 0 20px rgba(255, 140, 0, 0.6), 0 0 40px rgba(255, 69, 0, 0.4)',
            background: 'linear-gradient(45deg, #ffd700, #ff8c00, #ff4500)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            DESERT COMBAT
          </h1>
          
          <p style={{ 
            fontSize: 'clamp(1rem, 3vw, 1.5rem)', 
            marginBottom: '40px',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 600,
            opacity: 0.9,
            maxWidth: '600px'
          }}>
            Survivez aux vagues d'ennemis dans le désert impitoyable
          </p>

          <div style={{ marginBottom: '40px', textAlign: 'left', maxWidth: '400px', width: '100%' }}>
            <h3 style={{ 
              fontSize: '1.5rem', 
              marginBottom: '15px',
              fontFamily: '"Teko", sans-serif',
              color: '#ff8c00'
            }}>
              CONTRÔLES
            </h3>
            {!isMobile ? (
              <div style={{ fontSize: '1rem', lineHeight: '1.8', opacity: 0.85 }}>
                <p>🎮 <strong>W/S / Flèches ↑↓</strong> : Avancer/Reculer</p>
                <p>🔄 <strong>A/D / Flèches ←→</strong> : Tourner</p>
                <p>↔️ <strong>Q/E</strong> : Déplacement latéral</p>
                <p>🖱️ <strong>Souris</strong> : Viser haut/bas</p>
                <p>🔫 <strong>Clic gauche</strong> : Tirer</p>
                <p>⬆️ <strong>Espace</strong> : Sauter</p>
                <p>🔄 <strong>R</strong> : Recharger</p>
              </div>
            ) : (
              <div style={{ fontSize: '1rem', lineHeight: '1.8', opacity: 0.85 }}>
                <p>📱 <strong>Gauche</strong> : Joystick - Déplacer</p>
                <p>📱 <strong>Droite</strong> : Glisser pour viser, relâcher pour tirer</p>
                <p>🔄 <strong>Jouez en mode paysage</strong> pour une meilleure expérience</p>
              </div>
            )}
          </div>

          <button
            onClick={startGame}
            style={{
              fontSize: 'clamp(1.2rem, 4vw, 2rem)',
              padding: '20px 60px',
              background: 'linear-gradient(135deg, #ff6600 0%, #ff4500 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: '"Teko", sans-serif',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '3px',
              boxShadow: '0 8px 20px rgba(255, 69, 0, 0.4), 0 0 0 3px rgba(255, 140, 0, 0.3)',
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.05) translateY(-2px)';
              e.target.style.boxShadow = '0 12px 30px rgba(255, 69, 0, 0.6), 0 0 0 4px rgba(255, 140, 0, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1) translateY(0)';
              e.target.style.boxShadow = '0 8px 20px rgba(255, 69, 0, 0.4), 0 0 0 3px rgba(255, 140, 0, 0.3)';
            }}
          >
            COMMENCER
          </button>
        </div>
      )}

      {/* HUD */}
      {gameState === 'playing' && (
        <>
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            color: '#f4d4a8',
            fontSize: 'clamp(1rem, 3vw, 1.5rem)',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 700,
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(255, 140, 0, 0.4)'
            }}>
              VAGUE: <span style={{ color: '#ff8c00' }}>{wave}</span>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(255, 215, 0, 0.4)'
            }}>
              SCORE: <span style={{ color: '#ffd700' }}>{score}</span>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(255, 69, 0, 0.4)'
            }}>
              KILLS: <span style={{ color: '#ff4500' }}>{kills}</span>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(0, 255, 0, 0.4)'
            }}>
              ENNEMIS: <span style={{ color: '#90EE90' }}>{enemiesRemaining}</span>
            </div>
          </div>

          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            color: '#f4d4a8',
            fontSize: 'clamp(1rem, 3vw, 1.5rem)',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 700,
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            alignItems: 'flex-end'
          }}>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(255, 0, 0, 0.4)',
              minWidth: '200px'
            }}>
              <div style={{ marginBottom: '5px' }}>VIE: {health}/150</div>
              <div style={{
                width: '100%',
                height: '10px',
                background: 'rgba(0,0,0,0.5)',
                borderRadius: '5px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${(health / 150) * 100}%`,
                  height: '100%',
                  background: health > 75 ? 'linear-gradient(90deg, #00ff00, #90EE90)' : 
                             health > 40 ? 'linear-gradient(90deg, #ffff00, #ffa500)' : 
                             'linear-gradient(90deg, #ff0000, #ff4500)',
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>
            <div style={{ 
              background: 'rgba(0,0,0,0.6)', 
              padding: '10px 20px', 
              borderRadius: '8px',
              border: '2px solid rgba(255, 255, 0, 0.4)'
            }}>
              MUNITIONS: <span style={{ color: ammo < 10 ? '#ff4500' : '#ffff00' }}>{ammo}/30</span>
            </div>
          </div>

          <button
            onClick={pauseGame}
            style={{
              position: 'absolute',
              top: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '1.2rem',
              padding: '12px 30px',
              background: 'rgba(0,0,0,0.7)',
              color: '#f4d4a8',
              border: '2px solid rgba(255, 140, 0, 0.5)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: '"Teko", sans-serif',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '2px',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255, 140, 0, 0.3)';
              e.target.style.borderColor = '#ff8c00';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(0,0,0,0.7)';
              e.target.style.borderColor = 'rgba(255, 140, 0, 0.5)';
            }}
          >
            ⏸ PAUSE
          </button>

          {/* Bouton Son */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playSound('reload');
            }}
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '1.2rem',
              padding: '12px 24px',
              background: soundEnabled ? 'rgba(0,200,0,0.3)' : 'rgba(200,0,0,0.3)',
              color: '#f4d4a8',
              border: `2px solid ${soundEnabled ? 'rgba(0, 255, 0, 0.5)' : 'rgba(255, 0, 0, 0.5)'}`,
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: '"Teko", sans-serif',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '2px',
              transition: 'all 0.3s ease',
              zIndex: 1000
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateX(-50%) scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateX(-50%) scale(1)';
            }}
          >
            {soundEnabled ? '🔊 SON ACTIVÉ' : '🔇 SON DÉSACTIVÉ'}
          </button>

          {/* Mobile Controls */}
          {isMobile && (
            <>
              {/* Movement Joystick - plus bas et à gauche */}
              <div style={{
                position: 'absolute',
                bottom: '40px',
                left: '100px',
                width: '140px',
                height: '140px',
                borderRadius: '50%',
                background: 'rgba(0,0,0,0.4)',
                border: '3px solid rgba(255, 140, 0, 0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 1000
              }}>
                {joystickActive && (
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'rgba(255, 140, 0, 0.7)',
                    boxShadow: '0 0 20px rgba(255, 140, 0, 0.8)'
                  }} />
                )}
                <div style={{
                  position: 'absolute',
                  bottom: '-30px',
                  fontSize: '0.8rem',
                  color: '#f4d4a8',
                  textAlign: 'center',
                  fontFamily: '"Rajdhani", sans-serif',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                }}>
                  DÉPLACER
                </div>
              </div>

              {/* Aim/Shoot area - plus bas et à droite */}
              <div style={{
                position: 'absolute',
                bottom: '40px',
                right: '100px',
                width: '140px',
                height: '140px',
                borderRadius: '50%',
                background: 'rgba(255, 69, 0, 0.3)',
                border: '3px solid rgba(255, 69, 0, 0.7)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontSize: '3rem',
                color: '#fff',
                zIndex: 1000
              }}>
                🎯
                <div style={{
                  position: 'absolute',
                  bottom: '-30px',
                  fontSize: '0.8rem',
                  color: '#f4d4a8',
                  textAlign: 'center',
                  fontFamily: '"Rajdhani", sans-serif',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                }}>
                  VISER / TIRER
                </div>
              </div>
            </>
          )}

          {/* Crosshair */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none'
          }}>
            <div style={{
              width: '30px',
              height: '3px',
              background: 'rgba(255, 255, 255, 0.8)',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 0 5px rgba(0,0,0,0.8)'
            }} />
            <div style={{
              width: '3px',
              height: '30px',
              background: 'rgba(255, 255, 255, 0.8)',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 0 5px rgba(0,0,0,0.8)'
            }} />
          </div>
        </>
      )}

      {/* Pause Screen */}
      {gameState === 'paused' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(10px)',
          color: '#f4d4a8',
          gap: '30px'
        }}>
          <h2 style={{ 
            fontSize: 'clamp(2rem, 8vw, 5rem)', 
            margin: 0,
            fontFamily: '"Teko", sans-serif',
            fontWeight: 700,
            color: '#ff8c00'
          }}>
            PAUSE
          </h2>
          
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={resumeGame}
              style={{
                fontSize: '1.5rem',
                padding: '15px 40px',
                background: 'linear-gradient(135deg, #00cc00 0%, #008800 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: '"Teko", sans-serif',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '2px',
                boxShadow: '0 5px 15px rgba(0, 200, 0, 0.4)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              ▶ CONTINUER
            </button>
            
            <button
              onClick={returnToMenu}
              style={{
                fontSize: '1.5rem',
                padding: '15px 40px',
                background: 'linear-gradient(135deg, #cc0000 0%, #880000 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: '"Teko", sans-serif',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '2px',
                boxShadow: '0 5px 15px rgba(200, 0, 0, 0.4)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              🏠 MENU
            </button>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState === 'gameOver' && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, rgba(139, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.95) 100%)',
          backdropFilter: 'blur(10px)',
          color: '#f4d4a8',
          textAlign: 'center',
          padding: '20px',
          animation: 'fadeIn 0.5s ease-in'
        }}>
          <h2 style={{ 
            fontSize: 'clamp(2.5rem, 10vw, 6rem)', 
            margin: '0 0 20px 0',
            fontFamily: '"Teko", sans-serif',
            fontWeight: 700,
            color: '#ff4500',
            textShadow: '0 0 30px rgba(255, 69, 0, 0.8)'
          }}>
            GAME OVER
          </h2>
          
          <div style={{ 
            fontSize: 'clamp(1.2rem, 4vw, 2rem)', 
            marginBottom: '40px',
            fontFamily: '"Rajdhani", sans-serif',
            fontWeight: 700
          }}>
            <p>SCORE FINAL: <span style={{ color: '#ffd700' }}>{score}</span></p>
            <p>VAGUES COMPLÉTÉES: <span style={{ color: '#ff8c00' }}>{wave - 1}</span></p>
            <p>ENNEMIS ÉLIMINÉS: <span style={{ color: '#ff4500' }}>{kills}</span></p>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={startGame}
              style={{
                fontSize: '1.5rem',
                padding: '15px 40px',
                background: 'linear-gradient(135deg, #ff6600 0%, #ff4500 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: '"Teko", sans-serif',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '2px',
                boxShadow: '0 5px 15px rgba(255, 69, 0, 0.4)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              🔄 REJOUER
            </button>
            
            <button
              onClick={returnToMenu}
              style={{
                fontSize: '1.5rem',
                padding: '15px 40px',
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#f4d4a8',
                border: '2px solid rgba(255, 140, 0, 0.5)',
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: '"Teko", sans-serif',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '2px',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 140, 0, 0.2)';
                e.target.style.borderColor = '#ff8c00';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                e.target.style.borderColor = 'rgba(255, 140, 0, 0.5)';
              }}
            >
              🏠 MENU
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
// Monter l'application React
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<DesertShooter />);
