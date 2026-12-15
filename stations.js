(() => {
  if (document.querySelector('ryumka-stations')) return;
  const host = document.createElement('ryumka-stations');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
  :host{position:fixed;z-index:8;left:8.6vw;top:calc(50dvh - 4.85vw);width:35vw}
  nav{display:flex;background:linear-gradient(#774523,#241209 18%,#120805 84%,#653314);padding:.4vw;gap:.28vw;border:1px solid #d59250;border-radius:.65vw;box-shadow:0 2px 3px #170800}
  button{padding:0;font:bold clamp(11px,.87vw,22px) Georgia,serif;color:#431b08;text-shadow:0 1px #fff4bf;text-decoration:none;cursor:pointer;white-space:nowrap;display:grid;place-items:center;flex:1;background:linear-gradient(#fff1be,#ebbb76 18%,#f6ce92 68%,#b56a29);height:clamp(25px,1.92vw,50px);border:1px solid #97501c;border-radius:4px;box-shadow:inset 0 1px 2px #fffcda,0 3px #632d0d;box-sizing:border-box}
  button:hover{filter:brightness(1.12)}nav button:active{transform:translateY(2px)}:focus-visible{outline:3px solid white}
  :host > button{display:none}
  @media(max-width:1040px),(max-aspect-ratio:1){
    :host{left:10vw;top:calc(50dvh - 5vw);width:auto}
    :host > button{display:block;padding:0 12px;height:clamp(28px,4vw,38px);font-size:14px}
    nav{display:none}nav.open{display:grid;position:absolute;top:100%;left:0;width:min(78vw,340px);grid-template-columns:1fr 1fr;padding:7px;gap:6px;max-height:36dvh;overflow:auto}
    nav button{height:38px;font-size:14px}
  }
  </style><button type="button" aria-expanded="false" aria-controls="channels">Станции ▾</button><nav id="channels" aria-label="Радиостанции"></nav>`;
  const menu=root.querySelector('nav'), toggle=root.querySelector('button');
  function show(open){menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open))}
  toggle.onclick=()=>show(!menu.classList.contains('open'));
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))show(false)});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);toggle.focus()}});
  document.body.append(host);
  function populate(){
    const data = document.querySelector('main')?.dataset.channels;
    if(!data || menu.childElementCount) return;
    JSON.parse(data).forEach((name,index)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=name;
      button.onclick=()=>{
        show(false);
        window.dispatchEvent(new CustomEvent('ryumka-select',{detail:index}));
      };
      menu.append(button);
    });
  }
  window.addEventListener('ryumka-ready',populate,{once:true});
  populate();
})();
