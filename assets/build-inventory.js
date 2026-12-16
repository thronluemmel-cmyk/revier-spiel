/* Only paid, unplaced objects enter the ordinary building palette. */
(root=>{'use strict';
function available(s){const a=root.RevierAdventure.ensure(s),list=[];
 for(const [kind,label]of [['boat','Ruderboot'],['quad','Quad'],['highseat','Hochsitz']])if(a[kind].owned&&a[kind].x===null)list.push({kind,label,count:1,id:null});
 const h=a.homestead;if(h.stable.owned&&h.stable.x===null)list.push({kind:'stable',label:'Reitstall',count:1,id:null});
 const fires=a.workshop.campfires.filter(c=>c.x===null);if(fires.length)list.push({kind:'campfire',label:'Feuerstelle',count:fires.length,id:fires[0].id});
 const homes=root.RevierDogs.kennels(s),pending=homes.findIndex(k=>k.x===null);if(s.cabin&&pending>=0)list.push({kind:'kennel',label:'Hundehütte',count:homes.filter(k=>k.x===null).length,id:pending});
 return list;
}
root.RevierBuildInventory={available};
})(typeof window==='undefined'?globalThis:window);
