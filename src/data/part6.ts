import type { Part6Question } from '../types/toeic';

// 10 ETS-blueprint Part 6 (Text Completion) passages = 40 questions
// Each passage has 4 blanks including 1 Sentence Insertion item across ETS workplace genres.
export const PART6_QUESTIONS: Part6Question[] = [
  {
    "id": "p6-01-1",
    "part": "part6",
    "passageId": "p6-01",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Memo",
    "title": "Internal Memorandum: Cloud Storage Migration",
    "meta": [
      "To: All Staff",
      "From: Daniel Park, IT Operations Manager",
      "Date: March 14",
      "Subject: Upcoming Cloud Storage Migration"
    ],
    "body": "As part of our effort to modernize company systems, the IT department will begin the ____[1]____ of all shared project folders to our new cloud platform this Saturday, March 18, starting at 6:00 P.M.\n\nDuring this maintenance window, remote access to the internal server ____[2]____. Please save and close any open documents before leaving the office on Friday evening. ____[3]____ Once the transfer finishes on Sunday morning, employees will receive an automated confirmation link by e-mail.\n\nStarting Monday at 8:30 A.M., two IT technicians will be stationed on the fourth floor to ____[4]____ staff members with login setup and permission settings. If you notice any missing folders after signing in, please submit a support ticket through the help desk portal immediately.",
    "bodyZh": "為了配合公司系統現代化計畫，資訊部門將於本週六（3 月 18 日）晚間 6 點起，開始將所有共用專案資料夾移轉至全新的雲端平台。\n\n在此維護時段內，內部伺服器的遠端存取功能將暫停服務。請於週五傍晚下班前儲存並關閉所有開啟中的文件。留在個人工作站上尚未儲存的檔案，可能會在資料移轉過程中遺失。移轉作業於週日上午完成後，員工將會透過電子郵件收到系統自動寄發的確認連結。\n\n週一上午 8 點 30 分起，將有兩名資訊技術人員駐點於四樓，協助員工完成登入設定與權限配置。若您在登入後發現有任何遺失的資料夾，請立即透過支援服務入口網站提交報修單。",
    "choices": [
      "migrate",
      "migration",
      "migratory",
      "migrated"
    ],
    "answer": 1,
    "grammarTag": "詞性判斷",
    "fastTip": "看到 `the ____ of` 結構，空格必選名詞；認出字尾 `-tion` 即可秒選 `migration`。",
    "explanationZh": "空格位於定冠詞 `the` 與介系詞 `of` 之間，需填入名詞作受詞。(B) `migration`（移轉、遷移）為名詞，符合語法與語意。(A) `migrate` 為動詞；(C) `migratory` 為形容詞（遷移性的）；(D) `migrated` 為過去式動詞或過去分詞，皆無法單獨置於 `the ___ of` 結構中。"
  },
  {
    "id": "p6-01-2",
    "part": "part6",
    "passageId": "p6-01",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Memo",
    "title": "Internal Memorandum: Cloud Storage Migration",
    "meta": [
      "To: All Staff",
      "From: Daniel Park, IT Operations Manager",
      "Date: March 14",
      "Subject: Upcoming Cloud Storage Migration"
    ],
    "body": "As part of our effort to modernize company systems, the IT department will begin the ____[1]____ of all shared project folders to our new cloud platform this Saturday, March 18, starting at 6:00 P.M.\n\nDuring this maintenance window, remote access to the internal server ____[2]____. Please save and close any open documents before leaving the office on Friday evening. ____[3]____ Once the transfer finishes on Sunday morning, employees will receive an automated confirmation link by e-mail.\n\nStarting Monday at 8:30 A.M., two IT technicians will be stationed on the fourth floor to ____[4]____ staff members with login setup and permission settings. If you notice any missing folders after signing in, please submit a support ticket through the help desk portal immediately.",
    "bodyZh": "為了配合公司系統現代化計畫，資訊部門將於本週六（3 月 18 日）晚間 6 點起，開始將所有共用專案資料夾移轉至全新的雲端平台。\n\n在此維護時段內，內部伺服器的遠端存取功能將暫停服務。請於週五傍晚下班前儲存並關閉所有開啟中的文件。留在個人工作站上尚未儲存的檔案，可能會在資料移轉過程中遺失。移轉作業於週日上午完成後，員工將會透過電子郵件收到系統自動寄發的確認連結。\n\n週一上午 8 點 30 分起，將有兩名資訊技術人員駐點於四樓，協助員工完成登入設定與權限配置。若您在登入後發現有任何遺失的資料夾，請立即透過支援服務入口網站提交報修單。",
    "choices": [
      "was suspended",
      "has suspended",
      "is suspending",
      "will be suspended"
    ],
    "answer": 3,
    "grammarTag": "時態與語態",
    "fastTip": "先看上句未來時間點 `this Saturday`，再看主詞 `remote access` 是「被暫停」，鎖定未來被動 `will be + p.p.`。",
    "explanationZh": "前一段說明系統移轉將於「本週六晚間 6 點」進行，因此「在此維護時段內」屬於未來事件；且主詞 `remote access`（遠端存取）應為「被暫停」，須使用未來簡單式被動語態 (D) `will be suspended`。(A) `was suspended` 為過去式，與未來時間矛盾；(B) `has suspended` 與 (C) `is suspending` 皆為主動語態且時態不符。"
  },
  {
    "id": "p6-01-3",
    "part": "part6",
    "passageId": "p6-01",
    "blankNumber": 3,
    "isSentenceInsertion": true,
    "difficulty": "core",
    "documentType": "Memo",
    "title": "Internal Memorandum: Cloud Storage Migration",
    "meta": [
      "To: All Staff",
      "From: Daniel Park, IT Operations Manager",
      "Date: March 14",
      "Subject: Upcoming Cloud Storage Migration"
    ],
    "body": "As part of our effort to modernize company systems, the IT department will begin the ____[1]____ of all shared project folders to our new cloud platform this Saturday, March 18, starting at 6:00 P.M.\n\nDuring this maintenance window, remote access to the internal server ____[2]____. Please save and close any open documents before leaving the office on Friday evening. ____[3]____ Once the transfer finishes on Sunday morning, employees will receive an automated confirmation link by e-mail.\n\nStarting Monday at 8:30 A.M., two IT technicians will be stationed on the fourth floor to ____[4]____ staff members with login setup and permission settings. If you notice any missing folders after signing in, please submit a support ticket through the help desk portal immediately.",
    "bodyZh": "為了配合公司系統現代化計畫，資訊部門將於本週六（3 月 18 日）晚間 6 點起，開始將所有共用專案資料夾移轉至全新的雲端平台。\n\n在此維護時段內，內部伺服器的遠端存取功能將暫停服務。請於週五傍晚下班前儲存並關閉所有開啟中的文件。留在個人工作站上尚未儲存的檔案，可能會在資料移轉過程中遺失。移轉作業於週日上午完成後，員工將會透過電子郵件收到系統自動寄發的確認連結。\n\n週一上午 8 點 30 分起，將有兩名資訊技術人員駐點於四樓，協助員工完成登入設定與權限配置。若您在登入後發現有任何遺失的資料夾，請立即透過支援服務入口網站提交報修單。",
    "choices": [
      "Our accounting division has already approved the budget for next quarter's hardware purchase.",
      "New hires must attend a security orientation session within their first two weeks.",
      "Any unsaved files left open on local workstations may be lost during the data transfer.",
      "The software vendor recently announced that it will close its regional office in April."
    ],
    "answer": 2,
    "grammarTag": "句子插入題",
    "fastTip": "對照前後線索：前句提醒 `save and close any open documents`，後句提到 `the transfer`，唯一同時銜接兩者的就是 (C)。",
    "explanationZh": "前一句提醒員工週五下班前務必儲存並關閉開啟的文件，後一句接著說「一旦移轉（`the transfer`）於週日上午完成……」。(C)「留在個人工作站上尚未儲存的檔案可能會在資料移轉（`the data transfer`）過程中遺失」既解釋了為何要存檔關檔，又自然引出下句的 `the transfer`。(A) 談論會計部門核准下季硬體預算、(B) 談論新進人員資安訓練、(D) 談論軟體廠商關閉區域辦公室，皆與檔案移轉注意事項無關。"
  },
  {
    "id": "p6-01-4",
    "part": "part6",
    "passageId": "p6-01",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Memo",
    "title": "Internal Memorandum: Cloud Storage Migration",
    "meta": [
      "To: All Staff",
      "From: Daniel Park, IT Operations Manager",
      "Date: March 14",
      "Subject: Upcoming Cloud Storage Migration"
    ],
    "body": "As part of our effort to modernize company systems, the IT department will begin the ____[1]____ of all shared project folders to our new cloud platform this Saturday, March 18, starting at 6:00 P.M.\n\nDuring this maintenance window, remote access to the internal server ____[2]____. Please save and close any open documents before leaving the office on Friday evening. ____[3]____ Once the transfer finishes on Sunday morning, employees will receive an automated confirmation link by e-mail.\n\nStarting Monday at 8:30 A.M., two IT technicians will be stationed on the fourth floor to ____[4]____ staff members with login setup and permission settings. If you notice any missing folders after signing in, please submit a support ticket through the help desk portal immediately.",
    "bodyZh": "為了配合公司系統現代化計畫，資訊部門將於本週六（3 月 18 日）晚間 6 點起，開始將所有共用專案資料夾移轉至全新的雲端平台。\n\n在此維護時段內，內部伺服器的遠端存取功能將暫停服務。請於週五傍晚下班前儲存並關閉所有開啟中的文件。留在個人工作站上尚未儲存的檔案，可能會在資料移轉過程中遺失。移轉作業於週日上午完成後，員工將會透過電子郵件收到系統自動寄發的確認連結。\n\n週一上午 8 點 30 分起，將有兩名資訊技術人員駐點於四樓，協助員工完成登入設定與權限配置。若您在登入後發現有任何遺失的資料夾，請立即透過支援服務入口網站提交報修單。",
    "choices": [
      "approve",
      "assist",
      "assign",
      "acquire"
    ],
    "answer": 1,
    "grammarTag": "詞彙語意",
    "fastTip": "固定搭配 `assist + 人 + with + 事務` 表示「協助某人處理某事」，常考於客服與資訊支援情境。",
    "explanationZh": "句意為「兩名資訊技術人員將駐點於四樓，以協助員工完成登入設定與權限配置」。(B) `assist`（協助）常搭配介系詞 `with`（`assist someone with something`），完全符合語意與用法。(A) `approve`（核准）、(C) `assign`（指派，通常搭配 `assign someone to a task`）及 (D) `acquire`（取得、收購）皆不合句意與搭配。"
  },
  {
    "id": "p6-02-1",
    "part": "part6",
    "passageId": "p6-02",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Customer Service E-mail: Order #NC-4821 Shipping Update",
    "meta": [
      "To: Rachel Lin <r.lin@harborstudio.com>",
      "From: Customer Support <support@nordiccraft.com>",
      "Date: October 9",
      "Subject: Update on Order #NC-4821"
    ],
    "body": "Dear Ms. Lin,\n\nThank you for contacting NordicCraft regarding your recent order for four ergonomic desk lamps. We sincerely apologize for the ____[1]____ delay in delivering your package. Due to severe coastal storms earlier this week, our regional carrier temporarily halted freight departures from the central warehouse.\n\nYour shipment has now been dispatched and is scheduled to arrive by Thursday, October 12. ____[2]____, if the lamps do not reach your studio by that date, we will issue either a full refund or an expedited replacement at no extra cost.\n\nPlease note that all NordicCraft lighting fixtures include a two-year limited ____[3]____ covering electrical defects and damaged components. ____[4]____ Simply reply to this message with your order number and a brief photo of the item, and our claims team will process your request within two business days.\n\nBest regards,\nThomas Meyer\nCustomer Care Representative",
    "bodyZh": "親愛的林小姐：\n\n感謝您聯絡 NordicCraft 查詢近期訂購的四盞人體工學檯燈。對於包裹配送出現預期之外的延誤，我們深感抱歉。由於本週稍早沿海地區發生嚴重暴風雨，我們的區域貨運業者暫時中止了中央倉庫的貨運出車作業。\n\n您的貨件現已寄出，預計於 10 月 12 日（週四）前送達。然而，若檯燈未能在該日期前抵達您的工作室，我們將免費為您辦理全額退費或加急補寄新品。\n\n請注意，所有 NordicCraft 燈具均享有兩年有限保固，涵蓋電路瑕疵與零件損壞。若有任何檯燈送達時狀況不佳，您可以立即提出理賠申請。您只需回覆此信件並附上訂單編號與商品簡短照片，我們的理賠團隊將於兩個工作天內處理您的申請。\n\n敬祝順心\nThomas Meyer\n客戶服務專員",
    "choices": [
      "expect",
      "unexpectedly",
      "unexpected",
      "expectation"
    ],
    "answer": 2,
    "grammarTag": "詞性判斷",
    "fastTip": "空格位於 `the` 與名詞 `delay` 之間，須選形容詞修飾名詞，直接選 `unexpected`。",
    "explanationZh": "空格前有定冠詞 `the`，後有名詞 `delay`（延誤），需要形容詞來修飾 `delay`。(C) `unexpected`（預期之外的、突如其來的）為形容詞，符合語法與語意。(A) `expect` 為動詞；(B) `unexpectedly` 為副詞，不可直接修飾名詞；(D) `expectation` 為名詞，與 `delay` 並置不合語法。"
  },
  {
    "id": "p6-02-2",
    "part": "part6",
    "passageId": "p6-02",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Customer Service E-mail: Order #NC-4821 Shipping Update",
    "meta": [
      "To: Rachel Lin <r.lin@harborstudio.com>",
      "From: Customer Support <support@nordiccraft.com>",
      "Date: October 9",
      "Subject: Update on Order #NC-4821"
    ],
    "body": "Dear Ms. Lin,\n\nThank you for contacting NordicCraft regarding your recent order for four ergonomic desk lamps. We sincerely apologize for the ____[1]____ delay in delivering your package. Due to severe coastal storms earlier this week, our regional carrier temporarily halted freight departures from the central warehouse.\n\nYour shipment has now been dispatched and is scheduled to arrive by Thursday, October 12. ____[2]____, if the lamps do not reach your studio by that date, we will issue either a full refund or an expedited replacement at no extra cost.\n\nPlease note that all NordicCraft lighting fixtures include a two-year limited ____[3]____ covering electrical defects and damaged components. ____[4]____ Simply reply to this message with your order number and a brief photo of the item, and our claims team will process your request within two business days.\n\nBest regards,\nThomas Meyer\nCustomer Care Representative",
    "bodyZh": "親愛的林小姐：\n\n感謝您聯絡 NordicCraft 查詢近期訂購的四盞人體工學檯燈。對於包裹配送出現預期之外的延誤，我們深感抱歉。由於本週稍早沿海地區發生嚴重暴風雨，我們的區域貨運業者暫時中止了中央倉庫的貨運出車作業。\n\n您的貨件現已寄出，預計於 10 月 12 日（週四）前送達。然而，若檯燈未能在該日期前抵達您的工作室，我們將免費為您辦理全額退費或加急補寄新品。\n\n請注意，所有 NordicCraft 燈具均享有兩年有限保固，涵蓋電路瑕疵與零件損壞。若有任何檯燈送達時狀況不佳，您可以立即提出理賠申請。您只需回覆此信件並附上訂單編號與商品簡短照片，我們的理賠團隊將於兩個工作天內處理您的申請。\n\n敬祝順心\nThomas Meyer\n客戶服務專員",
    "choices": [
      "However",
      "Therefore",
      "Similarly",
      "Previously"
    ],
    "answer": 0,
    "grammarTag": "轉折副詞",
    "fastTip": "前句說「預計週四送達」，後句接「如果沒送到就退費或補寄」，語氣明顯轉折，選 `However`。",
    "explanationZh": "前句說明貨件已寄出且預計於 10 月 12 日前送達，本句則提出相反的應變方案（若未在該日前送達將退費或補寄），前後具轉折對比關係，故選 (A) `However`（然而）。(B) `Therefore`（因此）表因果，邏輯不合；(C) `Similarly`（同樣地）表類比；(D) `Previously`（先前）表過去時間，與後文未來式 `will issue` 衝突。"
  },
  {
    "id": "p6-02-3",
    "part": "part6",
    "passageId": "p6-02",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Customer Service E-mail: Order #NC-4821 Shipping Update",
    "meta": [
      "To: Rachel Lin <r.lin@harborstudio.com>",
      "From: Customer Support <support@nordiccraft.com>",
      "Date: October 9",
      "Subject: Update on Order #NC-4821"
    ],
    "body": "Dear Ms. Lin,\n\nThank you for contacting NordicCraft regarding your recent order for four ergonomic desk lamps. We sincerely apologize for the ____[1]____ delay in delivering your package. Due to severe coastal storms earlier this week, our regional carrier temporarily halted freight departures from the central warehouse.\n\nYour shipment has now been dispatched and is scheduled to arrive by Thursday, October 12. ____[2]____, if the lamps do not reach your studio by that date, we will issue either a full refund or an expedited replacement at no extra cost.\n\nPlease note that all NordicCraft lighting fixtures include a two-year limited ____[3]____ covering electrical defects and damaged components. ____[4]____ Simply reply to this message with your order number and a brief photo of the item, and our claims team will process your request within two business days.\n\nBest regards,\nThomas Meyer\nCustomer Care Representative",
    "bodyZh": "親愛的林小姐：\n\n感謝您聯絡 NordicCraft 查詢近期訂購的四盞人體工學檯燈。對於包裹配送出現預期之外的延誤，我們深感抱歉。由於本週稍早沿海地區發生嚴重暴風雨，我們的區域貨運業者暫時中止了中央倉庫的貨運出車作業。\n\n您的貨件現已寄出，預計於 10 月 12 日（週四）前送達。然而，若檯燈未能在該日期前抵達您的工作室，我們將免費為您辦理全額退費或加急補寄新品。\n\n請注意，所有 NordicCraft 燈具均享有兩年有限保固，涵蓋電路瑕疵與零件損壞。若有任何檯燈送達時狀況不佳，您可以立即提出理賠申請。您只需回覆此信件並附上訂單編號與商品簡短照片，我們的理賠團隊將於兩個工作天內處理您的申請。\n\n敬祝順心\nThomas Meyer\n客戶服務專員",
    "choices": [
      "invoice",
      "estimate",
      "deposit",
      "warranty"
    ],
    "answer": 3,
    "grammarTag": "詞彙語意",
    "fastTip": "看到 `a two-year limited ____ covering electrical defects`，立刻聯想商務高頻搭配 `limited warranty`（有限保固）。",
    "explanationZh": "句中提到「為期兩年、涵蓋電路瑕疵與零件損壞的有限……」，(D) `warranty`（保固）與 `two-year limited` 及 `covering defects` 為標準商務搭配。(A) `invoice`（發票）、(B) `estimate`（估價單）與 (C) `deposit`（訂金）皆無法與「涵蓋瑕疵與損壞零件」搭配。"
  },
  {
    "id": "p6-02-4",
    "part": "part6",
    "passageId": "p6-02",
    "blankNumber": 4,
    "isSentenceInsertion": true,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Customer Service E-mail: Order #NC-4821 Shipping Update",
    "meta": [
      "To: Rachel Lin <r.lin@harborstudio.com>",
      "From: Customer Support <support@nordiccraft.com>",
      "Date: October 9",
      "Subject: Update on Order #NC-4821"
    ],
    "body": "Dear Ms. Lin,\n\nThank you for contacting NordicCraft regarding your recent order for four ergonomic desk lamps. We sincerely apologize for the ____[1]____ delay in delivering your package. Due to severe coastal storms earlier this week, our regional carrier temporarily halted freight departures from the central warehouse.\n\nYour shipment has now been dispatched and is scheduled to arrive by Thursday, October 12. ____[2]____, if the lamps do not reach your studio by that date, we will issue either a full refund or an expedited replacement at no extra cost.\n\nPlease note that all NordicCraft lighting fixtures include a two-year limited ____[3]____ covering electrical defects and damaged components. ____[4]____ Simply reply to this message with your order number and a brief photo of the item, and our claims team will process your request within two business days.\n\nBest regards,\nThomas Meyer\nCustomer Care Representative",
    "bodyZh": "親愛的林小姐：\n\n感謝您聯絡 NordicCraft 查詢近期訂購的四盞人體工學檯燈。對於包裹配送出現預期之外的延誤，我們深感抱歉。由於本週稍早沿海地區發生嚴重暴風雨，我們的區域貨運業者暫時中止了中央倉庫的貨運出車作業。\n\n您的貨件現已寄出，預計於 10 月 12 日（週四）前送達。然而，若檯燈未能在該日期前抵達您的工作室，我們將免費為您辦理全額退費或加急補寄新品。\n\n請注意，所有 NordicCraft 燈具均享有兩年有限保固，涵蓋電路瑕疵與零件損壞。若有任何檯燈送達時狀況不佳，您可以立即提出理賠申請。您只需回覆此信件並附上訂單編號與商品簡短照片，我們的理賠團隊將於兩個工作天內處理您的申請。\n\n敬祝順心\nThomas Meyer\n客戶服務專員",
    "choices": [
      "If any lamp arrives in unsatisfactory condition, you can file a claim right away.",
      "Our retail showroom will remain closed next Monday for a private staff training event.",
      "We also offer seasonal discounts on bulk purchases of office chairs and filing cabinets.",
      "Tracking numbers are usually generated before a payment method has been verified."
    ],
    "answer": 0,
    "grammarTag": "句子插入題",
    "fastTip": "抓緊下句線索 `our claims team`（理賠團隊）與 `photo of the item`，只有 (A) 的 `file a claim` 能完美對接。",
    "explanationZh": "前句說明所有燈具享有涵蓋零件損壞的保固，後句則指示客戶「回覆訂單編號與商品照片，理賠團隊（`our claims team`）將於兩個工作天內處理申請」。(A)「若有任何檯燈送達時狀況不佳，您可以立即提出理賠申請（`file a claim`）」正好銜接前文的損壞保固，並引出後文的理賠處理步驟。(B) 談論門市下週一員工訓練公休、(C) 推銷辦公椅與檔案櫃折扣、(D) 談論追蹤編號與付款驗證，皆無法連結到「理賠團隊」。"
  },
  {
    "id": "p6-03-1",
    "part": "part6",
    "passageId": "p6-03",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Notice",
    "title": "Tenant Notice: Elevator Modernization and Garage Access",
    "meta": [
      "Issued by: Crestview Commercial Properties",
      "Location: Oakwood Business Tower",
      "Effective: May 1 – May 19",
      "Notice ID: PM-204"
    ],
    "body": "Beginning Monday, May 1, Crestview Commercial Properties will undertake a three-week modernization project on the north bank of passenger elevators in Oakwood Business Tower. The upgrades are designed to improve energy efficiency and reduce peak-hour wait times ____[1]____ throughout the twenty-story building. ____[2]____ During this period, all tenants and visitors are asked to use the south elevator bank or the central stairwell.\n\nIn addition, twenty parking spaces on Level B1 adjacent to the freight entrance have been ____[3]____ for contractor vehicles and equipment deliveries. Monthly permit holders who normally park in Zone A must relocate to designated overflow stalls on Level B3 for the duration of the project. ____[4]____, they risk having their vehicles towed at the owner's expense.\n\nProperty management appreciates your patience and cooperation as we complete these essential building improvements.",
    "bodyZh": "自 5 月 1 日（週一）起，Crestview 商業物業管理公司將針對橡木商務大樓北側客用電梯群展開為期三週的現代化更新工程。此次升級旨在提升能源效率，並大幅縮短整棟二十層樓在尖峰時段的候梯時間。在承包商更換機械纜線與控制面板期間，北側電梯將全面暫停使用。在此期間，請所有租戶與訪客改搭南側電梯或使用中央樓梯間。\n\n此外，位於地下一樓鄰近貨梯入口處的二十個停車位已劃撥給承包商車輛與設備運送專用。原於 A 區停放的月租車位持有人，於工程期間須改停至地下三樓指定的備用車位。否則，他們將面臨車輛遭拖吊的風險，相關費用由車主自行負擔。\n\n在我們完成這些重要的大樓設施改善工程期間，物業管理處感謝您的耐心與配合。",
    "choices": [
      "consider",
      "considerable",
      "consideration",
      "considerably"
    ],
    "answer": 3,
    "grammarTag": "詞性判斷",
    "fastTip": "動詞片語 `reduce peak-hour wait times` 結構已完整，空格須用副詞修飾「縮短的程度」，選 `considerably`。",
    "explanationZh": "動詞 `reduce` 與受詞 `peak-hour wait times` 已構成完整動賓結構，空格需填入副詞以修飾縮短的幅度。(D) `considerably`（大幅地、相當程度地）為副詞，符合語法與語意。(A) `consider` 為動詞；(B) `considerable` 為形容詞，不能後置修飾名詞片語；(C) `consideration` 為名詞，皆不符句構。"
  },
  {
    "id": "p6-03-2",
    "part": "part6",
    "passageId": "p6-03",
    "blankNumber": 2,
    "isSentenceInsertion": true,
    "difficulty": "advanced",
    "documentType": "Notice",
    "title": "Tenant Notice: Elevator Modernization and Garage Access",
    "meta": [
      "Issued by: Crestview Commercial Properties",
      "Location: Oakwood Business Tower",
      "Effective: May 1 – May 19",
      "Notice ID: PM-204"
    ],
    "body": "Beginning Monday, May 1, Crestview Commercial Properties will undertake a three-week modernization project on the north bank of passenger elevators in Oakwood Business Tower. The upgrades are designed to improve energy efficiency and reduce peak-hour wait times ____[1]____ throughout the twenty-story building. ____[2]____ During this period, all tenants and visitors are asked to use the south elevator bank or the central stairwell.\n\nIn addition, twenty parking spaces on Level B1 adjacent to the freight entrance have been ____[3]____ for contractor vehicles and equipment deliveries. Monthly permit holders who normally park in Zone A must relocate to designated overflow stalls on Level B3 for the duration of the project. ____[4]____, they risk having their vehicles towed at the owner's expense.\n\nProperty management appreciates your patience and cooperation as we complete these essential building improvements.",
    "bodyZh": "自 5 月 1 日（週一）起，Crestview 商業物業管理公司將針對橡木商務大樓北側客用電梯群展開為期三週的現代化更新工程。此次升級旨在提升能源效率，並大幅縮短整棟二十層樓在尖峰時段的候梯時間。在承包商更換機械纜線與控制面板期間，北側電梯將全面暫停使用。在此期間，請所有租戶與訪客改搭南側電梯或使用中央樓梯間。\n\n此外，位於地下一樓鄰近貨梯入口處的二十個停車位已劃撥給承包商車輛與設備運送專用。原於 A 區停放的月租車位持有人，於工程期間須改停至地下三樓指定的備用車位。否則，他們將面臨車輛遭拖吊的風險，相關費用由車主自行負擔。\n\n在我們完成這些重要的大樓設施改善工程期間，物業管理處感謝您的耐心與配合。",
    "choices": [
      "Security badges must be scanned at the lobby turnstiles after 7:00 P.M. on weekdays.",
      "A directory of ground-floor retail shops is posted beside the main courtyard entrance.",
      "While contractors replace the mechanical cables and control panels, the north elevators will remain completely out of service.",
      "Quarterly utility statements will be distributed to leaseholders electronically starting next month."
    ],
    "answer": 2,
    "grammarTag": "句子插入題",
    "fastTip": "後句說 `During this period... use the south elevator bank`，反推空格必須說明「北側電梯施工期間將停止運作」。",
    "explanationZh": "前文說明大樓將更新「北側電梯群」，後句緊接著要求租戶與訪客「在此期間改搭南側電梯或走中央樓梯」。(C)「在承包商更換機械纜線與控制面板期間，北側電梯將全面暫停使用」直接交代了北側電梯停運的原因與時段，完美承接前文並成為後文 `During this period` 的指涉對象。(A) 談論夜間門禁刷卡、(B) 談論一樓商場導覽牌、(D) 談論水電帳單電子化，皆與電梯工程無關。"
  },
  {
    "id": "p6-03-3",
    "part": "part6",
    "passageId": "p6-03",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Notice",
    "title": "Tenant Notice: Elevator Modernization and Garage Access",
    "meta": [
      "Issued by: Crestview Commercial Properties",
      "Location: Oakwood Business Tower",
      "Effective: May 1 – May 19",
      "Notice ID: PM-204"
    ],
    "body": "Beginning Monday, May 1, Crestview Commercial Properties will undertake a three-week modernization project on the north bank of passenger elevators in Oakwood Business Tower. The upgrades are designed to improve energy efficiency and reduce peak-hour wait times ____[1]____ throughout the twenty-story building. ____[2]____ During this period, all tenants and visitors are asked to use the south elevator bank or the central stairwell.\n\nIn addition, twenty parking spaces on Level B1 adjacent to the freight entrance have been ____[3]____ for contractor vehicles and equipment deliveries. Monthly permit holders who normally park in Zone A must relocate to designated overflow stalls on Level B3 for the duration of the project. ____[4]____, they risk having their vehicles towed at the owner's expense.\n\nProperty management appreciates your patience and cooperation as we complete these essential building improvements.",
    "bodyZh": "自 5 月 1 日（週一）起，Crestview 商業物業管理公司將針對橡木商務大樓北側客用電梯群展開為期三週的現代化更新工程。此次升級旨在提升能源效率，並大幅縮短整棟二十層樓在尖峰時段的候梯時間。在承包商更換機械纜線與控制面板期間，北側電梯將全面暫停使用。在此期間，請所有租戶與訪客改搭南側電梯或使用中央樓梯間。\n\n此外，位於地下一樓鄰近貨梯入口處的二十個停車位已劃撥給承包商車輛與設備運送專用。原於 A 區停放的月租車位持有人，於工程期間須改停至地下三樓指定的備用車位。否則，他們將面臨車輛遭拖吊的風險，相關費用由車主自行負擔。\n\n在我們完成這些重要的大樓設施改善工程期間，物業管理處感謝您的耐心與配合。",
    "choices": [
      "inspected",
      "allocated",
      "assembled",
      "evaluated"
    ],
    "answer": 1,
    "grammarTag": "詞彙語意",
    "fastTip": "商務高頻被動片語 `be allocated for` 表示「被劃撥、分配作……用途」，最常搭配空間、經費或資源。",
    "explanationZh": "句意為「地下一樓鄰近貨梯入口的二十個停車位已被劃撥給承包商車輛與設備運送使用」。(B) `allocated`（分配、劃撥）常與介系詞 `for` 連用，符合語意。(A) `inspected`（檢查）、(C) `assembled`（組裝）與 (D) `evaluated`（評估）皆無法表達「把車位保留分配給特定用途」。"
  },
  {
    "id": "p6-03-4",
    "part": "part6",
    "passageId": "p6-03",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Notice",
    "title": "Tenant Notice: Elevator Modernization and Garage Access",
    "meta": [
      "Issued by: Crestview Commercial Properties",
      "Location: Oakwood Business Tower",
      "Effective: May 1 – May 19",
      "Notice ID: PM-204"
    ],
    "body": "Beginning Monday, May 1, Crestview Commercial Properties will undertake a three-week modernization project on the north bank of passenger elevators in Oakwood Business Tower. The upgrades are designed to improve energy efficiency and reduce peak-hour wait times ____[1]____ throughout the twenty-story building. ____[2]____ During this period, all tenants and visitors are asked to use the south elevator bank or the central stairwell.\n\nIn addition, twenty parking spaces on Level B1 adjacent to the freight entrance have been ____[3]____ for contractor vehicles and equipment deliveries. Monthly permit holders who normally park in Zone A must relocate to designated overflow stalls on Level B3 for the duration of the project. ____[4]____, they risk having their vehicles towed at the owner's expense.\n\nProperty management appreciates your patience and cooperation as we complete these essential building improvements.",
    "bodyZh": "自 5 月 1 日（週一）起，Crestview 商業物業管理公司將針對橡木商務大樓北側客用電梯群展開為期三週的現代化更新工程。此次升級旨在提升能源效率，並大幅縮短整棟二十層樓在尖峰時段的候梯時間。在承包商更換機械纜線與控制面板期間，北側電梯將全面暫停使用。在此期間，請所有租戶與訪客改搭南側電梯或使用中央樓梯間。\n\n此外，位於地下一樓鄰近貨梯入口處的二十個停車位已劃撥給承包商車輛與設備運送專用。原於 A 區停放的月租車位持有人，於工程期間須改停至地下三樓指定的備用車位。否則，他們將面臨車輛遭拖吊的風險，相關費用由車主自行負擔。\n\n在我們完成這些重要的大樓設施改善工程期間，物業管理處感謝您的耐心與配合。",
    "choices": [
      "Otherwise",
      "Likewise",
      "Accordingly",
      "Nonetheless"
    ],
    "answer": 0,
    "grammarTag": "轉折副詞",
    "fastTip": "前句是強制規定 `must relocate`，後句是違規後果 `risk having their vehicles towed`，兩句之間用 `Otherwise`（否則）連接。",
    "explanationZh": "前句規定原 A 區月租車位持有人「必須改停至地下三樓備用車位」，本句則說明未依規定改停的後果（將面臨車輛遭拖吊且費用自付的風險），故須選 (A) `Otherwise`（否則）。(B) `Likewise`（同樣地）表並列；(C) `Accordingly`（因此、相應地）表順向結果，語意會變成「改停後會被拖吊」，邏輯錯誤；(D) `Nonetheless`（儘管如此）表讓步轉折，亦不合句意。"
  },
  {
    "id": "p6-04-1",
    "part": "part6",
    "passageId": "p6-04",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Benefits Enrollment and Preventive Health Program",
    "meta": [
      "Meridian BioTech Inc. — Human Resources Department",
      "450 Innovation Parkway, Austin, TX 78701",
      "October 24",
      "Dear Meridian Team Member,"
    ],
    "body": "Open enrollment for next year's employee benefits at Meridian BioTech will run from November 1 through November 21. All full-time staff with at least ninety days of service are ____[1]____ to enroll in our expanded medical and dental plans.\n\nThis year, ClearView Diagnostics will provide a complimentary annual health checkup for every enrolled employee. Additionally, our upgraded dental plan covers routine cleanings and preventive exams at in-network clinics, resulting in a substantial ____[2]____ in out-of-pocket costs. ____[3]____ Employees who prefer to retain their existing coverage elections need not take any action, as current plans will renew automatically on January 1.\n\n____[4]____ you require assistance comparing coverage tiers or verifying dependent eligibility, our benefits specialists will be available to help during Q&A sessions in Room B on November 7 and 14.\n\nSincerely,\nElena Alvarez\nVice President of Human Resources",
    "bodyZh": "Meridian 生技公司明年度員工福利的開放加退保期間為 11 月 1 日至 11 月 21 日。凡任職滿九十天以上的全職員工，皆符合資格投保我們擴增後的醫療與牙科保險方案。\n\n今年將由 ClearView 診斷中心為每位投保員工提供一次免費年度健康檢查。此外，升級後的牙科方案涵蓋特約診所的常規洗牙與預防性檢查，大幅降低自付醫療費用。若要改選升級版牙科方案或加保眷屬，您必須於 11 月 21 日前透過人資入口網站提交更新後的投保選擇表。希望維持現有保障選項的員工則無須採取任何行動，現行方案將於 1 月 1 日自動續保。\n\n若您在比較保障等級或確認眷屬投保資格方面需要協助，我們的福利專員將於 11 月 7 日及 14 日在 B 室的問答說明會期間提供協助。\n\n誠摯敬上\nElena Alvarez\n人力資源部副總裁",
    "choices": [
      "eligible",
      "hesitant",
      "grateful",
      "frequent"
    ],
    "answer": 0,
    "grammarTag": "詞彙語意",
    "fastTip": "人資與福利公告高頻片語 `be eligible to + V`（符合資格做某事），看到年資條件 `ninety days of service` 即可鎖定。",
    "explanationZh": "前文提及「任職滿九十天以上的全職員工」，這是一項資格門檻，因此 (A) `eligible`（符合資格的）搭配不定詞 `to enroll` 完全符合語意與慣用法。(B) `hesitant`（猶豫的）與 (C) `grateful`（感激的）語意不符；(D) `frequent`（頻繁的）不能用於 `be frequent to + V` 結構。"
  },
  {
    "id": "p6-04-2",
    "part": "part6",
    "passageId": "p6-04",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Benefits Enrollment and Preventive Health Program",
    "meta": [
      "Meridian BioTech Inc. — Human Resources Department",
      "450 Innovation Parkway, Austin, TX 78701",
      "October 24",
      "Dear Meridian Team Member,"
    ],
    "body": "Open enrollment for next year's employee benefits at Meridian BioTech will run from November 1 through November 21. All full-time staff with at least ninety days of service are ____[1]____ to enroll in our expanded medical and dental plans.\n\nThis year, ClearView Diagnostics will provide a complimentary annual health checkup for every enrolled employee. Additionally, our upgraded dental plan covers routine cleanings and preventive exams at in-network clinics, resulting in a substantial ____[2]____ in out-of-pocket costs. ____[3]____ Employees who prefer to retain their existing coverage elections need not take any action, as current plans will renew automatically on January 1.\n\n____[4]____ you require assistance comparing coverage tiers or verifying dependent eligibility, our benefits specialists will be available to help during Q&A sessions in Room B on November 7 and 14.\n\nSincerely,\nElena Alvarez\nVice President of Human Resources",
    "bodyZh": "Meridian 生技公司明年度員工福利的開放加退保期間為 11 月 1 日至 11 月 21 日。凡任職滿九十天以上的全職員工，皆符合資格投保我們擴增後的醫療與牙科保險方案。\n\n今年將由 ClearView 診斷中心為每位投保員工提供一次免費年度健康檢查。此外，升級後的牙科方案涵蓋特約診所的常規洗牙與預防性檢查，大幅降低自付醫療費用。若要改選升級版牙科方案或加保眷屬，您必須於 11 月 21 日前透過人資入口網站提交更新後的投保選擇表。希望維持現有保障選項的員工則無須採取任何行動，現行方案將於 1 月 1 日自動續保。\n\n若您在比較保障等級或確認眷屬投保資格方面需要協助，我們的福利專員將於 11 月 7 日及 14 日在 B 室的問答說明會期間提供協助。\n\n誠摯敬上\nElena Alvarez\n人力資源部副總裁",
    "choices": [
      "reduce",
      "reduced",
      "reducing",
      "reduction"
    ],
    "answer": 3,
    "grammarTag": "詞性判斷",
    "fastTip": "看到 `a substantial ____ in`，冠詞加形容詞後必接名詞，搭配介系詞 `in` 選 `reduction`。",
    "explanationZh": "空格前為冠詞 `a` 加形容詞 `substantial`（大幅的），後接介系詞 `in`，需要名詞作受詞。(D) `reduction`（減少、降低）為名詞，且 `a reduction in + 名詞` 為正確搭配。(A) `reduce` 為動詞；(B) `reduced` 為過去分詞／形容詞；(C) `reducing` 為動名詞／現在分詞，皆不適用於 `a substantial ___ in` 結構。"
  },
  {
    "id": "p6-04-3",
    "part": "part6",
    "passageId": "p6-04",
    "blankNumber": 3,
    "isSentenceInsertion": true,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Benefits Enrollment and Preventive Health Program",
    "meta": [
      "Meridian BioTech Inc. — Human Resources Department",
      "450 Innovation Parkway, Austin, TX 78701",
      "October 24",
      "Dear Meridian Team Member,"
    ],
    "body": "Open enrollment for next year's employee benefits at Meridian BioTech will run from November 1 through November 21. All full-time staff with at least ninety days of service are ____[1]____ to enroll in our expanded medical and dental plans.\n\nThis year, ClearView Diagnostics will provide a complimentary annual health checkup for every enrolled employee. Additionally, our upgraded dental plan covers routine cleanings and preventive exams at in-network clinics, resulting in a substantial ____[2]____ in out-of-pocket costs. ____[3]____ Employees who prefer to retain their existing coverage elections need not take any action, as current plans will renew automatically on January 1.\n\n____[4]____ you require assistance comparing coverage tiers or verifying dependent eligibility, our benefits specialists will be available to help during Q&A sessions in Room B on November 7 and 14.\n\nSincerely,\nElena Alvarez\nVice President of Human Resources",
    "bodyZh": "Meridian 生技公司明年度員工福利的開放加退保期間為 11 月 1 日至 11 月 21 日。凡任職滿九十天以上的全職員工，皆符合資格投保我們擴增後的醫療與牙科保險方案。\n\n今年將由 ClearView 診斷中心為每位投保員工提供一次免費年度健康檢查。此外，升級後的牙科方案涵蓋特約診所的常規洗牙與預防性檢查，大幅降低自付醫療費用。若要改選升級版牙科方案或加保眷屬，您必須於 11 月 21 日前透過人資入口網站提交更新後的投保選擇表。希望維持現有保障選項的員工則無須採取任何行動，現行方案將於 1 月 1 日自動續保。\n\n若您在比較保障等級或確認眷屬投保資格方面需要協助，我們的福利專員將於 11 月 7 日及 14 日在 B 室的問答說明會期間提供協助。\n\n誠摯敬上\nElena Alvarez\n人力資源部副總裁",
    "choices": [
      "ClearView Diagnostics recently relocated its billing headquarters to a larger facility downtown.",
      "To switch to the upgraded dental option or add dependents, you must submit an updated election form through the HR portal by November 21.",
      "All newly hired laboratory technicians must pass a safety certification exam before handling equipment.",
      "Parking permits for the west garage will be reissued by building security in early December."
    ],
    "answer": 1,
    "grammarTag": "句子插入題",
    "fastTip": "前句介紹 `upgraded dental plan`，後句說「維持現有選擇（`existing coverage elections`）不須動作」，空格必交代「變更方案須提交表格」。",
    "explanationZh": "前一句剛介紹完「升級後的牙科方案」，後一句則對比說明「希望維持現有保障選項（`existing coverage elections`）的員工無須採取任何行動」。(B) 說明「若要改選升級版牙科方案或加保眷屬，須於 11 月 21 日前提交更新後的投保選擇表（`updated election form`）」，既承接前文的牙科升級方案，又與後文的「維持原狀免操作」形成清楚對比。(A) 談論合作診所搬遷帳務總部、(C) 談論新進實驗室人員安全認證、(D) 談論西側車庫停車證換發，皆偏離福利加退保流程。"
  },
  {
    "id": "p6-04-4",
    "part": "part6",
    "passageId": "p6-04",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Benefits Enrollment and Preventive Health Program",
    "meta": [
      "Meridian BioTech Inc. — Human Resources Department",
      "450 Innovation Parkway, Austin, TX 78701",
      "October 24",
      "Dear Meridian Team Member,"
    ],
    "body": "Open enrollment for next year's employee benefits at Meridian BioTech will run from November 1 through November 21. All full-time staff with at least ninety days of service are ____[1]____ to enroll in our expanded medical and dental plans.\n\nThis year, ClearView Diagnostics will provide a complimentary annual health checkup for every enrolled employee. Additionally, our upgraded dental plan covers routine cleanings and preventive exams at in-network clinics, resulting in a substantial ____[2]____ in out-of-pocket costs. ____[3]____ Employees who prefer to retain their existing coverage elections need not take any action, as current plans will renew automatically on January 1.\n\n____[4]____ you require assistance comparing coverage tiers or verifying dependent eligibility, our benefits specialists will be available to help during Q&A sessions in Room B on November 7 and 14.\n\nSincerely,\nElena Alvarez\nVice President of Human Resources",
    "bodyZh": "Meridian 生技公司明年度員工福利的開放加退保期間為 11 月 1 日至 11 月 21 日。凡任職滿九十天以上的全職員工，皆符合資格投保我們擴增後的醫療與牙科保險方案。\n\n今年將由 ClearView 診斷中心為每位投保員工提供一次免費年度健康檢查。此外，升級後的牙科方案涵蓋特約診所的常規洗牙與預防性檢查，大幅降低自付醫療費用。若要改選升級版牙科方案或加保眷屬，您必須於 11 月 21 日前透過人資入口網站提交更新後的投保選擇表。希望維持現有保障選項的員工則無須採取任何行動，現行方案將於 1 月 1 日自動續保。\n\n若您在比較保障等級或確認眷屬投保資格方面需要協助，我們的福利專員將於 11 月 7 日及 14 日在 B 室的問答說明會期間提供協助。\n\n誠摯敬上\nElena Alvarez\n人力資源部副總裁",
    "choices": [
      "Had",
      "Were",
      "Should",
      "Would"
    ],
    "answer": 2,
    "grammarTag": "條件句倒裝",
    "fastTip": "句首缺連接詞且後方接 `you + 原形動詞 require`，主句用未來式 `will be available`，正是 `If` 省略倒裝句 `Should + S + V`！",
    "explanationZh": "本句為正式商務書信常見的條件子句倒裝結構，原句為 `If you should require assistance..., our benefits specialists will be available...`，省略 `If` 後將助動詞 `Should` 移至句首，後方接主詞 `you` 與原形動詞 `require`，故選 (C) `Should`。(A) `Had` 倒裝後須接過去分詞 `required`；(B) `Were` 倒裝後須接 `to require` 且主句用 `would`；(D) `Would` 無法用於條件句倒裝開頭。"
  },
  {
    "id": "p6-05-1",
    "part": "part6",
    "passageId": "p6-05",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Advertisement",
    "title": "Host Your Next Corporate Event at Grandview Pavilion",
    "meta": [
      "Presented by: Grandview Pavilion & Catering",
      "Location: 215 Riverfront Avenue, Chicago",
      "Bookings: events@grandviewpavilion.com | (312) 555-0194"
    ],
    "body": "Planning an executive luncheon, quarterly conference, or client appreciation dinner? Grandview Pavilion offers elegant private dining rooms and full-service corporate catering tailored to businesses of every size. Our culinary team prepares fresh, seasonal menus that can easily ____[1]____ vegetarian, gluten-free, and other dietary preferences.\n\nWhether you are hosting twenty guests in our sunlit Terrace Suite or two hundred attendees in our main ballroom, every booking includes high-speed wireless Internet, audiovisual equipment, and ____[2]____ event coordination. Since opening five years ago, Grandview Pavilion ____[3]____ more than four hundred successful corporate gatherings across the metropolitan area.\n\nReserve your event space before April 30 to receive a 15 percent discount on weekday catering packages and complimentary valet parking for all speakers. ____[4]____ Visit www.grandviewpavilion.com today to view sample banquet menus or schedule a private tour of our venue.",
    "bodyZh": "正在籌劃主管午宴、季度研討會或客戶答謝晚宴嗎？Grandview 宴會館提供雅致的私人包廂與全套企業外燴服務，量身滿足各種規模的商務需求。我們的廚師團隊精心準備新鮮當季菜單，能輕鬆配合素食、無麩質及其他飲食偏好。\n\n無論您是在採光充足的露台廳款待二十位賓客，或在主宴會廳舉辦兩百人的大型活動，每筆預訂皆包含高速無線網路、視聽設備與專業活動統籌服務。自五年前開幕以來，Grandview 宴會館已在大都會區成功承辦超過四百場企業聚會。\n\n於 4 月 30 日前預訂活動場地，即可享有平日外燴方案八五折優惠，以及所有講者免費代客泊車禮遇。此項季節優惠同時適用於半日研討會預訂與整晚宴會包場。立即造訪 www.grandviewpavilion.com，瀏覽宴會範例菜單或預約專人場地導覽。",
    "choices": [
      "distribute",
      "negotiate",
      "accommodate",
      "demonstrate"
    ],
    "answer": 2,
    "grammarTag": "詞彙語意",
    "fastTip": "餐飲與活動情境高頻動詞 `accommodate` 除了「容納」之外，更常表示「配合、滿足（需求／飲食偏好）」。",
    "explanationZh": "句意為「我們的廚師團隊準備新鮮當季菜單，能輕鬆配合素食、無麩質與其他飲食偏好」。(C) `accommodate`（配合、滿足需求）與 `dietary preferences` 為極常見的餐飲外燴搭配。(A) `distribute`（分發、配送）、(B) `negotiate`（協商）與 (D) `demonstrate`（展示、證明）皆與「滿足飲食需求」語意不合。"
  },
  {
    "id": "p6-05-2",
    "part": "part6",
    "passageId": "p6-05",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Advertisement",
    "title": "Host Your Next Corporate Event at Grandview Pavilion",
    "meta": [
      "Presented by: Grandview Pavilion & Catering",
      "Location: 215 Riverfront Avenue, Chicago",
      "Bookings: events@grandviewpavilion.com | (312) 555-0194"
    ],
    "body": "Planning an executive luncheon, quarterly conference, or client appreciation dinner? Grandview Pavilion offers elegant private dining rooms and full-service corporate catering tailored to businesses of every size. Our culinary team prepares fresh, seasonal menus that can easily ____[1]____ vegetarian, gluten-free, and other dietary preferences.\n\nWhether you are hosting twenty guests in our sunlit Terrace Suite or two hundred attendees in our main ballroom, every booking includes high-speed wireless Internet, audiovisual equipment, and ____[2]____ event coordination. Since opening five years ago, Grandview Pavilion ____[3]____ more than four hundred successful corporate gatherings across the metropolitan area.\n\nReserve your event space before April 30 to receive a 15 percent discount on weekday catering packages and complimentary valet parking for all speakers. ____[4]____ Visit www.grandviewpavilion.com today to view sample banquet menus or schedule a private tour of our venue.",
    "bodyZh": "正在籌劃主管午宴、季度研討會或客戶答謝晚宴嗎？Grandview 宴會館提供雅致的私人包廂與全套企業外燴服務，量身滿足各種規模的商務需求。我們的廚師團隊精心準備新鮮當季菜單，能輕鬆配合素食、無麩質及其他飲食偏好。\n\n無論您是在採光充足的露台廳款待二十位賓客，或在主宴會廳舉辦兩百人的大型活動，每筆預訂皆包含高速無線網路、視聽設備與專業活動統籌服務。自五年前開幕以來，Grandview 宴會館已在大都會區成功承辦超過四百場企業聚會。\n\n於 4 月 30 日前預訂活動場地，即可享有平日外燴方案八五折優惠，以及所有講者免費代客泊車禮遇。此項季節優惠同時適用於半日研討會預訂與整晚宴會包場。立即造訪 www.grandviewpavilion.com，瀏覽宴會範例菜單或預約專人場地導覽。",
    "choices": [
      "professional",
      "professionally",
      "profession",
      "professionalism"
    ],
    "answer": 0,
    "grammarTag": "詞性判斷",
    "fastTip": "並列結構 `Internet, equipment, and ____ event coordination` 中，空格修飾名詞 `event coordination`，須填形容詞 `professional`。",
    "explanationZh": "空格位於名詞片語 `event coordination`（活動統籌）之前，須填入形容詞作修飾語，故選 (A) `professional`（專業的）。(B) `professionally` 為副詞，不能直接修飾名詞；(C) `profession`（職業）與 (D) `professionalism`（專業精神）皆為名詞，放於此處不合語法。"
  },
  {
    "id": "p6-05-3",
    "part": "part6",
    "passageId": "p6-05",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Advertisement",
    "title": "Host Your Next Corporate Event at Grandview Pavilion",
    "meta": [
      "Presented by: Grandview Pavilion & Catering",
      "Location: 215 Riverfront Avenue, Chicago",
      "Bookings: events@grandviewpavilion.com | (312) 555-0194"
    ],
    "body": "Planning an executive luncheon, quarterly conference, or client appreciation dinner? Grandview Pavilion offers elegant private dining rooms and full-service corporate catering tailored to businesses of every size. Our culinary team prepares fresh, seasonal menus that can easily ____[1]____ vegetarian, gluten-free, and other dietary preferences.\n\nWhether you are hosting twenty guests in our sunlit Terrace Suite or two hundred attendees in our main ballroom, every booking includes high-speed wireless Internet, audiovisual equipment, and ____[2]____ event coordination. Since opening five years ago, Grandview Pavilion ____[3]____ more than four hundred successful corporate gatherings across the metropolitan area.\n\nReserve your event space before April 30 to receive a 15 percent discount on weekday catering packages and complimentary valet parking for all speakers. ____[4]____ Visit www.grandviewpavilion.com today to view sample banquet menus or schedule a private tour of our venue.",
    "bodyZh": "正在籌劃主管午宴、季度研討會或客戶答謝晚宴嗎？Grandview 宴會館提供雅致的私人包廂與全套企業外燴服務，量身滿足各種規模的商務需求。我們的廚師團隊精心準備新鮮當季菜單，能輕鬆配合素食、無麩質及其他飲食偏好。\n\n無論您是在採光充足的露台廳款待二十位賓客，或在主宴會廳舉辦兩百人的大型活動，每筆預訂皆包含高速無線網路、視聽設備與專業活動統籌服務。自五年前開幕以來，Grandview 宴會館已在大都會區成功承辦超過四百場企業聚會。\n\n於 4 月 30 日前預訂活動場地，即可享有平日外燴方案八五折優惠，以及所有講者免費代客泊車禮遇。此項季節優惠同時適用於半日研討會預訂與整晚宴會包場。立即造訪 www.grandviewpavilion.com，瀏覽宴會範例菜單或預約專人場地導覽。",
    "choices": [
      "will host",
      "is hosting",
      "hosted",
      "has hosted"
    ],
    "answer": 3,
    "grammarTag": "動詞時態",
    "fastTip": "句首出現關鍵時間線索 `Since opening five years ago`（自五年前開幕以來），主句標準搭配現在完成式 `has/have + p.p.`。",
    "explanationZh": "時間副詞片語 `Since opening five years ago`（自五年前開幕以來）表示從過去持續到現在的時間區間，因此主句必須使用現在完成式 (D) `has hosted`。(A) `will host` 為未來式；(B) `is hosting` 為現在進行式，無法與累計次數 `more than four hundred` 搭配；(C) `hosted` 為過去簡單式，無法與 `Since` 引導的持續至今時間連用。"
  },
  {
    "id": "p6-05-4",
    "part": "part6",
    "passageId": "p6-05",
    "blankNumber": 4,
    "isSentenceInsertion": true,
    "difficulty": "core",
    "documentType": "Advertisement",
    "title": "Host Your Next Corporate Event at Grandview Pavilion",
    "meta": [
      "Presented by: Grandview Pavilion & Catering",
      "Location: 215 Riverfront Avenue, Chicago",
      "Bookings: events@grandviewpavilion.com | (312) 555-0194"
    ],
    "body": "Planning an executive luncheon, quarterly conference, or client appreciation dinner? Grandview Pavilion offers elegant private dining rooms and full-service corporate catering tailored to businesses of every size. Our culinary team prepares fresh, seasonal menus that can easily ____[1]____ vegetarian, gluten-free, and other dietary preferences.\n\nWhether you are hosting twenty guests in our sunlit Terrace Suite or two hundred attendees in our main ballroom, every booking includes high-speed wireless Internet, audiovisual equipment, and ____[2]____ event coordination. Since opening five years ago, Grandview Pavilion ____[3]____ more than four hundred successful corporate gatherings across the metropolitan area.\n\nReserve your event space before April 30 to receive a 15 percent discount on weekday catering packages and complimentary valet parking for all speakers. ____[4]____ Visit www.grandviewpavilion.com today to view sample banquet menus or schedule a private tour of our venue.",
    "bodyZh": "正在籌劃主管午宴、季度研討會或客戶答謝晚宴嗎？Grandview 宴會館提供雅致的私人包廂與全套企業外燴服務，量身滿足各種規模的商務需求。我們的廚師團隊精心準備新鮮當季菜單，能輕鬆配合素食、無麩質及其他飲食偏好。\n\n無論您是在採光充足的露台廳款待二十位賓客，或在主宴會廳舉辦兩百人的大型活動，每筆預訂皆包含高速無線網路、視聽設備與專業活動統籌服務。自五年前開幕以來，Grandview 宴會館已在大都會區成功承辦超過四百場企業聚會。\n\n於 4 月 30 日前預訂活動場地，即可享有平日外燴方案八五折優惠，以及所有講者免費代客泊車禮遇。此項季節優惠同時適用於半日研討會預訂與整晚宴會包場。立即造訪 www.grandviewpavilion.com，瀏覽宴會範例菜單或預約專人場地導覽。",
    "choices": [
      "Our head chef recently published a cookbook featuring traditional Mediterranean desserts.",
      "This seasonal promotion applies to both half-day seminar reservations and full-evening banquet bookings.",
      "Several nearby office towers will undergo exterior window cleaning later this summer.",
      "Guests who lost personal belongings during last night's concert should contact the front desk."
    ],
    "answer": 1,
    "grammarTag": "句子插入題",
    "fastTip": "看指代線索！前句剛推出 4 月 30 日前的折扣優惠，(B) 的 `This seasonal promotion` 精準回指該優惠並引出下句的 `banquet menus`。",
    "explanationZh": "前一句提出「4 月 30 日前預訂享平日外燴八五折及講者免費代客泊車」的限時優惠，後一句則邀請讀者上網瀏覽「宴會菜單（`banquet menus`）」或預約場地導覽。(B)「此項季節優惠（`This seasonal promotion`）同時適用於半日研討會預訂與整晚宴會包場（`banquet bookings`）」完美銜接前文優惠內容與後文宴會主題。(A) 談論主廚出版甜點食譜、(C) 談論附近辦公大樓洗窗、(D) 談論昨晚演唱會遺失物，皆與場地預訂促銷無關。"
  },
  {
    "id": "p6-06-1",
    "part": "part6",
    "passageId": "p6-06",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Reservation Update and Shuttle Schedule Change",
    "meta": [
      "To: Kenji Sato <k.sato@pacifictrade.jp>",
      "From: Guest Services <reservations@harborviewairport.com>",
      "Date: October 8",
      "Subject: Important Update Regarding Your Upcoming Stay"
    ],
    "body": "Dear Mr. Sato,\n\nThank you for choosing Harborview Airport Hotel for your upcoming business trip from October 14 to 17. We are writing to confirm your executive suite booking and inform you of a temporary adjustment to our complimentary airport shuttle service.\n\nDue to terminal roadway paving at Gate B, our shuttle bus will depart from the hotel every thirty minutes instead of every fifteen. This schedule change will remain in effect until our drivers receive ____[1]____ from airport authorities to resume the normal route. ____[2]____, we strongly recommend allowing extra travel time before your return flight on October 17.\n\n____[3]____ If you prefer direct transportation upon arrival, our concierge desk can also arrange a private sedan at a discounted corporate rate. Please reply to this email with your flight number so we can ____[4]____ your pickup seamlessly.\n\nWarm regards,\nHannah Brooks\nGuest Services Manager",
    "bodyZh": "親愛的佐藤先生：\n\n感謝您選擇海景機場飯店作為您 10 月 14 日至 10 月 17 日商務出差的下榻之處。本信旨在確認您的行政套房訂房紀錄，並通知您本飯店免費機場接駁車服務的臨時調整事項。\n\n由於 B 登機門外航廈道路正在進行鋪設工程，本飯店的接駁巴士將由原先的每十五分鐘一班，調整為每三十分鐘自飯店發車一次。此班表異動將持續實施，直到我們的司機獲得機場當局核准以恢復原路線為止。因此，我們強烈建議您在 10 月 17 日搭乘返程班機前預留額外的交通時間。\n\n抵達第二航廈的旅客請至 C 出口附近新設的指定接駁區候車。若您抵達後偏好直達交通服務，我們的禮賓櫃檯也能以企業優惠價為您安排私人轎車。請回覆此電子郵件並提供您的航班編號，以便我們順利協調您的接機事宜。\n\n敬祝順心，\n漢娜・布魯克斯\n賓客服務經理",
    "choices": [
      "approve",
      "approved",
      "approval",
      "approvingly"
    ],
    "answer": 2,
    "grammarTag": "詞性判斷（名詞受詞）",
    "fastTip": "及物動詞 `receive` 後方緊接介系詞 `from`，空格必須填入名詞作受詞，鎖定名詞字尾 `-al`。",
    "explanationZh": "空格位於及物動詞 `receive`（收到、獲得）之後、介系詞 `from` 之前，需要名詞作為受詞，表示「獲得機場當局的核准」，故選 (C) `approval`。(A) `approve` 為動詞原形；(B) `approved` 為過去式動詞或形容詞；(D) `approvingly` 為副詞，皆無法充當 `receive` 的名詞受詞。"
  },
  {
    "id": "p6-06-2",
    "part": "part6",
    "passageId": "p6-06",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Reservation Update and Shuttle Schedule Change",
    "meta": [
      "To: Kenji Sato <k.sato@pacifictrade.jp>",
      "From: Guest Services <reservations@harborviewairport.com>",
      "Date: October 8",
      "Subject: Important Update Regarding Your Upcoming Stay"
    ],
    "body": "Dear Mr. Sato,\n\nThank you for choosing Harborview Airport Hotel for your upcoming business trip from October 14 to 17. We are writing to confirm your executive suite booking and inform you of a temporary adjustment to our complimentary airport shuttle service.\n\nDue to terminal roadway paving at Gate B, our shuttle bus will depart from the hotel every thirty minutes instead of every fifteen. This schedule change will remain in effect until our drivers receive ____[1]____ from airport authorities to resume the normal route. ____[2]____, we strongly recommend allowing extra travel time before your return flight on October 17.\n\n____[3]____ If you prefer direct transportation upon arrival, our concierge desk can also arrange a private sedan at a discounted corporate rate. Please reply to this email with your flight number so we can ____[4]____ your pickup seamlessly.\n\nWarm regards,\nHannah Brooks\nGuest Services Manager",
    "bodyZh": "親愛的佐藤先生：\n\n感謝您選擇海景機場飯店作為您 10 月 14 日至 10 月 17 日商務出差的下榻之處。本信旨在確認您的行政套房訂房紀錄，並通知您本飯店免費機場接駁車服務的臨時調整事項。\n\n由於 B 登機門外航廈道路正在進行鋪設工程，本飯店的接駁巴士將由原先的每十五分鐘一班，調整為每三十分鐘自飯店發車一次。此班表異動將持續實施，直到我們的司機獲得機場當局核准以恢復原路線為止。因此，我們強烈建議您在 10 月 17 日搭乘返程班機前預留額外的交通時間。\n\n抵達第二航廈的旅客請至 C 出口附近新設的指定接駁區候車。若您抵達後偏好直達交通服務，我們的禮賓櫃檯也能以企業優惠價為您安排私人轎車。請回覆此電子郵件並提供您的航班編號，以便我們順利協調您的接機事宜。\n\n敬祝順心，\n漢娜・布魯克斯\n賓客服務經理",
    "choices": [
      "Therefore",
      "Otherwise",
      "Nevertheless",
      "Meanwhile"
    ],
    "answer": 0,
    "grammarTag": "跨句邏輯（因果轉承副詞）",
    "fastTip": "前句說明接駁車班距拉長，後句建議「預留額外交通時間」，屬明確因果關係，秒選 `Therefore`。",
    "explanationZh": "前文指出接駁車改為每三十分鐘一班且將持續至恢復原路線為止，本句接續建議旅客在返程班機前多預留交通時間，前後為「原因→結果」關係，故選 (A) `Therefore`（因此）。(B) `Otherwise`（否則）表反面假設；(C) `Nevertheless`（然而）表讓步轉折；(D) `Meanwhile`（同時）表時間並行，均不符語意。"
  },
  {
    "id": "p6-06-3",
    "part": "part6",
    "passageId": "p6-06",
    "blankNumber": 3,
    "isSentenceInsertion": true,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Reservation Update and Shuttle Schedule Change",
    "meta": [
      "To: Kenji Sato <k.sato@pacifictrade.jp>",
      "From: Guest Services <reservations@harborviewairport.com>",
      "Date: October 8",
      "Subject: Important Update Regarding Your Upcoming Stay"
    ],
    "body": "Dear Mr. Sato,\n\nThank you for choosing Harborview Airport Hotel for your upcoming business trip from October 14 to 17. We are writing to confirm your executive suite booking and inform you of a temporary adjustment to our complimentary airport shuttle service.\n\nDue to terminal roadway paving at Gate B, our shuttle bus will depart from the hotel every thirty minutes instead of every fifteen. This schedule change will remain in effect until our drivers receive ____[1]____ from airport authorities to resume the normal route. ____[2]____, we strongly recommend allowing extra travel time before your return flight on October 17.\n\n____[3]____ If you prefer direct transportation upon arrival, our concierge desk can also arrange a private sedan at a discounted corporate rate. Please reply to this email with your flight number so we can ____[4]____ your pickup seamlessly.\n\nWarm regards,\nHannah Brooks\nGuest Services Manager",
    "bodyZh": "親愛的佐藤先生：\n\n感謝您選擇海景機場飯店作為您 10 月 14 日至 10 月 17 日商務出差的下榻之處。本信旨在確認您的行政套房訂房紀錄，並通知您本飯店免費機場接駁車服務的臨時調整事項。\n\n由於 B 登機門外航廈道路正在進行鋪設工程，本飯店的接駁巴士將由原先的每十五分鐘一班，調整為每三十分鐘自飯店發車一次。此班表異動將持續實施，直到我們的司機獲得機場當局核准以恢復原路線為止。因此，我們強烈建議您在 10 月 17 日搭乘返程班機前預留額外的交通時間。\n\n抵達第二航廈的旅客請至 C 出口附近新設的指定接駁區候車。若您抵達後偏好直達交通服務，我們的禮賓櫃檯也能以企業優惠價為您安排私人轎車。請回覆此電子郵件並提供您的航班編號，以便我們順利協調您的接機事宜。\n\n敬祝順心，\n漢娜・布魯克斯\n賓客服務經理",
    "choices": [
      "Our fitness center on the fourth floor is open twenty-four hours a day.",
      "Your final invoice will be charged to the corporate credit card on file.",
      "Early check-in requests are subject to room availability on the date of arrival.",
      "Passengers arriving at Terminal 2 should wait at the newly designated pickup zone near Exit C."
    ],
    "answer": 3,
    "grammarTag": "句子插入（前後文銜接）",
    "fastTip": "觀察後句關鍵詞 `direct transportation upon arrival` 與 `also`，空格必須先交代「抵達機場後的標準接駁候車資訊」。",
    "explanationZh": "前段說明 B 登機門道路施工導致接駁路線調整，後句則提到「若您抵達後偏好直達交通服務，禮賓櫃檯也能（`also`）安排私人轎車」。(D) 明確告知抵達第二航廈的旅客應至 C 出口附近的新指定接駁區候車，既承接前段的接駁車異動，又自然引出後句的替代接機方案，故為正解。(A) 談健身房、(B) 談信用卡扣款、(C) 談提前入住須視房況而定，皆無法銜接後句的機場接機交通安排。"
  },
  {
    "id": "p6-06-4",
    "part": "part6",
    "passageId": "p6-06",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Email",
    "title": "Reservation Update and Shuttle Schedule Change",
    "meta": [
      "To: Kenji Sato <k.sato@pacifictrade.jp>",
      "From: Guest Services <reservations@harborviewairport.com>",
      "Date: October 8",
      "Subject: Important Update Regarding Your Upcoming Stay"
    ],
    "body": "Dear Mr. Sato,\n\nThank you for choosing Harborview Airport Hotel for your upcoming business trip from October 14 to 17. We are writing to confirm your executive suite booking and inform you of a temporary adjustment to our complimentary airport shuttle service.\n\nDue to terminal roadway paving at Gate B, our shuttle bus will depart from the hotel every thirty minutes instead of every fifteen. This schedule change will remain in effect until our drivers receive ____[1]____ from airport authorities to resume the normal route. ____[2]____, we strongly recommend allowing extra travel time before your return flight on October 17.\n\n____[3]____ If you prefer direct transportation upon arrival, our concierge desk can also arrange a private sedan at a discounted corporate rate. Please reply to this email with your flight number so we can ____[4]____ your pickup seamlessly.\n\nWarm regards,\nHannah Brooks\nGuest Services Manager",
    "bodyZh": "親愛的佐藤先生：\n\n感謝您選擇海景機場飯店作為您 10 月 14 日至 10 月 17 日商務出差的下榻之處。本信旨在確認您的行政套房訂房紀錄，並通知您本飯店免費機場接駁車服務的臨時調整事項。\n\n由於 B 登機門外航廈道路正在進行鋪設工程，本飯店的接駁巴士將由原先的每十五分鐘一班，調整為每三十分鐘自飯店發車一次。此班表異動將持續實施，直到我們的司機獲得機場當局核准以恢復原路線為止。因此，我們強烈建議您在 10 月 17 日搭乘返程班機前預留額外的交通時間。\n\n抵達第二航廈的旅客請至 C 出口附近新設的指定接駁區候車。若您抵達後偏好直達交通服務，我們的禮賓櫃檯也能以企業優惠價為您安排私人轎車。請回覆此電子郵件並提供您的航班編號，以便我們順利協調您的接機事宜。\n\n敬祝順心，\n漢娜・布魯克斯\n賓客服務經理",
    "choices": [
      "hesitate",
      "coordinate",
      "withdraw",
      "assemble"
    ],
    "answer": 1,
    "grammarTag": "商務字彙（動詞搭配）",
    "fastTip": "受詞為 `your pickup`（您的接機安排），搭配副詞 `seamlessly`（順利無縫地），應選表示「協調、統籌」的 `coordinate`。",
    "explanationZh": "句意為「請回覆您的航班編號，以便我們順利協調您的接機事宜」。(B) `coordinate`（協調、統籌安排）與 `pickup`（接機）搭配最自然準確。(A) `hesitate`（猶豫）為不及物動詞且語意不合；(C) `withdraw`（撤回、提款）與 (D) `assemble`（組裝、集合）皆不符合接機服務語境。"
  },
  {
    "id": "p6-07-1",
    "part": "part6",
    "passageId": "p6-07",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Memo",
    "title": "Mandatory Calibration and Inspection of Assembly Line 4",
    "meta": [
      "To: All Production Supervisors and Quality Technicians",
      "From: Elena Morales, Director of Plant Operations",
      "Date: March 18",
      "Subject: Scheduled Equipment Inspection on Assembly Line 4"
    ],
    "body": "During last week's internal quality audit, technicians identified minor voltage fluctuations on two robotic welding arms operating on Assembly Line 4. Although no defective components reached customers, the variance slightly exceeded our internal safety ____[1]____.\n\nTo prevent unexpected downtime during next month's peak order cycle, external engineers will perform a comprehensive recalibration this Thursday from 6:00 A.M. to 11:00 A.M. ____[2]____ Supervisors should verify that all work-in-progress units are cleared from the conveyor belts before the inspection team arrives.\n\nBecause precision sensors will be replaced during the procedure, technicians must document every adjustment ____[3]____ in the digital maintenance log. Once recalibration finishes, Line 4 ____[4]____ a two-hour trial run before resuming full commercial production. Please contact my office if your shift schedule requires temporary reassignment.",
    "bodyZh": "在上週的內部品質稽核中，技術人員發現四號組裝線上兩台機器焊接手臂出現輕微的電壓波動。雖然沒有任何瑕疵零組件流入客戶端，但該誤差值仍略微超出本廠的內部安全門檻。\n\n為避免下個月訂單高峰期間發生非預期停機，外部工程師將於本週四上午 6:00 至上午 11:00 進行全面重新校準。因此，該產線的製造作業將在這五小時期間暫時停止。主管應於檢測團隊抵達前，確認所有在製品均已自輸送帶清空。\n\n由於檢修過程中將更換精密感測器，技術人員必須在數位維修紀錄中精確登載每一項調整。重新校準完成後，四號產線在恢復全面商業生產前，將進行兩小時的試運轉。若您的班表需要臨時調派，請與我的辦公室聯繫。",
    "choices": [
      "ingredients",
      "thresholds",
      "subsidies",
      "itineraries"
    ],
    "answer": 1,
    "grammarTag": "商務字彙（名詞搭配）",
    "fastTip": "動詞 `exceeded`（超出）搭配 `internal safety ___`，表示誤差超過安全上限，應選 `thresholds`（門檻、臨界值）。",
    "explanationZh": "前文指出電壓出現波動，此句說明誤差值（`variance`）略微超過公司內部的「安全門檻」，故選 (B) `thresholds`（門檻、臨界值）。(A) `ingredients`（成分、原料）、(C) `subsidies`（補助金）與 (D) `itineraries`（行程表）均無法與 `safety` 構成符合廠區品管情境的搭配。"
  },
  {
    "id": "p6-07-2",
    "part": "part6",
    "passageId": "p6-07",
    "blankNumber": 2,
    "isSentenceInsertion": true,
    "difficulty": "advanced",
    "documentType": "Memo",
    "title": "Mandatory Calibration and Inspection of Assembly Line 4",
    "meta": [
      "To: All Production Supervisors and Quality Technicians",
      "From: Elena Morales, Director of Plant Operations",
      "Date: March 18",
      "Subject: Scheduled Equipment Inspection on Assembly Line 4"
    ],
    "body": "During last week's internal quality audit, technicians identified minor voltage fluctuations on two robotic welding arms operating on Assembly Line 4. Although no defective components reached customers, the variance slightly exceeded our internal safety ____[1]____.\n\nTo prevent unexpected downtime during next month's peak order cycle, external engineers will perform a comprehensive recalibration this Thursday from 6:00 A.M. to 11:00 A.M. ____[2]____ Supervisors should verify that all work-in-progress units are cleared from the conveyor belts before the inspection team arrives.\n\nBecause precision sensors will be replaced during the procedure, technicians must document every adjustment ____[3]____ in the digital maintenance log. Once recalibration finishes, Line 4 ____[4]____ a two-hour trial run before resuming full commercial production. Please contact my office if your shift schedule requires temporary reassignment.",
    "bodyZh": "在上週的內部品質稽核中，技術人員發現四號組裝線上兩台機器焊接手臂出現輕微的電壓波動。雖然沒有任何瑕疵零組件流入客戶端，但該誤差值仍略微超出本廠的內部安全門檻。\n\n為避免下個月訂單高峰期間發生非預期停機，外部工程師將於本週四上午 6:00 至上午 11:00 進行全面重新校準。因此，該產線的製造作業將在這五小時期間暫時停止。主管應於檢測團隊抵達前，確認所有在製品均已自輸送帶清空。\n\n由於檢修過程中將更換精密感測器，技術人員必須在數位維修紀錄中精確登載每一項調整。重新校準完成後，四號產線在恢復全面商業生產前，將進行兩小時的試運轉。若您的班表需要臨時調派，請與我的辦公室聯繫。",
    "choices": [
      "Last quarter's export figures surpassed management's initial forecast by twelve percent.",
      "Newly hired assembly workers must attend an orientation seminar in the human resources office.",
      "Consequently, manufacturing operations on that line will be temporarily suspended throughout the five-hour window.",
      "The cafeteria will extend its lunch service hours to accommodate evening shift employees."
    ],
    "answer": 2,
    "grammarTag": "句子插入（代名詞與時間線索）",
    "fastTip": "留意前句 `6:00 A.M. to 11:00 A.M.` 與選項中的 `the five-hour window` 精準呼應，且自然帶出後句「清空輸送帶」的指示。",
    "explanationZh": "前句說明工程師將於週四早上 6:00 至 11:00 進行校準（共五小時），後句要求主管先清空輸送帶上的在製品。(C) 以 `that line` 回指四號組裝線、以 `the five-hour window` 精準對應 6:00 至 11:00，並說明產線將暫停運作，直接交代為何必須先清空輸送帶，故為正解。(A) 談出口業績、(B) 談新進員工訓練、(D) 談餐廳供餐時間，皆與設備校準停機無關。"
  },
  {
    "id": "p6-07-3",
    "part": "part6",
    "passageId": "p6-07",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Memo",
    "title": "Mandatory Calibration and Inspection of Assembly Line 4",
    "meta": [
      "To: All Production Supervisors and Quality Technicians",
      "From: Elena Morales, Director of Plant Operations",
      "Date: March 18",
      "Subject: Scheduled Equipment Inspection on Assembly Line 4"
    ],
    "body": "During last week's internal quality audit, technicians identified minor voltage fluctuations on two robotic welding arms operating on Assembly Line 4. Although no defective components reached customers, the variance slightly exceeded our internal safety ____[1]____.\n\nTo prevent unexpected downtime during next month's peak order cycle, external engineers will perform a comprehensive recalibration this Thursday from 6:00 A.M. to 11:00 A.M. ____[2]____ Supervisors should verify that all work-in-progress units are cleared from the conveyor belts before the inspection team arrives.\n\nBecause precision sensors will be replaced during the procedure, technicians must document every adjustment ____[3]____ in the digital maintenance log. Once recalibration finishes, Line 4 ____[4]____ a two-hour trial run before resuming full commercial production. Please contact my office if your shift schedule requires temporary reassignment.",
    "bodyZh": "在上週的內部品質稽核中，技術人員發現四號組裝線上兩台機器焊接手臂出現輕微的電壓波動。雖然沒有任何瑕疵零組件流入客戶端，但該誤差值仍略微超出本廠的內部安全門檻。\n\n為避免下個月訂單高峰期間發生非預期停機，外部工程師將於本週四上午 6:00 至上午 11:00 進行全面重新校準。因此，該產線的製造作業將在這五小時期間暫時停止。主管應於檢測團隊抵達前，確認所有在製品均已自輸送帶清空。\n\n由於檢修過程中將更換精密感測器，技術人員必須在數位維修紀錄中精確登載每一項調整。重新校準完成後，四號產線在恢復全面商業生產前，將進行兩小時的試運轉。若您的班表需要臨時調派，請與我的辦公室聯繫。",
    "choices": [
      "accurately",
      "accurate",
      "accuracy",
      "accuracies"
    ],
    "answer": 0,
    "grammarTag": "詞性判斷（副詞修飾動詞）",
    "fastTip": "主詞＋動詞＋受詞（`technicians must document every adjustment`）結構已完整，空格修飾動詞 `document`，需選副詞 `accurately`。",
    "explanationZh": "子句結構 `technicians` (S) + `must document` (V) + `every adjustment` (O) 已完整，空格用來修飾動詞 `document`（記錄），說明「精確地記錄每一項調整」，故需填入副詞 (A) `accurately`。(B) `accurate` 為形容詞，(C) `accuracy` 與 (D) `accuracies` 為名詞，皆不符文法結構。"
  },
  {
    "id": "p6-07-4",
    "part": "part6",
    "passageId": "p6-07",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Memo",
    "title": "Mandatory Calibration and Inspection of Assembly Line 4",
    "meta": [
      "To: All Production Supervisors and Quality Technicians",
      "From: Elena Morales, Director of Plant Operations",
      "Date: March 18",
      "Subject: Scheduled Equipment Inspection on Assembly Line 4"
    ],
    "body": "During last week's internal quality audit, technicians identified minor voltage fluctuations on two robotic welding arms operating on Assembly Line 4. Although no defective components reached customers, the variance slightly exceeded our internal safety ____[1]____.\n\nTo prevent unexpected downtime during next month's peak order cycle, external engineers will perform a comprehensive recalibration this Thursday from 6:00 A.M. to 11:00 A.M. ____[2]____ Supervisors should verify that all work-in-progress units are cleared from the conveyor belts before the inspection team arrives.\n\nBecause precision sensors will be replaced during the procedure, technicians must document every adjustment ____[3]____ in the digital maintenance log. Once recalibration finishes, Line 4 ____[4]____ a two-hour trial run before resuming full commercial production. Please contact my office if your shift schedule requires temporary reassignment.",
    "bodyZh": "在上週的內部品質稽核中，技術人員發現四號組裝線上兩台機器焊接手臂出現輕微的電壓波動。雖然沒有任何瑕疵零組件流入客戶端，但該誤差值仍略微超出本廠的內部安全門檻。\n\n為避免下個月訂單高峰期間發生非預期停機，外部工程師將於本週四上午 6:00 至上午 11:00 進行全面重新校準。因此，該產線的製造作業將在這五小時期間暫時停止。主管應於檢測團隊抵達前，確認所有在製品均已自輸送帶清空。\n\n由於檢修過程中將更換精密感測器，技術人員必須在數位維修紀錄中精確登載每一項調整。重新校準完成後，四號產線在恢復全面商業生產前，將進行兩小時的試運轉。若您的班表需要臨時調派，請與我的辦公室聯繫。",
    "choices": [
      "underwent",
      "had undergone",
      "was undergoing",
      "will undergo"
    ],
    "answer": 3,
    "grammarTag": "跨句時態（未來條件時間子句）",
    "fastTip": "前文點出檢修訂於「本週四」，且時間子句 `Once recalibration finishes` 以現在式表未來，主要子句必用未來式 `will + V`。",
    "explanationZh": "本備忘錄通知的是即將在本週四進行的設備校準，時間副詞子句 `Once recalibration finishes`（一旦重新校準完成）使用現在簡單式代替未來式，因此主要子句必須使用未來簡單式，表達「四號產線將經歷兩小時試運轉」，故選 (D) `will undergo`。(A) `underwent`、(B) `had undergone` 與 (C) `was undergoing` 皆屬過去時態，與未來排程衝突。"
  },
  {
    "id": "p6-08-1",
    "part": "part6",
    "passageId": "p6-08",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Enterprise Analytics Subscription Renewal Notice",
    "meta": [
      "Meridian Data Solutions",
      "420 Market Street, Suite 900, San Francisco, CA",
      "November 4",
      "Ms. Claire Dubois, Finance Director, Verve Logistics"
    ],
    "body": "Dear Ms. Dubois,\n\nThank you for partnering with Meridian Data Solutions over the past year. Your company's annual subscription to our Enterprise Analytics Suite is scheduled to expire on December 31. Unless we receive written notice of cancellation by December 15, your plan ____[1]____ automatically for an additional twelve-month term.\n\nBeginning next fiscal year, our standard enterprise license will include expanded cloud storage and automated quarterly compliance reports at no extra charge. To reflect recent infrastructure upgrades, however, the annual renewal fee will undergo a modest ____[2]____ of four percent, bringing your total to $14,560.\n\nPlease review the enclosed billing statement and verify that your purchase order number is listed correctly. Accounts settled prior to December 20 are ____[3]____ for a two-percent early-payment rebate applied directly to the invoice. ____[4]____\n\nSincerely,\nRachel Bennett\nSenior Account Manager",
    "bodyZh": "親愛的杜波依斯女士：\n\n感謝貴公司過去一年來與子午線數據解決方案公司合作。貴公司訂閱的企業分析套件年度方案預計於 12 月 31 日到期。除非本公司於 12 月 15 日前收到書面取消通知，否則您的方案將自動續約，延長十二個月期程。\n\n自下一個會計年度起，我們的標準企業授權將免費包含擴充雲端儲存空間及自動化季度法規遵循報告。然而，為反映近期基礎架構升級成本，年度續約費用將微幅調整百分之四，總金額為 14,560 美元。\n\n請檢閱隨函檢附的帳單明細，並確認您的採購單編號記載無誤。凡於 12 月 20 日前結清之帳戶，皆符合資格享有直接折抵於發票上的百分之二提前付款回饋。若您對這些修訂後的計費條款有任何疑問，或希望調整使用者人數，請直接與我聯繫。\n\n謹致謝忱，\n瑞秋・班奈特\n資深客戶經理",
    "choices": [
      "was renewed",
      "had been renewed",
      "renewing",
      "will be renewed"
    ],
    "answer": 3,
    "grammarTag": "跨句時態與語態（未來被動）",
    "fastTip": "條件子句 `Unless we receive ... by December 15` 指向未來事件，主詞 `your plan` 為被續約對象，鎖定未來被動 `will be renewed`。",
    "explanationZh": "發信日期為 11 月 4 日，前句指出訂閱將於 12 月 31 日到期，條件子句 `Unless we receive... by December 15` 以現在式表未來條件，主詞 `your plan` 需採未來式被動語態「將會自動被續約」，故選 (D) `will be renewed`。(A) `was renewed` 與 (B) `had been renewed` 均為過去時態；(C) `renewing` 缺少助動詞，無法構成主要子句述語。"
  },
  {
    "id": "p6-08-2",
    "part": "part6",
    "passageId": "p6-08",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Enterprise Analytics Subscription Renewal Notice",
    "meta": [
      "Meridian Data Solutions",
      "420 Market Street, Suite 900, San Francisco, CA",
      "November 4",
      "Ms. Claire Dubois, Finance Director, Verve Logistics"
    ],
    "body": "Dear Ms. Dubois,\n\nThank you for partnering with Meridian Data Solutions over the past year. Your company's annual subscription to our Enterprise Analytics Suite is scheduled to expire on December 31. Unless we receive written notice of cancellation by December 15, your plan ____[1]____ automatically for an additional twelve-month term.\n\nBeginning next fiscal year, our standard enterprise license will include expanded cloud storage and automated quarterly compliance reports at no extra charge. To reflect recent infrastructure upgrades, however, the annual renewal fee will undergo a modest ____[2]____ of four percent, bringing your total to $14,560.\n\nPlease review the enclosed billing statement and verify that your purchase order number is listed correctly. Accounts settled prior to December 20 are ____[3]____ for a two-percent early-payment rebate applied directly to the invoice. ____[4]____\n\nSincerely,\nRachel Bennett\nSenior Account Manager",
    "bodyZh": "親愛的杜波依斯女士：\n\n感謝貴公司過去一年來與子午線數據解決方案公司合作。貴公司訂閱的企業分析套件年度方案預計於 12 月 31 日到期。除非本公司於 12 月 15 日前收到書面取消通知，否則您的方案將自動續約，延長十二個月期程。\n\n自下一個會計年度起，我們的標準企業授權將免費包含擴充雲端儲存空間及自動化季度法規遵循報告。然而，為反映近期基礎架構升級成本，年度續約費用將微幅調整百分之四，總金額為 14,560 美元。\n\n請檢閱隨函檢附的帳單明細，並確認您的採購單編號記載無誤。凡於 12 月 20 日前結清之帳戶，皆符合資格享有直接折抵於發票上的百分之二提前付款回饋。若您對這些修訂後的計費條款有任何疑問，或希望調整使用者人數，請直接與我聯繫。\n\n謹致謝忱，\n瑞秋・班奈特\n資深客戶經理",
    "choices": [
      "adjust",
      "adjustable",
      "adjustment",
      "adjusted"
    ],
    "answer": 2,
    "grammarTag": "詞性判斷（冠詞＋形容詞＋名詞）",
    "fastTip": "空格位於 `a modest`（冠詞＋形容詞）之後與 `of four percent` 之前，必填單數名詞 `adjustment`。",
    "explanationZh": "空格前有不定冠詞 `a` 與形容詞 `modest`（溫和的、微幅的），後方接介系詞片語 `of four percent`，文法上必須填入單數名詞作為及物動詞 `undergo` 的受詞，故選 (C) `adjustment`（調整）。(A) `adjust` 為動詞；(B) `adjustable` 與 (D) `adjusted` 為形容詞或分詞，皆不合結構。"
  },
  {
    "id": "p6-08-3",
    "part": "part6",
    "passageId": "p6-08",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Enterprise Analytics Subscription Renewal Notice",
    "meta": [
      "Meridian Data Solutions",
      "420 Market Street, Suite 900, San Francisco, CA",
      "November 4",
      "Ms. Claire Dubois, Finance Director, Verve Logistics"
    ],
    "body": "Dear Ms. Dubois,\n\nThank you for partnering with Meridian Data Solutions over the past year. Your company's annual subscription to our Enterprise Analytics Suite is scheduled to expire on December 31. Unless we receive written notice of cancellation by December 15, your plan ____[1]____ automatically for an additional twelve-month term.\n\nBeginning next fiscal year, our standard enterprise license will include expanded cloud storage and automated quarterly compliance reports at no extra charge. To reflect recent infrastructure upgrades, however, the annual renewal fee will undergo a modest ____[2]____ of four percent, bringing your total to $14,560.\n\nPlease review the enclosed billing statement and verify that your purchase order number is listed correctly. Accounts settled prior to December 20 are ____[3]____ for a two-percent early-payment rebate applied directly to the invoice. ____[4]____\n\nSincerely,\nRachel Bennett\nSenior Account Manager",
    "bodyZh": "親愛的杜波依斯女士：\n\n感謝貴公司過去一年來與子午線數據解決方案公司合作。貴公司訂閱的企業分析套件年度方案預計於 12 月 31 日到期。除非本公司於 12 月 15 日前收到書面取消通知，否則您的方案將自動續約，延長十二個月期程。\n\n自下一個會計年度起，我們的標準企業授權將免費包含擴充雲端儲存空間及自動化季度法規遵循報告。然而，為反映近期基礎架構升級成本，年度續約費用將微幅調整百分之四，總金額為 14,560 美元。\n\n請檢閱隨函檢附的帳單明細，並確認您的採購單編號記載無誤。凡於 12 月 20 日前結清之帳戶，皆符合資格享有直接折抵於發票上的百分之二提前付款回饋。若您對這些修訂後的計費條款有任何疑問，或希望調整使用者人數，請直接與我聯繫。\n\n謹致謝忱，\n瑞秋・班奈特\n資深客戶經理",
    "choices": [
      "eligible",
      "reluctant",
      "obsolete",
      "adjacent"
    ],
    "answer": 0,
    "grammarTag": "商務字彙（形容詞慣用搭配）",
    "fastTip": "看到 `be ___ for + 優惠／回饋（rebate）`，立刻鎖定多益高頻搭配 `be eligible for`（符合……資格）。",
    "explanationZh": "句意為「在 12 月 20 日前結清的帳戶符合資格享有百分之二的提前付款回饋」。`be eligible for` 為固定商務搭配，表「符合……的資格」，故選 (A) `eligible`。(B) `reluctant`（不情願的）、(C) `obsolete`（過時淘汰的）與 (D) `adjacent`（鄰近的，常接 `to`）在語意與介系詞搭配上皆不符。"
  },
  {
    "id": "p6-08-4",
    "part": "part6",
    "passageId": "p6-08",
    "blankNumber": 4,
    "isSentenceInsertion": true,
    "difficulty": "advanced",
    "documentType": "Letter",
    "title": "Annual Enterprise Analytics Subscription Renewal Notice",
    "meta": [
      "Meridian Data Solutions",
      "420 Market Street, Suite 900, San Francisco, CA",
      "November 4",
      "Ms. Claire Dubois, Finance Director, Verve Logistics"
    ],
    "body": "Dear Ms. Dubois,\n\nThank you for partnering with Meridian Data Solutions over the past year. Your company's annual subscription to our Enterprise Analytics Suite is scheduled to expire on December 31. Unless we receive written notice of cancellation by December 15, your plan ____[1]____ automatically for an additional twelve-month term.\n\nBeginning next fiscal year, our standard enterprise license will include expanded cloud storage and automated quarterly compliance reports at no extra charge. To reflect recent infrastructure upgrades, however, the annual renewal fee will undergo a modest ____[2]____ of four percent, bringing your total to $14,560.\n\nPlease review the enclosed billing statement and verify that your purchase order number is listed correctly. Accounts settled prior to December 20 are ____[3]____ for a two-percent early-payment rebate applied directly to the invoice. ____[4]____\n\nSincerely,\nRachel Bennett\nSenior Account Manager",
    "bodyZh": "親愛的杜波依斯女士：\n\n感謝貴公司過去一年來與子午線數據解決方案公司合作。貴公司訂閱的企業分析套件年度方案預計於 12 月 31 日到期。除非本公司於 12 月 15 日前收到書面取消通知，否則您的方案將自動續約，延長十二個月期程。\n\n自下一個會計年度起，我們的標準企業授權將免費包含擴充雲端儲存空間及自動化季度法規遵循報告。然而，為反映近期基礎架構升級成本，年度續約費用將微幅調整百分之四，總金額為 14,560 美元。\n\n請檢閱隨函檢附的帳單明細，並確認您的採購單編號記載無誤。凡於 12 月 20 日前結清之帳戶，皆符合資格享有直接折抵於發票上的百分之二提前付款回饋。若您對這些修訂後的計費條款有任何疑問，或希望調整使用者人數，請直接與我聯繫。\n\n謹致謝忱，\n瑞秋・班奈特\n資深客戶經理",
    "choices": [
      "Our technical support hotline is currently closed for a national holiday.",
      "Should you have any questions regarding these revised billing terms or wish to modify your user count, please contact me directly.",
      "Our regional sales office in Toronto will host a product demonstration next spring.",
      "All physical warehouse shipments were delivered ahead of schedule last Tuesday."
    ],
    "answer": 1,
    "grammarTag": "句子插入（信件結尾與指代線索）",
    "fastTip": "空格位於正式商業信函最後一句，選項 (B) 以 `these revised billing terms` 回指前文費率調整與早鳥回饋，且符合客戶經理署名語氣。",
    "explanationZh": "前兩段說明新年度續約費率調漲百分之四及提前付款百分之二回饋等帳務細節，空格位於信末署名 `Senior Account Manager` 之前。(B) 以 `these revised billing terms`（這些修訂後的計費條款）精準總結前文內容，並以禮貌的客戶服務結語邀請收件人直接聯繫，銜接最為自然。(A) 稱技術專線休假中，與帳務續約通知無關；(C) 談多倫多分公司明年春季舉辦產品展示會；(D) 談實體倉儲出貨，皆偏離軟體訂閱續約主題。"
  },
  {
    "id": "p6-09-1",
    "part": "part6",
    "passageId": "p6-09",
    "blankNumber": 1,
    "isSentenceInsertion": true,
    "difficulty": "advanced",
    "documentType": "Article",
    "title": "Helios BioTech Unveils Next-Generation Diagnostic Sensor and Regional Hub",
    "meta": [
      "Business Wire — Biotech & Corporate Development",
      "Published: May 12",
      "Location: Boston, Massachusetts"
    ],
    "body": "BOSTON — Helios BioTech announced today the commercial launch of AeroSense Pro, a portable blood-screening device capable of delivering laboratory-grade results in under three minutes. ____[1]____ Hospitals across North America have already placed pre-orders exceeding 4,000 units ahead of next month's initial rollout.\n\nThe launch follows three years of intensive research led by chief scientist Dr. Marcus Lin. ____[2]____ the compact hardware requires far less power than conventional benchtop analyzers, rural clinics with limited electrical infrastructure can operate it reliably throughout the day.\n\nTo meet surging international demand, Helios BioTech also disclosed plans to ____[3]____ a regional distribution and training center in Singapore by the fourth quarter. Industry analysts expect the expansion to strengthen the firm's ____[4]____ in Southeast Asian healthcare markets while shortening delivery lead times by nearly half.",
    "bodyZh": "波士頓訊——太陽神生技公司（Helios BioTech）今日宣布正式推出可攜式血液篩檢裝置 AeroSense Pro，該產品能在三分鐘內提供實驗室等級的檢測結果。這台輕巧的裝置在十二家醫療中心完成臨床試驗後，近期已取得完整的法規核准。在下個月首批上市前，北美各地醫院的預購量已突破四千台。\n\n本次產品上市歷經首席科學家馬庫斯・林博士領導長達三年的密集研發。由於這套輕巧硬體的耗電量遠低於傳統桌上型分析儀，電力基礎設施有限的偏鄉診所也能全天候穩定操作。\n\n為因應激增的國際需求，太陽神生技公司同時揭露計畫，預計於第四季前在新加坡設立區域配銷與培訓中心。產業分析師預期，此項擴張計畫將強化該公司在東南亞醫療保健市場的競爭力，同時使交貨前置時間縮短近一半。",
    "choices": [
      "The compact unit recently earned full regulatory clearance following clinical trials at twelve medical centers.",
      "However, the company recently decided to discontinue all medical device manufacturing permanently.",
      "Visitors attending the regional trade expo must park in the underground garage behind Building B.",
      "Several local restaurants near the Boston headquarters have updated their seasonal lunch menus."
    ],
    "answer": 0,
    "grammarTag": "句子插入（產品上市背景銜接）",
    "fastTip": "前句宣布醫療檢測儀上市，後句指北美醫院已大量預購；選項 (A) 以 `The compact unit` 承接前句裝置，並交代通過核准的上市前提。",
    "explanationZh": "首句宣布 AeroSense Pro 可攜式血液篩檢裝置正式上市，後句說明北美各醫院已搶先預購逾四千台。(A) 中的 `The compact unit`（這台輕巧的裝置）直接呼應前句的 `portable blood-screening device`，且說明該產品經臨床試驗後已取得完整法規核准，合理鋪陳醫院放心大量預購的背景，故為正解。(B) 稱公司將永久停產，與前後文矛盾；(C) 談展場停車、(D) 談總部附近餐廳，均與新聞主題無關。"
  },
  {
    "id": "p6-09-2",
    "part": "part6",
    "passageId": "p6-09",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Article",
    "title": "Helios BioTech Unveils Next-Generation Diagnostic Sensor and Regional Hub",
    "meta": [
      "Business Wire — Biotech & Corporate Development",
      "Published: May 12",
      "Location: Boston, Massachusetts"
    ],
    "body": "BOSTON — Helios BioTech announced today the commercial launch of AeroSense Pro, a portable blood-screening device capable of delivering laboratory-grade results in under three minutes. ____[1]____ Hospitals across North America have already placed pre-orders exceeding 4,000 units ahead of next month's initial rollout.\n\nThe launch follows three years of intensive research led by chief scientist Dr. Marcus Lin. ____[2]____ the compact hardware requires far less power than conventional benchtop analyzers, rural clinics with limited electrical infrastructure can operate it reliably throughout the day.\n\nTo meet surging international demand, Helios BioTech also disclosed plans to ____[3]____ a regional distribution and training center in Singapore by the fourth quarter. Industry analysts expect the expansion to strengthen the firm's ____[4]____ in Southeast Asian healthcare markets while shortening delivery lead times by nearly half.",
    "bodyZh": "波士頓訊——太陽神生技公司（Helios BioTech）今日宣布正式推出可攜式血液篩檢裝置 AeroSense Pro，該產品能在三分鐘內提供實驗室等級的檢測結果。這台輕巧的裝置在十二家醫療中心完成臨床試驗後，近期已取得完整的法規核准。在下個月首批上市前，北美各地醫院的預購量已突破四千台。\n\n本次產品上市歷經首席科學家馬庫斯・林博士領導長達三年的密集研發。由於這套輕巧硬體的耗電量遠低於傳統桌上型分析儀，電力基礎設施有限的偏鄉診所也能全天候穩定操作。\n\n為因應激增的國際需求，太陽神生技公司同時揭露計畫，預計於第四季前在新加坡設立區域配銷與培訓中心。產業分析師預期，此項擴張計畫將強化該公司在東南亞醫療保健市場的競爭力，同時使交貨前置時間縮短近一半。",
    "choices": [
      "Despite",
      "Because of",
      "Although",
      "Since"
    ],
    "answer": 3,
    "grammarTag": "連接詞與介系詞辨析（因果子句）",
    "fastTip": "空格後接完整子句（主詞 `hardware`＋動詞 `requires`），先刪介系詞 `Despite`/`Because of`；語意為「因為耗電低，偏鄉診所可穩定使用」，選 `Since`。",
    "explanationZh": "空格後方為完整子句 `the compact hardware requires far less power...`，必須填入從屬連接詞，因此先排除介系詞 (A) `Despite` 與介系詞片語 (B) `Because of`。進一步看句意：「耗電量遠低於傳統儀器」正是「電力設施有限的偏鄉診所能全天穩定操作」的原因，屬因果關係而非讓步轉折，故選 (D) `Since`（由於、因為），排除表「雖然」的 (C) `Although`。"
  },
  {
    "id": "p6-09-3",
    "part": "part6",
    "passageId": "p6-09",
    "blankNumber": 3,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Article",
    "title": "Helios BioTech Unveils Next-Generation Diagnostic Sensor and Regional Hub",
    "meta": [
      "Business Wire — Biotech & Corporate Development",
      "Published: May 12",
      "Location: Boston, Massachusetts"
    ],
    "body": "BOSTON — Helios BioTech announced today the commercial launch of AeroSense Pro, a portable blood-screening device capable of delivering laboratory-grade results in under three minutes. ____[1]____ Hospitals across North America have already placed pre-orders exceeding 4,000 units ahead of next month's initial rollout.\n\nThe launch follows three years of intensive research led by chief scientist Dr. Marcus Lin. ____[2]____ the compact hardware requires far less power than conventional benchtop analyzers, rural clinics with limited electrical infrastructure can operate it reliably throughout the day.\n\nTo meet surging international demand, Helios BioTech also disclosed plans to ____[3]____ a regional distribution and training center in Singapore by the fourth quarter. Industry analysts expect the expansion to strengthen the firm's ____[4]____ in Southeast Asian healthcare markets while shortening delivery lead times by nearly half.",
    "bodyZh": "波士頓訊——太陽神生技公司（Helios BioTech）今日宣布正式推出可攜式血液篩檢裝置 AeroSense Pro，該產品能在三分鐘內提供實驗室等級的檢測結果。這台輕巧的裝置在十二家醫療中心完成臨床試驗後，近期已取得完整的法規核准。在下個月首批上市前，北美各地醫院的預購量已突破四千台。\n\n本次產品上市歷經首席科學家馬庫斯・林博士領導長達三年的密集研發。由於這套輕巧硬體的耗電量遠低於傳統桌上型分析儀，電力基礎設施有限的偏鄉診所也能全天候穩定操作。\n\n為因應激增的國際需求，太陽神生技公司同時揭露計畫，預計於第四季前在新加坡設立區域配銷與培訓中心。產業分析師預期，此項擴張計畫將強化該公司在東南亞醫療保健市場的競爭力，同時使交貨前置時間縮短近一半。",
    "choices": [
      "postpone",
      "dissolve",
      "establish",
      "restrict"
    ],
    "answer": 2,
    "grammarTag": "商務字彙（企業擴張動詞）",
    "fastTip": "配合開頭 `To meet surging international demand` 與後句 `the expansion`，在新加坡「設立」配銷與培訓中心應選 `establish`。",
    "explanationZh": "為了因應激增的國際需求，公司宣布將於第四季前在新加坡「設立」區域配銷與培訓中心，後句並以 `the expansion`（該擴張計畫）呼應，故選 (C) `establish`（建立、設立）。(A) `postpone`（延後）、(B) `dissolve`（解散、撤銷）與 (D) `restrict`（限制）皆與擴張語意相反。"
  },
  {
    "id": "p6-09-4",
    "part": "part6",
    "passageId": "p6-09",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "advanced",
    "documentType": "Article",
    "title": "Helios BioTech Unveils Next-Generation Diagnostic Sensor and Regional Hub",
    "meta": [
      "Business Wire — Biotech & Corporate Development",
      "Published: May 12",
      "Location: Boston, Massachusetts"
    ],
    "body": "BOSTON — Helios BioTech announced today the commercial launch of AeroSense Pro, a portable blood-screening device capable of delivering laboratory-grade results in under three minutes. ____[1]____ Hospitals across North America have already placed pre-orders exceeding 4,000 units ahead of next month's initial rollout.\n\nThe launch follows three years of intensive research led by chief scientist Dr. Marcus Lin. ____[2]____ the compact hardware requires far less power than conventional benchtop analyzers, rural clinics with limited electrical infrastructure can operate it reliably throughout the day.\n\nTo meet surging international demand, Helios BioTech also disclosed plans to ____[3]____ a regional distribution and training center in Singapore by the fourth quarter. Industry analysts expect the expansion to strengthen the firm's ____[4]____ in Southeast Asian healthcare markets while shortening delivery lead times by nearly half.",
    "bodyZh": "波士頓訊——太陽神生技公司（Helios BioTech）今日宣布正式推出可攜式血液篩檢裝置 AeroSense Pro，該產品能在三分鐘內提供實驗室等級的檢測結果。這台輕巧的裝置在十二家醫療中心完成臨床試驗後，近期已取得完整的法規核准。在下個月首批上市前，北美各地醫院的預購量已突破四千台。\n\n本次產品上市歷經首席科學家馬庫斯・林博士領導長達三年的密集研發。由於這套輕巧硬體的耗電量遠低於傳統桌上型分析儀，電力基礎設施有限的偏鄉診所也能全天候穩定操作。\n\n為因應激增的國際需求，太陽神生技公司同時揭露計畫，預計於第四季前在新加坡設立區域配銷與培訓中心。產業分析師預期，此項擴張計畫將強化該公司在東南亞醫療保健市場的競爭力，同時使交貨前置時間縮短近一半。",
    "choices": [
      "compete",
      "competitiveness",
      "competitive",
      "competitively"
    ],
    "answer": 1,
    "grammarTag": "詞性判斷（所有格＋名詞）",
    "fastTip": "所有格 `the firm's` 後方且於介系詞 `in` 之前，必接名詞；以名詞字尾 `-ness` 鎖定 `competitiveness`。",
    "explanationZh": "空格位於動詞 `strengthen`（強化）及所有格 `the firm's` 之後、介系詞 `in` 之前，必須填入名詞作為受詞，表示「強化公司在東南亞醫療市場的競爭力」，故選 (B) `competitiveness`（競爭力）。(A) `compete` 為動詞；(C) `competitive` 為形容詞；(D) `competitively` 為副詞，均無法置於所有格後單獨當名詞受詞。"
  },
  {
    "id": "p6-10-1",
    "part": "part6",
    "passageId": "p6-10",
    "blankNumber": 1,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Notice",
    "title": "Autumn Architecture Exhibition and Group Admission Guidelines",
    "meta": [
      "Westbridge Museum of Modern Art",
      "Visitor Information Notice",
      "Effective: September 1"
    ],
    "body": "The Westbridge Museum of Modern Art is pleased to announce the opening of \"Timber and Light,\" a special exhibition featuring ____[1]____ models and photographs by fourteen international architects. The showcase opens in the East Wing on September 10 and will run through November 30.\n\nIndividual admission tickets may be purchased online or at the main lobby desk. Visitors who reserve tickets online at least forty-eight hours in advance receive timed entry during peak weekend hours. All exhibition galleries are fully wheelchair accessible, and complimentary audio guides are available upon ____[2]____ at the information counter.\n\n____[3]____ Organizations planning a visit for fifteen or more guests are required to submit the online group reservation form at least two weeks in advance. ____[4]____, the twenty-percent group discount will not be applied at the ticket counter. For inquiries, please email groups@westbridgemuseum.org.",
    "bodyZh": "西橋現代美術館欣然宣布推出《木構與光影》特展，展出十四位國際建築師令人驚豔的模型與攝影作品。本展覽將於 9 月 10 日在東翼展廳開幕，並持續展出至 11 月 30 日。\n\n個人參觀門票可透過線上購買，或至主大廳服務台現場購票。凡至少提前四十八小時線上預訂門票的訪客，於週末尖峰時段均可享有指定時段入場服務。所有展廳皆具備完善的無障礙輪椅通道，民眾亦可於服務台提出要求，免費借用語音導覽機。\n\n本館為學校團體、企業團隊及旅遊業者提供專屬預約流程與優惠票價。凡計畫安排十五人以上參觀之機構，必須至少提前兩週填寫線上團體預約表。否則，現場售票櫃檯將不適用百分之二十的團體折扣。如有相關疑問，請致信 groups@westbridgemuseum.org。",
    "choices": [
      "impress",
      "impressive",
      "impressively",
      "impression"
    ],
    "answer": 1,
    "grammarTag": "詞性判斷（形容詞修飾名詞）",
    "fastTip": "空格位於分詞 `featuring` 與名詞 `models and photographs` 之間，需選形容詞修飾後方名詞，鎖定 `impressive`。",
    "explanationZh": "空格後方為名詞詞組 `models and photographs`（模型與攝影作品），需要形容詞來修飾，表示「令人印象深刻的模型與攝影作品」，故選 (B) `impressive`。(A) `impress` 為動詞；(C) `impressively` 為副詞，無法直接修飾名詞；(D) `impression` 為名詞，不符修飾語結構。"
  },
  {
    "id": "p6-10-2",
    "part": "part6",
    "passageId": "p6-10",
    "blankNumber": 2,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Notice",
    "title": "Autumn Architecture Exhibition and Group Admission Guidelines",
    "meta": [
      "Westbridge Museum of Modern Art",
      "Visitor Information Notice",
      "Effective: September 1"
    ],
    "body": "The Westbridge Museum of Modern Art is pleased to announce the opening of \"Timber and Light,\" a special exhibition featuring ____[1]____ models and photographs by fourteen international architects. The showcase opens in the East Wing on September 10 and will run through November 30.\n\nIndividual admission tickets may be purchased online or at the main lobby desk. Visitors who reserve tickets online at least forty-eight hours in advance receive timed entry during peak weekend hours. All exhibition galleries are fully wheelchair accessible, and complimentary audio guides are available upon ____[2]____ at the information counter.\n\n____[3]____ Organizations planning a visit for fifteen or more guests are required to submit the online group reservation form at least two weeks in advance. ____[4]____, the twenty-percent group discount will not be applied at the ticket counter. For inquiries, please email groups@westbridgemuseum.org.",
    "bodyZh": "西橋現代美術館欣然宣布推出《木構與光影》特展，展出十四位國際建築師令人驚豔的模型與攝影作品。本展覽將於 9 月 10 日在東翼展廳開幕，並持續展出至 11 月 30 日。\n\n個人參觀門票可透過線上購買，或至主大廳服務台現場購票。凡至少提前四十八小時線上預訂門票的訪客，於週末尖峰時段均可享有指定時段入場服務。所有展廳皆具備完善的無障礙輪椅通道，民眾亦可於服務台提出要求，免費借用語音導覽機。\n\n本館為學校團體、企業團隊及旅遊業者提供專屬預約流程與優惠票價。凡計畫安排十五人以上參觀之機構，必須至少提前兩週填寫線上團體預約表。否則，現場售票櫃檯將不適用百分之二十的團體折扣。如有相關疑問，請致信 groups@westbridgemuseum.org。",
    "choices": [
      "request",
      "refund",
      "vacancy",
      "penalty"
    ],
    "answer": 0,
    "grammarTag": "商務字彙（高頻慣用片語）",
    "fastTip": "介系詞 `upon` 搭配「免費提供語音導覽」，為多益必考固定片語 `available upon request`（依要求提供）。",
    "explanationZh": "句意為「民眾可於服務台提出要求後免費借用語音導覽」。`upon request`（經要求後、依需求）是服務業公告中的常見搭配，故選 (A) `request`。(B) `refund`（退款）、(C) `vacancy`（空缺）與 (D) `penalty`（罰款）皆與借用免費導覽機的語境不符。"
  },
  {
    "id": "p6-10-3",
    "part": "part6",
    "passageId": "p6-10",
    "blankNumber": 3,
    "isSentenceInsertion": true,
    "difficulty": "core",
    "documentType": "Notice",
    "title": "Autumn Architecture Exhibition and Group Admission Guidelines",
    "meta": [
      "Westbridge Museum of Modern Art",
      "Visitor Information Notice",
      "Effective: September 1"
    ],
    "body": "The Westbridge Museum of Modern Art is pleased to announce the opening of \"Timber and Light,\" a special exhibition featuring ____[1]____ models and photographs by fourteen international architects. The showcase opens in the East Wing on September 10 and will run through November 30.\n\nIndividual admission tickets may be purchased online or at the main lobby desk. Visitors who reserve tickets online at least forty-eight hours in advance receive timed entry during peak weekend hours. All exhibition galleries are fully wheelchair accessible, and complimentary audio guides are available upon ____[2]____ at the information counter.\n\n____[3]____ Organizations planning a visit for fifteen or more guests are required to submit the online group reservation form at least two weeks in advance. ____[4]____, the twenty-percent group discount will not be applied at the ticket counter. For inquiries, please email groups@westbridgemuseum.org.",
    "bodyZh": "西橋現代美術館欣然宣布推出《木構與光影》特展，展出十四位國際建築師令人驚豔的模型與攝影作品。本展覽將於 9 月 10 日在東翼展廳開幕，並持續展出至 11 月 30 日。\n\n個人參觀門票可透過線上購買，或至主大廳服務台現場購票。凡至少提前四十八小時線上預訂門票的訪客，於週末尖峰時段均可享有指定時段入場服務。所有展廳皆具備完善的無障礙輪椅通道，民眾亦可於服務台提出要求，免費借用語音導覽機。\n\n本館為學校團體、企業團隊及旅遊業者提供專屬預約流程與優惠票價。凡計畫安排十五人以上參觀之機構，必須至少提前兩週填寫線上團體預約表。否則，現場售票櫃檯將不適用百分之二十的團體折扣。如有相關疑問，請致信 groups@westbridgemuseum.org。",
    "choices": [
      "The museum gift shop recently launched a new line of ceramic mugs and postcards.",
      "Photography with flash is strictly prohibited inside the historic painting restoration studio.",
      "Construction on the downtown subway station will conclude later this autumn.",
      "Special booking procedures and reduced pricing are offered for school groups, corporate teams, and tour operators."
    ],
    "answer": 3,
    "grammarTag": "句子插入（段落主題句）",
    "fastTip": "第二段講 `Individual admission tickets`（個人票），第三段轉為十五人以上團體預約與折扣，空格需填入引出團體政策的總起句。",
    "explanationZh": "第二段說明個人購票與無障礙設施，第三段則轉入十五人以上機構的團體預約規定與團體折扣。(D) 點出「本館為學校團體、企業團隊及旅遊業者提供專屬預約流程與優惠票價」，不僅承上啟下區隔個人與團體規定，更直接對應後文的 `group reservation form` 與 `group discount`，故為正解。(A) 談禮品店商品、(B) 談油畫修復室禁用閃光燈、(C) 談捷運施工，均與團體票規定無關。"
  },
  {
    "id": "p6-10-4",
    "part": "part6",
    "passageId": "p6-10",
    "blankNumber": 4,
    "isSentenceInsertion": false,
    "difficulty": "core",
    "documentType": "Notice",
    "title": "Autumn Architecture Exhibition and Group Admission Guidelines",
    "meta": [
      "Westbridge Museum of Modern Art",
      "Visitor Information Notice",
      "Effective: September 1"
    ],
    "body": "The Westbridge Museum of Modern Art is pleased to announce the opening of \"Timber and Light,\" a special exhibition featuring ____[1]____ models and photographs by fourteen international architects. The showcase opens in the East Wing on September 10 and will run through November 30.\n\nIndividual admission tickets may be purchased online or at the main lobby desk. Visitors who reserve tickets online at least forty-eight hours in advance receive timed entry during peak weekend hours. All exhibition galleries are fully wheelchair accessible, and complimentary audio guides are available upon ____[2]____ at the information counter.\n\n____[3]____ Organizations planning a visit for fifteen or more guests are required to submit the online group reservation form at least two weeks in advance. ____[4]____, the twenty-percent group discount will not be applied at the ticket counter. For inquiries, please email groups@westbridgemuseum.org.",
    "bodyZh": "西橋現代美術館欣然宣布推出《木構與光影》特展，展出十四位國際建築師令人驚豔的模型與攝影作品。本展覽將於 9 月 10 日在東翼展廳開幕，並持續展出至 11 月 30 日。\n\n個人參觀門票可透過線上購買，或至主大廳服務台現場購票。凡至少提前四十八小時線上預訂門票的訪客，於週末尖峰時段均可享有指定時段入場服務。所有展廳皆具備完善的無障礙輪椅通道，民眾亦可於服務台提出要求，免費借用語音導覽機。\n\n本館為學校團體、企業團隊及旅遊業者提供專屬預約流程與優惠票價。凡計畫安排十五人以上參觀之機構，必須至少提前兩週填寫線上團體預約表。否則，現場售票櫃檯將不適用百分之二十的團體折扣。如有相關疑問，請致信 groups@westbridgemuseum.org。",
    "choices": [
      "For example",
      "Meanwhile",
      "Otherwise",
      "Similarly"
    ],
    "answer": 2,
    "grammarTag": "跨句邏輯（條件轉承副詞）",
    "fastTip": "前句規定「必須至少提前兩週預約」，後句說「將不適用八折團體優惠」，前後屬「若不照做就會……」的反面條件，選 `Otherwise`。",
    "explanationZh": "前句要求十五人以上團體必須至少提前兩週提交線上預約表，本句接著說明若未依規定提前預約，現場售票處將不給予百分之二十的團體折扣，故選 (C) `Otherwise`（否則）。(A) `For example`（例如）表舉例；(B) `Meanwhile`（同時）表並列時間；(D) `Similarly`（同樣地）表類比，皆不符前後文條件邏輯。"
  }
];
