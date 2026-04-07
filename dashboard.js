// ══════════════════════════════════════════════════════════
// § 1  CONSTANTS
// ══════════════════════════════════════════════════════════
const CSV_URL = 'HW_III.csv';
const SCHEMA  = 'https://vega.github.io/schema/vega-lite/v5.json';
const ITEMS       = ['Pencil','Binder','Pen','Desk','Pen Set'];
const ITEM_COLORS = ['#4ecdc4','#f6a623','#a78bfa','#ec6fa3','#5b9cf6'];
const ITEM_MAP    = Object.fromEntries(ITEMS.map((it,i)=>[it,ITEM_COLORS[i]]));
const REGION_DOMAIN = ['East','Central','West'];

const AXIS = {
  gridColor:'#2c456f', gridOpacity:0.45, domainColor:'#33517f', tickColor:'#33517f',
  labelColor:'#bccce8', titleColor:'#dce8fc', labelFont:'Inter', titleFont:'Inter',
  labelFontSize:11, titleFontSize:11
};
const LEG = {
  labelColor:'#d8e6ff', titleColor:'#a9bcde', labelFont:'Inter', titleFont:'Inter',
  labelFontSize:11, titleFontSize:11, symbolSize:88
};
const VG_CFG = {
  background:'transparent',
  view:{stroke:'transparent', fill:'transparent'},
  axis:AXIS, legend:LEG,
  title:{color:'#e6efff', font:'Manrope', fontSize:13, fontWeight:700}
};
const EMBED_OPT = {actions:false, renderer:'canvas', config:VG_CFG};

// ══════════════════════════════════════════════════════════
// § 2  DATA LOADING
// ══════════════════════════════════════════════════════════
function parseCSVLine(line) {
  const fields = []; let current = '', inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQuotes = !inQuotes; }
    else if (ch === ',' && !inQuotes) { fields.push(current); current = ''; }
    else { current += ch; }
  }
  fields.push(current);
  return fields.map(f => f.trim());
}
function parseNum(s) {
  if (!s) return 0;
  return parseFloat(s.replace(/,/g,'').replace(/\s/g,'').replace(/\t/g,'')) || 0;
}
function parseDate(s) {
  if (!s) return null;
  const parts = s.split('/');
  if (parts.length === 3) {
    let y = parseInt(parts[2]); if (y < 100) y += 2000;
    return `${y}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`;
  }
  return s;
}
function parseCSV(text) {
  const lines = text.trim().replace(/\r/g,'').split('\n');
  const headers = parseCSVLine(lines[0]);
  const cleanHeaders = headers.map(h => h.replace(/\s+/g,'')).filter(h => h.length > 0);
  return lines.slice(1).map(line => {
    if (!line.trim()) return null;
    const vals = parseCSVLine(line);
    const row = {};
    cleanHeaders.forEach((h,i) => {
      const v = (vals[i]||'').trim();
      if (h === 'OrderDate') row[h] = parseDate(v);
      else if (h === 'Units' || h === 'UnitCost' || h === 'Total') row[h] = parseNum(v);
      else row[h] = v;
    });
    return row;
  }).filter(r => r && r.OrderDate && r.OrderDate.length > 0);
}

const FALLBACK_CSV = `OrderDate,Region,Rep,Item,Units,Unit Cost,Total
1/6/21,East,Jones,Pencil,95,1.99,189.05
1/23/21,Central,Kivell,Binder,50,19.99,999.50
2/9/21,Central,Jardine,Pencil,36,4.99,179.64
2/26/21,Central,Gill,Pen,27,19.99,539.73
3/15/21,West,Sorvino,Pencil,56,2.99,167.44
4/1/21,East,Jones,Binder,60,4.99,299.40
4/18/21,Central,Andrews,Pencil,75,1.99,149.25
5/5/21,Central,Jardine,Pencil,90,4.99,449.10
5/22/21,West,Thompson,Pencil,32,1.99,63.68
6/8/21,East,Jones,Binder,60,8.99,539.40
6/25/21,Central,Morgan,Pencil,90,4.99,449.10
7/12/21,East,Howard,Binder,29,1.99,57.71
7/29/21,East,Parent,Binder,81,19.99,1619.19
8/15/21,East,Jones,Pencil,35,4.99,174.65
9/1/21,Central,Smith,Desk,2,125.00,250.00
9/18/21,East,Jones,Pen Set,16,15.99,255.84
10/5/21,Central,Morgan,Binder,28,8.99,251.72
10/22/21,East,Jones,Pen,64,8.99,575.36
11/8/21,East,Parent,Pen,15,19.99,299.85
11/25/21,Central,Kivell,Pen Set,96,4.99,479.04
12/12/21,Central,Smith,Pencil,67,1.29,86.43
12/29/21,East,Parent,Pen Set,74,15.99,1183.26
1/15/22,Central,Gill,Binder,46,8.99,413.54
2/1/22,Central,Smith,Binder,87,15.00,1305.00
2/18/22,East,Jones,Binder,4,4.99,19.96
3/7/22,West,Sorvino,Binder,7,19.99,139.93
3/24/22,Central,Jardine,Pen Set,50,4.99,249.50
4/10/22,Central,Andrews,Pencil,66,1.99,131.34
4/27/22,East,Howard,Pen,96,4.99,479.04
5/14/22,Central,Gill,Pencil,53,1.29,68.37
5/31/22,Central,Gill,Binder,80,8.99,719.20
6/17/22,Central,Kivell,Desk,5,125.00,625.00
7/4/22,East,Jones,Pen Set,62,4.99,309.38
7/21/22,Central,Morgan,Pen Set,55,12.49,686.95
8/7/22,Central,Kivell,Pen Set,42,23.95,1005.90
8/24/22,West,Sorvino,Desk,3,275.00,825.00
9/10/22,Central,Gill,Pencil,7,1.29,9.03
9/27/22,West,Sorvino,Pen,76,1.99,151.24
10/14/22,West,Thompson,Binder,57,19.99,1139.43
10/31/22,Central,Andrews,Pencil,14,1.29,18.06
11/17/22,Central,Jardine,Binder,11,4.99,54.89
12/4/22,Central,Jardine,Binder,94,19.99,1879.06
12/21/22,Central,Andrews,Binder,28,4.99,139.72`;

async function loadData() {
  try {
    const res = await fetch(CSV_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parseCSV(await res.text());
  } catch (err) {
    console.warn('[data] fetch failed, using fallback:', err.message);
    return parseCSV(FALLBACK_CSV);
  }
}

// ══════════════════════════════════════════════════════════
// § 3  STATE + HELPERS
// ══════════════════════════════════════════════════════════
const STATE = { rawData:[], region:'All', rep:'All', items:new Set() };

function pulseClass(el, cls='flash') {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  window.setTimeout(() => el.classList.remove(cls), 260);
}
function getFiltered() {
  return STATE.rawData.filter(d => {
    if (STATE.region !== 'All' && d.Region !== STATE.region) return false;
    if (STATE.rep    !== 'All' && d.Rep    !== STATE.rep)    return false;
    if (STATE.items.size > 0  && !STATE.items.has(d.Item))   return false;
    return true;
  });
}
function aggBy(rows, groupBy) {
  const map = {};
  rows.forEach(d => {
    const key = groupBy.map(f => d[f]).join('__');
    if (!map[key]) map[key] = {...Object.fromEntries(groupBy.map(f=>[f,d[f]])), Total:0, Units:0, Count:0};
    map[key].Total += d.Total; map[key].Units += d.Units; map[key].Count++;
  });
  return Object.values(map).map(r => ({...r, Total:+r.Total.toFixed(2), Units:+r.Units.toFixed(0)}));
}
function updateKPIs(rows) {
  const rev   = rows.reduce((s,d) => s+d.Total, 0);
  const units = rows.reduce((s,d) => s+d.Units, 0);
  const reps  = new Set(rows.map(d=>d.Rep)).size;
  const hasF  = STATE.region!=='All' || STATE.rep!=='All' || STATE.items.size>0;
  const vals = {
    'kpi-rev':   '$' + Math.round(rev).toLocaleString(),
    'kpi-txn':   String(rows.length),
    'kpi-units': units.toLocaleString(),
    'kpi-avg':   rows.length ? '$' + Math.round(rev/rows.length) : '$0',
    'kpi-reps':  String(reps)
  };
  Object.entries(vals).forEach(([id,next]) => {
    const el = document.getElementById(id); if (!el) return;
    if (el.textContent !== next) pulseClass(el.closest('.kpi-card'));
    el.textContent = next;
  });
  document.querySelectorAll('.kpi-card').forEach(c => c.classList.toggle('active', hasF));
}
function updateFilterBadge() {
  const parts = [];
  if (STATE.region !== 'All') parts.push(`Region: ${STATE.region}`);
  if (STATE.rep    !== 'All') parts.push(`Rep: ${STATE.rep}`);
  if (STATE.items.size > 0)   parts.push(`Items: ${[...STATE.items].join(', ')}`);
  const el = document.getElementById('active-filter-text'); if (!el) return;
  const html = parts.length ? parts.map(p=>`<span class="pill">${p}</span>`).join(' ')
                            : '<span style="color:var(--muted);font-size:11px;">No active filter</span>';
  if (el.innerHTML !== html) pulseClass(el);
  el.innerHTML = html;
}
function innerW(id, fallback=560) {
  const el = document.getElementById(id); if (!el) return fallback;
  const s = getComputedStyle(el);
  return Math.max(200, Math.floor(el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - 32));
}
function buildMonthItemData(rows) {
  const months = [...new Set(rows.map(d => d.OrderDate.slice(0,7)))].sort();
  const values = [];
  months.forEach(m => {
    ITEMS.forEach(item => {
      const total = rows.filter(d=>d.OrderDate.slice(0,7)===m && d.Item===item).reduce((s,d)=>s+d.Total,0);
      values.push({month:m, Item:item, Total:+total.toFixed(2)});
    });
  });
  return {months, values};
}
function embed(divId, spec, extra={}) {
  const mount = document.getElementById(divId);
  if (mount) mount.classList.remove('viz-ready');
  return vegaEmbed('#'+divId, spec, {...EMBED_OPT, ...extra})
    .then(res => { if (mount) window.requestAnimationFrame(()=>mount.classList.add('viz-ready')); return res; })
    .catch(err => { console.error('[embed]', divId, err); return null; });
}

// ══════════════════════════════════════════════════════════
// § 4  GROUP A — MANDATORY CHARTS (UNCHANGED)
// ══════════════════════════════════════════════════════════
function createDonutChart(rows) {
  const values = aggBy(rows, ['Rep']);
  embed('chart-donut', {
    $schema:SCHEMA, width:280, height:280,
    data:{values},
    mark:{type:'arc', innerRadius:75, outerRadius:125, stroke:'#081124', strokeWidth:2},
    encoding:{
      theta:{field:'Total', type:'quantitative'},
      color:{field:'Rep', type:'nominal', scale:{scheme:'tableau10'}, legend:{...LEG,orient:'right',title:'Representative',symbolSize:80}},
      tooltip:[{field:'Rep',type:'nominal',title:'Representative'},{field:'Total',type:'quantitative',title:'Revenue ($)',format:',.2f'},{field:'Count',type:'quantitative',title:'Orders'}]
    }
  });
}
function createStreamgraph(rows) {
  const w = innerW('part3', 400);
  const {months, values} = buildMonthItemData(rows);
  embed('chart-stream', {
    $schema:SCHEMA, width:Math.max(300, w-20), height:260,
    data:{values},
    mark:{type:'area', interpolate:'monotone'},
    encoding:{
      x:{field:'month', type:'ordinal', sort:months, title:null,
         axis:{labelAngle:-40, labelFontSize:9, labelExpr:"slice(datum.value,0,4)==='2021' ? substring(datum.value,5)+\"'21\" : substring(datum.value,5)+\"'22\""}},
      y:{field:'Total', type:'quantitative', stack:'center', axis:{title:'Revenue ($)', format:'$.0f', labelFontSize:9}},
      color:{field:'Item', type:'nominal', scale:{domain:ITEMS, range:ITEM_COLORS}, legend:{...LEG, orient:'right', title:'Product', symbolSize:80}},
      tooltip:[{field:'Item',type:'nominal',title:'Product'},{field:'month',type:'ordinal',title:'Month'},{field:'Total',type:'quantitative',title:'Revenue ($)',format:'$,.2f'}]
    }
  });
}
function createHistogram(rows) {
  if (!rows.length) { const el=document.getElementById('chart-hist'); if(el) el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }
  embed('chart-hist', {
    $schema:SCHEMA, data:{values:rows},
    facet:{field:'Item',type:'nominal',columns:5, header:{labelColor:'#dbe8ff',labelFont:'Inter',labelFontSize:11,titleColor:'transparent'}},
    spec:{
      width:160, height:145,
      layer:[
        {mark:{type:'bar',color:'#22d3ee',opacity:0.75,cornerRadiusEnd:2},
         encoding:{x:{field:'Units',type:'quantitative',bin:{maxbins:8},title:'Units',axis:{labelFontSize:8}},y:{aggregate:'count',type:'quantitative',title:'Count',axis:{labelFontSize:8}},tooltip:[{field:'Units',type:'quantitative',bin:true,title:'Units Range'},{aggregate:'count',type:'quantitative',title:'Frequency'}]}},
        {mark:{type:'rule',color:'#fb7185',strokeWidth:2.5,strokeDash:[5,3]},encoding:{x:{field:'Units',aggregate:'mean',type:'quantitative'},tooltip:[{field:'Units',aggregate:'mean',type:'quantitative',title:'Mean Units',format:'.1f'}]}},
        {mark:{type:'text',dy:-9,fontSize:9,color:'#fb7185',fontWeight:700},encoding:{x:{field:'Units',aggregate:'mean',type:'quantitative'},y:{value:0},text:{field:'Units',aggregate:'mean',type:'quantitative',format:'.0f'}}}
      ]
    },
    resolve:{scale:{x:'independent',y:'independent'}}
  });
}

// ══════════════════════════════════════════════════════════
// § 5  GROUP B — 4 NEW INTERACTIVE CHARTS
// ══════════════════════════════════════════════════════════

// ── Chart 4: Revenue Bubble Map ──
let bubbleAxisMode = 'cost'; // 'cost' or 'units'
let bubbleLegendFilter = null;

function createBubbleMap(rows) {
  const el = document.getElementById('chart-bubble'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }
  
  // Render axis toggle buttons
  const btnWrap = document.getElementById('bubble-axis-btns');
  if (btnWrap && !btnWrap.dataset.init) {
    btnWrap.dataset.init = '1';
    btnWrap.innerHTML = `
      <button class="chart-toggle-btn active" id="bubble-btn-cost" onclick="setBubbleAxis('cost')">Cost vs Revenue</button>
      <button class="chart-toggle-btn" id="bubble-btn-units" onclick="setBubbleAxis('units')">Units vs Revenue</button>`;
  }
  
  // Render legend filter buttons
  const legWrap = document.getElementById('bubble-legend');
  if (legWrap) {
    legWrap.innerHTML = ITEMS.map((item,i) => `
      <button class="legend-dot-btn ${bubbleLegendFilter===null||bubbleLegendFilter===item?'':'faded'}" 
              onclick="toggleBubbleLegend('${item}')" style="--dot-color:${ITEM_COLORS[i]}">
        <span class="dot" style="background:${ITEM_COLORS[i]}"></span>${item}
      </button>`).join('');
  }

  const filteredRows = bubbleLegendFilter ? rows.filter(d => d.Item === bubbleLegendFilter) : rows;
  const xField = bubbleAxisMode === 'cost' ? 'UnitCost' : 'Units';
  const xTitle = bubbleAxisMode === 'cost' ? 'Unit Cost ($)' : 'Units Sold';
  const sizeField = bubbleAxisMode === 'cost' ? 'Units' : 'UnitCost';

  embed('chart-bubble', {
    $schema:SCHEMA, width:'container', height:340,
    data:{values: filteredRows},
    mark:{type:'point', filled:true, opacity:0.82, cursor:'pointer'},
    encoding:{
      x:{field:xField, type:'quantitative', title:xTitle, axis:{format: bubbleAxisMode==='cost' ? '$,.0f' : 'd', labelFontSize:10}},
      y:{field:'Total', type:'quantitative', title:'Order Total ($)', axis:{format:'$,.0f', labelFontSize:10}},
      size:{field:sizeField, type:'quantitative', scale:{range:[60,1400]}, legend:null},
      color:{field:'Item', type:'nominal', scale:{domain:ITEMS, range:ITEM_COLORS}, legend:null},
      tooltip:[
        {field:'Rep',type:'nominal',title:'Rep'},
        {field:'Item',type:'nominal',title:'Product'},
        {field:'Units',type:'quantitative',title:'Units'},
        {field:'UnitCost',type:'quantitative',title:'Unit Cost ($)',format:'$,.2f'},
        {field:'Total',type:'quantitative',title:'Order Total ($)',format:'$,.2f'}
      ]
    }
  });
}

window.setBubbleAxis = function(mode) {
  bubbleAxisMode = mode;
  document.querySelectorAll('#bubble-axis-btns .chart-toggle-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`bubble-btn-${mode}`); if(btn) btn.classList.add('active');
  createBubbleMap(getFiltered());
};
window.toggleBubbleLegend = function(item) {
  bubbleLegendFilter = (bubbleLegendFilter === item) ? null : item;
  createBubbleMap(getFiltered());
};

// ── Chart 5: Order Timeline (scatter + linked bar + slider) ──
function createOrderTimeline(rows) {
  const el = document.getElementById('chart-timeline'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }

  const spec = {
    $schema: SCHEMA,
    background: 'transparent',
    config: VG_CFG,
    data: { values: rows },
    vconcat: [
      {
        title: { text: 'Order Timeline — Individual Orders over Time', color: '#dce8fc', fontSize: 13, fontWeight: 700, font: 'Manrope' },
        width: 'container',
        height: 280,
        layer: [
          {
            params: [{
              name: 'brush',
              select: { type: 'interval', encodings: ['x'] }
            }],
            mark: { type: 'point', filled: true, opacity: 0.82 },
            encoding: {
              x: { field: 'OrderDate', type: 'temporal', title: null, axis: { labelAngle: -35, labelFontSize: 10, format: '%b %Y' } },
              y: { field: 'Total', type: 'quantitative', title: 'Order Total ($)', axis: { format: '$,.0f', labelFontSize: 10 } },
              size: { field: 'Units', type: 'quantitative', scale: { range: [40, 1200] }, legend: { ...LEG, title: 'Units', orient: 'right' } },
              color: { field: 'Item', type: 'nominal', scale: { domain: ITEMS, range: ITEM_COLORS }, legend: { ...LEG, title: 'Item', orient: 'right' } },
              opacity: { condition: { param: 'brush', empty: true, value: 0.85 }, value: 0.18 },
              tooltip: [
                { field: 'OrderDate', type: 'temporal', title: 'Date', format: '%b %d, %Y' },
                { field: 'Rep', type: 'nominal', title: 'Rep' },
                { field: 'Item', type: 'nominal', title: 'Product' },
                { field: 'Units', type: 'quantitative', title: 'Units' },
                { field: 'UnitCost', type: 'quantitative', title: 'Unit Cost ($)', format: '$,.2f' },
                { field: 'Total', type: 'quantitative', title: 'Order Total ($)', format: '$,.2f' }
              ]
            }
          },
          {
            mark: { type: 'line', color: '#fb7185', strokeDash: [6, 3], strokeWidth: 2, opacity: 0.72 },
            encoding: {
              x: { field: 'OrderDate', type: 'temporal' },
              y: { field: 'Total', type: 'quantitative', aggregate: 'mean' }
            }
          }
        ]
      },
      {
        title: { text: 'Revenue by Item for selected period (all orders shown when no selection)', color: '#9cb0d3', fontSize: 11, font: 'Inter' },
        width: 'container',
        height: 200,
        mark: { type: 'bar', cornerRadiusEnd: 3 },
        transform: [{ filter: { param: 'brush', empty: true } }],
        encoding: {
          x: { field: 'Item', type: 'nominal', title: null, axis: { labelFontSize: 11, labelColor: '#dce8fc' } },
          y: { field: 'Total', type: 'quantitative', aggregate: 'sum', title: 'Revenue ($)', axis: { format: '$,.0f', labelFontSize: 10 } },
          color: { field: 'Item', type: 'nominal', scale: { domain: ITEMS, range: ITEM_COLORS }, legend: null },
          tooltip: [
            { field: 'Item', type: 'nominal', title: 'Product' },
            { field: 'Total', type: 'quantitative', aggregate: 'sum', title: 'Revenue ($)', format: '$,.2f' }
          ]
        }
      }
    ],
    spacing: 16
  };

  embed('chart-timeline', spec).catch(e => console.error('[timeline]', e));
}

// ── Chart 6: Revenue Heatmap Region × Item ──
function createRevenueHeatmap(rows) {
  const el = document.getElementById('chart-heatmap'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }

  const spec = {
    $schema: SCHEMA,
    background: 'transparent',
    config: VG_CFG,
    data: { values: rows },
    vconcat: [
      {
        title: { text: 'Revenue Heatmap — Region × Item', color: '#dce8fc', fontSize: 13, fontWeight: 700, font: 'Manrope' },
        width: 'container',
        height: 140,
        params: [{
          name: 'cell_select',
          select: { type: 'point', fields: ['Item'], on: 'click', clear: 'dblclick' }
        }],
        mark: { type: 'rect', cursor: 'pointer', stroke: '#0b1324', strokeWidth: 1.5 },
        encoding: {
          x: { field: 'Item', type: 'nominal', title: null, axis: { labelFontSize: 12, labelAngle: -20, labelColor: '#dce8fc' } },
          y: { field: 'Region', type: 'nominal', title: null, axis: { labelFontSize: 12, labelColor: '#dce8fc' } },
          color: {
            field: 'Total', type: 'quantitative', aggregate: 'sum',
            title: 'Revenue ($)',
            scale: { scheme: 'blues' },
            legend: { ...LEG, title: 'Revenue ($)', orient: 'right', format: '$,.0f' }
          },
          opacity: { condition: { param: 'cell_select', empty: true, value: 1 }, value: 0.35 },
          tooltip: [
            { field: 'Region', type: 'nominal', title: 'Region' },
            { field: 'Item', type: 'nominal', title: 'Product' },
            { field: 'Total', type: 'quantitative', aggregate: 'sum', title: 'Revenue ($)', format: '$,.2f' }
          ]
        }
      },
      {
        title: { text: 'Monthly revenue for selected item (all items shown when nothing selected)', color: '#9cb0d3', fontSize: 11, font: 'Inter' },
        width: 'container',
        height: 220,
        transform: [{ filter: { param: 'cell_select', empty: true } }],
        mark: { type: 'line', point: { filled: true, size: 50 }, interpolate: 'monotone', strokeWidth: 2 },
        encoding: {
          x: { field: 'OrderDate', type: 'temporal', timeUnit: 'yearmonth', title: null, axis: { labelAngle: -35, labelFontSize: 9, format: '%b %Y' } },
          y: { field: 'Total', type: 'quantitative', aggregate: 'sum', title: 'Revenue ($)', axis: { format: '$,.0f', labelFontSize: 9 } },
          color: { field: 'Item', type: 'nominal', scale: { domain: ITEMS, range: ITEM_COLORS }, legend: { ...LEG, title: 'Item', orient: 'right' } },
          detail: { field: 'Item', type: 'nominal' },
          tooltip: [
            { field: 'Item', type: 'nominal', title: 'Product' },
            { field: 'OrderDate', type: 'temporal', timeUnit: 'yearmonth', title: 'Month', format: '%b %Y' },
            { field: 'Total', type: 'quantitative', aggregate: 'sum', title: 'Revenue ($)', format: '$,.2f' }
          ]
        }
      }
    ],
    spacing: 16
  };

  embed('chart-heatmap', spec).catch(e => console.error('[heatmap]', e));
}

// ── (removed) Chart 5: Force-Directed Network ──
function createForceNetwork(rows) {
  const el = document.getElementById('chart-network'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }

  const btnWrap = document.getElementById('network-size-btns');
  if (btnWrap && !btnWrap.dataset.init) {
    btnWrap.dataset.init = '1';
    btnWrap.innerHTML = `
      <button class="chart-toggle-btn active" id="net-btn-revenue" onclick="setNetworkSize('revenue')">Size: Revenue</button>
      <button class="chart-toggle-btn" id="net-btn-units" onclick="setNetworkSize('units')">Size: Units</button>
      <button class="chart-toggle-btn" onclick="resetNetwork()">↺ Reset</button>`;
  }

  // Build nodes and links
  const regions = [...new Set(rows.map(d=>d.Region))];
  const reps    = [...new Set(rows.map(d=>d.Rep))];
  const items   = [...new Set(rows.map(d=>d.Item))];

  const nodeMap = {};
  const nodes = [];
  const links = [];

  const addNode = (id, type, label) => {
    if (!nodeMap[id]) {
      nodeMap[id] = nodes.length;
      nodes.push({id, type, label, total:0, units:0});
    }
  };

  regions.forEach(r => addNode('R_'+r, 'Region', r));
  reps.forEach(r    => addNode('E_'+r, 'Rep', r));
  items.forEach(i   => addNode('I_'+i, 'Item', i));

  rows.forEach(d => {
    const rId='R_'+d.Region, eId='E_'+d.Rep, iId='I_'+d.Item;
    nodes[nodeMap[rId]].total += d.Total; nodes[nodeMap[rId]].units += d.Units;
    nodes[nodeMap[eId]].total += d.Total; nodes[nodeMap[eId]].units += d.Units;
    nodes[nodeMap[iId]].total += d.Total; nodes[nodeMap[iId]].units += d.Units;
    links.push({source:nodeMap[rId], target:nodeMap[eId], value:d.Total});
    links.push({source:nodeMap[eId], target:nodeMap[iId], value:d.Total});
  });

  // Deduplicate links by summing
  const linkMap = {};
  links.forEach(l => {
    const k = `${l.source}-${l.target}`;
    if (!linkMap[k]) linkMap[k] = {source:l.source, target:l.target, value:0};
    linkMap[k].value += l.value;
  });
  const dedupLinks = Object.values(linkMap);

  // Render using D3-like simulation via canvas
  el.innerHTML = '';
  const W = Math.min(el.clientWidth || 680, 820);
  const H = 380;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.style.width = '100%'; canvas.style.borderRadius = '8px';
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const TYPE_COLORS = {Region:'#4ecdc4', Rep:'#f6a623', Item:'#a78bfa'};

  // Initialize positions
  const cx = W/2, cy = H/2;
  nodes.forEach((n,i) => {
    const angle = (i / nodes.length) * 2 * Math.PI;
    const r = 120 + Math.random()*40;
    n.x = cx + r*Math.cos(angle);
    n.y = cy + r*Math.sin(angle);
    n.vx = 0; n.vy = 0;
  });

  const sizeKey = networkSizeMode === 'revenue' ? 'total' : 'units';
  const maxVal = Math.max(...nodes.map(n=>n[sizeKey]));
  function nodeRadius(n) {
    return 10 + (n[sizeKey]/maxVal)*28;
  }
  const maxLink = Math.max(...dedupLinks.map(l=>l.value));
  function linkWidth(l) { return 0.8 + (l.value/maxLink)*5; }

  let selectedNode = null;
  let animId = null;
  let tick = 0;

  function simulate() {
    const alpha = Math.max(0.02, 0.5 * Math.exp(-tick * 0.012));
    tick++;

    // Forces
    nodes.forEach(n => { n.vx *= 0.85; n.vy *= 0.85; });

    // Repulsion
    for (let i=0;i<nodes.length;i++) for (let j=i+1;j<nodes.length;j++) {
      const dx=nodes[j].x-nodes[i].x, dy=nodes[j].y-nodes[i].y;
      const dist=Math.sqrt(dx*dx+dy*dy)||1;
      const minD=(nodeRadius(nodes[i])+nodeRadius(nodes[j]))*2.2;
      if (dist < minD) {
        const f=(minD-dist)/(dist)*0.25*alpha;
        nodes[i].vx-=dx*f; nodes[i].vy-=dy*f;
        nodes[j].vx+=dx*f; nodes[j].vy+=dy*f;
      }
    }

    // Attraction along links
    dedupLinks.forEach(l => {
      const s=nodes[l.source], t=nodes[l.target];
      const dx=t.x-s.x, dy=t.y-s.y;
      const dist=Math.sqrt(dx*dx+dy*dy)||1;
      const target=80;
      const f=(dist-target)/dist*0.08*alpha;
      s.vx+=dx*f; s.vy+=dy*f;
      t.vx-=dx*f; t.vy-=dy*f;
    });

    // Center gravity
    nodes.forEach(n => {
      n.vx += (cx-n.x)*0.01*alpha;
      n.vy += (cy-n.y)*0.01*alpha;
    });

    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      n.x = Math.max(nodeRadius(n)+4, Math.min(W-nodeRadius(n)-4, n.x));
      n.y = Math.max(nodeRadius(n)+4, Math.min(H-nodeRadius(n)-4, n.y));
    });
  }

  function draw() {
    ctx.clearRect(0,0,W,H);
    // Links
    dedupLinks.forEach(l => {
      const s=nodes[l.source], t=nodes[l.target];
      const dim = selectedNode && s!==selectedNode && t!==selectedNode;
      ctx.beginPath();
      ctx.moveTo(s.x,s.y); ctx.lineTo(t.x,t.y);
      ctx.strokeStyle = dim ? 'rgba(80,120,180,0.1)' : 'rgba(80,140,200,0.4)';
      ctx.lineWidth = linkWidth(l);
      ctx.stroke();
    });
    // Nodes
    nodes.forEach(n => {
      const r = nodeRadius(n);
      const isDim = selectedNode && n!==selectedNode && !dedupLinks.some(l=>
        (nodes[l.source]===selectedNode && nodes[l.target]===n)||
        (nodes[l.target]===selectedNode && nodes[l.source]===n));
      ctx.beginPath();
      ctx.arc(n.x,n.y,r,0,Math.PI*2);
      ctx.fillStyle = isDim ? 'rgba(60,90,130,0.25)' : TYPE_COLORS[n.type];
      ctx.globalAlpha = isDim ? 0.3 : 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#0b1324'; ctx.lineWidth=2; ctx.stroke();
      // Label
      ctx.fillStyle = isDim ? 'rgba(200,220,255,0.2)' : '#fff';
      ctx.font = `${Math.max(8, Math.min(11, r*0.65))}px Inter`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(n.label, n.x, n.y);
    });
  }

  function loop() {
    simulate(); draw();
    animId = requestAnimationFrame(loop);
  }

  if (networkView && networkView.cancel) networkView.cancel();
  networkView = { cancel: () => { if(animId) cancelAnimationFrame(animId); } };
  loop();

  // Interaction
  let dragging=null, dragOffX=0, dragOffY=0;
  let panning=false, panX=0, panY=0;
  function getNode(x,y) {
    return nodes.find(n=>Math.hypot(n.x-x,n.y-y)<nodeRadius(n)+4)||null;
  }
  canvas.addEventListener('mousedown', e=>{
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)*(W/rect.width), my=(e.clientY-rect.top)*(H/rect.height);
    const n=getNode(mx,my);
    if(n){dragging=n; dragOffX=mx-n.x; dragOffY=my-n.y;}
    else {panning=true; panX=mx; panY=my;}
  });
  canvas.addEventListener('mousemove', e=>{
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)*(W/rect.width), my=(e.clientY-rect.top)*(H/rect.height);
    if(dragging){dragging.x=mx-dragOffX; dragging.y=my-dragOffY; dragging.vx=0; dragging.vy=0; tick=0;}
    else canvas.style.cursor=getNode(mx,my)?'grab':'default';
  });
  canvas.addEventListener('mouseup', e=>{
    if(!dragging){
      const rect=canvas.getBoundingClientRect();
      const mx=(e.clientX-rect.left)*(W/rect.width), my=(e.clientY-rect.top)*(H/rect.height);
      const n=getNode(mx,my);
      selectedNode = (n && n===selectedNode) ? null : n;
    }
    dragging=null; panning=false;
  });
}

window.setNetworkSize = function(mode) {
  networkSizeMode = mode;
  document.querySelectorAll('#network-size-btns .chart-toggle-btn').forEach(b=>b.classList.remove('active'));
  const btn = document.getElementById(`net-btn-${mode}`); if(btn) btn.classList.add('active');
  createForceNetwork(getFiltered());
};
window.resetNetwork = function() {
  if(networkView && networkView.cancel) networkView.cancel();
  networkView = null;
  const el=document.getElementById('chart-network'); if(el) el.innerHTML='';
  createForceNetwork(getFiltered());
};

// ── Chart 6: Parallel Coordinates ──
let parallelColorMode = 'item'; // 'item' or 'region'
let parallelBrushes = {}; // axis -> {min, max}

function createParallelCoords(rows) {
  const el = document.getElementById('chart-parallel'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }

  const btnWrap = document.getElementById('parallel-btns');
  if (btnWrap) {
    btnWrap.innerHTML = `
      <button class="chart-toggle-btn ${parallelColorMode==='item'?'active':''}" onclick="setParallelColor('item')">Color: Item</button>
      <button class="chart-toggle-btn ${parallelColorMode==='region'?'active':''}" onclick="setParallelColor('region')">Color: Region</button>
      <button class="chart-toggle-btn" onclick="resetParallel()">✕ Reset</button>
      <span id="parallel-count" style="color:#9cb0d3;font-size:11px;margin-left:8px;">${rows.length} of ${STATE.rawData.length} orders shown</span>`;
  }

  el.innerHTML = '';
  const W = Math.min((el.parentElement.clientWidth||700)-30, 860);
  const H = 320;
  const margin = {top:50, right:50, bottom:30, left:60};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top - margin.bottom;

  const axes = [
    {key:'Units', label:'Units Sold', format: v=>`${v}`},
    {key:'UnitCost', label:'Unit Cost ($)', format: v=>`$${v.toFixed(2)}`},
    {key:'Total', label:'Order Total ($)', format: v=>`$${v.toFixed(0)}`}
  ];

  // Compute extents
  axes.forEach(ax => {
    const vals = rows.map(d=>d[ax.key]);
    ax.min = Math.min(...vals); ax.max = Math.max(...vals);
    ax.scale = v => iH - ((v - ax.min) / (ax.max - ax.min || 1)) * iH;
    ax.invert = y => ax.min + (1 - y/iH) * (ax.max - ax.min);
  });

  const xPos = axes.map((_,i) => (i/(axes.length-1))*iW);

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.style.width='100%';
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const RCLR_MAP = {East:'#4ecdc4', Central:'#f6a623', West:'#a78bfa'};

  function drawParallel(rows) {
    ctx.clearRect(0,0,W,H);
    ctx.save(); ctx.translate(margin.left, margin.top);

    // Active filter via brushes
    const activeRows = rows.filter(d => {
      return axes.every(ax => {
        const b = parallelBrushes[ax.key];
        if (!b) return true;
        return d[ax.key] >= b.min && d[ax.key] <= b.max;
      });
    });

    // Draw inactive lines
    rows.forEach(d => {
      if (activeRows.includes(d)) return;
      ctx.beginPath();
      axes.forEach((ax,i) => {
        const x=xPos[i], y=ax.scale(d[ax.key]);
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      });
      ctx.strokeStyle = 'rgba(100,140,200,0.08)';
      ctx.lineWidth=1; ctx.stroke();
    });

    // Draw active lines
    activeRows.forEach(d => {
      const color = parallelColorMode === 'item' ? ITEM_MAP[d.Item] : RCLR_MAP[d.Region] || '#8899bb';
      ctx.beginPath();
      axes.forEach((ax,i) => {
        const x=xPos[i], y=ax.scale(d[ax.key]);
        i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
      });
      ctx.strokeStyle = color + 'cc';
      ctx.lineWidth=1.5; ctx.stroke();
    });

    // Draw axes
    axes.forEach((ax,i) => {
      const x = xPos[i];
      // Axis line
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,iH);
      ctx.strokeStyle='rgba(96,165,250,0.55)'; ctx.lineWidth=2; ctx.stroke();

      // Brush highlight
      const b = parallelBrushes[ax.key];
      if (b) {
        const y1=ax.scale(b.max), y2=ax.scale(b.min);
        ctx.fillStyle='rgba(96,165,250,0.14)';
        ctx.fillRect(x-8, y1, 16, y2-y1);
        ctx.strokeStyle='rgba(96,165,250,0.7)'; ctx.lineWidth=1.5;
        ctx.strokeRect(x-8, y1, 16, y2-y1);
      }

      // Ticks
      const nTicks=5;
      for(let t=0;t<=nTicks;t++) {
        const v = ax.min + (t/nTicks)*(ax.max-ax.min);
        const y = ax.scale(v);
        ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x+5,y);
        ctx.strokeStyle='rgba(96,165,250,0.4)'; ctx.lineWidth=1; ctx.stroke();
        ctx.fillStyle='#9cb0d3'; ctx.font='9px Inter'; ctx.textAlign='right';
        ctx.fillText(ax.format(v), x-8, y+3);
      }

      // Label
      ctx.fillStyle='#dce8fc'; ctx.font='bold 11px Inter'; ctx.textAlign='center';
      ctx.fillText(ax.label, x, -14);
    });

    // Count label
    const shown = activeRows.length;
    const cEl = document.getElementById('parallel-count');
    if(cEl) cEl.textContent=`${shown} of ${rows.length} orders shown`;

    ctx.restore();
  }

  drawParallel(rows);
  window._parallelDraw = () => drawParallel(rows);

  // Brush interaction
  let brushAxis=null, brushStartY=null;
  canvas.addEventListener('mousedown', e=>{
    const rect=canvas.getBoundingClientRect();
    const mx=(e.clientX-rect.left)*(W/rect.width)-margin.left;
    const my=(e.clientY-rect.top)*(H/rect.height)-margin.top;
    // Find nearest axis
    const idx=axes.reduce((bi,_,i)=>Math.abs(xPos[i]-mx)<Math.abs(xPos[bi]-mx)?i:bi,0);
    if(Math.abs(xPos[idx]-mx)<20) { brushAxis=idx; brushStartY=my; }
  });
  canvas.addEventListener('mousemove', e=>{
    if(brushAxis===null) return;
    const rect=canvas.getBoundingClientRect();
    const my=(e.clientY-rect.top)*(H/rect.height)-margin.top;
    const ax=axes[brushAxis];
    const lo=Math.min(brushStartY,my), hi=Math.max(brushStartY,my);
    parallelBrushes[ax.key]={min:ax.invert(hi), max:ax.invert(lo)};
    drawParallel(rows);
  });
  canvas.addEventListener('mouseup', ()=>{ brushAxis=null; });
  canvas.addEventListener('dblclick', ()=>{ parallelBrushes={}; drawParallel(rows); });
}

window.setParallelColor = function(mode) {
  parallelColorMode = mode;
  createParallelCoords(getFiltered());
};
window.resetParallel = function() {
  parallelBrushes = {};
  createParallelCoords(getFiltered());
};

// ── Chart 7: Animated Rep Bar ──
let repBarMetric = 'Total';    // 'Total','Units','Count','Avg'
let repBarRegion = 'All';
let repBarAnimating = false;

function createRepBarChart(rows) {
  const el = document.getElementById('chart-rep-bar'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }

  const btnWrap = document.getElementById('rep-bar-btns');
  if (btnWrap) {
    const metrics = [{k:'Total',l:'Total Revenue'},{k:'Units',l:'Total Units'},{k:'Count',l:'Order Count'},{k:'Avg',l:'Avg Order'}];
    const regions = ['All','East','Central','West'];
    btnWrap.innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
        ${metrics.map(m=>`<button class="chart-toggle-btn ${repBarMetric===m.k?'active':''}" onclick="setRepMetric('${m.k}')">${m.l}</button>`).join('')}
        <span style="width:1px;background:var(--border);margin:0 4px;"></span>
        ${regions.map(r=>`<button class="chart-toggle-btn ${repBarRegion===r?'active':''}" onclick="setRepRegion('${r}')">${r==='All'?'All':r}</button>`).join('')}
      </div>`;
  }

  let filtered = repBarRegion !== 'All' ? rows.filter(d=>d.Region===repBarRegion) : rows;
  const agg = aggBy(filtered, ['Rep','Region']);
  const byRep = {};
  agg.forEach(d=>{
    if(!byRep[d.Rep]) byRep[d.Rep]={Rep:d.Rep, Total:0, Units:0, Count:0, Regions:new Set()};
    byRep[d.Rep].Total+=d.Total; byRep[d.Rep].Units+=d.Units; byRep[d.Rep].Count+=d.Count;
    byRep[d.Rep].Regions.add(d.Region);
  });
  let repData = Object.values(byRep).map(d=>({
    ...d,
    Avg: d.Count>0 ? d.Total/d.Count : 0,
    Region: [...d.Regions][0] || 'Central'
  })).sort((a,b)=>b[repBarMetric]-a[repBarMetric]);

  const RCLR_MAP2 = {East:'#4ecdc4', Central:'#f6a623', West:'#a78bfa'};
  const metricLabel = {'Total':'Total Revenue ($)','Units':'Units Sold','Count':'Order Count','Avg':'Avg Order Value ($)'};
  const fmt = v => repBarMetric==='Total'||repBarMetric==='Avg' ? '$'+Math.round(v).toLocaleString() : v.toLocaleString();

  embed('chart-rep-bar', {
    $schema:SCHEMA, width:'container', height:Math.max(220, repData.length*34+60),
    data:{values: repData},
    mark:{type:'bar', cursor:'pointer', cornerRadiusEnd:4},
    encoding:{
      y:{field:'Rep', type:'nominal', sort:repData.map(d=>d.Rep), title:null, axis:{labelFontSize:12, labelColor:'#dce8fc'}},
      x:{field:repBarMetric, type:'quantitative', title:metricLabel[repBarMetric], axis:{format: repBarMetric==='Count'?'d':'$,.0f', labelFontSize:10}},
      color:{field:'Region', type:'nominal', scale:{domain:['East','Central','West'], range:['#4ecdc4','#f6a623','#a78bfa']}, legend:{...LEG, title:'Region', orient:'right'}},
      tooltip:[
        {field:'Rep',type:'nominal',title:'Rep'},
        {field:'Region',type:'nominal',title:'Region'},
        {field:'Total',type:'quantitative',title:'Revenue ($)',format:'$,.2f'},
        {field:'Units',type:'quantitative',title:'Units'},
        {field:'Count',type:'quantitative',title:'Orders'},
        {field:'Avg',type:'quantitative',title:'Avg Order ($)',format:'$,.2f'}
      ]
    }
  });
}

window.setRepMetric = function(m) {
  repBarMetric=m;
  createRepBarChart(getFiltered());
};
window.setRepRegion = function(r) {
  repBarRegion=r;
  createRepBarChart(getFiltered());
};

// ══════════════════════════════════════════════════════════
// § 6  MULTIVIEW — 7 Charts (3 original + 4 new)
// ══════════════════════════════════════════════════════════
function createMultiview() {
  const raw = STATE.rawData; if (!raw.length) return;
  const iScale = {domain:ITEMS, range:ITEM_COLORS};
  const iLeg   = {...LEG, orient:'right', title:'Product', labelFontSize:10, symbolSize:72};
  const iL = {field:'Item', type:'nominal', scale:iScale, legend:iLeg};

  // ── MV1: Rep Donut ──
  const MV_donut = {
    title:{text:'Revenue by Rep', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:200, height:220,
    data:{values: raw},
    params:[{name:'click_rep', select:{type:'point', fields:['Rep'], on:'click', clear:'dblclick'}}],
    mark:{type:'arc', innerRadius:52, outerRadius:95, stroke:'#081124', strokeWidth:2, cursor:'pointer'},
    encoding:{
      theta:{field:'Total', type:'quantitative', aggregate:'sum'},
      color:{field:'Rep', type:'nominal', scale:{scheme:'tableau10'},
             legend:{...LEG, title:'Rep', labelFontSize:9, symbolSize:55, orient:'right'}},
      opacity:{condition:{param:'click_rep', empty:true, value:1}, value:0.15},
      tooltip:[{field:'Rep',type:'nominal',title:'Rep'},
               {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:',.2f'}]
    }
  };

  // ── MV2: Streamgraph (filtered by donut click) ──
  const MV_stream = {
    title:{text:'Revenue Streams Over Time', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:480, height:220,
    data:{values: raw},
    transform:[{filter:{param:'click_rep', empty:true}}],
    mark:{type:'area', interpolate:'monotone'},
    encoding:{
      x:{field:'OrderDate', type:'temporal', timeUnit:'yearmonth', title:null,
         axis:{labelAngle:-35, labelFontSize:8, format:'%b %y'}},
      y:{field:'Total', type:'quantitative', aggregate:'sum', stack:'center',
         axis:{title:'Revenue ($)', format:'$.0f', labelFontSize:8}},
      color: iL,
      detail:{field:'Item', type:'nominal'},
      tooltip:[{field:'Item',type:'nominal',title:'Product'},
               {field:'OrderDate',type:'temporal',timeUnit:'yearmonth',title:'Month',format:'%b %Y'},
               {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:',.2f'}]
    }
  };

  // ── MV3: Trellis Histogram ──
  const MV_hist = {
    title:{text:'Units Distribution per Product', color:'#9cb0d3', fontSize:11, anchor:'start'},
    data:{values: raw},
    facet:{field:'Item', type:'nominal', columns:5,
           header:{labelColor:'#dbe8ff', labelFont:'Inter', labelFontSize:10, titleColor:'transparent'}},
    spec:{
      width:135, height:100,
      layer:[
        {mark:{type:'bar', color:'#22d3ee', opacity:0.75, cornerRadiusEnd:2},
         encoding:{
           x:{field:'Units', type:'quantitative', bin:{maxbins:7}, title:'Units', axis:{labelFontSize:7}},
           y:{aggregate:'count', type:'quantitative', title:'n', axis:{labelFontSize:7}}
         }},
        {mark:{type:'rule', color:'#fb7185', strokeWidth:2, strokeDash:[5,3]},
         encoding:{x:{field:'Units', aggregate:'mean', type:'quantitative'}}},
        {mark:{type:'text', dy:-7, fontSize:7, color:'#fb7185', fontWeight:700},
         encoding:{x:{field:'Units', aggregate:'mean', type:'quantitative'}, y:{value:0},
                   text:{field:'Units', aggregate:'mean', type:'quantitative', format:'.0f'}}}
      ]
    },
    resolve:{scale:{x:'independent', y:'independent'}}
  };

  // ── MV4: Bubble Map ──
  const MV_bubble = {
    title:{text:'① Bubble Map — Unit Cost × Total', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:330, height:280,
    data:{values: raw},
    params:[{name:'bubble_item', select:{type:'point', fields:['Item'], on:'click', clear:'dblclick'}}],
    mark:{type:'point', filled:true, opacity:0.82, cursor:'pointer'},
    encoding:{
      x:{field:'UnitCost', type:'quantitative', title:'Unit Cost ($)',
         axis:{format:'$,.0f', labelFontSize:9}},
      y:{field:'Total', type:'quantitative', title:'Order Total ($)',
         axis:{format:'$,.0f', labelFontSize:9}},
      size:{field:'Units', type:'quantitative', scale:{range:[40,900]}, legend:null},
      color:{field:'Item', type:'nominal', scale:iScale,
             legend:{...LEG, title:'Product', orient:'right', symbolSize:65, labelFontSize:9}},
      opacity:{condition:{param:'bubble_item', empty:true, value:0.85}, value:0.12},
      tooltip:[{field:'Rep',type:'nominal',title:'Rep'},{field:'Item',type:'nominal',title:'Product'},
               {field:'Units',type:'quantitative',title:'Units'},
               {field:'UnitCost',type:'quantitative',title:'Unit Cost ($)',format:'$,.2f'},
               {field:'Total',type:'quantitative',title:'Order Total ($)',format:'$,.2f'}]
    }
  };

  // ── MV5: Rep Performance Bar ──
  const MV_repbar = {
    title:{text:'④ Rep Performance Ranking', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:330, height:280,
    data:{values: raw},
    params:[{name:'mv_rep2', select:{type:'point', fields:['Rep'], on:'click', clear:'dblclick'}}],
    mark:{type:'bar', cursor:'pointer', cornerRadiusEnd:3},
    encoding:{
      y:{field:'Rep', type:'nominal', sort:'-x', title:null, axis:{labelFontSize:10}},
      x:{field:'Total', type:'quantitative', aggregate:'sum', title:'Total Revenue ($)',
         axis:{format:'$,.0f', labelFontSize:8}},
      color:{field:'Region', type:'nominal',
             scale:{domain:['East','Central','West'], range:['#4ecdc4','#f6a623','#a78bfa']},
             legend:{...LEG, title:'Region', orient:'right', symbolSize:65, labelFontSize:9}},
      opacity:{condition:{param:'mv_rep2', empty:true, value:1}, value:0.22},
      tooltip:[{field:'Rep',type:'nominal',title:'Rep'},
               {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:'$,.2f'},
               {field:'Region',type:'nominal',title:'Region'}]
    }
  };

  // ── MV6: Order Timeline with brush → linked bar ──
  const MV_timeline = {
    title:{text:'② Order Timeline — Brush to filter', color:'#9cb0d3', fontSize:11, anchor:'start'},
    data:{values: raw},
    vconcat:[
      {
        width:700, height:200,
        layer:[
          {
            params:[{name:'mv_brush', select:{type:'interval', encodings:['x']}}],
            mark:{type:'point', filled:true, opacity:0.82},
            encoding:{
              x:{field:'OrderDate', type:'temporal', title:null,
                 axis:{labelAngle:-35, labelFontSize:9, format:'%b %Y'}},
              y:{field:'Total', type:'quantitative', title:'Order Total ($)',
                 axis:{format:'$,.0f', labelFontSize:9}},
              size:{field:'Units', type:'quantitative', scale:{range:[30,800]}, legend:null},
              color:{field:'Item', type:'nominal', scale:iScale,
                     legend:{...LEG, title:'Item', orient:'right', symbolSize:65, labelFontSize:9}},
              opacity:{condition:{param:'mv_brush', empty:true, value:0.85}, value:0.15},
              tooltip:[{field:'OrderDate',type:'temporal',title:'Date',format:'%b %d, %Y'},
                       {field:'Rep',type:'nominal',title:'Rep'},
                       {field:'Item',type:'nominal',title:'Product'},
                       {field:'Units',type:'quantitative',title:'Units'},
                       {field:'Total',type:'quantitative',title:'Order Total ($)',format:'$,.2f'}]
            }
          },
          {
            mark:{type:'line', color:'#fb7185', strokeDash:[6,3], strokeWidth:1.5, opacity:0.6},
            encoding:{
              x:{field:'OrderDate', type:'temporal'},
              y:{field:'Total', type:'quantitative', aggregate:'mean'}
            }
          }
        ]
      },
      {
        width:700, height:140,
        mark:{type:'bar', cornerRadiusEnd:3},
        transform:[{filter:{param:'mv_brush', empty:true}}],
        encoding:{
          x:{field:'Item', type:'nominal', title:null,
             axis:{labelFontSize:10, labelColor:'#dce8fc'}},
          y:{field:'Total', type:'quantitative', aggregate:'sum', title:'Revenue ($)',
             axis:{format:'$,.0f', labelFontSize:9}},
          color:{field:'Item', type:'nominal', scale:iScale, legend:null},
          tooltip:[{field:'Item',type:'nominal',title:'Product'},
                   {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:'$,.2f'}]
        }
      }
    ],
    spacing:10
  };

  // ── MV7: Revenue Heatmap → linked monthly trend ──
  const MV_heatmap = {
    title:{text:'③ Revenue Heatmap — Region × Item', color:'#9cb0d3', fontSize:11, anchor:'start'},
    data:{values: raw},
    vconcat:[
      {
        width:700, height:110,
        params:[{name:'mv_cell', select:{type:'point', fields:['Item'], on:'click', clear:'dblclick'}}],
        mark:{type:'rect', cursor:'pointer', stroke:'#0b1324', strokeWidth:1.5},
        encoding:{
          x:{field:'Item', type:'nominal', title:null,
             axis:{labelFontSize:11, labelAngle:-15, labelColor:'#dce8fc'}},
          y:{field:'Region', type:'nominal', title:null,
             axis:{labelFontSize:11, labelColor:'#dce8fc'}},
          color:{field:'Total', type:'quantitative', aggregate:'sum', title:'Revenue ($)',
                 scale:{scheme:'blues'},
                 legend:{...LEG, title:'Revenue ($)', orient:'right', format:'$,.0f', gradientLength:80}},
          opacity:{condition:{param:'mv_cell', empty:true, value:1}, value:0.3},
          tooltip:[{field:'Region',type:'nominal',title:'Region'},
                   {field:'Item',type:'nominal',title:'Product'},
                   {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:'$,.2f'}]
        }
      },
      {
        width:700, height:180,
        transform:[{filter:{param:'mv_cell', empty:true}}],
        mark:{type:'line', point:{filled:true, size:40}, interpolate:'monotone', strokeWidth:1.8},
        encoding:{
          x:{field:'OrderDate', type:'temporal', timeUnit:'yearmonth', title:null,
             axis:{labelAngle:-35, labelFontSize:8, format:'%b %Y'}},
          y:{field:'Total', type:'quantitative', aggregate:'sum', title:'Revenue ($)',
             axis:{format:'$,.0f', labelFontSize:8}},
          color:{field:'Item', type:'nominal', scale:iScale,
                 legend:{...LEG, title:'Item', orient:'right', symbolSize:65, labelFontSize:9}},
          detail:{field:'Item', type:'nominal'},
          tooltip:[{field:'Item',type:'nominal',title:'Product'},
                   {field:'OrderDate',type:'temporal',timeUnit:'yearmonth',title:'Month',format:'%b %Y'},
                   {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:'$,.2f'}]
        }
      }
    ],
    spacing:10
  };

  // ── Final layout: nested hconcat inside vconcat ──
  const mvSpec = {
    $schema: SCHEMA,
    background: 'transparent',
    config: VG_CFG,
    resolve:{scale:{color:'independent', size:'independent'}},
    spacing: 22,
    vconcat:[
      // Row 1: Donut + Streamgraph
      { hconcat:[MV_donut, MV_stream], spacing:18, resolve:{scale:{color:'independent'}} },
      // Row 2: Trellis Histogram (full width)
      MV_hist,
      // Row 3: Bubble Map + Rep Bar
      { hconcat:[MV_bubble, MV_repbar], spacing:18, resolve:{scale:{color:'independent'}} },
      // Row 4: Order Timeline with brush
      MV_timeline,
      // Row 5: Heatmap + linked trend
      MV_heatmap
    ]
  };

  embed('chart-multiview', mvSpec)
    .then(res => {
      if (!res) { console.error('[multiview] embed failed'); return; }
      console.log('[multiview] rendered OK');
    })
    .catch(e => console.error('[multiview] error:', e));
}

// ══════════════════════════════════════════════════════════
// § 7  RENDER ALL + INIT
// ══════════════════════════════════════════════════════════
function renderAll() {
  const rows = getFiltered();
  updateKPIs(rows); updateFilterBadge();
  createDonutChart(rows); createStreamgraph(rows); createHistogram(rows);
  createBubbleMap(rows);
  createOrderTimeline(rows);
  createRevenueHeatmap(rows);
  createRepBarChart(rows);
}
function resetFilters() {
  STATE.region='All'; STATE.rep='All'; STATE.items.clear();
  document.getElementById('f-region').value='All';
  document.getElementById('f-rep').value='All';
  document.querySelectorAll('.item-btn').forEach(b=>b.classList.remove('active'));
  renderAll();
}
function initControls() {
  const repSel=document.getElementById('f-rep');
  if (repSel) { [...new Set(STATE.rawData.map(d=>d.Rep))].sort().forEach(rep => { const o=document.createElement('option'); o.value=rep; o.textContent=rep; repSel.appendChild(o); }); }
  const btnCont=document.getElementById('item-btns');
  if (btnCont) { ITEMS.forEach(item => { const btn=document.createElement('button'); btn.className='item-btn'; btn.textContent=item; btn.style.borderColor=ITEM_MAP[item]; btn.addEventListener('click',()=>{ if(STATE.items.has(item)){STATE.items.delete(item);btn.classList.remove('active');}else{STATE.items.add(item);btn.classList.add('active');} renderAll(); }); btnCont.appendChild(btn); }); }
  const regionSel=document.getElementById('f-region');
  if (regionSel) regionSel.addEventListener('change', e=>{STATE.region=e.target.value; renderAll();});
  if (repSel)    repSel.addEventListener('change',    e=>{STATE.rep=e.target.value;    renderAll();});
}
async function initDashboard() {
  STATE.rawData = await loadData();
  if (!STATE.rawData.length) { console.error('[init] No data loaded.'); return; }
  const dates=STATE.rawData.map(d=>d.OrderDate).sort();
  const reps=[...new Set(STATE.rawData.map(d=>d.Rep))];
  const hdrMeta=document.getElementById('hdr-meta');
  if (hdrMeta) hdrMeta.textContent=`HW_III.csv · ${STATE.rawData.length} transactions · ${dates[0].slice(0,7)} – ${dates[dates.length-1].slice(0,7)} · ${ITEMS.length} products · 3 regions · ${reps.length} reps`;
  initControls();
  renderAll();
  requestAnimationFrame(() => setTimeout(createMultiview, 150));
}
window.addEventListener('DOMContentLoaded', () => setTimeout(initDashboard, 120));