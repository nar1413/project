const sections=[
    ['家中招牌',['红烧排骨','红烧牛肉','红烧大排','咖喱土豆胡萝卜牛腩','金针菇莴笋酸汤肥牛','佛跳墙']],
    ['烟火小炒',['小炒鸡腿肉','牛肉丝炒香菜','牛肉丝炒萝卜丝','腊肉炒菜苔','木须肉']],
    ['江河海鲜',['龙烤鱼','酸菜鱼','红烧鲳鱼','蒜蓉扇贝粉丝','宫爆虾球','海鲜冬阴功汤']],
    ['时蔬蛋香',['芦笋炒口蘑','酸辣土豆丝','炒天津白菜','酸辣炝藕片','拉丝西红柿炒蛋','公瑾鸡蛋']]]
    const $=id=>document.getElementById(id)
    const paths={
    dice:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4 M8 8h.2 M16 8h.2 M12 12h.2 M8 16h.2 M16 16h.2',
    history:'M3 11a9 9 0 1 1 2.4 7 M3 5v6h6 M12 7v5l3 2',
    paper:'M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M10 2h4a2 2 0 0 1 2 2v2H8V4a2 2 0 0 1 2-2 M8 11h8 M8 16h6',
    search:'M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    trash:'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
    cal:'M7 2v5 M17 2v5 M3 10h18 M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2',
    pen:'M4 16L17 3Q18 2 19 3l2 2q1 1 0 2L8 20l-5 1z M15 5l4 4 M13 21h8',
    bag:'M3 8h18l-1 13H4L3 8z M8 10V6a4 4 0 0 1 8 0v4',
    share:'M12 15V2 M7 7l5-5 5 5 M6 10H4v11h16V10h-2',
    heart:'M12 21L3 12a6 6 0 0 1 9-8 6 6 0 0 1 9 8Z',
    plus:'M5 12h14 M12 5v14',minus:'M5 12h14',x:'M6 6l12 12M6 18L18 6',check:'M4 12l5 5L20 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
    copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2 M4 16q-2 0-2-2V4q0-2 2-2h10q2 0 2 2',
    pic:'M3 3H21V21H3Z M3 17l6-6 4 4 3-3 5 5 M15 8h.2'}
    const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
    document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
    const foods=sections.flatMap(([t,d],cat)=>d.map((n,j)=>({n,cat,j})))
    const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
    const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('hu-niu:'+k))??d}catch{return d}}
    function save(k,o){try{localStorage.setItem('hu-niu:'+k,JSON.stringify(o));return true}catch{return false}}
    function today(){return new Date(Date.now()+28800000).toISOString().slice(0,10)}
    function stamp(d){const dt=new Date(d+'T00:00:00+08:00');return Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日 周'+'日一二三四五六'[new Date(dt.getTime()+28800000).getUTCDay()]}
    let order=read('draft',null)
    if(!order||!Array.isArray(order.names)||order.date<today())order={date:today(),meal:new Date(Date.now()+28800000).getUTCHours()<12?'午餐':'晚餐',people:2,names:[],note:''}
    let historyList=read('recent',[]),filter=-1,timer
    const phone=matchMedia('(max-width:860px)'),dialog=$('orderDialog'),modal=$('modal')
    function responsify(){
     if(!phone.matches&&dialog.open)dialog.close()
     if(!dialog.open)$('desktopOrder').append($('ticket'))
     $(phone.matches&&!dialog.open?'phoneSetup':'wideSetup').append($('setup'))
    }
    phone.addEventListener('change',responsify)
    dialog.onclose=responsify
    function openTicket(){
     if(!phone.matches||dialog.open)return
     dialog.append($('ticket'));$('wideSetup').append($('setup'));dialog.showModal();dialog.scrollTop=0;$('shut').focus({preventScroll:true})
    }
    $('review').onclick=openTicket
    $('shut').onclick=()=>dialog.close()
    $('close').onclick=()=>modal.close()
    for(const el of [dialog,modal])el.onclick=e=>{const r=el.getBoundingClientRect();if(e.target===el&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))el.close()}
    function popup(title,html){
     $('modalTitle').textContent=title;$('content').innerHTML=html
     if(!modal.open)modal.showModal();modal.scrollTop=0
    }
    function toast(t){
     const box=$('toast');(modal.open?modal:dialog.open?dialog:document.body).append(box);box.textContent=t;box.hidden=false
     clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,2500)
    }
    function ask(title,detail,ok,fn){
     popup(title,'<p>'+esc(detail)+'</p><div class="actions"><button class="outline" id="back">取消</button><button class="primary" id="ok">'+ok+'</button></div>')
     $('back').onclick=()=>modal.close();$('ok').onclick=()=>{modal.close();fn()}
    }
    function settings(){
     const {date,people,meal}=order
     $('date').min=today();$('date').value=date
     $('dateLabel').textContent=(date===today()?'今天 ':stamp(date).split(' ')[1]+' ')+Number(date.slice(5,7))+'/'+Number(date.slice(-2))
     $('people').textContent=people+'人';$('less').disabled=people<=1;$('more').disabled=people>=99
     for(let id of ['lunch','dinner'])$(id).setAttribute('aria-pressed',$(id).textContent===meal)
     save('draft',order)
    }
    $('date').onchange=()=>{if($('date').value>=today())order.date=$('date').value;else toast('请选择今天或以后的日期');settings()}
    $('date').onclick=()=>{try{$('date').showPicker()}catch{}}
    for(let id of ['lunch','dinner'])$(id).onclick=()=>{order.meal=$(id).textContent;settings()}
    $('more').onclick=()=>{order.people++;settings()}
    $('less').onclick=()=>{order.people--;settings()}
    $('note').oninput=()=>{order.note=$('note').value;save('draft',order)}
    function toggle(n){
     if(order.names.includes(n))order.names=order.names.filter(k=>k!==n)
     else order.names.push(n)
     update()
    }
    function update(){
     const n=order.names.length
     $('nSelected').textContent='已选 '+n+' 道菜'
     $('summary').textContent=n?'已选 '+n+' 道菜':'我的菜单'
     $('empty').hidden=!!n;$('clear').disabled=$('friends').disabled=$('send').disabled=!n
     $('items').innerHTML=order.names.map((nm,i)=>'<div class="entry"><span>'+esc(nm)+'</span><button data-remove="'+i+'" class="icon" aria-label="移除'+esc(nm)+'">'+icon('x')+'</button></div>').join('')
     for(const btn of document.querySelectorAll('.dish')){
     const picked=order.names.includes(foods[btn.dataset.id].n)
     btn.setAttribute('aria-pressed',picked);btn.querySelector('.p').innerHTML=icon(picked?'check':'plus')
     }
     settings()
    }
    $('items').onclick=e=>{const b=e.target.closest('[data-remove]');if(b)toggle(order.names[b.dataset.remove])}
    $('clear').onclick=()=>ask('清空这顿的菜？','用餐设置和备注会保留。','清空',()=>{order.names=[];update()})
    function custom(str=''){
     popup('加道菜单外的菜','<form id="custom"><input class="textinput" maxlength="30" placeholder="输入菜名，如蟹黄包子" required aria-label="菜名" id="newName"><button class="primary">加到这顿</button></form>')
     $('newName').value=str.slice(0,30);$('newName').focus()
     $('custom').onsubmit=e=>{e.preventDefault();let n=$('newName').value.trim();if(!n)return toast('先写下菜名吧');if(order.names.includes(n))return toast('已经选过这道菜了');toggle(n);modal.close();toast('已加入菜单')}
    }
    $('add').onclick=()=>custom()
    $('cats').innerHTML=['全部',...sections.map(s=>s[0])].map((s,i)=>'<button data-cat="'+(i-1)+'">'+s+'</button>').join('')
    function dishImage(n,cat,j){
     if(n==='佛跳墙')return 'background-image:url(art/fo-tiao-qiang.jpg);background-size:90% auto;background-position:center bottom;clip-path:none'
     if(n==='龙烤鱼')return 'background-image:url(art/long-kao-yu.webp);background-size:97% auto;background-position:center 90%;clip-path:none'
     return 'background-image:url(art/set'+cat+'.webp);background-position:'+(j%3)*50+'% '+Math.floor(j/3)*100+'%'
    }
    function paint(){
     const q=$('query').value.trim()
     for(const b of $('cats').children)b.setAttribute('aria-pressed',Number(b.dataset.cat)===filter)
     $('grid').innerHTML=foods.map(({cat,n,j},index)=>(!$('searchPanel').hidden?!n.includes(q):filter!==-1&&filter!==cat)?'':'<button class="dish" data-id="'+index+'" aria-label="'+n+'"><span class="photo"><span class="food" style="'+dishImage(n,cat,j)+'"></span></span><span class="label"><em>'+n+'</em><span class="p"></span></span></button>').join('')||'<div class="blank">没找到这道菜<br><button id="extra">'+icon('plus')+'手动加到这顿</button></div>'
     update()
    }
    function align(){const y=$('grid').getBoundingClientRect().top-document.querySelector('.filter').offsetHeight;if(y<0)scrollBy(0,y)}
    $('grid').onclick=e=>{const b=e.target.closest('[data-id]');if(b)toggle(foods[b.dataset.id].n);else if(e.target.closest('#extra'))custom($('query').value.trim())}
    $('cats').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;align();filter=Number(b.dataset.cat);paint()}
    function search(on){
     align();$('searchPanel').hidden=!on;$('cats').hidden=$('find').hidden=on
     $('query').value='';if(on)$('query').focus();paint()
    }
    $('find').onclick=()=>search(true);$('query').oninput=()=>{align();paint()};$('cancel').onclick=()=>search(false)
    $('query').onkeydown=e=>{if(e.key==='Escape')search(false)}
    function choose(){
     const shuffled=a=>{let b=[...a];for(let j=b.length-1;j>0;j--){let r=Math.floor(Math.random()*(j+1));[b[r],b[j]]=[b[j],b[r]]}return b}
     let veg=shuffled(foods.filter(f=>f.cat===3)),main=shuffled(foods.filter(f=>f.cat!==3))
     const count=Math.min(order.people+1,foods.length)
     const pick=main.slice(0,count-Math.min(Math.round(count/3),6)).concat(veg.slice(0,Math.min(Math.round(count/3),6))).map(f=>f.n)
     popup('NUNU 帮你搭配','<p class="sub">'+order.people+' 人 · '+pick.length+' 道菜'+(order.names.length?' · 选用后会替换当前菜品':'')+'</p><p>'+pick.map(esc).join('、')+'</p><div class="actions"><button class="outline" id="reroll">'+icon('dice')+'换一组</button><button id="use" class="primary">就吃这些</button></div>')
     $('reroll').onclick=choose;$('use').onclick=()=>{order.names=pick;update();modal.close();if(phone.matches)openTicket()}
    }
    $('shuffle').onclick=choose
    function record(){
     const current={...order,names:[...order.names]}
     historyList=[current,...historyList.filter(h=>JSON.stringify(h)!==JSON.stringify(current))].slice(0,30);save('recent',historyList)
    }
    function historyView(){
     popup('点菜记录','<p class="sub">'+(historyList.length?'最近生成的 30 份菜单仅保存在此浏览器。':'生成过的菜单会出现在这里。')+'</p>'+historyList.map((h,i)=>'<button class="history" data-h="'+i+'"><strong>再点一次</strong>'+esc(stamp(h.date)+' '+h.meal+' · '+h.people+'人')+'<span>'+esc(h.names.join('、'))+'</span></button>').join('')+(historyList.length?'<button id="removeHistory">清除记录</button>':''))
     if(historyList.length)$('removeHistory').onclick=()=>ask('清除点菜记录？','清除后无法恢复，正在点的菜会保留。','清除',()=>{historyList=[];save('recent',[])})
     $('content').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{
     let h=historyList[b.dataset.h]
     const loadThis=()=>{order.names=[...h.names];order.note=h.note;$('note').value=order.note;update();modal.close();if(phone.matches)openTicket()}
     if(order.names.length||order.note)ask('再点这份菜单？','替换已选的菜和备注，保留当前日期、餐次和人数。','使用',loadThis);else loadThis()
     })
    }
    $('recent').onclick=historyView
    function message(){
     return ['阿姨好，'+stamp(order.date)+'的'+order.meal+'，一共'+order.people+'人，想吃这'+order.names.length+'道菜：',...order.names.map((n,i)=>(i+1)+'. '+n),...(order.note.trim()?['','备注：'+order.note.trim()]:[]),'','辛苦阿姨啦！'].join('\n')
    }
    async function copyText(){
     const text=$('words').textContent
     let done=false
     try{await navigator.clipboard.writeText(text);done=true}catch{
     const r=document.createRange();r.selectNodeContents($('words'));const s=getSelection();s.removeAllRanges();s.addRange(r)
     try{done=document.execCommand('copy')}catch{}
     if(done)s.removeAllRanges()
     }
     toast(done?'已复制，去微信粘贴给阿姨吧':'长按选中的文字复制')
    }
    async function share(data){
     try{await navigator.share(data)}catch(e){if(e.name!=='AbortError')toast('请复制文字或长按保存图片')}
    }
    function preview(){
     if(!order.names.length){toast('先选一道喜欢的菜吧');return}
     if(order.date<today()){order.date=today();settings();toast('已跨天，请确认用餐日期');return}
     const can=!!navigator.share
     popup('发给阿姨','<div class="preview" id="words"></div><p class="sub">核对后复制到微信，或生成图片发给阿姨。</p><div class="actions"><button class="outline" id="pic">'+icon('pic')+'生成图片</button><button id="copy" class="primary">'+icon('copy')+'复制文字</button></div>'+(can?'<button class="primary" id="share">'+icon('share')+'分享文字</button>':''))
     $('words').textContent=message();$('copy').onclick=copyText;$('pic').onclick=picture
     if(can)$('share').onclick=()=>share({text:message()})
    }
    function send(){if(!order.names.length||order.date<today())return preview();record();preview()}
    $('send').onclick=send
    $('phoneSend').onclick=()=>{openTicket();if(!order.names.length)toast('先选菜，或加道菜单外的菜')}
    function poster(){
     const cvs=document.createElement('canvas'),ctx=cvs.getContext('2d')
     const font=(px,weight=600)=>ctx.font=weight+' '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
     const wrapped=(s,width,size)=>{
     font(size);let lines=[],line=''
     for(const c of s){if(c==='\n'||ctx.measureText(line+c).width>width){lines.push(line);line=''}if(c!=='\n')line+=c}
     if(line)lines.push(line);return lines
     }
     let dishes=order.names.map(n=>wrapped(n,842,52)),notes=wrapped(order.note.trim(),894,42)
     cvs.width=1080;cvs.height=620+dishes.reduce((s,l)=>s+41+69*l.length,0)+(notes.length?100+60*notes.length:0)+125
     ctx.fillStyle='#fff8e8';ctx.fillRect(0,0,1080,cvs.height)
     const ink='#502111',red='#bf2717'
     const text=(s,x,y,size,color=ink,weight=600)=>{font(size,weight);ctx.fillStyle=color;ctx.fillText(s,x,y)}
     if($('banner').naturalWidth>0)ctx.drawImage($('banner'),0,0,1080,360);else text('胡吃牛喝',310,215,104,red)
     ctx.fillStyle=red;for(const y of [360,cvs.height-60])for(let i=0;i<36;i++)ctx.fillRect(i*30,y+i%2*30,30,30)
     text(stamp(order.date)+' · '+order.meal,72,531,58,red,800)
     ctx.textAlign='right';text(order.people+'人  /  '+order.names.length+'道菜',1010,528,41);ctx.textAlign='left'
     let y=585
     dishes.forEach((lines,i)=>{
     ctx.fillStyle='#ecd4af';ctx.fillRect(72,y,936,2)
     text(String(i+1).padStart(2,'0'),73,y+70,40,red)
     lines.forEach((l,k)=>text(l,164,y+72+k*69,52));y+=41+69*lines.length
     })
     if(notes.length){ctx.fillStyle='#ffecb9';ctx.fillRect(62,y+12,956,96+60*notes.length);text('备注',92,y+74,41,red)
     notes.forEach((n,i)=>text(n,92,y+134+i*60,42));y+=100+60*notes.length}
     ctx.textAlign='center';text('辛苦阿姨啦！',540,cvs.height-105,40,red)
     return cvs
    }
    async function picture(){
     try{
     const c=poster(),src=c.toDataURL('image/png')
     const file=new File([await new Promise(ok=>c.toBlob(ok,'image/png'))],'胡吃牛喝-'+order.date+order.meal+'.png',{type:'image/png'})
     const can=!!navigator.canShare?.({files:[file]})
     popup('点菜单图片','<img alt="点菜单" id="cardImage"><p class="sub">可长按图片保存，再从微信相册发给阿姨。</p><div class="actions"><button class="outline" id="wordsBack">返回文字</button><button class="primary" id="download">保存图片</button></div>'+(can?'<button class="primary" id="nativePic">'+icon('share')+'分享图片</button>':''))
     $('cardImage').src=src;$('wordsBack').onclick=preview
     $('download').onclick=()=>{const a=document.createElement('a');a.href=src;a.download=file.name;$('content').append(a);a.click();a.remove()}
     if(can)$('nativePic').onclick=()=>share({files:[file]})
     }catch{toast('图片暂时无法生成，请复制文字')}
    }
    responsify();$('note').value=order.note;paint()
    
    // The invitation is rendered locally. Only the image is passed to the share sheet.
    $('friends').onclick=friendPreview
    async function friendPreview(){
     if(!order.names.length||order.date<today())return preview()
     const {date,meal,names}=order
     const selected=FriendsMenu.plan(names,foods)
     const alt='胡吃牛喝 · '+names.join('、')
     popup('发给朋友',`
       <div class="friend-preview">
         <div class="friend-art">
           <div id="artState" role="status">正在准备 ${selected.length} 道菜的插画…</div>
           <img id="friendCard" hidden>
         </div>
         <div class="friend-settings">
           <div class="row">
             <label for="wish">菜单寄语</label>
             <label class="dateToggle"><input id="showTime" type="checkbox" checked>显示日期和餐次</label>
           </div>
           <input id="wish" class="textinput" maxlength="18" placeholder="写一句想对朋友说的话">
           <p class="sub">图片不含人数和给阿姨的备注，可长按保存。</p>
           <div class="actions">
             <button class="primary" id="saveFriend" disabled>${icon('pic')}保存图片</button>
             <button class="primary" id="shareFriend" hidden disabled>${icon('share')}分享图片</button>
           </div>
         </div>
       </div>`)
     const img=$('friendCard'),wish=$('wish'),showTime=$('showTime'),save=$('saveFriend'),native=$('shareFriend'),status=$('artState')
     wish.value=FriendsMenu.defaultLine
     wish.onfocus=()=>{if(wish.value===FriendsMenu.defaultLine)wish.select()}
     const canvas=document.createElement('canvas')
     let revision=0, refresh, file=null, recorded=false
     function live(){return modal.open&&img.isConnected}
     function error(){
       if(!live())return
       save.disabled=native.disabled=true
       img.hidden=true
       status.hidden=false
       status.innerHTML='图片暂时没有生成，检查网络后再试。<br><button id="retryArt">重新生成</button>'
       $('retryArt').onclick=friendPreview
     }
     function cleanup(){
       clearTimeout(refresh)
       revision++
       canvas.width=canvas.height=1
       img.removeAttribute('src')
       file=null
     }
     modal.addEventListener('close',cleanup,{once:true})
     save.onclick=()=>{
       if(!img.src||save.disabled)return
       const link=document.createElement('a')
       link.href=img.src;link.download='胡吃牛喝-朋友菜单.png'
       $('content').append(link);link.click();link.remove()
     }
     native.onclick=()=>{if(file)share({files:[file]})}
     try{
       const files=await FriendsMenu.load(selected)
       if(!live())return
       function render(){
         if(!live())return
         const turn=++revision
         const occasion=showTime.checked?stamp(date)+'  ·  '+meal:''
         const caption=wish.value.trim()||FriendsMenu.defaultLine
         try{
           FriendsMenu.render(canvas,selected,files,occasion,caption)
           const src=canvas.toDataURL('image/png')
           if(!src.startsWith('data:image/png'))throw Error('export')
           img.alt=[alt,occasion,caption].filter(Boolean).join(' · ')
           img.src=src
           img.hidden=false;status.hidden=true;save.disabled=false
           if(!recorded){record();recorded=true}
           if(navigator.share&&navigator.canShare&&window.File&&canvas.toBlob){
             canvas.toBlob(blob=>{
               if(!live()||!blob||turn!==revision)return
               try{
                 file=new File([blob],'胡吃牛喝-朋友菜单.png',{type:'image/png'})
                 if(navigator.canShare({files:[file]})){
                    native.hidden=native.disabled=false;save.className='outline'
                 }
               }catch{native.hidden=true}
             },'image/png')
           }
         }catch{error()}
       }
       function schedule(){
         revision++
         clearTimeout(refresh)
         native.disabled=save.disabled=true
         refresh=setTimeout(render,180)
       }
       wish.oninput=schedule;showTime.onchange=schedule
       render()
     }catch{error()}
    }