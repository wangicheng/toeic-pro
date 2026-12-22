import type { VocabCategory, VocabCorpus, VocabLevel, VocabWord } from '../types/toeic';
import { ACTION_EXTRA_WORDS } from './vocab/actionExtra';
import { NGSL_RANK_LOOKUP, TSL_RANK_LOOKUP, normalizeWordKey } from './vocab/corpusMeta';
import { FINANCE_EXTRA_WORDS } from './vocab/financeExtra';
import { MEETING_EXTRA_WORDS } from './vocab/meetingExtra';
import { OFFICE_EXTRA_WORDS } from './vocab/officeExtra';
import { SERVICE_EXTRA_WORDS } from './vocab/serviceExtra';
import { TRAVEL_EXTRA_WORDS } from './vocab/travelExtra';
import { TSL_EXTRA_WORDS } from './vocab/tslExtra';
import type { CompactVocabTuple } from './vocab/types';

export const VOCAB_CORPUS_META: Record<
  VocabCorpus,
  { label: string; short: string; badgeClass: string }
> = {
  tsl: {
    label: 'TSL 1.2 多益核心',
    short: 'TSL 1.2',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  ngsl: {
    label: 'NGSL 基礎高頻',
    short: 'NGSL',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  supplement: {
    label: '延伸商務場景',
    short: '延伸',
    badgeClass: 'bg-stone-100 text-stone-600 border-stone-200',
  },
};

export const VOCAB_LEVEL_META: Record<
  VocabLevel,
  { label: string; short: string; badgeClass: string }
> = {
  basic: {
    label: '基礎單字',
    short: '基礎',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  target600: {
    label: '核心單字',
    short: '核心',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  advanced: {
    label: '進階單字',
    short: '進階',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
};

export const VOCAB_CATEGORY_META: Record<
  VocabCategory,
  { label: string; short: string; badgeClass: string }
> = {
  office: {
    label: '職場與辦公',
    short: '職場',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  meeting: {
    label: '會議與行程',
    short: '會議',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  action: {
    label: 'Part 1 動作動詞',
    short: '動作',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  travel: {
    label: '交通與差旅',
    short: '差旅',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  service: {
    label: '購物與客服',
    short: '客服',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  finance: {
    label: '人事與財務',
    short: '財經',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

type RawWordTuple = [
  string, // word
  string, // phonetic
  string, // pos
  string, // meaning
  VocabCategory,
  string, // collocation
  string, // example
  string, // exampleZh
  string? // synonymTip
];

const RAW_WORDS: RawWordTuple[] = [
  // ===== 1. 職場與辦公室 (30) =====
  ['submit', '/səbˈmɪt/', 'v.', '提交、呈交', 'office', 'submit a report / application', 'Please submit the expense form by Friday.', '請在週五前提交費用報銷單。', '常與 turn in / hand in 同義替換'],
  ['deadline', '/ˈdedlaɪn/', 'n.', '截止期限', 'office', 'meet / extend a deadline', 'We worked overtime to meet the project deadline.', '我們加班以趕上專案截止期限。', 'meet a deadline = 如期完成'],
  ['colleague', '/ˈkɑːliːɡ/', 'n.', '同事', 'office', 'work closely with colleagues', 'I will share the notes with my colleagues.', '我會把筆記分享給我的同事。', '= coworker'],
  ['department', '/dɪˈpɑːrtmənt/', 'n.', '部門', 'office', 'the accounting / sales department', 'She transferred to the marketing department last month.', '她上個月調到了行銷部門。'],
  ['supervisor', '/ˈsuːpərvaɪzər/', 'n.', '主管、監督者', 'office', 'report to a supervisor', 'Ask your supervisor before ordering new supplies.', '訂購新辦公用品前請先詢問主管。', '= manager / boss'],
  ['document', '/ˈdɑːkjumənt/', 'n.', '文件、檔案', 'office', 'sign / attach a document', 'Make sure you save the document before closing it.', '關閉前請務必儲存這份文件。'],
  ['attach', '/əˈtætʃ/', 'v.', '附上（附件）、貼上', 'office', 'attach a file / invoice', 'I have attached the updated floor plan to this email.', '我已在這封信中附上更新後的平面圖。', '名詞 attachment（附件）'],
  ['equipment', '/ɪˈkwɪpmənt/', 'n.', '設備、器材（不可數）', 'office', 'office / safety equipment', 'The lab purchased new testing equipment.', '實驗室採購了新的測試設備。', '不可數名詞，不可加 s！'],
  ['facility', '/fəˈsɪləti/', 'n.', '設施、廠房場所', 'office', 'storage / training facility', 'Our new distribution facility opens in May.', '我們的新物流廠房將於五月啟用。'],
  ['maintenance', '/ˈmeɪntənəns/', 'n.', '維修、保養', 'office', 'routine maintenance', 'The elevator is closed for routine maintenance.', '電梯因例行保養而暫停使用。', '動詞 maintain'],
  ['policy', '/ˈpɑːləsi/', 'n.', '政策、規定', 'office', 'company / return policy', 'All staff must read the updated security policy.', '所有員工都必須閱讀更新後的資安政策。'],
  ['procedure', '/prəˈsiːdʒər/', 'n.', '程序、步驟', 'office', 'follow the safety procedure', 'New hires learn the standard check-in procedure.', '新進人員會學習標準報到流程。'],
  ['approve', '/əˈpruːv/', 'v.', '批准、核准', 'office', 'approve a request / budget', 'The director approved our travel request.', '總監批准了我們的出差申請。', '名詞 approval'],
  ['notify', '/ˈnoʊtɪfaɪ/', 'v.', '通知、告知', 'office', 'notify someone of something', 'Please notify reception if your guest arrives early.', '如果您的訪客提早抵達，請通知櫃檯。', '= inform'],
  ['replace', '/rɪˈpleɪs/', 'v.', '更換、取代', 'office', 'replace a cartridge / part', 'We need to replace the broken printer soon.', '我們很快需要更換壞掉的印表機。', '名詞 replacement'],
  ['assign', '/əˈsaɪn/', 'v.', '指派、分配', 'office', 'assign a task to someone', 'Ms. Chen assigned the client account to Daniel.', '陳女士把這個客戶專案指派給 Daniel。', '名詞 assignment'],
  ['efficient', '/ɪˈfɪʃnt/', 'adj.', '有效率的', 'office', 'an efficient workflow', 'The new software makes billing much more efficient.', '新軟體讓開帳單變得有效率得多。', '名詞 efficiency（Part 5 常考詞性）'],
  ['require', '/rɪˈkwaɪər/', 'v.', '要求、需要', 'office', 'be required to + V', 'Visitors are required to sign in at the front desk.', '訪客被要求在櫃檯簽到。', '名詞 requirement'],
  ['access', '/ˈækses/', 'n./v.', '進入權限、存取', 'office', 'have access to', 'Only managers have access to the payroll database.', '只有經理有權限存取薪資資料庫。', '形容詞 accessible（可進入的）'],
  ['inspect', '/ɪnˈspekt/', 'v.', '檢查、視察', 'office', 'inspect the warehouse', 'An engineer will inspect the wiring tomorrow.', '工程師明天將會檢查電路管線。', '名詞 inspection / inspector'],
  ['register', '/ˈredʒɪstər/', 'v.', '報名、登記', 'office', 'register for a workshop', 'Over two hundred people registered for the seminar.', '超過兩百人報名了這場研討會。', '名詞 registration'],
  ['update', '/ʌpˈdeɪt/', 'v./n.', '更新、最新消息', 'office', 'provide an update', 'Please update your contact details in the system.', '請在系統中更新您的聯絡資料。'],
  ['supply', '/səˈplaɪ/', 'n./v.', '用品、補給；供應', 'office', 'office supplies / supply closet', 'Paper and pens are kept in the supply closet.', '紙張和筆放在文具儲藏室裡。'],
  ['temporary', '/ˈtempəreri/', 'adj.', '臨時的、暫時的', 'office', 'a temporary badge / worker', 'We hired two temporary assistants for the peak season.', '我們在旺季雇用了兩名臨時助理。', '反義 permanent（永久的）'],
  ['available', '/əˈveɪləbl/', 'adj.', '可用的、有空的', 'office', 'be available for a meeting', 'Are you available to review the contract at two?', '你兩點有空審閱這份合約嗎？', '名詞 availability'],
  ['responsible', '/rɪˈspɑːnsəbl/', 'adj.', '負責的', 'office', 'be responsible for', 'Who is responsible for locking the main entrance?', '誰負責鎖上大門？', '= in charge of'],
  ['manual', '/ˈmænjuəl/', 'n./adj.', '使用手冊；手動的', 'office', 'an instruction / employee manual', 'Check the user manual before resetting the device.', '重置裝置前請先查看使用手冊。'],
  ['confirm', '/kənˈfɜːrm/', 'v.', '確認、證實', 'office', 'confirm a reservation / attendance', 'Please reply to confirm your attendance.', '請回信以確認您會出席。', '名詞 confirmation'],
  ['complete', '/kəmˈpliːt/', 'v./adj.', '完成；完整的', 'office', 'complete a survey / form', 'It only takes five minutes to complete the form.', '填完這份表格只需要五分鐘。'],
  ['request', '/rɪˈkwest/', 'n./v.', '請求、申請', 'office', 'submit a leave request', 'All vacation requests must be sent two weeks ahead.', '所有休假申請都必須提前兩週送出。'],

  // ===== 2. 會議與行程 (25) =====
  ['agenda', '/əˈdʒendə/', 'n.', '議程', 'meeting', 'on the agenda', 'Budget planning is the first item on today’s agenda.', '預算規劃是今天議程的第一項。'],
  ['schedule', '/ˈskedʒuːl/', 'n./v.', '行程表；安排時間', 'meeting', 'ahead of / behind schedule', 'Construction is currently two weeks ahead of schedule.', '施工目前比預定進度超前兩週。', '英式發音常唸 /ˈʃedjuːl/'],
  ['reschedule', '/ˌriːˈskedʒuːl/', 'v.', '重新安排、改期', 'meeting', 'reschedule an appointment', 'Can we reschedule Thursday’s call to Friday morning?', '我們可以把週四的通話改到週五早上嗎？'],
  ['postpone', '/poʊstˈpoʊn/', 'v.', '延期、推遲', 'meeting', 'postpone until next week', 'The outdoor launch was postponed due to rain.', '戶外發表會因下雨而延期。', '= put off / delay'],
  ['cancel', '/ˈkænsl/', 'v.', '取消', 'meeting', 'cancel a meeting / order', 'They had to cancel the workshop after the storm.', '暴風雨過後他們不得不取消工作坊。', '名詞 cancellation'],
  ['attend', '/əˈtend/', 'v.', '參加、出席', 'meeting', 'attend a conference / seminar', 'Several overseas clients will attend the ceremony.', '幾位海外客戶將會出席這場典禮。', '名詞 attendance / attendee'],
  ['conference', '/ˈkɑːnfərəns/', 'n.', '大型會議、研討會', 'meeting', 'annual trade conference', 'The conference room on the third floor is booked.', '三樓的會議室已經被預約了。'],
  ['presentation', '/ˌpriːznˈteɪʃn/', 'n.', '簡報、發表', 'meeting', 'give / deliver a presentation', 'Her presentation on renewable energy was impressive.', '她關於再生能源的簡報令人印象深刻。'],
  ['proposal', '/prəˈpoʊzl/', 'n.', '提案、企劃書', 'meeting', 'review / reject a proposal', 'The committee accepted our redesign proposal.', '委員會接受了我們的重新設計提案。', '動詞 propose'],
  ['negotiate', '/nɪˈɡoʊʃieɪt/', 'v.', '協商、談判', 'meeting', 'negotiate a contract / price', 'We are negotiating better delivery terms with the supplier.', '我們正與供應商協商更好的交貨條件。'],
  ['collaborate', '/kəˈlæbəreɪt/', 'v.', '合作、協作', 'meeting', 'collaborate with a team', 'Design and engineering will collaborate on the new app.', '設計部與工程部將在這個新 App 上合作。'],
  ['participant', '/pɑːrˈtɪsɪpənt/', 'n.', '參與者', 'meeting', 'workshop participants', 'Each participant received a printed welcome packet.', '每位參與者都拿到了一份紙本迎賓資料袋。', '= attendee'],
  ['keynote', '/ˈkiːnoʊt/', 'n./adj.', '主題演講（的）', 'meeting', 'keynote speaker / address', 'Dr. Sato will deliver the opening keynote speech.', '佐藤博士將發表開幕主題演講。'],
  ['venue', '/ˈvenjuː/', 'n.', '場地、舉辦地點', 'meeting', 'event / concert venue', 'We chose a downtown hotel as the conference venue.', '我們選了一家市中心飯店作為會議場地。'],
  ['annual', '/ˈænjuəl/', 'adj.', '每年的、年度的', 'meeting', 'annual report / banquet', 'The annual sales meeting is held every January.', '年度銷售會議每年一月舉行。', '= yearly'],
  ['quarterly', '/ˈkwɔːrtərli/', 'adj./adv.', '每季的、季度的', 'meeting', 'quarterly review / earnings', 'Managers meet to discuss quarterly performance.', '經理們開會討論季度績效。'],
  ['brief', '/briːf/', 'adj./v.', '簡短的；向…簡報', 'meeting', 'a brief overview', 'Let’s have a brief chat before the clients arrive.', '在客戶抵達前我們簡短聊一下吧。'],
  ['discuss', '/dɪˈskʌs/', 'v.', '討論', 'meeting', 'discuss the details', 'We need to discuss the hiring timeline today.', '我們今天需要討論徵才時程。', '注意：discuss 後直接接受詞，不加 about！'],
  ['coordinate', '/koʊˈɔːrdɪneɪt/', 'v.', '協調、統籌', 'meeting', 'coordinate travel arrangements', 'Hannah coordinates schedules for three directors.', 'Hannah 負責協調三位總監的行程。'],
  ['invite', '/ɪnˈvaɪt/', 'v.', '邀請', 'meeting', 'invite guests to', 'You are invited to our grand opening reception.', '誠摯邀請您參加我們的盛大開幕酒會。', '名詞 invitation'],
  ['appointment', '/əˈpɔɪntmənt/', 'n.', '預約、約定', 'meeting', 'make / keep an appointment', 'I have a dental appointment at four thirty.', '我四點半有牙醫預約。'],
  ['handout', '/ˈhændaʊt/', 'n.', '講義、發放資料', 'meeting', 'distribute handouts', 'Please pass these handouts to the back row.', '請把這些講義往後排傳。'],
  ['projector', '/prəˈdʒektər/', 'n.', '投影機', 'meeting', 'connect the projector', 'The projector bulb needs to be replaced before noon.', '投影機燈泡需要在中午前更換。'],
  ['auditorium', '/ˌɔːdɪˈtɔːriəm/', 'n.', '禮堂、演講廳', 'meeting', 'the main auditorium', 'The town hall meeting will take place in the auditorium.', '全員大會將在禮堂舉行。'],
  ['refreshments', '/rɪˈfreʃmənts/', 'n.', '茶點、輕食飲料', 'meeting', 'light refreshments', 'Light refreshments will be served in the lobby.', '大廳將供應輕食與茶點。'],

  // ===== 3. Part 1 動作動詞與場景高頻字 (30) =====
  ['point', '/pɔɪnt/', 'v.', '指著、指向', 'action', 'point at a screen / map', 'A man is pointing at a chart on the wall.', '一位男士正指著牆上的圖表。', 'Part 1 超高頻動作'],
  ['reach', '/riːtʃ/', 'v.', '伸手拿、抵達', 'action', 'reach for an item on a shelf', 'She is reaching for a folder on the top shelf.', '她正伸手拿取最上層架子的資料夾。'],
  ['stack', '/stæk/', 'v./n.', '堆疊；一疊', 'action', 'stack chairs / boxes', 'Wooden crates have been stacked near the entrance.', '木箱已被堆疊在入口附近。', '= pile up'],
  ['arrange', '/əˈreɪndʒ/', 'v.', '整齊擺放、安排', 'action', 'be arranged on shelves', 'Fresh flowers are arranged neatly in vases.', '鮮花整齊地插在花瓶裡。'],
  ['pour', '/pɔːr/', 'v.', '倒（液體）', 'action', 'pour water / coffee', 'A server is pouring water into a glass.', '服務生正在將水倒進玻璃杯中。'],
  ['carry', '/ˈkæri/', 'v.', '搬運、提著、端著', 'action', 'carry a tray / briefcase', 'Two workers are carrying a long wooden board.', '兩名工人正搬著一塊長木板。'],
  ['examine', '/ɪɡˈzæmɪn/', 'v.', '仔細察看、檢查', 'action', 'examine merchandise / a document', 'A customer is examining a jacket on a rack.', '一位顧客正仔細察看衣架上的外套。', '= inspect'],
  ['adjust', '/əˈdʒʌst/', 'v.', '調整、校準', 'action', 'adjust a microphone / glasses', 'A technician is adjusting a camera on a tripod.', '一名技師正在調整腳架上的相機。'],
  ['lean', '/liːn/', 'v.', '倚靠、前傾', 'action', 'lean against a railing / wall', 'A man is leaning against a stone railing.', '一位男士正靠在石頭欄杆上。'],
  ['sweep', '/swiːp/', 'v.', '清掃、打掃', 'action', 'sweep the sidewalk / floor', 'Someone is sweeping leaves off the walkway.', '有人正在把步道上的落葉掃掉。'],
  ['wipe', '/waɪp/', 'v.', '擦拭', 'action', 'wipe down a counter', 'An employee is wiping a glass tabletop.', '一名員工正在擦拭玻璃桌面。'],
  ['fold', '/foʊld/', 'v.', '摺疊', 'action', 'fold clothes / a napkin', 'Towels have been folded neatly on the shelf.', '毛巾已整齊摺疊放在架子上。'],
  ['load', '/loʊd/', 'v.', '裝載、把…裝上車', 'action', 'load boxes into a truck', 'Workers are loading luggage onto a cart.', '工人們正把行李搬上推車。', '反義 unload（卸貨）'],
  ['hang', '/hæŋ/', 'v.', '懸掛', 'action', 'hang from the ceiling / wall', 'Framed photographs are hanging on the brick wall.', '裝框照片正掛在磚牆上。'],
  ['face', '/feɪs/', 'v.', '面向、朝向', 'action', 'rows of chairs face a stage', 'Several benches are facing the harbor.', '幾張長椅面向港口。', '無人景物圖必考'],
  ['cross', '/krɔːs/', 'v.', '穿越、過（馬路）', 'action', 'cross at a crosswalk', 'Pedestrians are crossing a busy intersection.', '行人正在穿越繁忙的十字路口。'],
  ['board', '/bɔːrd/', 'v.', '登機、上車/船', 'action', 'board a bus / train / plane', 'Passengers are waiting to board the ferry.', '乘客正在排隊等候登上渡輪。'],
  ['chop', '/tʃɑːp/', 'v.', '切碎、剁', 'action', 'chop vegetables on a board', 'The cook is chopping carrots in the kitchen.', '廚師正在廚房切紅蘿蔔。'],
  ['scatter', '/ˈskætər/', 'v.', '散落、分散', 'action', 'be scattered across the table', 'Papers are scattered across the entire desk.', '文件散落在整張書桌上。'],
  ['occupy', '/ˈɑːkjupaɪ/', 'v.', '佔用、有人坐著', 'action', 'all seats are occupied', 'Only half of the dining tables are occupied.', '只有一半的餐桌有人坐。', '無人坐 = unoccupied / empty'],
  ['gather', '/ˈɡæðər/', 'v.', '聚集、收集', 'action', 'gather around a table', 'A group of tourists has gathered outside the museum.', '一群遊客聚集在博物館外。'],
  ['display', '/dɪˈspleɪ/', 'v./n.', '展示、陳列', 'action', 'on display / display case', 'Baked goods are displayed behind a glass counter.', '烘焙食品陳列在玻璃櫃檯後方。'],
  ['repair', '/rɪˈper/', 'v.', '修理、修繕', 'action', 'repair a roof / vehicle', 'A mechanic is repairing a bicycle chain.', '技師正在修理腳踏車鏈條。', '= fix'],
  ['deliver', '/dɪˈlɪvər/', 'v.', '遞送、運送', 'action', 'deliver a package', 'A courier is delivering boxes to the lobby.', '快遞員正把紙箱送到大廳。'],
  ['type', '/taɪp/', 'v.', '打字', 'action', 'type on a keyboard / laptop', 'She is typing an email while sitting by the window.', '她正坐在窗邊打電子郵件。'],
  ['pedestrian', '/pəˈdestriən/', 'n.', '行人', 'action', 'pedestrian crosswalk / bridge', 'Pedestrians are walking along a tree-lined street.', '行人正沿著綠樹成蔭的街道行走。'],
  ['railing', '/ˈreɪlɪŋ/', 'n.', '欄杆、扶手', 'action', 'hold onto a railing', 'A woman is gripping the metal railing on the stairs.', '一位女性正抓著樓梯上的金屬扶手。'],
  ['ladder', '/ˈlædər/', 'n.', '梯子', 'action', 'climb / stand on a ladder', 'A ladder is propped up against the garage wall.', '一把梯子靠在車庫牆邊。'],
  ['cart', '/kɑːrt/', 'n.', '推車、手推車', 'action', 'push a shopping / luggage cart', 'A shopper is pushing a cart down the aisle.', '一位購物者正推著推車走過走道。'],
  ['aisle', '/aɪl/', 'n.', '走道（商店/機艙）', 'action', 'walk down an aisle / aisle seat', 'Boxes are lined up neatly along the store aisle.', '紙箱沿著商店走道整齊排列。', '注意不發音的 s，唸 /aɪl/'],

  // ===== 4. 交通與商務差旅 (25) =====
  ['itinerary', '/aɪˈtɪnəreri/', 'n.', '行程表（旅遊/出差）', 'travel', 'travel / flight itinerary', 'Please check your itinerary for the hotel address.', '請查看您的行程表確認飯店地址。'],
  ['departure', '/dɪˈpɑːrtʃər/', 'n.', '出發、起飛', 'travel', 'departure gate / time', 'Passengers should arrive two hours before departure.', '旅客應在起飛前兩小時抵達機場。', '反義 arrival（抵達）'],
  ['delay', '/dɪˈleɪ/', 'n./v.', '延誤、耽擱', 'travel', 'flight / traffic delay', 'Heavy snow caused a two-hour delay at the airport.', '大雪導致機場延誤了兩小時。'],
  ['commute', '/kəˈmjuːt/', 'v./n.', '通勤', 'travel', 'daily commute', 'Her morning commute takes forty minutes by subway.', '她早上搭地鐵通勤要花四十分鐘。', 'commuter = 通勤者'],
  ['shuttle', '/ˈʃʌtl/', 'n.', '接駁車', 'travel', 'airport shuttle bus', 'A free shuttle runs between the hotel and Terminal 2.', '飯店與第二航廈之間有免費接駁車行駛。'],
  ['reservation', '/ˌrezərˈveɪʃn/', 'n.', '預訂、訂房/訂位', 'travel', 'make / confirm a reservation', 'I have a room reservation under the name Lin.', '我用林的姓氏訂了一間房。', '動詞 reserve'],
  ['complimentary', '/ˌkɑːmplɪˈmentri/', 'adj.', '免費贈送的', 'travel', 'complimentary breakfast / Wi-Fi', 'Guests enjoy complimentary access to the fitness center.', '房客享有免費使用健身中心的禮遇。', '= free of charge（超常考！）'],
  ['luggage', '/ˈlʌɡɪdʒ/', 'n.', '行李（不可數）', 'travel', 'carry-on luggage / luggage claim', 'Do not leave your luggage unattended in the terminal.', '請勿將行李無人看管留在航廈內。', '= baggage（皆不可數）'],
  ['terminal', '/ˈtɜːrmɪnl/', 'n.', '航廈、終點站', 'travel', 'international terminal', 'International flights depart from Terminal 1.', '國際班機從第一航廈起飛。'],
  ['destination', '/ˌdestɪˈneɪʃn/', 'n.', '目的地', 'travel', 'final destination', 'We expect to reach our destination by sunset.', '我們預計在日落前抵達目的地。'],
  ['fare', '/fer/', 'n.', '車資、票價', 'travel', 'bus / train / air fare', 'Subway fares will increase slightly next month.', '地鐵票價下個月將小幅調漲。', '同音陷阱：fair（公平的/展覽會）'],
  ['route', '/ruːt/', 'n.', '路線', 'travel', 'bus route / scenic route', 'Bus Route 15 stops directly across from the station.', '15 號公車就停在車站正對面。'],
  ['accommodate', '/əˈkɑːmədeɪt/', 'v.', '容納、提供住宿、配合', 'travel', 'accommodate up to 200 guests', 'The banquet hall can accommodate three hundred people.', '這間宴會廳可容納三百人。', '名詞 accommodation（住宿）'],
  ['boarding', '/ˈbɔːrdɪŋ/', 'n.', '登機', 'travel', 'boarding pass / gate', 'Please have your passport and boarding pass ready.', '請準備好您的護照與登機證。'],
  ['direct', '/dəˈrekt/', 'adj./v.', '直達的；指引', 'travel', 'a direct flight', 'There is a direct train to the airport every hour.', '每小時有一班直達機場的列車。'],
  ['construction', '/kənˈstrʌkʃn/', 'n.', '施工、建造', 'travel', 'under construction / road construction', 'Expect delays on Main Street due to road construction.', '因道路施工，主街預計會有塞車延誤。'],
  ['detour', '/ˈdiːtʊr/', 'n./v.', '繞道、改道', 'travel', 'take a detour', 'Drivers must take a detour around the closed bridge.', '駕駛必須繞道避開封閉的橋樑。'],
  ['parking', '/ˈpɑːrkɪŋ/', 'n.', '停車（場）', 'travel', 'parking permit / garage', 'Visitors can validate their parking ticket at reception.', '訪客可在櫃檯消磁停車券。'],
  ['transfer', '/trænsˈfɜːr/', 'v./n.', '轉乘、轉帳、調職', 'travel', 'transfer to Line 2', 'Passengers should transfer at Central Station.', '乘客應在中央車站轉車。'],
  ['overseas', '/ˌoʊvərˈsiːz/', 'adj./adv.', '海外的、在國外', 'travel', 'overseas branch / trip', 'She travels overseas twice a year to visit suppliers.', '她每年出國兩次拜訪供應商。'],
  ['lobby', '/ˈlɑːbi/', 'n.', '大廳', 'travel', 'hotel / building lobby', 'Let’s meet in the hotel lobby at eight o’clock.', '我們八點在飯店大廳碰面吧。'],
  ['check-in', '/ˈtʃek ɪn/', 'n.', '辦理報到/入住', 'travel', 'online check-in / check-in desk', 'Hotel check-in begins at three in the afternoon.', '飯店入住手續從下午三點開始。'],
  ['vacant', '/ˈveɪkənt/', 'adj.', '空的、未使用的、空缺的', 'travel', 'a vacant room / position', 'No rooms are vacant this weekend due to the festival.', '因為節慶活動，這個週末沒有空房。'],
  ['nearby', '/ˌnɪrˈbaɪ/', 'adj./adv.', '附近的、在附近', 'travel', 'a nearby restaurant / station', 'There are several cafés nearby for a quick lunch.', '附近有幾家咖啡廳可以快速吃午餐。'],
  ['customs', '/ˈkʌstəmz/', 'n.', '海關', 'travel', 'go through customs', 'It took twenty minutes to clear customs after landing.', '降落後花了二十分鐘通關。'],

  // ===== 5. 購物、餐飲與客服 (25) =====
  ['merchandise', '/ˈmɜːrtʃəndaɪs/', 'n.', '商品、貨品（不可數）', 'service', 'return unused merchandise', 'All seasonal merchandise is thirty percent off today.', '所有換季商品今天一律七折。', '= goods / products（不可數！）'],
  ['receipt', '/rɪˈsiːt/', 'n.', '收據、發票', 'service', 'keep the original receipt', 'You must show your receipt to receive a cash refund.', '您必須出示收據才能獲得現金退款。', '注意 p 不發音，唸 /rɪˈsiːt/'],
  ['refund', '/ˈriːfʌnd/', 'n./v.', '退款', 'service', 'a full refund', 'Customers may request a full refund within 14 days.', '顧客可在 14 天內申請全額退款。'],
  ['warranty', '/ˈwɔːrənti/', 'n.', '保固', 'service', 'two-year warranty / under warranty', 'The blender comes with a two-year parts warranty.', '這台果汁機附有兩年零件保固。'],
  ['discount', '/ˈdɪskaʊnt/', 'n./v.', '折扣', 'service', 'a 20% discount / bulk discount', 'Members receive a ten percent discount on all books.', '會員購買所有書籍享有九折優惠。'],
  ['coupon', '/ˈkuːpɑːn/', 'n.', '折價券、優惠券', 'service', 'redeem a coupon', 'This coupon expires at the end of the month.', '這張折價券在月底到期。'],
  ['purchase', '/ˈpɜːrtʃəs/', 'v./n.', '購買、採購', 'service', 'make a purchase / proof of purchase', 'You can purchase tickets online or at the box office.', '您可以在網路或售票處購票。', '= buy'],
  ['delivery', '/dɪˈlɪvəri/', 'n.', '配送、送貨', 'service', 'express / free delivery', 'Orders over fifty dollars qualify for free delivery.', '滿五十美元的訂單享有免運費配送。'],
  ['shipment', '/ˈʃɪpmənt/', 'n.', '運送的貨物、出貨', 'service', 'track a shipment', 'The shipment of winter coats arrived ahead of time.', '這批冬季外套提早到貨了。'],
  ['inventory', '/ˈɪnvəntɔːri/', 'n.', '庫存、存貨清單', 'service', 'check / take inventory', 'The store will close early to conduct an inventory count.', '商店將提早打烊進行庫存盤點。', '= stock'],
  ['defective', '/dɪˈfektɪv/', 'adj.', '有瑕疵的、故障的', 'service', 'a defective product / unit', 'We will replace any defective item at no extra cost.', '我們將免費更換任何有瑕疵的商品。'],
  ['exchange', '/ɪksˈtʃeɪndʒ/', 'v./n.', '退換貨、交換', 'service', 'exchange for a larger size', 'Can I exchange this shirt for a medium?', '我可以把這件襯衫換成 M 號嗎？'],
  ['inquiry', '/ɪnˈkwaɪəri/', 'n.', '詢問、查詢', 'service', 'customer inquiry', 'Our support desk answers billing inquiries within 24 hours.', '我們的客服台會在 24 小時內回覆帳單詢問。'],
  ['complaint', '/kəmˈpleɪnt/', 'n.', '抱怨、客訴', 'service', 'file / handle a complaint', 'The manager handled the customer’s complaint calmly.', '經理冷靜地處理了顧客的客訴。', '動詞 complain'],
  ['representative', '/ˌreprɪˈzentətɪv/', 'n.', '客服代表、業務代表', 'service', 'customer service representative', 'Stay on the line to speak with a representative.', '請在線上稍候以與客服專員通話。'],
  ['guarantee', '/ˌɡærənˈtiː/', 'v./n.', '保證、擔保', 'service', 'satisfaction guarantee', 'We guarantee next-day shipping on all in-stock orders.', '我們保證所有現貨訂單隔日出貨。'],
  ['catalog', '/ˈkætəlɔːɡ/', 'n.', '商品目錄', 'service', 'browse the autumn catalog', 'Our new furniture catalog is now available online.', '我們的新家具目錄現已上線。'],
  ['brochure', '/broʊˈʃʊr/', 'n.', '宣傳手冊、簡介', 'service', 'pick up a brochure', 'Take a brochure to learn more about our tour packages.', '拿一份簡介來了解更多旅遊套裝行程。'],
  ['expire', '/ɪkˈspaɪər/', 'v.', '到期、失效', 'service', 'expire on June 30', 'Your gym membership will expire next Friday.', '您的健身房會籍將於下週五到期。'],
  ['beverage', '/ˈbevərɪdʒ/', 'n.', '飲料', 'service', 'hot and cold beverages', 'Complimentary beverages are served during the break.', '中場休息期間供應免費飲料。', 'Part 1/3 常替換 coffee / drink'],
  ['cater', '/ˈkeɪtər/', 'v.', '提供外燴餐飲服務', 'service', 'cater an event / catering service', 'A local bakery will cater our company picnic.', '當地一家烘焙坊將為我們的公司野餐提供外燴。'],
  ['specialty', '/ˈspeʃəlti/', 'n.', '招牌菜、專長、特產', 'service', 'house specialty', 'Handmade pasta is the chef’s specialty.', '手工義大利麵是主廚的招牌菜。'],
  ['ingredient', '/ɪnˈɡriːdiənt/', 'n.', '食材、成分', 'service', 'locally sourced ingredients', 'The café uses fresh, organic ingredients every day.', '這家咖啡廳每天都使用新鮮有機食材。'],
  ['reputation', '/ˌrepjuˈteɪʃn/', 'n.', '聲譽、口碑', 'service', 'earn a reputation for', 'The repair shop has a strong reputation for honesty.', '這家修理廠以誠信著稱、口碑極佳。'],
  ['affordable', '/əˈfɔːrdəbl/', 'adj.', '負擔得起的、平價的', 'service', 'at an affordable price', 'We aim to offer quality laptops at affordable prices.', '我們致力於以親民價格提供優質筆電。'],

  // ===== 6. 人事、財務與合約 (25) =====
  ['candidate', '/ˈkændɪdət/', 'n.', '候選人、應徵者', 'finance', 'a qualified candidate', 'We interviewed five strong candidates for the role.', '我們面試了五位優秀的職缺應徵者。', '= applicant'],
  ['resume', '/ˈrezəmeɪ/', 'n.', '履歷表', 'finance', 'submit a resume', 'Attach your resume and cover letter in PDF format.', '請以 PDF 格式附上您的履歷和求職信。', '動詞唸 /rɪˈzuːm/（重新開始）'],
  ['qualification', '/ˌkwɑːlɪfɪˈkeɪʃn/', 'n.', '資格、條件', 'finance', 'meet the qualifications', 'Fluency in English is a key qualification for this job.', '流利的英語是這份工作的關鍵資格。'],
  ['recruit', '/rɪˈkruːt/', 'v.', '招募、徵才', 'finance', 'recruit new graduates', 'The firm is recruiting software engineers this spring.', '公司今年春天正在招募軟體工程師。', '= hire'],
  ['promote', '/prəˈmoʊt/', 'v.', '升遷；促銷推廣', 'finance', 'be promoted to manager', 'Kevin was promoted to senior analyst last week.', 'Kevin 上週升任為資深分析師。', '一字雙義：升職 / 宣傳促銷'],
  ['retire', '/rɪˈtaɪər/', 'v.', '退休', 'finance', 'retire after 30 years', 'Ms. Wu will retire at the end of December.', '吳女士將於十二月底退休。', '名詞 retirement'],
  ['benefit', '/ˈbenɪfɪt/', 'n./v.', '員工福利；益處', 'finance', 'employee benefits / health benefits', 'Full-time staff receive comprehensive health benefits.', '正職員工享有完整的健康保險福利。'],
  ['salary', '/ˈsæləri/', 'n.', '薪水（月薪/年薪）', 'finance', 'starting / annual salary', 'The position offers a competitive starting salary.', '這個職位提供具競爭力的起薪。'],
  ['invoice', '/ˈɪnvɔɪs/', 'n.', '請款單、發票', 'finance', 'issue / pay an invoice', 'Please pay the attached invoice within thirty days.', '請在三十天內支付附件的請款單。', '同音陷阱：voice（聲音）'],
  ['budget', '/ˈbʌdʒɪt/', 'n./v.', '預算', 'finance', 'stay within budget', 'The renovation stayed well within our annual budget.', '整修費用完全控制在我們的年度預算內。'],
  ['expense', '/ɪkˈspens/', 'n.', '開銷、費用', 'finance', 'travel / business expenses', 'Keep all hotel bills so we can reimburse your expenses.', '保留所有飯店帳單，以便我們幫你報銷費用。'],
  ['reimburse', '/ˌriːɪmˈbɜːrs/', 'v.', '報銷、償還費用', 'finance', 'reimburse travel costs', 'The company reimburses employees for client meals.', '公司會幫員工報銷招待客戶的餐費。', '名詞 reimbursement'],
  ['revenue', '/ˈrevənuː/', 'n.', '營收、總收入', 'finance', 'annual / quarterly revenue', 'Online sales boosted our third-quarter revenue by 15%.', '線上銷售讓第三季營收成長了 15%。'],
  ['profit', '/ˈprɑːfɪt/', 'n.', '利潤、獲利', 'finance', 'net profit / make a profit', 'Lower shipping costs helped increase overall profit.', '較低的運費協助提升了整體利潤。'],
  ['contract', '/ˈkɑːntrækt/', 'n.', '合約、契約', 'finance', 'sign / renew a contract', 'Both companies signed a three-year supply contract.', '兩家公司簽署了三年期的供貨合約。'],
  ['renew', '/rɪˈnuː/', 'v.', '續約、續借、更新', 'finance', 'renew a lease / subscription', 'We decided to renew our office lease for two more years.', '我們決定把辦公室租約再續簽兩年。', '名詞 renewal'],
  ['estimate', '/ˈestɪmət/', 'n./v.', '估價單、預估', 'finance', 'a free cost estimate', 'The contractor gave us an estimate of four thousand dollars.', '承包商給了我們四千美元的估價。'],
  ['invest', '/ɪnˈvest/', 'v.', '投資', 'finance', 'invest in new technology', 'The board plans to invest heavily in green energy.', '董事會計畫大幅投資綠能產業。', '名詞 investment / investor'],
  ['merger', '/ˈmɜːrdʒər/', 'n.', '合併（企業）', 'finance', 'announce a merger', 'The merger created the largest telecom provider in the region.', '這次合併造就了該地區最大的電信商。'],
  ['branch', '/bræntʃ/', 'n.', '分公司、分行', 'finance', 'open a new branch', 'Our bank is opening a downtown branch next spring.', '我們銀行明年春天將在市中心開設新分行。'],
  ['headquarters', '/ˈhedkwɔːrtərz/', 'n.', '總部、總公司', 'finance', 'corporate headquarters', 'The CEO visited from our headquarters in Tokyo.', '執行長從東京總部前來視察。', '單複數同形，固定帶 s'],
  ['subsidiary', '/səbˈsɪdieri/', 'n.', '子公司', 'finance', 'a wholly owned subsidiary', 'Apex Media operates as a subsidiary of Global Corp.', 'Apex 媒體是 Global 集團旗下的子公司。'],
  ['dedicate', '/ˈdedɪkeɪt/', 'v.', '奉獻、致力於', 'finance', 'be dedicated to', 'We are dedicated to providing reliable support.', '我們致力於提供可靠的支援服務。', '名詞 dedication'],
  ['significantly', '/sɪɡˈnɪfɪkəntli/', 'adv.', '顯著地、大幅地', 'finance', 'increase / drop significantly', 'Airfare to Osaka dropped significantly this week.', '飛往大阪的機票這週大幅降價。', '= dramatically / substantially'],
  ['negotiation', '/nɪˌɡoʊʃiˈeɪʃn/', 'n.', '談判、協商', 'finance', 'enter into negotiations', 'Salary negotiations will take place after the final interview.', '薪資協商將在最終面試後進行。'],
];

const BASE_VOCAB: VocabWord[] = RAW_WORDS.map((tuple, index) => ({
  id: `v-${String(index + 1).padStart(3, '0')}`,
  word: tuple[0],
  phonetic: tuple[1],
  pos: tuple[2],
  meaning: tuple[3],
  category: tuple[4],
  level: 'basic',
  collocation: tuple[5],
  example: tuple[6],
  exampleZh: tuple[7],
  synonymTip: tuple[8],
}));

const EXTRA_PACKS: Array<{ category: VocabCategory; items: CompactVocabTuple[] }> = [
  { category: 'office', items: OFFICE_EXTRA_WORDS },
  { category: 'meeting', items: MEETING_EXTRA_WORDS },
  { category: 'action', items: ACTION_EXTRA_WORDS },
  { category: 'travel', items: TRAVEL_EXTRA_WORDS },
  { category: 'service', items: SERVICE_EXTRA_WORDS },
  { category: 'finance', items: FINANCE_EXTRA_WORDS },
];

function annotateCorpus(entry: VocabWord): VocabWord {
  const key = normalizeWordKey(entry.word);
  const tslRank = entry.tslRank ?? TSL_RANK_LOOKUP[key];
  if (tslRank !== undefined) {
    return { ...entry, corpus: 'tsl', tslRank };
  }
  const ngslRank = entry.ngslRank ?? NGSL_RANK_LOOKUP[key];
  if (ngslRank !== undefined) {
    return { ...entry, corpus: 'ngsl', ngslRank };
  }
  return { ...entry, corpus: 'supplement' };
}

function buildMasterVocab(): VocabWord[] {
  const seen = new Set<string>(BASE_VOCAB.map((w) => w.word.trim().toLowerCase()));
  const merged: VocabWord[] = BASE_VOCAB.map(annotateCorpus);

  for (const pack of EXTRA_PACKS) {
    for (const tuple of pack.items) {
      const normalized = tuple[0].trim().toLowerCase();
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      const slug = normalized.replace(/[^a-z0-9]+/g, '-');
      merged.push(
        annotateCorpus({
          id: `v-${slug}`,
          word: tuple[0].trim(),
          phonetic: '',
          pos: tuple[1],
          meaning: tuple[2],
          category: pack.category,
          level: tuple[3],
          collocation: tuple[4],
          example: tuple[5],
          exampleZh: tuple[6],
          synonymTip: tuple[7],
        })
      );
    }
  }

  // Merge all official TSL 1.2 words (100% TSL 1.2 coverage)
  for (const tuple of TSL_EXTRA_WORDS) {
    const [rank, word, phonetic, pos, meaning, category, collocation, example, exampleZh] = tuple;
    const normalized = word.trim().toLowerCase();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    const level: VocabLevel = rank <= 420 ? 'basic' : rank <= 840 ? 'target600' : 'advanced';
    merged.push({
      id: `v-tsl-${String(rank).padStart(4, '0')}`,
      word: word.trim(),
      phonetic,
      pos,
      meaning,
      category,
      level,
      corpus: 'tsl',
      tslRank: rank,
      collocation,
      example,
      exampleZh,
    });
  }

  // Order unseen introduction strictly by official corpus frequency:
  // 1) TSL 1.2 (#1 -> #1250), 2) NGSL 1.2 frequency, 3) Supplemental TOEIC terms
  const corpusOrder = { tsl: 0, ngsl: 1, supplement: 2 } as const;
  merged.sort((a, b) => {
    const ca = corpusOrder[a.corpus ?? 'supplement'];
    const cb = corpusOrder[b.corpus ?? 'supplement'];
    if (ca !== cb) return ca - cb;
    if (a.corpus === 'tsl' && b.corpus === 'tsl') {
      return (a.tslRank ?? 9999) - (b.tslRank ?? 9999);
    }
    if (a.corpus === 'ngsl' && b.corpus === 'ngsl') {
      return (a.ngslRank ?? 9999) - (b.ngslRank ?? 9999);
    }
    return 0;
  });

  return merged;
}

export const CORE_VOCAB: VocabWord[] = buildMasterVocab();
