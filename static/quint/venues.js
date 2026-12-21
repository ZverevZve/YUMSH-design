(() => {
  const tools = document.querySelector('#v-tools');
  const canvas = document.querySelector('#v-map');
  const cards = [...document.querySelectorAll('.v-card')];
  const filters = [...tools.querySelectorAll('[data-tour]')];
  const search = tools.querySelector('input');
  tools.hidden = false;
  const water = '#b6dcec';
  function layer(name, fill, stroke, width) {
    return new ol.layer.Vector({
      source: new ol.source.Vector({
        url: canvas.dataset.base + 'ne_50m_' + name + '.json',
        format: new ol.format.GeoJSON(),
        attributions: 'Natural Earth',
      }),
      style: new ol.style.Style({
        fill: fill ? new ol.style.Fill({color:fill}) : undefined,
        stroke: new ol.style.Stroke({color:stroke,width})
      })
    });
  }
  const view = new ol.View({center:ol.proj.fromLonLat([60,54]),zoom:3,minZoom:1,maxZoom:8});
  const map = new ol.Map({
    target: canvas, view,
    interactions: ol.interaction.defaults.defaults({mouseWheelZoom:false}),
    controls: ol.control.defaults.defaults({attributionOptions:{collapsible:false}}),
    layers: [
      layer('admin_0_countries','#f4f6ed','#9cb7b2',1),
      layer('rivers_lake_centerlines',null,'#a3d2eb',0.9),
      layer('lakes',water,water,0.6)
    ]
  });
  const markers = [];
  const popup = document.createElement('div');
  popup.className = 'v-popup';
  const info = new ol.Overlay({element:popup,positioning:'bottom-center',offset:[0,-16],
    autoPan:{margin:12,animation:{duration:180}}});
  map.addOverlay(info);
  map.on('singleclick', () => info.setPosition(undefined));
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Escape') info.setPosition(undefined);
  });
  function drawLabels() {
    const [w,h] = map.getSize();
    const pins = markers.map(m => ({m, pixel:map.getPixelFromCoordinate(m.getPosition())}));
    const boxes = pins.map(({pixel:[x,y]}) => [x-13,y-13,x+13,y+13]);
    for (const {m,pixel:[x,y]} of pins) {
      const label = m.getElement().firstChild;
      label.hidden = true;
      const width = label.textContent.length*8+10;
      for (const left of [false,true]) {
        const start = left ? x-14-width : x+14;
        if (start<0 || start+width>w || y<12 || y>h-18) continue;
        if (boxes.some(([l,t,r,b]) => start<r && start+width>l && y-11<b && y+11>t)) continue;
        label.classList.toggle('left',left);
        label.hidden = false;
        boxes.push([start,y-11,start+width,y+11]);
        break;
      }
    }
  }
  map.on('moveend',drawLabels);
  const normalize = s => s.toLowerCase().replaceAll('ё','е').trim();
  let tour = 'all';
  function render() {
    info.setPosition(undefined);
    markers.splice(0).forEach(m => map.removeOverlay(m));
    const query = normalize(search.value);
    const cities = new Map();
    let count = 0;
    for (const card of cards) {
      const data = card.dataset;
      card.hidden = (tour !== 'all' && data[tour] !== '1') || !normalize(card.textContent).includes(query);
      if (card.hidden) continue;
      count++;
      if (!cities.has(data.city)) cities.set(data.city, []);
      cities.get(data.city).push(card);
    }
    document.querySelector('#v-count').textContent = count ?
      'Городов: ' + cities.size + ' · Карточек: ' + count : 'Ничего не найдено. Измените запрос или выберите все туры.';
    const points = [];
    for (const [city, group] of cities) {
      const {lat, lon} = group[0].dataset;
      const point = ol.proj.fromLonLat([+lon,+lat]);
      points.push(point);
      const junior = group.some(c => c.dataset.junior === '1');
      const senior = group.some(c => c.dataset.senior === '1');
      const color = tour !== 'all' ? tour : junior && senior ? 'both' : junior ? 'junior' : 'senior';
      const content = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = city;
      content.append(heading);
      for (const card of group) {
        const link = document.createElement('a');
        link.href = '#' + card.id;
        link.textContent = card.querySelector('.v-grades').textContent + ' · ' + card.querySelector('.v-address').textContent;
        content.append(link);
      }
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'v-pin ' + color;
      pin.title = city;
      pin.setAttribute('aria-label',city);
      const label = document.createElement('span');
      label.className = 'v-city';
      label.textContent = city.split(',')[0];
      pin.append(label);
      pin.onclick = () => {
        popup.replaceChildren(content);
        info.setPosition(point);
      };
      const marker = new ol.Overlay({element:pin,position:point,positioning:'center-center'});
      markers.push(marker);
      map.addOverlay(marker);
    }
    if (points.length) view.fit(ol.extent.boundingExtent(points), {padding:[40,35,40,35],maxZoom:7});
    else { view.setCenter(ol.proj.fromLonLat([60,54])); view.setZoom(3); }
    map.once('postrender',drawLabels);
    map.render();
  }
  function select(key) {
    tour = key;
    filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.tour === key));
    render();
  }
  filters.forEach(b => b.onclick = () => select(b.dataset.tour));
  search.oninput = render;
  document.querySelector('#v-reset').onclick = () => { search.value = ''; select('all'); };
  render();
})();
