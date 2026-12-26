export const STAFF_CSS = `
:root{
  --ink:#1e2138;--soft:#61677b;--faint:#74798b;--line:#282e37;--purple:#6153df;
  --lilac:#282e37;--paper:#282e37;--pad:clamp(22px,2.6vw,44px);--side:238px;
  font:14px/1.45 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;
  color:var(--ink);background:var(--paper);font-synthesis:none;
}
*{box-sizing:border-box}
[hidden],.symbols{display:none!important}
body,h1,h2,h3,p{margin:0}
body{min-width:300px}
a,button,input,select,textarea{font:inherit;color:inherit}
a{text-decoration:none}
a:hover,.plain:hover,.project:hover,.title:hover{color:var(--purple)}
button,a,select,label.sort,label.progress{cursor:pointer}
button,.sort,.switch,.search{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;
  border:1px solid #282e37;border-radius:8px;background:#1b2027;
  font-weight:550;padding:0 13px;height:36px;white-space:nowrap;
}
button:not(.plain,.title,.metric,.primary):hover,.sort:hover{background:#282e37}
button:disabled{cursor:wait;opacity:.6}
button:focus-visible,a:focus-visible,select:focus-visible,textarea:focus,input:focus,.sort:focus-within,.progress:focus-within,.search:focus-within{outline:3px solid #8b7dfc;outline-offset:2px}
.primary{background:var(--purple);color:white;border-color:#594bcf;box-shadow:0 2px 3px #39338018;height:39px;padding:0 16px;font-weight:600}
.primary:hover{background:#5144cc}
.plain,.title{background:none;border:none;padding:0}
.plain{width:32px;height:32px;color:var(--soft);flex-shrink:0}
.plain:hover{background:var(--lilac)}
.icon{display:block;width:18px;height:18px;flex:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none}
.skip{position:fixed;top:-100px;left:10px;background:#1b2027;z-index:10;padding:12px}
.skip:focus{top:8px}
.card{background:#1b2027;border:1px solid var(--line);border-radius:15px;box-shadow:0 2px 4px #28295603,0 1px 2px #28295604}
h1,h2,h3,strong,b{font-weight:650}
h1{font-size:30px;letter-spacing:-1px;line-height:1.2}
h2{font-size:19px;letter-spacing:-.55px}
h3{font-size:15px}
small{display:block;color:var(--soft);font-size:12px;font-weight:450;margin-top:2px;letter-spacing:0}
#nav{
  display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;width:var(--side);
  overflow-y:auto;background:#11151b;border-right:1px solid var(--line);z-index:5;padding:0 16px;
}
#nav:not([hidden])~main{margin-left:var(--side)}
.brand,.profile{display:flex;align-items:center;gap:11px}
.brand{font-size:18px;font-weight:720;letter-spacing:-.6px;line-height:1.25}
.brand small{font-size:12.5px;margin-top:3px}
.brand-row{display:flex;align-items:center;justify-content:space-between;padding:25px 10px 18px}
#close-nav{display:none}
nav{margin-bottom:20px}
nav h2{color:var(--faint);font-size:10.5px;font-weight:650;letter-spacing:1.35px;text-transform:uppercase;margin:27px 13px 11px}
nav h2:first-child{margin-top:15px}
nav a,.foot a{color:#b5bfcd;display:flex;align-items:center;gap:13px;height:41px;margin:2px 0;border-radius:8px;padding:0 13px;font-weight:500;font-size:14px}
nav a:hover,.foot a:hover{background:#282e37}
nav a[aria-current]{background:var(--lilac);color:#87c4ff;font-weight:630}
nav a[data-url]{height:37px}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;flex-shrink:0}
nav .dot{margin:0 5px 0 4px}
.web{background:#5687f6}.siege{background:#fa6c75}.directory{background:#f5aa3d}
.hq{background:#9372f6}.roleplay{background:#20bc9a}.studio{background:#778097}
.count{background:#282e37;color:#5d6379;display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:22px;border-radius:6px;font:600 12px/1 system-ui;padding:0 6px}
nav .count,nav .icon+.icon,.foot a .icon+.icon{margin-left:auto}
nav .icon+.icon,.foot a .icon+.icon{width:15px;height:15px;color:#9296a5}
.foot{margin-top:auto}
.profile{border-top:1px solid var(--line);padding:18px 7px;margin-top:9px;font-weight:600}
.profile b{display:grid;place-items:center;border-radius:50%;background:#282e37;color:#77bcff;height:36px;width:36px;font-size:16px}
.profile button{margin-left:auto}
#main{outline:none}
.topbar{display:flex;align-items:center;padding:0 var(--pad);height:73px;background:#1b2027;border-bottom:1px solid var(--line);gap:14px}
#toggle{margin-left:-6px}
.crumb,.search{display:flex;align-items:center;color:var(--soft)}
.crumb{gap:12px;margin-right:auto}
.crumb b{color:var(--ink);font-weight:600}
.crumb .icon{color:#999eae;width:14px}
.search{background:#282e37;width:clamp(185px,19vw,300px);padding:0 10px;height:38px;font-weight:400}
.search input{border:0;width:100%;background:none;min-width:0;outline:0;font-size:13px}
.search .icon{width:17px}
kbd{font:12px system-ui;background:#1b2027;border:1px solid var(--line);padding:0 6px;border-radius:4px}
.content{padding:28px var(--pad) 40px;margin:auto;max-width:1500px}
.welcome{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:center;background:#282e37;height:clamp(166px,13vw,198px);border-radius:16px;padding:0 clamp(24px,2.5vw,40px)}
.harbor{mask-image:linear-gradient(90deg,transparent,#000 42%);position:absolute;right:0;bottom:0;height:100%;width:auto;z-index:-1}
.welcome h1{font-size:clamp(28px,2.5vw,39px);letter-spacing:-1.35px;margin:10px 0 8px;color:#202044;font-weight:700}
.welcome p{display:flex;align-items:center;gap:8px;font-size:15px;color:#535577}
.welcome p:first-child{font-size:13px;font-weight:550;color:#555689}
.welcome p .icon{width:16px}
.location{display:inline-flex;align-items:center;gap:5px;border-left:1px solid #b6b8d6;margin-left:5px;padding-left:12px}
.location .icon{width:15px;height:15px}
.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:20px 0 24px}
.metric{justify-content:flex-start;gap:15px;height:100px;text-align:left;padding:0 clamp(14px,1.55vw,26px);color:var(--soft);font-size:13.5px;font-weight:500}
.metric strong{display:block;font-size:29px;line-height:1.15;letter-spacing:-1px;color:var(--ink);margin-top:3px}
.metric:hover,.metric[aria-pressed=true]{border-color:#afa4ef}
.metric[aria-pressed=true]{box-shadow:inset 0 0 0 1px #afa4ef}
.tile{display:grid;place-items:center;width:46px;height:46px;border-radius:13px;flex:none;color:#6854e7;background:var(--lilac)}
.tile .icon{width:23px;height:23px;stroke-width:1.9}
.in_progress .tile{color:#3b7dec;background:#282e37}
.high .tile{color:#e65c51;background:#282e37}
.done .tile{color:#0aa67e;background:#282e37}
#intro{display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap;margin-bottom:25px}
#intro p{color:var(--soft);margin-top:8px}
#intro a,#project-link,.login a:not(.brand){color:var(--purple);display:inline-flex;align-items:center;gap:6px;font-weight:580}
#intro .icon,#project-link .icon{width:15px}
#resources{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;align-items:start}
.links{padding:22px}
.links h2{margin-bottom:16px}
.links div,.links a{display:flex;align-items:center;gap:12px}
.links div{border-top:1px solid var(--line);padding:13px 0}
.links a{flex:1;justify-content:space-between;font-weight:550}
.links a .icon{width:15px;color:var(--faint)}
header,footer,.tools,.switch,#filter-bar{display:flex;align-items:center;gap:10px}
#work header{padding:20px 23px}
.tools{margin-left:auto;color:#c6d0e1;font-size:13px;gap:9px}
.tools .icon{width:16px;height:16px}
.tools .active,#filters[aria-expanded=true]{color:var(--purple);background:var(--lilac);border-color:#282e37}
.sort,.progress{position:relative}
.sort select,.progress select{position:absolute;inset:0;opacity:0;width:100%;height:100%}
.switch{gap:0;padding:2px;background:#282e37}
.switch button{border:1px solid transparent;background:none;color:var(--faint);height:30px;padding:0 9px;border-radius:6px}
.switch button[aria-pressed=true]{border-color:#282e37;background:#1b2027;color:var(--purple);box-shadow:0 1px 2px #1f203014}
.switch .icon{width:18px;height:18px;stroke-width:2}
#filter-bar{flex-wrap:wrap;padding:0 23px 16px}
#filter-bar select,#filter-bar button{font-size:13px;height:34px;padding:0 10px;background:#1b2027}
#filter-bar button{border:none;color:var(--purple)}
.columns,.list .row{display:grid;grid-template-columns:minmax(0,2.35fr) minmax(138px,1.13fr) minmax(100px,.8fr) minmax(135px,.9fr) 32px;align-items:center;gap:12px;padding:0 23px;border-top:1px solid #282e37}
.columns{font-weight:550;color:#707589;font-size:12.5px;background:#282e37;min-height:40px}
.columns span:first-child{padding-left:30px}
.list .row{min-height:62px;padding-block:12px}
.list .row:last-child{border-radius:0 0 15px 15px}
.list .row:hover{background:#282e37}
.name,.project,.priority,.bars,.progress,.details{display:flex;align-items:center}
.name{gap:13px;min-width:0;overflow-wrap:anywhere}
.name>div{min-width:0}
.name input{flex-shrink:0;appearance:none;border:1.5px solid #bfc3d1;width:17px;height:17px;border-radius:5px;color:white;margin:0;cursor:pointer;display:grid;place-items:center}
.name input:hover{border-color:var(--purple)}
.name input:checked{background:var(--purple);border-color:var(--purple)}
.name input:checked:before{content:"";border:solid;border-width:0 2px 2px 0;width:4px;height:8px;transform:translateY(-1px) rotate(45deg)}
.title{overflow-wrap:anywhere;font-weight:550;letter-spacing:-.16px;display:block;text-align:left;white-space:normal;height:auto;border-radius:2px}
.done .title{color:var(--faint);text-decoration:line-through}
.details{gap:3px 10px;flex-wrap:wrap}
.late,#delete,[role=alert]{color:#ff888c}
.project,.priority,.progress{gap:9px;font-size:13px;color:#51576b;font-weight:500;width:max-content}
.project .dot{width:8px;height:8px}
.priority{font-size:13px;gap:7px}
.bars{gap:2px;align-items:end;height:13px;color:#eb5e55}
.bars i{background:currentColor;border-radius:1px;width:3px;height:5px}
.bars i:nth-child(2){height:9px}
.bars i:last-child{height:13px}
.medium .bars{color:#eda72e}
.low .bars{color:#5083d8}
.low i:not(:first-child),.medium i:last-child{background:#282e37}
.progress{padding:5px 9px;gap:6px;border-radius:7px;font-size:12px;font-weight:550;background:#282e37;color:#565d70}
.progress i{display:block;width:11px;height:11px;border-radius:50%;border:1.5px dashed #777f93}
.progress .icon{width:13px;height:13px}
.in_progress .progress{background:#282e37;color:#2861b7}
.in_progress .progress i{background:linear-gradient(90deg,currentColor 50%,transparent 50%);border:1.5px solid}
.done .progress{background:#282e37;color:#137957}
.done .progress i{border:0;background:currentColor}
.edit{color:#8a90a4}
.edit .icon{width:16px}
.empty{display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;text-align:center;padding:50px 16px;color:var(--soft);grid-column:1/-1}
.caught-up{border-top:1px solid var(--line);padding:19px 23px;gap:8px;justify-content:flex-start}
.caught-up>.icon{color:#0a9c75}
.caught-up a{display:inline-flex;align-items:center;gap:4px;margin-left:auto;font-size:13px;color:var(--purple);font-weight:600}
.caught-up a:hover{text-decoration:underline}
.caught-up a .icon{width:14px;height:14px}
#suggestions{margin-top:20px;padding:19px 23px 22px}
#suggestions header{justify-content:space-between;flex-wrap:wrap;gap:6px 12px;margin-bottom:16px}
.timing{display:flex;align-items:center;gap:5px;flex-wrap:wrap;color:var(--soft);font-size:12px}
#inbox-status{margin-top:12px}
#inbox-status a{color:var(--purple);text-decoration:underline}
.timing .icon{width:14px;height:14px}
#sync{justify-content:flex-end;margin-top:14px}
#ideas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#ideas>p{grid-column:1/-1;color:var(--soft)}
.idea{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 14px;background:var(--paper);border-radius:10px}
.idea .project{font-size:12px;gap:7px;margin:0 0 4px}
.idea h3{font-size:14px;font-weight:570;line-height:1.4;overflow-wrap:anywhere;letter-spacing:-.1px}
.add-idea{color:var(--purple);font-size:13px;gap:4px;height:33px;padding:0 9px;flex:none}
.add-idea .icon{width:15px;height:15px}
.board{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:14px;padding:0 20px 20px}
.lane{background:var(--paper);border-radius:11px;padding:12px}
.lane h3{display:flex;align-items:center;gap:8px;padding:4px 3px 14px}
.lane>p{color:var(--soft);font-size:13px;padding:10px 3px}
.board .row{border:1px solid var(--line);background:#1b2027;border-radius:10px;padding:15px;display:flex;align-items:center;flex-wrap:wrap;gap:13px 10px;margin-bottom:10px}
.board .name,.board .project{width:100%}
.board .name{align-items:baseline;gap:8px}
.board .priority{margin-right:auto}
.board .edit{display:none}
dialog{border:0;padding:0;border-radius:18px;box-shadow:0 16px 84px #17133338;width:min(526px,94vw);color:var(--ink);max-height:92dvh}
dialog::backdrop,#shade{background:#15152b60}
form{padding:24px;display:grid;gap:16px}
form h2{font-size:23px}
form header{justify-content:space-between}
form label{display:grid;gap:5px;font-size:13px;font-weight:570;min-width:0}
form input,form textarea,form select,#filter-bar select{border:1px solid #282e37;background:#1b2027;border-radius:8px;font-size:14px;font-weight:400;color:var(--ink);padding:9px 11px;min-width:0}
textarea{resize:vertical}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#project-link{font-size:13px;justify-self:start}
footer{justify-content:flex-end;padding-top:17px;border-top:1px solid var(--line)}
#delete{margin-right:auto;border:0;padding:0}
.login{display:grid;min-height:100dvh;place-items:center;padding:18px;background:linear-gradient(115deg,#282e37,#282e37)}
.login section{width:min(410px,calc(100vw - 36px));padding:32px;min-width:0}
.login h1{font-size:26px;margin:30px 0 8px}
.login h1+p{color:var(--soft)}
.login form{padding:23px 0}
.login input{font-size:16px}
[role=alert]:empty,#toast:empty{display:none}
#error{margin-bottom:12px}
#toast{position:fixed;bottom:25px;left:50%;transform:translateX(-50%);padding:11px 20px;background:#272841;color:white;border-radius:12px;box-shadow:0 6px 20px #1617361a;z-index:7}
@media(max-width:1150px){
  :root{--side:212px;--pad:21px}
  #nav{padding-inline:12px}
  .metrics{gap:10px}
  .harbor{mask-image:linear-gradient(90deg,transparent 21%,#000 58%)}
  .metric{gap:10px;font-size:12.5px;padding:0 12px}
  .tile{width:38px;height:38px}
  .columns,.list .row{padding-inline:16px;gap:8px;grid-template-columns:minmax(0,2fr) minmax(125px,1fr) 93px 124px 28px}
  .board{padding-inline:12px;gap:8px}.lane,.board .row{padding:10px}
  #ideas{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:960px){
  #nav:not([hidden])~main{margin-left:0}
  #nav{width:min(270px,87vw)}
  #shade{position:fixed;inset:0;border:0;z-index:4;width:100%;height:100%;border-radius:0}
  #close-nav{display:flex}
  .topbar{height:63px;gap:10px}
  .content{padding-top:20px}
  .welcome h1{font-size:28px}
  .harbor{height:150px}
  .welcome{height:150px}
}
@media(max-width:740px){
  :root{--pad:15px}
  .crumb{display:none}
  .search{flex:1;min-width:0;max-width:360px;margin-right:auto}
  #toggle{margin-right:auto}
  .primary{padding-inline:12px}
  #work header{padding:16px;gap:6px}
  .caught-up{padding:15px 16px}
  #suggestions{padding:16px;margin-top:16px}
  #ideas{grid-template-columns:1fr;gap:8px}
  .idea{padding:12px}
  .add-idea{height:38px}
  .welcome{height:150px;padding:0 18px}
  .welcome p{font-size:13px}
  .welcome p:first-child{font-size:12px}
  .welcome h1{font-size:25px;letter-spacing:-.9px}
  .harbor{right:-90px;mask-image:linear-gradient(90deg,transparent 28%,#000 68%)}
  .welcome:before{content:"";inset:0;position:absolute;z-index:-1;background:linear-gradient(90deg,#282e37 12%,#eeedffb0 53%,transparent 83%)}
  .location{display:none}
  .metrics{grid-template-columns:repeat(2,1fr);margin:14px 0 18px;gap:10px}
  .metric{height:77px;border-radius:12px}
  .metric strong{font-size:23px}
  .columns,.list .edit{display:none}
  .list .row{grid-template-columns:auto minmax(0,1fr) auto;gap:12px 20px;padding-block:16px}
  .name{grid-column:1/-1;gap:10px}
  .title{font-size:15px}
  .list .project{padding-left:27px}
  .board{grid-template-columns:1fr}
  .board .project{width:auto}
  .pair input,.pair select,form input,form textarea,form select{width:100%;font-size:16px}
  #filter-bar{padding:0 14px 16px;gap:8px}
  #filter-bar select{flex-grow:1}
  form{padding:18px;gap:12px}
  #toast{width:max-content;max-width:85vw}
}
@media(max-width:530px){
  .topbar{gap:6px}
  .search{padding:0 7px;gap:6px}
  kbd{display:none}
  .welcome{height:clamp(174px,44vw,211px);padding:19px;align-items:start}
  .welcome h1{font-size:23px;margin:6px 0 4px}
  .harbor{right:0;width:100%;height:auto;mask-image:linear-gradient(transparent 4%,#000 50%)}
  .welcome:before{background:linear-gradient(#282e37 35%,#eeedffdb 48%,transparent 70%);z-index:0}
  .welcome>div{z-index:1}
  .tools{gap:6px}
  .tools button,.sort{padding-inline:8px;gap:5px}
  .switch button{padding-inline:6px}
  #work header{flex-wrap:wrap;gap:6px 9px;padding:14px}
  .tools{width:100%;margin-top:6px}
  .switch{margin-left:auto}
  .list .row{padding-inline:14px;gap:11px}
  .project,.priority{font-size:12px;gap:6px}
  .list .project{padding-left:0}
  .progress{font-size:11.5px;gap:5px;padding:5px 7px}
  .name input{width:18px;height:18px}
  .name{gap:9px}
  .login section{padding:23px}
  .links{padding:16px}.links a{min-width:0;overflow-wrap:anywhere}
}
@media(max-width:420px){
  #copy-list .icon{display:none}
}
@media(max-width:388px){
  .tools{flex-wrap:wrap}
  #copy-list{order:3}
  .metric{padding:0 8px;font-size:12px;gap:7px}
  .tile{width:31px;height:34px;border-radius:9px}
  .tile .icon{width:19px;height:19px}
  .list .row{grid-template-columns:minmax(0,1fr) auto;gap:9px}
  .list .progress{grid-column:2;grid-row:2/4}
  .primary{font-size:13px;padding-inline:9px;gap:4px}
  .search .icon{display:none}
  .timing{font-size:11px;gap:3px}
  .caught-up{font-size:13px;gap:5px;padding-inline:12px}
  form footer{gap:5px}#delete .icon{display:none}
}

:root{color-scheme:dark;--ink:#f6f8fb;--soft:#b5bfcd;--faint:#a2adbc;--purple:#74baff;--paper:#090c10;--line:#30363e;--lilac:#183250}
.primary{background:#146dd8;border-color:#2377df}.primary:hover{background:#125cb8}
dialog,.login{background:#0e1218}
.welcome{background:#172536}.welcome>svg{opacity:.4}.welcome h1,.welcome p,.welcome p:first-child{color:var(--ink);text-shadow:0 1px 5px #0009}
.columns,.progress,.count,.project,.priority,.tile{color:var(--soft)}
.in_progress .progress{color:#86bdff}.done .progress{color:#65dfae}
.metric .tile{color:#85beff}.metric.high .tile{color:#ff8989}.metric.done .tile{color:#65dfae}
input,textarea,select,.search{background:#161a21;color:var(--ink)}
`;
