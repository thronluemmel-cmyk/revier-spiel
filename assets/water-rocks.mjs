// Shared geometry descriptors keep visual detail tied to the existing map tiles.
export function rockFormation(seed=.5){
 return [
  {color:0x858b85,x:0,y:.48,z:0,w:1.04,h:1.12,d:.94,ry:seed*2},
  {color:0xa1a397,x:-.18,y:.86,z:.06,w:.74,h:.88,d:.72,ry:seed*3+.4},
  {color:0x6f7873,x:.34,y:.26,z:-.22,w:.48,h:.52,d:.48,ry:seed+1},
  {color:0x9b9d91,x:-.35,y:.09,z:.34,w:.26,h:.19,d:.3,ry:seed*5},
 ];
}
export function bankDetails(dx,dz){
 const parts=[];
 for(let n=-1;n<=1;n++){
  const x=dx?dx*.46:n*.3,z=dz?dz*.46:n*.3;
  parts.push({shape:'round',color:0xb8ad80,x,y:.005,z,w:dx?.12:.35,h:.025,d:dz?.12:.35});
  parts.push({shape:'round',color:0xb6d5cc,x:x-dx*.09,y:.027,z:z-dz*.09,w:dx?.045:.2,h:.012,d:dz?.045:.2});
  if(n!==0)parts.push({shape:'rock',color:0x929e92,x:x+dx*.02,y:.025,z:z+dz*.02,w:.1,h:.065,d:.12});
 }
 return parts;
}
