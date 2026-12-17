// Remove long, dark ruling lines before a targeted table OCR pass.
// A mask is computed from the original pixels so horizontal erasure cannot hide vertical lines.
export function eraseGridPixels(data,width,height){
 const dark=new Uint8Array(width*height),mask=new Uint8Array(width*height);
 for(let i=0;i<dark.length;i++){const j=i*4;dark[i]=(.299*data[j]+.587*data[j+1]+.114*data[j+2])<180?1:0;}
 const mark=(x0,y0,x1,y1)=>{for(let y=Math.max(0,y0);y<Math.min(height,y1);y++)mask.fill(1,y*width+Math.max(0,x0),y*width+Math.min(width,x1));};
 for(let y=0;y<height;y++){let start=-1;for(let x=0;x<=width;x++){if(x<width&&dark[y*width+x]){if(start<0)start=x;}else if(start>=0){if(x-start>=Math.round(width*.065))mark(start-1,y-1,x+1,y+2);start=-1;}}}
 for(let x=0;x<width;x++){let start=-1;for(let y=0;y<=height;y++){if(y<height&&dark[y*width+x]){if(start<0)start=y;}else if(start>=0){if(y-start>=Math.round(height*.05))mark(x-1,start-1,x+2,y+1);start=-1;}}}
 for(let i=0;i<mask.length;i++)if(mask[i]){const j=i*4;data[j]=data[j+1]=data[j+2]=255;}
 return data;
}
