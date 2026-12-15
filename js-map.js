// Map state is part of the existing save. No extra canvas or texture atlas.
const WitchMap = (()=>{
  const key=(area,n)=>`${area}:${n}`;
  const symbols={red:'●',gold:'◆',blue:'▲',green:'✚'};
  const colors={red:'#ef8a82',gold:'#e8ce83',blue:'#8dc8ed',green:'#93d5a1'};
  function init(save){save.mapVisited ||= {};save.mapPins ||= {};visit(save);}
  function visit(save){save.mapVisited ||= {};save.mapVisited[key(save.currentArea,save.currentRoom)]=true;}
  function setPin(save,area,n,pin){const k=key(area,n);if(!save.mapVisited?.[k])return false;save.mapPins ||= {};if(symbols[pin])save.mapPins[k]=pin;else delete save.mapPins[k];return true;}
  function render(save,onChange){
    const root=document.getElementById('map-regions');root.replaceChildren();
    const total=WitchWorld.AREAS.reduce((v,a)=>v+a.roomCount,0);
    document.getElementById('map-progress').textContent=`${Object.keys(save.mapVisited).length} / ${total} ${WitchI18n.t("salas visitadas")}`;
    let selected=null;
    const updateSelection=()=>{document.getElementById('map-selected').textContent=selected?`${WitchI18n.t(WitchWorld.getAreaById(selected.area).name)} • ${WitchI18n.t("Sala")} ${selected.n}`:WitchI18n.t('Selecione uma sala visitada');document.querySelectorAll('[data-map-pin]').forEach(b=>b.disabled=!selected);};
    updateSelection();
    for(const area of WitchWorld.AREAS){
      const section=document.createElement('section');section.className='map-region';
      const heading=document.createElement('h3');heading.textContent=area.isSecretArea&&!Object.keys(save.mapVisited).some(k=>k.startsWith(area.id+':'))?WitchI18n.t('Área desconhecida'):WitchI18n.t(area.name);section.append(heading);
      const grid=document.createElement('div');grid.className='map-grid';section.append(grid);
      for(let n=1;n<=area.roomCount;n++){
        const k=key(area.id,n),visited=!!save.mapVisited[k],here=save.currentArea===area.id&&save.currentRoom===n;
        const cell=document.createElement('div');cell.className='map-cell';const {x,y}=WitchWorld.coordinates(n);cell.style.gridColumn=x+1;cell.style.gridRow=y+1;
        const exits=WitchWorld.exits(area.id,n);for(const d of ['right','down'])if(exits[d]?.areaId===area.id){const link=document.createElement('i');link.className='map-link '+d;cell.append(link);}
        const room=document.createElement(visited?'button':'div');room.className='map-room'+(visited?' visited':'')+(here?' current':'');room.dataset.room=k;
        room.setAttribute('aria-label',visited?`${WitchI18n.t('Sala')} ${n}${here?', '+WitchI18n.t('atual'):''}`:WitchI18n.t('Sala inexplorada'));
        if(visited){room.type='button';room.textContent=here?'◎':String(n);const marker=document.createElement('span');marker.className='map-pin';const pin=save.mapPins[k];if(symbols[pin]){marker.textContent=symbols[pin];marker.style.color=colors[pin];}room.append(marker);room.addEventListener('click',()=>{root.querySelector('.selected')?.classList.remove('selected');room.classList.add('selected');selected={area:area.id,n,marker};updateSelection();});}
        cell.append(room);grid.append(cell);
      }
      root.append(section);
    }
    document.querySelectorAll('[data-map-pin]').forEach(b=>b.onclick=()=>{if(!selected)return;const pin=b.dataset.mapPin;if(setPin(save,selected.area,selected.n,pin)){selected.marker.textContent=symbols[pin]||'';selected.marker.style.color=colors[pin]||'';onChange();}});
  }
  return {init,visit,setPin,render};
})();
