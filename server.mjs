import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
const files={"/":"index.html","/style.css":"style.css","/src/app.mjs":"src/app.mjs","/src/persistence.mjs":"src/persistence.mjs","/src/examples.mjs":"src/examples.mjs"};
const types={html:"text/html",css:"text/css",mjs:"text/javascript"};
createServer(async(req,res)=>{
  const path=files[new URL(req.url,"http://localhost").pathname];
  if(!path){res.writeHead(404);res.end("Not found");return;}
  try{const body=await readFile(new URL(path,import.meta.url));res.writeHead(200,{"Content-Type":types[path.split(".").pop()]+"; charset=utf-8"});res.end(body);}
  catch{res.writeHead(500);res.end("Unable to load file");}
}).listen(Number(process.env.PORT||3000),"127.0.0.1",function(){console.log("Rips Atlas: http://127.0.0.1:"+this.address().port);});
