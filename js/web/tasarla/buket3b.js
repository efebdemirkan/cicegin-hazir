import * as THREE from 'three';
import { firstScene, nextScene, pushBy, withoutBranch } from "../../src/core/bouquetScene.js";
import { flowerById, paperById } from "../../src/core/catalog.js";
import { layoutBouquet } from "../../src/core/layout.js";
import { wrapOf } from "../../src/core/wrap.js";
import { isStill } from "../tanitim/cizim.js";
import { makeTurnable } from "./cevir.js";
import { loadModel } from "./model.js";
import { depthOf, placeInSpace, TIE } from "./yer3b.js";
export const RIBBONS = { beyaz: '#b9626f', kraft: '#1d5c40', pudra: '#8e2f45', lila: '#5a3f86', adacayi: '#f0e6d2', siyah: '#e4d2b0' };
const STEM_COLOR = '#4f7238';
const FRAME_WIDTH = 3;
const FRAME_BOTTOM = -1.8;
const FIELD_OF_VIEW = 20;
const GRIP_RADIUS = 1.3;
const ENTER_MS = 720;
const ENTER_FROM = 0.95;
const STAGGER_MS = 55;
const LEAVE_MS = 260;
const MOVE_MS = 550;
const TOUCH_MS = 230;
const GIVE_MS = 620;
const PAINT_MS = 320;
const MAX_PIXEL_RATIO = 2;
const SLOW_FRAME_MS = 45;
const SLOW_FRAMES = 10;
const LIGHT_PIXEL_RATIO = 1.25;
const LIGHT_SHADOW_EVERY = 4;
const PETAL_GLOW = 0.24;
const PAPER_GLOW = 0.1;
const clamp = (t) => Math.min(1, Math.max(0, t));
const easeOut = (t) => 1 - (1 - t) ** 3;
const vec = (v) => new THREE.Vector3(...v);
const TIE_AT = vec(TIE);
const facing = (axis, spin) => {
    const z = vec(axis).normalize();
    const a = new THREE.Vector3(0, Math.abs(z.y) > 0.98 ? 0 : 1, Math.abs(z.y) > 0.98 ? -1 : 0).cross(z).normalize();
    const b = z.clone().cross(a);
    const x = a.clone().multiplyScalar(Math.cos(spin)).addScaledVector(b, Math.sin(spin));
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
};
const spotOf = ({ at, axis, spin, scale }, model) => ({ position: vec(at).sub(TIE_AT), turn: facing(axis, spin), scale: new THREE.Vector3().setScalar(scale * model.scale) });
const glowing = (material, amount) => {
    material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += diffuseColor.rgb * ${amount.toFixed(3)};`);
    };
    material.customProgramCacheKey = () => `parlak-${amount}`;
    return material;
};
const leafName = ({ kind, seed }) => `yaprak-${kind}-${seed}`;
const modelNames = (items) => [...new Set(items.flatMap((item) => [item.flower, ...(item.leaf ? [leafName(item.leaf)] : [])]))];
const WRAP_MODELS = ['kagit-arka', 'kagit-on', 'kurdele'];
const stretch = (model, { x, up, down }) => {
    const source = model.geometry('beyaz');
    const from = source.getAttribute('position');
    const next = new THREE.BufferGeometry();
    const points = Float32Array.from({ length: from.count * 3 }, (_, i) => {
        const value = from.getComponent(Math.floor(i / 3), i % 3) * model.scale;
        if (i % 3 !== 1)
            return value * x;
        return TIE[1] + (value - TIE[1]) * (value > TIE[1] ? up : down);
    });
    next.setAttribute('position', new THREE.BufferAttribute(points, 3));
    next.setAttribute('color', source.getAttribute('color'));
    next.setIndex(source.getIndex());
    next.computeVertexNormals();
    return next;
};
export const mountSolid = (canvas, frame, { onFirstDrag, onLost }) => {
    const still = isStill();
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); onLost(); });
    const world = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 60);
    const key = new THREE.DirectionalLight('#fff4e8', 3.1);
    key.position.set(-3.2, 5.2, 6.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -2.6, near: 1, far: 16 });
    key.shadow.normalBias = 0.03;
    key.shadow.bias = -0.0006;
    key.shadow.radius = 5;
    key.shadow.intensity = 0.62;
    const rim = new THREE.DirectionalLight('#ffe6f2', 1.1);
    rim.position.set(4, 3, -3.5);
    world.add(key, rim, new THREE.HemisphereLight('#ffffff', '#ead9e0', 2.1));
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    const branches = new THREE.Group();
    branches.position.copy(TIE_AT);
    tilt.add(spin);
    spin.add(branches);
    world.add(tilt);
    const petals = glowing(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5 }), PETAL_GLOW);
    const stalk = new THREE.MeshStandardMaterial({ color: STEM_COLOR, roughness: 0.6 });
    const sheet = glowing(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.78 }), PAPER_GLOW);
    const ribbon = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.4 });
    const tube = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5);
    const meshOf = (geometry, material) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    };
    const wrapMeshes = [sheet, sheet, ribbon].map((material) => meshOf(new THREE.BufferGeometry(), material));
    let moves = [];
    let ticking = 0;
    let last = 0;
    let pixelsPerUnit = 100;
    let slowFrames = 0;
    let isLight = false;
    let drawn = 0;
    const draw = () => {
        if (canvas.width <= 1 || canvas.height <= 1)
            return;
        const { yaw, pitch } = turn.angle();
        spin.rotation.y = yaw;
        tilt.rotation.x = pitch;
        drawn += 1;
        if (isLight && (!ticking || drawn % LIGHT_SHADOW_EVERY === 0))
            renderer.shadowMap.needsUpdate = true;
        renderer.render(world, camera);
    };
    const watchSpeed = (ms) => {
        if (isLight)
            return;
        slowFrames = ms > SLOW_FRAME_MS ? slowFrames + 1 : 0;
        if (slowFrames < SLOW_FRAMES)
            return;
        isLight = true;
        renderer.shadowMap.autoUpdate = false;
        fit();
    };
    const tick = (now) => {
        watchSpeed(now - last);
        const seconds = Math.min(0.05, (now - last) / 1000);
        last = now;
        const running = moves;
        running.forEach(({ start, ms, step }) => { if (now >= start)
            step(clamp((now - start) / ms)); });
        const finished = running.filter(({ start, ms }) => now >= start + ms);
        moves = moves.filter((move) => !finished.includes(move));
        finished.forEach(({ done }) => done?.());
        const isTurning = turn.step(seconds);
        if (moves.length === 0 && !isTurning)
            ticking = 0;
        draw();
        if (ticking)
            ticking = requestAnimationFrame(tick);
    };
    const wake = () => {
        if (ticking)
            return;
        last = performance.now();
        ticking = requestAnimationFrame(tick);
    };
    const animate = (move, delay = 0) => {
        if (still) {
            move.step(1);
            move.done?.();
        }
        else
            moves = [...moves, { ...move, start: performance.now() + delay }];
        wake();
    };
    const turn = makeTurnable(canvas, { still, pixelsPerRadian: () => pixelsPerUnit * GRIP_RADIUS, onMove: wake, onFirstDrag });
    const fit = () => {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (width === 0 || height === 0 || frame.clientWidth === 0)
            return;
        pixelsPerUnit = frame.clientWidth / FRAME_WIDTH;
        renderer.setPixelRatio(Math.min(isLight ? LIGHT_PIXEL_RATIO : MAX_PIXEL_RATIO, devicePixelRatio));
        renderer.setSize(width, height, false);
        const tall = height / pixelsPerUnit;
        camera.aspect = width / height;
        camera.position.set(0, FRAME_BOTTOM + tall / 2, tall / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360) + 0.4);
        camera.updateProjectionMatrix();
        draw();
    };
    const watcher = new ResizeObserver(fit);
    watcher.observe(canvas);
    watcher.observe(frame);
    let scene = null;
    const nodes = new Map();
    const spotsFor = (placed, depth, models) => {
        const place = placeInSpace({ ...placed, isUpright: flowerById(placed.flower).isUpright ?? false }, depth);
        const modelOf = (name) => { const model = models.get(name); if (!model)
            throw new Error(`Model hazır değil: ${name}`); return model; };
        const { axis, length, radius } = place.stem;
        const stem = { position: new THREE.Vector3(), turn: facing(axis, 0), scale: new THREE.Vector3(radius, radius, Math.max(0.001, length)) };
        const bloom = modelOf(placed.flower);
        const leaf = placed.leaf && place.leaf ? { model: modelOf(leafName(placed.leaf)), spot: place.leaf } : null;
        return {
            along: vec(axis),
            list: [
                { geometry: bloom.geometry(placed.color), material: petals, spot: spotOf(place.bloom, bloom) },
                { geometry: tube, material: stalk, spot: stem },
                ...(leaf ? [{ geometry: leaf.model.geometry('yesil'), material: petals, spot: spotOf(leaf.spot, leaf.model) }] : []),
            ],
        };
    };
    const put = (mesh, { position, turn: way, scale }) => { mesh.position.copy(position); mesh.quaternion.copy(way); mesh.scale.copy(scale); };
    const grow = (placed, depth, models) => {
        const { along, list } = spotsFor(placed, depth, models);
        const group = new THREE.Group();
        const parts = list.map(({ geometry, material, spot }) => {
            const mesh = meshOf(geometry, material);
            put(mesh, spot);
            group.add(mesh);
            return { mesh, spot: () => ({ position: mesh.position.clone(), turn: mesh.quaternion.clone(), scale: mesh.scale.clone() }) };
        });
        branches.add(group);
        return { group, parts, along, leaving: false };
    };
    const enter = (node, order) => {
        const place = (k) => {
            node.group.position.copy(node.along).multiplyScalar(ENTER_FROM * (1 - easeOut(k)));
            node.group.visible = k > 0;
            node.group.scale.setScalar(0.35 + 0.65 * easeOut(clamp(k * 2.2)));
        };
        if (!still)
            place(0);
        animate({ ms: ENTER_MS, step: place }, order * STAGGER_MS);
    };
    const forget = (id) => {
        const node = nodes.get(id);
        if (node)
            branches.remove(node.group);
        nodes.delete(id);
        if (scene)
            scene = withoutBranch(scene, id);
    };
    const leave = (id, node) => {
        if (node.leaving)
            return;
        nodes.set(id, { ...node, leaving: true });
        animate({ ms: LEAVE_MS, step: (k) => { node.group.position.copy(node.along).multiplyScalar(ENTER_FROM * k * k); node.group.scale.setScalar(Math.max(0.01, 1 - k * k)); }, done: () => forget(id) });
    };
    const shift = (node, placed, depth, models) => {
        const { along, list } = spotsFor(placed, depth, models);
        const steps = node.parts.map((part, i) => ({ mesh: part.mesh, from: part.spot(), to: list[i].spot }));
        animate({ ms: MOVE_MS, step: (k) => steps.forEach(({ mesh, from, to }) => {
                const e = easeOut(k);
                mesh.position.lerpVectors(from.position, to.position, e);
                mesh.quaternion.slerpQuaternions(from.turn, to.turn, e);
                mesh.scale.lerpVectors(from.scale, to.scale, e);
            }) });
        return { ...node, along };
    };
    const giveWay = (newcomer, branch, node) => {
        const push = newcomer.id === branch.id || still ? null : pushBy(newcomer.placed, branch.placed);
        if (!push)
            return;
        animate({ ms: GIVE_MS, step: (k) => { const reach = Math.sin(Math.PI * k ** 0.55) / 100; node.group.position.set(push.x * reach, -push.y * reach, 0); } }, TOUCH_MS);
    };
    let wrapped = null;
    const dress = (paper, shape, models) => {
        if (wrapped?.shape !== shape) {
            const { back, front } = wrapOf(shape);
            wrapMeshes.forEach((mesh, i) => {
                const model = models.get(WRAP_MODELS[i]);
                if (!model)
                    throw new Error(`Model hazır değil: ${WRAP_MODELS[i]}`);
                mesh.geometry.dispose();
                mesh.geometry = stretch(model, i === 0 ? back : front);
                spin.add(mesh);
            });
        }
        if (wrapped?.paper !== paper) {
            const paints = [{ material: sheet, to: new THREE.Color(paperById(paper).hex) }, { material: ribbon, to: new THREE.Color(RIBBONS[paper]) }].map((p) => ({ ...p, from: p.material.color.clone() }));
            if (wrapped)
                animate({ ms: PAINT_MS, step: (k) => paints.forEach(({ material, from, to }) => material.color.lerpColors(from, to, k)) });
            else
                paints.forEach(({ material, to }) => material.color.copy(to));
        }
        wrapped = { paper, shape };
    };
    let request = 0;
    const show = async (stems, paper, shape) => {
        request += 1;
        const mine = request;
        const { items, zoom } = layoutBouquet(stems, shape);
        const names = [...WRAP_MODELS, ...modelNames(items)];
        const models = new Map(await Promise.all(names.map(async (name) => [name, await loadModel(name)])));
        if (mine !== request)
            return;
        dress(paper, shape, models);
        const depth = depthOf(wrapOf(shape));
        scene = scene ? nextScene(scene, items) : firstScene(items);
        const { branches: shown, newcomer } = scene;
        const before = branches.scale.x;
        if (nodes.size === 0)
            branches.scale.setScalar(zoom);
        else if (before !== zoom)
            animate({ ms: MOVE_MS, step: (k) => branches.scale.setScalar(before + (zoom - before) * easeOut(k)) });
        if (shown.some(({ id, leaving }) => !leaving && !nodes.has(id)))
            turn.faceFront();
        for (const branch of shown) {
            const known = nodes.get(branch.id);
            if (branch.leaving) {
                if (known)
                    leave(branch.id, known);
                continue;
            }
            if (known) {
                nodes.set(branch.id, shift(known, branch.placed, depth, models));
                if (newcomer)
                    giveWay(newcomer, branch, known);
                continue;
            }
            const node = grow(branch.placed, depth, models);
            nodes.set(branch.id, node);
            if (branch.order !== null)
                enter(node, branch.order);
        }
        wake();
    };
    return {
        show,
        nudge: turn.nudge,
        dispose: () => {
            cancelAnimationFrame(ticking);
            watcher.disconnect();
            renderer.dispose();
        },
    };
};
