// Sample a small grid for inter-frame motion instead of retaining video frames.
export function thumbnail(image:ImageData){
  const {width:w,height:h,data}=image;
  const grid=new Uint8Array(32*24);
  for(let n=0;n<grid.length;n++){
    const i=4*(Math.floor(((n>>5)+.5)*h/24)*w+Math.floor(((n%32)+.5)*w/32));
    grid[n]=(77*data[i]+150*data[i+1]+29*data[i+2])>>8;
  }
  return grid;
}

export function stabilityGate(){
  let previous:Uint8Array|undefined;
  let since=0,last=-Infinity;
  return (now:number,grid:Uint8Array)=>{
    let delta=0;
    if(previous)for(let i=0;i<grid.length;i++)delta+=Math.abs(grid[i]-previous[i]);
    if(!previous||now-last>450||delta/grid.length>10)since=now;
    previous=grid;last=now;
    return now-since>=850;
  };
}

// One post-capture pass. Smooth small fluctuations with a 3x3 Gaussian,
// preserve strong edges and boost local contrast with a bounded unsharp mask.
// Apply a common luminance offset to RGB so colored labels remain readable.
export function enhanceLabel(image:ImageData){
  const {width:w,height:h,data}=image;
  const y=new Uint8Array(w*h);
  for(let i=0,p=0;i<y.length;i++,p+=4)y[i]=(77*data[p]+150*data[p+1]+29*data[p+2])>>8;
  for(let row=1;row<h-1;row++)for(let i=row*w+1;i<(row+1)*w-1;i++){
    const mean=(4*y[i]+2*(y[i-1]+y[i+1]+y[i-w]+y[i+w])+y[i-w-1]+y[i-w+1]+y[i+w-1]+y[i+w+1])/16;
    const edge=y[i]-mean;
    const offset=Math.abs(edge)<7 ? -edge*.65 : Math.max(-32,Math.min(32,edge*.72+(y[i]-128)*.07));
    const p=i*4;
    data[p]+=offset;data[p+1]+=offset;data[p+2]+=offset;
  }
  return image;
}
