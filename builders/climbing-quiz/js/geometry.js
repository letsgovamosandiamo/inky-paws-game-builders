(function(){
'use strict';
window.InkyClimb.makeGeometry=function makeGeometry(){
 const active=p=>p.nodes.filter(n=>n.row<p.grid.rows&&n.column<p.grid.columns);
 const position=(grid,node)=>({x:grid.originX+(node.column+.5)*grid.spacingX*grid.scale*grid.scaleX,y:grid.originY+(node.row+.5)*grid.spacingY*grid.scale*grid.scaleY});
 const gridRect=g=>({x:g.originX,y:g.originY,width:g.width*g.scale*g.scaleX,height:g.height*g.scale*g.scaleY});
 function backgroundRect(p){const w=p.world,iw=w.imageWidth||w.width,ih=w.imageHeight||w.height;const ratio=w.fit==='native'?1:w.fit==='cover'?Math.max(w.width/iw,w.height/ih):Math.min(w.width/iw,w.height/ih);const width=iw*ratio*w.backgroundScale/100,height=ih*ratio*w.backgroundScale/100;return {x:(w.width-width)/2+w.offsetX,y:(w.height-height)/2+w.offsetY,width,height};}
 function bounds(p){const g=gridRect(p.grid),b=backgroundRect(p);const left=Math.min(0,g.x,b.x),top=Math.min(0,g.y,b.y),right=Math.max(p.world.width,g.x+g.width,b.x+b.width),bottom=Math.max(p.world.height,g.y+g.height,b.y+b.height);return {left,top,right,bottom,width:right-left,height:bottom-top};}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function camera(p,viewport,point,previous,initial=false){const b=bounds(p),scale=p.world.mode==='fit'?Math.min(viewport.width/b.width,viewport.height/b.height):p.world.zoom/100;const width=viewport.width/scale,height=viewport.height/scale;
  if(p.world.mode==='fit')return {x:b.left-(width-b.width)/2,y:b.top-(height-b.height)/2,scale};
  let x=initial?b.left:previous.x,y=initial?b.top:previous.y;const pad=.24;
  if(point.x<x+width*pad)x=point.x-width*pad;else if(point.x>x+width*(1-pad))x=point.x-width*(1-pad);
  if(point.y<y+height*pad)y=point.y-height*pad;else if(point.y>y+height*(1-pad))y=point.y-height*(1-pad);
  x=width>=b.width?b.left-(width-b.width)/2:clamp(x,b.left,b.right-width);y=height>=b.height?b.top-(height-b.height)/2:clamp(y,b.top,b.bottom-height);return {x,y,scale};
 }
 return {active,position,gridRect,backgroundRect,bounds,camera,clamp};
};
window.InkyClimb.Geometry=window.InkyClimb.makeGeometry();
})();
