import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TIP_FLOWERS } from "./ekran.js";
const SHELL = '#b3165f';
const CREAM = '#ffe9c4';
const DARK = '#17101f';
const WOOD = '#6b3d22';
const CHROME = '#e9e4dc';
const CORNER_STEPS = 10;
const SCREEN_X = -0.43;
const ringPoints = ({ w, h, r, z, x = 0 }) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sy], corner) => Array.from({ length: CORNER_STEPS + 1 }, (_, i) => {
    const angle = (corner + i / CORNER_STEPS) * (Math.PI / 2);
    return new THREE.Vector3(x + sx * (w / 2 - r) + r * Math.cos(angle), sy * (h / 2 - r) + r * Math.sin(angle), z);
}));
const loft = (rings) => {
    const rows = rings.map(ringPoints);
    const count = rows[0].length;
    const index = rows.slice(1).flatMap((_, row) => Array.from({ length: count }, (__, i) => {
        const a = row * count + i;
        const b = row * count + ((i + 1) % count);
        return [a, b, a + count, b, b + count, a + count];
    }).flat());
    const geometry = new THREE.BufferGeometry().setFromPoints(rows.flat());
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    return geometry;
};
const GLASS = { w: 2.5, h: 2.0, z: 0.34, bulge: 0.2 };
const glassGeometry = () => {
    const geometry = new THREE.PlaneGeometry(2, 2, 40, 32);
    const position = geometry.getAttribute('position');
    for (let i = 0; i < position.count; i += 1) {
        const u = position.getX(i);
        const v = position.getY(i);
        position.setXYZ(i, (u * (1 - 0.035 * v * v) * GLASS.w) / 2, (v * (1 - 0.045 * u * u) * GLASS.h) / 2, GLASS.bulge * (1 - (u * u + v * v) / 2));
    }
    geometry.computeVertexNormals();
    return geometry;
};
const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAGMENT = `
uniform sampler2D map; uniform float time, noise, power; varying vec2 vUv;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec2 p = vUv * 2.0 - 1.0;
  float roll = noise * 0.12 * sin(vUv.y * 9.0 + time * 14.0);
  vec2 at = vec2(vUv.x + roll, fract(vUv.y + noise * 0.3));
  float split = 0.0011 + noise * 0.012;
  vec3 color = vec3(texture2D(map, at + vec2(split, 0.0)).r, texture2D(map, at).g, texture2D(map, at - vec2(split, 0.0)).b);
  float snow = hash(floor(vUv * vec2(300.0, 220.0)) + floor(time * 30.0));
  color = mix(color, vec3(snow), noise * 0.85);
  color *= 0.94 + 0.06 * sin(vUv.y * 768.0 * 1.5708);
  color *= 1.08 - 0.3 * pow(length(p) * 0.72, 3.0);
  float open = smoothstep(power * 1.15, power * 1.15 - 0.06, abs(p.y)) * smoothstep(0.0, 0.05, power);
  color = mix(vec3(0.012, 0.01, 0.02), color + (1.0 - power) * 0.8, open);
  vec2 corner = abs(p) * vec2(1.25, 1.0) - vec2(1.25, 1.0) + 0.24;
  float edge = length(max(corner, 0.0)) - 0.24;
  color *= 1.0 - smoothstep(-0.035, -0.012, edge);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`;
const between = (from, to, r1, r2, material) => {
    const direction = to.clone().sub(from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, direction.length(), 20), material);
    mesh.position.copy(from).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
};
const softShadow = () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 });
    const c = canvas.getContext('2d');
    if (c) {
        const glow = c.createRadialGradient(128, 128, 0, 128, 128, 128);
        glow.addColorStop(0, 'rgba(20,8,30,.5)');
        glow.addColorStop(0.55, 'rgba(20,8,30,.22)');
        glow.addColorStop(1, 'rgba(20,8,30,0)');
        c.fillStyle = glow;
        c.fillRect(0, 0, 256, 256);
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, -2.3, -0.6);
    return mesh;
};
const buildSet = (screen) => {
    const set = new THREE.Group();
    const plastic = new THREE.MeshPhysicalMaterial({ color: SHELL, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 });
    const cream = new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: 0.5, clearcoat: 0.3 });
    const dark = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.6 });
    const chrome = new THREE.MeshStandardMaterial({ color: CHROME, roughness: 0.16, metalness: 1 });
    const wood = new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.55 });
    const add = (geometry, material, x = 0, y = 0, z = 0) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        set.add(mesh);
        return mesh;
    };
    add(loft([
        { w: 0.02, h: 0.02, r: 0.01, z: -2.16 }, { w: 1.3, h: 1.05, r: 0.2, z: -2.16 }, { w: 1.42, h: 1.16, r: 0.25, z: -2.12 }, { w: 1.48, h: 1.22, r: 0.28, z: -2.02 },
        { w: 1.62, h: 1.34, r: 0.32, z: -1.72 }, { w: 2.5, h: 2.0, r: 0.42, z: -1.3 }, { w: 3.4, h: 2.62, r: 0.46, z: -0.9 }, { w: 3.84, h: 2.94, r: 0.46, z: -0.66 }, { w: 3.97, h: 3.07, r: 0.45, z: -0.52 }, { w: 4, h: 3.1, r: 0.44, z: -0.4 },
        { w: 4, h: 3.1, r: 0.44, z: 0.4 }, { w: 3.97, h: 3.07, r: 0.43, z: 0.5 }, { w: 3.89, h: 2.99, r: 0.4, z: 0.57 }, { w: 3.78, h: 2.88, r: 0.36, z: 0.6 }, { w: 3.68, h: 2.78, r: 0.32, z: 0.59 }, { w: 3.63, h: 2.73, r: 0.3, z: 0.54 }, { w: 3.62, h: 2.72, r: 0.3, z: 0.4 },
    ]), plastic);
    add(loft([{ w: 3.64, h: 2.74, r: 0.3, z: 0.47 }, { w: 2.68, h: 2.2, r: 0.36, z: 0.47, x: SCREEN_X }, { w: 2.64, h: 2.16, r: 0.35, z: 0.465, x: SCREEN_X }, { w: 2.62, h: 2.14, r: 0.35, z: 0.44, x: SCREEN_X }]), cream);
    add(loft([{ w: 2.63, h: 2.15, r: 0.35, z: 0.45, x: SCREEN_X }, { w: 2.36, h: 1.88, r: 0.24, z: 0.33, x: SCREEN_X }, { w: 0.02, h: 0.02, r: 0.01, z: 0.3, x: SCREEN_X }]), dark);
    const glass = glassGeometry();
    add(glass, screen, SCREEN_X, 0, GLASS.z);
    add(glass, new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.12, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 0.55 }), SCREEN_X, 0, GLASS.z + 0.012);
    const knobAt = (y) => {
        const knob = new THREE.Group();
        const parts = [[0.29, 0.29, 0.05, chrome], [0.2, 0.23, 0.22, plastic]];
        parts.forEach(([top, bottom, depth, material], i) => {
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, depth, 40), material);
            mesh.rotation.x = Math.PI / 2;
            mesh.position.z = i === 0 ? 0.02 : 0.13;
            knob.add(mesh);
        });
        const mark = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.17, 0.02), cream);
        mark.position.set(0, 0.09, 0.245);
        knob.add(mark);
        knob.position.set(1.36, y, 0.47);
        set.add(knob);
        return knob;
    };
    const knob = knobAt(0.88);
    knobAt(0.2).rotation.z = -0.9;
    const slot = new THREE.CapsuleGeometry(0.026, 0.46, 4, 10);
    Array.from({ length: 7 }, (_, i) => add(slot, dark, 1.36, -0.32 - i * 0.115, 0.468)).forEach((mesh) => { mesh.rotation.z = Math.PI / 2; });
    [-1, 1].forEach((side) => Array.from({ length: 5 }, (_, i) => add(slot, dark, side * 0.28, 0.32 - i * 0.14, -2.155)).forEach((mesh) => { mesh.rotation.z = Math.PI / 2; mesh.scale.setScalar(0.8); }));
    [[1.45, 0.25], [-1.45, 0.25], [1.05, -1.0], [-1.05, -1.0]].forEach(([x, z]) => {
        const top = new THREE.Vector3(x, z < 0 ? -1.15 : -1.5, z);
        const foot = new THREE.Vector3(x * 1.2, -2.28, z * 1.35);
        set.add(between(foot, top, 0.05, 0.1, wood), between(foot, foot.clone().lerp(top, 0.12), 0.052, 0.058, chrome));
    });
    const base = add(new THREE.SphereGeometry(0.34, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), dark, 0, 1.53, -0.1);
    base.scale.y = 0.62;
    const loader = new THREE.TextureLoader();
    const root = new THREE.Vector3(0, 1.68, -0.1);
    [new THREE.Vector3(-1.2, 2.5, -0.2), new THREE.Vector3(1.1, 2.36, -0.05)].forEach((tip, i) => {
        set.add(between(root, tip, 0.024, 0.014, chrome));
        const map = loader.load(TIP_FLOWERS[i]);
        map.colorSpace = THREE.SRGBColorSpace;
        const flower = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true }));
        flower.position.copy(tip);
        flower.scale.setScalar(0.78);
        set.add(flower);
    });
    return { set, knob };
};
const FIELD = 26;
const VIEW = { width: 4.9, height: 5.3, middle: 0.14 };
const REST = { x: 0.1, y: -0.46 };
const HOLD_MS = 1600;
const TAP_PX = 6;
export const mountTelevision = (host, screen, onTap) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.replaceChildren(renderer.domElement);
    const scene = new THREE.Scene();
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.75;
    const key = new THREE.DirectionalLight('#fff4e0', 2.4);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const map = new THREE.CanvasTexture(screen);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const uniforms = { map: { value: map }, time: { value: 0 }, noise: { value: 0 }, power: { value: 0 } };
    const { set, knob } = buildSet(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT }));
    scene.add(set, softShadow());
    const camera = new THREE.PerspectiveCamera(FIELD, 1, 0.1, 60);
    new ResizeObserver(() => {
        const { clientWidth: width, clientHeight: height } = host;
        if (width === 0 || height === 0)
            return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        const reach = Math.max(VIEW.height, VIEW.width / camera.aspect) / 2 / Math.tan((FIELD * Math.PI) / 360);
        camera.position.set(0, VIEW.middle + 0.5, reach + 0.6);
        camera.lookAt(0, VIEW.middle, 0);
        camera.updateProjectionMatrix();
    }).observe(host);
    const turn = { ...REST };
    let drag = null;
    let releasedAt = -Infinity;
    host.addEventListener('pointerdown', (event) => {
        drag = { x: event.clientX, y: event.clientY, moved: 0 };
        host.setPointerCapture(event.pointerId);
    });
    host.addEventListener('pointermove', (event) => {
        if (!drag)
            return;
        const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
        drag = { x: event.clientX, y: event.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        turn.y += dx * 0.009;
        turn.x = Math.min(0.55, Math.max(-0.2, turn.x + dy * 0.004));
    });
    const release = (event) => {
        if (event.type === 'pointerup' && drag && drag.moved < TAP_PX)
            onTap();
        drag = null;
        releasedAt = performance.now();
        turn.y -= Math.round((turn.y - REST.y) / (Math.PI * 2)) * Math.PI * 2;
    };
    host.addEventListener('pointerup', release);
    host.addEventListener('pointercancel', release);
    const frame = (ms, { noise, power, channel, still, isFresh }) => {
        if (!drag && performance.now() - releasedAt > HOLD_MS) {
            const sway = still ? 0 : Math.sin(ms / 2600) * 0.1;
            turn.x += (REST.x - turn.x) * 0.05;
            turn.y += (REST.y + sway - turn.y) * 0.05;
        }
        set.rotation.set(turn.x, turn.y, 0);
        knob.rotation.z += (-channel * 0.9 - knob.rotation.z) * 0.18;
        uniforms.time.value = (ms / 1000) % 100;
        uniforms.noise.value = noise;
        uniforms.power.value = power;
        if (isFresh)
            map.needsUpdate = true;
        renderer.render(scene, camera);
    };
    return { frame };
};
