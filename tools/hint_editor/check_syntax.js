// Syntax check of every inline <script> in the built editor (node tools/hint_editor/check_syntax.js)
const fs=require('fs'),vm=require('vm');const t=fs.readFileSync(__dirname+'/xenogears-hint-editor.html','utf8');
const re=/<script>([\s\S]*?)<\/script>/g;let m,i=0,bad=0;
while((m=re.exec(t))){i++;try{new vm.Script(m[1],{filename:'script'+i})}catch(e){bad++;console.log('script '+i+': '+e.message);const ln=(e.stack.match(/script\d+:(\d+)/)||[])[1];if(ln)console.log('  line: '+m[1].split('\n')[ln-1].slice(0,200))}}
console.log(i+' scripts, '+bad+' with errors');process.exit(bad?1:0);
