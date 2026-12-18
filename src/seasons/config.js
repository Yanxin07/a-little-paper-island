/* 四季配置:每种季节只声明「颜色 + 密度 + 动态」三类参数。
布局(树位、草坡、岩石、溪流路线)在 scene.js 中固定,四季共用。 */

// 秋季的树色分类:seed%4 决定每棵树的类别,避免整岛同色
export const AUTUMN_TONES = ['#d9a860', '#c2874f', '#e8b455', '#b57049'];   // 金黄 / 赭橙 / 亮黄 / 暖赭
export const SEASONS = {
  spring: {
    label: '春', cn: '溪边初醒', en: 'SPRING', enLine: 'SPRING CREEK, AWAKE',
    line: '风翻开嫩叶，春天沿着溪水走来。',
    windLine: '风起了，听树叶轻轻翻页。',
    rippleText: '一点涟漪，慢慢散开。',
    sky: '#eef2db', ground: '#e7e9df',
    water: '#8ebfc5', deep: '#6a9fae',
    grass: '#c6d6b1', crest: '#d6dfb4',
    leaf: '#7ea86b', dark: '#4a7358', light: '#a8c98a',
    ink: '#635644', shadow: '#657551',
    trunk: '#8e8061',
    flowerPalette: ['#f1e8d2', '#f2e9d5', '#f0d18f', '#e9d5c9'],
    leafDensity: 0.62,           // 春:叶量中等偏疏,枝干可见
    life: 'butterfly',           // 蝴蝶
    snow: 0, ice: 0, fruit: 0,
  },
  summer: {
    label: '夏', cn: '绿荫渐深', en: 'SUMMER', enLine: 'SUMMER SHADE, DEEPENING',
    line: '树影慢慢移动，溪水替午后降温。',
    windLine: '风起了，树影慢慢移过两岸。',
    rippleText: '一点涟漪，慢慢散开。',
    sky: '#e9f0d8', ground: '#e4e8d6',
    water: '#78aba9', deep: '#5c9692',
    grass: '#a8c48a', crest: '#c2d4a6',
    leaf: '#4d7358', dark: '#3a6350', light: '#86a770',
    ink: '#635644', shadow: '#5f7451',
    trunk: '#8e8061',
    flowerPalette: ['#e9e4be', '#f2e9d5'],
    leafDensity: 1.0,            // 夏:叶量最满
    life: 'dragonfly',           // 蜻蜓
    snow: 0, ice: 0, fruit: 1,   // 树上结果实
  },
  autumn: {
    label: '秋', cn: '落叶沿溪', en: 'AUTUMN', enLine: 'AUTUMN LEAVES, DRIFTING',
    line: '叶子把颜色留下，风把时间带走。',
    windLine: '风起了，几片叶子跟着风走。',
    rippleText: '一点涟漪，慢慢散开。',
    sky: '#eee6d2', ground: '#e8e3d2',
    water: '#8ea8b0', deep: '#74909c',
    grass: '#c9b57a', crest: '#d9c9a0',
    leaf: '#d08a3c', dark: '#a06a34', light: '#f0c060',
    ink: '#635644', shadow: '#7a6a4d',
    trunk: '#8e8061',
    flowerPalette: ['#d9bf82', '#cbb06f'],
    leafDensity: 0.75,           // 秋:叶量略疏
    life: 'leaffall',            // 落叶
    snow: 0, ice: 0, fruit: 0,
  },
  winter: {
    label: '冬', cn: '薄雪留白', en: 'WINTER', enLine: 'WINTER SNOW, STILL',
    line: '雪落得很轻，小岛暂时安静下来。',
    windLine: '风起了，枯草轻轻摇。',
    rippleText: '一点涟漪，慢慢散开。',
    sky: '#e4ebe9', ground: '#e6e9e4',
    water: '#a4bcc7', deep: '#84a4b2',
    grass: '#dde2d8', crest: '#e3e7dd',
    leaf: '#5d7266', dark: '#4a5f54', light: '#8fa394',
    ink: '#5d564a', shadow: '#8a9484',
    trunk: '#8e8061',
    flowerPalette: [],
    leafDensity: 0.55,           // 冬:叶冠仍在,盖上厚雪
    life: 'snow',                // 雪花
    snow: 1, ice: 1, fruit: 0,
  },
};

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
