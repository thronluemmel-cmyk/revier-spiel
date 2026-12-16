/* One RAF chain, explicit lifecycle pauses, bounded failures and safe retries. */
export function createFrameLoop({step,onError=()=>{},request=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id)}){
 let running=false,id=null,failures=0,frames=0,errors=0;const pauses=new Set();
 function clear(){if(id!==null)cancel(id);id=null;}
 function queue(){if(running&&!pauses.size&&id===null)id=request(frame);}
 function frame(time){id=null;if(!running||pauses.size)return;try{step(time);frames++;failures=0;}catch(error){errors++;failures++;if(failures>=3)pauses.add('error');onError(error,{failures,stopped:pauses.has('error')});}finally{queue();}}
 return {start(){clear();running=true;pauses.clear();failures=0;queue();},stop(){running=false;clear();pauses.clear();},pause(reason){pauses.add(reason);clear();},resume(reason){pauses.delete(reason);if(reason==='error')failures=0;queue();},kick(){clear();queue();},get status(){return {running,pending:id!==null,frames,errors,failures,pauses:[...pauses]};}};
}
