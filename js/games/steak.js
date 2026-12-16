/* 今晚逛夜市 — 夜市牛排（factory：update / draw / down / up / move） */
"use strict";

/* 9 夜市牛排 */
FACTORIES.steak=function(){
  var side=0,progress=0,dir=1,speed=0.42,scores=[],phase="cook",msg="第一面：進度到綠區翻面！";
  function hud(){setHud(["第 "+(side+1)+" 面 / 2",scores.length?"第一面 "+scores[0]+" 分":"兩面都煎好才高分"]);}
  hud();
  function zoneScore(p){
    if(p>=0.62&&p<=0.78)return 50;
    var d=p<0.62?0.62-p:p-0.78;
    return Math.max(4,Math.round(50-d*170));
  }
  return {
    update:function(dt){
      if(phase!=="cook")return;
      progress+=dir*speed*dt;
      if(progress>1){progress=1;dir=-1;}
      if(progress<0){progress=0;dir=1;}
    },
    down:function(){
      if(phase!=="cook")return;
      var s=zoneScore(progress);
      scores.push(s);
      sfx(s>=44?"good":(s>=28?"pop":"bad"));
      if(side===0){
        side=1;progress=0;dir=1;speed=0.56;
        msg=(s>=44?"第一面完美！":s>=28?"第一面還行。":"第一面有點可惜。")+"第二面更快，盯緊綠區！";
        hud();
      }else{
        phase="done";
        var total=scores[0]+scores[1];
        msg="兩面完成！";
        finishGame(total,"第一面 "+scores[0]+" 分・第二面 "+scores[1]+" 分");
      }
    },
    draw:function(c){
      bg(c,"#2e1a12","#4d2a18");
      txt(c,"夜市牛排",W/2,40,21,"#ffd98a");
      /* 鐵板 */
      c.fillStyle="#2b2b33";rr(c,46,120,W-92,250,26);c.fill();
      c.strokeStyle="#55555f";c.lineWidth=3;rr(c,46,120,W-92,250,26);c.stroke();
      /* 牛排顏色隨進度 */
      var done=clamp(progress,0,1);
      var rC=Math.round(196-done*96),gC=Math.round(96-done*42),bC=Math.round(84-done*34);
      c.fillStyle="rgb("+rC+","+gC+","+bC+")";
      c.beginPath();c.ellipse(W/2,245,118,74,-0.12,0,7);c.fill();
      c.fillStyle="rgba(255,230,200,.75)";
      c.beginPath();c.ellipse(W/2-18,238,42,24,-0.12,0,7);c.fill();
      c.strokeStyle="rgba(60,25,10,.6)";c.lineWidth=5;
      for(var i=-2;i<=2;i++){
        c.beginPath();c.moveTo(W/2+i*38-26,196);c.lineTo(W/2+i*38+18,294);c.stroke();
      }
      /* 滋滋聲泡泡 */
      c.fillStyle="rgba(255,220,160,.8)";
      for(var j=0;j<10;j++){
        var bx=W/2+Math.sin(j*2.7+performance.now()/300)*96;
        var by=245+Math.cos(j*3.4+performance.now()/260)*52;
        c.beginPath();c.arc(bx,by,3+((j*7)%4),0,7);c.fill();
      }
      txt(c,side===0?"第一面":"第二面",W/2,104,16,"#ffe9bd");
      /* 進度條 */
      var bx0=40,bw=W-80,by0=420;
      c.fillStyle="rgba(0,0,0,.45)";rr(c,bx0,by0,bw,30,10);c.fill();
      c.fillStyle="#6bcb77";c.fillRect(bx0+bw*0.62,by0+3,bw*0.16,24);
      c.fillStyle="#ffd166";c.fillRect(bx0+bw*0.5,by0+3,bw*0.12,24);c.fillRect(bx0+bw*0.78,by0+3,bw*0.1,24);
      txt(c,"完美",bx0+bw*0.7,by0+16,13,"#173a1e");
      c.fillStyle="#fff7e8";rr(c,bx0+bw*progress-4,by0-7,8,44,4);c.fill();
      txt(c,"生",bx0+14,by0+52,13,"rgba(255,247,232,.7)");
      txt(c,"焦",bx0+bw-14,by0+52,13,"rgba(255,247,232,.7)");
      txt(c,msg,W/2,by0+86,15.5,"#ffe9bd");
    }
  };
};
