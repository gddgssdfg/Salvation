import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const dll=fileURLToPath(new URL('./bridge/out/Salvation.Bazi.dll',import.meta.url));
let active=0;
export function calculateBazi(request) {
  if(active>=3)return Promise.reject(new Error('计算繁忙，请稍后重试'));
  active++;
  return new Promise((resolve,reject)=>{
    const child=spawn('dotnet',[dll],{windowsHide:true,stdio:['pipe','pipe','pipe']});
    let output='',done=false;
    const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);active--;error?reject(error):resolve(value);};
    const timer=setTimeout(()=>{child.kill();finish(new Error('命理计算超时'));},8000);
    child.on('error',()=>finish(new Error('命理内核未就绪，请检查 .NET 8 与 bridge/out')));
    child.stdin.on('error',()=>{});
    child.stdout.on('data',chunk=>{output+=chunk;if(output.length>100000){child.kill();finish(new Error('计算结果过大'));}});
    child.stderr.resume();
    child.on('close',()=>{try{const data=JSON.parse(output);if(data.error)finish(new Error(data.error));else finish(null,data);}catch{finish(new Error('命理内核返回异常'));}});
    child.stdin.end(JSON.stringify(request));
  });
}
