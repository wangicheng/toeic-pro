import type { Part2Question } from '../types/toeic';

// 30 ETS-aligned Part 2 questions focusing on negative questions, tag questions,
// declarative statements, and indirect/question-back workplace responses.
export const PART2_ETS_PHASE1_QUESTIONS: Part2Question[] = [
  {
    "id": "p2-91",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Didn't you submit your vacation request to your supervisor yet?",
    "questionZh": "你還沒把休假申請送給主管嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "Yes, she requested a copy of the schedule.",
      "I sent it through the HR portal yesterday morning.",
      "We're going to a coastal resort in August."
    ],
    "choicesZh": [
      "是的，她要求一份行程表副本。",
      "我昨天早上已經透過人資系統送出了。",
      "我們八月要去一間海濱度假村。"
    ],
    "answer": 1,
    "trapWords": [
      "request / requested",
      "vacation / resort"
    ],
    "trapTip": "遇到否定疑問句 `Didn't you...?` 別被開頭的 `not` 搞混，先抓核心動作 `submit your vacation request`；(A) 換成動詞 `requested`、(C) 只聯想到度假地點，皆為常見干擾。",
    "explanationZh": "(B) 直接交代「昨天早上已透過人資系統送出」，清楚回應是否提出休假申請。(A) 重複字根 `requested` 卻談論別的事項；(C) 雖呼應 `vacation`，但回答的是旅遊地點而非申請狀態。"
  },
  {
    "id": "p2-92",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Aren't we supposed to confirm the dinner reservation for the visiting clients?",
    "questionZh": "我們不是應該要確認來訪客戶的晚餐訂位嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "The clients visited our factory last spring.",
      "No, I haven't finished my dinner yet.",
      "Elena called the restaurant about an hour ago."
    ],
    "choicesZh": [
      "客戶去年春天參觀過我們的工廠。",
      "還沒，我晚餐還沒吃完。",
      "Elena 大約一小時前就打電話給餐廳了。"
    ],
    "answer": 2,
    "trapWords": [
      "visiting / visited",
      "dinner"
    ],
    "trapTip": "聽到 `Aren't we supposed to...?` 確認待辦事項時，正解常直接說明「某同事剛剛已經處理好了」，不一定會出現 `Yes` 或 `No`。",
    "explanationZh": "(C) 說明 Elena 一小時前已致電餐廳，自然回應訂位確認已完成。(A) 利用 `visited` 搭配過去時態干擾；(B) 重複 `dinner` 卻變成吃晚餐的個人進度，答非所問。"
  },
  {
    "id": "p2-93",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Hasn't the technician fixed the conference room projector yet?",
    "questionZh": "技師還沒修好會議室的投影機嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "She's still waiting for a replacement lens to arrive.",
      "Yes, the technical manual is on the top shelf.",
      "The project deadline was moved to Friday."
    ],
    "choicesZh": [
      "她還在等替換用的鏡頭送來。",
      "是的，技術手冊在最上層書架上。",
      "專案截止日改到星期五了。"
    ],
    "answer": 0,
    "trapWords": [
      "technician / technical",
      "projector / project"
    ],
    "trapTip": "注意高頻字根與音近陷阱：`technician`（技師）vs `technical`（技術的）、`projector`（投影機）vs `project`（專案）。問設備修好沒，常以「還在等零件」間接回答還沒。",
    "explanationZh": "(A) 說明技師仍在等待替換鏡頭，合理交代投影機尚未修好的原因。(B) 借用 `technical` 講手冊位置；(C) 用音近字 `project` 偷換 `projector`，兩者皆離題。"
  },
  {
    "id": "p2-94",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Wasn't that duplicate charge removed from our monthly invoice?",
    "questionZh": "我們月結發票上那筆重複扣款不是已經移除了嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "You can charge your phone near the counter.",
      "No, Accounting is still processing the refund.",
      "They moved to a bigger office last month."
    ],
    "choicesZh": [
      "你可以在櫃檯附近幫手機充電。",
      "還沒，會計部仍在處理退款。",
      "他們上個月搬到更大的辦公室了。"
    ],
    "answer": 1,
    "trapWords": [
      "charge (扣款/充電)",
      "removed / moved"
    ],
    "trapTip": "小心商務多義字 `charge`：在帳單語境指「費用／扣款」，不是手機「充電」！同時提防 `removed`（移除）被 `moved`（搬家）干擾。",
    "explanationZh": "(B) 直接否定並說明會計部還在辦理退款，與重複扣款的帳務情境完全相符。(A) 曲解 `charge` 為充電；(C) 以 `moved` 與 `month` 拼湊出無關的搬家句子。"
  },
  {
    "id": "p2-95",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Don't you think we should cancel our unused software subscriptions?",
    "questionZh": "你不覺得我們應該取消那些沒在用的軟體訂閱嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "Definitely—they're costing us hundreds of dollars every quarter.",
      "The doctor wrote a prescription for cold medicine.",
      "No, the seminar wasn't canceled after all."
    ],
    "choicesZh": [
      "當然——它們每季都花掉我們好幾百美元。",
      "醫生開了一張感冒藥的處方箋。",
      "沒有，研討會最後並沒有取消。"
    ],
    "answer": 0,
    "trapWords": [
      "subscriptions / prescription",
      "cancel / canceled"
    ],
    "trapTip": "`Don't you think...?` 用於徵詢對方是否贊同某建議，正解常以 `Definitely`、`I agree` 或提出反對理由回應。留意音近字 `subscription`（訂閱）vs `prescription`（處方箋）。",
    "explanationZh": "(A) 表示高度贊同並點出每季都在燒錢的理由，完美呼應取消未用訂閱的提議。(B) 利用音近字 `prescription` 設陷阱；(C) 重複 `canceled` 卻談論研討會，主詞完全不符。"
  },
  {
    "id": "p2-96",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Haven't you received the updated travel itinerary from the agency?",
    "questionZh": "你還沒收到旅行社寄來的更新版行程表嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "They'll receive the award at tonight's banquet.",
      "My luggage is already packed by the front door.",
      "Let me check my spam folder—I haven't seen it."
    ],
    "choicesZh": [
      "他們今晚將在晚宴上領獎。",
      "我的行李已經打包好放在前門旁了。",
      "我檢查一下垃圾郵件匣——我還沒看到。"
    ],
    "answer": 2,
    "trapWords": [
      "received / receive",
      "travel / luggage"
    ],
    "trapTip": "詢問是否收到文件或信件時，職場常見自然回應是「我還沒看到，讓我查一下信箱／垃圾郵件匣 (`spam folder`)」。別被 `travel` 聯想到 `luggage` 帶偏！",
    "explanationZh": "(C) 回應尚未看到信件並打算檢查垃圾郵件匣，完全貼合收信確認的語境。(A) 重複 `receive` 卻變成領獎；(B) 雖屬出差情境，但行李打包好與是否收到行程表無關。"
  },
  {
    "id": "p2-97",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Isn't this espresso machine still covered under the manufacturer's warranty?",
    "questionZh": "這台義式濃縮咖啡機不是還在原廠保固期內嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "The cover story came out in yesterday's issue.",
      "I'll have a medium latte with oat milk, please.",
      "Only for the first year, and we bought it in 2023."
    ],
    "choicesZh": [
      "封面故事刊登在昨天的那一期。",
      "麻煩給我一杯中杯燕麥奶拿鐵。",
      "只有第一年有保固，而我們是 2023 年買的。"
    ],
    "answer": 2,
    "trapWords": [
      "covered / cover",
      "espresso / latte"
    ],
    "trapTip": "高頻多義陷阱：`covered under warranty`（在保固涵蓋範圍內）vs `cover story`（封面故事）。(C) 沒說 `No`，而是用年份事實暗指「已經過保」。",
    "explanationZh": "(C) 說明保固僅限第一年且購買年份已過，間接回答「不在保固內」。(A) 曲解 `covered` 為雜誌封面；(B) 只抓住咖啡關鍵字變成點餐，明顯離題。"
  },
  {
    "id": "p2-98",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Wouldn't it be faster to take the company shuttle from the subway station?",
    "questionZh": "從捷運站搭公司接駁車不是會比較快嗎？",
    "questionType": "否定疑問句",
    "choices": [
      "Normally yes, but it stops running after six o'clock.",
      "Please shut the conference room door behind you.",
      "My morning commute takes about forty minutes."
    ],
    "choicesZh": [
      "平常是這樣沒錯，但六點過後就停駛了。",
      "麻煩順手把會議室的門關上。",
      "我早上的通勤時間大約要四十分鐘。"
    ],
    "answer": 0,
    "trapWords": [
      "shuttle / shut",
      "subway / commute"
    ],
    "trapTip": "`Wouldn't it be...?` 常帶出建議或比較，回答時很常見「平常是沒錯，但現在有個限制 (`Normally yes, but...`)」。留意近音字 `shuttle`（接駁車）vs `shut`（關上）。",
    "explanationZh": "(A) 先肯定接駁車平常較快，再補充六點後停駛的限制，邏輯嚴密。(B) 以音近字 `shut` 混淆 `shuttle`；(C) 只談個人早上通勤時長，未回應是否改搭接駁車。"
  },
  {
    "id": "p2-99",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The showroom renovation is going to finish ahead of schedule, isn't it?",
    "questionZh": "展示間的翻修工程會比預定進度提早完工，對吧？",
    "questionType": "附加問句",
    "choices": [
      "Go straight ahead and turn left at the stairs.",
      "Actually, a tile shortage pushed it back by two weeks.",
      "Yes, I scheduled a tour of the building yesterday."
    ],
    "choicesZh": [
      "直走到底，在樓梯口左轉。",
      "其實磁磚缺貨把進度往後延了兩週。",
      "是的，我昨天預約了一場大樓導覽。"
    ],
    "answer": 1,
    "trapWords": [
      "ahead of schedule / straight ahead",
      "schedule / scheduled"
    ],
    "trapTip": "附加問句常用來向對方求證，當實際情況相反時，正解常以 `Actually...` 開頭委婉更正！小心 `ahead of schedule`（超前進度）被 `straight ahead`（直走）和 `scheduled`（預約）干擾。",
    "explanationZh": "(B) 用 `Actually` 更正進度非但沒提前，反而因磁磚缺貨延後兩週，直接對應完工時程。(A) 把 `ahead` 曲解為指路方向；(C) 重複 `schedule` 字根卻談預約導覽，答非所問。"
  },
  {
    "id": "p2-100",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Marcus sent the revised product brochure to the printer, didn't he?",
    "questionZh": "Marcus 已經把修訂後的產品簡介手冊送交印刷廠了，對吧？",
    "questionType": "附加問句",
    "choices": [
      "Yes, we should have five hundred copies by Thursday.",
      "I'm not sure what the revised store hours are.",
      "He printed out the attendance sheet this morning."
    ],
    "choicesZh": [
      "對，我們星期四前應該就會拿到五百份印好的手冊。",
      "我不確定修改後的營業時間是幾點。",
      "他今天早上把簽到表印出來了。"
    ],
    "answer": 0,
    "trapWords": [
      "brochure / sure",
      "revised",
      "printer / printed"
    ],
    "trapTip": "小心發音與原字雙重陷阱：`brochure` 結尾音近 `sure`，且 (B) 重複 `revised`、(C) 重複 `printed` 卻換成別的文件（簽到表），務必聽清主旨！",
    "explanationZh": "(A) 確認已送印並補充週四前可拿到五百份成品，前後呼應最自然。(B) 拼湊音近字 `sure` 與原字 `revised` 離題；(C) 說的是印簽到表，與產品手冊送印無關。"
  },
  {
    "id": "p2-101",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The logistics team will relocate the extra stock to the north warehouse, won't they?",
    "questionZh": "物流團隊會把多餘的庫存移到北區倉庫，不是嗎？",
    "questionType": "附加問句",
    "choices": [
      "We're out of stock on the medium-sized jackets.",
      "The house on North Street just went up for sale.",
      "Only if the shelving units pass inspection tomorrow."
    ],
    "choicesZh": [
      "我們中號外套目前缺貨。",
      "北街那棟房子剛掛牌出售。",
      "前提是貨架明天要通過安全檢查。"
    ],
    "answer": 2,
    "trapWords": [
      "stock",
      "warehouse / house",
      "north / North Street"
    ],
    "trapTip": "附加問句不一定要回答 `Yes` 或 `No`，常以條件式 `Only if...`（只有在…前提下）說明執行條件。拆字陷阱 `warehouse` → `house`、`north` → `North Street` 幾乎必錯。",
    "explanationZh": "(C) 指出移倉的前提是明天貨架須通過檢查，精準回應未來計畫是否執行。(A) 重複 `stock` 卻變成門市缺貨；(B) 拆解 `north` 與 `house` 講房地產買賣，完全無關。"
  },
  {
    "id": "p2-102",
    "part": "part2",
    "difficulty": "advanced",
    "question": "You haven't dropped off your medical forms at the clinic yet, have you?",
    "questionZh": "你應該還沒把醫療表格交去診所吧，對嗎？",
    "questionType": "附加問句",
    "choices": [
      "I dropped my umbrella in the parking garage.",
      "Actually, I handed them to the receptionist this morning.",
      "The clinical trial begins next September."
    ],
    "choicesZh": [
      "我把雨傘掉在停車場了。",
      "其實我今天早上已經親手交給櫃檯人員了。",
      "臨床試驗明年九月才會開始。"
    ],
    "answer": 1,
    "trapWords": [
      "dropped off / dropped",
      "clinic / clinical"
    ],
    "trapTip": "片語辨析：`drop off`＝順道送交（不是東西掉落 `drop`！）。面對否定附加問句，若其實已經做完，常以 `Actually, I handed them to...` 澄清事實。",
    "explanationZh": "(B) 以 `Actually` 更正對方猜測，說明今早已交給診所櫃檯人員，與 `dropped off` 完美同義替換。(A) 誤用 `dropped` 講弄掉雨傘；(C) 用同字根 `clinical` 帶開話題。"
  },
  {
    "id": "p2-103",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The employee cafeteria was remodeled over the winter break, wasn't it?",
    "questionZh": "員工餐廳在寒假期間重新整修過了，對吧？",
    "questionType": "附加問句",
    "choices": [
      "Let's take a quick break before the next session.",
      "She's been working as a model since college.",
      "Yes, they added a salad bar and doubled the seating."
    ],
    "choicesZh": [
      "我們在下一場開始前先休息一下吧。",
      "她從大學起就一直擔任模特兒。",
      "對，他們加了沙拉吧，座位也多了一倍。"
    ],
    "answer": 2,
    "trapWords": [
      "break (假期/休息)",
      "remodeled / model"
    ],
    "trapTip": "留意詞幹拆解陷阱：`remodeled`（整修）常被拆成 `model`（模特兒），`winter break`（寒假）則常被換成 `take a break`（短暫休息）。",
    "explanationZh": "(C) 肯定回答並具體描述整修後的改變（新增沙拉吧、座位加倍），語意最連貫。(A) 利用 `break` 一字多義干擾；(B) 抓住 `model` 音節偏題至職業介紹。"
  },
  {
    "id": "p2-104",
    "part": "part2",
    "difficulty": "advanced",
    "question": "This expense report needs the department head's signature, doesn't it?",
    "questionZh": "這份費用報銷單需要部門主管簽名，不是嗎？",
    "questionType": "附加問句",
    "choices": [
      "Not for amounts under two hundred dollars.",
      "The weather report calls for heavy rain tonight.",
      "It was a very expensive renovation project."
    ],
    "choicesZh": [
      "兩百美元以下的金額不需要。",
      "氣象預報說今晚會下大雨。",
      "那是一項非常昂貴的翻修工程。"
    ],
    "answer": 0,
    "trapWords": [
      "report",
      "expense / expensive"
    ],
    "trapTip": "職場規章題很常考「例外門檻」的簡短答法，例如 `Not for amounts under...`（低於…元不需要）。別被 `report` 與 `expense / expensive` 同字根混淆。",
    "explanationZh": "(A) 直接說明兩百美元以下免主管簽核，精準回答報銷規定。(B) 把 `expense report` 偷換成 `weather report`；(C) 用 `expensive` 干擾 `expense`，兩者皆離題。"
  },
  {
    "id": "p2-105",
    "part": "part2",
    "difficulty": "advanced",
    "question": "We can check our luggage at the hotel front desk before check-in, can't we?",
    "questionZh": "我們在辦理入住前可以先在飯店櫃檯寄放行李，對吧？",
    "questionType": "附加問句",
    "choices": [
      "Yes, I wrote a check for the deposit yesterday.",
      "Of course—the bellhop will store your bags for free.",
      "The desk in my office needs a new lamp."
    ],
    "choicesZh": [
      "對，我昨天開了一張押金支票。",
      "當然可以——行李員會免費幫你保管行李。",
      "我辦公室的桌子需要一盞新檯燈。"
    ],
    "answer": 1,
    "trapWords": [
      "check (寄放/支票)",
      "front desk / desk"
    ],
    "trapTip": "超高頻一字多義：`check luggage`（託運／寄放行李）vs `write a check`（開支票）！飯店情境必背字 `bellhop`（行李員）常做為 `luggage` 的同義呼應。",
    "explanationZh": "(B) 以 `Of course` 確認可以寄放，並用 `store your bags` 呼應 `check our luggage`。(A) 把 `check` 曲解為支票；(C) 只重複 `desk` 卻談論辦公室檯燈，文不對題。"
  },
  {
    "id": "p2-106",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The dentist's office called to move your Tuesday appointment to Thursday.",
    "questionZh": "牙醫診所打電話來，想把你星期二的預約改到星期四。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "My office is just down the hall on the right.",
      "Yes, we moved into this building three years ago.",
      "That's actually better—I have a client call on Tuesday anyway."
    ],
    "choicesZh": [
      "我的辦公室就在走廊盡頭右手邊。",
      "對，我們三年前搬進這棟大樓的。",
      "那其實更好——反正我星期二本來就有客戶電話會議。"
    ],
    "answer": 2,
    "trapWords": [
      "office",
      "move / moved"
    ],
    "trapTip": "陳述句沒有問號，核心考法是「聽懂對方轉達的訊息，並選出合理反應」。注意 `move an appointment`（改期）vs `move into a building`（搬進去）。",
    "explanationZh": "(C) 接受改期並順勢說出週二剛好有客戶電話會議，是最自然的反應。(A) 重複 `office` 回答位置；(B) 曲解 `move` 為搬遷且搭配錯誤的 `Yes`。"
  },
  {
    "id": "p2-107",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The elevator in the east wing is out of order again.",
    "questionZh": "東側翼樓的電梯又故障了。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "I'll take the stairs then—it's only two flights up.",
      "We already placed an order for more printer paper.",
      "Our east coast warehouse handles those shipments."
    ],
    "choicesZh": [
      "那我走樓梯好了——反正也才兩層樓。",
      "我們已經下單訂了更多影印紙。",
      "那些貨品是由我們東岸倉庫處理的。"
    ],
    "answer": 0,
    "trapWords": [
      "out of order / placed an order",
      "east"
    ],
    "trapTip": "必背片語 `out of order`＝故障停用，千萬別被 `place an order`（下訂單）混淆！聽到電梯故障，最常見的反應就是改走樓梯 (`take the stairs`) 或改搭另一部電梯。",
    "explanationZh": "(A) 面對電梯故障立刻決定改走樓梯，且補充「才兩層樓」，完全符合情境。(B) 利用 `order` 一字多義設陷阱；(C) 只抓到 `east` 就跳去講東岸倉庫出貨。"
  },
  {
    "id": "p2-108",
    "part": "part2",
    "difficulty": "advanced",
    "question": "A package for the design team just arrived at the reception desk.",
    "questionZh": "有一個寄給設計團隊的包裹剛送到接待櫃檯。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "The hotel reception starts at seven thirty tonight.",
      "Great, that must be the fabric samples we ordered.",
      "They packed all the trade show displays yesterday."
    ],
    "choicesZh": [
      "飯店的歡迎酒會今晚七點半開始。",
      "太好了，那一定是我們訂的布料樣品。",
      "他們昨天把所有商展陳列架都打包好了。"
    ],
    "answer": 1,
    "trapWords": [
      "reception (櫃檯/酒會)",
      "package / packed"
    ],
    "trapTip": "注意商務多義字：`reception desk`（接待櫃檯）vs `reception`（歡迎酒會），以及 `package`（包裹）vs `packed`（打包）。聽到包裹送達，正解常是推測包裹內容或去領取。",
    "explanationZh": "(B) 開心推斷那正是團隊訂的布料樣品，與設計團隊收到包裹的情境高度契合。(A) 偷換 `reception` 字義為酒會；(C) 以 `packed` 音近字根混淆並談論不同事件。"
  },
  {
    "id": "p2-109",
    "part": "part2",
    "difficulty": "advanced",
    "question": "The morning commuter train is delayed by at least forty minutes due to signal repairs.",
    "questionZh": "早上的通勤火車因為號誌維修，至少誤點四十分鐘。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "They trained six new technicians last week.",
      "I'll sign the repair contract before noon.",
      "Thanks for the heads-up—I'll work from home until noon."
    ],
    "choicesZh": [
      "他們上週培訓了六名新技師。",
      "我中午前會簽署維修合約。",
      "謝謝提前通知——那我中午前先在家工作好了。"
    ],
    "answer": 2,
    "trapWords": [
      "train / trained",
      "signal / sign",
      "repairs / repair"
    ],
    "trapTip": "經典多義與近音三重陷阱：`train`（火車）vs `trained`（培訓）、`signal`（號誌）vs `sign`（簽名）。必背職場口語 `heads-up`＝事先提醒／通知。",
    "explanationZh": "(C) 感謝對方提醒誤點並迅速調整為上午居家辦公，是最寫實的職場應變。(A) 曲解 `train` 為培訓；(B) 拼湊 `sign` 與 `repair` 轉移到簽合約。"
  },
  {
    "id": "p2-110",
    "part": "part2",
    "difficulty": "advanced",
    "question": "We've been getting several complaints about cracks in the latest ceramic mug batch.",
    "questionZh": "我們陸續收到好幾起客訴，反映最新一批陶瓷馬克杯有裂痕。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "Let's pause shipping until Quality Control inspects the kiln.",
      "The bakery makes a fresh batch of croissants at dawn.",
      "She arrived late for the morning production meeting."
    ],
    "choicesZh": [
      "我們先暫停出貨，等品管部門檢查窯爐再說。",
      "那家麵包店每天黎明都會烤一批新鮮可頌。",
      "她早上的生產會議遲到了。"
    ],
    "answer": 0,
    "trapWords": [
      "batch",
      "latest / late"
    ],
    "trapTip": "聽到製造業「產品瑕疵／客訴」陳述句，正解通常是立刻「暫停出貨 (`pause shipping`)」或「請品管 (`Quality Control`) 檢驗」。小心 `batch`（批次）被套去麵包店。",
    "explanationZh": "(A) 提出先暫停出貨並由品管檢查燒製窯爐，完全對應陶瓷杯裂痕客訴。(B) 重複 `batch` 卻講烘焙可頌；(C) 用 `late` 混淆 `latest`，與產品瑕疵無關。"
  },
  {
    "id": "p2-111",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Tickets for Saturday's symphony concert are nearly sold out.",
    "questionZh": "星期六交響樂音樂會的門票快賣完了。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "You can pick up your parking ticket at the gate.",
      "Then I'd better grab two seats online right now.",
      "The soloist performed in Vienna last autumn."
    ],
    "choicesZh": [
      "你可以在入口處領取停車票卡。",
      "那我最好現在馬上上網搶兩個位子。",
      "那位獨奏家去年秋天在維也納演出過。"
    ],
    "answer": 1,
    "trapWords": [
      "Tickets / parking ticket",
      "symphony / soloist"
    ],
    "trapTip": "聽到「門票快售罄 (`nearly sold out`)」這類急迫訊息，正解常以 `Then I'd better...`（那我最好趕快…）接續立即行動。小心 `ticket` 被偷換成停車券。",
    "explanationZh": "(B) 聽到快賣完後決定立刻上網購票，邏輯銜接最自然。(A) 利用 `ticket` 換成停車票；(C) 雖同屬音樂演出背景，但未對門票快售完做出任何回應。"
  },
  {
    "id": "p2-112",
    "part": "part2",
    "difficulty": "advanced",
    "question": "There's a discrepancy between the purchase order and the vendor's final invoice.",
    "questionZh": "採購單和廠商最終發票上的金額有出入。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "I'll pull up both documents and call their billing department.",
      "The speaker had a very clear, steady voice.",
      "She finally purchased a house near the river."
    ],
    "choicesZh": [
      "我把兩份文件調出來，再打給他們的帳務部門確認。",
      "那位講者的聲音非常清晰沉穩。",
      "她終於在河邊買了一棟房子。"
    ],
    "answer": 0,
    "trapWords": [
      "invoice / voice",
      "purchase / purchased",
      "final / finally"
    ],
    "trapTip": "商務核心字 `discrepancy`（差異／出入）、`pull up`（在電腦調出檔案）。務必避開超高頻音近字 `invoice`（發票）vs `voice`（聲音）以及 `purchase / final` 字根干擾。",
    "explanationZh": "(A) 主動調閱兩份文件並聯繫廠商帳務部核對，是處理帳單差異的標準做法。(B) 用 `voice` 干擾 `invoice`；(C) 借用 `finally` 與 `purchased` 講買房，完全離題。"
  },
  {
    "id": "p2-113",
    "part": "part2",
    "difficulty": "advanced",
    "question": "I noticed the cafeteria ran out of vegetarian sandwiches before twelve thirty.",
    "questionZh": "我注意到餐廳的素食三明治在十二點半前就賣完了。",
    "questionType": "陳述句＋職場反應",
    "choices": [
      "There's a notice about the parking lot closure by the door.",
      "She ran a marathon in under four hours.",
      "I'll mention it to the kitchen manager so they prepare more."
    ],
    "choicesZh": [
      "門口有一張關於停車場關閉的公告。",
      "她在四小時內跑完了一場馬拉松。",
      "我會跟廚房經理反映一下，請他們多準備一些。"
    ],
    "answer": 2,
    "trapWords": [
      "noticed / notice",
      "ran out of / ran"
    ],
    "trapTip": "雙重詞義陷阱：`noticed`（動詞：注意到）vs `notice`（名詞：公告）；`ran out of`（用完／售罄）vs `ran a marathon`（跑馬拉松）。",
    "explanationZh": "(C) 回應會向廚房經理反映以增加備貨量，直接解決素食餐點過早售罄的問題。(A) 把 `noticed` 偷換成門口張貼的停車場公告；(B) 曲解 `ran` 為跑步，與餐廳供餐無關。"
  },
  {
    "id": "p2-114",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Where can I find the updated onboarding checklist for new hires?",
    "questionZh": "我在哪裡可以找到更新版的新人報到檢核表？",
    "questionType": "間接反問回應",
    "choices": [
      "The store is hiring part-time cashiers for the holidays.",
      "Have you checked the shared HR folder on the intranet?",
      "Yes, we updated the company logo in January."
    ],
    "choicesZh": [
      "這家店正在為節慶檔期招募兼職收銀員。",
      "你找過公司內網的人資共用資料夾了嗎？",
      "是的，我們一月更新了公司標誌。"
    ],
    "answer": 1,
    "trapWords": [
      "hires / hiring",
      "updated",
      "Yes"
    ],
    "trapTip": "回答 `Where` 問句時，不一定直接說「在某處」，用反問句 `Have you checked + 地點？` 提醒對方去哪裡找是非常道地的正解！同時牢記 `Wh-` 問句不選 `Yes` 開頭。",
    "explanationZh": "(B) 以反問句指引對方去公司內網的人資共用資料夾尋找，自然回答 `Where`。(A) 利用 `hiring` 混淆 `new hires`（新進員工）；(C) 用 `Yes` 回答 `Where` 且談論更新商標，必錯。"
  },
  {
    "id": "p2-115",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Are you joining us for the client dinner in Kyoto tomorrow night?",
    "questionZh": "明晚在京都的客戶晚宴你會一起來嗎？",
    "questionType": "間接反問回應",
    "choices": [
      "Doesn't my return flight leave at six thirty?",
      "I joined the engineering team two years ago.",
      "The restaurant serves traditional seafood dishes."
    ],
    "choicesZh": [
      "我的回程班機不是六點半起飛嗎？",
      "我兩年前加入了工程團隊。",
      "那家餐廳供應傳統海鮮料理。"
    ],
    "answer": 0,
    "trapWords": [
      "joining / joined",
      "dinner / restaurant"
    ],
    "trapTip": "高階聽力常見「以反問句委婉拒絕」：被問 `Are you joining us...?` 時，反問 `Doesn't my return flight leave...?` 其實是在暗示時間衝突、沒辦法參加！留意過去式 `joined` (B) 干擾。",
    "explanationZh": "(A) 反問自己回程班機的起飛時間，間接指出行程衝突而無法赴宴。(B) 過去式 `joined` 與加入團隊無關明晚聚餐；(C) 只描述餐廳菜色，未回答本人是否出席。"
  },
  {
    "id": "p2-116",
    "part": "part2",
    "difficulty": "advanced",
    "question": "When will the packaging line be back up and running?",
    "questionZh": "包裝產線什麼時候會恢復運作？",
    "questionType": "間接轉介回應",
    "choices": [
      "Please stand behind the yellow safety line.",
      "Last Tuesday afternoon, right after lunch.",
      "You'd have to ask the floor technician—he's still testing the motor."
    ],
    "choicesZh": [
      "請站在黃色安全線後方。",
      "上週二下午，剛吃過午餐的時候。",
      "你得問現場技師——他還在測試馬達。"
    ],
    "answer": 2,
    "trapWords": [
      "line (產線/標線)",
      "will (未來) / Last Tuesday (過去)"
    ],
    "trapTip": "時態與多義雙檢查：`When will...` 問未來時間，所以過去時間 `Last Tuesday` (B) 必須直接淘汰！不知道確切時間時，「轉介給現場負責人 (`You'd have to ask...`)」是極高命中率正解。",
    "explanationZh": "(C) 說明技師仍在測試馬達並建議直接詢問本人，是面對未知復工時間的合理回應。(A) 曲解 `line` 為地板安全線；(B) 過去時間與未來式 `will` 時態衝突。"
  },
  {
    "id": "p2-117",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Who approved the budget increase for the third-floor office lease?",
    "questionZh": "是誰批准三樓辦公室租約預算調漲的？",
    "questionType": "間接反問回應",
    "choices": [
      "At least three weeks before the move-in date.",
      "Wasn't that signed off on by the regional vice president?",
      "The third floor gets plenty of natural sunlight."
    ],
    "choicesZh": [
      "至少在搬入日期前三週。",
      "那不是由區域副總裁簽核的嗎？",
      "三樓的自然採光非常充足。"
    ],
    "answer": 1,
    "trapWords": [
      "lease / least",
      "third-floor / third floor"
    ],
    "trapTip": "音近陷阱：`lease`（租約）vs `least`（最少）！回答 `Who` 問句時，用否定反問 `Wasn't that signed off on by + 職稱？` 表達推測人選，且 `sign off on` 正是 `approve` 的高頻同義替換。",
    "explanationZh": "(B) 以反問句點出簽核者為區域副總裁，精準對應 `Who` 與 `approved`。(A) 利用音近字 `least` 且回答時間長度；(C) 重複 `third floor` 談論採光，未回答是誰核准。"
  },
  {
    "id": "p2-118",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Can I return this wireless headset for a full refund without the original receipt?",
    "questionZh": "沒有原始收據的話，我可以退這副無線耳機並拿全額退款嗎？",
    "questionType": "間接反問回應",
    "choices": [
      "The new head chef starts at the hotel next Monday.",
      "I returned from my business trip on Sunday.",
      "Did you purchase it using your store membership account?"
    ],
    "choicesZh": [
      "飯店的新任主廚下星期一上任。",
      "我星期天剛出差回來。",
      "你購買時有用門市會員帳號嗎？"
    ],
    "answer": 2,
    "trapWords": [
      "headset / head",
      "return / returned"
    ],
    "trapTip": "客服退貨情境中，店員常不會直接說行或不行，而是先反問確認條件（例如「有沒有刷會員紀錄」來查購買明細）！同時避開 `headset / head` 拆字與 `return`（退貨／返程）多義陷阱。",
    "explanationZh": "(C) 透過反問是否使用會員帳號購買來確認能否查到消費紀錄，完全符合無收據退貨流程。(A) 拆解 `head` 談論飯店主廚上任；(B) 把 `return` 曲解成出差回來，答非所問。"
  },
  {
    "id": "p2-119",
    "part": "part2",
    "difficulty": "advanced",
    "question": "How many days of paid leave can we carry over into next year?",
    "questionZh": "我們最多可以把幾天有薪假遞延到明年？",
    "questionType": "間接建議回應",
    "choices": [
      "Why don't we check the employee handbook—the policy changed recently.",
      "I can help you carry those boxes to the car.",
      "We paid the supplier by wire transfer yesterday."
    ],
    "choicesZh": [
      "我們何不查一下員工手冊——這項規定最近改過了。",
      "我可以幫你把那些箱子搬到車上。",
      "我們昨天已經用電匯付錢給供應商了。"
    ],
    "answer": 0,
    "trapWords": [
      "carry over / carry",
      "paid leave / paid"
    ],
    "trapTip": "高頻片語 `carry over`＝（假期／餘額）遞延至下期，絕不是「搬箱子 (`carry boxes`)」！遇到 `How many` 但對方不確定最新數字時，提議去查官方文件 (`check the employee handbook`) 是經典正解。",
    "explanationZh": "(A) 說明規定近期有變動並建議查閱員工手冊，自然回應假別天數疑問。(B) 曲解 `carry over` 為搬運箱子；(C) 重複 `paid` 卻談電匯付款給廠商，完全離題。"
  },
  {
    "id": "p2-120",
    "part": "part2",
    "difficulty": "advanced",
    "question": "Why did the theater discontinue its printed seasonal brochure?",
    "questionZh": "劇院為什麼停印季節節目手冊了？",
    "questionType": "間接原因回應",
    "choices": [
      "It's a three-minute walk from the main subway exit.",
      "Most subscribers already check showtimes on the mobile app anyway.",
      "Yes, the summer season starts on June first."
    ],
    "choicesZh": [
      "從主要捷運出口走路三分鐘就到了。",
      "反正大多數訂戶本來就已經在手機 App 上查場次了。",
      "是的，夏季檔期從六月一日開始。"
    ],
    "answer": 1,
    "trapWords": [
      "seasonal / season",
      "Yes"
    ],
    "trapTip": "問 `Why` 的進階考法常不出現 `Because`，而是直接講一個背景事實（大家早就改用 App 查場次了）來暗示原因！切記 `Why` 問句絕對不能選 `Yes` 開頭 (C)。",
    "explanationZh": "(B) 點出多數訂戶已習慣透過手機 App 查詢場次，自然解釋停印紙本手冊的原因。(A) 回答距離 `How far`；(C) 以 `Yes` 回答 `Why` 並重複 `season`，明顯錯誤。"
  }
];
