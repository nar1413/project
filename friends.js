// Share only the selected food, optional occasion and greeting. No order notes or guest count.
const FriendsMenu = (() => {
  const red = '#c3271c', dark = '#522313', gold = '#f7ac18', cream = '#fff6e3'
  const defaultLine = '一起好好吃饭'
  function item(name, catalog) {
    const entry = catalog.find(food => food.n === name)
    if (!entry) return {name}
    if (name === '佛跳墙') return {name, path:'art/fo-tiao-qiang.jpg'}
    if (name === '龙烤鱼') return {name, path:'art/long-kao-yu.webp'}
    return {name, path:'art/set' + entry.cat + '.webp', tile:entry.j}
  }
  const plan = (names, catalog) => names.map(name => item(name, catalog))
  const resources = items => Array.from(new Set(['art/hero.webp', ...items.map(i => i.path).filter(Boolean)]))
  async function load(items) {
    const files = new Map()
    await Promise.all(resources(items).map(async path => {
      const im = new Image()
      await new Promise((resolve, reject) => {
        im.onload = resolve
        im.onerror = reject
        im.src = path
      })
      files.set(path, im)
    }))
    return files
  }
  function drawFood(ctx, dish, files, cx, cy, size) {
    if (!dish.path) {
      // A serving dome keeps off-menu dishes distinct, without showing another recipe.
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(size/360, size/360)
      ctx.fillStyle = '#f4cf92'
      ctx.beginPath(); ctx.ellipse(0,86,133,11,0,0,Math.PI*2);ctx.fill()
      ctx.strokeStyle=red;ctx.lineWidth=6;ctx.lineJoin='round';ctx.lineCap='round'
      ctx.fillStyle='#ffc946'
      ctx.beginPath();ctx.arc(0,-66,14,0,Math.PI*2);ctx.fill();ctx.stroke()
      ctx.fillStyle='#fff2c4'
      ctx.beginPath();ctx.arc(0,55,108,Math.PI,Math.PI*2);ctx.closePath();ctx.fill();ctx.stroke()
      ctx.strokeStyle='#f5b436';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,55,86,3.56,4.35);ctx.stroke()
      ctx.strokeStyle=red;ctx.lineWidth=6
      ctx.fillStyle='#ffcd57';ctx.beginPath();ctx.moveTo(-139,55);ctx.lineTo(139,55);ctx.lineTo(116,77);ctx.lineTo(-116,77);ctx.closePath();ctx.fill();ctx.stroke()
      ctx.fillStyle=red;ctx.beginPath();ctx.moveTo(0,33);ctx.bezierCurveTo(-54,-1,-15,-18,0,0);ctx.bezierCurveTo(15,-18,54,-1,0,33);ctx.fill()
      ctx.restore()
      return
    }
    const picture = files.get(dish.path)
    const single = dish.tile === undefined
    const sw = picture.width/(single ? 1 : 3), sh=picture.height/(single ? 1 : 2)
    const col = single?0:dish.tile%3, row = single?0:Math.floor(dish.tile/3)
    const left = dish.name==='红烧大排' ? 0 : (single?0:0.01)
    const right = dish.name==='红烧牛肉'?0.037:(single?0:0.009)
    const sy = row*sh + (single?0:sh*0.015)
    const sx = (col+left)*sw
    const w = sw*(1-left-right), h=sh*(single?1:0.978)
    const centerOffset=single ? .50 : (row===0 ? .535 : .48)
    ctx.save()
    ctx.globalCompositeOperation='multiply'
    ctx.drawImage(picture,sx,sy,w,h,cx-size/2,cy-size*centerOffset,size,size*h/w)
    ctx.restore()
  }
  function render(canvas, items, files, occasion, greeting=defaultLine) {
    if (!items.length) throw Error('empty menu')
    const count=items.length, cols=count===1?1:count<=6?2:3
    const cell=996/cols, size=[0,674,402,290][cols]
    const print=canvas.getContext('2d')
    const font=(px,weight=700)=>{print.font=weight+' '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'}
    function lines(s,px,limit){
      font(px)
      let pieces=[],line=''
      for(const c of s){
        if(line && print.measureText(line+c).width>limit){pieces.push(line);line=''}
        line+=c
      }
      pieces.push(line)
      return pieces
    }
    const top=occasion?548:455
    const rows=[]
    let cursor=top
    for(let i=0;i<count;i+=cols){
      const entries=items.slice(i,i+cols).map(dish=>{
        const limit=cell-32
        let px=[0,66,50,40][cols]
        font(px)
        const min=[0,50,43,33][cols]
        while(print.measureText(dish.name).width>limit && px>min)font(--px)
        return {dish,px,words:lines(dish.name,px,limit)}
      })
      const lineHeight=[0,82,62,51][cols]
      const height=Math.max(...entries.map(e=>e.words.length))*lineHeight
      const mid=cursor+size*.425, caption=mid+size*.456+lineHeight*.49
      rows.push({entries,mid,caption,lineHeight,base:caption+height-lineHeight*.44})
      cursor=caption+height-lineHeight*.44+50
    }
    const height=Math.ceil(cursor+146)
    const scale=Math.min(1,7800/height,Math.sqrt(10500000/(1080*height)))
    canvas.width=Math.round(1080*scale);canvas.height=Math.round(height*scale)
    print.scale(canvas.width/1080,canvas.height/height)
    print.imageSmoothingEnabled=true
    print.imageSmoothingQuality='high'
    print.fillStyle=cream
    print.fillRect(0,0,1080,height)
    print.textBaseline='middle';print.textAlign='center'
    function text(s,x,y,px,color,max=980,weight=700){
      font(px,weight);print.fillStyle=color
      print.fillText(s,x,y,max)
    }
    function checks(y){
      print.fillStyle=red
      for(let n=0;n<40;n++)print.fillRect(27*n,y+27*(n%2),27,27)
    }
    function line(x0,y,x1,col,width=3){
      print.strokeStyle=col;print.lineWidth=width;print.beginPath()
      print.moveTo(x0,y);print.lineTo(x1,y);print.stroke()
    }
    function star(x,y,r,color){
      print.fillStyle=color;print.beginPath();print.moveTo(x,y-r)
      print.quadraticCurveTo(x+r*.18,y-r*.12,x+r*.83,y)
      print.quadraticCurveTo(x+r*.12,y+r*.16,x,y+r)
      print.quadraticCurveTo(x-r*.12,y+r*.16,x-r*.83,y)
      print.quadraticCurveTo(x-r*.18,y-r*.12,x,y-r);print.fill()
    }
    print.drawImage(files.get('art/hero.webp'),0,0,1080,360)
    checks(360)
    if(occasion){
      text(occasion,540,483,49,red,840,800)
      font(49,800)
      const gap=Math.min(420,print.measureText(occasion).width/2)+45
      for(const dir of [-1,1]){
        star(540+gap*dir,477,20,gold)
        line(540+dir*(gap+38),477,540+dir*452,'#eeb14f')
      }
    }
    rows.forEach((row,i)=>{
      const margin=(1080-row.entries.length*cell)/2
      row.entries.forEach(({dish,words,px},k)=>{
        const x=margin+cell*(k+.5)
        drawFood(print,dish,files,x,row.mid,size)
        words.forEach((word,j)=>text(word,x,row.caption+row.lineHeight*j,px,dark,cell-27))
      })
      if(i<rows.length-1){
        print.save();print.setLineDash([6,13]);print.lineCap='round'
        line(78,row.base+15,1002,'#e5ba83',3)
        print.restore()
      }
    })
    const phrase=greeting.trim()||defaultLine
    font(48,800)
    const span=Math.min(828,print.measureText(phrase).width)
    const y=height-118
    print.strokeStyle='#ffda71';print.lineCap='round';print.lineWidth=23
    print.beginPath();print.moveTo(540-span/2-6,y+15)
    print.quadraticCurveTo(540,y+8,540+span/2+6,y+15);print.stroke()
    text(phrase,540,y,48,red,828,800)
    for (const d of [-1,1]){
      const x=540+d*(span/2+61)
      star(x,y,20,red);star(x+24*d,y-18,10,gold)
    }
    checks(height-54)
    return canvas
  }
  return {plan, resources, load, render, defaultLine}
})()
if (typeof module!=='undefined') module.exports=FriendsMenu
