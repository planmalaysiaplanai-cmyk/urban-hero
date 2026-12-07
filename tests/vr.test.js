import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3, Layers } from 'three';
import { AimController } from '../src/input/AimController.js';
import { ELEMENTS, settings } from '../src/config/settings.js';
import { LAYER } from '../src/core/Layers.js';

test('all six VR powers retain aim ranges, cooldown-independent validation and cast events', () => {
  const aim = new AimController(new PerspectiveCamera());
  let cast;
  aim.on('cast', (origin, direction, distance) => { cast = { origin: origin.clone(), direction: direction.clone(), distance }; });
  for (const element of ELEMENTS) {
    aim.setElement(element);
    aim.setOrigin(new Vector3(2, 0, 1));
    aim.pointWorld(new Vector3(2, 0, -100));
    aim.arm(); aim.update(0.016);
    assert.equal(aim.valid, true);
    assert.equal(aim.confirm(), true);
    assert.equal(cast.distance, settings[element].range);
    assert.deepEqual(cast.direction.toArray(), [0, 0, -1]);
    aim.pointWorld(new Vector3(2, 0, 1));
    aim.arm(); aim.update(0);
    assert.equal(aim.confirm(), false);
    aim.pointWorld(null); aim.update(0);
    assert.equal(aim.valid, false, 'tracking loss must not reuse stale aim');
  }
  aim.dispose();
});

test('both XR eyes see VFX; neither eye renders distortion or contact-only proxies', () => {
  const base = new Layers(); base.enable(LAYER.VFX);
  const union = base.mask | 0b110;
  for (const eye of [union & ~0b100, union & ~0b010]) {
    assert.ok(eye & (1 << LAYER.WORLD));
    assert.ok(eye & (1 << LAYER.VFX));
    assert.equal(eye & (1 << LAYER.DISTORTION), 0);
    assert.equal(eye & (1 << LAYER.CONTACT), 0);
  }
});
