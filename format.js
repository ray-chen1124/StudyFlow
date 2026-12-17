const md=markdownit({html:false,breaks:true}).disable(['image','link','autolink'])
md.inline.ruler.before('escape','math',(s,silent)=>{
 const i=s.pos,start=s.src.slice(i,i+2)
 const open=['$$','\\(','\\['].includes(start)?start:start[0]==='$'?'$':''
 if(!open)return false
 const close=({'\\(':'\\)','\\[':'\\]'})[open]||open
 let end=s.src.indexOf(close,i+open.length)
 while(end>=0&&s.src[end-1]==='\\')end=s.src.indexOf(close,end+1)
 if(end<0||end>=s.posMax)return false
 if(!silent){
 const token=s.push('math','',0)
 token.content=s.src.slice(i+open.length,end).trim()
 token.blockMath=open==='$$'||open==='\\['
 }
 s.pos=end+close.length
 return true
})
md.renderer.rules.math=(tokens,i)=>{
 const t=tokens[i]
 try{return katex.renderToString(t.content,{displayMode:t.blockMath,trust:false,maxExpand:400,maxSize:12,strict:'ignore'})}
 catch{return '<code>'+md.utils.escapeHtml(t.content)+'</code>'}
}
function formatted(text){
 return '<div class="answer">'+md.render(text.replace(/\*\*([^*\n]+?) +\*\*/g,'**$1**'))+'</div>'
}
