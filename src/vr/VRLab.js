import {
  Group, Vector3, Raycaster, Plane, Mesh, PlaneGeometry, MeshBasicMaterial,
  CanvasTexture, DataTexture, RGBAFormat, SRGBColorSpace, BufferGeometry, Line, LineBasicMaterial
} from 'three';
import { ELEMENTS, ELEMENT_META } from '../config/settings.js';
import { PLAYGROUND_PRESETS } from '../world/DestructiblePlayground.js';
import { frame } from '../core/FrameUniforms.js';

const ground = new Plane(new Vector3(0, 1, 0), 0);
const hit = new Vector3();

/** Optional Quest/WebXR adapter. The original arena, casts and damage stay authoritative. */
export class VRLab {
  constructor(app) {
    this.app = app;
    this.gl = app.renderer.gl;
    this.active = false;
    this.pending = false;
    this.disposed = false;
    this.ray = new Raycaster();
    this.rig = new Group();
    this.rig.name = 'VR Lab viewer';
    // Ten scene units per metre: the existing arena becomes a tabletop model.
    this.rig.scale.setScalar(10);
    this.rig.position.set(0, -8, 12);
    this.rig.visible = false;
    app.scene.add(this.rig);
    this.gl.xr.enabled = true;
    this.gl.xr.setReferenceSpaceType('local-floor');
    this.gl.xr.setFramebufferScaleFactor(0.8);
    this.gl.xr.setFoveation(1);
    this.clearDepth = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat);
    this.clearDepth.needsUpdate = true;
    this.controllers = [0, 1].map(index => this.makeController(index));
    this.makePanel();
    this.makeEntry();
    this.onStart = () => this.enter();
    this.onEnd = () => this.leave();
    this.gl.xr.addEventListener('sessionstart', this.onStart);
    this.gl.xr.addEventListener('sessionend', this.onEnd);
    this.checkSupport = this.checkSupport.bind(this);
    navigator.xr?.addEventListener('devicechange', this.checkSupport);
    this.checkSupport();
  }

  makeEntry() {
    this.supported = null;
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'vr-lab-launch';
    this.button.textContent = 'VR';
    this.button.setAttribute('aria-haspopup', 'dialog');
    this.button.setAttribute('aria-controls', 'vr-lab-options');
    this.button.setAttribute('aria-expanded', 'false');
    document.querySelector('.hud__scenario-nav').append(this.button);

    this.entry = document.createElement('dialog');
    this.entry.id = 'vr-lab-options';
    this.entry.className = 'vr-lab-options';
    this.entry.lang = 'ms';
    this.entry.setAttribute('aria-labelledby', 'vr-lab-title');
    const title = document.createElement('h2');
    title.id = 'vr-lab-title';
    title.textContent = 'VFX Lab VR';
    this.note = document.createElement('p');
    this.note.setAttribute('role', 'status');
    this.startButton = document.createElement('button');
    this.startButton.type = 'button';
    this.startButton.textContent = 'Masuk VR';
    this.startButton.onclick = () => this.request();
    this.closeButton = document.createElement('button');
    this.closeButton.type = 'button';
    this.closeButton.textContent = 'Tutup';
    this.closeButton.onclick = () => this.closeEntry();
    this.entry.append(title, this.note, this.startButton, this.closeButton);
    document.body.append(this.entry);
    this.button.onclick = () => {
      if (this.entry.open || this.active) return;
      this.updateEntry();
      this.entry.showModal();
      this.button.setAttribute('aria-expanded', 'true');
      this.closeButton.focus();
    };
    this.entry.addEventListener('cancel', event => { event.preventDefault(); this.closeEntry(); });
    this.entry.addEventListener('close', () => {
      this.button.setAttribute('aria-expanded', 'false');
      if (!this.active && !this.disposed) this.button.focus({ preventScroll: true });
    });
    this.entry.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.key === 'Escape') { event.preventDefault(); this.closeEntry(); }
    });
    for (const type of ['keyup', 'pointerdown', 'pointerup', 'pointermove', 'wheel']) {
      this.entry.addEventListener(type, event => event.stopPropagation());
    }
    this.updateEntry();
  }

  closeEntry() {
    if (this.entry.open) this.entry.close();
  }

  updateEntry() {
    // Detection only updates the closed dialog, never the launcher or its visibility.
    this.startButton.hidden = this.supported !== true;
    this.startButton.disabled = this.pending || this.active;
    this.note.textContent = this.supported === null
      ? 'Sedang menyemak VR. Anda boleh tutup dan terus bermain.'
      : this.supported
        ? 'Meta Quest: gunakan controller. Trigger untuk pilih atau lancar; grip untuk tukar kuasa.'
        : 'VR tidak tersedia pada peranti ini. Gunakan Meta Quest Browser untuk VR, atau tutup dan terus bermain.';
  }

  async checkSupport() {
    if (this.disposed || this.active || this.pending) return;
    const check = this.supportCheck = (this.supportCheck ?? 0) + 1;
    let supported = false;
    try { supported = !!(window.isSecureContext && navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); }
    catch { /* Keep the desktop lab usable when XR permission is unavailable. */ }
    if (this.disposed || this.active || this.pending || check !== this.supportCheck) return;
    this.supported = supported;
    this.updateEntry();
  }

  async request() {
    if (this.pending || this.active || this.disposed || this.supported !== true) return;
    this.pending = true;
    this.startButton.disabled = true;
    let session;
    try {
      // This call runs directly from the user's button gesture.
      session = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'] });
      if (this.disposed) { await session.end(); return; }
      await this.gl.xr.setSession(session);
      this.note.textContent = 'VR aktif. Pilih Keluar VR pada panel untuk kembali.';
    } catch (error) {
      if (session) await session.end().catch(() => {});
      if (this.active) this.leave();
      this.note.textContent = 'VR tidak dapat dimulakan. Cuba semula dalam browser Quest dengan controller.';
      console.warn('[VR Lab]', error);
    } finally {
      this.pending = false;
      if (!this.disposed) this.startButton.disabled = this.active;
    }
  }

  makeController(index) {
    const controller = this.gl.xr.getController(index);
    const line = new Line(
      new BufferGeometry().setFromPoints([new Vector3(), new Vector3(0, 0, -1)]),
      new LineBasicMaterial({ color: '#65e6ff', toneMapped: false })
    );
    line.scale.z = 4;
    controller.add(line);
    const data = { controller, line, source: null };
    data.connected = event => { data.source = event.data; };
    data.disconnected = () => { data.source = null; this.app.aim.pointWorld(null); this.app.aim.cancel(); };
    data.select = () => this.select(data);
    data.squeeze = () => {
      if (!this.active) return;
      const next = (ELEMENTS.indexOf(this.app.element) + 1) % ELEMENTS.length;
      this.app.selectAbility(ELEMENTS[next]);
    };
    controller.addEventListener('connected', data.connected);
    controller.addEventListener('disconnected', data.disconnected);
    controller.addEventListener('select', data.select);
    controller.addEventListener('squeezestart', data.squeeze);
    this.rig.add(controller);
    return data;
  }

  makePanel() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 1280;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.panel = new Mesh(new PlaneGeometry(0.92, 1.15), new MeshBasicMaterial({ map: this.texture, toneMapped: false }));
    this.panel.position.set(-1.05, 1.35, -1.35);
    this.panel.rotation.y = 0.4;
    this.rig.add(this.panel);
    this.buttons = [];
    const add = (label, action, row, col, selected = () => false) => {
      this.buttons.push({ label, action, selected, x: 32 + col * 496, y: 230 + row * 132, w: 464, h: 110 });
    };
    ELEMENTS.forEach((element, i) => add(ELEMENT_META[element].label, () => this.app.selectAbility(element), Math.floor(i / 2), i % 2, () => this.app.element === element));
    Object.keys(PLAYGROUND_PRESETS).forEach((preset, i) => add(
      ({ city: 'Bandar', forest: 'Hutan', corridor: 'Laluan bantuan', empty: 'Arena kosong' })[preset],
      () => this.app.resetLabTargets(preset), 3 + Math.floor(i / 2), i % 2, () => this.app.playground.preset === preset
    ));
    add('Reset arena', () => this.app.resetLabTargets(), 5, 0);
    add('Padam efek', () => this.app.clearEffects(), 5, 1);
    add(() => this.app.audio.enabled ? 'Bunyi: Hidup' : 'Bunyi: Senyap', () => this.app.hud.onAudioToggle(), 6, 0);
    add('Keluar VR', () => this.gl.xr.getSession()?.end().catch(() => {}), 6, 1);
    this.paint();
  }

  paint() {
    const c = this.ctx;
    c.fillStyle = '#081923'; c.fillRect(0, 0, 1024, 1280);
    c.textAlign = 'center'; c.fillStyle = '#ecfbff'; c.font = 'bold 46px sans-serif';
    c.fillText('URBAN HERO · VFX LAB VR', 512, 65);
    c.font = '28px sans-serif'; c.fillStyle = '#9bdbea';
    c.fillText('Tunjuk + trigger: pilih / lancar', 512, 114);
    c.fillText('Grip: kuasa seterusnya', 512, 153);
    const wait = this.app.cooldowns.get(this.app.element) ?? 0;
    c.fillText(wait > 0 ? `Tunggu ${wait.toFixed(1)}s` : 'Kuasa sedia', 512, 198);
    for (const button of this.buttons) {
      c.fillStyle = button === this.hover ? '#316879' : button.selected() ? '#205266' : '#142f3c';
      c.fillRect(button.x, button.y, button.w, button.h);
      c.strokeStyle = button.selected() ? '#74e8ff' : '#426774';
      c.lineWidth = 3; c.strokeRect(button.x, button.y, button.w, button.h);
      c.fillStyle = '#ffffff'; c.font = 'bold 32px sans-serif';
      c.fillText(typeof button.label === 'function' ? button.label() : button.label, button.x + button.w / 2, button.y + 67);
    }
    c.font = '27px sans-serif'; c.fillStyle = '#9bdbea';
    c.fillText(`Sasaran musnah: ${this.app.playground.stats.destroyed} · Serangan: ${this.app.playground.stats.casts}`, 512, 1225);
    this.texture.needsUpdate = true;
  }

  enter() {
    if (this.active) return;
    const a = this.app;
    this.saved = {
      parent: a.camera.parent, position: a.camera.position.clone(), quaternion: a.camera.quaternion.clone(),
      fov: a.camera.fov, zoom: a.camera.zoom,
      scale: a.camera.scale.clone(), controls: a.rig.controls.enabled,
      shadow: this.gl.shadowMap.enabled, depth: frame.uSceneDepth.value,
      contact: a.contactShadows.group.visible, paused: a.paused
    };
    this.active = true;
    this.closeEntry();
    a.paused = false;
    a.rig.controls.enabled = false;
    a.shake.reset(); a.flash.reset(); a.aim.cancel(); a.aim.pointWorld(null);
    a.camera.position.set(0, 0, 0); a.camera.quaternion.identity(); a.camera.scale.setScalar(1);
    this.rig.add(a.camera);
    this.rig.visible = true;
    this.gl.shadowMap.enabled = false;
    a.contactShadows.group.visible = false;
    // Desktop packed depth is mono. A far-plane depth disables soft intersections
    // in stereo; ordinary depth testing still occludes effects behind buildings.
    frame.uSceneDepth.value = this.clearDepth;
    document.body.classList.add('vr-lab-active');
    a.time.reset();
  }

  leave() {
    if (!this.active) return;
    const a = this.app, s = this.saved;
    this.active = false;
    a.aim.cancel(); a.aim.pointWorld(null);
    a.camera.removeFromParent();
    s.parent?.add(a.camera);
    a.camera.position.copy(s.position); a.camera.quaternion.copy(s.quaternion); a.camera.scale.copy(s.scale);
    a.camera.fov = s.fov; a.camera.zoom = s.zoom;
    a.rig.controls.enabled = s.controls;
    a.paused = s.paused;
    this.gl.shadowMap.enabled = s.shadow;
    a.contactShadows.group.visible = s.contact;
    frame.uSceneDepth.value = s.depth;
    this.rig.visible = false;
    this.hover = null;
    document.body.classList.remove('vr-lab-active');
    a.renderer.handleResize();
    a.time.reset();
    this.button.focus({ preventScroll: true });
    this.checkSupport();
  }

  aimRay(data) {
    data.controller.updateWorldMatrix(true, false);
    this.ray.ray.origin.setFromMatrixPosition(data.controller.matrixWorld);
    this.ray.ray.direction.set(0, 0, -1).transformDirection(data.controller.matrixWorld);
    this.ray.far = 100;
    this.panel.updateWorldMatrix(true, false);
    const panelHit = this.ray.intersectObject(this.panel, false)[0];
    data.line.scale.z = panelHit ? panelHit.distance / 10 : 4;
    if (panelHit) {
      const x = panelHit.uv.x * 1024, y = (1 - panelHit.uv.y) * 1280;
      return { panel: true, button: this.buttons.find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) };
    }
    return { point: this.ray.ray.intersectPlane(ground, hit) && this.ray.ray.origin.distanceTo(hit) <= 100 ? hit : null };
  }

  select(data) {
    if (!this.active || !data.source || !data.controller.visible) return;
    const target = this.aimRay(data);
    if (target.panel) { target.button?.action(); return; }
    const a = this.app;
    if ((a.cooldowns.get(a.element) ?? 0) > 0) return;
    a.aim.setOrigin(a.character.position);
    a.aim.pointWorld(target.point);
    a.aim.arm(); a.aim.update(0);
    a.aim.confirm();
  }

  update(dt) {
    if (!this.active) return;
    const sources = this.controllers.filter(d => d.source && d.controller.visible);
    const data = sources.find(d => d.source.handedness === 'right') ?? sources[0];
    this.hover = null;
    for (const source of sources) {
      const t = this.aimRay(source);
      if (t.button) this.hover = t.button;
    }
    if (data) {
      const t = this.aimRay(data);
      this.app.aim.pointWorld(t.panel ? null : t.point);
      if (!t.panel && (this.app.cooldowns.get(this.app.element) ?? 0) <= 0) this.app.aim.arm();
      else this.app.aim.cancel();
    } else { this.app.aim.pointWorld(null); this.app.aim.cancel(); }
    this.paintTime = (this.paintTime ?? 0) + dt;
    if (this.paintTime >= 0.1) { this.paintTime = 0; this.paint(); }
  }

  dispose() {
    this.disposed = true;
    this.gl.xr.getSession()?.end().catch(() => {});
    this.leave();
    this.gl.xr.removeEventListener('sessionstart', this.onStart);
    this.gl.xr.removeEventListener('sessionend', this.onEnd);
    navigator.xr?.removeEventListener('devicechange', this.checkSupport);
    for (const d of this.controllers) {
      for (const [type, listener] of [['connected', d.connected], ['disconnected', d.disconnected], ['select', d.select], ['squeezestart', d.squeeze]]) d.controller.removeEventListener(type, listener);
      d.line.geometry.dispose(); d.line.material.dispose(); d.line.removeFromParent(); d.controller.removeFromParent();
    }
    this.panel.geometry.dispose(); this.panel.material.dispose(); this.texture.dispose(); this.clearDepth.dispose();
    this.rig.removeFromParent(); this.closeEntry(); this.entry.remove(); this.button.remove();
  }
}
