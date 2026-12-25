// 極光市中央駅の3つの路線
const TLines = [
  { id: 'city', name: '市内線', en: 'CITY LINE', col: '#40e0a0', no: '1・2番線', gate: '東改札', plat: 3, stops: KWARDS.filter(w => w.id !== 'kst').map(w => ({ id: w.id, name: w.name, at: w.at, w })) },
  { id: 'area', name: '広域線', en: 'REGIONAL', col: '#ff8a3c', no: '3・4番線', gate: '西改札', plat: 1, stops: [{ id: 'tst', name: '黄昏駅' }] },
  { id: 'exp', name: '都市間高速鉄道', en: 'INTERCITY', col: '#9a80ff', no: '5・6番線', gate: '東改札', plat: 2, stops: [{ id: 'yami', name: '夕闇市' }], plan: '延伸予定' },
];
