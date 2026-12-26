const fs=require('fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8').replace(/^\uFEFF/,''),data=f=>fs.readFileSync(__dirname+'/'+f).toString('base64');
let orig=read('prototype.html').split(/\r?\n/);
let flat=[...orig.slice(23,30),...orig.slice(32,37)].join('\n').replace("if(rand()<.35)box(b,j,h,4,5,rand()<.4?'#ffd593':'#ffcc9466')","if(rand()<.35){let color=rand()<.4?'#ffd593':'#ffcc9466';if((j+h)%4<1)windowsLit.push([j,h,color]);else box(b,j,h,4,5,color)}");
flat=flat.replace("let mx=W*.79,my=H*.276","let mx=W*.79,my=H*.196").replace('h<H*.835','h<H*.817');
const assets=['city0','city1','city2','city3','city4','fleet','birds','pan0','first1','pan2','pan3','first4','pole','twigs'].map(x=>data(x+'.webp'));
let js=[orig.slice(8,10).join('\n').replace(',c=cv',';let c=cv'),orig.slice(15,20).join('\n'),'function flatSky(){'+flat+'\n}',read('score.js'),read('city.js'),read('app.js'),read('paint.js'),read('soundscape.js'),read('sound.js'),read('motion.js'),read('street.js'),read('weatherfx.js'),read('landscape.js'),read('panorama.js'),read('seek.js'),read('controls.js'),read('draft.js'),read('actions.js')].join('\n').replace('ASSET_ARRAY',()=>JSON.stringify(assets));
new Function(js);
let html=read('shell.html').replace('</style>',()=>read('design.css').replace('BRUSH_DATA',data('title-all.woff2')).replace('SERIF_DATA',data('serif-ui.woff2'))+'</style><!-- '+read('OFL.txt')+'\n'+read('OFL-NotoSerifSC.txt')+' -->').replace('/*CODE*/',()=>js);
fs.writeFileSync(__dirname+'/../index.html',html)






