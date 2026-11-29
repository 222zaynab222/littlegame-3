// Small canvas drawing helpers shared by every scene and menu.
export function text(ctx,s,x,y,size=14,color='#f6e5b0',align='center',bold=false){ctx.font=`${bold?'bold ':''}${size}px monospace`;ctx.textAlign=align;ctx.fillStyle='#160e1c';ctx.fillText(s,x+2,y+2);ctx.fillStyle=color;ctx.fillText(s,x,y)}
export function panel(ctx,x,y,w,h,fill='#21152b',stroke='#9c6d82'){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2)}
export function card(ctx,x,y,w,h,active,title,sub){panel(ctx,x,y,w,h,active?'#4a284e':'#21152b',active?'#f1c86c':'#614665');text(ctx,title,x+w/2,y+30,16,active?'#ffe6a5':'#ad9aaf');text(ctx,sub,x+w/2,y+57,10,'#d6c6d1')}
