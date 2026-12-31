// Reference media operator for isolated, patched, resource-limited Node sidecar only.
// No user-controlled file names, networking, metadata, contacts, audio or subtitle streams.
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run=promisify(execFile);
export async function normalizeMedia(input,type){
 const v=type==='video/mp4'||type==='video/quicktime';
 const fmt=v?'mov':{'image/jpeg':'jpeg_pipe','image/png':'png_pipe','image/webp':'webp_pipe'}[type];
 const cap=(v?20:5)*1024*1024;
 if(!fmt||!(input instanceof Uint8Array)||input.length>cap)return null;
 const dir=await mkdtemp(join(tmpdir(),'market-clean-'));
 try{
   const src=join(dir,'source'),dest=join(dir,v?'out.mp4':'out.jpg');
   await writeFile(src,input,{mode:0o600});
   const opt={timeout:25000,maxBuffer:131072,cwd:dir,env:{PATH:process.env.PATH},killSignal:'SIGKILL'};
   const common=['-v','error','-max_alloc','128000000','-protocol_whitelist','file','-f',fmt];
   const {stdout}=await run('ffprobe',[...common,'-show_entries','stream=codec_type,width,height,codec_name:format=duration','-of','json',src],opt);
   const data=JSON.parse(stdout),streams=data.streams.filter(s=>s.codec_type==='video');
   const s=streams[0],duration=Number(data.format?.duration);
   if(streams.length!==1||!s.width||!s.height||s.width*s.height>16000000||Math.max(s.width,s.height)>8192)return null;
   if(v&&(!['h264','hevc','mpeg4'].includes(s.codec_name)||!Number.isFinite(duration)||duration>30||duration<=0))return null;
   const codec=v?['-t','30','-vf',"scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1,fps=24",'-c:v','libx264','-preset','veryfast','-maxrate','3M','-bufsize','3M','-pix_fmt','yuv420p','-movflags','+faststart']:['-frames:v','1','-vf','scale=1600:1600:force_original_aspect_ratio=decrease','-c:v','mjpeg','-q:v','4'];
   await run('ffmpeg',['-nostdin',...common,'-threads','2','-i',src,'-map','0:v:0','-map_metadata','-1','-map_chapters','-1','-an','-sn','-dn',...codec,'-threads','2',dest],opt);
   const bytes=await readFile(dest);if(!bytes.length||bytes.length>cap)return null;
   return {bytes,mime:v?'video/mp4':'image/jpeg'};
 }catch{return null}finally{await rm(dir,{recursive:true,force:true})}
}
