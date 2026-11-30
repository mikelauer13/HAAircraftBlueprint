/*
 * ORD-focused aircraft planform catalogue for HAAircraftBlueprint.
 *
 * The selection prioritizes the aircraft groups with the most reported
 * operations at O'Hare in the City of Chicago's June 2026 fleet-mix report.
 * The report aggregates subtypes, so this is coverage prioritization rather
 * than a claimed ranking of individual ICAO type codes.
 *
 * Geometry is a compact, original blueprint-style planform approximation.
 * Length/span measurements are sourced from the MIT-licensed Wingspan project;
 * see the project README and licenses/WINGSPAN-LICENSE before redistribution.
 */
(function (root) {
  'use strict';

  const families = {
    '737':  { wingY:.36, root:.23, tip:.035, sweep:25, tailY:.79, tailSpan:.42, tailRoot:.12, tailTip:.04, tailSweep:22, engine:'wing', engines:2, body:.105 },
    'a320': { wingY:.36, root:.23, tip:.04, sweep:25, tailY:.79, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:22, engine:'wing', engines:2, body:.105 },
    'a220': { wingY:.37, root:.22, tip:.04, sweep:26, tailY:.80, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:23, engine:'wing', engines:2, body:.103 },
    'ejet': { wingY:.39, root:.22, tip:.04, sweep:25, tailY:.80, tailSpan:.38, tailRoot:.12, tailTip:.04, tailSweep:24, engine:'rear', engines:2, body:.080 },
    'crj':  { wingY:.40, root:.20, tip:.035, sweep:26, tailY:.82, tailSpan:.35, tailRoot:.12, tailTip:.04, tailSweep:25, engine:'rear', engines:2, body:.078 },
    '757':  { wingY:.37, root:.22, tip:.04, sweep:25, tailY:.80, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:23, engine:'wing', engines:2, body:.100 },
    '767':  { wingY:.38, root:.22, tip:.045, sweep:29, tailY:.81, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:25, engine:'wing', engines:2, body:.110 },
    '777':  { wingY:.38, root:.22, tip:.045, sweep:31, tailY:.82, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:26, engine:'wing', engines:2, body:.115 },
    '787':  { wingY:.37, root:.22, tip:.045, sweep:32, tailY:.81, tailSpan:.39, tailRoot:.12, tailTip:.04, tailSweep:26, engine:'wing', engines:2, body:.108 },
    '747':  { wingY:.36, root:.23, tip:.045, sweep:37, tailY:.82, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:25, engine:'wing', engines:4, body:.115 },
    'a330': { wingY:.38, root:.22, tip:.045, sweep:30, tailY:.81, tailSpan:.40, tailRoot:.12, tailTip:.04, tailSweep:25, engine:'wing', engines:2, body:.112 },
    'a350': { wingY:.37, root:.22, tip:.045, sweep:32, tailY:.81, tailSpan:.39, tailRoot:.12, tailTip:.04, tailSweep:26, engine:'wing', engines:2, body:.108 }
  };

  // [display name, length metres, wingspan metres, planform family]
  const raw = {
    B736:['Boeing 737-600',31.24,34.32,'737'], B737:['Boeing 737-700',33.63,35.79,'737'],
    B738:['Boeing 737-800',39.47,35.79,'737'], B739:['Boeing 737-900',42.11,35.79,'737'],
    B37M:['Boeing 737 MAX 7',35.56,35.90,'737'], B38M:['Boeing 737 MAX 8',39.52,35.90,'737'], B39M:['Boeing 737 MAX 9',42.16,35.90,'737'],
    A318:['Airbus A318',31.44,34.10,'a320'], A319:['Airbus A319',33.84,34.10,'a320'], A320:['Airbus A320',37.57,34.10,'a320'], A321:['Airbus A321',44.51,34.10,'a320'],
    A19N:['Airbus A319neo',33.84,35.80,'a320'], A20N:['Airbus A320neo',37.57,35.80,'a320'], A21N:['Airbus A321neo / XLR',44.51,35.80,'a320'],
    BCS1:['Airbus A220-100',35.00,35.10,'a220'], BCS3:['Airbus A220-300',38.71,35.10,'a220'],
    E170:['Embraer E170',29.90,26.00,'ejet'], E75L:['Embraer E175',31.68,28.65,'ejet'], E75S:['Embraer E175',31.68,28.65,'ejet'],
    CRJ2:['Bombardier CRJ200',26.77,21.21,'crj'], CRJ7:['Bombardier CRJ700 / CRJ550',32.30,23.24,'crj'], CRJ9:['Bombardier CRJ900',36.20,24.85,'crj'],
    B752:['Boeing 757-200',47.32,38.05,'757'], B753:['Boeing 757-300',54.43,38.05,'757'],
    B762:['Boeing 767-200',48.51,47.57,'767'], B763:['Boeing 767-300',54.94,47.57,'767'], B764:['Boeing 767-400',61.37,51.92,'767'],
    B772:['Boeing 777-200',63.73,60.93,'777'], B77L:['Boeing 777-200LR',63.73,64.80,'777'], B77W:['Boeing 777-300ER',73.86,64.80,'777'],
    B788:['Boeing 787-8',56.72,60.12,'787'], B789:['Boeing 787-9',62.81,60.12,'787'], B78X:['Boeing 787-10',68.28,60.12,'787'],
    B744:['Boeing 747-400',70.66,64.44,'747'], B748:['Boeing 747-8',76.25,68.40,'747'],
    A332:['Airbus A330-200',58.82,60.30,'a330'], A333:['Airbus A330-300',63.69,60.30,'a330'], A339:['Airbus A330-900neo',63.66,64.00,'a330'],
    A359:['Airbus A350-900',66.80,64.75,'a350'], A35K:['Airbus A350-1000',73.79,64.75,'a350']
  };
  const catalogue = Object.freeze(Object.fromEntries(Object.entries(raw).map(([code, row]) => [code, Object.freeze({
    code, name:row[0], length:row[1], span:row[2], geometry:families[row[3]]
  })])));

  function polygon(points, scale, top) {
    return points.map((p, i) => (i ? 'L ' : 'M ') + (260+p[0]*scale).toFixed(1) + ' ' + (top+p[1]*scale).toFixed(1)).join(' ') + ' Z';
  }
  function draw(typeCode, heading, modelName) {
    let key = String(typeCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (key === 'CRJ550' || key === 'CL65') key = 'CRJ7';
    let model = catalogue[key];
    const modelText = String(modelName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!model && /crj550|crj700/.test(modelText)) model = catalogue.CRJ7;
    if (!model && /crj900/.test(modelText)) model = catalogue.CRJ9;
    if (!model && /737800/.test(modelText)) model = catalogue.B738;
    if (!model && /a320/.test(modelText)) model = catalogue.A320;
    if (!model && /a321/.test(modelText)) model = catalogue.A321;
    if (!model && /a319/.test(modelText)) model = catalogue.A319;
    if (!model) return null;

    const g = model.geometry, length = model.length, span = model.span, half = span*.49;
    const scale = Math.min(212/length, 212/span), top = 125-length*scale/2;
    const wingY=length*g.wingY, root=length*g.root, tip=length*g.tip;
    const wingSweep=Math.tan(g.sweep*Math.PI/180)*half;
    const wing=[[-root/2,wingY],[-half,wingY+wingSweep],[-half,wingY+wingSweep+tip],[-root/2,wingY+root],[root/2,wingY+root],[half,wingY+wingSweep+tip],[half,wingY+wingSweep],[root/2,wingY]];
    const tailHalf=span*g.tailSpan/2, tailY=length*g.tailY, tailRoot=length*g.tailRoot, tailTip=length*g.tailTip;
    const tailSweep=Math.tan(g.tailSweep*Math.PI/180)*tailHalf;
    const tail=[[-tailRoot/2,tailY],[-tailHalf,tailY+tailSweep],[-tailHalf,tailY+tailSweep+tailTip],[-tailRoot/2,tailY+tailRoot],[tailRoot/2,tailY+tailRoot],[tailHalf,tailY+tailSweep+tailTip],[tailHalf,tailY+tailSweep],[tailRoot/2,tailY]];
    const bodyWidth=span*g.body, bottom=top+length*scale;
    const body='M 260 '+top.toFixed(1)+' C '+(260-bodyWidth*.22).toFixed(1)+' '+(top+length*scale*.04).toFixed(1)+' '+(260-bodyWidth*.5).toFixed(1)+' '+(top+length*scale*.09).toFixed(1)+' '+(260-bodyWidth*.5).toFixed(1)+' '+(top+length*scale*.18).toFixed(1)+' L '+(260-bodyWidth*.48).toFixed(1)+' '+(bottom-length*scale*.12).toFixed(1)+' Q 260 '+(bottom-length*scale*.04).toFixed(1)+' '+(260+bodyWidth*.48).toFixed(1)+' '+(bottom-length*scale*.12).toFixed(1)+' L '+(260+bodyWidth*.5).toFixed(1)+' '+(top+length*scale*.18).toFixed(1)+' C '+(260+bodyWidth*.5).toFixed(1)+' '+(top+length*scale*.09).toFixed(1)+' '+(260+bodyWidth*.22).toFixed(1)+' '+(top+length*scale*.04).toFixed(1)+' 260 '+top.toFixed(1)+' Z';
    const pods=[];
    if (g.engine==='wing') {
      const podY=top+(wingY+root*.52)*scale, rx=Math.max(3.2,span*scale*.036), ry=Math.max(7,length*scale*.055);
      (g.engines===4?[.25,.42]:[.32]).forEach(p=>[-1,1].forEach(side=>pods.push('<ellipse class="engine" cx="'+(260+side*half*p*scale).toFixed(1)+'" cy="'+podY.toFixed(1)+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'"/>')));
    } else {
      const podY=top+length*scale*.78, rx=Math.max(3.2,span*scale*.038), ry=length*scale*.055;
      [-1,1].forEach(side=>pods.push('<ellipse class="engine" cx="'+(260+side*(bodyWidth*.52+rx*.65)).toFixed(1)+'" cy="'+podY.toFixed(1)+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'"/>'));
    }
    const h=Number(heading), rotate=Number.isFinite(h)?'rotate('+h+' 260 125)':'';
    const line='<path class="detail" d="M 260 '+(top+length*scale*.16).toFixed(1)+' V '+(top+length*scale*.91).toFixed(1)+' M '+(260-half*.92*scale).toFixed(1)+' '+(top+wingY*scale+root*scale*.70).toFixed(1)+' H '+(260+half*.92*scale).toFixed(1)+'"/>';
    return '<g transform="'+rotate+'">'+pods.join('')+'<path class="airframe" d="'+polygon(wing,scale,top)+'"/><path class="airframe" d="'+polygon(tail,scale,top)+'"/><path class="airframe" d="'+body+'"/>'+line+'</g>';
  }

  root.HAAircraftBlueprintLibrary = Object.freeze({ catalogue, draw });
})(typeof window !== 'undefined' ? window : globalThis);
