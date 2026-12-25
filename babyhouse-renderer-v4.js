/* Independent Phaser 4.3 visual renderer. No app/storage/network access. */
(function(global){'use strict';
const W=480,H=560;
function mount(container,assets={},options={}){
 if(!container||!assets.diffuse)throw new Error('container/diffuse required');
 const P=global.Phaser;const state={ready:false,webgl:false,material:false,fire:true,moon:true,low:global.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,mode:'starting',frames:0,taps:0};
 let game=null,scene=null,img=null,disposed=false;const publish=()=>{try{options.onState?.({...state})}catch(_){}};
 const fallback=(reason)=>{if(disposed)return;state.mode='static';state.material=false;state.ready=true;state.reason=String(reason||'WebGL unavailable');if(!img){img=document.createElement('img');img.src=assets.diffuse;img.alt='暖木宝宝屋像素图';img.style.cssText='pointer-events:none;display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;';container.append(img)}if(game?.canvas)game.canvas.hidden=true;publish();};
 const controls={state:()=>({...state}),set(name,on){if(!['material','fire','moon','low'].includes(name))return false;state[name]=!!on;if(name==='material'&&!state.webgl)state.material=false;if(scene?.room&&state.mode!=='static'){try{scene.room.setLighting(state.material);scene.fire?.setVisible(state.fire);scene.moon?.setVisible(state.moon)}catch(e){state.material=false;scene.room.setLighting(false);state.reason=String(e)}}publish();return state[name]},destroy(){disposed=true;game?.destroy(true);img?.remove();scene=null;game=null;},pause(){game?.loop?.sleep()},resume(){game?.loop?.wake()},setTimeOfDay(mode){if(mode==='day'){controls.set('moon',false);controls.set('fire',false)}else if(mode==='night'){controls.set('moon',true);controls.set('fire',true)}else if(mode==='evening'||mode==='dusk'){controls.set('moon',false);controls.set('fire',true)}else return false;return true},getGame:()=>game};
 if(!P||P.VERSION!=='4.3.0'){fallback('Phaser 4.3.0 runtime unavailable');return controls}
 class WarmRoomScene extends P.Scene{
  constructor(){super('warm-room')}
  preload(){this.load.image('warmRoom',assets.normal?[assets.diffuse,assets.normal]:assets.diffuse);this.load.on('loaderror',()=>fallback('Room textures could not load'))}
  create(){if(disposed)return;scene=this;try{this.room=this.add.image(0,0,'warmRoom').setOrigin(0,0);this.room.texture.setFilter(P.Textures.FilterMode.NEAREST);state.webgl=this.game.renderer.type===P.WEBGL;state.mode=state.webgl?'webgl':'canvas';state.material=state.webgl;
   if(state.webgl){try{this.lights.enable().setAmbientColor(0xefe5da);this.room.setLighting(true);this.fire=this.lights.addLight(80,210,200,0xffb36f,.28,35);this.moon=this.lights.addLight(160,103,210,0xb6d9ff,.19,65);}catch(e){state.material=false;state.reason=String(e);this.room.setLighting(false)}}
   const hot=(x,y,w,h,k)=>{const zone=this.add.zone(x,y,w,h).setInteractive({useHandCursor:true});zone.on('pointerup',()=>{state.taps++;controls.set(k,!state[k]);options.onInteraction?.(k,state[k]);});};if(options.interactive===true){hot(81,211,98,124,'fire');hot(148,94,260,120,'moon')}else this.game.canvas.style.pointerEvents='none';
   this.game.canvas.addEventListener('webglcontextlost',()=>fallback('WebGL context lost; original room fallback'));this.game.canvas.addEventListener('webglcontextrestored',()=>{if(disposed)return;img?.remove();img=null;state.mode='webgl';state.webgl=true;this.game.canvas.hidden=false;state.material=false;this.room.setLighting(false);publish();});
   state.ready=true;publish();}catch(e){fallback(e)}}
  update(time){state.frames++;if(!state.material||!this.fire)return;const flicker=state.low?.28:(.28+.018*Math.sin(time*.006)+.007*Math.sin(time*.011));this.fire.setIntensity(flicker);}
 }
 try{game=new P.Game({type:P.AUTO,width:W,height:H,parent:container,pixelArt:true,antialias:false,roundPixels:true,render:{antialias:false,antialiasGL:false,maxLights:2,preserveDrawingBuffer:!!options.debug},scale:{mode:P.Scale.FIT,autoCenter:P.Scale.CENTER_BOTH},fps:{target:60,limit:60,smoothStep:true},audio:{noAudio:true},backgroundColor:'#352b38',scene:[WarmRoomScene]});setTimeout(()=>{if(!disposed&&!state.ready)fallback('Renderer startup timed out')},15000);}catch(e){fallback(e)}return controls;
}
global.WarmPixelRoomV4={mount,width:W,height:H,version:'4.3.0'};
// Integration adapter: base-room only; existing DOM overlays own input and all application state.
global.BabyHouseRendererV4={mount({parent,imageURL,normalURL,width=480,height=560,onReady,onFallback}){if(width!==W||height!==H)return Promise.reject(new Error('Expected native 480x560 image'));return new Promise((resolve,reject)=>{let controller,settled=false;try{controller=mount(parent,{diffuse:imageURL,normal:normalURL},{interactive:false,onState:s=>{if(!s.ready)return;queueMicrotask(()=>{if(s.mode==='static'){try{onFallback?.(s.reason)}catch(_){}}if(!settled){settled=true;try{onReady?.({renderer:s.mode,shaderEnabled:s.material,normalMap:!!normalURL,width:W,height:H})}catch(_){}resolve(controller)}})}})}catch(e){try{onFallback?.(String(e))}catch(_){}reject(e)}})}};
})(window);
