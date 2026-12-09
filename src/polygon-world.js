// Independent chapter geometry. Does not replace the active lung world.
export function createPolygonWorld({world,outline}) {
 const {width,height,tile,cols,rows}=world;
 if(width!==cols*tile||height!==rows*tile||tile<=0)throw new Error('Invalid world dimensions');
 const tiles=new Uint8Array(cols*rows),floor=[];
 function inside(x,y){let yes=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){
 const [a,b]=outline[i],[c,d]=outline[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;}return yes;}
 const floorAt=(c,r)=>c>=0&&r>=0&&c<cols&&r<rows&&tiles[r*cols+c]===1;
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=(c+.5)*tile,y=(r+.5)*tile,index=r*cols+c;if(inside(x,y)){tiles[index]=1;floor.push({x,y,index});}}
 function canOccupy(x,y,radius=12){
 if(!Number.isFinite(x+y+radius)||radius<0||x-radius<0||y-radius<0||x+radius>=width||y+radius>=height)return false;
 for(let r=Math.floor((y-radius)/tile);r<=Math.floor((y+radius)/tile);r++)for(let c=Math.floor((x-radius)/tile);c<=Math.floor((x+radius)/tile);c++){
 if(floorAt(c,r))continue;const qx=Math.max(c*tile,Math.min(x,(c+1)*tile)),qy=Math.max(r*tile,Math.min(y,(r+1)*tile));if((x-qx)**2+(y-qy)**2<=radius**2)return false;
 }return true;}
 function clearPath(a,b,radius=12){const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/4));for(let i=0;i<=steps;i++)if(!canOccupy(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps,radius))return false;return true;}
 function reachable(start,radius=12){
 const seen=new Set(),queue=[];
 if(!canOccupy(start.x,start.y,radius))return seen;
 const c=Math.floor(start.x/tile),r=Math.floor(start.y/tile),center={x:(c+.5)*tile,y:(r+.5)*tile,index:r*cols+c};
 if(!clearPath(start,center,radius))return seen;queue.push(center);seen.add(center.index);
 for(let head=0;head<queue.length;head++){const a=queue[head],ac=a.index%cols,ar=Math.floor(a.index/cols);
 for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){const nc=ac+dc,nr=ar+dr,index=nr*cols+nc,b={x:(nc+.5)*tile,y:(nr+.5)*tile,index};
 if(!floorAt(nc,nr)||seen.has(index)||!clearPath(a,b,radius))continue;seen.add(index);queue.push(b);}}
 return seen;
 }
 function reaches(point,seen,radius=12){const c=Math.floor(point.x/tile),r=Math.floor(point.y/tile);return seen.has(r*cols+c)&&clearPath(point,{x:(c+.5)*tile,y:(r+.5)*tile},radius);}
 return {world:{...world},tiles,floor,canOccupy,clearPath,reachable,reaches};
}
