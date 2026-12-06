import { AmbientLight, Color, DirectionalLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { CityWorld } from '../world/CityWorld.js';
import { LAYER } from '../core/Layers.js';
import { makeJuniorDisruption } from './FloodDisruption.js';
import { CITY_PROFILES } from './CityProfiles.js';
const GUIDE = 'Lihat perubahan pada bandar selepas setiap pilihan.';

export function mountJuniorCityMap(panel, canvas, note) {
  let view, profile, cityId, frame = 0, failed = false, start = 0, last = 0;
  let active = true;
  const shown = () => active && !panel.hidden && !document.hidden;
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function fallback() {
    stop();
    failed = true;
    canvas.hidden = true;
    note.textContent = 'Peta 3D tidak tersedia. Kamu masih boleh bermain tanpa peta.';
  }
  function resize() {
    if (!view || panel.hidden) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    view.renderer.setSize(width, height, false);
    view.camera.aspect = width / height;
    view.camera.fov = width / height < 1.65 ? 43 : 38;
    view.anchorX = width / height < 1.65 ? 22 : 19;
    view.camera.position.set(view.anchorX, 23, 27);
    view.camera.lookAt(0, 0, 0);
    view.camera.updateProjectionMatrix();
  }
  function render(now) {
    frame = 0;
    if (!shown() || failed || !view?.city) return;
    if (!start) start = now;
    const time = (now - start) / 1000;
    const dt = last ? Math.min((now - last) / 1000, .05) : 0;
    last = now;
    view.city.update(time);
    if (view.disruption) {
      try { view.disruption.tick(time, dt); }
      catch { view.disruption.reset(); view.disruption = null; }
    }
    if (view.shake > 0) {
      view.shake = Math.max(0, view.shake - dt);
      view.camera.position.x = view.anchorX + Math.sin(time * 51) * view.shake * .65;
      view.camera.lookAt(0, 0, 0);
    }
    view.renderer.render(view.scene, view.camera);
    frame = requestAnimationFrame(render);
  }
  function resume() { if (shown() && !failed && view && !frame) frame = requestAnimationFrame(render); }
  function init() {
    let renderer;
    try {
      renderer = new WebGLRenderer({canvas, antialias:true, powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
      const scene = new Scene();
      scene.background = new Color('#061019');
      const camera = new PerspectiveCamera(38, 1, .1, 100);
      camera.layers.enable(LAYER.VFX);
      const sun = new DirectionalLight('#e7f7ff', 2.5);
      sun.position.set(-5,10,7);
      scene.add(new AmbientLight('#c0e7ff', 1.7),sun);
      view = {renderer,scene,camera,anchorX:19,shake:0};
      new ResizeObserver(resize).observe(canvas);
      document.addEventListener('visibilitychange',()=>shown() ? resume() : stop());
      canvas.addEventListener('webglcontextlost', fallback);
    } catch {
      renderer?.dispose(); fallback();
    }
  }
  return {
    setActive(value) {
      active = value;
      if (active) { resize(); resume(); }
      else stop();
    },
    show(id) {
      profile = CITY_PROFILES[id];
      panel.hidden = !profile;
      if (!profile) { stop(); return; }
      if (!view && !failed) init();
      if (failed) return;
      if (id !== cityId) {
        view.disruption?.reset();
        view.city?.dispose();
        try {
          view.city = new CityWorld({scenario:id});
          view.scene.add(view.city.group);
          cityId = id;
          start = 0;
        } catch { fallback(); return; }
      }
      resize(); resume();
    },
    reset() {
      if (failed || !profile || !view?.city) return;
      view.disruption?.reset();
      view.shake = 0;
      view.camera.position.x = view.anchorX;
      view.camera.lookAt(0, 0, 0);
      view.city.reset();
      profile.start(view.city);
      note.textContent = GUIDE;
    },
    disrupt() {
      if (failed || !profile || !view?.city) return;
      profile.shock(view.city);
      note.textContent = profile.event;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
      try {
        view.disruption ??= makeJuniorDisruption(view.scene, view.camera, view.renderer);
        view.disruption.play(profile.hazard);
        view.shake = .35;
      } catch { /* Optional effect must not interrupt the mission. */ }
    },
    apply(step) {
      if (failed || !view?.city || !profile?.steps[step]) return;
      const [action, message] = profile.steps[step];
      action(view.city);
      note.textContent = message;
    }
  };
}
