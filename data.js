/**
 * Speak口說 — TOEIC 600 (B1 實用中級) 五大旅遊與生活情境題庫
 * 校準原則：每句 6–12 個單字、高頻口語動詞與實用句型、附繁體中文翻譯、連音/重音提示與詞彙筆記。
 */

window.SPEAK_DATA = {
  scenarios: [
    {
      id: 'airport',
      title: '機場與海關',
      shortTitle: '機場海關',
      icon: '✈️',
      tagline: '報到選位、託運行李、入境應答',
      roles: [
        {
          id: 'airport-checkin',
          aiRole: '報到櫃檯地勤',
          aiRoleEn: 'Airline Check-in Agent',
          userRole: '搭機旅客',
          settingZh: '你正在桃園機場準備辦理登機手續與託運行李。',
          starterEn: 'Good morning! May I see your passport and booking, please?',
          starterZh: '早安！請問可以看一下您的護照和訂位紀錄嗎？',
          quickHints: [
            'Here is my passport. Could I get a window seat?',
            'I have one bag to check in today.'
          ]
        },
        {
          id: 'airport-customs',
          aiRole: '入境海關人員',
          aiRoleEn: 'Immigration Officer',
          userRole: '入境旅客',
          settingZh: '你剛抵達目的地機場，正在接受入境海關簡單提問。',
          starterEn: 'Welcome! What is the purpose of your trip today?',
          starterZh: '歡迎光臨！請問您今天來這裡的旅遊目的是什麼？',
          quickHints: [
            "I'm here for sightseeing for five days.",
            "I'm staying at a hotel downtown."
          ]
        }
      ],
      sentences: [
        {
          id: 'air-1',
          en: 'Could I get a window seat, please?',
          zh: '請問我可以選靠窗的座位嗎？',
          tip: 'Could I → cou-dai；get a → ge-da，語尾微上揚更親切',
          vocab: [
            { term: 'Could I get...', meaning: '請問我可以要…（最自然的禮貌開口）' },
            { term: 'window seat', meaning: '靠窗座位（走道位為 aisle seat）' }
          ]
        },
        {
          id: 'air-2',
          en: "I'm here for sightseeing for five days.",
          zh: '我來這裡觀光五天。',
          tip: "I'm here → aim-here；重音放在 SIGHT-seeing 與 FIVE",
          vocab: [
            { term: 'sightseeing', meaning: '觀光旅遊' },
            { term: 'for five days', meaning: '為期五天（搭配時間長度用 for）' }
          ]
        },
        {
          id: 'air-3',
          en: 'Where do I drop off my checked bag?',
          zh: '請問我要去哪裡託運行李？',
          tip: 'drop off → dro-poff；checked bag 的 d 輕唸不爆破',
          vocab: [
            { term: 'drop off', meaning: '放下、交寄託運' },
            { term: 'checked bag', meaning: '託運行李（手提行李為 carry-on）' }
          ]
        },
        {
          id: 'air-4',
          en: 'My flight got delayed by two hours.',
          zh: '我的班機延誤了兩個小時。',
          tip: 'got delayed → go(t)-de-LAYED；two hours 中間自然連音',
          vocab: [
            { term: 'get delayed', meaning: '被延誤（口語比 be delayed 更常用）' },
            { term: 'by two hours', meaning: '延誤了兩小時（差額用 by）' }
          ]
        },
        {
          id: 'air-5',
          en: 'Can I carry this power bank on board?',
          zh: '這個行動電源可以帶上飛機嗎？',
          tip: 'Can I → ca-nai；on board → on-BOARD',
          vocab: [
            { term: 'power bank', meaning: '行動電源' },
            { term: 'on board', meaning: '帶上飛機、在機艙內' }
          ]
        },
        {
          id: 'air-6',
          en: 'Excuse me, which gate is for Tokyo?',
          zh: '不好意思，往東京的是哪一個登機門？',
          tip: 'gate is → gay-tiz；重音落在 WHICH 與 TO-kyo',
          vocab: [
            { term: 'which gate', meaning: '哪一個登機門' },
            { term: 'is for + 地點', meaning: '前往某地的（航班／登機門）' }
          ]
        }
      ]
    },
    {
      id: 'hotel',
      title: '飯店住宿',
      shortTitle: '飯店住宿',
      icon: '🏨',
      tagline: '辦理入住、寄放行李、設施問題',
      roles: [
        {
          id: 'hotel-frontdesk',
          aiRole: '飯店櫃檯人員',
          aiRoleEn: 'Hotel Front Desk Receptionist',
          userRole: '入住旅客',
          settingZh: '你剛抵達飯店大廳，準備辦理入住或先寄放行李。',
          starterEn: 'Hello and welcome! Are you checking in with us today?',
          starterZh: '您好歡迎光臨！請問您今天是要辦理入住嗎？',
          quickHints: [
            'Hi, I have a reservation under Chen.',
            'What time does the hotel breakfast start?'
          ]
        },
        {
          id: 'hotel-service',
          aiRole: '飯店客房服務',
          aiRoleEn: 'Hotel Housekeeping Staff',
          userRole: '房客',
          settingZh: '你進房間後發現需要多要毛巾，或想詢問延遲退房。',
          starterEn: 'Front desk speaking. How can I help you in your room?',
          starterZh: '這裡是櫃檯。請問您的房間需要什麼協助嗎？',
          quickHints: [
            'Could we have two extra towels, please?',
            "The air conditioner in my room isn't working."
          ]
        }
      ],
      sentences: [
        {
          id: 'hot-1',
          en: 'Hi, I have a reservation under Chen.',
          zh: '嗨，我有訂房，訂房大名是陳。',
          tip: 'have a → ha-va；重音放在 re-ser-VA-tion',
          vocab: [
            { term: 'have a reservation', meaning: '有預訂房間／座位' },
            { term: 'under + 姓氏', meaning: '登記在某人名下' }
          ]
        },
        {
          id: 'hot-2',
          en: 'Can I leave my luggage here until check-in?',
          zh: '在入住前我可以先把行李寄放在這裡嗎？',
          tip: 'Can I → ca-nai；check-in 連音唸成 che-kin',
          vocab: [
            { term: 'leave... here', meaning: '把…寄放在這裡' },
            { term: 'until check-in', meaning: '直到辦理入住為止' }
          ]
        },
        {
          id: 'hot-3',
          en: 'What time does the hotel breakfast start?',
          zh: '請問飯店早餐是幾點開始？',
          tip: 'What time → wha-time；重音放在 TIME 與 BREAK-fast',
          vocab: [
            { term: 'What time does...', meaning: '…幾點開始／結束' },
            { term: 'start', meaning: '開始（口語最自然直接）' }
          ]
        },
        {
          id: 'hot-4',
          en: "The air conditioner in my room isn't working.",
          zh: '我房間裡的冷氣沒有在運轉。',
          tip: "air conditioner → air con-DI-shner；isn't 的 t 輕化",
          vocab: [
            { term: 'air conditioner', meaning: '冷氣空調（口語也常說 AC）' },
            { term: "isn't working", meaning: '壞了、沒運作' }
          ]
        },
        {
          id: 'hot-5',
          en: 'Could we have two extra towels, please?',
          zh: '請問可以再給我們兩條額外的毛巾嗎？',
          tip: 'two extra → two-EX-tra；towels 連唸接近 taulz',
          vocab: [
            { term: 'extra', meaning: '額外的、多加的' },
            { term: 'towel', meaning: '毛巾、浴巾' }
          ]
        },
        {
          id: 'hot-6',
          en: 'Is it possible to get a late check-out?',
          zh: '請問可以申請延遲退房嗎？',
          tip: 'Is it → i-zit；get a → ge-da；check-out → che-kout',
          vocab: [
            { term: 'Is it possible to...', meaning: '有可能…嗎？（委婉詢問）' },
            { term: 'late check-out', meaning: '延遲退房' }
          ]
        }
      ]
    },
    {
      id: 'restaurant',
      title: '餐廳點餐',
      shortTitle: '餐廳點餐',
      icon: '🍽️',
      tagline: '不吃牛肉忌口、問食材、點餐結帳',
      roles: [
        {
          id: 'rest-server',
          aiRole: '餐廳服務生',
          aiRoleEn: 'Friendly Restaurant Server',
          userRole: '用餐顧客',
          settingZh: '你剛坐下看菜單，想先確認餐點有沒有牛肉並點餐。',
          starterEn: 'Hi there! Ready to order, or do you have any questions about the menu?',
          starterZh: '嗨您好！準備好點餐了嗎？還是對菜單有任何問題？',
          quickHints: [
            "I don't eat beef. Do you have chicken?",
            'Does this soup have any beef or pork?'
          ]
        },
        {
          id: 'rest-cafe',
          aiRole: '咖啡廳店員',
          aiRoleEn: 'Coffee Shop Barista',
          userRole: '點餐顧客',
          settingZh: '你在人氣咖啡廳櫃檯點飲料與輕食，客製甜度與配料。',
          starterEn: 'Hey! What can I get started for you today?',
          starterZh: '嗨！今天想來點什麼呢？',
          quickHints: [
            "I'd like an iced latte with less sugar.",
            'Could I get this sandwich with no beef, please?'
          ]
        }
      ],
      sentences: [
        {
          id: 'res-1',
          en: "I don't eat beef. Do you have chicken?",
          zh: '我不吃牛肉。請問你們有雞肉料理嗎？',
          tip: "don't eat → don-teat；Do you → d'you；重音在 BEEF 與 CHI-cken",
          vocab: [
            { term: "I don't eat beef", meaning: '我不吃牛肉（最直白不會誤會）' },
            { term: 'Do you have...?', meaning: '請問你們有…嗎？' }
          ]
        },
        {
          id: 'res-2',
          en: 'Could I get this dish with no beef, please?',
          zh: '請問這道菜可以不要加牛肉嗎？',
          tip: 'Could I → cou-dai；no beef 清楚拉長母音強調忌口',
          vocab: [
            { term: 'this dish', meaning: '這道菜' },
            { term: 'with no beef', meaning: '不要加牛肉（也可用 without beef）' }
          ]
        },
        {
          id: 'res-3',
          en: 'Does this soup have any beef or pork?',
          zh: '請問這道湯裡面有含牛肉或豬肉嗎？',
          tip: 'have any → ha-veny；beef or → bee-for',
          vocab: [
            { term: 'Does... have any...?', meaning: '…裡面有含任何…嗎？（問成分必備）' },
            { term: 'pork', meaning: '豬肉' }
          ]
        },
        {
          id: 'res-4',
          en: 'What kind of meat is in this pasta?',
          zh: '這道義大利麵裡面用的是哪種肉？',
          tip: 'kind of → kin-da；meat is in → mee-ti-zin',
          vocab: [
            { term: 'what kind of', meaning: '哪一種' },
            { term: 'is in this...', meaning: '在這個…裡面（詢問配料成分）' }
          ]
        },
        {
          id: 'res-5',
          en: 'Could you tell me what is in this sauce?',
          zh: '可以告訴我這個醬汁裡有什麼成分嗎？',
          tip: 'Could you → cou-joo；what is in → wha-ti-zin',
          vocab: [
            { term: 'what is in...', meaning: '…裡面有什麼成分' },
            { term: 'sauce', meaning: '醬汁、沾醬' }
          ]
        },
        {
          id: 'res-6',
          en: "I'd like an iced latte with less sugar.",
          zh: '我想要一杯微糖的冰拿鐵。',
          tip: 'like an → lai-kan；iced latte 的 d 省略輕唸',
          vocab: [
            { term: "I'd like...", meaning: '我想要…（點餐禮貌句型）' },
            { term: 'with less sugar', meaning: '少糖、減糖' }
          ]
        },
        {
          id: 'res-7',
          en: 'Excuse me, can we get the bill, please?',
          zh: '不好意思，請問可以幫我們結帳嗎？',
          tip: 'get the → ge(t)-the；重音放在 BILL，語尾上揚有禮貌',
          vocab: [
            { term: 'get the bill', meaning: '結帳、拿帳單（美式也常用 the check）' },
            { term: 'Excuse me', meaning: '不好意思（禮貌引起注意）' }
          ]
        }
      ]
    },
    {
      id: 'shopping',
      title: '購物退稅',
      shortTitle: '購物退稅',
      icon: '🛍️',
      tagline: '試穿尺寸、詢問顏色、退稅付款',
      roles: [
        {
          id: 'shop-staff',
          aiRole: '服飾店店員',
          aiRoleEn: 'Clothing Store Associate',
          userRole: '逛街顧客',
          settingZh: '你在海外服飾店看中一件外套，想試穿並確認有沒有其他尺寸顏色。',
          starterEn: 'Hi! Let me know if you need another size or want to try anything on.',
          starterZh: '嗨！如果需要其他尺寸或想試穿都可以跟我說喔。',
          quickHints: [
            'Can I try this jacket on in medium?',
            'Do you have this shirt in another color?'
          ]
        },
        {
          id: 'shop-taxfree',
          aiRole: '百貨退稅櫃檯',
          aiRoleEn: 'Tax-Free Cashier',
          userRole: '外國旅客',
          settingZh: '你準備結帳，想詢問是否支援免稅／退稅與付款方式。',
          starterEn: 'Ready to check out? Do you have your passport with you today?',
          starterZh: '準備結帳了嗎？請問您今天有攜帶護照嗎？',
          quickHints: [
            'Is this store able to do tax-free shopping?',
            'Can I pay by credit card or cash?'
          ]
        }
      ],
      sentences: [
        {
          id: 'sho-1',
          en: 'Can I try this jacket on in medium?',
          zh: '請問我可以試穿這件外套的 M 號嗎？',
          tip: 'Can I → ca-nai；jacket on → ja-ke-ton',
          vocab: [
            { term: 'try... on', meaning: '試穿（衣物、鞋子）' },
            { term: 'in medium', meaning: 'M 號尺寸（大號 in large、小號 in small）' }
          ]
        },
        {
          id: 'sho-2',
          en: 'Do you have this shirt in another color?',
          zh: '這件上衣還有其他顏色嗎？',
          tip: 'shirt in another → shir-ti-na-NO-ther',
          vocab: [
            { term: 'in another color', meaning: '其他顏色的' },
            { term: 'shirt', meaning: '襯衫、上衣' }
          ]
        },
        {
          id: 'sho-3',
          en: 'Is this store able to do tax-free shopping?',
          zh: '請問這間店可以辦理退稅購物嗎？',
          tip: 'able to → a-ble-ta；重音在 TAX-free 與 SHO-pping',
          vocab: [
            { term: 'be able to', meaning: '可以、能夠' },
            { term: 'tax-free shopping', meaning: '免稅／退稅購物' }
          ]
        },
        {
          id: 'sho-4',
          en: 'How much do I need to spend for tax-free?',
          zh: '請問要消費滿多少才能退稅？',
          tip: 'do I → doo-wai；need to → nee-ta',
          vocab: [
            { term: 'need to spend', meaning: '需要消費、花費' },
            { term: 'for tax-free', meaning: '達到退稅資格' }
          ]
        },
        {
          id: 'sho-5',
          en: 'Can I pay by credit card or cash?',
          zh: '請問我可以用信用卡或現金付款嗎？',
          tip: 'card or → car-dor；重音落在 CRE-dit 與 CASH',
          vocab: [
            { term: 'pay by credit card', meaning: '刷信用卡付款' },
            { term: 'cash', meaning: '現金' }
          ]
        },
        {
          id: 'sho-6',
          en: 'Wait a minute, let me check it out.',
          zh: '等一下，讓我看看這個。',
          tip: 'Wait a → wai-da；check it out → check-i-tout',
          vocab: [
            { term: 'Wait a minute', meaning: '等一下、稍等片刻' },
            { term: 'check it out', meaning: '看看、瞧一瞧（超常用口語）' }
          ]
        }
      ]
    },
    {
      id: 'smalltalk',
      title: '日常閒聊',
      shortTitle: '日常閒聊',
      icon: '💬',
      tagline: '週末近況、約喝咖啡、輕鬆破冰',
      roles: [
        {
          id: 'talk-coworker',
          aiRole: '外國同事 Sam',
          aiRoleEn: 'Friendly Coworker Sam',
          userRole: '同事',
          settingZh: '週一早上在茶水間遇到外國同事，輕鬆聊週末與工作近況。',
          starterEn: 'Hey! Good to see you. How was your weekend?',
          starterZh: '嗨！很高興見到你。你週末過得怎麼樣？',
          quickHints: [
            "It was nice! I've been really busy with work this week.",
            'Do you want to grab coffee after lunch?'
          ]
        },
        {
          id: 'talk-friend',
          aiRole: '語言交換夥伴 Alex',
          aiRoleEn: 'Language Partner Alex',
          userRole: '英文學習者',
          settingZh: '你和語言交換夥伴在咖啡廳聊天，聊聊今天天氣與練英文的近況。',
          starterEn: 'Nice weather today, right? What have you been up to lately?',
          starterZh: '今天天氣真好對吧？你最近都在忙些什麼呢？',
          quickHints: [
            "I'm trying to practice my English every day.",
            "That sounds great! Let's do it next time."
          ]
        }
      ],
      sentences: [
        {
          id: 'sml-1',
          en: 'How was your weekend? Did you go anywhere?',
          zh: '你週末過得怎樣？有去哪裡玩嗎？',
          tip: 'Did you → di-joo；重音落在 WEEK-end 與 A-ny-where',
          vocab: [
            { term: 'How was your weekend?', meaning: '你週末過得如何？（週一萬用破冰）' },
            { term: 'go anywhere', meaning: '去任何地方' }
          ]
        },
        {
          id: 'sml-2',
          en: "I've been really busy with work this week.",
          zh: '我這週工作一直都很忙。',
          tip: "I've been → aiv-bin；重音放在 REA-lly、BI-zy、WORK",
          vocab: [
            { term: "I've been...", meaning: '我最近一直…（描述近況超自然）' },
            { term: 'busy with work', meaning: '忙於工作' }
          ]
        },
        {
          id: 'sml-3',
          en: 'Do you want to grab coffee after lunch?',
          zh: '午餐後要不要一起去買杯咖啡？',
          tip: 'want to → wan-na；coffee after 自然連音不斷開',
          vocab: [
            { term: 'grab coffee', meaning: '買杯咖啡、喝杯咖啡（比 drink 更道地）' },
            { term: 'after lunch', meaning: '午餐後' }
          ]
        },
        {
          id: 'sml-4',
          en: 'The weather has been so nice all week.',
          zh: '這整週的天氣一直都超好的。',
          tip: 'has been → haz-bin；nice all → nai-sall',
          vocab: [
            { term: 'weather', meaning: '天氣' },
            { term: 'all week', meaning: '整個星期' }
          ]
        },
        {
          id: 'sml-5',
          en: "I'm trying to practice my English every day.",
          zh: '我正試著每天練習我的英文。',
          tip: 'trying to → try-ing-ta；every day 唸 ev-ry-DAY',
          vocab: [
            { term: 'trying to...', meaning: '試著、努力去…' },
            { term: 'practice my English', meaning: '練習我的英文' }
          ]
        },
        {
          id: 'sml-6',
          en: "That sounds great! Let's do it next time.",
          zh: '聽起來超棒！我們下次一起吧。',
          tip: 'do it → doo-wit；next time 的 t 合併唸 nex-time',
          vocab: [
            { term: 'That sounds great!', meaning: '聽起來真棒！（超萬用回應）' },
            { term: 'next time', meaning: '下次' }
          ]
        }
      ]
    }
  ]
};
