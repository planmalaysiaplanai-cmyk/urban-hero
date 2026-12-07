import test from 'node:test';
import assert from 'node:assert/strict';
import { EventDispatcher, Group, Scene, PerspectiveCamera, Vector3 } from 'three';
import { AimController } from '../src/input/AimController.js';
import { frame } from '../src/core/FrameUniforms.js';
import { ELEMENTS } from '../src/config/settings.js';
const { VRLab } = await import('../src/vr/VRLab.js');

function fixture(supported = true) {
  const element = () => Object.assign(new EventDispatcher(), {
    style: {}, children: [], attributes: {}, open: false, disabled: false,
    setAttribute(key, value) { this.attributes[key] = value; },
    append(...items) { this.children.push(...items); }, remove() {}, focus() {},
    showModal() { this.open = true; },
    close() { this.open = false; this.dispatchEvent({type:'close'}); },
    getContext: () => new Proxy({}, { get: () => () => {}, set: () => true })
  });
  const nav = element();
  globalThis.document = { createElement: element, querySelector: () => nav, body: { append() {}, classList: { add() {}, remove() {} } } };
  globalThis.window = { isSecureContext: true };
  const source = new EventDispatcher();
  source.isSessionSupported = async () => supported;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { xr: source } });
  const xr = new EventDispatcher();
  const controllers = [new Group(), new Group()];
  xr.enabled = false;
  xr.setReferenceSpaceType = xr.setFramebufferScaleFactor = xr.setFoveation = () => {};
  xr.getController = index => controllers[index];
  xr.getSession = () => xr.session;
  xr.setSession = async session => { xr.session = session; xr.isPresenting = true; xr.dispatchEvent({type:'sessionstart'}); };
  source.requestSession = async () => ({ end: async () => { xr.session = null; xr.isPresenting = false; xr.dispatchEvent({type:'sessionend'}); } });
  const camera = new PerspectiveCamera(48, 1.5, .1, 400); camera.position.set(1, 7, 15);
  const app = {
    camera, scene: new Scene(), rig: {controls:{enabled:true}}, paused: true,
    renderer: { gl: { xr, shadowMap: {enabled:true} }, handleResize() { camera.updateProjectionMatrix(); } },
    shake: {reset() {}}, flash: {reset() {}}, time: {reset() {}},
    aim: new AimController(camera), character: {position: new Vector3()},
    cooldowns: new Map(ELEMENTS.map(e => [e, 0])), element: 'ice',
    contactShadows: {group: new Group()},
    playground: {preset:'city', stats:{destroyed:0, casts:0}},
    selectAbility(e) { this.element = e; this.aim.setElement(e); },
    resetLabTargets(p = this.playground.preset) { this.playground.preset = p; this.playground.stats.casts = 0; },
    clearEffects() { this.aim.cancel(); }, audio: {enabled:false}, hud: {}
  };
  app.hud.onAudioToggle = () => { app.audio.enabled = !app.audio.enabled; };
  app.aim.on('cast', () => { app.playground.stats.casts++; app.cooldowns.set(app.element, 1); });
  frame.uSceneDepth.value = {desktopDepth:true};
  const vr = new VRLab(app);
  const d = vr.controllers[0];
  function pointAt(target) {
    vr.rig.updateMatrixWorld(true);
    d.controller.position.set(.2, 1.5, -.2);
    d.controller.updateWorldMatrix(true, false);
    const origin = d.controller.getWorldPosition(new Vector3());
    d.controller.quaternion.setFromUnitVectors(new Vector3(0,0,-1), target.clone().sub(origin).normalize());
    d.controller.updateWorldMatrix(true, false);
  }
  function clickButton(index) {
    const b=vr.buttons[index];
    const point = new Vector3(((b.x+b.w/2)/1024-.5)*.92, (.5-(b.y+b.h/2)/1280)*1.15, 0);
    vr.panel.localToWorld(point);
    pointAt(point);
    d.controller.dispatchEvent({type:'select'});
  }
  return {app, vr, d, source, xr, pointAt, clickButton};
}

test('VR adapter: gesture entry, controller menu, six casts, cooldown, disconnect and repeated exit restore', async () => {
  const {app,vr,d,xr,pointAt,clickButton}=fixture();
  await vr.checkSupport(); assert.equal(vr.button.disabled,false);
  const oldPosition=app.camera.position.clone(), depth=frame.uSceneDepth.value;
  vr.button.onclick(); assert.equal(vr.entry.open,true); assert.equal(vr.active,false);
  await vr.startButton.onclick(); assert.equal(vr.entry.open,false); assert.equal(vr.active,true); assert.equal(app.rig.controls.enabled,false);
  assert.equal(app.paused,false); assert.equal(app.camera.parent,vr.rig);
  assert.equal(xr.session !== undefined,true);
  d.controller.dispatchEvent({type:'connected',data:{handedness:'right'}});
  for(let i=0;i<6;i++) {
    clickButton(i); assert.equal(app.element,ELEMENTS[i]);
    pointAt(new Vector3(0,0,-8));
    const before=app.playground.stats.casts;
    d.controller.dispatchEvent({type:'select'});
    assert.equal(app.playground.stats.casts,before+1);
    d.controller.dispatchEvent({type:'select'});
    assert.equal(app.playground.stats.casts,before+1,'cooldown blocks repeat');
  }
  for(let i=0;i<4;i++) { clickButton(6+i); assert.equal(app.playground.preset,['city','forest','corridor','empty'][i]); }
  clickButton(12); assert.equal(app.audio.enabled,true);
  clickButton(12); assert.equal(app.audio.enabled,false);
  clickButton(10); assert.equal(app.playground.stats.casts,0);
  d.controller.dispatchEvent({type:'disconnected'}); vr.update(.1);
  assert.equal(app.aim.isArmed,false); assert.equal(app.aim._worldTarget,null);
  d.controller.dispatchEvent({type:'connected',data:{handedness:'left'}});
  app.camera.fov=90;
  clickButton(13);
  assert.equal(vr.active,false); assert.equal(app.camera.fov,48);
  assert.deepEqual(app.camera.position.toArray(),oldPosition.toArray());
  assert.equal(app.rig.controls.enabled,true); assert.equal(app.renderer.gl.shadowMap.enabled,true);
  assert.equal(app.paused,true); assert.equal(frame.uSceneDepth.value,depth);
  for(let i=0;i<3;i++){await vr.request(); await xr.session.end();}
  assert.equal(vr.rig.children.length,3,'no extra controller or panel instances after re-entry');
  vr.dispose(); app.aim.dispose();
});

test('unsupported XR and rejected session preserve desktop lab with a retry message', async () => {
  let f=fixture(false); await f.vr.checkSupport();
  assert.equal(f.vr.button.disabled,false); assert.equal(f.vr.button.textContent,'VR');
  assert.equal(f.vr.entry.open,false); f.vr.button.onclick();
  assert.equal(f.vr.entry.open,true); assert.equal(f.vr.startButton.hidden,true);
  assert.match(f.vr.note.textContent,/VR tidak tersedia/);
  f.vr.closeButton.onclick(); assert.equal(f.vr.entry.open,false);
  f.vr.dispose(); f.app.aim.dispose();
  f=fixture(); await f.vr.checkSupport();
  f.source.requestSession=async()=>{throw new Error('Permission declined');};
  const warn=console.warn; console.warn=()=>{};
  try {await f.vr.request();} finally {console.warn=warn;}
  assert.equal(f.vr.active,false); assert.equal(f.vr.pending,false); assert.equal(f.vr.button.disabled,false);
  assert.match(f.vr.note.textContent,/Cuba semula/); assert.equal(f.app.rig.controls.enabled,true);
  f.vr.dispose(); f.app.aim.dispose();
});


test('pending support never opens UI or requests a session, even when resolved after dismissal', async () => {
  const f=fixture(); await f.vr.checkSupport();
  let resolve, requests=0;
  f.source.isSessionSupported=()=>new Promise(r=>{resolve=r;});
  f.source.requestSession=()=>{requests++;};
  f.vr.supported=null;
  const checking=f.vr.checkSupport();
  assert.equal(f.vr.button.textContent,'VR'); assert.equal(f.vr.entry.open,false);
  f.vr.button.onclick(); assert.equal(f.vr.entry.open,true); assert.equal(f.vr.startButton.hidden,true);
  assert.match(f.vr.note.textContent,/Sedang menyemak/);
  f.vr.closeButton.onclick(); resolve(true); await checking;
  assert.equal(f.vr.entry.open,false); assert.equal(requests,0);
  f.vr.button.onclick(); assert.equal(f.vr.startButton.hidden,false);
  f.vr.closeButton.onclick(); f.vr.dispose(); f.app.aim.dispose();
});

test('dismissed pending session failure stays hidden and cannot start duplicate requests', async () => {
  const f=fixture(); await f.vr.checkSupport();
  let reject, requests=0;
  f.source.requestSession=()=>{requests++; return new Promise((_,r)=>{reject=r;});};
  f.vr.button.onclick();
  const request=f.vr.startButton.onclick();
  assert.equal(requests,1,'requestSession is called synchronously from entry click');
  await f.vr.request(); assert.equal(requests,1);
  f.vr.closeButton.onclick();
  const warn=console.warn; console.warn=()=>{};
  try {reject(new Error('Permission declined')); await request;} finally {console.warn=warn;}
  assert.equal(f.vr.entry.open,false); assert.equal(f.vr.active,false);
  assert.equal(f.vr.button.textContent,'VR'); assert.equal(f.vr.startButton.disabled,false);
  f.vr.dispose(); f.app.aim.dispose();
});
