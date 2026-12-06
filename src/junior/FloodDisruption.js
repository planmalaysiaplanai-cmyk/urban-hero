import { DataTexture, Vector3 } from 'three';
import { ThunderAbility } from '../abilities/ThunderAbility.js';
import { MeteorAbility } from '../abilities/MeteorAbility.js';
import { FissureSystem } from '../effects/GroundFissures.js';
import { patchOnBeforeCompile } from '../utils/shaderPatch.js';
import { frame } from '../core/FrameUniforms.js';
import { BurstSystem } from '../effects/BurstSphere.js';
import { DecalSystem } from '../effects/GroundDecals.js';
import { LightPool } from '../effects/LightPool.js';
import { ParticleEngine } from '../particles/ParticleEngine.js';


export function makeJuniorDisruption(scene, camera, renderer) {
  const particles = new ParticleEngine(scene);
  const lights = new LightPool(scene);
  const decals = new DecalSystem(scene);
  const bursts = new BurstSystem(scene);
  const fissures = new FissureSystem(scene);
  const context = { scene, camera, particles, lights, decals, bursts, fissures,
    environment: { registerShadowCasterWithPatch: patchOnBeforeCompile },
    flash: { trigger() {} }, shake: { rumble() {}, add() {} } };
  const variants = new Map();
  function effect(kind) {
    if (!variants.has(kind)) {
      const ability = kind === 'meteor' ? new MeteorAbility(context) : new ThunderAbility(context);
      ability.group.visible = false;
      scene.add(ability.group);
      variants.set(kind, ability);
    }
    return variants.get(kind);
  }
  // Junior does not run the game's depth prepass. A far-plane texture keeps
  // original shaders' soft fade valid; the normal depth test still occludes them.
  const farDepth = new DataTexture(new Uint8Array([255,255,255,255]), 1, 1);
  farDepth.needsUpdate = true;
  let current;
  function reset() {
    current?.destroy();
    current = null;
    particles.reset();
    decals.clear();
    bursts.clear();
    fissures.clear();
    lights.reset();
  }
  return {
    play([kind, from, to]) {
      reset();
      current = effect(kind);
      const origin = new Vector3(from[0], 0, from[1]);
      const direction = new Vector3(to[0] - from[0], 0, to[1] - from[1]);
      current.spawn(origin, direction.clone().normalize(), direction.length());
    },
    tick(time, dt) {
      frame.uTime.value = time;
      frame.uDelta.value = dt;
      frame.uSceneDepth.value = farDepth;
      frame.uCameraNear.value = camera.near;
      frame.uCameraFar.value = camera.far;
      renderer.getDrawingBufferSize(frame.uResolution.value);
      if (current) {
        current.update(dt);
        if (!current.isActive) { current.destroy(); current = null; }
      }
      particles.flush();
      decals.update(dt);
      bursts.update(dt);
      fissures.update(dt);
      lights.update(dt);
    },
    reset
  };
}
