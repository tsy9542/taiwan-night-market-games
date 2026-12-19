/* 今晚逛夜市 — steak */
"use strict";

/* 9 夜市牛排 */
FACTORIES.steak=function(){
  var order=pick([["三分熟",.36],["五分熟",.53],["七分熟",.69],["全熟",.83]]);
  var center=order[1],half=.085;
  var side=0,progress=0,dir=1,speed=0.42,scores=[],phase="cook",msg="第一面：進度到綠區翻面！";
  function hud(){setHud(["第 "+(side+1)+" 面 / 2",scores.length?"第一面 "+scores[0]+" 分":"兩面都煎好才高分"]);}
  hud();
  function zoneScore(p){
    var d=Math.max(0,Math.abs(p-center)-half);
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
        side=1;progress=0;dir=1;speed=0.56;center=order[1]-.1;half=.07;
        msg=(s>=44?"第一面完成！":s>=28?"第一面還行。":"第一面有點可惜。")+"第二面更快，盯緊綠區！";
        hud();
      }else{
        phase="done";
        var total=scores[0]+scores[1];
        msg="兩面完成！";
        finishGame(total,order[0]+" · 第一面 "+scores[0]+" 分・第二面 "+scores[1]+" 分");
      }
    },
    draw:function(c){
      bg(c,"#2e1a12","#4d2a18","#a0522d");
      txt(c,"點單 · "+order[0],W/2,40,21,"#ffd98a");
      /* 木桌 + 鐵板托盤 */
      c.fillStyle=linGrad(c,0,108,0,392,[[0,"#8a5a33"],[1,"#57351e"]]);
      rr(c,26,108,W-52,284,20);c.fill();
      ink(c,2.6,0.5);rr(c,26,108,W-52,284,20);c.stroke();
      c.strokeStyle="rgba(46,26,12,.45)";c.lineWidth=2;
      for(var wi3=1;wi3<5;wi3++){c.beginPath();c.moveTo(26+(W-52)*wi3/5,114);c.lineTo(26+(W-52)*wi3/5,386);c.stroke();}
      softShadow(c,W/2,368,158,20,0.5);
      c.fillStyle=linGrad(c,46,120,W-46,370,[[0,"#4a4a55"],[0.5,"#2b2b33"],[1,"#17171d"]]);
      rr(c,46,120,W-92,250,26);c.fill();
      ink(c,3,0.6);rr(c,46,120,W-92,250,26);c.stroke();
      c.strokeStyle="rgba(205,212,226,.5)";c.lineWidth=2.4;
      rr(c,58,132,W-116,226,20);c.stroke();
      /* 鐵板油光 */
      c.fillStyle="rgba(255,205,130,.16)";
      c.beginPath();c.ellipse(W/2-40,205,110,42,-0.2,0,7);c.fill();
      c.beginPath();c.ellipse(W/2+70,320,80,30,-0.15,0,7);c.fill();
      /* 牛排顏色隨進度 */
      var done=clamp(progress,0,1);
      var rC=Math.round(196-done*96),gC=Math.round(96-done*42),bC=Math.round(84-done*34);
      softShadow(c,W/2+6,318,116,16,0.45);
      var stg=c.createRadialGradient(W/2-44,205,24,W/2,245,132);
      stg.addColorStop(0,"rgb("+Math.min(255,rC+44)+","+Math.min(255,gC+30)+","+Math.min(255,bC+22)+")");
      stg.addColorStop(0.62,"rgb("+rC+","+gC+","+bC+")");
      stg.addColorStop(1,"rgb("+Math.max(0,rC-46)+","+Math.max(0,gC-28)+","+Math.max(0,bC-20)+")");
      c.fillStyle=stg;
      c.beginPath();c.ellipse(W/2,245,118,74,-0.12,0,7);c.fill();
      ink(c,3,0.55);
      c.beginPath();c.ellipse(W/2,245,118,74,-0.12,0,7);c.stroke();
      /* 脂肪紋理 */
      c.fillStyle="rgba(255,230,200,.62)";
      c.beginPath();c.ellipse(W/2-22,240,30,16,-0.12,0,7);c.fill();
      c.beginPath();c.ellipse(W/2+54,270,19,10,-0.2,0,7);c.fill();
      c.strokeStyle="rgba(255,238,214,.65)";c.lineWidth=3;c.lineCap="round";
      c.beginPath();c.moveTo(W/2-88,262);c.quadraticCurveTo(W/2-30,238,W/2+28,256);c.stroke();
      c.beginPath();c.moveTo(W/2-40,292);c.quadraticCurveTo(W/2+16,272,W/2+72,288);c.stroke();
      /* 烤痕 */
      c.strokeStyle="rgba(52,22,10,"+(0.35+done*0.45).toFixed(2)+")";c.lineWidth=6;
      for(var i=-2;i<=2;i++){
        c.beginPath();c.moveTo(W/2+i*38-26,198);c.lineTo(W/2+i*38+18,292);c.stroke();
      }
      /* 醬汁淋紋 */
      c.strokeStyle="rgba(96,40,18,.72)";c.lineWidth=3.6;c.lineCap="round";
      c.beginPath();
      for(var dxi=0;dxi<=16;dxi++)
        c.lineTo(W/2-84+dxi*10.5,240+Math.sin(dxi*1.15)*9);
      c.stroke();
      /* 荷包蛋 + 鐵板麵 + 蒸氣 + 醬料瓶 */
      c.fillStyle="#fffaf0";
      c.beginPath();c.ellipse(W-92,332,42,24,0.18,0,7);c.fill();
      ink(c,2,0.4);c.beginPath();c.ellipse(W-92,332,42,24,0.18,0,7);c.stroke();
      var yg2=c.createRadialGradient(W-98,326,4,W-92,330,19);
      yg2.addColorStop(0,"#ffe08a");yg2.addColorStop(1,"#f29b2e");
      c.fillStyle=yg2;ell(c,W-92,330,18,14);c.fill();
      c.fillStyle="rgba(255,255,255,.85)";ell(c,W-98,324,5,3.6);c.fill();
      c.fillStyle="#e8cf96";
      c.beginPath();c.ellipse(118,344,52,20,0,0,7);c.fill();
      ink(c,1.8,0.35);c.beginPath();c.ellipse(118,344,52,20,0,0,7);c.stroke();
      c.strokeStyle="#c9a75e";c.lineWidth=3;c.lineCap="round";
      for(var ni2=0;ni2<4;ni2++){
        c.beginPath();
        for(var nx2=0;nx2<=8;nx2++)
          c.lineTo(76+nx2*10.5,334+ni2*7+Math.sin(nx2*1.4+ni2)*2.6);
        c.stroke();
      }
      drawSteam(c,W/2,196,10,performance.now(),0.55,4);
      c.fillStyle=linGrad(c,W-58,150,W-34,216,[[0,"#f0564a"],[1,"#b92e26"]]);
      rr(c,W-58,162,24,54,8);c.fill();
      ink(c,2,0.5);rr(c,W-58,162,24,54,8);c.stroke();
      c.fillStyle="#fff3d6";c.fillRect(W-52,148,12,16);
      txt(c,"醬",W-46,190,15,"#fff3d6","center",900);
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
      c.fillStyle="#6bcb77";c.fillRect(bx0+bw*(center-half),by0+3,bw*half*2,24);
      c.fillStyle="#ffd166";c.fillRect(bx0+bw*(center-half-.08),by0+3,bw*.08,24);c.fillRect(bx0+bw*(center+half),by0+3,bw*.08,24);
      txt(c,"完美",bx0+bw*center,by0+16,13,"#173a1e");
      c.fillStyle="#fff7e8";rr(c,bx0+bw*progress-4,by0-7,8,44,4);c.fill();
      txt(c,"生",bx0+14,by0+52,13,"rgba(255,247,232,.7)");
      txt(c,"焦",bx0+bw-14,by0+52,13,"rgba(255,247,232,.7)");
      txt(c,msg,W/2,by0+86,15.5,"#ffe9bd");
    }
  };
};
