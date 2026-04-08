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
// § 4  GROUP A — MANDATORY CHARTS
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
  const mappedRows = rows.map(r => ({...r, Month: r.OrderDate.slice(0,7)}));
  const m = [...new Set(mappedRows.map(r => r.Month))].sort();

  embed('chart-stream', {
    $schema: SCHEMA, width: 'container', height: 260,
    data: { values: mappedRows },
    transform: [{ aggregate: [{ op: "sum", field: "Total", as: "rev" }], groupby: ["Month", "Item"] }],
    params: [{ name: "hov_s", select: { type: "point", fields: ["Item"], on: "mouseover", clear: "mouseout" } }],
    mark: { type: "area", interpolate: "monotone", fillOpacity: 0.88 },
    encoding: {
      x: { field: "Month", type: "ordinal", sort: m, axis: { title: null, labelAngle: -42, labelFontSize: 9 } },
      y: { field: "rev", type: "quantitative", stack: "center", axis: { title: "Revenue ($)" } },
      color: { field: "Item", type: "nominal", scale: { domain: ITEMS, range: ITEM_COLORS }, legend: { ...LEG, title: "Product (hover)", orient: "right" } },
      opacity: { condition: { param: "hov_s", value: 1 }, value: 0.1 },
      tooltip: [{ field: "Item", title: "Product" }, { field: "Month", title: "Month" }, { field: "rev", format: "$,.2f", title: "Revenue" }]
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
// § 5  GROUP B — INTERACTIVE CHARTS
// ══════════════════════════════════════════════════════════

// ── Chart 4: Revenue Bubble Map ──
let bubbleAxisMode = 'cost'; 
let bubbleLegendFilter = null;

function createBubbleMap(rows) {
  const el = document.getElementById('chart-bubble'); if (!el) return;
  if (!rows.length) { el.innerHTML='<p style="color:var(--muted);padding:20px;font-size:12px;">No data.</p>'; return; }
  
  const btnWrap = document.getElementById('bubble-axis-btns');
  if (btnWrap && !btnWrap.dataset.init) {
    btnWrap.dataset.init = '1';
    btnWrap.innerHTML = `
      <button class="chart-toggle-btn active" id="bubble-btn-cost" onclick="setBubbleAxis('cost')">Cost vs Revenue</button>
      <button class="chart-toggle-btn" id="bubble-btn-units" onclick="setBubbleAxis('units')">Units vs Revenue</button>`;
  }
  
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

// ── Chart 5: Order Timeline ──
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

// ── Chart 7: Animated Rep Bar ──
let repBarMetric = 'Total';    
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

  const metricLabel = {'Total':'Total Revenue ($)','Units':'Units Sold','Count':'Order Count','Avg':'Avg Order Value ($)'};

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
// § 6  MULTIVIEW — 7 Charts rendered into CSS grid
// ══════════════════════════════════════════════════════════
function createMultiview() {
  const raw = STATE.rawData; if (!raw.length) return;
  const iScale = {domain:ITEMS, range:ITEM_COLORS};
  const iLeg   = {...LEG, orient:'right', title:'Product', labelFontSize:10, symbolSize:72};
  const iL = {field:'Item', type:'nominal', scale:iScale, legend:iLeg};

  // ── MV1: Rep Donut ──
  const MV_donut = {
    title:{text:'Revenue by Rep', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:240, height:280,
    data:{values: raw},
    transform:[
      { aggregate:[{ op:'sum', field:'Total', as:'rev' }], groupby:['Rep'] }
    ],
    params:[{name:'click_rep', select:{type:'point', fields:['Rep'], on:'click', clear:'dblclick'}}],
    mark:{type:'arc', innerRadius:60, outerRadius:110, stroke:'#081124', strokeWidth:2, cursor:'pointer'},
    encoding:{
      theta:{field:'rev', type:'quantitative'},
      color:{field:'Rep', type:'nominal', scale:{scheme:'tableau10'},
             legend:{...LEG, title:'Rep', labelFontSize:10, symbolSize:80, orient:'bottom', columns:3}},
      opacity:{condition:{param:'click_rep', empty:true, value:1}, value:0.15},
      tooltip:[
        {field:'Rep', type:'nominal', title:'Representative'},
        {field:'rev', type:'quantitative', title:'Revenue ($)', format:'$,.2f'}
      ]
    }
  };

  // ── MV2: Streamgraph ──
  const mappedRaw = raw.map(r => ({...r, Month: r.OrderDate.slice(0,7)}));
  const m = [...new Set(mappedRaw.map(r => r.Month))].sort();

  const MV_stream = {
    title:{text:'Revenue Streams Over Time', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width: 'container', height: 240,
    data: { values: mappedRaw },
    transform: [{ aggregate: [{ op: "sum", field: "Total", as: "rev" }], groupby: ["Month", "Item"] }],
    params: [{ name: "hov_s_mv", select: { type: "point", fields: ["Item"], on: "mouseover", clear: "mouseout" } }],
    mark: { type: "area", interpolate: "monotone", fillOpacity: 0.88 },
    encoding: {
      x: { field: "Month", type: "ordinal", sort: m, axis: { title: null, labelAngle: -42, labelFontSize: 9 } },
      y: { field: "rev", type: "quantitative", stack: "center", axis: { title: "Revenue ($)" } },
      color: { field: "Item", type: "nominal", scale: { domain: ITEMS, range: ITEM_COLORS }, legend: { ...LEG, title: "Product (hover)", orient: "right" } },
      opacity: { condition: { param: "hov_s_mv", value: 1 }, value: 0.1 },
      tooltip: [{ field: "Item", title: "Product" }, { field: "Month", title: "Month" }, { field: "rev", format: "$,.2f", title: "Revenue" }]
    }
  };

  // ── MV3: Trellis Histogram ──
  const MV_hist = {
    title:{text:'Units Distribution per Product', color:'#9cb0d3', fontSize:11, anchor:'start'},
    data:{values: raw},
    facet:{field:'Item', type:'nominal', columns:5,
           header:{labelColor:'#dbe8ff', labelFont:'Inter', labelFontSize:11, titleColor:'transparent'}},
    spec:{
      width:150, height:115,
      layer:[
        {mark:{type:'bar', color:'#22d3ee', opacity:0.75, cornerRadiusEnd:2},
         encoding:{
           x:{field:'Units', type:'quantitative', bin:{maxbins:7}, title:'Units', axis:{labelFontSize:8}},
           y:{aggregate:'count', type:'quantitative', title:'Count', axis:{labelFontSize:8}}
         }},
        {mark:{type:'rule', color:'#fb7185', strokeWidth:2.5, strokeDash:[5,3]},
         encoding:{x:{field:'Units', aggregate:'mean', type:'quantitative'}}},
        {mark:{type:'text', dy:-8, fontSize:9, color:'#fb7185', fontWeight:700},
         encoding:{x:{field:'Units', aggregate:'mean', type:'quantitative'}, y:{value:0},
                   text:{field:'Units', aggregate:'mean', type:'quantitative', format:'.0f'}}}
      ]
    },
    resolve:{scale:{x:'independent', y:'independent'}}
  };

  // ── MV4: Bubble Map ──
  const MV_bubble = {
    title:{text:'① Bubble Map — Unit Cost × Total', color:'#9cb0d3', fontSize:11, anchor:'start'},
    width:'container', height:280,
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
    width:'container', height:280,
    data:{values: raw},
    params:[{name:'mv_rep2', select:{type:'point', fields:['Rep'], on:'click', clear:'dblclick'}}],
    mark:{type:'bar', cursor:'pointer', cornerRadiusEnd:3},
    encoding:{
      y:{field:'Rep', type:'nominal', sort:'-x', title:null, axis:{labelFontSize:11, labelColor:'#dce8fc'}},
      x:{field:'Total', type:'quantitative', aggregate:'sum', title:'Total Revenue ($)',
         axis:{format:'$,.0f', labelFontSize:9}},
      color:{field:'Region', type:'nominal',
             scale:{domain:['East','Central','West'], range:['#4ecdc4','#f6a623','#a78bfa']},
             legend:{...LEG, title:'Region', orient:'right', symbolSize:65, labelFontSize:10}},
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
        width:'container', height:200,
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
        width:'container', height:140,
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
        width:'container', height:110,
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
        width:'container', height:200,
        transform:[{filter:{param:'mv_cell', empty:true}}],
        mark:{type:'line', point:{filled:true, size:40}, interpolate:'monotone', strokeWidth:1.8},
        encoding:{
          x:{field:'OrderDate', type:'temporal', timeUnit:'yearmonth', title:null,
             axis:{labelAngle:-35, labelFontSize:9, format:'%b %Y'}},
          y:{field:'Total', type:'quantitative', aggregate:'sum', title:'Revenue ($)',
             axis:{format:'$,.0f', labelFontSize:9}},
          color:{field:'Item', type:'nominal', scale:iScale,
                 legend:{...LEG, title:'Item', orient:'right', symbolSize:65, labelFontSize:10}},
          detail:{field:'Item', type:'nominal'},
          tooltip:[{field:'Item',type:'nominal',title:'Product'},
                   {field:'OrderDate',type:'temporal',timeUnit:'yearmonth',title:'Month',format:'%b %Y'},
                   {field:'Total',type:'quantitative',aggregate:'sum',title:'Revenue ($)',format:'$,.2f'}]
        }
      }
    ],
    spacing:12
  };

  const mvOpt = {...EMBED_OPT};
  const mvSpec = (spec) => ({$schema:SCHEMA, background:'transparent', config:VG_CFG, ...spec});

  vegaEmbed('#mv-donut', mvSpec(MV_donut), mvOpt).catch(e=>console.error('[mv-donut]',e));
  vegaEmbed('#mv-stream', mvSpec(MV_stream), mvOpt).catch(e=>console.error('[mv-stream]',e));
  vegaEmbed('#mv-hist', mvSpec({...MV_hist, resolve:{scale:{x:'independent',y:'independent'}}}), mvOpt).catch(e=>console.error('[mv-hist]',e));
  vegaEmbed('#mv-bubble', mvSpec(MV_bubble), mvOpt).catch(e=>console.error('[mv-bubble]',e));
  vegaEmbed('#mv-repbar', mvSpec(MV_repbar), mvOpt).catch(e=>console.error('[mv-repbar]',e));
  vegaEmbed('#mv-timeline', mvSpec({ ...MV_timeline, width: 'container' }), mvOpt).catch(e=>console.error('[mv-timeline]',e));
  vegaEmbed('#mv-heatmap', mvSpec(MV_heatmap), mvOpt).catch(e=>console.error('[mv-heatmap]',e));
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
