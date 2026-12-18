/* Gambar roket (dipakai form, halaman hasil, dan game). col = {body, wing, nose} */
(function(){
/* rocket drawing (shared by preview and game) */
function body(c){c.beginPath();c.moveTo(0,-36);c.bezierCurveTo(15,-20,12,8,12,26);c.lineTo(-12,26);c.bezierCurveTo(-12,8,-15,-20,0,-36);c.closePath()}
function drawRocket(c,x,y,s,fl,hit,col){
  c.save();c.translate(x,y);c.scale(s,s);
  if(fl){var L=18+Math.random()*14,g=c.createLinearGradient(0,28,0,28+L*1.7);g.addColorStop(0,'#fff6c8');g.addColorStop(.35,'#ffb454');g.addColorStop(1,'rgba(255,93,108,0)');c.fillStyle=g;c.beginPath();c.moveTo(-6,28);c.quadraticCurveTo(0,28+L*2,6,28);c.fill()}
  c.fillStyle=col.wing;
  c.beginPath();c.moveTo(-11,4);c.lineTo(-27,33);c.lineTo(-11,27);c.fill();
  c.beginPath();c.moveTo(11,4);c.lineTo(27,33);c.lineTo(11,27);c.fill();
  c.fillStyle='#2b3350';c.beginPath();c.moveTo(-6,25);c.lineTo(-9,33);c.lineTo(9,33);c.lineTo(6,25);c.fill();
  body(c);c.fillStyle=hit?'#ff5d6c':col.body;c.fill();
  c.save();body(c);c.clip();c.fillStyle=hit?'#ff5d6c':col.nose;c.fillRect(-20,-40,40,22);c.fillStyle=col.wing;c.fillRect(-14,14,28,3);c.restore();
  var sh=c.createLinearGradient(-12,0,12,0);sh.addColorStop(0,'rgba(0,0,0,.28)');sh.addColorStop(.35,'rgba(255,255,255,.3)');sh.addColorStop(1,'rgba(0,0,0,.4)');
  body(c);c.fillStyle=sh;c.fill();
  c.fillStyle='#16224a';c.beginPath();c.arc(0,-5,5.5,0,7);c.fill();c.strokeStyle='#c9d3f0';c.lineWidth=1.8;c.stroke();
  c.fillStyle='rgba(130,190,255,.65)';c.beginPath();c.arc(-1.6,-6.6,2,0,7);c.fill();
  c.restore();
}


function preview(canvas,getColors){
  var c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  function frame(){
    var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05081a');g.addColorStop(1,'#101a3d');c.fillStyle=g;c.fillRect(0,0,w,h);
    drawRocket(c,w/2,h*.42,1.7,true,false,getColors());
  }
  frame();setInterval(frame,110);
}
window.RocketArt={draw:drawRocket,preview:preview};
window.drawRocket=drawRocket;
})();
