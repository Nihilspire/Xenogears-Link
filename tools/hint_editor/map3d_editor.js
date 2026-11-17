/* Story Hint Editor only. mk.js puts this inside app/www/map3d.js's closure, just before "G.M3=M3;", in the editor's copy; Link's own
   map3d.js is not changed. It adds what editing in the 3D view needs and the app doesn't: picking a place on the floor, and whether
   the line is showing. */
/* the place under canvas pixel (X, Y) of the W x H view last drawn, in game units {x, y, z}: the nearest walkable-map triangle the
   ray from the camera meets (the view from above draws every floor; only roofs over the party are hidden, and they aren't walkable);
   where there is none, the point where the ray meets the level of ref; null when it meets neither */
M3.pick=function(X,Y,W,H,ref){if(!cam||!T||!M3.ready)return null;
 var o=cam.position,d=new T.Vector3(X/W*2-1,1-Y/H*2,0.5).unproject(cam).sub(o).normalize(),F=walk,bt=1e18;
 if(F)for(var i=0;i<F.T.length;i++){if(F.big&&F.big[i])continue;var t=F.T[i],a=t[0],b=t[1],c=t[2];
  /* Moller-Trumbore, in the drawn space (x, -y, -z) */
  var ax=F.VX[a],ay=-F.VY[a],az=-F.VZ[a],e1x=F.VX[b]-ax,e1y=-F.VY[b]-ay,e1z=-F.VZ[b]-az,e2x=F.VX[c]-ax,e2y=-F.VY[c]-ay,e2z=-F.VZ[c]-az;
  var px=d.y*e2z-d.z*e2y,py=d.z*e2x-d.x*e2z,pz=d.x*e2y-d.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-9&&det<1e-9)continue;var inv=1/det;
  var sx=o.x-ax,sy=o.y-ay,sz=o.z-az,u=(sx*px+sy*py+sz*pz)*inv;if(u<0||u>1)continue;
  var qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(d.x*qx+d.y*qy+d.z*qz)*inv;if(v<0||u+v>1)continue;
  var tt=(e2x*qx+e2y*qy+e2z*qz)*inv;if(tt<=0||tt>=bt)continue;bt=tt}
 if(bt<1e18)return {x:o.x+d.x*bt,y:-(o.y+d.y*bt),z:-(o.z+d.z*bt)};
 var ly=-(ref||0);if(Math.abs(d.y)<1e-6)return null;var tp=(ly-o.y)/d.y;if(tp<=0)return null;return {x:o.x+d.x*tp,y:ref||0,z:-(o.z+d.z*tp)}};
/* the green line is on screen (setRoute found a way and drew it) */
M3.routeOn=function(){return !!(routeG&&routeG.visible&&RT.mesh&&RT.mesh.geometry.drawRange.count>0)};
