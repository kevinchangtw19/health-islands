/* =====================================================================
   健康群島：島嶼與活動清單
   這是整個網站「唯一的內容來源」。老師只要改這個檔，存檔後重新整理網頁就會看到。
   怎麼新增一座島、一個活動：請看 docs/islands-schema.md

   小提醒：
   - 文字要放在引號 '…' 裡；每一項後面記得加逗號。
   - 改壞了網頁會顯示「讀不到島嶼清單」，把最後一次的修改復原就好。

   島的狀態 status：      'open' 已開放　'building' 建設中
   活動的類型 type：      'game' 遊戲　'course' 課程
   活動的狀態 status：    'ready' 可玩　'prototype' 原型　'planned' 規劃中
                         'course-only' 課程已上線、遊戲規劃中
   地標 landmark：        'market' 市場　'sunhill' 陽光山丘　'lighthouse' 燈塔
                         'tree' 長高的樹　'track' 跑道　'village' 綠色社區
                         'signpost' 叉路口的路標（菸、酒、檳榔）
   ===================================================================== */

window.HEALTH_ISLANDS = {

  islands: [

    /* ── 1. 食力島 ─────────────────────────────────────────── */
    {
      id: 'food',
      name: { zh: '食力島', en: 'Food Island' },
      theme: { no: 5, zh: '人、食物與健康消費', codes: ['Ea', 'Eb'] },
      intro: '每天吃下肚的食物，都在幫身體充電。來學會把食物分類、聰明地選擇吧！',
      color: '#e8870b',
      landmark: 'market',
      status: 'open',
      activities: [
        {
          id: 'food-groups',
          title: { zh: '六大類食物分類挑戰', en: 'Food Group Challenge' },
          type: 'game',
          status: 'ready',
          art: 'foodgroups',
          summary: '營養午餐的食材全混在一起了！把每一樣食物放進正確的籃子，再說出你的理由。',
          grade: '7 上',
          unit: '第 3 單元第 1 章〈吃出好「食」力〉',
          performance: ['1a-Ⅳ-3', '1a-Ⅳ-4', '2b-Ⅳ-1', '4a-Ⅳ-1'],
          content: ['Ea-Ⅳ-1'],
          time: '第 1、2 節各用一回合；第三回合可當延伸或回家作業',
          link: 'games/food-groups/index.html',
          rounds: [
            { zh: '第一回合 先試試看', en: 'Round 1', query: 'round=1', note: '30 張・第 1 節' },
            { zh: '第二回合 原則挑戰', en: 'Round 2', query: 'round=2', note: '12 張＋理由・第 2 節' },
            { zh: '第三回合 進階挑戰', en: 'Round 3', query: 'round=3', note: '12 張・延伸' }
          ],
          paper: '遊戲首頁下方的「🖨 列印卡牌」（A4 每頁 20 張）和「🖨 紙本記錄表」。斷網時每組一副卡，在記錄表上打勾。',
          paperLinks: [
            { label: '列印卡牌', query: 'print=cards' },
            { label: '紙本記錄表', query: 'print=sheet' },
            { label: '老師答案卷', query: 'key=1' }
          ],
          download: '六大類食物分類挑戰.html'
        },
        {
          id: 'food-labels',
          title: { zh: '食品標示偵探', en: 'Food Label Detective' },
          type: 'game',
          status: 'planned',
          summary: '包裝背面那些小字在說什麼？學會看懂營養標示和成分。',
          grade: '7 上',
          unit: '第 3 單元第 1 章〈吃出好「食」力〉',
          performance: [],
          content: [],
          time: '',
          paper: ''
        },
        {
          id: 'eat-out',
          title: { zh: '外食聰明選', en: 'Smart Eating Out' },
          type: 'game',
          status: 'planned',
          summary: '早餐店、便利商店、夜市，怎麼選才吃得均衡？',
          grade: '7 上',
          unit: '第 3 單元第 1 章〈吃出好「食」力〉',
          performance: [],
          content: [],
          time: '',
          paper: ''
        },
        {
          id: 'power-plate',
          title: { zh: '吃出戰力', en: 'Fuel Up!' },
          type: 'game',
          status: 'planned',
          summary: '飲食和體位有什麼關係？幫同學設計一份有戰力的菜單。',
          grade: '',
          unit: '',
          performance: [],
          content: [],
          time: '',
          paper: ''
        }
      ]
    },

    /* ── 2. 心晴島 ─────────────────────────────────────────── */
    {
      id: 'mind',
      name: { zh: '心晴島', en: 'Wellbeing Island' },
      theme: { no: 6, zh: '身心健康與疾病預防', codes: ['Fa', 'Fb'] },
      intro: '健康不只是「沒生病」。把身體、心情和朋友都照顧好，每天都能是好天氣。',
      color: '#7c5ce0',
      landmark: 'sunhill',
      status: 'building',
      activities: [
        {
          id: 'health-meaning',
          title: { zh: '健康的意義：情境決策冒險', en: 'What Is Health? Choose Your Way' },
          type: 'game',
          status: 'ready',
          art: 'choices',
          summary: '你是剛升上國一的小安。開學第一週的 6 個選擇，會怎麼影響身體、心理、社會三條健康值？',
          grade: '7 上',
          unit: '第 1 單元第 1 章（健康的意義）',
          performance: ['1a-Ⅳ-1', '1b-Ⅳ-4', '2a-Ⅳ-2', '2b-Ⅳ-2', '4a-Ⅳ-2'],
          content: ['Fb-Ⅳ-1'],
          time: '',
          link: 'games/health-meaning/index.html',
          paper: '還沒有紙本版。這是單一檔案，可以先下載到平板，沒有網路也能玩。',
          download: '健康的意義_情境決策冒險.html'
        },
        {
          id: 'dawson',
          title: { zh: '全能健康王：健康偵探 Dawson', en: 'Health Detective: The Dawson Case' },
          type: 'game',
          status: 'ready',
          art: 'detective',
          summary: 'Dawson 一直流鼻水、頭痛，吃藥也好不了。蒐集線索，找出真正的原因。',
          grade: '7 上',
          unit: '第 1 單元第 1 章（健康的意義）',
          performance: ['1a-Ⅳ-1', '1b-Ⅳ-4', '2a-Ⅳ-2', '4a-Ⅳ-2'],
          content: ['Fb-Ⅳ-1'],
          time: '',
          link: 'games/dawson/index.html',
          paper: '還沒有紙本版。這是單一檔案，可以先下載到平板，沒有網路也能玩。',
          download: '全能健康王_健康偵探Dawson.html'
        },
        {
          id: 'dawson-rpg',
          title: { zh: '健康偵探 RPG：Dawson 之謎', en: 'Health Detective RPG' },
          type: 'game',
          status: 'prototype',
          art: 'rpg',
          summary: '選一位主角，在社區裡走動、和鄰居對話、找道具，一步步解開 Dawson 的謎。（探索型原型，還在調整中）',
          grade: '7 上',
          unit: '第 1 單元第 1 章（健康的意義）',
          performance: ['1a-Ⅳ-1', '1b-Ⅳ-4', '2a-Ⅳ-2', '4a-Ⅳ-2'],
          content: ['Fb-Ⅳ-1'],
          time: '',
          link: 'games/dawson-rpg/index.html',
          paper: '還沒有紙本版。這是單一檔案，可以先下載到平板，沒有網路也能玩。',
          download: '健康偵探RPG_Dawson之謎.html'
        },
        {
          id: 'sleep',
          title: { zh: '睡飽了沒', en: 'Did You Sleep Enough?' },
          type: 'game',
          status: 'planned',
          summary: '熬夜、早起、補眠，睡眠和作息怎麼影響一整天？',
          grade: '', unit: '', performance: [], content: [], time: '', paper: ''
        },
        {
          id: 'emotions',
          title: { zh: '情緒調色盤', en: 'My Feelings Palette' },
          type: 'game',
          status: 'planned',
          summary: '認識自己的情緒，找到適合自己的紓壓方法。',
          grade: '', unit: '', performance: [], content: [], time: '', paper: ''
        },
        {
          id: 'germs',
          title: { zh: '病從何來', en: 'Where Did It Start?' },
          type: 'game',
          status: 'planned',
          summary: '偵探風：追查傳染病從哪裡來、怎麼傳開，又該怎麼預防。',
          grade: '', unit: '', performance: [], content: [], time: '', paper: ''
        }
      ]
    },

    /* ── 3. 安全島 ─────────────────────────────────────────── */
    {
      id: 'safety',
      name: { zh: '安全島', en: 'Safety Island' },
      theme: { no: 2, zh: '安全生活與運動防護', codes: ['Ba'] },   // Bb（菸、酒、檳榔）2026-11-30 移到成癮物質島
      intro: '走路、騎車、運動都可能有危險。學會先看見危險，保護自己，也保護別人。',
      color: '#dc3b3b',
      landmark: 'lighthouse',
      status: 'building',
      activities: [
        {
          id: 'road-safety',
          title: { zh: '馬路如虎口', en: 'Stay Safe on the Road' },
          type: 'course',
          status: 'course-only',
          summary: '路權、視線死角、內輪差。這個主題已經在課堂上過，遊戲正在規劃中。',
          grade: '8 下',
          unit: '第 3 單元第 2 章〈馬路如虎口〉',
          performance: [],
          content: [],
          time: '',
          paper: ''
        },
        {
          id: 'say-no',
          title: { zh: '說不的勇氣', en: 'Brave Enough to Say No' },
          type: 'game',
          status: 'planned',
          summary: '朋友找你做不想做的事，怎麼拒絕才不傷感情？',
          grade: '', unit: '', performance: [], content: [], time: '', paper: ''
        }
      ]
    },

    /* ── 3-2. 成癮物質島（2026-11-30 新增：菸、酒、檳榔，領綱主題 2 的 Bb）── */
    {
      id: 'addiction',
      name: { zh: '成癮物質島', en: 'Substance Island' },
      theme: { no: 2, zh: '安全生活與運動防護：菸、酒、檳榔', codes: ['Bb'] },
      intro: '菸、酒、檳榔，為什麼有人會用？用了會怎樣？看看每個人的處境，也練習怎麼拒絕。',
      color: '#0b7d73',
      landmark: 'signpost',
      status: 'building',
      activities: [
        {
          id: 'driver-day',
          title: { zh: '司機的一天', en: 'A Driver\'s Day' },
          type: 'game',
          status: 'prototype',
          art: 'choices',
          summary: '坐上卡車駕駛座，凌晨 3 點出發。想睡、塞車、遲到扣錢、同事遞檳榔，你會怎麼選？準時送到、安全開車、晚上回家陪家人，能不能都做到？後半段換你當老闆，改變工作環境。',
          grade: '7 下',
          unit: '第 1 單元第 3 章〈紅脣危機〉',
          performance: ['1a-Ⅳ-3', '2a-Ⅳ-2', '3b-Ⅳ-4'],
          content: ['Bb-Ⅳ-3', 'Bb-Ⅳ-4', 'Bb-Ⅳ-5'],
          time: '約 10 分鐘（接簡報第37～41頁，兩人一台平板）',
          link: 'games/driver-day/index.html',
          paper: '遊戲首頁下方的「紙本版（老師用）」：老師唸情境，全班舉手投票，黑板記錄四個數字。課程資料夾另有《紅脣危機_紙本教具》的角色卡和情境卡。',
          paperLinks: [ { label: '紙本版（老師用）', query: 'print=1' } ],
          download: '司機的一天_情境決策遊戲.html'
        },
        {
          id: 'banquet',
          title: { zh: '喜宴散場', en: 'Before We Leave' },
          type: 'game',
          status: 'prototype',
          art: 'choices',
          summary: '喜宴快散場，喝了酒的舅舅拿起車鑰匙，要載大家回家。找線索、勸舅舅、提出回家的方法，讓大家平安回家。',
          grade: '7 下',
          unit: '第 1 單元第 2 章〈酒後誤事〉',
          performance: ['1a-Ⅳ-3', '2b-Ⅳ-1', '3b-Ⅳ-2', '3b-Ⅳ-3', '3b-Ⅳ-4', '4a-Ⅳ-3', '4b-Ⅳ-2', '4b-Ⅳ-3'],
          content: ['Bb-Ⅳ-3', 'Bb-Ⅳ-4', 'Bb-Ⅳ-5'],
          time: '約 8～10 分鐘（可以取代簡報第 32 頁的兩人演練；投影全班投票或平板）',
          link: 'games/banquet/index.html',
          paper: '遊戲首頁下方的「紙本版（老師用）」：老師唸情境，全班舉手投票，黑板記「舅舅願意聽」。課程資料夾另有《酒後誤事_紙本教具》的情境卡和平安回家卡。',
          paperLinks: [ { label: '紙本版（老師用）', query: 'print=1' } ],
          download: '喜宴散場_情境遊戲.html'
        }
      ]
    },

    /* ── 4. 青春島 ─────────────────────────────────────────── */
    {
      id: 'teen',
      name: { zh: '青春島', en: 'Teen Island' },
      theme: { no: 4, zh: '個人衛生與性教育', codes: ['Da', 'Db'] },
      intro: '身體和心情都在改變，這很正常。一起認識青春期，好好照顧自己。',
      color: '#d63c86',
      landmark: 'tree',
      status: 'building',
      activities: [
        {
          id: 'teen-station',
          title: { zh: '這一站，青春', en: 'Next Stop: Growing Up' },
          type: 'course',
          status: 'course-only',
          summary: '認識生殖器官、月經與夢遺、生理用品，再當一次「謠言偵探」。這個主題已經在課堂上過，遊戲正在規劃中。',
          grade: '7 上',
          unit: '第 2 單元第 1 章〈這一站，青春〉',
          performance: ['1a-Ⅳ-1', '1a-Ⅳ-4', '3a-Ⅳ-1', '4a-Ⅳ-1'],
          content: ['Db-Ⅳ-1', 'Db-Ⅳ-2', 'Db-Ⅳ-7'],
          time: '約 5 節（手冊建議 4 節）',
          paper: '課程資料夾裡的《紙本備案：提問卡・配對卡・貼文卡・證據卡》。'
        }
      ]
    },

    /* ── 5. 成長島 ─────────────────────────────────────────── */
    {
      id: 'growth',
      name: { zh: '成長島', en: 'Growth Island' },
      theme: { no: 1, zh: '生長、發展與體適能', codes: ['Aa'] },
      intro: '每個人長大的速度都不一樣。認識自己的成長，動起來，讓身體更有力。',
      color: '#1683c4',
      landmark: 'track',
      status: 'building',
      activities: []
    },

    /* ── 6. 環境島 ─────────────────────────────────────────── */
    {
      id: 'eco',
      name: { zh: '環境島', en: 'Eco Island' },
      theme: { no: 3, zh: '群體健康與運動參與', codes: ['Ca'] },
      intro: '健康也和身邊的人、社區和環境有關。一起讓大家住的地方更健康。',
      color: '#1f9a4b',
      landmark: 'village',
      status: 'building',
      activities: []
    }
  ]
};
