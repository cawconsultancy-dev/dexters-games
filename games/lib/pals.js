/* The fruit and veg from the 3D studio as story characters: a picture of the real model, with arms, legs and a face drawn on top.
   Pals.draw(ctx, key, face, pose, size) paints one into a square; Pals.canvas(...) makes one that fills itself in as soon as its picture has loaded. */
(function(){
'use strict';
const D={
apple:["Apple","fruit",[[0.5,0.579,0.858]],0,0.003,0.997,[0.083,0.914],[[0.434,0.947],[0.566,0.947]],0],
greenapple:["Green apple","fruit",[[0.5,0.579,0.858]],0,0.003,0.997,[0.083,0.914],[[0.434,0.947],[0.566,0.947]],0],
pear:["Pear","fruit",[[0.5,0.724,0.567]],0,0.005,0.984,[0.211,0.784],[[0.434,0.932],[0.566,0.932]],0],
banana:["Banana","fruit",[[0.5,0.592,0.46]],0,0.221,0.773,[0.201,0.823],[[0.434,0.718],[0.566,0.721]],312],
quince:["Quince","fruit",[[0.5,0.675,0.657]],0,0.005,0.99,[0.167,0.833],[[0.434,0.94],[0.566,0.94]],0],
orange:["Orange","fruit",[[0.5,0.558,0.749]],0,0.005,0.977,[0.122,0.875],[[0.434,0.921],[0.566,0.924]],0],
satsuma:["Satsuma","fruit",[[0.5,0.567,0.801]],0,0,0.979,[0.055,0.938],[[0.434,0.927],[0.566,0.924]],0],
tangerine:["Tangerine","fruit",[[0.5,0.602,0.752]],0,0.003,0.979,[0.094,0.898],[[0.434,0.927],[0.566,0.924]],0],
grapefruit:["Grapefruit","fruit",[[0.5,0.442,0.886]],0,0.042,0.953,[0.034,0.961],[[0.434,0.898],[0.566,0.898]],0],
lemon:["Lemon","fruit",[[0.5,0.45,0.69]],0,0.023,0.974,[0.151,0.844],[[0.434,0.864],[0.566,0.864]],0],
lime:["Lime","fruit",[[0.5,0.444,0.81]],0,0.023,0.974,[0.089,0.909],[[0.434,0.882],[0.566,0.882]],0],
redgrapes:["Red grapes","fruit",[[0.5,0.488,0.56]],"#fff",0.013,0.974,[0.234,0.755],[[0.434,0.869],[0.566,0.911]],0],
greengrapes:["Green grapes","fruit",[[0.5,0.488,0.56]],0,0.013,0.974,[0.234,0.755],[[0.434,0.869],[0.566,0.911]],0],
peach:["Peach","fruit",[[0.5,0.585,0.739]],0,0.003,0.99,[0.12,0.862],[[0.434,0.937],[0.566,0.937]],0],
plum:["Plum","fruit",[[0.5,0.585,0.717]],"#fff",0.003,0.99,[0.117,0.865],[[0.434,0.937],[0.566,0.937]],0],
apricot:["Apricot","fruit",[[0.5,0.585,0.717]],0,0.003,0.99,[0.117,0.865],[[0.434,0.937],[0.566,0.937]],0],
cherries:["Cherries","fruit",[[0.313,0.741,0.337],[0.695,0.786,0.337]],0,0.031,0.977,[0.133,0.878],[[0.434,0.841],[0.566,0.88]],0],
strawberry:["Strawberry","berry",[[0.5,0.406,0.719]],0,0.021,0.974,[0.154,0.841],[[0.434,0.901],[0.566,0.903]],0],
raspberry:["Raspberry","berry",[[0.5,0.426,0.667]],0,0.018,0.979,[0.112,0.906],[[0.434,0.919],[0.566,0.921]],0],
blackberry:["Blackberry","berry",[[0.5,0.411,0.678]],"#fff",0.018,0.979,[0.107,0.896],[[0.434,0.919],[0.566,0.921]],0],
blueberry:["Blueberry","berry",[[0.5,0.503,0.883]],"#fff",0.039,0.953,[0.047,0.951],[[0.434,0.898],[0.566,0.898]],0],
gooseberry:["Gooseberry","berry",[[0.5,0.446,0.665]],0,0.021,0.974,[0.182,0.815],[[0.434,0.791],[0.566,0.791]],0],
blackcurrants:["Blackcurrants","berry",[[0.395,0.327,0.23],[0.597,0.39,0.219]],"#fff",0.026,0.979,[0.302,0.674],[[0.434,0.927],[0.566,0.877]],0],
redcurrants:["Redcurrants","berry",[[0.395,0.327,0.23],[0.597,0.39,0.219]],0,0.026,0.979,[0.302,0.674],[[0.434,0.927],[0.566,0.877]],0],
cranberry:["Cranberry","berry",[[0.5,0.459,0.819]],0,0.023,0.977,[0.089,0.909],[[0.434,0.921],[0.566,0.921]],0],
watermelon:["Watermelon","tropical",[[0.5,0.516,0.786]],"#0f2a14",0.023,0.979,[0.047,0.951],[[0.434,0.924],[0.566,0.924]],0],
cantaloupe:["Cantaloupe melon","tropical",[[0.5,0.471,0.817]],0,0.026,0.969,[0.029,0.969],[[0.434,0.914],[0.566,0.916]],0],
honeydew:["Honeydew melon","tropical",[[0.5,0.476,0.794]],0,0.018,0.977,[0.091,0.906],[[0.434,0.921],[0.566,0.921]],0],
pineapple:["Pineapple","tropical",[[0.5,0.682,0.56]],0,0.008,0.992,[0.268,0.729],[[0.434,0.94],[0.566,0.937]],0],
mango:["Mango","tropical",[[0.5,0.515,0.743]],0,0.018,0.977,[0.125,0.911],[[0.434,0.903],[0.566,0.927]],0],
kiwi:["Kiwi","tropical",[[0.5,0.457,0.774]],0,0.021,0.977,[0.102,0.896],[[0.434,0.921],[0.566,0.921]],0],
coconut:["Coconut","tropical",[[0.5,0.469,0.856]],"#fff",0.023,0.982,[0.039,0.956],[[0.434,0.919],[0.566,0.919]],0],
papaya:["Papaya","tropical",[[0.5,0.609,0.605]],0,0.018,0.984,[0.201,0.797],[[0.434,0.932],[0.566,0.932]],0],
passion:["Passion fruit","tropical",[[0.5,0.491,0.786]],"#fff",0.018,0.977,[0.073,0.919],[[0.434,0.914],[0.566,0.916]],0],
dragonfruit:["Dragon fruit","tropical",[[0.5,0.596,0.562]],0,0.018,0.977,[0.188,0.81],[[0.434,0.916],[0.566,0.919]],0],
starfruit:["Star fruit","tropical",[[0.5,0.481,0.56]],0,0.018,0.974,[0.12,0.875],[[0.434,0.914],[0.566,0.914]],0],
lychee:["Lychee","tropical",[[0.5,0.493,0.755]],0,0.018,0.979,[0.112,0.885],[[0.434,0.898],[0.566,0.901]],0],
rambutan:["Rambutan","tropical",[[0.5,0.444,0.58]],0,0.021,0.979,[0.06,0.893],[[0.434,0.869],[0.566,0.92]],0],
pomegranate:["Pomegranate","tropical",[[0.5,0.555,0.753]],0,0.021,0.979,[0.094,0.904],[[0.434,0.921],[0.566,0.924]],0],
date:["Date","tropical",[[0.5,0.5,0.572]],"#fff",0.018,0.977,[0.234,0.766],[[0.434,0.911],[0.566,0.914]],0],
jujube:["Jujube","tropical",[[0.5,0.529,0.691]],"#fff",0.021,0.977,[0.161,0.836],[[0.434,0.919],[0.566,0.919]],0],
persimmon:["Persimmon","tropical",[[0.5,0.542,0.841]],0,0.099,0.906,[0.055,0.943],[[0.434,0.854],[0.566,0.856]],0],
guava:["Guava","tropical",[[0.5,0.592,0.616]],0,0.008,0.982,[0.18,0.818],[[0.434,0.885],[0.566,0.885]],0],
durian:["Durian","tropical",[[0.5,0.453,0.602]],0,0.021,0.979,[0.104,0.875],[[0.434,0.906],[0.566,0.89]],0],
jackfruit:["Jackfruit","tropical",[[0.5,0.509,0.56]],0,0.021,0.977,[0.203,0.81],[[0.434,0.901],[0.566,0.903]],0],
fig:["Fig","tropical",[[0.5,0.598,0.784]],"#fff",0.018,0.99,[0.096,0.898],[[0.434,0.94],[0.566,0.94]],0],
physalis:["Physalis","tropical",[[0.5,0.634,0.587]],0,0.021,0.977,[0.201,0.797],[[0.434,0.919],[0.566,0.919]],0],
carrot:["Carrot","root",[[0.5,0.423,0.5]],0,0,0.974,[0.38,0.617],[[0.434,0.669],[0.566,0.669]],0],
purplecarrot:["Purple carrot","root",[[0.5,0.423,0.5]],"#fff",0,0.974,[0.38,0.617],[[0.434,0.669],[0.566,0.669]],0],
parsnip:["Parsnip","root",[[0.5,0.42,0.56]],0,0,0.974,[0.359,0.638],[[0.434,0.729],[0.566,0.729]],0],
potato:["Potato","root",[[0.5,0.447,0.802]],0,0.021,0.982,[0.06,0.964],[[0.434,0.916],[0.566,0.929]],0],
sweetpotato:["Sweet potato","root",[[0.5,0.484,0.56]],0,0.021,0.977,[0.258,0.732],[[0.434,0.856],[0.566,0.927]],0],
beetroot:["Beetroot","root",[[0.5,0.536,0.56]],"#fff",0,0.969,[0.234,0.76],[[0.434,0.755],[0.566,0.755]],0],
radish:["Radish","root",[[0.5,0.529,0.56]],0,0,0.969,[0.232,0.763],[[0.434,0.755],[0.566,0.755]],0],
turnip:["Turnip","root",[[0.5,0.55,0.56]],0,0,0.969,[0.242,0.755],[[0.434,0.755],[0.566,0.755]],0],
swede:["Swede","root",[[0.5,0.511,0.567]],0,0,0.969,[0.216,0.781],[[0.434,0.747],[0.566,0.747]],0],
onion:["Onion","root",[[0.5,0.523,0.755]],0,0.023,0.984,[0.128,0.87],[[0.434,0.964],[0.566,0.964]],0],
redonion:["Red onion","root",[[0.5,0.523,0.755]],"#fff",0.023,0.984,[0.128,0.87],[[0.434,0.964],[0.566,0.964]],0],
garlic:["Garlic","root",[[0.5,0.607,0.674]],0,0.018,0.982,[0.128,0.87],[[0.434,0.921],[0.566,0.921]],0],
ginger:["Ginger","root",[[0.492,0.595,0.56]],0,0.203,0.792,[0.089,0.958],[[0.434,0.726],[0.566,0.726]],0],
celeriac:["Celeriac","root",[[0.5,0.505,0.617]],0,0.003,0.997,[0.151,0.852],[[0.434,0.94],[0.566,0.833]],0],
broccoli:["Broccoli","green",[[0.5,0.702,0.56]],"#123a18",0.018,0.987,[0.359,0.638],[[0.434,0.934],[0.566,0.934]],312],
cauliflower:["Cauliflower","green",[[0.5,0.431,0.665]],0,0.026,0.966,[0.021,0.951],[[0.434,0.911],[0.566,0.914]],0],
romanesco:["Romanesco","green",[[0.5,0.52,0.574]],0,0.081,0.932,[0.091,0.914],[[0.434,0.88],[0.566,0.88]],0],
cabbage:["Cabbage","green",[[0.5,0.42,0.753]],0,0.068,0.93,[0.023,0.977],[[0.434,0.872],[0.566,0.869]],0],
redcabbage:["Red cabbage","green",[[0.5,0.42,0.753]],0,0.068,0.93,[0.023,0.977],[[0.434,0.872],[0.566,0.869]],0],
sprout:["Brussels sprout","green",[[0.5,0.42,0.753]],0,0.068,0.93,[0.023,0.977],[[0.434,0.872],[0.566,0.869]],0],
lettuce:["Lettuce","green",[[0.5,0.256,0.811]],0,0.104,0.901,[0.029,0.953],[[0.434,0.841],[0.566,0.838]],0],
spinach:["Spinach","green",[[0.5,0.397,0.56]],0,0.148,0.859,[0.031,0.964],[[0.434,0.614],[0.566,0.611]],0],
celery:["Celery","green",[[0.5,0.616,0.56]],0,0,0.995,[0.286,0.695],[[0.434,0.942],[0.566,0.932]],0],
asparagus:["Asparagus","green",[[0.5,0.474,0.4]],0,0.018,0.977,[0.315,0.682],[[0.434,0.921],[0.566,0.906]],0],
artichoke:["Artichoke","green",[[0.5,0.347,0.56]],0,0.013,0.982,[0.167,0.831],[[0.434,0.887],[0.566,0.887]],0],
leek:["Leek","green",[[0.5,0.628,0.375]],0,0.023,0.984,[0.406,0.591],[[0.434,0.956],[0.566,0.959]],0],
springonion:["Spring onion","green",[[0.5,0.788,0.56]],0,0.01,0.984,[0.294,0.695],[[0.434,0.812],[0.566,0.809]],0],
pakchoi:["Pak choi","green",[[0.5,0.636,0.56]],0,0.005,0.943,[0.336,0.659],[[0.434,0.882],[0.566,0.885]],56],
rhubarb:["Rhubarb","green",[[0.5,0.703,0.56]],0,0.039,0.979,[0.323,0.674],[[0.434,0.924],[0.566,0.924]],56],
peas:["Peas in a pod","pod",[[0.319,0.437,0.154],[0.5,0.468,0.17],[0.681,0.437,0.154]],0,0.289,0.703,[0.104,0.893],[[0.434,0.645],[0.566,0.648]],0],
greenbean:["Green beans","pod",[[0.508,0.538,0.36]],0,0.18,0.807,[0.203,0.971],[[0.434,0.752],[0.566,0.755]],16],
broadbean:["Broad bean","pod",[[0.5,0.545,0.56]],0,0.32,0.68,[0.214,0.784],[[0.434,0.611],[0.566,0.611]],128],
sweetcorn:["Sweetcorn","pod",[[0.5,0.416,0.56]],0,0.021,0.982,[0.26,0.74],[[0.434,0.828],[0.566,0.83]],0],
mushroom:["Mushroom","pod",[[0.5,0.676,0.56]],0,0.06,0.945,[0.326,0.674],[[0.434,0.893],[0.566,0.893]],312],
okra:["Okra","pod",[[0.5,0.515,0.469]],0,0.023,0.977,[0.38,0.62],[[0.434,0.822],[0.566,0.822]],0],
tomato:["Tomato","secret",[[0.5,0.51,0.849]],0,0.052,0.951,[0.042,0.956],[[0.434,0.895],[0.566,0.895]],0],
cherrytomato:["Cherry tomato","secret",[[0.5,0.539,0.75]],0,0.021,0.979,[0.094,0.904],[[0.434,0.924],[0.566,0.924]],0],
cucumber:["Cucumber","secret",[[0.5,0.485,0.439]],"#fff",0.357,0.641,[0.042,0.951],[[0.434,0.588],[0.566,0.588]],0],
courgette:["Courgette","secret",[[0.515,0.489,0.439]],"#fff",0.375,0.622,[0.208,0.875],[[0.434,0.565],[0.566,0.57]],0],
aubergine:["Aubergine","secret",[[0.5,0.66,0.56]],"#fff",0.018,0.982,[0.211,0.786],[[0.434,0.927],[0.566,0.927]],0],
redpepper:["Red pepper","secret",[[0.5,0.52,0.667]],0,0.018,0.99,[0.161,0.802],[[0.434,0.916],[0.566,0.937]],0],
yellowpepper:["Yellow pepper","secret",[[0.5,0.52,0.667]],0,0.018,0.99,[0.161,0.802],[[0.434,0.916],[0.566,0.937]],0],
greenpepper:["Green pepper","secret",[[0.5,0.52,0.667]],"#0f2a14",0.018,0.99,[0.161,0.802],[[0.434,0.916],[0.566,0.937]],0],
chilli:["Chilli","secret",[[0.345,0.593,0.48]],0,0.255,0.742,[0.198,0.896],[[0.434,0.671],[0.566,0.69]],16],
pumpkin:["Pumpkin","secret",[[0.5,0.567,0.763]],0,0.091,0.93,[0.039,0.958],[[0.434,0.88],[0.566,0.88]],0],
butternut:["Butternut squash","secret",[[0.5,0.685,0.578]],0,0.016,0.987,[0.198,0.797],[[0.434,0.934],[0.566,0.934]],0],
avocado:["Avocado","secret",[[0.5,0.601,0.711]],"#fff",0.023,0.99,[0.125,0.872],[[0.434,0.937],[0.566,0.937]],0],
olive:["Olive","secret",[[0.5,0.482,0.738]],0,0.021,0.977,[0.13,0.867],[[0.434,0.919],[0.566,0.921]],0],
basket:["Basket","extra",[[0.5,0.677,0.562]],0,0.07,0.956,[0.128,0.87],[[0.434,0.906],[0.566,0.906]],0],
pot:["Flower pot","extra",[[0.5,0.631,0.56]],0,0.023,0.995,[0.203,0.794],[[0.434,0.942],[0.566,0.942]],0],
can:["Watering can","extra",[[0.5,0.543,0.56]],0,0.258,0.763,[0.216,0.755],[[0.434,0.71],[0.566,0.71]],40],
worm:["Wiggly worm","extra",[[0.713,0.288,0.258]],0,0.214,0.784,[0.643,0.771],[[0.434,0.723],[0.566,0.713]],0]
};
const FACES=[['😀','Happy'],['😆','Laughing'],['😮','Surprised'],['😢','Sad'],['😭','Crying'],['😠','Cross'],['😨','Scared'],['😴','Asleep']];
const POSES=[['🧍','Standing'],['👋','Waving'],['🙌','Cheering'],['🏃','Running'],['💃','Dancing'],['🍎','No arms']];
const IM={},GOT={},SHOE=['#e23b4e','#2f74e8','#ff8c42','#23a347','#7a4fd0','#ffbf1f'];
const hash=t=>{let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;return h;};
const load=k=>IM[k]||(IM[k]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>{GOT[k]=i;ok(i);};i.onerror=()=>{delete IM[k];no(new Error(k));};i.src='../img/veg/'+k+'.webp';}));
function face(c,r,m,ink){const ey=-.12*r,ex=.3*r,er=.15*r,lw=.055*r;c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=ink;c.lineWidth=lw;
 c.fillStyle='rgba(255,110,150,.35)';[-1,1].forEach(s=>{c.beginPath();c.ellipse(s*.52*r,.12*r,.12*r,.08*r,0,0,7);c.fill();});
 const line=()=>{if(ink==='#ffffff'){c.strokeStyle='rgba(40,10,60,.6)';c.lineWidth=lw*2;c.stroke();}c.strokeStyle=ink;c.lineWidth=lw;c.stroke();},arc=(x,y,R,a,b)=>{c.beginPath();c.arc(x,y,R,a*Math.PI,b*Math.PI);line();},big=m===2||m===6?1.22:1;
 [-1,1].forEach(s=>{const x=s*ex;
  if(m===1){arc(x,ey+er*.45,er*.8,1.12,1.88);return;}
  if(m===7){arc(x,ey-er*.2,er*.8,.12,.88);return;}
  const E=er*big;c.fillStyle='#fff';c.beginPath();c.ellipse(x,ey,E,E*1.18,0,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=r*.02;c.stroke();
  const px=m===6?0:E*.15,py=m===3||m===4?E*.45:m===2||m===6?0:E*.2,pr=er*(m===6?.36:.6);c.fillStyle='#1d1430';c.beginPath();c.arc(x+px,ey+py,pr,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+px+pr*.35,ey+py-pr*.4,pr*.36,0,7);c.fill();
  /* eyebrows say the most when he is cross, sad or scared */
  if(m>2&&m<7){c.beginPath();c.moveTo(x-s*er*1.05,ey+er*(m===5?-.95:-2));c.lineTo(x+s*er*1.05,ey+er*(m===5?-1.75:-1.4));line();}
  if(m===4){c.fillStyle='#5cc3ff';c.strokeStyle='#fff';c.lineWidth=r*.018;c.beginPath();c.moveTo(x+s*er*.35,ey+er*1.1);c.quadraticCurveTo(x+s*er*1.25,ey+er*2.7,x+s*er*.35,ey+er*2.9);c.quadraticCurveTo(x-s*er*.5,ey+er*2.7,x+s*er*.35,ey+er*1.1);c.fill();c.stroke();}
 });
 const my=.2*r,mr=.2*r,open=(rx,ry,y,tongue)=>{c.fillStyle='#5a1a2e';c.beginPath();c.ellipse(0,y,rx,ry,0,0,7);c.fill();if(ink==='#ffffff'){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=r*.02;c.stroke();}if(tongue){c.save();c.clip();c.fillStyle='#ff7aa0';c.beginPath();c.ellipse(0,y+ry,rx*.8,ry*.6,0,0,7);c.fill();c.restore();}};
 if(m===0)arc(0,my-.06*r,mr,.18,.82);
 else if(m===1){c.fillStyle='#5a1a2e';c.beginPath();c.arc(0,my-.05*r,mr*1.2,.03*Math.PI,.97*Math.PI);c.closePath();c.fill();if(ink==='#ffffff'){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=r*.02;c.stroke();}c.save();c.clip();c.fillStyle='#ff7aa0';c.beginPath();c.arc(0,my+mr*1.1,mr*.7,0,7);c.fill();c.restore();}
 else if(m===2)open(.09*r,.12*r,my+.06*r);
 else if(m===3)arc(0,my+.2*r,mr*.85,1.2,1.8);
 else if(m===4)open(.13*r,.1*r,my+.09*r,1);
 else if(m===5)arc(0,my+.19*r,mr*.75,1.2,1.8);
 else if(m===6){c.beginPath();c.moveTo(-.17*r,my+.08*r);for(let i=1;i<=6;i++)c.lineTo((-.17+.34*i/6)*r,my+(i%2?.02:.09)*r);line();}
 else open(.05*r,.05*r,my+.05*r);
 c.restore();}
/* where each hand and foot goes, measured from the shoulder or the middle of the feet; u is up */
const ARMS=[[[-.09,.13],[.09,.13]],[[-.09,.13],[.11,-.19]],[[-.1,-.19],[.1,-.19]],[[-.13,.02],[.12,-.07]],[[-.13,-.13],[.12,.09]]];
const LEGS=[[[-.09,0],[.09,0]],[[-.09,0],[.09,0]],[[-.15,-.05],[.15,-.05]],[[-.17,-.06],[.15,0]],[[-.07,0],[.18,-.07]]];
const TILT=[0,0,0,.1,-.08],UP=[0,0,.05,.02,.01];
function draw(c,k,m,p,S,im){const d=D[k];if(!d)return;m=FACES[m]?m:0;p=POSES[p]?p:0;const limbs=p<5,K=limbs?.68:.94,bx=(1-K)/2,by=(limbs?.83-(UP[p]||0):.5+K*(d[5]-d[4])/2)-d[5]*K,X=v=>bx+v*K,Y=v=>by+v*K;
 c.save();c.scale(S,S);c.lineCap=c.lineJoin='round';
 const tilt=f=>{if(!limbs||!TILT[p])return f();c.save();c.translate(.5,.8);c.rotate(TILT[p]);c.translate(-.5,-.8);f();c.restore();};
 const line=(a,b,q)=>{[['rgba(255,255,255,.85)',.042],['#4a2a6b',.026]].forEach(([s,w])=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...q,...b);c.stroke();});};
 const col=SHOE[hash(k)%SHOE.length];
 if(limbs){LEGS[p].forEach((f,i)=>{const s=i?1:-1,a=[X(d[7][i][0]),Y(d[7][i][1])],b=[.5+f[0],.945+f[1]];line(a,b,[.5+s*.075,(a[1]+b[1])/2+.05]);
   c.save();c.translate(b[0],b[1]);if(p===3&&!i)c.rotate(.7);if(p===2)c.rotate(s*-.35);if(p===4&&i)c.rotate(-.4);c.fillStyle=col;c.strokeStyle='#fff';c.lineWidth=.009;c.beginPath();c.ellipse((p===3?1:s)*.02,.012,.052,.03,0,0,7);c.fill();c.stroke();c.restore();});}
 const arms=front=>ARMS[p].forEach((h,i)=>{/* a hand that would be lost behind the body goes in front of it */if(!!(d[8]>>(p*2+i)&1)!==front)return;const s=i?1:-1,a=[X(d[6][i])-s*.035,Y(d[2][0][1])+.02],b=[Math.max(TILT[p]?.1:.05,Math.min(TILT[p]?.9:.95,a[0]+s*.035+h[0])),Math.max(.05,a[1]+h[1])];line(a,b,[a[0]+s*.09,(a[1]+b[1])/2+(h[1]<0?.05:-.02)]);c.fillStyle='#fff';c.strokeStyle='#4a2a6b';c.lineWidth=.009;c.beginPath();c.arc(b[0],b[1],.031,0,7);c.fill();c.stroke();});
 tilt(()=>{if(limbs)arms(false);c.drawImage(im,bx,by,K,K);if(limbs)arms(true);d[2].forEach(f=>{c.save();c.translate(X(f[0]),Y(f[1]));face(c,f[2]*K*.4,m,d[3]==='#fff'?'#ffffff':d[3]||'#2a1630');c.restore();});});
 c.restore();}
const later=(f,n)=>new Promise((ok,no)=>setTimeout(()=>f().then(ok,no),n));
function canvas(k,m,p,size){const c=document.createElement('canvas');c.width=c.height=size;c.className='pal';paint(c,k,m,p);return c;}
function paint(c,k,m,p){const n=c._n=(c._n||0)+1;return load(k).catch(()=>later(()=>load(k),1500)).catch(()=>later(()=>load(k),5000)).then(im=>{if(c._n!==n)return;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.width);x.imageSmoothingQuality='high';draw(x,k,m,p,c.width,im);},()=>{});}
const list=f=>Object.keys(D).filter(k=>f.includes(D[k][1]));
window.Pals={now:k=>GOT[k]||null,D,FACES,POSES,load,draw,canvas,paint,has:k=>!!D[k],name:k=>D[k]?D[k][0]:'',fruit:list(['fruit','berry','tropical','secret']),veg:list(['root','green','pod','secret','extra'])};
})();
