# SaaS 搜尋驗收

有員工人數條件的台灣搜尋可從 Yourator 雇主頁發現候選，依該頁標示的官網核對公司。僅接受專用規模欄的原文作為人數依據，在交付及重核時重新讀取。台灣 SaaS 優先用公開 SaaS 分類／標籤找公司，先查規模，再查候選官網。產品、地區、聯絡管道由官網查核，沿用既有預算與會員開放門檻。

# NOVA AI 公司研究取代 Omrade（2026-12-01：實作完成，品質門檻未通過）

已實作並部署正式 AI 公司研究，但**尚未對正式會員開放新搜尋**。依原定驗收規則，每組測試須單次取得至少三家有條件／來源依據且可聯絡的公司；製造業與物流通過，狹窄的新創 SaaS／10–50 人條件單次僅有 1–2 家待確認，未通過。沒有降低門檻、補造公司或將待確認說成合格。Omrade 已停止新單，舊名單仍可讀；已受理且有供應商 ID 的舊單僅 GET 對帳，結果不明且缺 ID 的舊單保留原單與預扣供管理員補原收據，確定未送出的舊單退款。

會員介面提供產品／服務、目標買方產業、國家／地區、員工數、排除及其他必要條件，可由 Saved ICP／目前任務預填、編輯與保存本機草稿；改條件或服務商須重新同意傳送。傳送條件與排除網域，不送原始訪談、私有聯絡人與付款證明。搜尋最多兩輪、四次網路搜尋，候選池每輪十家、交付最多五家；去重並排除已交付／已記錄公司。目錄與媒體只可發現公司，不能冒充公司官網。資料先從真實搜尋 URL／具名公司查詢與明確官網連結取得，再用首頁品牌、逐項原文引用、所在地與公開商業聯絡窗口核對。數字必須確實描述員工，不能用客戶數、年資、成立年份或照片估計；「100+ 人」及「超過 50 人」對 10–50 人目標直接排除，重疊／缺證據列待確認。結果依「符合條件／待確認」分組，附來源、理由、公開 Email／詢問頁與可編輯開場草稿；草稿是待驗證假設，不宣稱私下痛點或採購意願，不自動寄信或送出表單。

會員每筆沿用既有報價預扣，**五家全部符合且聯絡來源有效才結算**；不足、確定失敗或新 AI 結果不明都退回預扣，已核對的部分名單保留。符合與待確認的實際交付家數均計入原公司月額度；不改訂閱、既有餘額、POC 規則或歷史財務決策。重新核對來源不付費重搜、不追加扣點、不追溯改變已結算／退款決定。搜尋階段、來源與費用回應均逐階段保存；付費回應已保存時重用原結果，真正呼叫結果不明時不自動重送。

平台目標 US$0.50／筆、上限 US$3／筆、每 UTC 月 US$30（含 QA 與同月舊備援已知費用），以獨立 `ProspectingResearchSpend` 帳本、交易鎖與整筆預留控制；不隨會員刪除或退款清零。Haiku 5.5 負責搜尋，Sonnet 5.5 負責資料判讀及下一輪具名查詢構想；構想仍須經真實來源查證才可交付。來源總量限 50K 字元，按公司均分；免費 Token 計數先檢查完整模型設定，輸入最多 80K、輸出最多 8K。搜尋安全預留 US$1.60、抽取 US$0.25，第二輪同時核對兩者上界。背景階段配合 240 秒路由與租約限制；不儲值、不啟用 Omrade 付費或自動補單。[Anthropic 官方價格](https://platform.claude.com/docs/en/about-claude/pricing)為計算依據，快取按保守費率處理，帳本數值不冒充最終供應商發票。管理員分開顯示已知費用、剩餘、未知預留，以及所有來源公司量，避免將 AI 交付誤認為 Omrade 免費量。

正式資料庫已用 `scripts/apply-prospecting-research.mjs --production --apply` 套用純新增 SQL：Workspace 一個 nullable JSONB 欄位、獨立成本表與索引。單一交易比對原 83 張表的原欄位列數／指紋完全一致；未 reset、覆寫既有資料或使用 accept-data-loss。後續部署不需再推整份 schema。隔離遷移以 `ROLL_REWARDS_TEST_DATABASE_URL` 明確指定 localhost、`roll_rewards_qa` 前綴資料庫；正式模式只使用受控環境的 `DATABASE_URL`，不在文件保存連線憑證。

實際正式 API 驗收如下。每筆最多請求五家，全部使用自建隱藏帳號；未修改 Vivian 或其他原有會員、付款、寄信及聯絡資料。

| 測試 | 訂單 ID | 交付／分類 | 會員 Token | 平台已知費用（USD） |
| --- | --- | --- | --- | --- |
| 製造業 | `22373ea8-5e6b-4c7a-87b9-b985581540ac` | 最初 5 家符合；免費來源複核可確認 4 家 | 測試帳號結算 20；重核不變更原決策 | 0.030513 |
| 物流 | `79bffe0b-9c0b-4b5c-ad78-bca73d7eadca` | 3 家符合、可聯絡 | 預扣 20 全退 | 0.042908 |
| SaaS 初版 | `6808305b-26f4-405b-90c1-632c148198b8` | 0 家；名錄來源排除 | 預扣 20 全退 | 0.053090 |
| SaaS 解析修正 | `16a89037-a681-4d9c-95a8-9fd733397a69` | 0 家 | 預扣 20 全退 | 0.059448 |
| Sonnet 接線驗收 | `27c8ab7e-3da1-4cf5-b111-d73d4cf7b28f` | HTTP 400，未交付；保守保留未知成本 | 預扣 20 全退 | 0.024223，另有預算預留待對帳 |
| SaaS 強化判讀 | `84bc6d2d-6dda-4f3f-9536-243b0ab038e1` | 2 家待確認，0 家完全符合 | 預扣 20 全退 | 0.215972 |
| SaaS 具名補查 | `85f8b379-19d6-4b69-8b5a-7b84f484d477` | 排除先前交付後新增 1 家待確認，0 家完全符合 | 預扣 20 全退 | 0.238072 |

QA 已知費用合計 **US$0.664226**。一筆早期 400 未保存完整原始原因，仍保守保留總承諾 US$3，其中 US$0.024223 已知、另 US$2.975777 預算預留待對帳，未自行清零。該次錯誤是我沿用舊模型參數造成；依 [Sonnet 5.5 遷移指南](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide)改成 `between_tools`、auto＋strict tool，且免費計數驗證相同 thinking／effort／tool_choice。後續已確認的 `400 invalid_request_error` 保存經金鑰遮蔽的原因與 SDK requestID，釋放未生成的預留，保留此前已知搜尋成本；真正逾時／傳輸結果不明仍保留預算，不重送。本次 2026-11 UTC 帳期帳本另含既有備援 US$0.586104，合計已知 US$1.250330、額外預留 US$2.975777、可用 US$25.773893，未超出 US$30。

驗收與清理：完整 `pnpm test` **756 項通過、零失敗／略過**；新增研究回歸 20 項涵蓋來源、規模、未知費用、模型 API 合約、400 遮蔽、舊單對帳、併發預算、退款、重核與冪等。TypeScript、`pnpm build` 及修改檔 ESLint 通過；全站 lint 為 0 錯誤／14 項既有警告。正式中英文介面、1440／390px 的輸入／卡片、來源與聯絡連結、可編輯草稿、刷新恢復及改條件撤銷同意已實際檢查，沒有水平溢出。四個正式自建 QA 帳號已清除，會員數恢復 37，原 37 位會員資料指紋完全一致；10 筆獨立成本紀錄內容完全保留，未用刪帳號重置預算。三筆本機舊憑證 401 均在付費生成前停止，費用為 0，正式成本表保留其零成本稽核紀錄。

目前正式旗標：`PROSPECT_SEARCH_PROVIDER=anthropic_research`、`OMRADE_ENABLED=false`、`PROSPECT_AI_QA_USERS=quality-gate-pending`。不移除或清空 QA 旗標，因為空名單會開放所有原有具搜尋資格的會員。SaaS 精準找到官網與規模／排除證據仍不足，因此**不宣稱已達到完全替代 Omrade 的品質，也不對正式會員開放新搜尋**；已存名單與其他 NOVA 功能保留。驗收證據集中於 `/tmp/nova-ai-research-20261130/`，正式測試帳號已刪除，暫存帳密與 cookie 已移除；唯一交付文件維持本 README。

# NOVA 官網合作夥伴區（2026-11-30）

依 IMG_3211.PNG，在 `/product`、`/zh-tw/product` 的「Vision is expensive. Evidence is not.」標題與原三張案例照片之間，新增「WHERE WE'VE HOSTED & PARTNERED／曾合辦活動與合作的夥伴」。依示意順序放入 day1、Second Space、Taiwan Startup Hub、innopad、Taiwan Digital Nomad Association、HYPE GVA、股感 StockFeel。使用本次提供的四個 LOGO，裁去素材空白並轉為無損 WebP，以 CSS 灰階呈現；day1 原始 SVG 一併保留。尚未提供的 innopad、HYPE GVA、股感 StockFeel 使用示意中的品牌名稱，待原檔提供後替換，不自行生成 LOGO 或添加背書宣稱與未核對外連。電腦七欄、平板四欄、手機兩欄，保留原案例照片、數據、來源、其他頁面與 CMS 設定，不改資料庫或會員資料。「5 years roadmap 完成了」視為進度通知，沒有提供新規格，不自行修改路線圖功能。視覺驗收紀錄集中更新於本 README，不新增說明文件。

驗收：既有中英文公開頁回歸 2 項、修改檔案 ESLint、`pnpm build`、`git diff --check` 通過。程式提交 `33f1f99` 已部署為 `dpl_D49kZELnZET1GnaYMccFRh5pTzXE`，Production READY，`rollon.com.tw` 正式別名與提交一致。內建瀏覽器實際檢查正式英文桌面 1440px、中英文平板 768px／手機 390px，以及本機繁中桌面：七項品牌順序、四張 LOGO 皆成功載入，七／四／兩欄呈現、無水平溢出，原三張案例照片仍正常；正式雙語 console 未見 error。英文在本機有既有語系導向迴圈，正式英文頁正常，故英文視覺以正式站驗收，未修改共用語系路由。

視覺對照以 `/Users/eric/Downloads/IMG_3211.PNG`（2522×1520）與同次工具輸出的正式頁瀏覽器截圖（1440×1000 CSS px、1×）比較，按現有 1120px 內容欄核對合作區，另檢查手機 390px；原稿是區塊示意，非完整瀏覽器頁面。字體沿用官網 Hero New／Noto Sans，標題粗體及第二行灰色不變；合作小標字距、上下分隔線、留白與品牌單列順序符合整合規格。色彩採灰階，LOGO 等比例 contain、不切字、不拉伸，品牌文案使用提供名稱。原圖灰框按先前指示顯示既有案例照片；四個示意字樣以本次真實 LOGO 替換，其餘三個維持文字，屬本輪明確的待補素材。未新增互動、表單或外連，不執行付款或寄信。此已提供素材與版面範圍的設計驗收 final result: passed；三個待補 LOGO 未宣稱完成。

# NOVA 會員首頁活動來源修正（2026-11-25）

依 IMG_3107.PNG／IMG_3108.PNG 對照，會員首頁 Recent events 改讀 NOVA 官網社群區的 `novaLanding.community`，使用同一組三卡順序、雙語標題、內文、日期補充、Coming Soon 與圖片預設／後台覆寫。原先錯接的 Roll On `Event` 資料與網站活動仍保留，不寫入或搬動資料庫。View all／查看全部改導向對應語言的 `/product#community`，保留會員首頁既有卡片版型，不把公開網站整頁複製進後台。沿用既有 CMS getter 與 settings 標籤失效流程，後台儲存後兩處使用同一來源；讀取失敗於活動區顯示錯誤追蹤碼與重新載入，不拿預設活動冒充已同步，也不阻擋其餘首頁。中英文首頁、公開頁與 CMS 回歸 26 項、修改檔案 ESLint、pnpm build 通過，涵蓋後台文案／日期／圖片覆寫、暫無日期、錯誤追蹤及查看全部目的地。正式站只使用自建隱藏測試帳號，不動 Vivian 或其他會員資料、付款、寄信。

# NOVA 保留原案例照片（2026-11-24）

依使用者最新指示，補回 QUIBI、Dropbox、Zappos 原先提供的案例照片，沿用現存 `quibi-91bcf9c1.webp`、`dropbox-aafb77a9.webp`、`zappos-ae8d7035.webp`。照片顯示於數據上方，使用示意圖的 3:2 橫框、等比例頂端裁切保留人物；不顯示灰色待補框。保留現有 `$1.75B`、`15×`、`0`、中英文說明與來源連結。本次指示取代前次改版的無照片狀態，不改動其他已補圖片、資料庫、會員資料或方案。執行既有中英文公開頁回歸、修改檔案 ESLint、建置，再核對正式站電腦與手機照片顯示。

# NOVA 新創生態系五張圖片補齊（2026-11-23）

正式站裁切補正：創辦人照片取景往上移至 30%，保留上方人物；海外市場照片從頂部取景，避免裁掉台北 101 塔頂，維持原卡片比例及照片比例。

依 IMG_3080.JPG 對照，將 IMG_3077.JPG 放在創辦人生態圈、IMG_3078.JPG 放在實戰導師、IMG_3076.JPG 放在投資人、IMG_3079.JPG 放在合作夥伴、IMG_3075.JPG 放在探索海外市場。原圖僅轉為 WebP，沿用既有五卡版型、文字、連結與後台換圖／清空功能；IMG_3080.JPG 僅用於對照。正式 novaLanding.network 尚無保存紀錄，採欄位內建預設圖，不修改資料庫或會員紀錄，日後後台圖片仍優先覆寫；同一欄位只接受自己的內建原圖或既有 Vercel Blob 上傳圖。中英文公開頁與 CMS 回歸、建置後部署，並核對正式站電腦與手機載入及裁切。本輪完成先前待補的五張生態系照片。

# NOVA 社群區三張圖片補齊（2026-11-23）

依使用者提供的 IMG_3074.JPG 排列示意，將 IMG_3073.JPG 放在第一張圓桌卡、IMG_3071.JPG 放在第二張政大卡、IMG_3072.JPG 放在第三張 IxDF 活動卡。原圖僅轉為 WebP，沿用卡片版型、文字、日期、連結及裁切規則；IMG_3074.JPG 作為對照，不整張貼成網頁。正式社群 CMS 設定尚無保存紀錄，因此新增三張內建預設圖片，不寫入或覆蓋資料庫；管理員仍可上傳替換、清空，既有 Vercel Blob 圖片覆寫優先。圖片欄位只額外接受該欄位自己的內建原圖路徑，未放寬任意本機路徑或外部網址。中英文公開頁與 CMS 回歸、建置後推送 main，並核對正式站電腦與手機顯示。其他尚未提供的生態系照片維持原狀。

# NOVA 首頁筆電照片補齊（2026-11-23）

使用者提供 IMG_3067.JPG，補入 NOVA 官網 `/product` 中英文首屏右下「今日任務／Today's priority」卡片的原待補位置。沿用現有四格版型、遮罩、文字與連結，原照片轉為 WebP 靜態素材 `/nova/community/founder-laptop.webp`，不變更會員資料或後台設定。原先紀錄的這張筆電照片待補事項已解除；其他未提供的設計畫面與素材仍維持原狀。中英文既有公開頁回歸 2 項、修改檔案 ESLint 與 pnpm build 通過；直接推送 main 走既有正式部署，並於正式站核對電腦／手機照片載入與裁切。

# NOVA 產品後台更新（2026-11-23）

依《NOVA 產品後台修改清單（給 Eric）》兩頁文字更新。使用者確認未提供的 Design 01–09 畫面與第 09 頁七題 POC 問卷先跳過；本輪不自行新增題目，也不宣稱已逐像素對照未取得的畫面。既有註冊與 ICP 問卷保留。

首頁五階段僅保留名稱、百分比與日期，目前階段加粗；黑色任務卡與目標客戶提示同排，圓桌與推薦會員同排，下方是最多三張 CMS 已發佈活動與「關注 NOVA AI」。移除舊回訪小卡與首頁邀請卡，邀請入口保留於獎勵頁。活動只使用既有已設定照片及原內容，不補造活動、即時數據或合辦單位。

公司檔案以六個必要欄位編輯：公司名稱、一句話介紹、產業、市場、階段與主要需求，與首次完善資料的 +50 資格一致。編輯留在同頁，不導回十三欄表單；僅 PATCH 六個顯示欄位，原網站、規模、備註及其他值不覆寫，介紹保留 500 字上限。精簡表單不帶舊進階入口，互動程式就緒前禁止送出，fallback 使用 POST，避免極快操作誤用 GET 將欄位放進網址。帳號頁原完整表單保留。

今日任務放大目標與日期，移除「本日優先行動」「方法指引」文字及定位區的 NOVA 提示；保留影片與實際指引。「匯出商業計畫 PDF」入口置於整體進度右側，沿用原匯出權限。中文行動地圖的五階段使用既有規格名稱，任務完成、解鎖、付款佐證與既有進度不改。

新創生態系保留原架構與篩選：推薦名片放大、所有會員於寬螢幕縮成四欄，第一頁提供清楚標示的完整範例卡，使用既有自有團隊照片，不建立假會員、不計入推薦也不能邀請。圓桌縮小標題及間距，保留建立表單並調整場次入口。聊天縮小字級與間距，對方每則訊息沿用授權頭像／替代圖、靠左，自己的訊息靠右，上方只留「分享成果報告」。新增訊息旁「設定」分頁，從帳號移入名片公開、瀏覽身份及通知偏好。公開開關依保存的公開意願呈現，待補資料也能先關閉，避免日後補齊後自動公開；誰看過我與照片隱私授權保留。

獎勵紀錄預設收合，顯示每日回訪 +5、雙週知識測驗 +50、首次完善資料 +50；既有餘額、匯率及已獲得獎勵不改。回訪時間以 Asia/Taipei 顯示及儲存，可選每 15 分鐘時段、關閉及退訂，沿用既有每 15 分鐘排程；沒有待辦時可提醒回首頁。寄送保存原 payload 與提醒種類，重試沿用冪等鍵、租約及退訂核對，不把服務接受冒稱為送達。

邀請獎勵依使用者確認改為雙方下一個月免費；依使用者確認，只採新 SPARK／NOVA 訂閱付款為資格，不含小額 AI 點數購買。新邀請使用版本 2，保留 14 天等待期、付款身分防重與每月 10 位上限；更新前的邀請沿用原版本與獎勵。雙方獲得可保留的免費月，會員須主動確認兌換：PayPal 已確認取消本人原月繳的下次扣款後，才接續已付期間的一個日曆月，結束後自行重新訂閱，不自動扣款或退款。逾時先核對同一訂閱再重試，不建立新單；年繳、預付與永久權益不由此功能取消。原試用與已付款截止日分開保留，試用日期不得混入付費快取；免費月不重疊兌換，失效付款會撤回對應免費權益。

資料庫只新增 ReferralFreeMonth 帳本、User 三個 nullable 免費月欄位與 RewardDelivery.opportunityKind。正式 SQL 在單一交易套用，核對 14 張原有關鍵資料表列數與內容指紋完全相同，新帳本起始為空；不重設、回填、覆寫既有會員、訪談、進度、訂閱或點數。未使用 accept-data-loss，也未更動其他專案。

驗收涵蓋隔離 PostgreSQL 的新舊邀請、原付款／試用保留、跨會員拒絕、取消逾時、重試、退款、到期、公開意願三態、精簡表單與載入前送出保護；付款與寄送使用替身，不操作真實付款或寄信。完整 pnpm test 735 項通過（零失敗、零略過），pnpm lint 無錯誤／14 項既有警告，pnpm build 與 TypeScript 通過；最新輸出保存於 `/tmp/nova-dashboard-revision-20261123/`。正式站另用新建且隱藏名片的獨立 QA 帳號核對中英文、390／768／1440px、活動照片、中文五階段、設定與實際儲存；正式儲存六欄後原網站、規模及備註保留，提醒為 09:00／關閉、無寄送事件或訂閱。QA 帳號已透過完整 ID／Email、無訂閱及原刪除守衛核對後移除，剩餘筆數為 0；未操作 Vivian 的資料。

程式直接提交、推送 main，走現有 Vercel 正式部署；交付須另核對 rollon.com.tw 正式別名與實際頁面，不能把本機建置或 Git 推送當作已上線。仍待補件：九張設計畫面及七題回饋內容。

# NOVA 官網新版說明補正（2026-11-23）

依《NOVA官網改版說明_給Eric》四頁核對既有改版，保留已符合的透明銀色 Logo、首屏與四卡順序、黑色報告入口、團隊及角色／活動文案。案例區未取得人物照授權，改為純文字數據並移除待確認空框。底部合併滿版黑色區，移除額外引言，電子報保留標題、單行 Email／訂閱及同意勾選；桌面頁尾 Logo、地址、Instagram、LinkedIn 與版權同列。方案卡片與比較表共用 24% 功能欄及四等分方案欄，黑色 NOVA 欄左右一致。

使用者確認新優惠為「月繳訂閱首月 2 折，之後恢復原價」。獨立 NOVA80 已由正式後台建立並核對兩個 PayPal 月繳方案後啟用：SPARK 首月 USD 9.8、之後 USD 49／月；NOVA 首月 USD 29.8、之後 USD 149／月。年繳不套用首月折扣，既有訂閱、續訂及其他優惠碼均保留。官網只在優惠啟用、期限內、付款對應存在且原價符合現行價格時顯示折扣；帳務頁預填優惠碼，會員先套用並確認報價，未套用時不會默默按原價付款。依使用者選擇，未將 11/30 當作優惠截止日；優惠保持啟用直到後台停用，系統相容日期上限為 2099-01-01。建立設定不會建立會員訂閱或扣款。本機舊憑證回覆 401，正式後台使用原有正式憑證核對成功，未更換正式金流憑證。

投資人條件觀察、同意分享及 Email 佇列沿用現有功能；補上新投資人邀請前的第一階段門檻：目前計畫核對第一個里程碑完成，無計畫的探索流程核對訪談階段確認時間。未達標前不建立邀請或預扣 Token，既有對話、原請求重試及投資人主動追蹤不受影響。優惠管理按適用週期核對，NOVA80 只核對兩個月繳方案；日期使用固定台北字串，避免伺服器與瀏覽器格式不同造成 hydration 警告。

驗收：獨立 PostgreSQL 完整 `pnpm test` 727 項通過、無失敗／略過；加強第一階段完成後實際建立／取消測試邀請的 19 項網絡回歸通過，日期與首月優惠 21 項回歸通過。`pnpm lint` 無錯誤／14 項既有警告、TypeScript、`pnpm build` 通過。中英文 390／768／1440px 的單欄／兩欄／四欄、整頁無水平溢出、月／年切換、同意勾選與 Logo 載入通過；桌面價格與按鈕同高，NOVA 卡片與比較欄左右誤差低於 1px。原始後台優惠快照核對，除新增 NOVA80 外其他代碼未變。未修改會員資料、原有付款、方案權益或資料庫 schema，未真實付款或寄信。

仍待素材：指定「Vivian 看筆電」照片，以及生態系 5 張、社群 3 張原檔；不使用別的專案圖片或自行替代。現有照片使用本次 NOVA 已提供的四張。照片與完成一致性不能宣稱全部完成。證據保存於 `/tmp/nova-website-update-20261123/`，程式提交 `bee4992` 已由 Vercel 部署為 `dpl_3ZdN2AY5GnPjbvgynpjArmeBboS3`，Production READY，`rollon.com.tw` 別名核對一致。正式中英文已確認首月價格、月／年切換及 390／768／1440px 無整頁水平溢出；NOVA 價格欄對齊、報告入口與單一電子報區正常，頁尾地址沿用原內容。正式後台啟用狀態與固定台北日期已確認，重新載入後無新增 React 錯誤。正式圖片待補，沒有寄送測試或行銷信、付款、修改會員紀錄或調整其他專案。

# Omrade 僅交付符合條件公司（2026-11-23）

依供應商提供的新合約，新建 Omrade 訂單在 `icp_id`、`icp_version`、`count` 旁加入 `qualified_only:true`，維持 `max_charge_cents:0`，不啟用付費或自動補單。只對明確保存此參數的訂單接受 1 至請求上限的完成收據，交付家數、公司陣列長度與 `billing.free_companies` 必須一致；若回應提供 `qualified_only` 回顯，必須與已保存請求一致，不能把 `false` 冒稱為嚴格搜尋；零家仍須由 `insufficient_matches` 失敗收據釋放預留，不把零家包裝成完成。

部分交付照實核對聯絡來源、國家與已接觸公司。會員頁顯示請求、供應商交付及可聯絡家數，合格兩家不會因不足五家卡在對帳。Omrade 免費搜尋額度與 NOVA Token／點數分開，供應商交付兩家計兩家公司用量；NOVA 維持五家全數核對合格才結算，不足五家退回原預扣，不自行更改每家價格。已送出或保存請求的舊單沿用原 JSON 與冪等鍵，重試不加參數、不重送新單；歷史資料與方案權益不改，沒有 schema 或套件變更。新增隔離交易回歸覆蓋兩家交付、排隊後部分交付、部分 POC 保留資格、用量／公司數不符、零家假完成、超量回應與舊單重送相容；雙語畫面區分合格部分交付與來源核對失敗。隔離完整 `pnpm test` 723 項通過（零略過）、`pnpm lint` 0 錯誤／14 項既有警告，`pnpm build` 與 TypeScript 通過。使用者另已授權一筆合成條件的正式 Omrade 對照搜尋，最多五家免費額度、費用上限 US$0；使用隔離本機測試帳號與資料庫，不修改正式會員資料。程式提交 `60859b5` 已部署 `dpl_7YZUiAdvEkiq5zZpue8L7xNwG4W5`，Production READY 且正式別名已核對。正式 Omrade 已接受唯一測試訂單 `65b40878-1265-453f-bcb0-5de6015c1911`，本機訂單 `db234229-66ab-4637-9bcd-f8becf5ad184`，`qualified_only:true`／`count:5`／`max_charge_cents:0` 已保存，初始預留五家免費量，回應已明確回顯 `qualified_only:true`；最終於台灣時間 18:52 回覆 `insufficient_matches`／`No qualified companies were found.`：請求 5 家、供應商回傳 0 家、可聯絡 0 家，沒有本機額外篩掉公司；不宣稱已驗證五家成功交付。Omrade 免費量由 125 預留至 120，再恢復 125，預留 0、累計交付仍 55；`paid_enabled:false`、付費累計與本筆金額均 0。NOVA 本筆公司量使用／預留皆 0，10 家月額度全數保留，20 Token 預扣解除。供應商追蹤碼 `6c338a7b-c73e-4253-b461-85a522805c33`。只送這一筆，沒有自動補單或放寬條件。針對回顯與請求不一致再加防護，40 項公司搜尋／雙語畫面回歸及建置重新通過，舊 API 未回顯時仍相容。證據保存於 `/tmp/nova-omrade-qualified-20261123/`。此為正式供應商 API＋隔離本機 NOVA 資料庫驗收，不冒稱在正式會員帳號完成搜尋；畫面驗收僅為該合成帳號建立四小時有效的本機試用與登入，實際帳本顯示預扣 -20／退回 +20、可用 150、預扣 0；刷新後失敗空單不留在會員歷史。驗收站關閉 Omrade 新單及排程避免誤送，正式站設定未關閉。回顯防護提交 `4c64532` 已部署 `dpl_3YYm7EFufC4EXed7F8JLvDJphm1p`，Production READY，正式別名已核對。

# NOVA 官網依改版示意調整（2026-11-23）

依《NOVA 官網改版示意》三頁調整公開產品頁。首屏使用本次提供的四張活動照片，保留右側四格與左側主標，新增報告橫幅，重排團隊、生態系、方案、三張活動卡及整合訂閱與頁尾。角色卡與活動卡沿用既有中英文 CMS 欄位，活動卡增補日期文字與待補圖片說明。缺少指定素材的格子依 PDF 顯示待補位置。首屏右下角筆電照片未提供原檔，暫留黑底文字位置，不套用其他照片冒充。PDF 的本月 2 折與現行 NOVA60 首期 4 折不同，依使用者本次部署指示，維持動態原價與既有計費，不把 PDF 的 2 折視為更改收費的授權。桌面使用 PDF 雙欄與五欄配置，平板改兩欄價格卡、手機單欄，功能表僅在自身捲動。新創生態系與社群區保留後台中英文、圖片、日期和連結編輯，並提供設計稿待補圖片說明。已移除設計稿沒有使用的小標與卡片共用入口文案編輯欄位，避免後台提供不會顯示的設定。公開頁面測試同步驗證新版順序、後台圖片／日期覆寫及錯誤資訊不洩漏連線憑證。


驗證完成：`pnpm test` 717 項通過、無略過；更新後的公開頁與 CMS 測試 12 項另行重測通過。`pnpm lint` 0 錯誤、14 項既有警告，修改檔案的 eslint 通過，`pnpm build` 成功。以 390／768／1440px 檢查中英文版型、選單、價格月／年切換、卡片對齊、訂閱同意操作與整頁無水平溢出；實際收件、訂閱或付款未執行。使用獨立本機空資料庫驗收，未修改正式資料庫、會員或原有 CMS 資料。

使用者已指示部署目前預覽版本，本批直接在 `main` 提交並推送 `origin/main`，由既有 Vercel 正式流程發佈。已知設計差異是首屏右下角筆電原圖待補、方案沿用現行動態價格而非 PDF 的 2 折；不宣稱完全一致。其餘 PDF 的灰色照片框照設計保留待補位置，團隊沿用現有真人照片。`next start` 本機驗收時英文 `/product` 曾出現 307 自我重導，`next dev` 英／中頁及既有正式 `/product` 回應正常；未改動 proxy／語系路由，不將本機正式模式列為已通過的上線驗收；上線後須以正式網域重新確認中英文、價格切換與手機排版。

正式站驗收已完成（2026-11-23）：程式提交 `2a4d262` 部署為 `dpl_DYR9oerifXeaQ6DJSu9yxJ7GXWL7`，Vercel `production` 狀態 `READY`，已確認 `rollon.com.tw` 指向此部署。中英切換、首屏圖片載入、月／年價格切換與按鈕對齊、390／768／1440px 無整頁水平溢出通過。正式英文 `/product` 正常，未出現本機 `next start` 的自我重導。未改會員資料、方案收費、DNS 或其他專案；沒有寄信或付款。該部署驗收後的 error 日誌查詢為 0 筆，專案未配置外部 log drain，此為當次驗收結果，不代表持續監控。

比對截圖存於 `/tmp/roll-nova-redesign-20261123/`，包括桌面全頁、手機、平板與 `hero-comparison.jpg`（左為 PDF，右為實作）。可操作開發預覽為 `http://localhost:3134/zh-tw/product`。

# NOVA 產品頁兩個區塊的後台編輯（2026-11-22）

「新版官網 → NOVA」可分開儲存「新創生態系」及「創辦人社群」。兩區的小標、標題、按鈕文字及各卡片內容可分別編輯繁中與英文。五張角色卡可換圖，保留原有會員入口。三張社群卡可改分類、標題、內文、日期、圖片及選填的 HTTPS 連結。社群區主按鈕的連結留白時沿用全站 LinkedIn。

圖片、日期及連結由中英文共用。未設定的欄位使用原產品頁內容，清除卡片圖片可回到原圖示或 Logo。沿用既有管理員設定與圖片上傳，成功儲存後失效官網快取。無資料庫 schema 變更，其他官網編輯頁與會員資料沿用原設定。

隔離 PostgreSQL 與 Chromium 驗收未登入的儲存拒絕、中英文表單儲存後即時反映至前台、無效連結的錯誤及保留輸入、社群卡日期、圖片設定與恢復預設。前台檢查 1440px 桌面及 390px 手機。圖片驗收使用模擬 Blob 回應。

# 新創生態系更名與今日任務畫面精簡（2026-11-22）

會員端、公開產品頁、方案、管理員後台及教學原始文案統一使用「新創生態系／Value Network」。舊 CMS 文案在顯示時套用新名稱，既有連結、API 路徑與分析事件識別碼沿用。

今日任務各區塊標題移除灰色編號。黑色優先卡移除灰色提示及定位步驟右上捷徑，保留任務標題、完成標準、實際進度與日期，操作留在定位草稿。行動地圖移除提示、重複標示及日期小字，保留里程碑、進度與展開選步。新版與舊版任務一併調整。

本批只評估提高公司搜尋精準度。Omrade 文件支援國家、買方產業及員工數範圍。建議從 Saved ICP 與已確認的評分條件預填，交由會員確認，城市與購買情境作為描述中的偏好。員工數不明時明確標示，候選則依可核對的適配、聯絡來源與重複排除規則呈現。搜尋、額度及費用規則維持原流程。

# NOVA 公開產品頁資料庫故障處理（2026-11-21）

正式站英／繁中產品頁曾因 Neon 達用量上限（SQLSTATE `53000`），無法讀取即時定價而回傳 HTTP 500。即時定價失敗時，產品頁仍顯示介紹，原定價區標示暫時無法載入並提供重試及追蹤碼。重試每次重新向伺服器讀取，回到同語系的定價區。公開翻譯讀取失敗時使用雙語基礎文案，頁尾聯絡資料讀取失敗時保留頁尾與預約入口，並提供追蹤碼。讀取成功時沿用已發布的定價與 CMS 資料。

Neon 控制台確認 `rollon` 專案用完每月 100 CU-hours 並暫停，額度預計於台灣時間 2026-12-01 08:00 重置。資料庫故障時不顯示猜測或過期價格。會員、付款與管理員資料讀取及驗證規則維持原樣，這些依賴資料庫的操作須等資料庫恢復。本次未變更正式資料、資料庫設定或計費方案。隔離 PostgreSQL 的完整測試 716 項通過，正式建置通過，lint 無錯誤（14 項既有警告）。

# 清理會員公司搜尋紀錄（2026-11-20）

搜尋紀錄在分頁前自動排除失敗和完全沒有合格結果的訂單；有可核對公司的部分名單仍可查看。當前搜尋失敗時在表單顯示原因和退款訊息，關閉視窗、離開或另開搜尋後不留下失敗卡片。原始訂單由後端保留供退款對帳、歷史額度及重複提交判定使用。會員僅能根據自己當前提交的識別碼取得失敗回執。

# 五家公司搜尋的不足額狀態（2026-11-20）

依正式紀錄核對錄影中的兩筆 11/17 訂單，Omrade 都回傳五家，但分別只核對到三家及兩家。其餘是 Omrade 標示在客群外的備援候選，未附國家與公開聯絡資料；兩筆原預扣點數已解除。Omrade 保存的兩個 ICP 版本均設定台灣與公開公司信箱／官方聯絡頁硬性條件，原請求費用上限為 US$0。

會員名單標示實際核對到的家數，將供應商交付數與目前可聯絡數分開。交付不足不再計入網站的搜尋成功事件。新驗證或重新核對時拒絕供應商明示為客群外的候選，即使補有國家或聯絡頁亦同。保留已核對的部分結果、原單、退款與重查操作，沒有新增正式搜尋或改動會員原單。

# 註冊後的 ICP 假設表單（2026-11-19）

完成公司及需求設定後，沿用 `/quiz` 進入新的中英文七題表單。客戶輪廓依企業、個人與公部門切換，最多選兩項。成本題詢問現行時間與支出，尚未確認可選「還不知道」。完成後先編輯「我先找誰聊」「我想驗證的客戶假設」「第一場最想確認什麼」，再儲存並前往今日任務。

`PATCH /api/auth/onboarding` 接受 `step: "worksheet"`，驗證七題選項與表單版本，將回答及假設卡保存於既有 `EvidenceWorkspace.data.worksheet`。空白工作區可選用表單建立的第一個假設；已有其他假設、方案計畫或佐證時，保留原假設與進度。公司檔案可回到表單修改，已填表的會員不重複看到公司檔案內的三題。今日任務診斷把當前採用的表單假設當成待驗證輸入。自述的訪談或成交只調整下一步建議，不增加實績、不解鎖方案。舊測驗答案與結果頁仍可讀，既有五題任務個人化及試用權益保留。無 schema 變更，表單本身不呼叫 AI。

# 今日任務 16 步逐頁清理（2026-11-19）

以《NOVA 今日任務每一步完整畫面》頁 5–20 逐步比對，頁 1–4 作共通完成規則與行動地圖依據。主畫面只保留優先行動、步驟表單與方法指引、整理結果、指定的推薦公司區及底部行動地圖。推薦公司出現在 01-1、01-2、03-1、04-1、05-2。依最新截圖，已解鎖的 01-2 與舊計畫目前的定位任務都將「建議優先聯絡的公司」放在定位草稿下方、受訪者確認上方。

- 01-1 到 01-4：對話依指定欄位及五級嚴重度呈現；定位與評分依各自版型；客戶分級用每項符合程度、系統分數、最終分級及「儲存並下一位」。手動調整理由及不足三位 A 級的補訪依完成規則。
- 02-1 到 02-3：試點只顯示 A 級對象、內容、期間、價格、成功標準、寄送方式與實際送出結果；付款／簽約證明限定提案所屬公司，移除重複手動刷新與獨立跟進區，審核中自動更新，原提案的狀態欄仍可更新回覆；定價用同一儲存操作完成核對。
- 03-1 到 03-3：聯絡紀錄以公司、日期、管道、範本、結果與跟進日期呈現，從公司欄切換舊紀錄；有對話時才填實際佐證。管道比較用按鈕選兩個；手冊每章由「儲存章節」確認。
- 04-1 到 04-3：付費客戶直接使用付款證明表單，日期及送出說明只顯示付款；使用回顧以付費公司及回顧欄位呈現；財務指標依實收幣別、到期客戶與實際營銷支出計算。
- 05-1 到 05-3：季度目標維持分段漏斗推算；第二市場主表為市場設定，客戶對話與私密付款證明由本步入口操作；報告主表只編輯擴張計畫，依既有成果產生其他章節，沿用明確分享授權及 PDF 匯出。

選項及章節只更新本次編輯的欄位。沒有資料庫 schema 變更，舊的資料內容與完成紀錄保留。付款、資格、積分、公司搜尋費用及共有欄位的伺服器驗證沿用現有規則。

# 今日任務第 14、15 步（2026-11-19）

05-1 分開顯示續約率、聯絡到對話率與對話到成交率。續約率、幣別與平均客單價沿用 04-3 確認成果。開發漏斗以 03-1 去重後的有效聯絡、有效對話與首次審核通過實收在對話當日或之後的客戶計算。簽約與未審核或撤銷的實收不算成交。季目標依序除以客單價、對話到成交率、聯絡到對話率，再換算 13 週，每項數量無條件進位。手動比率需確認為假設，續約率不扣抵未來營收。完成後同一交易儲存計算及 13 週待辦，已完成計畫沿用當時確認的週目標。

05-2 以既有國家代碼核對原市場與第二市場，TW、台灣、臺灣及 Taiwan 都是同一市場；自訂名稱以 Unicode、空白及大小寫統一後比較。保留原始紀錄及十次有效對話與審核通過付款的門檻。無 schema 或設定變更。

依 PDF 第 18、19 頁再次比對畫面。05-1 移除重複的舊季度目標與總成交率欄、三個勾選與重複的假設列。先計算、再從原表單按鈕一次確認，伺服器照舊核驗才建立 13 週待辦。05-2 移除推薦區重複標題，付款附件收在表單的「上傳付款證明」，只列目前步驟已儲存的對話公司。需要修正或重試時仍顯示原因。

# 今日任務標準舊計畫銜接（2026-11-18）

符合原始五項任務與相依的有效計畫，在開啟今日任務時一次轉入現有 16 步。沿用計畫、里程碑、原五個任務與訪談識別碼，以及已完成紀錄與積分。舊欄位和前置關係保存在原任務 JSON。歷史及自訂計畫維持既有流程。已完成的舊訪談沿用原資格，缺漏欄位保持空白。01-4 用同一批受訪者分級；02-1 記錄已送出的三份 A 級提案，02-2 再核對該批提案的付款或合約與審核結果。此更新無 schema 變更。

01-2 沿用定位確認連結與既有 Resend 設定。「儲存並寄送」核對本人受訪者與收件地址後才發信；只有唯一匹配的自有聯絡人可預填 Email。各受訪者有獨立連結及寄送狀態。相同寄送重試共用冪等鍵，已接受的初次信不重寄，再次提醒至少間隔 24 小時。寄送狀態為服務接受、失敗或未確認，服務接受不等於已送達。寄送不代替受訪者同意，也不提前完成任務。使用既有 `RESEND_API_KEY`、`RESEND_FROM_EMAIL`、`AUTH_SECRET` 與 `NEXT_PUBLIC_APP_URL`，不新增環境變數。

正式資料唯讀盤點有一份符合原範本的有效計畫，保存 10 筆訪談，可從 01-2 繼續。隔離 PostgreSQL 驗證原紀錄與識別碼、重送、權限、五筆確認、評分、分級、三份提案、證明門檻與積分。Chromium 測試 1440px／390px，使用模擬 Resend 驗證從實際表單寄送到公開確認頁。沒有手動修改正式會員或寄信給受訪者。全套 `pnpm test` 711 項、`pnpm build`、TypeScript 通過，lint 無錯誤（14 項既有警告）。

# 今日任務 16 步依完整畫面收整（2026-11-18）

依《NOVA 今日任務每一步完整畫面》20 頁逐頁核對。16 步統一為優先行動、對應表單與方法指引、實際成果、底部行動地圖。只有 01-1、03-1、04-1、05-2 顯示推薦公司。行動地圖第一次進到每個里程碑時展開一次，之後收合；鎖定項只顯示名稱、完成標準與解鎖方式。從頁首目標文字開啟修改。移除獨立上一步、切換逐題表單、重整初稿、跨步跟進和每週待辦面板；保留 02-2 試點跟進、同頁證明審核及 05-3 報告分享。確認完成與儲存共用表單內的操作位置，伺服器驗證顯示的完成標準、實際紀錄及錯誤。標準舊計畫在畫面上將付費試點排到里程碑 02，定位與評分顯示 2／4、3／4。原任務、權限、結算、完成紀錄與資料庫皆沿用。

證明上傳只顯示與證明有關的欄位、已上傳附件及錯誤復原。移除今日任務內的銷售話術、拒絕分析與聯絡歷史，其他銷售入口仍沿用完整編輯器。沒有影片來源的步驟提供文字指引，不使用示意影片。驗收以隔離 Chromium 檢查 16 步各自的 1440px／390px 區塊順序、鎖定地圖、證明欄位、文件編輯與橫向溢出，另實測舊計畫由五份確認進入 01-3。pnpm test 710 項、pnpm lint 零錯誤（14 項既有警告）、pnpm build 通過。

# 今日任務第二、三步的舊計畫相容修正（2026-11-18）

正式唯讀核對確認，回報的標準舊計畫在訪談完成後仍把付費試用選為第二步，導致已部署的定位版型沒有出現。現行有效計畫只有符合原五項範本、任務類型及相依條件才套用相容順序。訪談後優先顯示定位、評分與分級，付費試用仍保留真正的面談門檻與成交證據驗證。定位不再要求先成交，仍須原訪談完成及五位受訪者確認。畫面、儲存及完成驗證共用相容規則。歷史版本、自訂任務和依賴、既有訪談與完成紀錄沿用原資料，沒有資料遷移或逐人更新。

01-2 與 01-3 主畫面依參考圖顯示四區，收起重複工具列、試用橫幅與額外附區。定位畫面使用真實受訪者、回覆及期限，舊計畫按實際任務數顯示。

驗收使用 100 組標準與自訂計畫回歸、完整 pnpm test 710 項、lint 零錯誤（14 項既有警告）及正式模式建置。隔離 Chromium 實測 1440px 與 390px，從舊計畫正常入口開啟定位，三份回覆時維持定位，五份回覆後透過同一儲存按鈕進入評分。正式唯讀重跑覆核原有 10 筆對話仍可讀、原保存資料指紋相同，另三份五項自訂計畫及其他流程不受相容排序影響。

# 今日任務 01-1 客戶對話版型（2026-11-18）

依 21:55 的參考圖，16 步新版計畫的 01-1 主畫面排列為本日優先行動、客戶對話與方法指引、關鍵發現、建議聯絡公司、收合的行動地圖。收起獨立歷史清單、額外欄位、修改目標、重複工具區及獨立完成按鈕。已存紀錄可點目前進度查看。初次儲存時若缺原市場，於同一儲存流程詢問；會議紀錄與語音轉寫由表單底部入口開啟。成功儲存且伺服器判定達標後，沿用既有完成接口推進至 01-2。保留原紀錄、權益、驗證、積分、公司搜尋計費與既有對話篩選規則。01-1 的關鍵發現只使用符合有效對話判定的紀錄，不套用參考圖中的範例公司與數字。隔離瀏覽器驗收確認桌面五區、390px 手機無整頁橫向溢出、進度入口可查看與編輯既有對話、未填有效日期不增加進度，以及第十筆有效對話儲存後直接進入 01-2。全套 710 項測試、建置及 lint 通過，lint 保留 14 個既有警告。驗收使用本機測試帳號與資料庫。

# 今日任務依指定圖片移除多餘介面（2026-11-18）

依會員提供的兩張截圖，移除已建立計畫後在今日任務底部重複出現的「起步診斷」展開區，以及新版 01-2／01-3 下方額外的「查看對話中的關鍵發現」和重複等待原因清單。首次建立計畫的診斷、已保存回答、定位回覆表、任務資料與進度不刪除。使用者後續明確指定以 IMG_2979／IMG_2980 兩張畫面為準，覆蓋 PDF 的獨立完成按鈕呈現：移除獨立完成／撤銷、額外草稿按鈕、更新回覆／修改目標、直接編輯展開、逐項確認勾選、評分額外佐證／自訂權重展開、整理工具及原紀錄展開區；兩頁只保留四個指定區塊；舊會員計畫同樣移除外層的前次重點、公司跟進／付款及獨立公司搜尋區、修改目標入口，其他任務既有功能保留，回歸明確比對定位／評分移除外層、付費試點仍保留搜尋與跟進，且渲染不改原計畫；舊版行動地圖改為目前位置、細進度線及展開按鈕，完整舊任務與真實里程碑數保留於地圖內，Home 概覽不受影響；進度回歸的舊簡化 fixture 同步補上 DTO 既有的 nextMoves／dependency 欄位，繼續驗證小任務進度、99% 待確認及目前階段切換；今日任務不再顯示額外操作導覽，視覺方法卡移除額外的站外閱讀入口，既有有效影片保留。定位欄位編輯即更新預覽，空資料仍可載入，會員使用既有「儲存並寄送」或「儲存條件」時先儲存、再依伺服器最新 ready 判定完成；未達標只儲存或準備確認訊息，達標才呼叫原完成 API。保留五位真實確認、四至六項權重、依賴、版本衝突與完成積分同一交易，不因讀取或收訊自動完成。不修改文字資料、資料庫、方案或功能授權。已加入參考版型四欄預覽／無額外控制項，以及伺服器 ready 後才透過原版本完成的回歸，並驗證舊計畫同樣由最新伺服器成果決定完成。全套驗收發現原 Umami 測試將開始收集日固定為 11/04，於 11/18 自然跨過比較期；僅將該測試改為相對五天前，分析程式與正式設定不變。驗收：本機隔離資料庫全套 `pnpm test` 710 項通過、零失敗／略過；`pnpm lint` 零錯誤（14 項既有警告），隔離副本 `pnpm build` 通過。瀏覽器以合成 QA 計畫驗證三份回覆儲存不完成、五份真實確認頁回覆後原儲存按鈕完成第二步、積分一次入帳並進入第三步；第三步由儲存條件完成、更新總進度並進入分級。桌面 1440px 及手機 390px 已比對指定四區，手機文件寬與視窗同為 390px，表格僅自身橫向捲動；未改動正式會員計畫。主體介面發布 commit `66f824d`，Vercel Production 已 Ready 並核對正式別名；其後追加舊版外層與行動地圖精簡，已重新完成 710 項完整回歸、lint 與建置，保留 main 自動正式部署。畫面證據在 `/tmp/nova-ui-20261118/step-02-desktop.jpg`、`step-03-desktop.jpg`、`step-03-mobile.jpg`；不把本機 QA 名稱、回覆及進度冒充為會員成果。

# Omrade 正式五家公司端到端驗收與來源誤擋修正（2026-11-18）

使用隔離、隱藏卡片且四小時內到期的 NOVA 完整試用測試帳號，透過正式登入與 `/api/prospects/orders` 建立唯一一筆五家公司訂單，沿用原台灣買方條件；測試排除清單包含參考帳號已存的公司名稱與網域共 24 個識別值，不複製訪談原文或私人聯絡資訊。本站訂單 `06efeda9-725e-4004-a0db-6dd9ebc46bbd`、Omrade 訂單 `c8c257bd-1e75-432c-9836-88c854b70891`，每筆 `max_charge_cents:0`。同一請求重送回原訂單，本站只有一筆，沒有另開單或再次預扣。

初次正式背景處理經約八分鐘完成：供應商交付五家、會員可見三家，原預扣 20 點已退回；`free_companies=5`、`paid_companies=0`、`amount_cents=0`、付費開關關閉、月上限 US$0，組織免費可用量由 140 變為 135。本次不把 HTTP 202、連線正常或五筆原始資料當成五家可聯絡名單的成功證明。

已重現兩個本站來源誤擋：STARTUP101 的官方聯絡頁為約 829 KB、有公開 mailto，但被舊 256 KiB HTML 上限擋下；研華官網約 145 KB，實際聯絡入口在第 327 個連結，舊程式只掃前 100 個而漏掉。已加入回歸並先在原程式重現兩項失敗；HTML 上限改為 1 MiB，仍同時檢查 Content-Length 與串流累計大小，且從受限 HTML 的所有連結中找第一個官方聯絡入口，維持最多一次額外聯絡頁讀取。保留 HTTPS、同公司來源、公開 DNS、七秒總逾時、最多兩次轉向、無憑證與聯絡內容查證；修正以 `66f824d` 部署正式站（`dpl_9o6Yf4PZBLqKfp2B6ej8zr5cjmG1`，rollon.com.tw 別名 Ready）。對原訂單 POST recheck 後，正式會員 GET 回傳 completed、delivered=5、usable=5、rejections={}；獨立使用同一公開來源與去重服務再驗，五家全部通過聯絡依據與 24 個既有識別值排除，沒有新增供應商訂單或再用免費量。供應商最終收據 trace `ae400405-f3f4-44db-9f71-a1e6f927fa33`，free_companies=5、paid_companies=0、amount_cents=0，免費量仍 135。五家為 STARTUP101、AehspWave、台灣智能機器人、AMRA、研華；來源核對含三個官方公開公司 Email、兩個有效官方聯絡頁。後三家保留供應商 adjacent／放寬條件標示，不能包裝成已證實需求的精準買方；AMRA 為聯盟，沒有冒稱新創。未對外寄信或送出聯絡表單，公開聯絡依據不等於實際寄達或購買意願。原預扣已退回，重新核對不重扣。本次合成測試帳號已透過原刪帳 API 清理；刪除前把去識別的訂單、供應商收據、用量及退款紀錄封存到既有 Setting 的 `prospecting.acceptance.2026-11-18:c8c257bd-1e75-432c-9836-88c854b70891`，不讓測試帳號污染註冊統計，不重設組織免費量。原參考會員仍在，未改動其資料。不新增搜尋、不改金鑰、方案、全站積分規則或 schema。證據保存在 `/tmp/nova-omrade-live-20261118/`，金鑰與登入資訊不進 Git。

# 舊會員計畫全面唯讀核對與進度保留（2026-11-17）

核對正式資料全部 5 位舊會員、10 份計畫（5 份有效、5 份歷史）、123 個任務、160 條前置關係及 7 筆完成紀錄。使用 PostgreSQL READ ONLY／RepeatableRead，逐筆比對原任務集合、依賴 ID／門檻、完成狀態／日期、目前任務與首頁選取，並比對讀取前後來源雜湊；未執行會員資料寫入。另發現 6 個舊訪談任務在畫面推算數量進度，包含一筆歷史完成任務被補成 0／8。移除讀取時的虛擬歸零與門檻補值，保留資料庫已存值；未記錄仍為未知。舊定位未存新版整理結果時不再把已存進度覆蓋成 0／5；已完成整理任務不因重新讀取重算完成進度；往後確認完成時，在同一交易保存伺服器驗證的數量快照，失敗整筆回滾。原儲存／訪談轉換／伺服器完成與付款證據驗證維持，新十六步亦不修改。不新增資料表、遷移或會員回填。修正後再次核對全部 10 份計畫，來源 SHA-256 全部相同，任務集合／依賴／門檻／進度／完成日期／選取差異皆為 0。59 項相關回歸及完整 pnpm test 704／704 通過、零略過；新增測試先重現虛擬 0／8、定位進度覆蓋及完成數字未落盤，再確認修正後保留未知／部分／已完成值、已完成任務不重算、完成快照持久化；手填歷史進度仍不計入有效訪談證據。範圍 ESLint、TypeScript、正式建置通過。核對結果存於既有視覺目錄 `nova-legacy-members-20261117/` 與 `nova-legacy-members-20261117-fixed/`，僅含匿名識別與數量，不保存客戶原話或會員 Email。未逐一登入正式會員帳號；未保存的歷史數字不補造。

# 修正舊計畫目前任務回跳（2026-11-17）

唯讀核對 Vivian 的有效計畫，原訪談完成紀錄與付費試點任務皆保留，但近期五步舊計畫讀取投影將順序由「訪談 → 付費試點 → 定位 → 評分卡 → 分級」改成「訪談 → 定位 → 評分卡 → 分級 → 付費試點」，並改寫回傳的前置條件，造成目前任務跳回 ICP。移除該投影，首頁、今日任務、舊定位／評分表單及商業證據的前置判定都直接沿用資料庫原有任務圖；新十六步流程、表單版型與既有完成驗證保留。不修改正式會員資料、不重建計畫、不新增遷移、不自動完成或撤銷任務。驗收：新增回歸先在原程式重現付費試點跳到 ICP，再確認修正後 100 組舊計畫保留原順序、門檻、依賴、自訂前置與完成日期；隔離資料庫驗證付費證據不足仍阻擋、實際證據後依原步驟前進、重送不重發積分，以及原定位連結／草稿衝突與紀錄承接。完整 pnpm test 702／702、零略過；範圍 ESLint、TypeScript、正式建置通過。唯讀使用正式有效計畫核對修正後目前任務回到原付費試點、計畫 revision 164 與一筆完成保留；正式會員未執行寫入。未登入或代操作本人正式帳號。

# Omrade 正式搜尋切回與五筆交付核對（2026-11-17）

依使用者要求，正式搜尋回到 Omrade；核對 Vercel Production 的 `OMRADE_ENABLED=true`、`OMRADE_WORKER_ENABLED=true`。移除正式與本機已到期的 `PROSPECT_AI_BACKUP_UNTIL`，重新部署後以正式搜尋畫面複驗；本機 Omrade 兩個關閉值保留，避免開發時誤送單。金鑰不改動，不自動回退 Anthropic；POLARIS、ICP 與訪談分析供應商保持。每筆新單仍固定 `max_charge_cents:0`，回應須零付費；現行方案、會員點數、原訂單、公司月額度與資料不變。

本次僅 GET 讀取原供應商訂單 `b1a1102a-cb9f-4a40-9614-5dee315e1ddc` 及 usage，沒有建立新搜尋單、追加免費量、呼叫付費 AI 或寄送開發信。原單 `completed`、requested_count=5、delivered_count=5、companies.length=5、free_companies=5、paid_companies=0、amount_cents=0。正式已存本站訂單 `7c110a16-1e9a-4c09-b53a-ac200f97a9bd` 可用三家，原有 rejections 為 `invalid_fields:2`；本輪重新逐筆執行相同欄位與安全來源核對，結果一致：

- BaseTech、STARTBOARD：官網公開公司共用 Email 可核對；TAITRON：官方聯絡表單可核對。均為 possible，非已確認需求或購買意願。
- Taiwan Startup Stadium、Taipei ANJET Corporation：`country_code:null`、contacts 的 emails／people／contact_pages 皆為空；供應商 `icp_fit.classification=outside`，match_note 明示 `Unfiltered deadline fallback. This company may not meet the requested filters.`。本站拒絕缺少國家欄位，未擅自補國家、聯絡資訊或列為合格公司；這是交付數與合格數的差異，不是 API 只回三筆。

實際讀取為 `GET https://omrade.app/api/v1/prospecting/orders/b1a1102a-cb9f-4a40-9614-5dee315e1ddc`，使用伺服器 Bearer 認證，沒有 UI 篩選參數。原建立呼叫是 `POST https://omrade.app/api/v1/prospecting/orders`，保存原 UUID Idempotency-Key，body 為 `{"count":5,"icp_id":"130621c7-066a-411e-ac68-1829d12cc666","icp_version":1,"max_charge_cents":0}`；不重送 POST。最新只讀 trace 為 `1e79f21c-426a-4052-8746-b2f88a77f704`。供應商應核對上述兩筆 outside／缺國家及聯絡資訊的結果是否意圖列入五家可聯絡的交付；本站不以放寬驗證湊數。usage 為免費剩餘 130、已交付 20、預留／進行中 0，paid_enabled=false、monthly_spend_limit_cents=0、paid_accrued_cents=0。證據保存在 `/tmp/nova-omrade-20261117/`，不含金鑰；不可將未驗證結果當作可用名單。隔離 PostgreSQL 的 Omrade／安全聯絡來源／排程／備援停用及步驟搜尋回歸 50／50 通過，零失敗／略過；不呼叫真實 AI 或建立供應商訂單。本批沒有修改程式、schema、套件或會員資料，未重跑全套 lint／本機 build；正式建置已通過，4b6d423 的 Production 部署 Ready，rollon.com.tw 別名已核對。中英文正式搜尋視窗均顯示 Omrade 傳送同意與五家公司入口，沒有未啟用、臨時 AI 或錯誤訊息；沒有送出新訂單。

# 今日任務移除任務設定區塊（2026-11-17）

依 IMG_2959，移除舊計畫定位／評分標準整理版型下方整塊「任務設定／Task settings」，包含該區的解鎖條件編輯、任務編輯及刪除入口，中英文同步。既有工作表單、整理結果、原任務、前置條件、完成紀錄與伺服器完成判定保留；其他版型的既有操作不改動。只移除呈現，不修改 API、資料庫或套件。驗收：5 項既有舊計畫回歸通過；繁中／英文 × 定位／評分標準共 4 組實際元件渲染確認整區及內含操作消失、原表單與整理結果保留、任務物件未變更；範圍 ESLint、TypeScript、正式建置通過。未重跑全套後端測試或新增測試資料；本次為單一呈現區塊刪除。

# 首頁 Eric 黑白去背照片（2026-11-16）

使用內建 imagegen 處理會員提供的 IMG_9755 2.JPG，保留原始檔不覆寫。最終提示：依原照去除棚景／柔光燈與器材，輸出真正透明的黑白頭肩像，保留人物五官、髮型、耳環、向下視線及合掌姿勢，不加光暈、文字或背景。先檢查 alpha 通道及完全透明像素，再保留高解析去背 PNG `public/nova/team/eric-cutout-bw.png`，另製作 320px、保留 alpha 的 WebP `public/nova/team/eric-bw.webp` 供首頁使用。中英文首頁團隊區補上 Eric 照片，沿用其他成員的尺寸與黑白樣式，其他團隊照片與 CMS 來源保持。未新增套件或修改資料庫。中英文公開頁回歸 2／2、ESLint、正式建置及 TypeScript 通過；正式站中英文桌面及 390px 手機共 12 項檢核通過，包含新圖片載入、正方形黑白樣式與整頁無溢出；白底上目視確認無棚景或柔光燈殘留，尺寸覆寫已重設。實際畫面與紀錄在既有視覺目錄 `eric-photo-20261116/`。未做手機實機測試。

# 定價比較表欄位對齊（2026-11-16）

依 IMG_2950 調整比較表：功能名稱欄固定 40%，FREE／SPARK／NOVA／ROLL ON 各 15%，四個方案標題、勾選、數字及文字置中、垂直居中。沿用上方卡片既有的價格／功能／按鈕共同列高；窄螢幕保留表格內水平捲動。只改排版，不改價格、權益、連結或付款流程，未新增套件及資料庫異動。ESLint、正式建置及 TypeScript 通過。正式站完成中英文、月繳／年繳、桌面／768px 平板／390px 手機共 12 組情境、50 項排版檢核：四個方案等寬，表頭與各列置中，上方同列卡片按鈕底線一致，表格捲動不造成整頁溢出；原比較內容及操作連結逐項比對相同。功能提交 `61ab438` 已確認正式部署 READY。截圖與尺寸紀錄位於既有視覺目錄 `pricing-align-20261116/`。未測實體手機或執行購買。

# 首頁改用行動地圖（2026-11-16）

依兩張指定截圖，移除首頁的「Stage／目前階段」獨立卡片，將今日任務底部的行動地圖移至首頁頂部。沿用既有元件及實際計畫，保留五個里程碑、目前標記、進度及截止日；未有計畫時不補造地圖。今日任務不再重複展示同一張概覽，舊計畫可展開任務的地圖及公司檔案的驗證階段內容保留。未修改資料庫或新增套件。33 項相關回歸（含中英文首頁位置與十六步工作區）、範圍 ESLint、正式建置及 TypeScript 通過；正式站中英文已確認地圖位於任務卡之前、Stage 卡移除；另修正首頁下方活動／提醒卡手機隱含欄寬造成的橫向溢出，預設使用單欄零最小寬度。

# 臨時 AI 公司搜尋備援（2026-11-16）

依使用者授權，今天開放最多 20 位有搜尋資格的會員各一次，目標每次五家新公司。總 API 預算上限 US$5，使用現有 Anthropic 餘額、不自動儲值；既有方案、POC 三家訪談門檻、月公司上限及會員 Token 價格維持。Omrade 的 max_charge_cents 固定 0、付費仍關閉，不自動補跑失敗舊單。伺服器 `PROSPECT_AI_BACKUP_UNTIL=2026-11-16T16:00:00Z` 啟用備援，到台北 11/17 00:00 停止新 AI 搜尋；未設定即使用既有服務。已保存名單可繼續查看及免費核對來源。

重用原搜尋訂單及排程，固定 Claude Haiku 5.5、停用延伸思考、最多四次網路搜尋及一次根據實際官網內容的結構擷取，SDK maxRetries=0。不重試付費呼叫；處理中先保守預留 US$3，已知用量依官方費率（累積輸入超過 100K 採長文費率、快取保守計價）結算，下一筆必須保留足夠安全預算才可送出。逾時及無法確認的費用占用保守預留，不能因會員 Token 退款就歸零。全域交易鎖、20 人限制、單帳號一次、原冪等鍵及租約防止重複花費。原始研究先保存，下一輪背景工作核對來源；中斷後只重查來源，不重送 AI。

公司名稱、所在地及業務依據核對官網實際內容；引用選錯時僅可改用同一官網已讀取、明示公司／所在地的短原文。台灣官方電話僅當所在地佐證，不能作唯一聯絡方式。排除目錄會員介紹、無法核對、已記錄及重複公司；Email 需真正公開，一般商務洽詢表單可用公司、Email、提交及洽詢用途判定，不強求自由文字欄位，純電子報表單不合格。公司 ID 穩定，重查不重複建立聯絡人。全部標示可能適合，不把公開資料當成已驗證需求或購買意願；不足五家如實呈現、退回會員 Token，不湊數。

接口：`GET /api/prospects` 新增當前 provider／backupUntil；`POST /api/prospects/orders` 新增 provider 確認，舊頁面的 Omrade 同意不可默默套用 Anthropic；`GET /api/admin/prospecting` 顯示會員名額、隔離驗收次數及保守成本／預留。雙語前端顯示臨時服務、到期、一次限制、傳送同意及安全錯誤，原有扣點說明保留。未改 AI allowance、既有會員資料或新增 schema／套件。

真實驗收：早期新創 ICP 未達五家；較廣的台灣 B2B 軟體／數位產品買方條件，已從同一批保存結果核對五家真實公開商務 Email／官方洽詢表單。不能以此宣稱每個 ICP 都足額。七次隔離 QA 保守成本共 US$0.547497，包含推論前 strict schema 拒絕（已以原格式重現 HTTP 400：maxItems 不支援，零模型用量，改用 SDK zodOutputFormat 轉換）。未足額 Token 均退回，來源重查沒有新 AI 費用或重扣 Token。證據只存在本機 `/Users/eric/.codex/visualizations/2026/11/16/nova-ai-backup/`，不保存 API key。

七個自建 QA 帳號已在同一交易先將費用／訂單 ID 歸檔至既有 Setting 的 `prospecting.ai-backup.validation` 再刪除，不污染正式註冊人數；費用仍列入 US$5，驗收不占用 20 位會員名額。讀取歸檔格式異常即停止新搜尋，清理不會重置預算。原有 Omrade 訂單、會員、方案、訪談及聯絡人不改動。驗證：全套 pnpm test 662／662、零略過；本次範圍 ESLint 零錯誤／警告，pnpm lint 零錯誤（工作區共 21 警告，含並行影片檔），pnpm build 及建置後 TypeScript 通過。5ed0b41 正式部署已 Ready，rollon.com.tw 別名已切換；實際後台顯示備援開啟、會員 0/20、驗收 7、預算占用 US$0.5475/5、台北 11/17 00:00 到期。正式 Anthropic 組織查詢回 200，Nova AI 與本機付費驗收同組織。中英文正式搜尋同意皆改指 Anthropic、預設未勾選；390px 搜尋視窗寬 350px、內容寬 348px，按鈕高 55px，視窗無溢位。背景既有學習影片卡另有 47px 溢位，本輪未改動該區。正式會員沒有再追加驗收搜尋或修改偏好。畫面證據為同一本機目錄 production-budget.png 與 mobile-live.png。

# NOVA AI 英文客戶端操作教學影片（2026-11-16）

已完成十一章、147 張英文步驟字卡的實際操作教學，MP4 約 56 MB，封面與英文 SRT 已交付。規格為 15:00、1920×1080、30fps／27000 影格，英文介面與雙行字幕，無旁白，低音量原創電子配樂。桌面採實際表單、游標與點擊提示，手機同時顯示真實 390×844 版面及 2 倍局部。40px 主要字幕最短約 5.07 秒；操作維持原速，儲存回饋含原素材與定格至少兩秒。

來源在 `videos/nova-tutorial-en/`。`template.html.tpl` 為視覺樣板，`chapters.mjs` 為固定章節表，`record.mjs` 錄製並驗證真實操作，`fixtures.mjs` 建立虛構角色及預載進度，`video.mjs` 產生英文 SRT／HyperFrames 子合成及輸出，`check.mjs` 驗收。預覽準備失敗時會建立零素材依賴的完整錯誤畫面，包含 stack，並正常開啟預覽視窗；錯誤文字會先 HTML 編碼，另有斷言驗證。生成入口 `index.html`、所有錄影、連線資訊、快取與成片均排除版控；既有 `videos/nova-intro/` 宣傳片原始碼及輸出保留。

```sh
pnpm tutorial:capture  # 新建本機隔離 DB，正式建置本機 App，再錄製十一章
pnpm tutorial:preview  # 組合既有錄影並開啟 http://localhost:4311 預覽
pnpm tutorial:render   # HyperFrames 合成 MP4、封面及英文 SRT
pnpm tutorial:check    # 檢查既有素材與輸出；不建立 DB 或示範帳號
```

需沿用已安裝的 Chromium、PostgreSQL 16、FFmpeg／ffprobe 與 pdftoppm。若既有金屬品牌素材不存在，先執行 `pnpm video:prepare`，以既有 Remotion／Three.js 原始碼重新產生。未新增任何套件；GSAP 只使用可定位時間的暫停時間軸，HyperFrames 負責預覽、時間軸、音訊及最終輸出。FFmpeg 處理原始素材尺寸、閱讀定格及固定影格率，並將 HyperFrames 尾端最多兩個編碼填補影格以無損 remux 截齊 27000 影格（超出範圍拒絕交付）；底層每秒一個關鍵影格，支援穩定跳轉。Inter 使用 SIL OFL 1.1（Rasmus Andersson／rsms.me/inter），首輪準備會快取本機字型；完整 OFL 條款沿用本 README 既有字型授權段落。

| 時間 | 章節 |
|---|---|
| 00:00–00:30 | Getting started |
| 00:30–02:00 | Sign in and company profile |
| 02:00–04:20 | Today's priority |
| 04:20–05:20 | Find companies |
| 05:20–06:40 | Business matching |
| 06:40–08:20 | Roundtables and messages |
| 08:20–10:50 | Hosting as a mentor |
| 10:50–12:10 | Reports and sharing |
| 12:10–13:10 | Rewards and referrals |
| 13:10–14:20 | Account and preferences |
| 14:20–15:00 | Mobile and recap |

資料邊界：只接受 loopback、名稱以 `roll_rewards_qa_tutorial_` 開頭的新資料庫，由 `roll_rewards_qa_crons_20261115` 僅複製 schema，不複製會員資料、不改資料表結構。完整重錄建立新 DB，舊示範庫及私有狀態保留。 伺服器啟動與停止會核對 Next 程序、工作目錄、專用日誌、連接埠及本次 PID；拒絕沿用未知的本機 App，不會因舊 PID 被重用而停止其他程序。一般示範會員使用本機限時完整權限，未偽造 PayPal 訂閱；七個角色帳號及付款佐證皆為虛構。公司偏好儲存後明示切換預備會員，創辦人測驗未納入本片。任務從九筆預載對話開始，實際新增第十筆、儲存、重載並完成首步；其他參考草稿不代表步驟已完成。

AI／搜尋明確標示 `SIMULATED RESPONSE`、`SIMULATED / PRELOADED`；AI 草稿須人工核對並由真實 API 儲存。搜尋保留待處理、失敗及預存名單，不宣稱供應商交付已修復；現行備援供應商及費率依當時介面為準。導師申請待審後切換預先認證帳號；結案切換到預載已結束場次，沒有呈現即時認證或瞬間跑完十六步。錄製強制停用寄信、付款與供應商金鑰，瀏覽器拒絕外部寫入；未實際寄信、收款或下單。付款章節停在訂閱操作之前，未操作刪除帳號。

已通過：十一章瀏覽器錯誤為零；表單儲存重載、十筆證據門檻、AI 草稿明確儲存、名片更新、圓桌申請及席位、訊息接收方、導師本次新場次 ID、會議連結更新、出席結案與任務回寫、取消狀態、真實報告／公司 PDF、匿名分享開啟及撤銷、積分兌換、通知／隱私與新密碼登入，共 25 組流程斷言。另建隔離 schema 資料庫執行相關回歸 87 項全部通過、零略過；網站 TypeScript 通過，`pnpm lint` 零錯誤、14 個既有警告，影片原始碼 ESLint 零警告。`pnpm tutorial:preview` 已實際啟動；`pnpm tutorial:check` 通過，包含八組來源自檢、147 段 SRT 編號／兩行內容／至少四秒／連續無重疊且正好結束於 15:00、英文缺字及七個隨機跳轉字卡雜湊一致。

實際成片為 H.264／AAC、1920×1080、30fps、900.000 秒，27000 影格全部解碼；黑畫面區間為零，音訊峰值 −15.2 dB，無爆音。HyperFrames strict 零錯誤／零警告，包含 91 個版面時點（11 個章節時點與最多 80 個轉場樣本）、599 個閱讀節奏樣本；未宣稱逐一抽驗全部轉場邊界。實際查看十二張輸出關鍵畫面及 1280×720 手機段落，主要字幕清楚、游標位置與真實手機版面一致。渲染前量測 Chrome 內部視窗並校準至 1080px，附斷言；另直接讀取 MP4 六個時點的底部像素，確認完整字幕區未裁切，並以校準短片與舊裁切成片驗證檢查可區分兩者。

交付檔案在本機 `videos/nova-tutorial-en/renders/`：`nova-ai-client-tutorial-en.mp4`、`nova-ai-client-tutorial-cover.jpg`、`nova-ai-client-tutorial-en.srt`、`verification.json` 與 `hyperframes-check.json`；另保留 `delivery-contact.jpg`、`720p-review.png` 及實際 MP4 抽驗影格。兩份真實示範 PDF 在 `raw/nova-demo-validation-report.pdf` 與 `raw/nova-demo-business-plan.pdf`。不加入網站播放區；原始碼可重新錄製與渲染，外部服務替身不作為正式 AI／搜尋成功驗收。


# Omrade 同條件五家公司實測（2026-11-16）

依使用者要求，沿用最近失敗訂單已確認的台灣買方 ICP v1，於台北 13:22 建立唯一一筆五家公司供應商實測單。送出前將 UUID 冪等鍵與原始請求持久保存；count=5、max_charge_cents=0，未建立第二筆訂單、未放寬國家／公開聯絡來源要求，未修改會員 ICP、Token、方案或歷史訂單。

- 供應商 Order ID：`d65500a1-8a09-4a64-91fd-9b9a530a7c25`。
- POST 接單 HTTP 202；X-Request-ID：`cc179f2e-dbe2-4e35-9b1d-0f5f281cffd0`，預留免費 5 家、付費預留 US$0。
- 約 49 秒後 GET 終態為 failed／insufficient_matches；X-Request-ID：`1e6a3b70-0446-4736-980a-de8cd631c70e`。
- research_findings：候選 9、exact_matches 0、adjacent_matches 0、review_candidates 0；companies 0，沒有可供本站來源查證的交付公司。API 未提供逐候選排除原因。
- 收據 released，free_companies=0、paid_companies=0、amount_cents=0。事後 usage 再核對：免費可用 150、交付／預留／進行中均 0，paid_enabled=false，月支出上限與付費累積均 US$0。

供應商現行公開 OpenAPI 為 v1.1.0；實際接單及失敗 payload 均通過本專案 orderResponse 驗證，未發現本次請求格式或解析錯誤。Omrade、來源驗證、排程及搜尋入口相關回歸 47／47 通過，使用隔離 PostgreSQL、零略過；沒有呼叫 Anthropic 或寄信。本次直接驗證同組織供應商 API，沒有新增正式會員訂單或執行真實會員 Token 結算；零交付也未進入正式來源查證階段。

**尚未修復交付問題**：失敗在供應商交付階段；需查那 9 個候選的逐筆排除原因及搜尋處理紀錄。使用者確認對方只提供組織 API key、沒有供應商後台帳號，因此後台登入核對不適用，不再以登入作為前提。已重核本專案請求：台灣國家限制、公開聯絡入口、數量五家與 US$0 上限均符合供應商規格；失敗回應在供應商交付階段即為零家，尚未進入 NOVA 的公司來源過濾。原描述混有可公開觀察的買方輪廓及未驗證內部痛點；是否導致判定過嚴需對照測試，不能直接認定供應商或 NOVA 程式 Bug。使用者另行同意再測一筆五家免費對照後，建立獨立測試 ICP 與原單；台灣、無產業／排除網域限制、公開公司 Email 或官方聯絡頁要求保持一致，移除內部痛點的證明要求，stage 明示偏好且可回 possible。GET 讀回供應商保存的 definition 與送出內容逐欄完全相同，原會員條件不改寫。原始 payload、完整收據、逐次輪詢及前後用量只保存在本機 `/Users/eric/.codex/visualizations/2026/11/16/nova-omrade-one-live/`，不將私有 ICP 或 API 金鑰寫入 Git。本批僅記錄真實測試，不以介面修改宣稱搜尋已修好；未修改產品程式或資料庫，未重跑不相關 lint／build。

## 獲准追加的免費對照結果

- 對照 ICP：`03ac6de1-4966-4987-9d41-bfa5bafc0b79` v1，建立 HTTP 201；條件限定台灣新創、有官方網站及公開公司 Email／官方聯絡頁，無員工數、產業、排除網域或內部痛點驗證要求。
- 對照 Order ID：`0ff004dd-2542-44ad-a770-e49c1a942113`；POST 接單 HTTP 202，X-Request-ID `3180bc38-4b3e-4721-bea5-e36c6487ecc3`。只有此一筆獲准對照，所有重讀皆 GET 原單，沒有追加搜尋或放開付費。
- 台北 13:44:53 建立，13:53:26 取得終態，約 8 分 33 秒；供應商回 failed／insufficient_matches。找到候選 10，exact／adjacent／review 均 0，交付 0 家；終態 X-Request-ID `af260ed6-88b3-4dc8-86da-5257b3b8c4b5`。
- 收據 released，免費與付費交付、付費預留及 amount_cents 均 0；事後再次核對組織免費可用 150、預留 0、進行中 0，paid_enabled=false、monthly_spend_limit_cents=0、paid_accrued_cents=0。
- 原始對照收據通過 NOVA 現有 orderResponse 解析；這兩筆都是直接呼叫供應商 API，回傳 companies 空陣列，尚未進入 NOVA 來源查證。未發現本次請求格式、傳參、金鑰授權或 NOVA 後段過濾造成的交付失敗。原描述複雜並非唯一可重現因素；目前可定位在供應商搜尋／交付階段，但無逐候選原因，不能臆測其內部程式缺陷或將任何候選偽列為交付。

後續需 Omrade 以對照訂單及 trace 查明 10 個候選全部排除的原因，核對資料來源、公開聯絡入口驗證及候選判定。NOVA 無對方後台／伺服器權限，不能在本站直接修正供應商搜尋；現階段交付問題仍未修復。對照原始資料位於同一個本機證據目錄的 `control-*.json`，不包含金鑰。

# NOVA AI 客戶端 MG 介紹動畫（2026-11-16）

已完成 60 秒、1920×1080、30fps（1800 影格）的黑白銀灰 MG 介紹片，含繁中文字卡、動態排版、介面拆解、金屬 3D、原創 120 BPM 電子配樂與轉場音效，無旁白。交付 MP4 約 11 MB，以及 JPG 封面；不是螢幕錄影。以現行客戶端為準，涵蓋公司檔案、AI 引導／目標客戶／潛客搜尋、5 個里程碑與 16 步、今日任務與對話證據、五類會員媒合、名片與訪客、圓桌與訊息、會後承諾、商業計畫／PDF／驗證報告分享、積分與邀請獎勵，最後導向繁中註冊。

原始碼在 `videos/nova-intro/`。HyperFrames 0.9.53 負責全片預覽與合成，現有 GSAP 3.15 負責字卡／圖形時間軸，Remotion 4.0.543＋Three.js 0.187 逐幀產生片頭／收尾素材。只用 pnpm 引入開發依賴，正式網站沒有匯入影片工具、沒有新增播放區或 API，不連線修改資料庫。公司、訊息、進度與圖表均為明確標示的虛構示範；方案、證據與分享門檻保留，不宣稱成交或營收保證。

| 本機指令 | 用途 |
| --- | --- |
| `pnpm video:prepare` | 準備 Logo、字型、原創配樂與 3D 素材；依來源指紋重建。 |
| `pnpm video:preview` | 開啟可編輯的 HyperFrames 預覽，預設 http://localhost:4310/#project/nova-intro；支援 `--no-open`。 |
| `pnpm video:render` | 輸出 `videos/nova-intro/renders/nova-ai-intro-zh-tw.mp4` 與 `nova-ai-intro-cover.jpg`，拒絕未就緒或缺漏媒體。 |
| `pnpm video:check` | 執行來源 assert、HyperFrames strict 檢查、成片規格及全片解碼；警告也使檢查失敗。 |

需要 Node.js 22+、pnpm、PATH 上的 ffmpeg／ffprobe 及 Chromium。macOS 優先使用已安裝的 Google Chrome，其他環境使用 Remotion 的瀏覽器；可用 `NOVA_CHROME_EXECUTABLE` 指定。Remotion 使用獨立空白 env 檔，不載入網站的資料庫設定。素材與渲染錯誤的完整訊息、HTTP 狀態與堆疊會顯示在預覽錯誤面板；修正後重跑 prepare／preview。初次安裝工具可能需要網路；字型已隨原始碼保存，修改字卡後先執行 prepare 更新子集。

驗收：`pnpm video:render`、`pnpm video:check` 通過；HyperFrames lint／runtime／layout／contrast／craft／audio 均零錯誤、零警告，共 81 個版面檢查時點（9 個關鍵時點＋72 個轉場樣本）與 480 個閱讀節奏樣本，未宣稱逐一檢查所有動畫邊界。1800 影格全部解碼成功，黑畫面偵測無片段；配樂約 -17.68 LUFS、True Peak -2.13 dBTP，無削波。檢查實際匯出影片的九段關鍵畫面、全部八處場景交界與 1280×720 字卡可讀性。七個時點反覆跳轉後，在與輸出相同的軟體擷取路徑逐像素一致，前端完整錯誤面板也已實測。

已修正介面小字、證據勾選容器及註記對比；報告進場採平移、圖片 eager／同步解碼，最終採軟體截圖擷取，避免硬體預覽的 PNG 重採樣差異。不同 GPU 的預覽仍可能有細微抗鋸齒差異，不宣稱跨硬體輸出的位元組完全相同。網站 `pnpm build`、TypeScript 與完整 ESLint 通過；ESLint 保留 14 個既有 warning、零 error。本批沒有重跑資料庫測試、沒有新增測試帳號或操作正式會員資料。

驗收證據留在本機 `videos/nova-intro/renders/`：`verification.json`（規格、SHA-256、音量）、`hyperframes-check.json`、`browser-check.json`、`final-review/`、`delivery-contact.jpg`、`720p-review.png` 及各指令日誌。渲染檔與 HyperFrames 快取不納入版控；原始碼、pnpm lockfile、字型與本 README 納入版控。只製作橫式繁中功能概覽，未製作逐步教學、直式或英文版，也未發布影片到外部平台。

配樂由固定種子的程式合成，不使用外部音樂或樣本。字型為 Google Fonts Noto Sans TC 的 400–900 可變字重子集，以下保留原始 SIL OFL 1.1 授權。

<details><summary>Noto Sans TC 字型授權全文（SIL OFL 1.1）</summary>

Copyright 2014-2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

</details>

# 自動建立正式驗收資料與補修（2026-11-15）

依使用者要求自行生成測試帳號並從正式登入表單操作，補足前輪真實帳號沒有導師認證／聊天紀錄的部分。使用獨立內嵌瀏覽器，未登出或變更會員原有 Chrome 登入；五位一次性合成帳號使用唯一 QA 標記、不可寄達信箱、限時試用及關閉郵件偏好，不改真實帳密、認證、付款或計畫。為驗證具名訪客短暫公開兩張合成名片，隨即隱藏並確認刷新後移除。

本輪正式站發現並修正三項實際問題：首頁舊版任務及舊客戶探索卡仍漏出完成標準長文；從公司 PDF 返回後分頁與網址不同；整頁離開後未送出的聊天草稿遺失。現在新舊首頁均不展示完成標準標題／長文，保留進度、期限、工作區狀態與操作；分頁依當下網址同步；聊天草稿及重送識別碼按會員／對話存入分頁工作階段，儲存失敗完整顯示原因，成功傳送清除，傳送中暫停編輯及切換對話。後端門檻、原始完成標準與既有完成紀錄不變。沒有新增套件或資料表。

| 正式站流程 | 本輪已確認 |
| --- | --- |
| 認證主持 | 中英文認證橫幅、分組建場表單、十六步選擇、人數 4／6／8／10、階段、語言、時長、系列與篩選可用。實際建立十人 QA 場次，再修改為六人／三十分鐘；主題、時間、會議連結與原始輸入均保存。故意送出非 HTTPS 連結，前端完整顯示 HTTP 400，載入最新狀態保留輸入，修正後能儲存。 |
| 圓桌參加與結案 | QA 會員申請、撤回、重新申請，主持核准後名額與成員表同步。會前準備草稿重載、明確同意後提交、實際零證據摘要及提交狀態可見；已結案場次可儲存會後評分。另一場已結束的合成會議實際結案，保留一位出席、一位缺席，承諾加入今日任務，完成／重新開啟及刷新保存正常。Google Calendar 連結時區與實際 ICS 下載起訖時間均核對，未建立外部真實活動。 |
| 聊天與報告 | 接受 QA 邀請、雙向傳送及標已讀成功；跨對話／分頁／語言、PDF 返回與整頁重載均保留各自草稿，空白傳送停用。舊計畫 Share report 成功產生連結、保留原文加入草稿、實際送出且可點開；登出後報告可開啟，撤銷後匿名讀取顯示完整 HTTP 404。新版尚未完成十六步時顯示完成條件與任務入口，未再出現舊流程 HTTP 409。 |
| 訪客與商業計畫 | 正式站合成訪客驗證創辦人 2／上週 1、投資人 0／上週 1、其他會員 1／上週 1，方向、絕對變化值與持平橫線正確；具名清單／照片、刷新、名片入口／返回與身分開關重載保存正常。指定刪除的訪客文案、5 Token／已付費及完成標準長文保持移除。商業計畫仍讀取真實新舊任務數、進度與鎖定狀態，公司 PDF 可開啟；實際列印沿用前輪正式站中英文兩頁 PDF 驗收。 |

本輪共有 81 項正式瀏覽器檢核通過，主持、非空聊天與非零訪客補齊中英文 390／768／1536px 共 18 次尺寸檢查，均無整頁橫向溢出。已將正式主持／聊天截圖與 IMG_2937／2936 並排目視比較，保留既有字型與會員字級、正確圖示、可讀換行及實際資料；圖片內被指定刪除的文案不恢復。相關回歸 22／22（零失敗、零略過）、範圍 ESLint、正式建置／TypeScript 及 diff 檢查通過。本批 UI 修改未重跑完整資料庫測試；沒有拿先前隔離庫全套結果冒充本輪正式驗收。

尚未通過正式站的部分：取消場次的最後原生確認框使內嵌瀏覽器分頁失去回應，重開後查核仍為 scheduled，未將此操作列為成功；封鎖／拒絕類原生確認亦未完成本輪實測。目前不能宣稱全部按鈕均已在正式站通過。保留先前隔離庫相關回歸，但不以它代替正式操作。未實測實體手機、實體印表機或真實外部會議。

清理已完成：依唯一標記、五位帳號 ID 與關聯核對後，刪除本輪五位合成帳號及兩場 QA 會議；清理前確認沒有連到真實會員的對話或報名，寄信 delivery 為零。另核對新版十六步仍全未完成、舊計畫五項／一項完成及底層完成標準原值不變，承諾獨立保存。清理後 QA 帳號／場次為零，既有正式場次狀態與版本、全域訪客比較基準保持原值；新開 dashboard 已導回登入頁，測試認證失效。臨時尺寸覆寫已重設，已清空本輪產生的登入密碼。

功能提交 `50f49b0`、`97d1679` 已推送 origin/main；正式站別名已核對指向 `dpl_BWaiZ2mYLBEEkvM1ZnF4znCE4EV5`，包含 `97d1679`。Vercel 連接器讀取權限不足，改用本機已授權 CLI 在相同 team／project 範圍唯讀核對，未修改平台權限。驗收證據集中在 `/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/production-generated/`，含 `browser-checks.json`、`functional-state.json`、`cleanup.json`、正式截圖、兩張對照圖及實際 ICS，沒有新增說明文件。

# 四分頁正式登入複驗（2026-11-15）

使用正式站既有登入的「翊廉／ROLL ON」帳號實測，使用者確認先檢查目前帳號、稍後切換導師。未建立正式測試會員、場次、報名、訊息或公開報告連結，未改會員資料、瀏覽身分或認證。此帳號不是認證導師且沒有歷史對話，因此目前不能宣稱四頁所有功能都已在正式站通過。

| 分頁 | 正式站結果 | 仍待驗收 |
| --- | --- | --- |
| 訪客 | 中英文重新整理、清單／照片切換正常；三類本週及上週均為零、顯示灰色橫線；指定刪除文案未出現。名片入口可進入真實編輯頁並取消返回。 | 真實具名訪客、正負變化量；公開瀏覽身分目前關閉，未為測試而改變隱私同意。 |
| 圓桌 | 已讀到 Vivian Lee 主持的 11/28 11:00–11:30 場次。中英文複製報名網址有成功提示，相關步驟／本人報名篩選、查看場次、導師申請展開與同意前停用狀態正常；未報名者看不到會議連結及私人名單。 | 認證主持頁及建立／編輯／取消／結案；實際報名、會前準備與行事曆須合適帳號／資料。 |
| 訊息 | 目前帳號中英文空清單載入正常、無頁面溢出。 | 有歷史對話的左右欄、切換草稿、傳送、Company PDF、Share report 及撤銷；空清單不能當成這些按鈕已通過。 |
| 商業計畫 | 五個真實里程碑、新版目前四項任務、零完成紀錄、期限、證據展開／收合、可操作任務連結與完成門檻正常。中英文皆實際開啟 Chrome 列印並儲存 PDF。 | 實體印表機；不同既有資料仍以先前隔離庫回歸為準。 |

本輪修正並部署四項問題：列印預設關閉背景圖形時目標卡文字對比不足、尾段擠到幾乎空白的第三頁，改為保留列印色彩及緊湊的三欄／表列；未解鎖任務原本導向不存在的頁內目標，現在保留標題及未解鎖狀態，僅可操作任務提供連結；390px 狀態標籤原本擠碎英文任務名稱，改成手機標籤置於名稱下方，桌面與列印仍同列；中文版新版標題沿用今日任務同一份中英文短名，會員自訂目標、公司內容及舊版標題保留原文，不寫回資料庫。

最終相關兩項回歸內含中英文、新舊計畫、實際任務數與鎖定連結，全部通過；範圍 ESLint 及正式建置／TypeScript 通過。本輪未重跑完整資料庫測試，變更未觸及資料庫或 API。功能提交 `9560de7`、`69b65e1` 已推送 origin/main；正式站已確認同一功能部署 `dpl_DTxbsGs3Cukg5J7JLGD9Hbia7CB2`，並實際重開驗證中文名稱及列印。

正式瀏覽器共有 60 項已通過檢核，其中包含修改前後 32 次尺寸讀取，均無整頁橫向溢出；保留中英文 390／768／1536px 的畫面，訊息只涵蓋真實空清單、圓桌只涵蓋參加者狀態。原圖 IMG_2934／2935 與正式截圖已並排比較：依內容區實際 1266px 寬裁切，再等比縮至 760px 對照。Chrome 根字級為會員現有的 20px，尊重字級設定；資料、字體大小與已刪文案的差異不冒充像素完全相同。主持／完整聊天圖片仍待合適登入狀態，不能沿用隔離庫結果作為正式站通過。英文及中文匯出 PDF 均為 A4 兩頁，逐頁轉圖目視無淡白文字、缺字或孤立第三頁。

應用操作未見自有前端例外；列印後瀏覽器記錄一筆 Vercel Toolbar 外部腳本錯誤：`InvalidNodeTypeError: Failed to execute 'selectNode' on 'Range': the given Node has no parent.`，來源為 `vercel.live/_next-live/feedback/593.a8956f2b1c34dfda843e.js`，未更動第三方工具設定，不能宣稱瀏覽器 error 為零。驗收用尺寸覆寫已重設，保留「🔎 NOVA 正式站驗收」分頁等待稍後切換導師。

所有證據集中在 `/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/production-four-pages/`，含 `production-checks.json`、`deployment.json`、`*-production-comparison.png`、`*-production-focus.png` 及中英文正式列印 PDF／逐頁圖片，未新增說明文件。

# 四張指定分頁版面對照（2026-11-15）

依 IMG_2934–2937 修改商業計畫、訪客、訊息與認證導師主持頁。使用者再次確認：維持刪除訪客說明、5 Token／已付費及完成標準長文，只套用圖片版面。保留真實資料、完整錯誤、草稿、原有分享同意與權限，不變更資料表或新增套件。

認證導師預設看見黑色認證橫幅、分組雙欄建場表單、分段人數／階段／語言／時長／系列選項與本人場次清單；深連結仍可管理會議。人數支援圖片的 4／6／8／10，保留既有五人場次及已存的其他時長／系列草稿，十人場次的結案與草稿均容納九位參加者。訪客頁改為 01 統計、02 名單、03 身分開關，空名單保留留白。訊息改成左側對話清單、真實末則預覽與右側黑白聊天區，標題列提供公司 PDF／分享報告，保留待接受邀請、私人分享及更多工具。商業計畫改成黑色總目標／期限／實際進度、公司與 ICP 雙欄、里程碑與目前任務表列，原驗證數據收合保留；任務數依新舊計畫實際資料，不補造圖片的五項任務或完成記錄。

視覺驗收（依使用者要求，記錄集中在本 README，未另建 design-qa.md）：原圖為 `/Users/eric/Downloads/IMG_2934.JPG` 至 `IMG_2937.JPG`，均為 1536px 寬；瀏覽器 CSS viewport 為 1536／768／390 × 1100、截圖密度 1。桌面實際內容寬 1280px，對照時裁掉原圖 32px 邊界，再將 1472px 內容等比正規化至 1280px；訊息以原圖 y=220、638px 高的聊天區對齊實作聊天區。對照包括全幅及表單／里程碑的文字細部，沒有以編譯成功代替目視比較。

| 檢查面向 | 結果與取捨 |
| --- | --- |
| 字體與內容 | 沿用現有 NOVA 字型及中文備援；調整主標題、正文、標籤字級與行高，長標題與語言名稱可換行。原圖未提供字型檔，細部字重差異列為 P3；圖片中的缺字方框、被切斷的字及已指定刪除的文案不重現。 |
| 間距與結構 | 比對黑色橫幅、雙欄比例、圓角與表單分組，保留手機單欄及可捲動對話清單。24 張中英文尺寸圖加 3 張 WebKit 複驗，全部無整頁橫向溢出。 |
| 色彩與控制項 | 黑／白／灰層級、綠紅變化量、選取態、停用態、焦點框、膠囊按鈕與開關均核對。 |
| 圖片與圖示 | 不新增假照片或示範會員。頭像沿用可讀照片或真實名稱縮寫，圖示使用已安裝的 Heroicons；訪客箭頭保持方向、顏色及絕對變化量。 |
| 互動與隱私 | 16 項實際瀏覽器操作通過：草稿跨對話／分頁保留、分享連結加入草稿後傳送、訪客開關重載保存、照片切換、真實十人建場、完整錯誤與重試、返回主持及即將／已結束篩選；27 張尺寸檢查無溢出，瀏覽器 error／warn 均為 0。 |

比較歷程：首輪發現 P2 字級／輸入高度與版面密度偏小，已放大並重新截圖；第二輪修正過高的聊天區與圓角樣式覆蓋，再比對四頁；細部比較發現 WebKit 顯示兩個下拉箭頭，已隱藏原生 marker，最後截圖與十六步選項操作確認只保留一個。現無待修 P0／P1／P2，final result: passed。全幅／細部比較與瀏覽器驗證紀錄存於 `/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/four-pages/`（`*-comparison-final.png`、`host-focus-passed.png`、`business-focus-final.png`、`browser-checks-final.json`）。

驗證：最終完整測試 646／646（0 失敗、0 略過）、TypeScript、範圍 ESLint 及正式建置通過；整合回歸包含新版十六步與舊計畫任務數、既有五人／長會議草稿、未接受與他人連結不可取得訊息預覽、十人同時報名九席與九人完整結案。瀏覽器使用 loopback 隔離測試庫，原五項任務／一項完成、原完成標準資料保持，僅畫面不展示長文；正式資料未新增場次、訊息或分享。測試帳號與場次已清理，比較涵蓋率暫存也還原。未實測實體印表機或正式帳號登入後操作。

# Neon 其餘排程空掃描檢查（2026-11-15）

唯讀盤點時 FounderOrder／Referral 均無紀錄，會員通知三筆、電子報一筆與報告四筆寄送皆已 accepted，沒有 pending／processing 寄送。創始付款與推薦 cron 仍每十五分鐘掃描空表；報告與電子報沒有工作仍讀佇列，電子報還會讀文章目錄。本批只快取下次工作時間，不共用會員或付款內容。

創始付款依既有 capture 租約到期與 paid 的二十四小時退款核對時間；付款確認進入 capturing、成功發放 paid 均於交易提交後清 tag。推薦依 active 狀態最早 checkedAt 加十五分鐘，未核對視為立即到期；新邀請註冊提交後清 tag，原設定驗證、各批次配額、發放及退款核對不變。執行或失敗後重新查排程，不把錯誤快取成無工作。

報告只在全域補寄排程檢查時間，會員剛索取的即時寄送仍直接執行；建立申請提交後清 tag。電子報保留主動同意、確認／退訂與各地時區，訂閱變動提交後清 tag，無到期工作時不讀文章或寄信佇列；原補寄與租約流程保留。所有 cron 頻率保持原值，TTL 一小時作為外部 SQL 異動備援，外部寫入宜主動清 tag。

已檢查但保留：會員提醒會即時產生每週摘要、行動跟進及會前準備，不能僅因寄信佇列空而跳過；既有 reward-reminders 已有時間快取，每日 Token 贈額／到期保留。不改資料表、套件、正式資料或付費方案，未宣稱已量得全天節省幅度。

驗證：新增七項排程回歸，涵蓋空快取重用、capture 租約／二十四小時退款檢查、推薦十五分鐘核對、各佇列獨立失效、授權及設定錯誤先行、例外不可快取、報告即時寄送略過全域 gate、零預算不讀庫及註冊提交／回滾失效順序。完整補丁在 main 暫存副本以全新 loopback `roll_rewards_qa_crons_20261115` 驗收，643／643、零略過；TypeScript、範圍 ESLint、正式 Webpack 建置通過。用原有付款與寄信替身驗證併發、退款、舊付款及退訂規則，不執行正式收款、寄信或資料清除；進行中的其他介面修改未納入此批。推送 main 觸發既有部署，實際 CU-hours 改善仍須觀察後續增量。

# Neon 空閒搜尋排程優化（2026-11-15）

正式日誌最近約 30 分鐘的 50 筆去重樣本中，30 筆為每分鐘的 `/api/cron/prospecting`。此入口原本每次先做 Token 到期 SQL 掃描，再找搜尋工作；正式庫唯讀盤點當時 11 筆搜尋皆 failed、無 active 搜尋，只有一筆尚未到 11/19 到期的 Token 預扣。Neon 本月已用 86.59／100 CU-hours，過去一天幾乎持續配置 0.25 CU、CPU 使用率低，支持空掃描阻止休眠的判斷，不將全部流量或用量都歸因於此。

沿用提醒排程的 Next Data Cache，只快取 active 搜尋最早重試時間與 reserved Token 最早到期時間，不快取會員內容、帳務結果或查詢例外。未到期的每分鐘 cron 記錄 `prospecting.cron_idle`，不呼叫 worker 或到期 SQL；到期仍執行原 worker、租約、退款及冪等流程，成功／失敗都立即失效。新搜尋（含舊版入口／重送）與管理員補收據／核對退款均在交易提交後失效。原有七日邀請預扣到期亦納入時間比較；新增邀請的到期時間遠晚於一小時備援重新驗證，不修改邀請與退款流程。

搜尋每分鐘、其餘每十五分鐘 cron、前端輪詢、授權及錯誤回應保留，不改資料表、套件或 Neon 設定。直接 SQL 修改需主動清 tag，否則依一小時 TTL 重新驗證；不可自動退款的過期預扣保守執行原掃描，不跳過對帳。本批不保證其他排程、會員使用或外部工具沒有查詢。

驗證：新增五項回歸覆蓋空閒 30 次只做一組排程讀取、新工作失效、重試及邀請到期、授權先行、讀取失敗不可快取、worker 失敗重試及交易提交後才失效。使用全新 loopback `roll_rewards_qa_neon_20261115`，只複製既有 QA schema；本次補丁加 main 的暫存副本完整 636／636 測試通過、零略過，TypeScript、範圍 ESLint、正式 Webpack 建置與 diff 檢查通過。本機 production 模式實測未授權 401、連續三次空閒 200。未使用正式會員資料測試、付款、寄信或呼叫供應商。原工作目錄另有進行中的介面改動，未納入此批提交；隔離副本使用 Webpack 避開 Turbopack 對外部 node_modules 軟連結的限制，原設定未改。推送 main 會觸發既有正式部署，線上 CU-hours 改善須觀察後續增量，不能把測試結果當成已省特定金額。

# 圓桌後台場次管理補齊（2026-11-15）

補上 `/admin/roundtables`、後台側欄入口及僅管理員可用的場次 API。可選已認證主持人建場、查看最近 100 場與報名數、編輯無報名場次、更新會議連結與取消；沿用既有主持認證、時間重疊、版本、名額及紀錄保留規則，建立後直接使用同一份資料顯示會員端。共用原建場表單，草稿按管理員／主持人／場次分開保存；編輯草稿固定原版本，更新後需明確比較全部最新欄位才能套用新版本，不默默覆蓋其他編輯者。後台清單不提供報名問題或私人會前摘要。不新增資料表或套件，不替正式會員補造場次。第一場正式會議的主題、時間、主持人、名額與連結仍需實際排程資料；共用表單用語同時適用導師自行建場與管理員代排。完整測試 631 項通過（0 失敗、0 略過），相關回歸 31 項、TypeScript、ESLint 與正式建置通過。隔離庫瀏覽器 32 項檢查通過，包含真實後台建場 → 會員前台顯示 → 會員報名、建場回應中斷後重送不重複、管理員／主持人草稿分離、版本衝突保留輸入、連結更新、取消保留報名；中英文會員端及後台皆檢查 390／768／1440px，12 張截圖、無頁面溢出與瀏覽器例外，測試資料清理完成。另跑既有圓桌真實流程瀏覽器回歸 91 項通過（審核、候補、會前準備、結案與承諾），10 位測試帳號已清除。正式庫唯讀核對為 0 場會議、1 位已認證主持人，第一場正式場次尚未代建。

# 圓桌會議依指定畫面重排（2026-11-15）

依 IMG_2933 改為下一場黑色會議卡、右側展開的會前準備、成員表格、獨立議程及上次承諾的閱讀順序；預設先選下一場本人已確認或主持的會議，其他場次、報名詳情與導師認證移至下方收合區，深連結與主持入口保留。新增讀取本人證據摘要與承諾，成員公司僅取公開卡片允許的欄位，手動卡片國家沿用卡片所公開的值，證據數字僅讀取已同意分享的準備摘要；不補造圖片中的人名、場次或進度，不把本週數量誤當累積證據。會議時間依建場時區顯示，議程長度依真實會議時長排列；上次承諾只取本人上一場已有紀錄。準備表沿用草稿與明確同意，英文數量依單複數呈現，行事曆改為單一入口展開 Google／ICS。正式站唯讀盤點當時共 0 場圓桌；無場次時仍顯示待排程、成員區、明確標為建議的 60 分鐘議程及既有本人承諾，不建立正式示範會議。維持完整錯誤與草稿、原權限及同意流程，不更改資料表或安裝套件。

驗收：隔離 PostgreSQL 完整 `pnpm test` 624／624、零略過；最後空場次補齊後相關 35／35 回歸通過。TypeScript、範圍 ESLint、正式建置與 diff 檢查通過。中英文 390／768／1440px，主版面及真實空場次 50 項、既有報名／主持流程 91 項，合計 141 項瀏覽器檢查通過、零執行錯誤。涵蓋自動選場、五人成員表、本週與累積數字區分、公開／隱藏公司及同意限制、實際準備提交、草稿重載、503 完整錯誤與重試、Google Calendar 時區與 ICS 下載、導師審核、名額與候補遞補、版本衝突、會後出席與承諾同步。原訪談及任務內容保持原值，合成帳號均已清理；未替正式會員建場、報名或變更資料。手機採瀏覽器尺寸模擬，未做實機測試。截圖：[有場次桌面](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/roundtables-reference/zh-tw-1440.png)、[手機](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/roundtables-reference/en-390.png)、[無場次桌面](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/roundtables-reference/zh-tw-1440-empty.png)。完整結果在既有視覺目錄的 `roundtables-reference/report.json` 與 `roundtables-functional-final/result.json`。

# 指定卡片下架（2026-11-15）

依使用者指定，已將正式資料庫中「ROLL Live QA」與「ROLL ON NOVA」兩張卡片設為不公開，並設定持續隱藏標記，避免自動卡片同步後再次公開。以確認過的卡片 ID、會員 ID 與 revision 精確更新兩筆，未新增名稱黑名單或修改其他卡片。既有會員列表、推薦、名片詳情與具名訪客均會排除隱藏卡片。

驗證：兩筆公開可見數為 0，版本各增加一次；除可見性、隱藏時間及版本時間外，其餘卡片欄位雜湊一致，兩個帳號的計畫、任務、連結與訊息數量前後一致。此批僅正式資料維護與本文件更新，未改應用程式或資料表，未刪除帳號及聊天紀錄，未重跑程式測試或登入後瀏覽器驗收。

# 舊版進度報告實際分享修復（2026-11-15）

補齊舊版計畫的真正分享路徑：沿用分享 API、30 天 token 及唯讀報告入口，從既有目標、任務狀態與已完成任務的發現標題產生進度報告，不轉換舊計畫、不補造已完成成果。使用既有 Setting 的計畫專屬鍵保存分享雜湊、期限與內容指紋，不變動資料表，不將原始訪談、附件、引用與內部錯誤加入報告；來源內容變更、封存、到期或撤銷後停止公開。報告頁提供本人撤銷按鈕，接收方不顯示管理操作。聊天內的 HTTP(S) 網址可點擊開啟，使用 noreferrer 避免分享 token 經 referrer 傳出，其他協定維持純文字。新版十六步報告仍沿用原門檻，分享不觸發積分或引導流程。

驗收：完整 `pnpm test` 621／621 通過、零略過，包含舊版部分進度分享、內容白名單、本人預覽、跨會員寫入拒絕、過期、撤銷、替換連結、舊版本衝突、內容更新與封存失效，以及既有新版報告完整回歸。TypeScript、範圍 ESLint、正式建置與 diff 檢查通過。合成帳號登入隔離資料庫後，中英文 390／768／1440px 共 36 項瀏覽器檢查通過、零執行錯誤：使用真實 API 建立連結、放入原草稿、手動送出真正聊天訊息、接收方點擊連結、匿名讀取、無 token 拒絕、本人撤銷後接收方與匿名訪客均無法再讀取。未替換分享／聊天 API 回應；原任務所有欄位與完成紀錄均保持原值，兩個合成帳號及其分享鍵已清理，未操作正式會員資料。手機採尺寸模擬，未做實機測試。截圖：[手機接收方](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/legacy-report/en-390-recipient-report.png)、[桌面接收方](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/legacy-report/zh-tw-1440-recipient-report.png)、[完整驗收](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/legacy-report/report.json)。

# 聊天分享報告與扣款狀態精簡（2026-11-15）

聊天「分享報告」先讀取目前計畫，檢查新版、封存狀態、十六步完成與有效證據，符合條件才確認建立 30 天連結並放入訊息草稿；不符合時顯示原因與今日任務入口，不再對舊版計畫送出必定 409 的分享請求。不自動轉換計畫或放寬公開報告限制。按鈕增加處理中與已放入草稿的回饋，保留完整 API 錯誤與手動送出；切換聊天室時重設分享介面，延遲回應不會插入另一位會員的草稿。同步移除聊天的 Token 金額／扣款狀態行，保留待回覆邀請的期限與開場訊息，以及邀請前的計費確認；不改實際扣款或紀錄。

驗收：51／51 項相關回歸通過、零略過，含中英文分享資格、取消、版本衝突、重讀後重試、載入及成功草稿，以及隔離 PostgreSQL 的真實十六步完成、報告分享、匿名讀取、撤銷與證據失效限制。TypeScript、範圍 ESLint、正式建置及 diff 檢查通過。合成帳號登入後，中英文 390／768／1440px 共 28 項瀏覽器檢查通過、零執行錯誤，包含真實舊版 GET 不產生分享 POST、舊計畫不被改寫、草稿保留、分享不自動送訊息、完整錯誤、費用行消失及延遲回應不插入另一位會員草稿。瀏覽器的新版分享回應使用替身，實際連結存取與撤銷由隔離資料庫回歸驗證；測試帳號已清理，未操作正式會員資料。未做手機實機與整站回歸。截圖：[分享成功](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/chat-share/en-390-success.png)、[舊版計畫提示](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/chat-share/zh-tw-1440-legacy.png)、[驗收資料](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/chat-share/report.json)。

# 訪客統計卡新版排列（2026-11-15）

依指定畫面更新共用訪客統計卡：左欄直排空心箭頭與變化數字，右欄依序為身份標題、本週大數字及灰色「上週／Last week」數字。差值沿用 API 的上週同一時間統計；增加為綠色、減少為紅色絕對值、不加負號，持平只顯示灰色「–」。無可比較資料時，箭頭及上週值均顯示「–」，避免將缺少歷史資料誤報為成長。手機與平板直排，桌面三卡並排；新舊入口共用，保留完整錯誤、重試及先前的文案刪除，不變更 API、隱私規則或資料庫，也不新增套件。

驗收：33／33 項相關回歸通過、零略過，含中英文正負差值、持平、上週為零、歷史不足與隔離 PostgreSQL 的上週同一時間查詢；TypeScript、範圍 ESLint、正式建置及 diff 檢查通過。隔離資料庫的合成帳號登入後，兩種語言在 390／768／1024／1440px 共 73 項瀏覽器檢查通過、零執行錯誤，涵蓋兩欄排列、箭頭與差值上下順序、數字、無水平溢位、無歷史時不捏造差值、完整 503 錯誤與重試恢復；合成帳號已清理。瀏覽器統計使用 API 替身顯示指定範例，未操作正式會員資料；未做手機實機或整站回歸。截圖：[桌面](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/visitor-kpi/en-1440.png)、[手機](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/visitor-kpi/en-390.png)、[驗收資料](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/visitor-kpi/report.json)。

# 訪客頁規則說明精簡（2026-11-15）

移除「每週只計一次／只列出同意公開身份與公開卡片」的整段中英文說明，以及無比較資料時的提示；訪客展開按鈕縮短為「查看訪客／See visitors」。新舊入口共用同一元件，同步生效。保留本週數字、有資料的比較值、名單／照片、瀏覽身份開關、載入與完整錯誤；不改統計、隱私同意、權限、API 或資料庫。更新既有中英文回歸，核對文案移除後有訪客、空名單與比較資料不足時的統計、重試、分頁及服務停用狀態。驗收：32／32 項相關測試通過、零略過（含專用 localhost QA 資料庫），TypeScript、範圍 ESLint、正式建置及 diff 檢查通過。本批未重跑整站回歸或登入後瀏覽器驗收。

# 今日任務 PDF 核對與文案精簡（2026-11-15）

依二十頁 PDF 核對，保留近期短名稱、頁首排版、積分、現金成本及會員自行寄送定位確認訊息的規則。五個里程碑的新舊版任務移除展示用完成標準標題與長文，保留進度、日期、未達標原因及後端完成門檻。訪客頁移除無人瀏覽與無人公開身份的中英文空狀態文字，保留統計、身份卡片、載入與完整錯誤；英文分頁列的緊湊樣式延伸至平板，修正 768px 含未讀數時的水平溢位。

新版顯示對話／整理／聯絡／文件四種類型；04-2 依有效已付款公司的回顧原話統計前三項續約原因，按公司去重，排除未付款、未審核、未來日期與不完整回顧。建議公司只在 01-1、03-1、04-1、05-2 顯示，帶入本步市場與已確認條件；草稿按會員／計畫／步驟保存，推薦名單核對市場與搜尋條件。未知市場由會員選國家；首次輸入市場時保留已儲存買方描述，手動草稿與本機暫存失敗時的目前輸入均保留，503／409 沿用原請求重試。首次預填的回歸已先確認修正前失敗。搜尋視窗保留既有歷史名單、報價、退款與主動送出流程，不自動搜尋、寄信或轉換舊計畫；不新增套件、資料表或其他說明文件。

驗收：專用 localhost QA 資料庫僅複製既有表結構，完整 `pnpm test` **613／613 通過、零略過**；TypeScript、正式建置及 diff 檢查通過，ESLint 零錯誤／14 個既有 warnings。中英文 390／768／1440px：舊版五個里程碑 **319 項**、新版十六步與訪客頁 **737 項**瀏覽器檢查通過，合計 **1,056 項**、零執行錯誤；兩組共 20 個合成帳號均已清理。包含完成門檻、歷史資料保留、草稿重載、版本衝突、第二市場名單隔離、無自動搜尋扣款、原話佐證、兩段訪客文案移除與平板排版。外部搜尋、付款、附件及寄信採替身，不操作正式會員資料；未測真人麥克風。

共 106 張手機／平板／桌面截圖：[畫面索引](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/nova-pdf-review.html)、[驗收摘要](/Users/eric/.codex/visualizations/2026/11/15/01a1dd03-61f4-7f31-9c5a-e7cd55dbd28e/nova-pdf-review.json)。瀏覽器可重跑 `pnpm test:english legacy` 與 `pnpm test:english task16`，沿用既有隔離資料庫與 NODE_PATH 設定；先前 SWC 失敗為沙箱快取權限限制，未重裝或變更依賴版本。發布沿用 `main` 的 Git 自動部署，以 GitHub 的 Vercel 狀態及正式頁面部署 ID 核對，無資料遷移。

# 訊息頁合併通知入口（2026-11-14）

訊息工具列只保留一個「Notifications／通知」入口，移除重複的 Notification settings／通知設定按鈕。統一進入通知頁後即可找到設定入口；公司資料 PDF 繼續依既有權限呈現。中英文同步，不改通知偏好、未讀紀錄、聊天資料或 API。驗收：10／10 項既有訊息分頁回歸、範圍 ESLint、pnpm build 與 diff 檢查通過；正式部署 dpl_4wPMkV76s2ZDWb74ta9HyuGYush1 已 Ready 並綁定 rollon.com.tw；中英文 1440px／390px 訊息工具列均僅一個通知入口，手機無水平溢位、操作區高 55px。實際由通知入口進入通知頁，再開啟設定，已確認偏好表單可編輯，未儲存或變更會員偏好。截圖：/Users/eric/.codex/visualizations/2026/11/14/nova-single-notifications/desktop.png 與 mobile.png。手機採尺寸模擬，未做實機驗收。

# 訊息區標題與重新載入精簡（2026-11-14）

商機媒合的訊息分頁移除「Invitations & messages／邀請與訊息」視覺標題與常駐 Reload／重新載入按鈕，工具列下方直接顯示聊天清單，縮小工具列及訊息區間距。沿用分頁可見時的自動更新；讀取／傳送失敗仍顯示完整安全錯誤與重試，草稿及聊天紀錄保持原值。獨立元件保留頁面主標題，正式入口仍走原訊息分頁。不更動 API、權限或資料庫。驗收：本批獨立程式快照 28／28 項訊息與會員網絡回歸通過（隔離 PostgreSQL、零略過），範圍 ESLint、pnpm build、diff 檢查通過。正式部署 dpl_NNVyzcm8PdMeTeffQyr8T5h9F4FV 已 Ready 並綁定 rollon.com.tw；中英文 1440px／390px 實測訊息區無重複標題與常駐 Reload，工具列直接接聊天清單，無水平溢位。截圖：/Users/eric/.codex/visualizations/2026/11/14/nova-inbox-simple/desktop.png 與 mobile.png。未發送真實聊天或變更會員設定；手機採瀏覽器模擬，未做實機測試。

# 訊息工具列排列修正（2026-11-14）

通知、通知設定與具權限的公司資料 PDF 整合為同一列緊湊靠左按鈕，移除上排靠右與另起一行造成的大片留白；手機使用較小字級與左右內距，按鈕文字維持單行、整組依可用寬度換行，每個操作區至少 44px。通知設定直接前往現有可編輯的帳號設定錨點，中英文同步；沿用公司 PDF 權限與原聊天流程。無 API／資料庫變更。驗收：本批獨立程式快照 12／12 項訊息分頁與通知回歸通過，範圍 ESLint、pnpm build、diff 檢查通過；正式中英文 1440px 三個入口同列；390px 繁中同列、英文兩列，無水平溢位且各按鈕高 55px；實際點擊中英文通知設定均可載入可編輯表單，未變更會員偏好。功能部署 dpl_DNEjQDjbjr7Edw2KVmfi2Wux6r9X 已 Ready，正式站畫面核對完成。截圖：/tmp/nova-message-toolbar-final.png、/tmp/nova-message-toolbar-mobile.png。未進行手機實機驗收。

# Google 頭像與會員照片修正（2026-11-14）

會員卡、詳細頁、具名訪客及已接受聊天共用既有授權照片入口：自訂上傳優先，沒有上傳時使用 Google 登入頭像；Google 登入同步最新頭像，不覆寫自訂照片或原公開選項。Google 圖片僅允許 HTTPS Google 頭像主機，不跟隨轉址，限制 10 秒、3 MiB 及既有像素上限；伺服器去除 metadata 並產生相同模糊圖，原圖仍依既有本人／已接受聊天授權提供。不將 Google URL 或私人 Blob 路徑傳給卡片前端，不新增資料表或回填會員資料。另補齊 HTTP 200 非圖片／空圖片與瀏覽器解碼失敗的完整錯誤及重試，照片位於連結內時重試不再觸發導頁。驗收：隔離 PostgreSQL 相關測試 61／61 通過、零略過；新增 Google URL 邊界、匿名投影、上傳優先、multipart、讀取／解碼失敗及重試回歸，並確認既有 Google 登入更新頭像且不改身份。ESLint、TypeScript 與 diff 檢查通過。以實際編輯元件、API 路由與隔離 PostgreSQL 核對 Google 圖載入（96px）、multipart 上傳 HTTP 200、上傳圖優先顯示（320×240）、預覽／儲存及其他會員頭像載入（480px 模糊圖），重整後仍顯示。Google 上游與私人 Blob 採隔離替身，不宣稱已驗證正式外部儲存；瀏覽器擴充功能拒絕檔案存取，原生選檔也未完成，實際上傳以 multipart API 執行。兩個自建 QA 帳號已精確清理，原有隔離資料及正式會員未改動。本批未執行完整 build 或部署。

# 會員頭像顯示核對（2026-11-14）

只讀核對正式商機媒合：目前列表 16 張卡片均未提供照片網址，沒有圖片請求失敗；24 份會員卡只有 1 份保存原圖及模糊圖，該卡未公開。正式 Production 的 MATCHMAKING_BLOB_READ_WRITE_TOKEN 設定存在；本機沒有該 token，不能將本機狀態推論成正式站儲存故障。登入中的編輯頁尚未上傳照片，Google 登入頭像不會自動公開成會員卡照片。需由會員上傳 JPEG／PNG／WebP、選擇顯示照片並預覽儲存；不代上傳、不調整公開權限或改寫會員資料。本批只有診斷與文件更新，未執行實際上傳／Blob 讀寫、程式測試或部署。

# 移除自動配組填寫區（2026-11-14）

圓桌會議移除「Find a group by stage, industry and time zone／依階段、產業與時區自動配組」整個填寫區，清除未使用的前端表單與測試替身。使用者仍可查看真實場次並逐場申請；導師建場、既有申請、會前準備與歷史資料保留。後端相容接口及權限不變，不修改資料庫。驗收：只含本批變更的獨立程式快照通過 42／42 項圓桌、活動與配組相容測試（隔離 PostgreSQL，零略過）；範圍 ESLint、pnpm build 與 diff 檢查通過。未執行登入後瀏覽器實測。

# 導師核准後前台同步（2026-11-14）

正式後台與資料庫唯讀核對已有通過的導師申請，共用前台讀取服務也回傳 approved／revision 2；目前開啟的前台帳號顯示尚未申請，未代切換會員或改寫認證。修補圓桌頁長時間停留不更新審核結果、通過後建場表單仍收合的缺口；新增不重新整理的狀態同步回歸，驗收結果持續補記於此。保留原身份、方案、卡片隱私、申請草稿版本及完整錯誤，不新增資料表或套件。

首頁圓桌卡及圓桌頁每 30 秒核對最新狀態；隱藏分頁、非使用中的圓桌頁、讀寫中或有錯誤時不輪詢。通過後自動展開既有建場表單，使用者仍可自行收合；審核撤銷同步移除主持入口。錯誤須明確重試，不用背景成功讀取蓋掉原錯誤或版本衝突。新增兩項回歸已先確認修復前失敗；後台核准與本人讀取狀態一致、非本人讀不到認證的隔離資料庫斷言通過。

驗收：隔離程式快照完整 593／593 項測試、零略過，TypeScript、範圍 ESLint 及正式 build 通過；補齊既有停用面板測試的計時器替身。使用本機正式模式及合成免費會員，前台停在繁中待審核畫面後，以原審核服務核准，不重新整理或切換分頁即變為通過，建場表單自動展開。英文、首頁入口、撤銷、隱藏／停用停止輪詢及完整錯誤保留由元件回歸覆蓋；未代登入正式申請人，也未改寫正式認證或建立正式場次。

# 通知設定移至通知頁（2026-11-14）

Notifications 頁直接展開既有訊息與 Email 設定，不再先連到帳號頁；接收交流、Email 類別、進階時區及既有儲存與衝突處理沿用。沒有會員通知權益時仍可調整原本帳號頁提供的基本偏好。首頁提醒入口直達新位置，訊息分頁保留單一通知入口，帳號頁舊錨點保留新頁連結。移除常駐 Reload，只在讀取失敗時提供重試；通知內容、已讀操作、錯誤、資料庫與發送規則不變。同步更新瀏覽器驗收路徑。驗收：相關測試 18／18 通過，含雙語直接顯示設定、無通知權益仍可調整基本偏好、原通知與已讀操作保留、完整錯誤及失敗時重試；ESLint、TypeScript、瀏覽器腳本語法與 diff 檢查通過。未執行登入後實際儲存、瀏覽器版面實測、完整 build 或部署。

# 使用者後台文案精簡（2026-11-14）

本次範圍僅限會員登入後的 Dashboard。精簡會員首頁、任務、關鍵發現與行動地圖的重複小標、裝飾編號及重複進度計數；聊天邀請只顯示一次費用、七日退回及私人分享同意規則。中英文同步，保留欄位名稱、完成條件、計費、隱私、完整錯誤及既有紀錄。不使用全域 CSS 隱藏小字，不改 API、資料庫或權益。公開網站、登入／註冊及管理後台已撤回本批修改，原有未提交修改保留。同一里程碑名稱不再同時放於地圖摘要與清單，保留目前階段標記、日期與無障礙進度標籤；會員詳情的交流理由僅由右側說明顯示，預覽卡片不再重複。試用方法區、推薦好友卡及共用學習資源也移除重述標題。新增雙語回歸確認費用及交流理由僅出現一次，完整錯誤與原資料仍保留；地圖測試改驗證目前階段的實際清單標記。完整回歸發現短標題查詢與日期驗證之間的循環引用，將原日期 schema 原樣拆至純驗證模組，原匯出與驗證規則保留。驗收：完整回歸 388 項中 361 項通過、27 項需隔離 DB 而略過，零失敗；TypeScript、diff 檢查通過，lint 零錯誤／14 個既有 warnings，拆出的日期模組與相關檔案 ESLint 通過。未執行會員登入後瀏覽器驗收、完整 build 或部署。

# 卡片快捷入口與需求複選按鈕（2026-11-14）

商機媒合頁首新增固定「Edit my card／編輯我的卡片」入口，所有分頁及會員方案皆可前往既有本人卡片編輯頁。需求區移除收合選單與計數箭頭，五種既有分類直接以複選按鈕呈現，黑底表示已選；可再次取消、鍵盤操作與至少 44px 點擊區，忙碌時停用。沿用預覽、保存、至少一項需求驗證及衝突處理，不自動保存、不改 API 或資料庫。本次「快捷鍵」按快速入口處理，未新增會干擾輸入的全域鍵盤組合。驗收：隔離 PostgreSQL 全套 pnpm test 596／596、零略過；pnpm lint 零錯誤／14 個既有 warnings，pnpm build 通過。隔離帳號已驗證跨分頁快捷入口、需求複選／鍵盤取消、預覽儲存後重開保留、全取消時阻擋送出；繁中 390px／1440px 無水平溢位、按鈕高 55px。英文沿用現有分類翻譯，未另外進行英文瀏覽器或手機實機驗收；本批不操作正式會員卡片。測試帳號已清理。

# 訊息介面精簡（2026-11-14）

依截圖將公司名稱直接連至公司卡片，移除重複卡片按鈕；費用縮為 Token 金額與狀態，寄件者費用仍標示歸屬。沒有更早訊息或未讀時不顯示對應操作，時間只顯示時分、完整日期保留於 time／提示。輸入框改兩行、標籤保留供輔助工具讀取；依後續要求改成類似 LINE 的輕量聊天版面：自己的淡綠訊息靠右、對方白色訊息靠左，手機聯絡人清單可橫滑，已接受的聊天不再重複顯示 accepted，分頁內的重複訊息標題僅供輔助工具讀取。輸入區上方獨立放「分享報告」，送出按鈕放下方靠右並拉開間距，原分享確認與錯誤處理保留。移除 Reload 按鈕，沿用既有自動輪詢及錯誤顯示。分享同意、觀察及封鎖收進「更多」，既有訊息與草稿不改寫，API、收費與權限規則不變。同步調整既有瀏覽器腳本。驗收：相關測試 15／15 通過，涵蓋雙語、接受／封鎖／待回覆、未讀／分頁控制、完整錯誤、草稿保留與隱藏分頁停止輪詢；ESLint、TypeScript、腳本語法及 diff 檢查通過。以實際元件及 Tailwind 樣式製作隔離靜態預覽，確認英文 390／1280px、繁中 390px 無水平溢位、左右泡泡正確、分享與送出位於不同操作列且按鈕高度至少 44px。「更多」預設收合，原本報告分享的確認流程保留。預覽沒有寫入會員資料；未執行登入後實際收發、完整 build 或部署。預覽檔位於既有視覺根目錄的 chat-en.html／chat-zh-tw.html／chat-preview.css。

# 會員側欄署名移除（2026-11-14）

移除會員側欄 NOVA AI 下方的「by ROLL ON」署名連結，中英文及手機／桌面共用元件同步生效。保留 NOVA AI 首頁入口與既有導覽；不涉及資料庫。

導覽品牌文字改用既有黑色 NOVA Logo，沿用共用 NovaLogo 元件及原始比例，寬度 112px；保留會員首頁連結及可存取名稱，中英文與手機／桌面同步。不新增圖片或套件。

# 前次成果精簡（2026-11-14）

依截圖移除前次成果區重複的 Insights／供下一項任務參考標題與內層卡框；預設只列任務編號及發現重點。原任務全文、分析內容與原因移入「查看細節／Details」，保留訪談統計、完整錯誤、重試及付款證據狀態；不改寫既有分析或資料庫內容。驗收：4／4 元件測試通過，含中英文預設精簡、原文仍在收合區、錯誤完整顯示及資料不變；ESLint 零錯誤、2 個既有 effect warnings，diff 檢查通過。未執行瀏覽器實測、完整 build 或部署。

# 今日優先行動文案與按鈕（2026-11-14）

移除新版計畫與起步工作區黑卡上的「Record a conversation／記錄客戶對話」重複入口，保留原對話表單、已存對話檢視入口及其他步驟操作。英文頁面標題、側欄及首頁文案統一由「Today's tasks」改為「Today's priority」。同步調整瀏覽器驗收腳本；不修改資料庫或既有對話資料。驗收：相關元件回歸測試 7／7 通過（含中英文對話卡移除按鈕、非對話步驟保留按鈕與表單）；變更 TSX／測試檔 ESLint、瀏覽器腳本語法及 diff 檢查通過。本批未執行瀏覽器實測、完整 build 或部署。

# 註冊身份複選（2026-11-14）

- 圓桌申請、具名訪客與私人分享一併沿用多重身份；原有付費、投資人驗證及導師認證檢查保留。

Email 與 Google 註冊提供 Founder／Mentor／Investor／Partner／Buyer 複選。身份與自動卡片在建立帳號的同一交易保存；Google 選項透過 HttpOnly OAuth state cookie 帶回，既有 Google 帳號登入不改身份。新增 MatchmakingProfile.roles nullable JSONB，舊單選 role 保留並相容讀取（舊版更新主要身份時以該身份為準）、不回填既有會員。卡片編輯、顯示、推薦與身份分類共用同一份身份。身份本身不授權付費功能、投資人權限或圓桌主持；新增或移除待驗證的 Investor／Buyer 身份需重新人工驗證，導師認證仍獨立。只用 pnpm，未新增套件。隔離 PostgreSQL 已套用唯一新增 nullable roles 欄位；測試覆蓋 Email／Google 新註冊、舊 Google 登入、雙分類搜尋、編輯重送與衝突、舊單選相容、投資人驗證與圓桌身份邊界。驗收：隔離 PostgreSQL 全套 pnpm test 593／593、零略過；TypeScript、pnpm build 通過，pnpm lint 零錯誤／14 個既有 warnings。繁中 390px 實測雙身份選取、鍵盤取消與切換 Email／Google 保留選擇，無水平溢位且選項高 55px。Google callback 以模擬 OAuth 身份及真實隔離 DB 驗證，未使用真人 Google 帳號建立帳號。正式資料庫已審核並執行唯一新增 nullable JSONB 欄位，無既有資料寫入；功能提交 f77e17f 已推送 main；Vercel Production dpl_9S5M2GLKwoVw4XYfxeC9EYe5jRdv 為 Ready 並綁定 rollon.com.tw。正式中英文頁驗證 Founder＋Mentor 複選、Email／Google 切換保留，繁中 390px 無水平溢位及至少 44px 點擊區；未建立正式測試會員。

# 行動地圖動態進度修復（2026-11-14）

已重現行動地圖的橫條只有階段狀態、沒有部分進度，以及新版工作區沒有接收外層計畫版本更新。各里程碑改用既有進度函式計算伺服器已儲存的成果，顯示百分比與目前階段；未確認里程碑最高 99%，仍由原流程完成及解鎖。新版以即時計算結果呈現對話、外部定位回覆及證據進度，不讀取過期的儲存計數；未開啟步驟不預算進度。計畫版本變更、回到分頁時重讀工作區，保留歷史檢視；有未儲存輸入不自動更新編輯版本，編輯中抵達的舊讀取回應丟棄。支援進度條可存取標籤與減少動態效果。不更動既有資料、完成條件、積分、權益或資料庫結構。

驗收：新增 3 項回歸測試先確認舊版失敗、修復後通過；隔離 PostgreSQL 全套 `pnpm test` 581／581、零略過，TypeScript、`pnpm build` 通過；lint 零錯誤／14 個既有 warnings。隔離帳號真實 UI 驗證單筆有效對話立即推進第一里程碑至 2.5%，完成階段前顯示 99%，按下確認完成後立即變為 100% 並切換第二里程碑及任務；中英文結果一致。版本同步、焦點重新讀取與未儲存草稿競態由回歸測試覆蓋。本次未完成手機實機或正式會員寫入驗收；視窗模擬未生效，不列為手機通過。

# 導師申請入口與認證引導（2026-11-13）

依導師上手指南第 3–4 步，商機媒合頁首提供固定導師入口，首頁圓桌卡提供依認證狀態的申請／查看／建場入口。`?tab=roundtables&mentor=apply` 直接展開並聚焦認證標題，不聚焦輸入框；認證卡移到場次清單前。保留四分頁、原場次管理及資料。申請表採公開名稱、三組審核資料與右側說明；接受 LinkedIn 或其他可驗證網址。語言／產業收合但顯示摘要；同意及原驗證門檻保留。草稿保存所依版本，409／舊無版本草稿先比較本人最新申請，明確確認後才能重試，不默默採用新版本覆寫。認證不改角色、方案、卡片公開與照片設定。

本批無新增 API 端點或資料表／遷移，不扣 AI 或 Token，不建立示意導師或真實場次。指南其餘缺口（自動 Google Meet、實體場次、每月排程及額外提醒／評分規則）未納入，不宣稱可用。驗收完成：隔離 PostgreSQL 全套 `pnpm test` 568／568、零略過；瀏覽器 262 項（新增導師入口 65、既有圓桌 91、登入／帳號狀態／四分頁與訊息 106）通過，零執行錯誤。覆蓋繁中英文 390／768／1440px、標題焦點與不開啟手機鍵盤、44px 操作區及無水平溢位；免費／試用／到期／付費、五種認證狀態、待補正理由、草稿重載、503 完整安全錯誤、遺失回應後相同內容重送不重複建單、409 比較及重載後仍保留原草稿版本、明確確認再送。核對原角色、方案、照片與卡片隱私、原任務及完成紀錄不變；旁人不能讀取佐證或審核申請，沒有 AI 或 Token 扣點。

TypeScript、build、diff 檢查通過；lint 零錯誤／14 個既有 warnings。已人工核對最新版截圖，手機僅瀏覽器模擬，未操作正式會員；三組各十位 QA 會員均已清理。截圖與 JSON 位於既有視覺根目錄 `nova-mentor-release-mentors-20261113`、`nova-mentor-release-roundtables-20261113`、`nova-mentor-release-start-20261113`。發布後核對正式部署 SHA、雙語登入入口、認證深連結及沒有較舊待完成部署覆蓋；不替正式會員申請或核准認證。

# 優惠代碼彈性設定（2026-11-13）

新增每組代碼 1–99% OFF（可填 80）、獨立起訖時間、停用／重新啟用；保留首期優惠、後續原價及既有每會員一次資格。使用原設定資料，沒有遷移；新付款核對對應 PayPal 首期金額，不修改已建立訂單及訂閱。新設定先儲存，需核對付款方案才能使用。儲存為停用後核對四種付款週期，再手動啟用；時區明示台北，80% OFF 為首期付 20%。編輯採版本檢查；折扣改變會清掉新交易用的舊付款方案，原收據保留。現有程式入口沒有刪除優惠碼按鈕，尚未確認使用者所指另一個刪除畫面。付款報價帶入設定版本；設定變更會要求重新確認，不以新版較高價格直接建單；既有收據仍可按原條件重送。舊版固定 60% 付款表收合並明確標示，避免和自訂 80% 混淆。驗收：隔離 PostgreSQL 全套 567 項通過，新增付款專項 18 項通過；中英文會員實際套用顯示 USD 9.80／80% OFF，後台 390／768／1440px、儲存／編輯／停用／重啟、未核對不得啟用、錯誤保留輸入、權限與跨來源等 23 項瀏覽器檢查通過，十位 QA 會員已清理。TypeScript、build 通過，lint 零錯誤／14 個既有 warnings。無正式付款、會員資料或環境設定變更；PayPal 方案建立／訂閱／重送與對帳採隔離 mock，不宣稱已做真實扣款。證據於既有視覺根目錄 `nova-flex-coupons-final-20261113` 與 `nova-flex-coupons-release-20261113`；最後收合舊活動表後再跑 23 項通過，推送後核對正式部署及雙語入口。

# 導師申請網址驗證修復（2026-11-12）

已重現 Mentorship 表單無反應：`httpsUrl` 在 Zod URL 驗證失敗後仍呼叫 `new URL()`，對缺少協定或格式錯誤的網址直接拋出 TypeError，連 `safeParse` 都無法回傳欄位錯誤。共用 HTTPS 驗證改為安全回傳錯誤；僅導師佐證網址自動補全完整網域的 HTTPS，HTTP、執行型協定、帳密網址及重複網址仍拒絕。表單以相同 schema 預驗證、顯示欄位與網址行數並保留草稿；服務錯誤與成功訊息顯示在送出按鈕旁。新增回歸已先證明舊版兩項失敗；本批驗收持續補記於此。不更動正式申請或認證狀態。

驗收：兩項新增測試先在舊版重現失敗，修復後全套隔離 PostgreSQL `pnpm test` 565/565 通過、0 skip；TypeScript、`pnpm build` 通過，lint 0 errors／14 個既有 warnings。實際以兩個隔離帳號走過英文／繁中登入、非法網址行數提示、保留輸入、修正後送出，兩筆均保存為 pending／revision=1，LinkedIn 網址已補成 HTTPS。服務錯誤含 HTTP 狀態與追蹤碼的保留另由元件回歸覆蓋。QA 庫僅補上既有 PlanLocalization 新表遷移以配合目前 schema，正式資料庫沒有遷移或寫入。證據位於既有視覺目錄 `nova-mentor-validation-en.png`、`nova-mentor-submitted-en.png`；未替 Vivian 送出或核准正式申請。

# 今日任務起步計畫標題與版型（2026-11-11）

依 IMG_2898.JPG 將試用／尚無完整計畫的今日任務對齊現有任務版型：優先行動採精簡黑卡、對話表單與既有方法影片左右排列（手機單欄），使用真實公司數與試用狀態；已交付公司沿用精簡表格。兩處「Your personalised starter plan／你的個人化起步計畫」縮為 16px 次要標題；對話工作區的診斷背景與重複起步建議移到下方預設收合，仍可查看原回答、階段與瓶頸。非對話起步方向仍保留原建議及選用訪談入口。沒有計畫的試用工作區不虛構五個里程碑或日期。

本次提供的系統規格 PDF (2) 與前兩份內容雜湊一致；後來確認的隱藏信心值、各計畫實際門檻、Email／行事曆及不放示意資料等規則優先。既有完整新版與舊計畫的步驟、完成條件、資料及完成紀錄保留；無資料表、遷移、方案或計費變更。

驗收：隔離 PostgreSQL 完整 `pnpm test` 563／563，零略過；瀏覽器 280 項通過（起步頁 67、三頁版型 107、登入／帳號狀態／訊息 106），零頁面執行錯誤。繁中英文於 390／768／1440px 實測兩處標題 16px、背景預設收合且 Enter 可開關、主要 CTA 至少 44px 並到達表單、桌面操作／方法雙欄及手機單欄、唯一主標與無水平溢位。實際草稿重載、儲存回 201 並更新真實進度、舊筆記與起步回答不變、三次達標後保留分析／來源／搜尋入口、到期唯讀及非訪談起步方向的來回切換均通過。另核對既有新舊計畫呈現、原步驟與完成時間、訊息草稿及未讀數等回歸。三組各自建立的十位隔離 QA 會員已清理，沒有消耗會員 AI 次數或 Token。

已人工檢視雙語手機及桌面截圖；TypeScript、build、diff 檢查通過，lint 零錯誤／14 個既有 warnings。證據位於既有視覺目錄的 `nova-starter-acceptance-20261111`、`nova-starter-layout-20261111`、`nova-starter-states-20261111`；發布結果另存 `nova-starter-release-20261111`。手機採瀏覽器尺寸模擬，未做實機操作；正式只核對匿名入口、部署 SHA 與別名，未代登入正式會員。試用提示及實際權益保留，無完整計畫時不硬套示意圖的里程碑、假日期或公司名。

# 今日任務儲存與介面修正（2026-11-11）

移除既有公司跟進大卡區，改用精簡公司紀錄選單與次要新增入口；仍可開啟原公司、所有已存成交紀錄及歷史，不刪除後端資料，既有操作導覽錨點沿用於精簡選單；手動輸入相同公司（大小寫或空白不同）會開啟原紀錄。共用 SalesEditor 在上傳附件或送出前先依既有 schema 驗證，金額保留文字輸入與草稿，提示先算成數字（149 × 80% = 119.20）；幣別改用三碼選單，舊有無效草稿值仍可看見並修正，不自動換算／改寫。格式紅字使用中文，不顯示正規表示式。版本衝突保留輸入，須先比較伺服器最新紀錄並確認，才採用最新版本重新儲存；不自動覆寫。補齊表單欄位可存取名稱，儲存成功提示明確區分紀錄與成果。報價與拒絕可儲存，不會自動完成付款任務；缺付款證據的 HTTP 409 改為中文，保留完成門檻與原紀錄；成功重新載入工作區後清掉舊紅字，表單輸入保留。英文側欄加寬並保持名稱單行，手機選單及繁中寬度維持。

驗收：隔離 PostgreSQL 全套 `pnpm test` 563／563、零略過；瀏覽器共 619 項通過（本次儲存與側欄 47、舊計畫 249、新版 16 步 216、三頁版型 107），零頁面執行錯誤。已實際重現 `149*80%／US` 舊草稿並確認仍可看見原輸入、格式錯誤不送出；改填 `119.20／USD` 後報價與拒絕均 HTTP 200，沒有付款證據也能儲存紀錄，但仍不能完成付款任務。實際按完成回 HTTP 409，說明僅中文；重載成功清掉舊錯誤，原表單保留。另一分頁更新後的 409 保留草稿，比較只顯示使用者紀錄、不含程式識別碼，確認後可再儲存且兩筆歷史皆保留。超過五筆的舊公司仍可選取，手動輸入大小寫／空白差異會開啟同一公司。繁中英文 390／768／1440px 無橫向溢位，英文側欄於 768／1440px 均單行；四種模板、唯讀、行動地圖、原始完成時間與原資料不變。

Lint 零錯誤／14 個既有 warnings；TypeScript、build 與 diff 檢查通過。無資料庫遷移，不代改正式會員紀錄或設定；每個隔離場景建立的十位 QA 會員均已清理，不消耗會員 AI 次數或 Token。圖片及結果位於 `/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-sales-fixes-20261111` 與 `nova-sales-regression-*-20261111`。推送後核對正式網域 SHA、雙語登入入口與沒有較舊待完成部署覆蓋新版；實機操作及正式會員私人資料未納入本批驗收。

# Omrade 金鑰輪替（2026-11-11）

依使用者指示更新本機 `.env.local` 與 Vercel Production 的 `OMRADE_API_KEY`，正式維持 sensitive／Production 限定；不寫入程式、Git 或前端。本機原有 `OMRADE_ENABLED=false`、`OMRADE_WORKER_ENABLED=false` 及其他設定保留，正式搜尋開關不變。使用者附的 Google 分享連結已撤回，不作 API 設定依據。

新金鑰 `GET /usage` 回 200；舊金鑰回 403。新金鑰對既有供應商 ICP／舊測試訂單回 404，不能只替換金鑰並沿用失效連線。以已保存且雜湊一致的確認條件、事先保存的 UUID 冪等鍵重建唯一一份 ICP，`POST /icps` 回 201，驗證讀寫權限。交易鎖定該會員且確認無進行中訂單後，只更新工作區的供應商 ICP ID／版本；國家、描述、revision、條件雜湊不變，23 位會員完整資料及該會員 4 筆歷史訂單前後指紋一致。不修改失敗訂單、不自動重送搜尋、不調整 Token 或方案。

核對前後公司用量相同：免費可用 150、交付 0、預留 0、進行中 0；`paid_enabled=false`、月支出上限與付費累積均 US$0。沒有建立公司搜尋訂單或呼叫 AI。每筆新搜尋原有 `max_charge_cents:0`、公司來源查證、去重、會員額度與 Token 結退規則保留。本批僅設定及連線中繼資料調整，未更改程式、schema 或套件。

正式部署 `a43a71c` 已 READY，`rollon.com.tw` 別名已切換。部署後使用現有管理員登入，重新載入 `/api/admin/prospecting?usage=1` 確認 `enabled=true`、供應商用量成功讀取、免費剩餘 150、已交付／預留 0、付費關閉；原四筆歷史訂單仍保留。非機密結果存於既有視覺證據目錄的 `omrade-key-rotation-20261111.json`。未重跑全套測試或建立五家公司搜尋驗收單；以實際 200／201、交易內資料指紋與正式站用量查詢核對此次設定變更。

# NOVA 首頁案例照片更新（2026-11-10）

「Vision is expensive. Evidence is not.」案例區換用本次 11/9 資料夾提供的 Quibi 1240×827、Dropbox 1600×1200、Tony_hsieh／Zappos 500×750 原圖，保留比例轉成 WebP；維持方形版位與置頂人物裁切。三張採內容雜湊檔名，避免 30 天圖片快取繼續顯示舊圖；舊網址保留供既有快取頁使用。順序維持 Quibi／Dropbox／Zappos，數字 `$1.75B／15×／0`、雙語文案與來源連結不變，不更動會員、方案或資料庫。

驗收：公開首頁雙語專項 2／2 通過；繁中／英文 390／768／1440／1920px 瀏覽器 167 項通過、零頁面執行錯誤，覆蓋新照片實際載入、正確公司對應、方形版位、順序與數字及既有價格／入口。已人工核對三張人物臉部與手持物裁切。Lint 零錯誤／14 個既有 warnings，TypeScript、build 及 diff 檢查通過。本批只修改圖片與引用，未重跑會員全套回歸；無資料庫存取寫入或遷移。測試與預覽位於 `/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-case-photos-20261110`；推送後另核對正式站雙語照片、圖片版本與實際下載雜湊，保留正式截圖於同目錄。

# NOVA 手機首屏與任務密度修正（2026-11-10）

本批沿用 IMG_2874／IMG_2875／IMG_2876。手機會員導覽改為 60px 品牌列與可展開的完整選單，保留側欄順序、帳號、登出與回饋；Escape 收合並返回按鈕焦點。五階段在手機每次完整呈現三個階段，橫向滑動採吸附對齊、目前階段自動進入可視範圍，英文按單字換行、對話選擇與新增文案縮整以保留完整選擇欄寬；桌面維持五欄。首頁與今日任務的完成標準佔全寬，進度／期限於手機並排，縮短首屏。

新舊計畫共用較緊湊的黑色任務卡、操作／方法雙欄與欄位間距。對話對象／姓名、日期／市場兩欄排列；桌面嚴重度與付費意願並排，草稿操作合併至既有補充入口，儲存與更多輸入方式共用精簡頁尾；必要欄位、至少 44px 操作區、選填資訊、逐題／語音、唯讀紀錄切換、儲存與伺服器完成門檻保留。步驟完成率與首頁的部分成果進度文字分開，未更改計算規則。繁中活動標題補為「近期活動」。不變更會員、方案、Token、原始資料或完成紀錄，無遷移。

驗收：隔離 PostgreSQL 完整 `pnpm test` 562／562、零略過；瀏覽器九組 919 項通過（版型 107、16 步 216、舊計畫 249、登入與狀態 106、圓桌 91、Token 59、語言 36、翻譯 38、輔助輸入 17），零頁面執行錯誤。最後文案／排列調整後重跑版型、16 步及輔助輸入；確認 390×844 首屏主要 CTA、選單 Enter／Escape／導頁收合、英文單字不拆行、目前階段可見、44px 控制，以及原始步驟／完成紀錄不變。Lint 零錯誤／14 個既有 warnings，TypeScript、build、diff 檢查通過。每場景十位隔離 QA 會員均已清理，正式未代登入會員，未使用正式會員資料驗收。

三頁已與原圖同寬內容截圖並排核對，修正手機導覽、五階段拆字、單頁表單重複入口與留白；必要欄位及觸控尺寸優先，頁高隨真實資料變動，不宣稱逐像素複製示意內容。重拍交付包含同一隔離帳號之繁中／英文、390×844 觸控模擬／1440×1000 桌面共 12 組，每組首屏與完整頁面；一般回訪狀態之地圖與選填入口收合。資料以真實 API 交付數呈現，無場次或公司時保留空狀態。驗收與比對：`/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-compact-*`；新截圖：同根目錄 `nova-screenshots-20261110-updated`。發布沿用 `main` 自動部署，再核對正式網域 SHA、雙語入口與沒有較舊排隊部署覆蓋；未新增資料表／遷移，回退程式不影響原資料。

# NOVA 三頁圖片對齊（2026-11-10）

依 IMG_2874／IMG_2875／IMG_2876 重排會員首頁、今日任務及商機媒合；繁中英文、新舊計畫同步。首頁依序為五階段驗證框架、優先任務／本週證據、圓桌／最多三位推薦、活動／回訪／邀請及既有社群連結。今日任務改為單頁表單與方法雙欄、可切換紀錄、關鍵發現及交付公司表；必要的市場、姓名、痛點嚴重度與完成判定保留，其他資訊、語音及逐題輔助收合。已完成對話仍可切換查看，編輯器保持唯讀。行動地圖位於底部，顯示實際里程碑與日期，一次展開及跨會員隔離規則不變。

商機媒合採頁首精簡 Token 帳本、底線分頁、身分膠囊、進階篩選及小頭像卡片，保留公開欄位／照片權限與實際交流費用。個人卡片與訪客統計移至編輯入口；接受、拒絕、封鎖、分享、未讀、草稿及舊網址相容。提醒卡重用 Email 偏好及 Google／Apple 行事曆；補齊行事曆錯誤 HTTP 狀態、錯誤碼與追蹤碼。現金加購仍未開放，不更動既有方案、價格、AI 次數、Token 帳務或任何完成紀錄。

`GET /api/evidence` 只增加本人 `weekly` 摘要（週期、階段、對話、已記錄痛點及已核對承諾）；沿用既有統計與至少五位同意者的匿名平均門檻。介面說明須先確認假設並連結紀錄，避免把「未連結」誤讀為資料遺失。未驗證痛點不稱為已確認市場需求。無資料庫遷移，不重新產生或轉換舊計畫。

驗收：隔離 PostgreSQL 完整 `pnpm test` 562／562 通過、零略過；中英文 390／768／1440px 瀏覽器共 903 項（登入與狀態 106、16 步與完成紀錄 216、舊計畫 249、圓桌 91、Token 59、語言 36、翻譯 38、輔助輸入 17、三頁及同尺寸截圖 91），零頁面執行錯誤。覆蓋受阻／全部完成、版本衝突、重送、聊天草稿及未讀、隱藏面板停止輪詢、原始紀錄逐位元保留、完成紀錄切換唯讀、費用預扣／退款／逾期及新卡片篩選。Lint 零錯誤／14 個既有 warnings；TypeScript、build 與 diff 檢查通過。QA 帳號與資料僅建立於隔離庫，每場景十位合成會員均已清理；正式未代登入任何會員。

視覺驗收依原圖寬度對照字級／排版、間距／比例、黑白灰色票、照片隱私／裁切及雙語文案。已修正首頁推薦與邀請卡過高、篩選留白、任務卡高度、重複紀錄面板及原生進度條顏色；必要欄位與至少 44px 的操作區保留，頁高隨真實內容改變，並非把圖片的固定數字及頁高硬套到所有帳號。完整與局部比對圖片及各場景 JSON 位於 `/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-layout-*`。最終原生進度條黑色修正後重拍三頁。

素材／真實內容缺口：圓桌與活動以已發布資料為準；沒有場次或公司交付時顯示空狀態。示意導師、會員、回覆率、適配百分比、席次及圖片日期不寫入正式資料；會員自行提供的原文不翻譯覆寫。社群僅使用已確認的既有連結；Vivian 個人 LinkedIn、新 NOVA 社群網址及未提供照片維持待補。發布由 main 的本批提交進行，核對正式網域指向同一提交且無舊的待完成部署；回退僅回退程式，不刪資料。

# NOVA 核心示範流程：設計與雙語（2026-11-09）

完成公開首頁 → 註冊／登入 → 五題起步設定 → 公司檔案 → 今日任務 → 商機媒合四分頁的設計及雙語對齊。首頁恢復簡報左大卡／右四小卡，使用 NOVA 品牌與實際開始驗證入口；保留 Quibi／Dropbox／Zappos 原照片、$1.75B／15×／0、月繳／年繳真實價格與對齊。繁中補齊團隊職稱、日期、「即將推出」及「NOVA AI 幕後」。公開頁維持直角，會員端沿用已確認版型；不建立示意人物、案例成果、活動報名或學校合作。

新舊計畫採獨立翻譯副本：新增私有 PlanLocalization 快取與本人計畫限定的 GET／POST `/api/action-plans/localization`，只由伺服器讀取允許的系統欄位，拒收任意文字及其他會員計畫。首頁、今日任務、地圖、診斷、前置參照與導覽共用文案；固定 16 步雙向對照，英文統一 conversation。既有 AI 分析只翻譯標題、說明與理由，不翻譯原文依據；人工分析與編輯表單保留原文。原步驟、目標、文件、定位、原話、會後承諾、完成紀錄、方案及 AI／Token 額度不變。

快取依會員／計畫／語言／原文雜湊隔離，內容更新使舊副本失效；每批最多 20 段、每日每會員最多 30 次供應商請求，租約處理並行及逾期重送。數字、日期、幣別與識別碼以標記保護；譯文不回寫原計畫或完成判定。翻譯不扣會員 AI／Token。暫時失敗保留原文，安全顯示 HTTP／錯誤碼／可對應伺服器事件的追蹤碼及重試；未顯示的頁面停止輪詢。

驗收：隔離 PostgreSQL 完整 pnpm test 561 項通過，零失敗／skip；瀏覽器 831 項通過（首頁 167、未知文案翻譯 38、英文登入／帳號／訊息／舊網址 106、固定語言 36、舊計畫 249、完整 16 步 218、起步 17），零執行錯誤。中英文 390／768／1440px，首頁另驗 1920px；涵蓋新舊計畫、四種模板、各帳號狀態、草稿、409／503、隱藏輪詢及原資料逐位元保留，各輪 10 位自建 QA 會員皆已清理。TypeScript、build 通過；lint 零錯誤／14 個既有警告。證據位於既有視覺目錄 nova-demo-final-*。

真實供應商亦在隔離資料庫完成雙向翻譯：任務解釋與里程碑完成條件保留 7 位買家中至少 2 位、USD 260、2027-02-20 及 ICP_27，人工確認自然語意與條件，快取回讀成功，原資料不變、會員扣次為零，自建帳號已清理。曾誤用 shell 注入的舊金鑰／工作區而回報額度不足；明確讀取專案 .env.local 後已成功，不需補款，未讀取或更動正式金鑰。

遷移僅新增快取表。隔離新增前後 81 張既有表完整指紋一致，重跑識別已安裝且不修改資料。正式已以 `scripts/apply-plan-localization.mjs --production --apply` 在同一交易鎖定並核對 81 張既有表，確認全部原資料不變；正式目標明確讀取專案 .env，避免 shell 舊設定覆蓋。耗時 858ms，指紋 4ba6706641e3d450787cd6bfcfdfd4a9ace1a059639d0d94fbd41af4680019bc。沒有資料回填、計畫重生、方案或扣點變更；回退程式時保留新增快取表。

公開首頁先提交 7662d91；本批其餘程式同步 README 後直接推送 main。Git 未觸發部署時，使用此 main 提交的乾淨封存檔建立 Vercel Production 候選版本，不攜帶本機 .env 或待發布檔案；核對提交、專案及環境，READY 與匿名健康檢查後再指派正式網域。登入後驗收使用隔離資料，不建立正式測試會員或登入工作階段。

錄影路線：公開首頁 → 註冊／登入 → 五題起步設定 → 公司檔案 → 目前今日任務 → 底部行動地圖 → 商機媒合推薦／所有會員／圓桌／訊息。先走過中英兩輪，確認翻譯快取就緒再錄影；示範人數及場次使用隔離環境或真實空狀態，不能當正式實績。

待補素材：Eric 照片、演講照片與文案、經同意的會員名單，以及活動正式時間、地點與參加方式；未提供前維持品牌／待公布內容。波蘭引介不列為已成立的大學合作。影片製作、真人麥克風與實際寄信不在本批驗收範圍。

# 繁中介面系統文案修正（2026-11-09）

修正繁中頁面直接顯示舊計畫英文系統文案：首頁、今日任務、里程碑／地圖、前置任務、完成與刪除提示及相關唯讀任務名稱，統一使用共用顯示文案。沿用固定 5 里程碑／16 步的既有繁中對照，另補常見舊任務完整句型，包括截圖「Validate ICP through structured customer discovery」「Run paid pilot offer with 3 prospects to test willingness to pay」與至少 1／3 位同意試用的完成標準。數字依原句保留，不改成新門檻；計量單位另外翻譯，避免誤把同名自訂標題當作單位。地圖可搜尋原文與中文顯示名稱。

僅調整顯示，原計畫語言、任務 ID／編號、完成判定、原文、編輯欄位、數量、日期、方案與計費不變。英文頁面原文保留；自訂目標（例如 Make 1M）、公司名稱、已確認定位與客戶原話不做自動翻譯。範圍限制：未識別的舊 AI 自由文案或自訂內容仍保留原文，不用片段替換猜譯；新增系統句型可持續補進共用對照。沒有資料庫遷移、回填、套件或翻譯服務變更，不呼叫 AI／付費翻譯或扣額度。

驗收：隔離 PostgreSQL 完整 pnpm test 556 項通過，零失敗／skip；中英文 390／768／1440px 瀏覽器共 391 項（截圖語言專項 36、舊計畫 249、既有英文登入與帳號／訊息／舊網址 106），零執行錯誤，各輪 10 個 QA 帳號均已清理。專項 `pnpm test:english language` 使用截圖原文，覆蓋首頁／今日任務／地圖一致、中文搜尋、原數量、英文版不變、自訂目標保留、原計畫逐位元一致、零計畫寫入請求、零 AI 消耗／Token 預扣；已人工核對截圖。回歸保留六種原工作區、商業承諾、歷史完成成果／訪談／日期、409 衝突與重試、503 完整錯誤、深連結與輪詢規則。TypeScript、build 通過；lint 無錯誤、14 項既有警告，沒有新增警告。證據位於既有視覺目錄 nova-zh-plan-release／nova-zh-plan-legacy／nova-zh-plan-compat。正式發布後只做匿名健康與轉址檢查，登入後流程使用隔離資料驗收，不建立正式測試身分或更改既有會員資料。

# 舊計畫套用新版今日任務（2026-11-09）

舊計畫也採新版今日任務版型：目標／實際總進度、黑色優先任務卡、操作／方法雙欄、縱向定位四欄與黑色預覽、底部收合行動地圖。手機／平板標題與按鈕上下排列。沿用原六種工作區、一般任務與商業承諾入口，原 API、完成驗證、前置條件、任務編號、里程碑、資料與完成日期保留；沒有轉成 16 步、重新產生計畫、資料遷移、回填、套件、會員方案或計費變更。舊計畫工作區依計畫 ID 掛載，切換計畫時不混用顯示狀態，原會員／任務草稿鍵不變。

重複指南移至右側；分析與前項成果改為收合入口，目前任務的分析錯誤會展開，安全錯誤內容、HTTP／錯誤碼／追蹤碼與重試保留，長字串可換行且不截斷。公司跟進／搜尋／付款紀錄平常收合；付款任務及原搜尋／付款深連結會開啟對應入口，未歸類為六種模板的原收款任務亦保留付款／簽約證據連結。收合後不讀取跟進資料或輪詢搜尋，重開讀取最新資料且不卸載子表單草稿。尚無任務、前置條件受阻、里程碑待確認與全部完成均有清楚入口。行動地圖顯示真實步驟／里程碑數（含無里程碑與單一里程碑），原一次展開紀錄保留；地圖搜尋與篩選不會隱藏目前主任務。

驗收完成：隔離 PostgreSQL 完整 pnpm test 552 項通過，零失敗／skip；瀏覽器共 355 項（新增舊計畫情境 249、既有英文登入／各帳號狀態／訊息／舊網址 106），零執行錯誤，兩輪各自的 10 位 QA 帳號均清理。`pnpm test:english legacy` 覆蓋中英文 390／768／1440px、六種舊工作區／一般任務／商業承諾、無行動地圖、鍵盤地圖、44px 主按鈕、欄寬與主標、付款證據入口、草稿重載、503 完整錯誤、409 衝突重試、搜尋深連結、展開時輪詢及收合後停止輪詢。瀏覽前後逐位元核對原計畫／任務不變；明確儲存後，已完成任務／分析／訪談仍逐位元一致，任務 ID／順序不變，未轉新版流程。純呈現回歸另覆蓋空計畫與受阻／完成／待確認狀態、原完成鎖定及其他呼叫端維持原介面。已人工檢視中英文手機與桌面截圖。TypeScript、build 通過；lint 無錯誤，14 項既有警告，沒有新增警告，修改檔案 focused lint 無錯誤。證據位於既有視覺目錄 nova-legacy-layout-release／nova-legacy-layout-compat。未呼叫真實 AI、搜尋供應商、寄信或付款；正式發布後僅做匿名健康與轉址檢查，不建立正式測試身分或改動原會員。

# 今日任務參考圖版型（2026-11-09）

依 IMG_2871.PNG 將新版 16 步工作區收斂為目標／總進度、黑色本日優先行動、左側操作與右側方法指引、受訪者確認表、底部行動地圖。手機／平板的優先卡採標題與按鈕上下排列，避免英文被擠成窄欄；進度與定位勾選使用黑白色。語音／AI、搜尋／歷史與診斷維持可用，改為次要收合入口。行動地圖採橫向摘要，沿用首次建立目標／完成里程碑各展開一次的會員與計畫識別；舊版計畫保留原流程與摘要。

定位草稿新增誰／情境／痛點／做法差別四欄及即時預覽，明確套用後才改寫原定位並重新核對；直接編輯原句入口保留。套用後保留原句語言，切換介面語言不重新拼句或使確認失效；只有重新編輯四欄才重建預覽。未套用的預覽不能直接按完成，舊定位與回覆不變。回覆表僅讀取本人計畫目前定位版本的真實符合／不符合與回覆時間，不回傳確認 token／hash、不虛構未收集的文字回饋。確認連結產生後直接顯示於受訪者區，由會員複製分享，沒有自動寄信或代替受訪者回覆。方法影片沿用既有可用連結與真實平台，不照搬示意時長。圖中的公司、3/5、日期及引言不作正式資料。

收合更多輸入方式會同步停止語音；收合其他工具會停止隱藏搜尋輪詢與週曆載入。舊 prospects 連結仍轉入今日任務，並自動展開巢狀工具／搜尋。沿用 FlowData 的既有 values JSON，沒有資料遷移、回填、套件或正式設定變更；伺服器完成判定、順序解鎖、會員方案、計費與舊完成紀錄保留。

驗收完成：隔離 PostgreSQL 完整 pnpm test 548 項通過，零失敗／skip；中英文 390／768／1440px 瀏覽器共 405 項（本批任務 218、來源／語音／提醒／報告 81、既有英文登入與各帳號狀態 106），零執行錯誤，三輪各自的 10 位 QA 帳號全部清理。涵蓋四種模板、四欄明確套用與原文保留、實際 3／5 的回覆表、44px 操作目標、手機／平板標題寬度、地圖鍵盤操作與一次展開、舊完成紀錄逐位元保留、版本衝突、遺失回應後冪等重試、舊搜尋深連結，以及展開時確實輪詢／收合後前進一分鐘與焦點事件不輪詢。收合內／外語音面板均停止模擬辨識，重載保留逐字稿；驗收先等待工作區載入再開啟收合入口。TypeScript、build 通過；lint 無錯誤、14 項既有警告。已人工核對中英文手機與桌面截圖；證據位於既有視覺目錄 nova-task-layout-release／nova-task-layout-pdf-final／nova-task-layout-compat。未呼叫真實 AI、寄信、搜尋或付款；依先前決定未做真人麥克風測試，語音使用模擬瀏覽器事件。正式發布後只做匿名健康與轉址檢查，不簽發正式測試身分或改動既有會員。

# NOVA 價格卡對齊與案例照片（2026-11-09）

依 IMG_2870.JPG 修正 `/product`、`/zh-tw/product` 的價格呈現：沿用共用 subgrid 軌道，金額容器統一底部對齊，收費說明、功能與 CTA 共用列高；按鈕文字置中。移除首頁連結的過廣文字色繼承，讓價格卡黑底白字／白底黑字恢復，不用全域 !important 蓋色。月繳／年繳仍使用目前已發布價格設定，不修改數字、優惠、方案權益、Token 或付款流程。案例區依最新指示放回先前提供的 Quibi／Dropbox／Zappos 照片，重用現有 `/nova/cases/*.webp`，直角等比例方圖由頂端裁切以保留臉部；已確認的 `$1.75B`／`15×`／`0`、來源與雙語短文保留。此指示取代上一批案例照片撤下的狀態，不涉及團隊或 speaker 照片。無資料庫與套件變更。驗收覆蓋中英文 390／768／1440／1920px、月繳／年繳各卡金額與說明／功能／CTA 對齊、按鈕文字對比度至少 4.5:1 與觸控高度、既有價格與年繳實收總額、三張照片對應與載入。結果：2 項雙語公開頁回歸、159 項瀏覽器檢查通過，零執行錯誤；已人工核對價格卡與照片裁切。TypeScript、build 通過，lint 無錯誤、14 項既有警告，修改檔案 focused lint 無錯誤。證據位於既有視覺目錄 nova-pricing-photos-final。此純畫面變更未重跑真實付款或修改正式設定。

# 今日任務減少輸入與真實圓桌準備（2026-11-09）

今日任務操作區前方新增「聊聊／語音整理」與「逐題點選整理」入口；語音入口聚焦控制項，不自動聚焦文字框，重用既有瀏覽器語音、逐字稿與來源核對 AI 草稿，不新增付費服務、不自動開始收音。聯絡管道改成點選，既有自訂文字值保留；無預選已寄送或成交狀態。四種模板預設逐題引導：既有客戶對話引導保留，使用回顧、整理條件與分級、聯絡提案、文件四章採一次處理一組內容，可明確切換完整表單；切換不改草稿，不自動儲存或完成，不改伺服器完成標準、前置條件、舊成果、會員權益與計費。語音／AI 草稿入口移到表單前方，仍須會員提供真實原話、核對來源、套用再儲存；缺少事實不能透過選項捏造付款、客戶或成交。關閉語音面板時立即停止收音；語音清理容忍瀏覽器已停止狀態，保留原始錯誤與重試。依先前確認不做真人麥克風測試。新增逐題元件的巢狀問題／刪除問題／草稿不變與四種模板回歸；瀏覽器另覆蓋入口不自動收音、關閉面板停止模擬辨識及重新開啟保留逐字稿。

驗收另修正訊息嵌入模式重複呈現 Email 提醒設定；共用分頁只留外層設定，獨立訊息頁沿用原入口，不修改通知偏好資料。

驗收完成：隔離資料庫完整 pnpm test 546 項通過；中英文 390／768／1440px 瀏覽器共 252 項（任務流程 156、來源／語音／提醒／報告 79、操作入口 17），零執行錯誤，三輪各自建立的 10 個 QA 帳號均已清理。TypeScript、build 通過，lint 無錯誤、14 項既有警告。證據在既有視覺目錄 nova-guided-flow／nova-guided-pdf-final／nova-guided-entry。未呼叫真實 AI、寄信、搜尋或付款；語音採模擬瀏覽器事件。

真實圓桌待補：主持會員 Email、可核對的導師經歷及認證確認，以及 11/16 的主題、開始／結束時間與時區、線上連結或實體地點、語言、產業、步驟、4–6 人總名額與報名方式。使用既有認證申請／管理員審核／主持建場流程；未取得資料前不認證任何人、不建立示意場次、不更動正式會員資料或簽發正式測試身分。現有建立場次需 HTTPS 會議連結；若採實體活動，待實際場地確認後再補必要相容處理，不虛構連結。

# NOVA 案例數字對齊參考圖（2026-11-09）

依最新 IMG_2868.JPG 補回 `/product`、`/zh-tw/product` 的三個純文字數字案例，順序為 Quibi `$1.75B`、Dropbox `15×`、Zappos `0`；主標對齊「Vision is expensive. Evidence is not.」，短文分別說明募資、影片帶來候補名單成長、第一筆成交前的庫存。延續上一批撤下照片的決定，不恢復案例照片，不改團隊順序、Calendly 預約或市場報告；本輪數字不是 NOVA 會員成果。Quibi 依 S&P Global 的回顧寫「上線約六個月後宣布關閉」，避免將停止服務日期說成六個月內；Dropbox 依創辦人接受 Inc. 訪問的 5,000 → 75,000 候補名單計算 15 倍，不表示營收或付費會員成長；Zappos 0 僅指首筆成交前未預先備貨，非零營運成本。三卡各連到對應已核對來源，雙語同步。無資料庫、會員、方案、付款、額度或套件變更。驗收：雙語公開頁回歸 2 項、隔離環境瀏覽器 73 項（390／768／1440px）通過；TypeScript、build 與 lint 通過，lint 保留 14 項既有警告。已人工檢視中英文數字區截圖；證據位於既有視覺目錄 nova-case-numbers-20261109。本次未重跑與此純展示變更無關的付款、搜尋及帳本流程。

# NOVA AI 公開首頁修訂（2026-11-08）

本批更新 `/product` 與 `/zh-tw/product`（NOVA AI 首頁，ROLL ON 根首頁維持原業務）：全頁含導覽、價格、電子報及頁尾統一直角；依首頁 PDF 加入 5 個國家 pilot 社群提示，不虛構國家、會員或推薦語。依使用者確認，Apple 改為 Quibi 反例，與 Zappos／Dropbox 三個教育案例採提供照片、驗證提問與可查來源；不把示範註冊當付費證明，不把照片中的 Tony Hsieh 誤稱為最初驗證實驗的 Nick Swinmurn。The Team 順序 Vivian → Eric → Mentor → Iris；沿用既有 Vivian／Iris 照片，Eric／Mentor 使用文字佔位，不虛構導師姓名。11/16 圓桌以使用者確認的 Taiwan Startup Hub／方舟計劃（Ark Project）合辦公告呈現，不建立實際場次、報名或候補；其他兩卡 Coming soon 搭配 NOVA 標誌。Inside NOVA AI 暫放品牌與預告，待提供 speaker 照片及文案後再補；五種媒合身分保留用途導覽，未授權名單不上線。本次待補：新版團隊照片、speaker 照片與文案、授權展示名單、圓桌時間／地點／參加方式。原團隊案例、影片與 CMS 活動資料均保留，未改資料庫。已檢查雙語 390／768／1440px 共 67 項瀏覽器條件，包含直角、唯一主標、無溢位、案例來源、團隊順序、活動占位、圖片載入與行動選單；視覺檢查修正 Zappos 直幅照片裁切以保留臉部。隔離資料庫完整 pnpm test 534 項通過，TypeScript 與 build 通過，lint 無錯誤（14 項既有警告）。證據保存在既有視覺目錄 nova-home-nov08-final；待提供素材的項目不宣稱已完成。

# Meet Taipei 優惠碼與後台自助新增（2026-11-08）

新增 `MEETTAIPEI60`，與 NOVA60 共用 2026 年 11 月活動：SPARK／NOVA 新購首期 60% OFF，後續原價自動續訂，台北時間 2026/12/1 00:00 截止；不同代碼共用每帳號一次資格，不可換碼重複領取。訂單保存實際輸入代碼，沿用既有四個 PayPal 優惠方案與對帳，不修改會員、舊訂閱、價格或已保存付款。後台「全站設定」優惠代碼區可新增、停用及重新啟用同活動代碼（3–32 字元英數、底線、連字號，大小寫不敏感，最多 100 個）；停用僅阻止新付款，原收據可接續。新增 API PATCH /api/admin/billing/coupon，沿用管理員與來源驗證；Setting `billing.nova60.codes` 以交易鎖合併修改，通用設定 API 禁止繞過驗證。現有總活動開關、期限、資格及價格防護保持有效。本次不擴充其他折扣比例、期限、額外優惠資格或現金 Token 購買。驗收：隔離資料庫完整 pnpm test 534 項通過；後台 390／768／1440px、新增／停用／重啟、會員套用、管理員權限與跨來源防護共 16 項瀏覽器檢查通過，測試帳號與代碼已清理。TypeScript、build、lint 通過（14 項既有警告）；未建立真實會員付款或扣款。

# 後台價格與 Token 政策設定（2026-11-07）

依本輪確認，`/admin/billing` 後台統一管理 Token 每月贈額、交流／五家公司搜尋扣點、每會員搜尋月上限與邀請日上限、Token 加購包，以及 SPARK／NOVA 的美元月費／年費。預設維持 150／5／20／10 家／20 次與既有方案價格；現金加購仍關閉，加購包僅保存草稿，不代表可付款。設定採草稿、發布版本及管理員紀錄，並處理重送與版本衝突，設定使用既有 Setting 儲存；`prisma/commerce-pricing.sql` 將既有 TokenReservation 的固定 5／20 約束改為正整數安全範圍，`scripts/apply-commerce-pricing.mjs` 交易內核對既有資料指紋，不修改任何舊預扣或帳本；前台費用與伺服器扣點接同一發布設定，歷史收據使用原交易數量，新交易核對報價版本，舊預扣按原數量結退，已有一次 POC 贈額的免費重試保留原贈額與原費用；舊訂閱按原 PayPal 方案對帳。月贈額修改從下個 UTC 月起適用，不重發或追扣已發月份。修改訂閱價格需先準備及核對新的 PayPal 方案，不修改舊方案或舊會員資料。既有優惠維持原條件，原價變更的方案不再套用舊優惠；原優惠訂單仍可冪等續接。新增隔離後台／會員瀏覽器情境 `pnpm test:english commerce`，涵蓋 390／768／1440px 與中英文費用。隔離回歸將覆蓋舊資料約束調整、草稿與發布隔離、權限、跨版本重送、原預扣退回、伺服器舊報價拒絕、實際結帳版本與 PayPal 金額核對、POC 舊價、跨 UTC 月贈額、搜尋上限與 PayPal 歷史價格。後台與會員新增 34 項瀏覽器操作驗收已通過（含跨管理員版本衝突、儲存回應遺失後同請求重送與 HTTP 錯誤）。回退程式須保留新的正整數價格約束與原預扣數量結退；已有自訂費用訂單後不可恢復固定 5／20 的 CHECK。正式已交易式調整約束，79 張既有表（23 位會員）完整內容指紋一致，耗時 976ms，指紋 69e4ce440e987b36612b5eac6816501b7e4def926ad56166175c6d9e7702623c。正式未寫入價格設定，所有現行價格與額度保持預設。本批完整回歸 532 項、零失敗／skip；瀏覽器共 270 項（新後台與實際 25 Token 預扣 34、既有 Token 59、英文登入流程 106、PDF 完整流程 71），全部使用隔離資料庫，測試帳號與設定均清理，未呼叫供應商搜尋或進行真實付款。TypeScript、build 通過，lint 零錯誤／14 個既有 warnings。證據位於既有視覺目錄 nova-commerce-settings、nova-commerce-tokens、nova-commerce-english、nova-commerce-pdf。

# 語音啟動狀態與 Email 驗收補充（2026-11-07）

依使用者最新指示停止麥克風實測。這次本機 Chrome 已取得本次授權並進入收音狀態，但未取得實際辨識文字；真人與現場辨識效果由團隊自行驗收。已修正麥克風授權等待時提前顯示「正在收音」：等待期間顯示啟動與取消，收到瀏覽器 onstart 才顯示收音，20 秒未啟動會停止並顯示 start-timeout。辨識結束但沒有文字時顯示 no-result；原始錯誤碼與訊息、逐字稿保留，取消、錯誤與卸載會解除事件及停止辨識，不自動儲存、完成任務或扣 AI／Token。沿用瀏覽器服務，沒有新增付費轉寫。既有中英文瀏覽器回歸增加等待授權、取消、20 秒啟動逾時、無文字結束與 abort 例外後可重試的檢查，等待畫面更新後判斷狀態；模擬事件僅驗證程式行為，不當作實機結果。

依使用者確認沿用 Vivian.lee@roll-grp.com，以正式電子報 API 提出一封訂閱確認信（HTTP 200），不更動該信箱既有會員與方案。原有 15 分鐘正式排程於 2026-11-07 03:00:18（Asia/Taipei）完成送交 Resend：accepted、嘗試一次、無錯誤，providerId 為 01a1b23b-afa9-7238-b3df-a4c4b834e5b0。供應商接受不等於確認收件匣，實際收信仍待使用者回覆；此項與已發布功能分開記錄。只移除本次新建且未確認的測試訂閱及其收據，未留下持續週報同意，原有同信箱會員保留。

驗收：隔離 PostgreSQL 完整 pnpm test 520 項通過、零失敗／skip；中英文 390／768／1440px 瀏覽器回歸 71 項、零執行錯誤，10 個隔離 QA 帳號全部清理。TypeScript、build 通過；lint 零錯誤／14 個既有 warnings，修改檔案另通過 focused lint。正式隱藏 QA 帳號及其計畫已刪除，23 位原會員完整欄位（排除 updatedAt）指紋一致；不需要資料遷移，未修改既有會員、方案與計畫。非機密瀏覽器證據位於既有視覺目錄 nova-voice-release/result.json 與 production-acceptance.json。

程式 6f56543 已推送 origin/main，Vercel Production READY（roll-j0tfhniz0），正式 rollon.com.tw 別名已指向此部署。正式中英文公開頁 HTTP 200；/en/dashboard → /dashboard → /login 無轉址循環，匿名 /api/evidence 為 401。未再進行麥克風實測。

# NOVA 三份 PDF 整合交付（2026-11-07）

本批先完成公開 `/product` 首頁，再補驗證框架、對話、AI 草稿、圓桌與回訪。規格以使用者後續確認為優先；新計畫採五里程碑／16 步，舊計畫、完成紀錄、會員方案與既有權益保留。三份來源為「NOVA AI_首頁設計」「NOVA_產品與系統規格書_給Eric」「NOVA_今日任務_每一步完整畫面_給Eric」。

| 範圍 | 交付與規則 |
| --- | --- |
| 公開首頁 | 黑白首屏、四個工作流程、驗證方法、ROLL ON 已發布團隊案例／照片、真實團隊、會員分類入口、實際方案比較、社群、聯絡與註冊。案例明示為團隊實務；活動須有明確日期、地點與說明，排除 Coming Up／待定種子項。無授權引言與成果數字不顯示。頁尾直接顯示，表單錯誤保留 HTTP、錯誤碼與追蹤碼。 |
| 假設與驗證框架 | 三個 AI 假設、三題不確定引導、五個補充細節以選單核對；未知可保留。假設歷史與佐證關聯獨立保存；已使用假設另建版本，計畫已有成果時更換客群須另建目標計畫。五個驗證階段與五個任務里程碑分開，條件由伺服器計算，後台可調整閾值。已達成階段保留。匿名同階段平均須本人同意、至少五個有效樣本，僅回傳平均。 |
| 對話與任務 | 逐題對話／完整表單切換，關係、客群符合度、原話、損失、金額幣別、決策者及下一步。新紀錄須填符合度，未知／不符合可保存、不能計完成；舊紀錄相容。新佐證自動關聯目前假設，來源權重與比例由伺服器計算；相似痛點可明確使用一次 AI 額度合併。操作卡依計畫／步驟重建，換步只留一個表單，原成果由地圖檢視。 |
| AI 與語音 | 瀏覽器即時語音、貼上逐字稿、四種任務模板的未確認草稿、三種定位版本、依已存資料整理提案／手冊／報告。明確開始／停止，辨識錯誤停止收音並保留文字；草稿須核對來源、套用後另按儲存。逐字稿與佐證選擇依會員／計畫隔離保存。原文引用必須相符，結構錯誤同次扣額度最多補正一次；失敗退回 AI 扣次。回應遺失或已完成但回傳失敗沿用原請求，不重複產出或扣次。 |
| 媒合與圓桌 | 五因子排序與可核對理由：需求互補 30、客群交集 20、公開階段／認證導師 20、活躍 20、至少三筆樣本的回覆率 10；無推測百分比，30 天不活躍排後。認證導師可建立每兩週系列；自動配組只選真實場次，全組階段相差最多一階，席位鎖內與候補遞補時重核，排除封鎖關係。會前 24 小時帶入本週數量、主動同意才向正式組員分享；原始對話與附件保留私密。出席／評分／承諾、兩次缺席釋出同主持系列後續名額；不同主持的系列與冪等鍵隔離。 |
| 報告與回訪 | 四章專業列印、淡浮水印、產生日期、NV 驗證碼與本機產生的 QR。新 AI 市場報告以已核對章節結論行作標題；舊報告保留。分享需本人明確建立 30 天連結，可放進訊息草稿，由本人送出；接受交流沿用原分享權限。來源更新或撤銷後連結失效。聊天中的日期／時間提供記錄對話入口，只預填已接受對方公開公司／名稱。 |
| 通知與訂閱 | Email 加 Google／Apple ICS；會議匯出不含私密會議連結。新會員 Email 類別預設關閉，可選週報、截止前一天／七日未回覆、會前準備與交流通知，分類簽章退訂，GET 不修改偏好。週報依收件人時區週一 09:00 保存下次排程，交易式 outbox 可補送；證據週次及任務日期沿用台北規則。公開電子報另採 72 小時 Email 所有權確認，未確認不寄週報，不自動加入既有會員。重用 15 分鐘 cron、租約、三次重試及 Resend 冪等，寄送前重核同意與權限。 |
| 用詞與資源 | 繁中使用目標客戶／客戶對話，英文使用 conversation，既有會員原文不改寫。三個原有方法影片已核對可開啟，其餘連到已公開指南；延伸學習不重複宣告任務標題。 |

後續確認覆蓋 PDF 的項目：診斷信心百分比留後台；現行價格、會員權益與既有積分規則保留（任務 +30、每日最多兩次），不疊加 PDF 示意優惠、教學／邀請分值或任務 Token。Token 仍為每月 150 加管理員人工加退點，暫無現金加購。圓桌沿用認證導師自建、總人數 4–6（含主持）、既有報名／候補與方案權限。語音採瀏覽器及逐字稿；提醒採 Email／Google／Apple，不新增付費轉寫與 LINE。

驗收已通過：隔離 PostgreSQL 完整測試 520 項、中英文 390／768／1440px 瀏覽器 461 項（新流程 59、既有登入 106、16 步 146、圓桌 91、Token 59），零執行錯誤。涵蓋一次展開地圖、跨會員隔離、舊完成紀錄逐位元保留、版本衝突、失去回應後同請求重送、錯誤與草稿保留、語音拒絕、Email 預設與退訂、假設／來源變動及系列隔離。報告中英文皆實際列印並由 macOS Vision 解碼 QR。lint 零錯誤／14 個既有 warnings；TypeScript 與 build 通過。

正式既有假設 API 實測 HTTP 200／三個假設；23 位原會員業務欄位（排除 updatedAt）指紋一致，自建隱藏 QA 已清理。新增痛點與定位協助在隔離資料庫使用真實供應商產出，逐字引用及三個版本通過，操作區與來源未被自動寫入；扣退次另由隔離回歸驗證。未改正式金鑰；本機 shell／舊 .env 曾指向已無餘額的帳務，驗收改用目前專案設定，正式服務實測正常。

遷移：`prisma/pdf-completion.sql` 純新增 EvidenceWorkspace、RoundtableMatchRequest、NewsletterSubscriber、NewsletterDelivery 四表及五個圓桌欄位；QR 僅以 pnpm 加入 qrcode／型別。`scripts/apply-pdf-completion.mjs` 同一交易鎖定並依原欄位核對全部既有表完整指紋，禁止破壞式 SQL。已在舊版隔離資料庫證明 75 表資料不變；正式已於同一交易套用，75 張既有表（含 23 位會員）的原欄位完整內容指紋一致，耗時 1.825 秒；指紋 13add09de2231a5e3c29ac1ebe222b2644367d773da156c5aa0d6a3a3bbef57d。主程式 81518c9 已推送 main，Vercel Production 成功；正式新功能 59 項核對通過（中英文 390／768／1440px），零瀏覽器錯誤。兩筆真實 AI 收據各成功一次、重送不增加扣次，Token 扣次為零，原始工作區與完成狀態保留；匿名與未認證權限、簽章回呼均核對。正式隱藏 QA 已清除，23 位原會員與方案的業務欄位（排除 updatedAt）指紋一致。手機首頁卡片標題另縮至 20px 並平衡換行，避免繁中孤字。回退程式須保留新增表欄與帳務退款排程，暫停新電子報入口，不刪資料。

未實測真人麥克風辨識準確度與真人信箱收件；驗收使用瀏覽器事件及模擬寄送，未向既有會員寄測試信。

# Omrade 修復與真實交付驗收

供應商修復後，公開 OpenAPI 已回 200，原失敗 ICP 請求沿用相同 Idempotency-Key 回 201（fe7ae219-f46a-4d56-acf0-87b86ec0562b v1）。原本因故障未送出的 QA 搜尋依 24 小時規則失敗，20 Token 已完整退回，沒有重啟或覆寫原帳務；重新驗收使用同一隱藏 QA 會員的新 requestId，沿用已恢復且條件完全相同的 ICP。

第一筆新供應商訂單 ba8fc4bf-9680-4fc7-b9b6-35d28be563d3 真實交付五家，費用 US$0。原查證器只通過四家，已自動退回 20 Token；追查發現鐵鎧資訊官網以 Cloudflare 保護公開 Email，並非缺乏聯絡入口。修正限定官方聯絡頁、標準同站保護連結及合法 Email 格式的辨識，仍只提供官方頁面入口，不輸出推測信箱；HTML 註解、script、data-href、外站連結、損壞標記及僅電話均不算聯絡依據。格式依據為 [Cloudflare 官方說明](https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/)。

重新即時查證已通過五家：核碁（Matranx）、鐵鎧資訊、沐特科技、EasyAPP、Cyberstar Information。分別有兩個公開公司信箱及三個官方聯絡頁；與上次交付的五家公司完全不同，不寄信、不提交表單，也不代表已確認購買意願。第一筆已退款的帳務維持可用 150／預扣 0，免費重核不重新扣款。接續以退款額度完成正常五家／20 Token 結算；第一筆已退的 20 Token 不補扣。

另修正舊 /api/discovery/analyse 公司搜尋入口遺漏 pricingVersion：已確認五家／20 Token 的請求可轉接同一收據，未確認者仍拒絕，requestId、revision、舊十家紀錄與權限保留。供應商錯誤保留實際 HTTP 狀態、固定安全說明及追蹤碼，不回傳原始 SQL／憑證。worker 增加內部會員範圍參數，實測只處理隱藏 QA 本人，不領取其他會員的待處理訂單；正式 cron 不帶此參數並維持原租約、配額及權限。無新套件、無 schema 遷移。

正常收費驗收單 22c2a859-b6d8-498b-a56e-d3796db9a1e1 使用同一 ICP v2，實際走過建立新版本 201、建單 202、正式 worker 搜尋／來源核對／結算。交付五家、本站合格五家、過濾零家，20 Token 只結算一次，QA 餘額為可用 130／預扣 0。這五家與第一筆新交付及 11/2 舊交付都不同。正式中英文手機／桌面再次核對列表、免費重核及收據，未額外呼叫供應商搜尋。

| 本次正常結算交付 | 已核對的官方聯絡來源 |
| --- | --- |
| Perun Inc.（霹隆有限公司） | [公開 Email 來源](https://perun.tw/) |
| 晴天蕃茄資訊有限公司 | [官方詢問表單](https://www.suntomato.com.tw/contact.php) |
| 瞻新資訊有限公司 | [公開 Email 來源](https://anbon.tw/) |
| Arshire | [公開 Email 來源](https://www.arshire.com/) |
| 牛奶創意 Milkidea | [公開 Email 來源](https://www.milkidea.com/jeff) |

本批恢復 Vercel Production OMRADE_ENABLED=true，OMRADE_WORKER_ENABLED=true 保留，隨 main 部署生效。正式設定以 Vercel 與本人 API 的 enabled 值核對，本機關閉值不當成正式狀態。供應商付費仍關閉、月支出上限 US$0；最終用量為本月已交付 15、預留 0、免費剩餘 135、付費累積 0。這次兩筆五家搜尋都僅用免費量，不回退 AI、不發信、不提交聯絡表單。

驗收：完整 pnpm test 504 項、零失敗／skip，TypeScript、build 通過，lint 零錯誤／14 個既有 warnings。中英文／390、768、1440px 既有登入與 Token 165 項、正式新交付 23 項，共 188 項瀏覽器檢查通過，零執行錯誤。正式實測包括五家呈現、免費來源重核、20 Token 一次結算、舊入口與新版入口同收據重送、409 不同內容、匿名收據 401、手機／桌面與平板無水平溢位；沒有繞過導覽或使用強制點擊。

帳本實測為三次預扣、兩次退回、一次結算，餘額等於全部帳本差額加總；QA 的 AI 扣次為 0。原會員完整欄位（排除 updatedAt）的集合指紋與最初基準一致，沒有資料遷移或覆寫。各輪十個本機隔離帳號與資料已清除；正式隱藏 QA 在保存證據並核對啟用後清理，只刪自己建立的會員及關聯資料。原供應商收據保留，不重新下單或變更歷史請求。非機密驗收證據位於現有視覺證據目錄 nova-omrade-live/acceptance.json 及中英文畫面，正式 QA 的帳密／cookie 不納入證據或 Git。

歷史狀態更正：Token 版本交付時曾依較早紀錄聲稱正式搜尋仍關閉、未通過交付，屬文件判讀錯誤。追查時直接核對正式兩個開關皆為 true，11/2 的原成功單仍為五家／US$0；隨後因新建 ICP 確實 HTTP 500 而暫停新建搜尋，保留 worker，等待本次供應商修復。未將歷史五家冒充本次新交付。

# 新 Token 帳本與計費（2026-11-05）

新交流預扣 5 Token，接受後結算並送出本人確認的開場訊息；拒絕、撤回、未接受前封鎖或七日未回覆退回。接受不會自動授權私人分享，已接受後封鎖不退已交付的交流費。舊交流不補扣，舊聊天、草稿及分享權限保留。

新搜尋固定 5 家／20 Token，獨立預扣，五家新公司都核對合格才結算；確定失敗或交付不足退回 20。資料錯誤重核不另扣，原單最多退款一次；正常加入 CRM 不視為交付錯誤。歷史十家公司訂單仍可查看／重送原收據，不補扣。原有每月公司上限與一次 POC 規則保留，重複已交付公司列入新單排除條件。

Token 與 AI 次數、積分及現金帳務分開；有效非免費方案每 UTC 月發放 150，一月一次、餘額保留。每日 UTC 00:00 的 `/api/cron/tokens` 自動發放當月贈額，首次查帳／操作也會補發當月，不補發上線前的月份。符合原有一次 POC 資格者獲一次 20 Token 贈額再按同一預扣流程處理；既有已領 POC 不重發。依本輪確認先不上現金加購，管理員在 `/admin/tokens` 依會員 ID、原因及冪等鍵人工加退點；不能挪用預扣或扣成負數。

新增 TokenWallet／TokenReservation／TokenLedger 三表，帳本只追加。錢包鎖、唯一事件鍵及業務交易確保同一提交只預扣／結算／退款一次；同鍵不同內容回 409。費用由伺服器固定，舊客戶端需重新確認費用，輸入及失敗重試識別保留。會員商機媒合可查可用、預扣及分頁收支；中英文費用文案與已知錯誤完整呈現安全內容、HTTP 狀態及錯誤碼，非預期錯誤保留既有安全追蹤碼。

邀請七日清理與搜尋未送出 24 小時清理在原每分鐘排程執行，即使供應商關閉也會退回已逾期未送出的搜尋。已送出但結果不明保留原單、預扣與固定供應商冪等鍵；未取得收據超過 24 小時停止 POST 重送，已有收據只查原單。`/admin/matchmaking` 可附憑據補回原供應商收據或確認未交付退款，檢查版本／租約並保存對帳歷史；供應商 outcome_unknown 不當作退款證明。

正式以 `node scripts/apply-tokens.mjs --production --apply` 執行純新增交易式遷移；原有 72 張表完整筆數／內容指紋前後一致，未回填會員、方案、AI 次數或完成紀錄。遷移與版本需保留三張新表；開始產生預扣後，回退版本必須保留 Token 結算與逾期清理，先停新收費入口，不可直接回退到無帳本版本。

驗收：隔離資料庫 `pnpm test` 500 項通過、零失敗／skip；TypeScript、build 通過，lint 零錯誤／14 個既有 warnings。中英文 390／768／1440px 既有登入 106、完整 16 步 136、圓桌 91、新 Token 59 項瀏覽器檢查，共 392 項；零瀏覽器執行錯誤，各輪自建十個帳號均已清除。涵蓋失去回應後重送不重扣、接受與逾期競爭、退款後晚到結果、未讀／分享、資料錯誤免費重核、舊收據及跨會員隔離。

當批驗收限制：Token 帳本當時以隔離測試替身驗證，沒有新建正式公司訂單或現金交易；當時對 Omrade 正式開關及交付紀錄的判讀已更正，後續真實驗收與最新啟用狀態見本文件最上節。

## 導師認證與圓桌 P1（2026-11-05）

導師認證採獨立申請與管理員核對，會員自填角色不等於認證，不改原方案、會員卡片、照片隱私或投資人驗證。申請包含公開名稱、簡介、專業、產業、語言及僅本人／管理員可見的 HTTPS 佐證；/admin/mentors 保留申請、核對理由與歷史，不能自審。通過才顯示認證導師標示並可主持；撤銷認證會取消未結案場次，重新送審的簡介不公開到舊場次。

認證導師可自建主題、交流目的、適合的 16 步、產業、語言、時間、時區、會議連結、4–6 人總名額（含主持）及自動確認／導師審核的圓桌。創辦人報名沿用現有有效商機媒合權益，不新增 Token 或訂閱收費。名額採資料庫鎖定，主持佔一席；已核准候補依申請時間及 ID 遞補，未核准者不自動遞補，遞補前重新檢查權益、角色及封鎖關係。報名截止為開始時間，之後不遞補；尚未入選會明示截止。已有報名後不直接更改主題、時間或名額，需取消並另建；會議連結可更新。取消／拒絕保留理由與紀錄。

首頁顯示真實近期場次，圓桌分頁可依步驟／產業／語言篩選，另有我的報名／主持紀錄；隱藏時中止載入。建立後定位場次管理，提供不含私密會議連結的報名網址。公開 /roundtables/[id] 在登入、註冊或既有 OAuth 回站後接續指定場次；回站白名單只允許本站指定路徑，拒絕外站、額外 query 與跨語系路徑。已有名額的會員及主持才能看到會議連結，候補或陌生會員看不到名單與個別問題。會員主動同意同組分享顯示名稱與會後承諾，私密訪談與付款附件不分享。

會議結束後主持確認正式成員的出席及可衡量承諾，交易內一次建立各自個人週曆／今日任務承諾；未出席不建立待辦，重送不重複。保存報名時的計畫與步驟來源，原 16 步、舊計畫及完成紀錄不改，完成附加承諾不跳關或發任務積分。到期會員仍可查看、完成及重新開啟本人承諾，週曆改期／移除不刪除原承諾。主持刪帳保留其他成員的場次與承諾，未結案場次顯示取消並停止遞補；封鎖後停止新增交流及代寫新承諾。

名額、審核、取消及會後承諾沿用站內通知，不自動寄信。表單草稿依會員／場次隔離，409 比較最新狀態仍保留輸入；讀取 503 顯示安全錯誤、HTTP 狀態、代碼及追蹤碼，可重試。請求序號防止舊回應覆蓋新結果，載入期間鎖定寫入；權益判定共用交易連線，避免持鎖再取連線。時間以 UTC 保存、依瀏覽器時區顯示。結案草稿會與最新正式名單合併，保留有效的已填內容；建立結果不明時可核對主持紀錄，再明確開始另一場草稿。

正式已套用 prisma/roundtables.sql，只新增 MentorCertification、Roundtable、RoundtableRegistration 三表及索引／外鍵；既有 69 張表列數及全部欄位內容指紋在同一交易內完全一致，未回填、覆寫或重設會員資料，未使用 accept-data-loss。scripts/apply-roundtables.mjs 預設只核對，--production 選正式 DATABASE_URL，--apply 才執行；批次 share lock／指紋查詢縮短持鎖時間，正式套用約 1.8 秒，重跑確認已安裝且不重建。指紋與結果在 /private/tmp/nova-roundtables-migration-production.json 及 production-verify.json。回退程式時保留新增表及其資料，不做反向刪表；原 16 步 v2 寫入防護仍需保留。

驗收：完整 pnpm test 485 項通過、零 skip；TypeScript、pnpm build 通過，lint 零錯誤／14 個既有 warnings。P1 中英文 390／768／1440px 共 91 項瀏覽器檢查通過，包含真實登入回到報名場次、認證申請／審核、兩種報名模式、並行 API 搶位、候補遞補、409 草稿重試、503 錯誤、出席結案、承諾完成及公開認證標示。另重跑既有英文 106 項與 16 步 136 項，共 333 項、零瀏覽器執行錯誤；三輪各十個合成帳號與關聯資料、兩場 P1 場次全數清理，不保存帳密或 session。原計畫完成紀錄逐筆核對不變。結案失敗完整回滾、冪等、自審拒絕、資格／封鎖失效、刪帳保留他人成果另由真實 PostgreSQL 測試覆蓋。

重跑 pnpm test:roundtables／test:english／test:flow，沿用下節 loopback QA DB 與 NODE_PATH；同一 QA 庫串行執行，先 build。證據在 /private/tmp/nova-roundtables-browser/、nova-roundtables-legacy/、nova-roundtables-flow/，紀錄在 /private/tmp/nova-roundtables-*.log。只對自建 QA 場次調整測試時鐘，產品沒有時間或順序跳過開關；未進行真人視訊會議、真機 Safari、真實 Google OAuth、付費 AI、寄信或金流操作。無新增套件。

16 步回歸另修正確認連結切換：選下一位受訪者或重建時清除舊連結，載入期間鎖定複製；逐位驗收專屬連結與伺服器回覆數，不以固定延遲猜測完成。既有投資人邀請回站與原會員權限繼續通過回歸。

## 今日任務完整 5 個里程碑／16 步（2026-11-05）

新建付費 Action Plan 與新目標採 v2：確認目標客戶 4 步、驗證付費意願 3 步、可複製開發流程 3 步、穩定付費客戶 3 步、擴大營收 3 步。一次建立完整 16 步，一次只開目前一步；完成里程碑最後一步即自動解鎖下一個。既有計畫保留原流程與完成狀態，建立新計畫時封存原版本，不回填、不重編、不重設舊紀錄。版本存於既有 ActionItem 的伺服器 clientKey／JSON，沒有改表或正式資料遷移。三家訪談試用維持原權限，系統診斷階段與五個行動里程碑分開。

四種模板為對話、整理、聯絡、文件。10 位不同對象的對話、5 位受訪者定位確認、4–6 項條件及佐證、全部分級與至少 3 位 A 級、3 份提案、審核通過的付款／簽約、價格範圍條件、連續 4 週每週 20 家／至少 12 次對話、2 個管道、開發手冊、5 家付款、5 家使用回顧、分幣別財務、季度目標與每週量、第二市場及四章報告，均由伺服器依已存紀錄判定。低於 3 份佐證的評分條件只作觀察，不能灌高分數；日期不得在未來，重複對象／公司不重複計數。預設一年規劃，新目標至少留 35 天；四週以台北時間週一至週日計算，每週達標即可，不額外等待週日。第二市場付款須在該步開啟後發生。

定位、條件、A 級名單、提案與成交條件承接至下一步；手冊及報告初稿依真實已存資料整理，不另呼叫 AI 自由生成任務。使用者逐項確認或修改，完成時另存伺服器成果與來源快照。財務依幣別分開，續約須有不同日期的再次付款；現金取得成本只使用會員填寫的行銷支出，不虛構時間／Token 成本。05-1 依客單價與轉換率反推週量，調整率明示為假設；完成後冪等建立 13 週待辦，於今日任務的收合週曆查看。目標編輯只調整文字與未完成里程碑日期；更換客群或驗證方向應建立新計畫，保留原成果。

所有寫入鎖定本人目前計畫並檢查 revision。只有已儲存且達標才能確認完成，付款證明步驟直接使用已審核證據，不要求空白儲存。舊版新增／編輯／刪除、手填週記數量與重新排序不能繞過新版順序；每次完成重新核對前置成果。草稿依會員、計畫、步驟分開暫存，409 保留輸入並比較最新成果。行動地圖在內容最下方，初次目標／每個里程碑各展開一次；完成紀錄唯讀，鎖定步驟只顯示標題及完成標準。公司搜尋沿用實際額度與收費，搜尋及週曆展開才載入，不標示尚未實作的新 Token 價格；既有任務積分與 AI 權益維持原規則。

付款附件沿用獨立 Private Blob，會員送入的 review 欄位一律拒絕。管理員由 /admin/task-evidence 核對附件、公司、金額與日期，不能審核自己的證據；核准前再次驗證檔案，保留審核理由、版本與歷史，待審或拒絕不計完成。撤銷證據保留歷史完成，但阻止未來完成與報告分享。定位確認連結由會員複製給受訪者，不自動寄信；30 天有效，每次改文更換版本，改回舊文也不恢復舊連結，舊回覆保留且不計入新版。報告含 NV 識別碼與四章已確認成果，預設私密，完成 16 步後可主動建立 30 天分享並撤銷；成果或證據更新使舊連結失效。原始對話與付款附件不自動加入報告。文件可預覽及透過瀏覽器列印另存 PDF。

驗收：隔離 localhost PostgreSQL 的完整 pnpm test 470 項通過、零 skip。新版繁中／英文 390／768／1440px 共 116 項瀏覽器檢查通過、零執行錯誤，涵蓋四種模板、實際儲存／完成、五位外部連結回覆、409 延遲重試、行動地圖、歷史切換、管理員權限、補正及會員更新審核結果；十個合成帳號與其關聯資料全部清理。13 週待辦、全部 16 步、重送冪等、交易回滾、證據失效與分享撤銷另由真實資料庫交易測試覆蓋。付款檔案通過情境以隔離的檔案驗證替身測試；瀏覽器實測缺少私密儲存時回 503 且不能核准，以及真實拒絕 API。不用假的附件審核冒充正式收款。正式既有 Private Blob 入口唯讀核對為匿名 401，沒有建立附件或變更設定。

歷史畫面顯示原目標與實際步數，回到目前計畫保留已存進度。首頁使用同一套即時有效數量；全部完成直達報告，前置證據失效直達補正。報告預覽標示草稿或完成日期快照，原生列印已產生並目視核對四頁 A4 PDF。版本衝突比較最新成果時鎖定儲存，刻意延遲 GET 驗證未載入新 revision 前不能重送；過時回應不覆蓋新畫面。對外錯誤顯示安全內容與 HTTP 狀態，保留草稿。

重跑方式：沿用下節 loopback QA DB 與 NODE_PATH 設定，先 pnpm build，再 pnpm test:flow；pnpm test:english 保留舊版完整回歸。同一 QA 庫串行跑資料庫與瀏覽器測試。新版證據位於 /private/tmp/nova-flow-final/，紀錄位於 /private/tmp/nova-flow-*.log；腳本停用真實 AI、寄信、搜尋、金流與 Private Blob 憑證。舊版英文另 106 項通過、零瀏覽器執行錯誤，其十個合成帳號亦全數清理，證據在 /private/tmp/nova-flow-legacy/。TypeScript 與 build 通過，lint 零錯誤／14 個既有 warnings。正式發布由 main 推送觸發部署，不需資料遷移。

本輪不新增套件、不改 schema、不回填正式會員資料。未產生 v2 計畫前可回退原程式；已有 v2 紀錄後，修復或回退版本必須保留 v2 辨識與舊 API 寫入防護，避免舊程式覆寫新版工作區。當時導師圓桌留待後批，P1 完成內容見最上節；新 Token 帳本仍另批處理。

## 英文登入與跨裝置驗收（2026-11-05）

已確認上一輪英文循環源自驗收伺服器綁定 127.0.0.1、請求卻使用 localhost：預設英文的內部 /en rewrite 被當成跨主機請求，再被導回無前綴網址。將啟動主機與驗收網址統一為 localhost，同一份程式的 /login 恢復 HTTP 200，舊 /en/login 正常轉一次後收斂；正式英文網址繼續維持無 /en 前綴。沒有修改 middleware、canonical 或登入權限規則。

新增 pnpm test:english 可重跑的瀏覽器驗收，使用專案現有 Prisma／PostgreSQL adapter 與已安裝的 Playwright。先提供 ROLL_REWARDS_TEST_DATABASE_URL，僅接受 localhost／127.0.0.1／::1 的 roll_rewards_qa 開頭資料庫；Playwright 不在本專案時，以 NODE_PATH 指向既有瀏覽器 runtime 的 node_modules。先以相同 QA 資料庫、ROLL_LOCAL_POSTGRES=true 執行 pnpm build，再執行 pnpm test:english；pnpm test:english dev 檢查開發模式的轉址。腳本建立與清理自己的合成帳號、計畫及對話，禁止連正式資料庫，且停用付費 AI、Email、外部搜尋與付款憑證。非機密結果與畫面輸出至臨時目錄，可用 NOVA_QA_OUTPUT_DIR 指定位置；不保存密碼或 session。

跨裝置畫面審查另修正行動地圖只有一個里程碑時的英文單複數；商機媒合四欄分頁改為 lg 以上才展開，避免 768px 受側欄擠壓而將 Roundtables 單字拆行，手機／平板維持兩欄。首頁不同狀態的主要按鈕實際點擊至對應頁面，新增真實未讀數／已讀、接受／拒絕邀請、私人分享／撤銷、封鎖及分頁鍵盤驗收。已核對正式模式的英文／繁中登入、舊 /en 參數保留及未登入保護。

驗收完成：英文 Chromium 390／768／1440px 共 106 項通過、零瀏覽器執行錯誤，手機及桌面以真實登入表單開始，實際保存／完成任務、產生 409 版本衝突並保留輸入後重試；AI 分析 502 與訊息送出 503 使用瀏覽器攔截驗證完整安全錯誤及重送。另驗證七種帳號狀態、首頁主要入口、四分頁、舊網址與 connection、草稿、隱藏面板停止輪詢、未讀及私人分享、一次展開、鍵盤焦點與 44px 分頁高度。開發模式四項登入轉址檢查亦通過；腳本入口已實測拒絕非本機與非 QA 庫名稱。完整 pnpm test 458 項通過、零 skip，TypeScript、pnpm build 通過；pnpm lint 零錯誤／14 個既有 warnings。證據位於 /private/tmp/nova-english-fix/，本輪十個合成帳號及其關聯資料全部清理，未修改正式資料庫。未驗收真機 Safari、正式付費 AI、寄信或真實扣款。

## NOVA 活動版登入後改版（2026-11-05）

Dashboard 改為「目標與真實進度 → 單一優先行動 → 最多三位真實推薦 → 圓桌籌備／訊息入口」，近期活動收合；移除並列的日曆、顧問及投資人招募卡片。不同帳號狀態分別前往五題起步、目前任務、前置條件、成果確認或原方案入口；到期不揭露付費任務。會員頁首 PDF／聊天／通知按鈕移除，相關入口集中於商機媒合。

商機媒合為推薦給你、所有會員、圓桌會議、訊息四分頁，保留身分／國家／產業篩選及卡片隱私。新分頁參數為 recommendations／all／roundtables／messages；members／sharing 轉址至對應分頁，原 messages 網址保留 connection，prospects 轉至今日任務的公司搜尋。聊天嵌入後保留邀請回覆、私人分享、封鎖與草稿，未讀數來自實際訊息；隱藏訊息面板停止輪詢。圓桌先顯示籌備中及每場 4–6 人，沒有虛構場次或報名按鈕。

今日任務只展開目前一步，完成標準明示；沿用已儲存工作區及伺服器驗證，未達標時鎖定完成。行動地圖整合後續任務與里程碑，顯示現有計畫的實際步驟數，預設收合；新目標及里程碑完成各自展開一次，紀錄依會員、計畫與事件隔離。歷史紀錄與原完成狀態保留，錯誤保留 HTTP 狀態、錯誤碼、追蹤碼及重試。會員畫面不顯示診斷信心百分比，原後端分數不改。

本批不變更 Prisma schema、不執行正式資料遷移、不新增套件；AI 次數與原會員權益維持既有規則。這個首批當時未包含完整 5 里程碑／16 步，後續實作與驗收見本文件最上方；導師認證、自建圓桌、報名候補、會後承諾與新 Token 扣退帳本仍另批處理。公開產品頁及優惠價格不在本批。

驗收：獨立 localhost QA 資料庫完整測試 458 項通過、零 skip，TypeScript 與 pnpm build 通過；pnpm lint 零錯誤／14 個既有 warnings。繁中 390／768／1440px 驗證首頁、任務與四分頁，七種帳號狀態、舊網址、聊天草稿、有效儲存後解鎖、真實任務完成、完整錯誤明細、里程碑一次展開等 64 項瀏覽器檢查通過，瀏覽器執行錯誤為零；AI 失敗畫面以瀏覽器攔截回應驗證，未呼叫付費 AI、寄信或扣款。當時英文 localhost 的轉址循環已在本次追出驗收主機名稱不一致的根因，修正與後續英文驗收見本 README「英文登入與跨裝置驗收」；既有正式中英文登入頁已核對皆為 HTTP 200。非機密驗收摘要在 /private/tmp/nova-activity-release/；畫面位於既有視覺證據目錄，測試帳號與暫存登入資料驗收後清理。另以元件渲染回歸核對中英文首頁主要行動與語系路徑。

## 官網語系切換修復（2026-11-04）

正式 /product 的中文按鈕可重現停在原英文網址；共用 LanguageSwitch 把預設英文與 /zh-tw 前綴規則寫反，與後台新文案內容無關。修復沿用 pathForLocale，共用於 NOVA 產品導覽與主官網選單，保留當前 query 與錨點。英文採 /product，中文採 /zh-tw/product，舊 /en 前綴先移除；按鈕明確 type=button，點擊區至少 44px。不修改或回填 CMS 翻譯、會員、方案或資料庫。

驗收：先以回歸測試重現英文頁按中文仍導回 /product，再修正至所有語系路徑案例通過；`pnpm test` 442 項通過、零 skip，`pnpm lint` 零錯誤／14 個既有 warnings，`pnpm build` 通過。正式中文頁已直接核對能讀取 CMS 更新後的內容。發布後需重新整理原本已開啟的分頁，載入更新的共用按鈕。

## 下一步五題個人化（2026-11-04）

新增五題固定單選：付費客戶數、深入訪談人數、獲客管道、每週時間與 30 天目標。數量與時間選項消除重疊；新五題使用穩定代碼驗證，原開場三題仍保留為獨立回答，不以五題內容冒充或覆寫。既有計畫與訪談不自動重建、完成紀錄與方案權益不因自填數字變更。

Schema 差異僅 ActionPlan.personalization nullable JSON；試用沿用 DiscoveryJourney.setup JSON 的可選欄位，舊三題紀錄繼續相容。新問卷的任務由固定規則組合，六位以上付費客戶優先銷售、尚無客戶及訪談者先三家訪談、其他情況從既有訪談跟進；管道、時間及目標共同影響任務。自填人數不計有效訪談、不發積分，也不授權功能。GET /api/action-plans/diagnose 僅讀取本人已存三題與最近個人化選項；POST diagnose / generate 支援新五題，同時保留舊三題接口。新五題使用既有一次診斷服務，後續任務採固定可驗收規則，不額外呼叫 AI 生成任務。付費計畫保留原每日成功生成上限與交易版本鎖；試用確認仍只建立起步建議，不建立付費 ActionPlan。表單為五組原生 radio，支援鍵盤、雙語及至少 44px 點擊區；原開場回答收進唯讀區，缺失時明示。恢復草稿、錯誤重試、多分頁版本衝突及生成結果查詢沿用既有機制。少於三小時的任務間隔為一週，Next Steps 顯示本週單一重點；不封鎖使用者自行查看後續任務。新試用的非訪談方向先顯示起步建議與方案入口，訪談工作區改為選擇性入口，原訪談數與資料保留；不把已有六位客戶的人強迫送入三家訪談。新付費訪談任務以三家公司為目標、自動使用有效紀錄計數，起始進度為零。已審核 Prisma schema diff 僅新增一個 nullable JSONB 欄位；以 prisma/next-steps-personalization.sql 的 ADD COLUMN IF NOT EXISTS 分別套用隔離 QA，沒有 db push、reset 或資料更新。新增 1,280 組答案 × 雙語任務驗證及新舊試用／快取／回答復原測試。同步調整舊三題表單的互動測試，確認只編輯五題、失敗保留原開場回答、明確確認才建檔，付費模板生成不再呼叫第二次 AI，權限與版本鎖仍先驗證。後續 Roadmap 建立新目標會保存原三題與五題快照，生成下一階段時一起提供；原已完成任務保留在歷史計畫。新推薦搜尋入口交由既有 ProspectSearch 伺服器資格判斷，移除付費工作區前端一律要求三家訪談的額外阻擋；一般試用 POC 仍須實際完成三家，月額度與免費供應商上限保持原規則。空訪談分析區收合為選看，避免銷售分流仍被視為強制訪談。模板文案同步核對既有工作區分類，分析買方與寄出報價不誤當成收款任務；要求付費承諾的步驟則在中英文都走既有成交證據驗證。新增雙語五組原生 radio 渲染、零訪談付費搜尋入口與下一階段沿用問答的回歸測試；本人回答 GET 使用 private, no-store。中文手機 390px、桌面 1440px 已用三個隔離帳號實際走過五題、診斷、明確確認與模板建檔；radio 點擊區至少 57px，原開場回答唯讀恢復。新手仍從零筆實際訪談開始，有六位以上客戶者先看銷售方向，既有付費帳號原完成任務在歷史版本保留。瀏覽器驗收以 loopback Anthropic 替身回傳結構化診斷，沒有呼叫正式付費 AI、Omrade 或寄信。另以供應商請求 mock 驗證開場三題加五題共八份回答完整傳入單次診斷，不產生額外開場追問。

驗收完成：完整 `pnpm test` 441 項通過、零 skip；`pnpm lint` 零錯誤／14 個既有 warnings，TypeScript 與 `pnpm build` 通過。正式資料庫已執行經審核的新增 nullable 欄位 SQL；操作前後 User、ActionPlan（排除新增欄）、ActionItem、MeetingNote 的資料指紋完全一致。三個本輪隔離 QA 帳號與臨時帳密已清理，本機診斷替身及 QA 伺服器已停止。既有計畫不自動改寫，使用者主動重新生成時另建版本並保留原歷史。

## Matchmaking 權益與手機錯誤畫面（2026-11-03）

會員交流先確認既有 `/api/network/features`，再載入會員清單；沒有瀏覽權益時直接顯示方案與試用狀態入口、重新確認權益及既有聊天入口，不再先顯示搜尋／分頁後回 HTTP 403。卡片編輯、接受邀請、既有聊天與「找新公司」的獨立資格保留。權益查詢或實際清單失敗仍完整顯示安全錯誤並可重試，失敗時清除舊清單，不顯示失效分頁。

回歸覆蓋權益確認前不請求清單、一般試用不發生失敗搜尋、完整試用／NOVA 可瀏覽、到期及三家訪談試用仍維持原限制、雙語入口及安全錯誤保留。

本輪不放寬伺服器授權、不修改會員方案或試用日期。正式環境已核對 MEMBER_NETWORK_ENABLED=true，未設 BILLING_REQUIRE_EXPLICIT_ENTITLEMENT。全站 22 個帳號唯讀核對：16 個可瀏覽、6 個依三家訪談試用政策受限；沒有有效完整試用、有效 NOVA 或有效既有授權被誤擋。Vivian 與超級客戶端帳號仍具會員瀏覽權；Jamie 原完整試用已於台北 11/1 23:29 到期，歷史授權不會繞過期限。截圖未包含登入帳號，不能單憑 403 判定為誤擋。

驗收：完整 pnpm test 431 項通過、零 skip；pnpm lint 零錯誤／14 個既有 warnings，pnpm build 與 TypeScript 通過。獨立 loopback PostgreSQL 帳號於 390px 實際登入驗收，受限時無搜尋、無紅色錯誤、無分頁及水平溢位；同帳號在 QA 庫改為有效完整試用後，按「重新確認權益」立即可搜尋，1440px 亦無溢位。雙語及權益查詢失敗由回歸測試覆蓋。只清理本輪 QA 帳號，未呼叫 AI、Omrade 或寄信。

## Project Ark 外部連結（2026-11-01）

合作方式 Approach 頁「BEYOND ADVICE / A place to land.」的 Project Ark／Partner workshops 卡片整張連到 https://projectark.tw/，中英文共用，Logo、標題與說明皆可點擊。以新分頁開啟並設定 noopener noreferrer，標題加外部連結箭頭、鍵盤焦點採酒紅色外框。沿用現有 Logo、CMS 圖片與文案；NOVA 仍連目前語系的 /product，day1 維持原狀。不使用 iframe、不載入第三方腳本、不寫入資料庫。

驗收：`tests/rollon-cms.test.ts` 8 項通過，包含雙語整卡連結、Logo 與標題、沒有巢狀連結及 NOVA 語系；修改檔案 ESLint、`git diff --check`、完整 `pnpm build` 通過。瀏覽器檢查雙語 390／768／1440px 無水平溢位、各有一個 Project Ark 外連，target／rel 正確；Shift+Tab 可聚焦整卡，實際為 3px 酒紅色外框、4px offset。未重跑完整測試套件，未提交第三方表單。依既有正式發布授權推送 main 並驗證正式頁面。

## 11 月首期優惠碼（2026-11-01）

付款實測已完成：使用既有 Sandbox 虛擬買方，從會員登入、原 subscribe 入口、PayPal 核准到返回頁，四筆首期均在真正的 Sandbox transactions API 查到唯一 COMPLETED 交易，分別為 SPARK 月繳 USD19.60、SPARK 年繳 USD187.20、NOVA 月繳 USD59.60、NOVA 年繳 USD667.20。PayPal 買方展開明細均明列只一期優惠、之後 USD49／468／149／1668；實際 subscription 的優惠週期 cycles_completed=1，下一個為 REGULAR，月繳下次日期為 2026/12/1、年繳為 2027/11/1。這些是 Sandbox 虛擬收款，沒有正式扣款；原價續期已核對授權條款及排程，未等待實際一個月／一年續扣。

完整回站、開通及對帳：四種付款各自顯示正確 SPARK／NOVA，實際 GET /api/ai-usage 各有原方案 150 次額度（不呼叫 AI）；重複 confirm 保持 ACTIVE，同一訂閱只有一份已領優惠，付款重送回 coupon_used／409。真實 ACTIVATED 與 PAYMENT.SALE.COMPLETED 通知均由隔離的公開 webhook 路徑接收、經 PayPal 驗章後回 200；原簽章付款通知重送仍回 200，竄改內容回 401。沒有使用示意事件冒充收款或把 APPROVED 當成收款成功。

付款驗收修復兩項問題：BillingReturn 在 confirm 確認 ACTIVE 後呼叫 router.refresh，刷新 Dashboard layout 的原 Free 標籤及權限，pending／錯誤／缺 ID／已卸載不刷新。collectPayments 依本人已領用且同 PayPal 訂閱及 plan 的凍結優惠帳本，僅第一筆已收款／退款紀錄採首期金額，後續嚴格採原價；交易依時間及 ID 排序，不相信陣列順序。重複折扣續扣、錯幣別或不符 plan 仍需核對，退款保留原首筆、不讓後續付款重領推薦獎勵。四筆真正 Sandbox 折扣款也各通過 collectPayments 的 completed 核對。

清理已完成：四筆 Sandbox 測試訂閱取消並 GET 確認 CANCELLED，取消後仍回 coupon_used／409、不恢復優惠資格；只刪本輪四個 loopback QA 帳號及對應測試事件，沒有移除既有 Sandbox 買方或商戶。臨時 webhook、只接簽章通知的 Cloudflare 通道及本機伺服器已停止；既有 webhook、正式會員、試用、方案、AI 用量及付款不改。只保留無憑證的測試摘要及畫面至既有視覺證據目錄 nova60-sandbox-payment-proof.json／nova60-sandbox-*-terms.png；帳密、session 與簽章原文暫存已清除。

回歸驗收：串行執行完整 pnpm test 416 項通過、零 skip；優惠與既有權益專項二十項（含子測試），含 ACTIVE 才刷新及四種折扣／續期／退款核對。TypeScript、pnpm build 通過，pnpm lint 零錯誤／十四個既有 warnings。同一 QA DB 不同時執行第二份整合套件，避免全表計數及交易重試互相干擾；測試維持既有固定十月時鐘與跨 VM 資料比對。正式伺服器亦已重新向 live PayPal 核對四組首期／原價週期，全數一致。

正式已啟用 NOVA60：2026/11/1 00:00 至 2026/12/1 00:00（台北時間，結束不含）有效；SPARK／NOVA 月繳與年繳首期 60% OFF，之後原價自動續訂。每帳號限一次已啟用的新購優惠訂閱，不套用既有續扣、換方案、創始年費或 AI 加購。月繳首月 USD19.60／59.60，後續 USD49／149；年繳首年一次 USD187.20／667.20，後續每年 USD468／1668。權益／AI 配額維持原方案，不把 PayPal 付費 TRIAL 當平台試用。

Account and plan／Billing 共用折扣碼套用、移除及報價；切換週期或修改碼需重新驗證。未驗證或無效碼阻擋付款，不會靜默按原價建立訂閱。年繳明示首年總額及次年原價。中英文正式隔離帳號已核對月繳／年繳價格、原價續訂、移除恢復原價與 390px 無水平溢位；正式沒有建立訂閱或扣款。驗收帳號僅有待補卡片，沒有公開公司或寄信，驗收後清除本人測試資料。

POST /api/billing/coupon 只接受 code／interval，POST /api/billing/subscribe 擴充 couponCode；不接受客戶端指定價格。保留會員權限、來源防護、限流與安全錯誤，專屬 rollon／創始／不適用的 beta 權益避免重複購買。付款前實際 GET PayPal 計畫，核對同 Product、首期／原價週期、幣別、零設定費及稅；任何不符停止付款。APPROVAL_PENDING 不消耗優惠，ACTIVE 首次確認後記錄已用；之後取消不恢復資格。

新增 BillingCouponCheckout 帳本及 prisma/november-coupon.sql：唯一 requestId／遠端訂閱、凍結請求與報價、處理租約及領用時間。會員交易鎖確保多分頁只建立一筆優惠；外部請求不放在長交易。未知結果使用原 PayPal 冪等鍵與完整內容重試，資料庫存檔失敗一併回滾；超過二十四小時仍無法確認時停止重送、保留帳本並要求客服對帳，避免供應商忘記冪等收據後重複建單。不同方案的待核准付款須選回原方案繼續，或等 PayPal 明確取消／到期後另建；不自行取消會員付款。優惠期限以初次保存付款請求時間判斷，已保存的請求可安全接續。

BILLING_NOVA60_ENABLED 預設關閉，正式已設定 true；四個正式優惠計畫以 PAYPAL_PLAN_ID_NOVA60_PRO_MONTHLY_USD、PAYPAL_PLAN_ID_NOVA60_PRO_YEARLY_USD、PAYPAL_PLAN_ID_NOVA60_BUSINESS_MONTHLY_USD、PAYPAL_PLAN_ID_NOVA60_BUSINESS_YEARLY_USD 配置。活動截止後仍須保留這些 ID 供續費對帳；關閉開關停止新的優惠付款，不刪帳本或既有方案。原價四個 PayPal plan 及既有訂閱不修改。

全站設定新增固定 NOVA60 區塊；GET／POST /api/admin/billing/coupon 在正式伺服器內使用 live 金鑰建立／核對四個獨立方案，不取回敏感金鑰、不建立會員訂閱或扣款。四種實際價格／週期已逐一通過 PayPal GET 核對。非敏感 plan ID 按 live／sandbox 分開保存在 Setting，並行準備不覆寫其他方案；Production 環境只設定 live ID。本機 scripts/paypal-coupon-setup.ts 預設 dry-run，pnpm exec tsx scripts/paypal-coupon-setup.ts --apply 才建立／核對並逐筆保存 .env.local，不能混用 sandbox ID。

schema 差異只新增帳本、索引與新表外鍵，已套用兩個 loopback QA DB 及正式；正式交易內鎖定並比對原 User 21 筆、Subscription 3 筆全部欄位指紋相同。禁止 reset／accept-data-loss。完整 pnpm test 413 項通過、零 skip，原版優惠及既有權益專項涵蓋十八項（含子測試）、並行、原請求重試、失敗回滾、舊請求停止重送、價格／週期／幣別／稅／設定費不符、權限與來源防護、用過取消不重領。TypeScript、pnpm build 通過，pnpm lint 零錯誤／十四個既有 warnings。既有 Billing 測試補 useRef fixture，推薦獎勵測試固定十月二十日時鐘，正式推薦規則不改。

當時本機驗收使用繁中路由；英文轉址循環已於 2026-11-05 追查為驗收綁定主機與網址不一致，修復與英文補驗見本 README「英文登入與跨裝置驗收」。正式首期實際收款及未來自然續扣未使用真實金額驗收。

## 改版示意第三版（2026-10-31）

導覽空白修復：正式 Chrome 已重現 Next Steps 第三步，底下進度區文字仍在 DOM，但原生 dialog 重複套用 .nova-theme，其未分層的 background:var(--color-light) 蓋過 Tailwind utilities 層的 bg-transparent，導致整頁遮成白底、聚光區空白。移除 dialog 重複的主題 class，沿用 Dashboard 祖先已提供的 NOVA 色票；原生模態、焦點限制、略過／重開與帳號導覽狀態均保留。不修改計畫、進度、積分、方案、資料庫或 Omrade 設定。驗收須確認實際 computed background 透明，聚光區能看見原任務／進度文字，並走完四步、鍵盤略過與手機／桌面。

本機隔離帳號已驗證四步、上／下一步及 390px 手機透明度，與修正前正式站 computed rgb(250,250,250) 的失敗基準比較，修正後為 rgba(0,0,0,0)，提示框全在視窗內。並修正完成／略過時對仍 disabled 的入口立即 focus 無效：改於 dialog close 後下一影格恢復焦點，待儲存狀態解除再回到操作導覽；Escape 仍先保存獨立導覽狀態，不影響任務。

導覽修復驗收：400 項 pnpm test 通過、零 skip；全量 lint 零錯誤／14 個既有 warnings，修改後元件 lint 無警告，pnpm build 通過。瀏覽器驗收包含四步切換、完成、重開、Escape 略過、重載不強迫重開及焦點回到操作導覽；1512px 桌面與 390px 手機無提示框越界。獨立本機 QA 帳號、密碼暫存與測試服務已清理。正式只發佈前端修復，不遷移資料或改會員權益；英文正式站原本第三步會於部署後原畫面重載確認。

本次發布只包含下述改版；同工作區其他尚未提交的文案精簡檔案保留，不一起提交。

Matchmaking 新增會員／新公司／投資人分享三頁籤；舊 investors 管理入口保留 checkInId 並轉向分享頁籤，公開 Portal 與同意機制不改。卡片編輯獨立於 /dashboard/matchmaking/me/edit，公司欄位在同一交易檢查 sourceVersion 後更新、沿用首次完善資料積分，成功後刷新側欄餘額。推薦依需求／角色、產業、市場的固定權重 4／2／1，再按最近活動及卡片 ID 排序，公開投影後才篩選與分頁，排除本人及封鎖。新增 GET/PATCH /api/network/viewer-privacy、GET /api/network/visitors/members；具名清單只回公開卡片、公開後瀏覽時間及游標，沒有訪客 User ID／Email。GET/PATCH /api/account/next-steps-tour 保存獨立版本、步驟與略過狀態，不改任務。會員共用錯誤補齊 code，400／401／409 與未知錯誤皆不輸出憑證。

Next Steps 已將優先任務提到工作區上方，既有公司跟進在新名單之前，後續任務與里程碑確認保留；所有可做任務完成後，將成果確認／產生下一階段移到目前這一步，不把尚未解鎖的任務當作優先任務；探索會員已有計畫時不再重複鋪設探索表單。沒有計畫時仍可從收合區建立下一步計畫／路線圖。學習資源收合，原連結保留。側欄移除 Insights／Mindset／獨立投資人入口，Profile 保留 Saved ICP。GET /api/notes 沿用會員讀取限流與安全錯誤碼，僅回本人完整歷史，由同頁抽屜讀取，不自動關聯或補算。新導覽四步、可略過／重開、帳號保存，真實目標與積分規則，不改既有 getting-started 狀態。

正式新增五個欄位已完成：User 21 筆、OnboardingProfile 20 筆、MatchmakingProfile 21 筆、MemberVisit 1 筆，交易內比對所有原有欄位資料指紋相同；沒有覆寫會員或回填訪客身份。可見頁面停留滿兩秒才記瀏覽，背景分頁取消排程，不將預取計入。

本機已建隔離 PostgreSQL roll_rewards_qa_redesign_20261031，schema 差異僅五個 nullable 欄位；未更動正式會員。具名瀏覽／匿名週去重、撤回與重新同意、封鎖／隱藏、公司版本衝突與並行儲存、獎勵防重、推薦公開投影及導覽獨立狀態已有交易測試。手機實測第三家有效訪談後，進度由 6.6% 上升至 10%，同頁跟進新增公司，五家搜尋入口解鎖但仍顯示服務停用、沒有呼叫供應商；修正既有小數浮點向下取整造成的 9.9% 顯示。手機驗收修正三頁籤最小寬度造成的橫向溢出；照片上傳後保留原公司 sourceVersion，偵測上傳期間其他分頁修改，避免靜默提高版本後覆寫舊草稿。桌面已以隔離帳號走完導覽、清單／照片切換及聊天待接受；不寄外部郵件。完整 pnpm test 397 項通過、零 skip，包含背景分頁計時回歸。pnpm lint 零錯誤、14 個既有 warnings；TypeScript 與 pnpm build 通過。已驗收 390／768／1440px 與中英文、普通三家試用及 NOVA；未新增真實 Omrade 訂單。

本批新增 nullable 的 User.viewerPrivacy／nextStepsTour、MatchmakingProfile.displayName、MemberVisit.identityConsentAt／identifiedAt；純新增 SQL：prisma/matchmaking-redesign.sql。歷史訪客不回填身份。公開身份預設關閉，撤回即停止具名讀取；同週匿名後再同意須實際重訪才揭露，計數不增加。NETWORK_IDENTIFIED_VIEWS_ENABLED=false 可獨立停止記錄／顯示身份。推薦僅依公開需求、角色、產業及市場，不呼叫 AI，不顯示配對百分比。公司搜尋保持停用，不建立 Omrade 訂單。上線順序：核對五欄位純新增差異與資料指紋 → main 指定檔案提交推送 → 等待 roll 專案 Production READY → 確認新 API 匿名拒絕及舊 investors 入口轉向。具名瀏覽可獨立關閉 NETWORK_IDENTIFIED_VIEWS_ENABLED，不刪欄位或歷史回退；Omrade 與 worker 仍關閉。每批同步本文件，禁止 reset／accept-data-loss。

## 首頁主標題調整（2026-10-31）

首頁唯一 H1 的 HomeV10.hero.title 改為英文「Speak their language.」、繁中「說他們的語言。」；使用自然換行適配桌面與手機。SEO title／OG 與市場進入副標保留，首頁 sitemap lastmod 同步為 2026-10-31。本次文案修改為 main 提交 4ccaf2f、日期修正 ee4702f，未建立新分支或分支工作樹。

驗收：SEO／CMS 11 項通過；瀏覽器檢查雙語 390／768／1440px，均為唯一 H1、無水平溢位，SEO title 維持 ROLL ON.。初次發布遇到 main 已有的 55 個舊公司搜尋測試型別錯誤；同期正式提交 c05137d 已修正該問題，本次保留該更新，未覆蓋會員功能或略過型別檢查。最新 main 的 tsc 與完整測試 262 項通過（247 通過、15 項隔離 DB 測試略過），Vercel roll-63bbfjfd4 正式建置 Ready。正式 HTTP 驗證兩語首頁 H1 與 lastmod 均正確。未寫入正式資料庫。截圖 rollon-headline-production-20261031.png 位於既有視覺證據目錄。

## 免費入口、註冊及下一步導引（2026-11-02）

官網與 Billing 新增 US$0 免費方案展示，官網頁尾免費按鈕同步導向同語系註冊頁，改用獨立免費入口文案以免舊 CMS 三天設定蓋回，原覆蓋值保留，沿用現有免費權益、14 天／3 家訪談試用，不新增 AI 次數、不自動訂閱／扣款，也不替付費會員取消訂閱。ROLL ON 會員驗證碼移到註冊頁最下方並明示選填，公司網站明示選填，空白沿用 API 存 null。成長偏好第一個選項改為穩定客戶，既有作答快照保留；註冊完成按鈕改為開始你的創業旅程，繁中介面統一稱下一步。ICP 儲存後關閉編輯面板並顯示第二步提問建計畫入口。已重現新制試用直接顯示訪談、付費建計畫入口被收合的分支問題，後續補上先提問再確認起步計畫，維持原試用與方案限制，不覆寫既有任務、訪談或會員資料。

試用起步計畫：DiscoveryJourney 僅新增 nullable setup JSON，SQL 為 prisma/discovery-setup.sql；保存三題原文、請求 UUID、語系、伺服器診斷與明確確認狀態。沿用既有診斷引擎，只在三題完成並主動提交時分析；同份回答重試使用快取，處理租約防並行，每日最多三次起步分析嘗試。正式確認之前不能記錄新工作區的訪談；沒有新增 AI 餘額或完整付費 Action Plan，三家公司／十四天、付費牆與積分規則維持不變。既有工作區 setup=null 且已保存對話時仍可讀寫，不回填假回答或清空歷史；尚無任何對話的舊空白試用工作區也先走三題確認。

沿用 diagnose／generate 端點：有效新制試用只獲三題診斷及 Discovery 起步確認，不能讀取／建立付費 ActionPlan；GET recovery 只查本人且已確認的起步請求。客戶端重用原提問視窗與草稿保護，確認前不顯示新訪談表單；付費會員未有計畫時自動開啟原建計畫視窗，取消原收合入口，保留既有已開始的訪談工作區。驗收使用隔離 PostgreSQL 與 mock AI，覆蓋未提問直接 start、空回答、三題快取、偽造診斷、並行租約、錯誤保留輸入、到期及跨會員讀取；正式 schema 差異已核對僅新增一個 nullable JSON 欄位，已套用本機隔離與正式資料庫。正式以交易新增欄位並僅修改 growth-2026-style 的 optionA，會員、既有工作區（排除新欄位）與歷史問卷提交內容的雜湊前後一致，其餘選項保留。付費會員由 Insights 建立新訪談工作區時，也必須先有完成三題的個人化計畫；保留既有工作區。語系切換恢復草稿時沿用原回答語系，避免題目版本不符；同步更新原 Action Plan 路由與訪談工作區測試依賴，補驗空白舊工作區要提問、已有歷史訪談不回填回答。

驗收：完整 pnpm test 427/427 通過、0 skip；pnpm lint 0 errors／14 個既有 warnings，pnpm build（含型別）通過。隔離 PostgreSQL 帳號實際完成三題（前兩題不呼叫 AI、第三題僅一次本機 mock）、檢視診斷、明確確認、儲存首筆真實格式訪談，進度 0/3 → 1/3；ICP 手動儲存關閉視窗並出現第二步入口。中英文、桌面與 390px 手機版、免費方案／選填會員碼及無水平溢位已核對；沒有呼叫正式 AI、Omrade、PayPal 或寄送郵件。流程截圖 nova-registration-next-step-confirmed.png 保存於既有視覺證據目錄；驗收帳號只建於本機隔離資料庫，完成後清理。

## 正式診斷失敗追查（2026-11-02～11-03）

正式追蹤碼 33e523bf-a7bb-4f61-9edf-dc46903e4018 對應 POST /api/action-plans/diagnose：供應商 HTTP 400 被轉成一般 500。本機相同 ROLL ON 組織的實際 Messages 請求回覆 credit balance is too low；正式組織唯讀端點亦確認同一組織。新截圖顯示組織餘額 US$18.82，因此 API 錯誤不能當作餘額為零的證明。免生成的 Count Tokens 請求亦回相同錯誤，回應標頭確認 ROLL ON（42f78ce0-5b96-4d87-b21c-c124da945321）／Default（wrkspc_01HokiY6R94WnSNVVRVe12wG），清單確認唯一未封存工作區。未帶工作區的請求明確被要求加 header，不移除設定猜測修復。以獨立正式 QA 帳號重現前兩題 200、第三題 500，未替真實會員重新送出或改動其權益。先前 427 項／模擬 AI 驗收只證明程式流程，不能作為正式 AI 可用的證明；當時尚未完成帳務登入核對，不推測剩餘金額或自行儲值；其後已定位，見下節。

共同 API 錯誤邊界辨識已確認的供應商信用額不足格式，回 503 與 ai_provider_credit_exhausted、供應商「回報」額度不足的安全雙語說明及追蹤碼（不聲稱已查到零餘額），不顯示 SDK 原始內容或憑證，也不誤導會員加購自己的額度。其他錯誤沿用原處理；既有退回預扣及資料交易不變。第三題分析失敗時顯示可編輯的全部三題回答，保留草稿與重試，不產生假診斷或假任務。僅修改程式與測試，不新增 schema 或額度；正式 QA 資料於驗收完成後清理。 本機完整測試 428/428、0 skip，lint 0 errors／14 個既有 warnings，build 通過；包含真正 SDK APIError 物件、只辨識已知額度回應、安全遮蔽及其他 400／未知錯誤維持原處理。當時服務恢復驗收尚未通過；其後已切換正確組織並完成真實生成，結果見下節。 防護版 6676e45 已正式 Ready；實際第三題改回 503／ai_provider_credit_exhausted，證明正式端亦為同一類供應商拒絕。獨立部署網域瀏覽器確認伺服器保存的三題可恢復、編輯與重試；編輯狀態只保留一個重試入口。

### 已定位組織錯配（2026-11-03）

本人登入後核實：US$18.82 屬於 Nova AI（b600f87d-3487-4fe4-82a4-febd34c64dd3），Default 為 wrkspc_01GTtPHxZG2nUAUzRSdXVSyC；原正式金鑰的 ROLL ON（42f78ce0-5b96-4d87-b21c-c124da945321）是另一個組織，先前僅確認本機與正式一致，沒有確認它們與帳務畫面一致。不是刪掉金鑰，也不能解釋成那筆 US$20 已花光。經使用者當下確認，於 Nova AI 建立 NOVA Production - Nova AI：限定 Default、無 Admin API 管理權限、長期有效，僅設定本機及 Vercel Production 伺服器變數；不啟用自動儲值或變動其他服務金鑰。

新金鑰的免生成 Count Tokens 已為 200，回應標頭確認正確組織／工作區，單獨的 Current Organization 查詢亦成功。發現實際受影響帳號在錯誤組織下已累積三次失敗、尚無診斷；起步限流改依會員及實際工作區計每日三次，保留舊計數與會員資料，避免修正組織後仍被舊失敗阻擋。金鑰與工作區已更新本機及 Vercel Production；本機 .env.local 與 .env 內原本存在的同名值亦保持一致，只替換這兩項伺服器設定，其餘環境值保留。CLI 寫入值不附換行，限流工作區與送出 header 皆整理首尾空白，驗證含空白值仍共用同一限額。試用確認的等待文案改為確認起步計畫，避免短暫誤顯示生成五個付費任務。完整 pnpm test 429/429、0 skip，lint 0 errors／14 個既有 warnings，pnpm build 通過。正式驗收已於 2026-11-03 台北 00:41 完成：Production dpl_5poDPsV8wqUfmVn3pS8f5CGz3VVX 與 rollon.com.tw 均確認新組織。獨立帳號實際回答三題並由正式 Anthropic 生成 MVP／product_validation 診斷，確認後顯示訪談表單；原模擬錯誤工作區的三次失敗計數仍為 3，新工作區僅 1 次。正式自訂網域同份診斷快取回 200、確認重送兩次均 201，version 保持 1，未另生成或新增付費 ActionPlan／AI 餘額。驗收畫面 nova-live-diagnosis-success-20261103.png 保存在既有視覺證據目錄；後續只做快取／確認讀寫驗收，不再執行額外 AI 生成或公司搜尋。 收尾的 11 項工作區限流／空白正規化／金鑰 header 測試通過，lint 0 errors／14 個既有 warnings，build 通過。獨立正式 QA 帳號及所屬計數／紀錄已清理，金鑰與測試密碼暫存檔已刪除；既有會員、方案、訪談及失敗計數未覆寫。

## 每週訪客通知精簡（2026-11-02）

Email 主旨、純文字、HTML 標題與站內通知共用正數訪客身份文案，零人身份省略；英文依數量使用單複數，例如只有一位創辦人時顯示「1 founder viewed your page this week」，不再出現 0 investors／0 other members。全零不建立週報；寄送前亦取消無正數身份的週報。中英文、匿名統計、週去重、Email 偏好、退訂、處理租約及 Resend 冪等流程不變。已寄出郵件不修改；已凍結的重試寄送內容維持原樣，避免相同冪等鍵變更請求。只改顯示文案，不改原始訪客紀錄或會員資料。

驗收：pnpm test 419 項通過、零失敗／skip，pnpm lint 零 errors／14 個既有 warnings，pnpm build 通過。包含單一身份、兩種／三種身份、中文、英文單複數、全零，以及隔離 PostgreSQL 透過 mock Resend 核對實際主旨／純文字／HTML、全零取消與重試固定內容。此次未寄真實測試信、不更改寄送偏好或正式會員資料。

後續依使用者明確要求，2026-11-02 台北 14:34 以正式通知程式實寄一封至 Vivian.lee@roll-grp.com：獨立隱藏 QA 帳號、測試人數為創辦人 1／其他身份 0，使用既有 test 模式限制單一帳號與指定收件人，沒有寫入真實會員的訪客紀錄或偏好。主旨「[NOVA TEST] NOVA: 1 founder viewed your page this week」，純文字首行與 HTML H1 均為「1 founder viewed your page this week」；實際保存的寄送 payload 已斷言不含零人身份或錯誤單複數。單次 attempts=1，Resend ID 01a19af7-8a0f-7645-8cb8-d06913d6e87c，Dashboard 已確認 Sent／Delivered（收件伺服器接受，不代表本人已閱讀），[寄送紀錄](https://resend.com/emails/01a19af7-8a0f-7645-8cb8-d06913d6e87c)。一般通知寄送與測試限定變數已恢復原值，QA 帳號及所屬測試通知清理，Omrade 正式免費搜尋開關保留 true；正常模式隨本次文件提交的新部署生效。畫面證據 nova-positive-viewer-email-delivered.png 保存於既有視覺證據目錄。未額外寄送第二封、未變更真實會員的通知偏好。

## Omrade 共用公司搜尋（2026-10-31）

**當時啟用設定（2026-11-02）：** 經使用者確認開放正式搜尋，Vercel Production 的 `OMRADE_ENABLED` 與 `OMRADE_WORKER_ENABLED` 已設為 true，透過新部署生效；以下「關閉」敘述為先前驗收歷程。Matchmaking「找新公司」與 Next Steps 共用本人條件、訂單和結果；仍依 NOVA／ROLL ON、合法既有授權及三家訪談後一次五家試用 POC 資格判定，每會員 UTC 月最多交付十家。供應商組織再次只讀核對：免費剩餘 145、交付 5、預留 0、進行中 0，paid_enabled=false、monthly_spend_limit_cents=0、paid_accrued_cents=0。每筆請求仍強制 max_charge_cents:0，回應也必須為零付費；額度不足回 free_exhausted，不自動付費、不回退 Anthropic、不自動補單、不扣 AI 次數。每分鐘既有排程只處理使用者確認建立的持久訂單，不主動替會員搜尋。本次只修改兩個正式開關與本文件，不改會員、方案、積分、資料庫 schema 或本機／Preview 開關，不建立額外驗收搜尋單。Omrade 18 項含隔離交易、免費額度用盡、防重送與不呼叫 AI 的回歸通過。需暫停新單時關 OMRADE_ENABLED，保留 worker true 對帳已接單；完整停機才將兩者皆關閉並重新部署。

2026-11-02 供應商修復後重新驗收：公開 OpenAPI 已為 v1.1.0，新增 ICP `contact_requirement: email_or_contact_page` 與 `contacts.contact_pages`。後續新搜尋條件固定加入最低聯絡要求；雜湊變更會建立新 ICP 版本，既有訂單／原始請求不改寫。新規格的 ICP 建立與版本更新均要求 name，實測僅送 definition 會回 400，因此新版兩者一律包含固定名稱。官方聯絡頁僅接受 public，仍須由本站安全讀取並核對詢問表單或公開 Email；不採信登入頁、未知存取、單純 HTTP 200、電子報表單或私人網址。舊回應未提供 contact_pages 仍相容。此次只重試一筆五家、費用上限 US$0 的隔離測試，正式搜尋開關保持關閉，待交付與來源驗收結果補記。

新版條件版本更新真實 API 已回 201（ICP 334fef5c-da10-4b88-8ecd-fc52acecf071 v2；request ce83c572-7569-415d-b69d-c61c8f42eafc）。五家實測單 ef492be5-f269-4134-ac5e-5c9bc3027635 於台北 14:02 接受，沿用原條件 v1 進行公平重測，不改寫進行中請求、不追加訂單；尚未有完成收據不得宣稱交付成功。測試與資料只在 loopback 隔離帳號；正式會員、既有計畫、積分、AI 配額及金鑰不改動。完整 pnpm test 417 項全過、零 skip，pnpm lint 零錯誤／14 個既有 warnings、pnpm build 與 TypeScript 通過；最後 name 相容調整的 Omrade 18 項含隔離交易回歸通過。

上述單已於 2026-11-02 完成，終態 request 75220d0b-b9b0-4ee9-bf90-21cc2a17144d：供應商交付五家、本站可用五家、過濾零家；Ken's Lab、ingsist creative、Geekers Technology Inc.、NEXTERDAY、OFFX Studio。兩家公開公司信箱、三家官方詢問表單，均經安全 HTML 檢查及 Chrome 官方頁面人工核對，沒有送出表單或郵件、不宣稱已驗證寄達、已回覆或有購買意願。收據 settled／free_companies 5／paid_companies 0／amount_cents 0；usage 再核對剩餘免費 145、已交付 5、預留 0、進行中 0、付費關閉，未追加第二筆。五家公司原始交付與核對結果保存於既有視覺證據目錄的 omrade-free-five-proof-20261102.json，隔離 QA 帳號於保存證據後清理；正式會員不變。嚴格 contact_requirement 已獨立驗證 ICP v2 接受，但未再以該 v2 下單消耗額度。相容修正 16c23d3 已正式部署 Ready，OMRADE_ENABLED／OMRADE_WORKER_ENABLED 仍為 false；此次驗收沒有自行向正式會員開放搜尋，PayPal live 與 NOVA60 開關未變更。

Matchmaking 分為「會員交流」與「找新公司」；外部公司不建立會員卡片或聊天邀請。Next Steps 與 Matchmaking 共用本人搜尋工作區、五／十家訂單及歷史結果，舊 Anthropic 名單即使超過二十四小時仍保留為唯讀歷史並標示未重新核對；POLARIS、ICP、訪談及拒絕分析維持原服務。公司搜尋不扣 AI、不回退 Anthropic、不自動補單或付費。

- 每會員 UTC 月最多交付十家，未確認訂單先預留；以供應商接單月份及原始交付數結算，不能以過濾結果退回用量。有效一般訪談試用完成同工作區三家不同公司後，可領終身一次五家 POC；零合格可在剩餘月額度手動重試，至少一家合格才寫入不可重領帳本。完整試用與既有搜尋授權沿用，不擴張其他付費權限。
- 搜尋前由 Saved ICP 預填可編輯買方描述、單一 ISO 國家（預設台灣）及資料傳送確認；只送確認條件及排除網域，不送訪談原文、私人聯絡人、付款或附件。每筆持久保存 UUID、完整請求及雜湊，條件更新建立新 ICP 版本；逾時沿用原鍵與內容。
- 訂單狀態區分等待提交／接單／搜尋／核對／完成／失敗／待對帳；處理租約、會員交易鎖、全站每分鐘六十請求、滾動每小時十新單及五筆進行中護欄；遵守 Retry-After，每會員最多一筆未確認單。超過四十分鐘仍未確認只對帳，不換鍵重買；只有明確拒單／失敗才釋放預留。已保存交付不受供應商 410 影響。
- 公開來源限 HTTPS、公開 IPv4 固定連線、每頁七秒／256 KiB／兩次同來源轉向；適配來源需可讀、Email 必須實際出現在官方 HTML，共用 info／sales 等信箱不標為個人，具名窗口需來源有姓名。聯絡頁須有可辨識的留言表單或公開 Email 入口；訂閱電子報、空表單與僅電話資料不單獨作為合格判斷。strong／possible 清楚區分，供應商說明不冒充原文、需求或購買意願。
- 每次讀取重新排除本人、已訪談、聯絡人、商機及本批重複公司。分開顯示供應商交付數及目前可用數；條件變更或核對逾二十四小時標示，來源重查不呼叫供應商／AI。確認加入 Contact 後立即從新名單排除，Next Steps 顯示於「已訪談／已加入公司」；不標為已聯絡、不寄信。POC 僅能查看與自行聯絡，不解鎖進階跟進。
- 草稿、重試 UUID 與版本衝突保留輸入；可見頁面每十五秒讀取未完成單，隱藏頁籤停止輪詢。兩入口及跨分頁沿用既有更新事件。Umami 僅記固定操作／安全代碼，兩個建單介面均回 202；僅本頁建立或觀察過處理中的訂單完成才記成功，不把舊歷史重複算成新完成，不傳 ICP、名單或聯絡資料。

API：`GET /api/prospects`（含本人歷史游標）、`POST /api/prospects/orders`、`GET /api/prospects/orders/:id`、`POST /api/prospects/orders/:id/recheck`；均驗證登入、歸屬、輸入與安全錯誤。舊 `/api/discovery/analyse` 公司分支轉接共用訂單，六家請求提示改選五／十家；其他分析維持原授權及 AI 次數。`/api/cron/prospecting` 每分鐘、maxDuration 240 秒、沿用 CRON_SECRET；網路不放進長交易。管理員 Matchmaking 提供訂單用量、耗時、過濾與安全錯誤，供應商免費量只在按鈕讀取；`GET /api/admin/prospecting` 不回傳 ICP 或名單。

資料：只新增 ProspectingWorkspace／ProspectingOrder／ProspectingTrialGrant 三表，SQL 為 `prisma/omrade-prospecting.sql`。正式差異已與此純新增 SQL 比對一致；先套用 loopback 隔離 DB 並驗收，正式三表已套用，交易前後 User 全欄資料指紋相同；沒有覆寫會員資料。POC 帳本在個別訂單刪除後保留，不覆寫既有計畫／訪談／會員／積分。禁止 reset、accept-data-loss；每批只更新本 README，僅用 pnpm。

設定：伺服器 `OMRADE_API_KEY`、`OMRADE_ENABLED`（預設 false）、`OMRADE_WORKER_ENABLED` 與既有 CRON_SECRET。初次待驗收時兩開關皆 false，cron 直接返回、不每分鐘喚醒資料庫；上線時兩者設 true。日後暫停新建單只關 OMRADE_ENABLED，保留 worker true 對帳既有接受單；worker false 是完整停用處理的保留開關。已授權建立 NOVA Prospecting 專用金鑰，安全存入本機 .env.local 與 Vercel Production Secret；不進 Git／前端。依 PDF 的固定 API 為 https://omrade.app/api/v1/prospecting，每筆強制 max_charge_cents:0，須 prospecting:read＋prospecting:write。全組織免費量先到先用，不保證三十人都有額度。

**正式啟用核對（2026-10-31）：** Omrade 已提供獨立「開發者 API」頁及公開規格 https://omrade.app/api/v1/prospecting/openapi.json（v1.0.3），與本專案的 ICP／訂單介面相符；既有 `/api/v1/prospect-searches/` 是另一套工作區搜尋介面，舊金鑰不能混用。經使用者當下確認，已建立 NOVA Production Prospecting v1 組織讀寫金鑰，安全存入本機並設定 Vercel Production Secret，不進 Git／前端。新金鑰 `GET /api/v1/prospecting/usage` 已回 200：免費可用 150、已交付／預留均零、付費關閉、月支出上限 US$0。正式開關暫保持 false；接著使用隔離帳號驗收最多一筆五家、max_charge_cents:0 訂單，核對來源、交付／合格數及用量後才啟用，不追加補單、不呼叫 AI 搜尋。

規格相容修正：v1.0.3 的 contacts.people 與公司信箱 kind 可省略；省略時視為無具名聯絡人及公司共用信箱，不把公司 Email 包裝成個人聯絡人。保留來源核對、私人網址拒絕與欄位格式檢查，加入缺欄位、錯誤型別及私人來源回歸測試。Omrade／聯絡來源相關 26 項測試通過，含隔離 PostgreSQL 的冪等、交易回滾、免費上限與多入口測試；全套 pnpm test 398 項通過、零 skip，pnpm lint 零錯誤／14 個既有 warnings，pnpm build 通過。本批不變更 schema 或會員資料。

免費實測已由隔離本機 PostgreSQL 的獨立 QA 帳號建立唯一一筆五家公司訂單（費用上限 US$0），供應商回 202 queued。實際回傳 RFC3339 日期含六位小數及 +00:00，修正解析器接受時區偏移；用 UTC 正規化核對接單月份，避免跨月偏移誤判。原訂單與 UUID 均保留，僅用原鍵接續，不另建單。正式啟用仍待交付與來源核對；本機金鑰與 Vercel Production Secret 已完成安全替換。

該唯一實測單終態 failed／insufficient_matches，供應商無法交付足額五家，交付 0／合格 0、費用 US$0；再次 usage 200 確認免費仍可用 150、已交付／預留均零、無進行中訂單、付費關閉。未追加第二單，不能宣稱已驗收五家聯絡資料品質，正式搜尋與 worker 保持關閉。前端錯誤新增固定白名單失敗原因（不足額、無結果、逾時、服務不可用等），不直接回傳供應商原始訊息；保留訂單與零交付紀錄。供應商對帳：order c092c0c1-ebb6-4425-b42a-f85bca774740，終態回應 X-Request-ID 9c9bd492-4b46-493a-b424-883b62ed2347。

本批回歸涵蓋微秒／時區偏移解析、UTC 跨月接單、供應商不足額失敗後全數釋放預留，以及原始錯誤含敏感文字時不回傳。雙入口測試以提交前後的網路次數差比較，避免新增其他供應商情境後共享 mock 計數造成假失敗。

失敗／等待中的回應必須同時為零公司、零交付、零已扣免費公司及無交付時間，才能採信；不一致收據保留原預留量並轉待確認，不誤顯示免費量已釋放。完成則要求足額公司、免費收據與交付時間一致。隔離免費 QA 帳號已清理，供應商零交付收據留在本機測試結果及上述識別碼，正式會員與資料庫均未改動。

本輪最終驗收：pnpm test 400 項通過、零失敗／skip；pnpm lint 零錯誤、14 個既有 warnings；pnpm build 通過。程式與安全設定可部署，但功能維持關閉；需 Omrade 先釐清上述唯一訂單的 insufficient_matches，重新取得後續免費驗收授權後才可另建單，不能把 HTTP 接單成功當作已取得可聯絡名單。一次性明文金鑰暫存已清除，本機 .env.local 與 Vercel Production Secret 保留正確金鑰。

驗收：最終 pnpm test 三百九十二項全過、零 skip；TypeScript／pnpm build 通過，pnpm lint 零 errors、十四個既有 warnings。已補瀏覽器驗收發現的 Contact→Next Steps 跟進顯示與既有商機後續編輯回歸。測試涵蓋公開來源安全、公司去重、200／202、429／410、四十分鐘待對帳、原單同鍵重試、ICP 版本、額度並行、POC 零合格重試／終身一次、重疊 worker 及最後儲存失敗回滾。桌面以隔離帳號確認兩入口共用交付及加入後排除；390px 手機中英文無橫向溢出，鍵盤方向鍵可切換頁籤；已實測會員卡片在切回頁籤時不重新覆蓋草稿或悄悄更新其版本；隔離瀏覽器帳號與臨時明文金鑰檔已清理。正式真實五家公司驗收待契約確認，最多只允許一筆免費五家，不追加。

## 整站新網域 rollon.com.tw（2026-10-31）

使用者指定整站改用 https://rollon.com.tw，舊網址導向新站。GoDaddy 保留原名稱伺服器與 Google MX／SPF／驗證紀錄，只修改網站 A／www 設定；Vercel roll 專案新增根網域與 www。正式 canonical、雙語 sitemap／robots、OG、LLMs 網址、付款 return/cancel 安全鎖、分享草稿及 Email 的 NEXT_PUBLIC_APP_URL 一致切換。Umami 保留同一網站 ID 與歷史數據，允許新網域，保留舊域名過渡來源。

舊 rollgrp.com／www.rollgrp.com 與 www.rollon.com.tw 的頁面以永久 308 保留路徑及 query 導向新根網域；API 不套用整站轉向，以保留既有 PayPal webhook、郵件退訂 POST 與正在處理的回呼。既有 PayPal 訂閱、webhook ID、金鑰、寄件者與資料庫不變；未執行扣款或寄送。行事曆既有 UID 的 rollgrp.com 命名不改，避免重複行程。換主網域後 Cookie 無法跨網域沿用，會員需在新網址重新登入，帳號與權益保留。

上線順序：先新網域 DNS／HTTPS；Google OAuth 在既有 ROLL ON Web 用戶端增加新 callback、保留原值；正式 NEXT_PUBLIC_APP_URL／GOOGLE_REDIRECT_URI 改新網址；測試、建置與部署；最後移除舊裸網域在 Vercel 的前置轉向，交由程式保留 API 的轉向規則接手。Umami 更新網站網域但保留 ID。377 項測試全過、0 skip；TypeScript、Lint（0 errors／14 既有 warnings）與 build 通過。功能版本 4222c25 的 Production 已 READY，新舊網域皆綁同一專案。根網域與 www 的 Vercel DNS 檢查均 misconfigured=false，Google callback 已重新開啟確認保存，授權頁正常顯示 rollon.com.tw 帳號選擇；未選用真實會員登入。32 項正式 HTTP 檢查全過：雙語頁面／canonical、三種舊／別名網址保留路徑與 query 的 308、50 個新 sitemap URL、robots／llms、舊新 webhook 拒絕無簽章且不轉向、退訂拒絕無 token 且不轉向、Google 新 callback 與匿名會員 API 拒絕。Umami 即時頁已實際收到新網域的 upgrade_start 與 feature_time，保留原 ID 及三個漏斗。只修改兩筆 GoDaddy 網站 DNS、兩個指定 Production URL 變數及舊裸網域 redirect=null；Google 郵件 DNS、寄件者、其餘環境變數及資料庫未改動。新增實際 Next 路由測試覆蓋三個舊／別名網域、語系／query／靜態檔案、API 例外及未知主機不誤轉向；追蹤隱私測試涵蓋新網域；sitemap 主機斷言同步更新為新 canonical。

## Matchmaking、Feedback 與 Profile UX（2026-10-29）

- Matchmaking 新增公開欄位關鍵字搜尋與身份／國家／產業／需求組合篩選，先篩選再分頁；隱藏欄位不參與搜尋。身份分類為卡片，移除 Your card 與冗餘介紹。公開投影以 100 筆批次掃描，會員規模成長後改為索引化公開搜尋投影，不查私人原文。
- 共用固定 ISO 國家代碼及中英文名稱，註冊、公司設定與手動卡片使用可搜尋選單；產業固定選項，需求使用多選按鈕；手動舊卡片也不再要求選填的補充需求文字，並有真實 DB 回歸測試。已知舊名稱可明確對應，未知舊值保留並提示選擇，不批次覆寫。固定名稱／排序避免 Node 與瀏覽器 ICU 不同造成 hydration 錯誤；公司頁、卡片、投資人頁及 PDF 均格式化展示。
- 個人頁頂端 Request to chat 依本人／待接受／收件／已接受／封鎖顯示正確操作，回覆入口直接選中對象；本輪不扣積分或 AI 次數，沿用方案、投資人驗證、每日邀請上限與逐人分享同意。
- 訪客改為匿名身份數字卡，總數 0 隱藏。台北週一至現在對比上週相同經過時間，增加綠、減少紅、持平原色並顯示正負數；上週 0 不算百分比，啟用資料未涵蓋上週起點時顯示資料不足，不公開姓名／ID。週報原規則保持。
- 試用問卷改為 Did you like the product? Yes／No；No 選 needs／complexity／price，可返回修改。問卷題目／原因支援中英文，領獎前明示原方案、AI 用量與訪談上限維持。兩種答案同樣在儲存交易內延長原試用 72 小時，每帳號終身一次，起點為原到期日與領取日較晚者。不改方案／試用政策／訪談上限，不新增 AI 配額、不重置已用量；長期到期後領取也固定沿用原額度。已付費、無試用、未開始或撤銷試用不獲延長。狀態每分鐘／回到頁面重查，已付費不自動彈出到期問卷或試用倒數。舊問卷答案保留，合資格已填會員主動領取免重填；刪問卷不能重領。LinkedIn 改為送出後選填、自行編輯／複製，不自動發布、不虛構心得。
- Profile 保留公司基本資料與單份 Saved ICP，Add／Edit 後才載入既有引導／手動草稿；移除重複需求區與冗餘教學，保留資料與版本衝突保護。用量明細收合，Rewards 移除重複副標，價格、扣次數、分享同意、必要規則與安全錯誤保留。

接口：`GET /api/matchmaking?q=&role=&country=&industry=&category=&page=`；`GET /api/network/profiles/:profileId/connection`；`GET /api/network/visitors` 增加 previous／comparable／同期截止時間。`GET /api/feedback`（private/no-store）回傳試用、問卷與領獎狀態；`POST /api/feedback` 支援 version=3 trialSurvey 與 claimTrialIncentive，仍保留舊問卷格式。後台 CSV 兼容各版本，附領獎狀態與公式注入防護。所有會員寫入保留登入、同源、限流、歸屬與安全錯誤。

Schema：`prisma/matchmaking-ux.sql` 僅建立 TrialFeedbackGrant 與 User 外鍵，每帳號唯一；不修改既有欄位、不回填會員。SQL SHA-256 `c122c60983e9045c9291712b6fda22dd118332e0413e4d65b401346aa03eb349`。loopback 隔離庫與正式庫已套用，禁止重跑。正式交易比對 64 張既有表逐表內容指紋完全相同，21 名會員未變、新表 0 筆；證據 `/tmp/roll-ux-production-migration.json`。新環境先檢查 schema 差異、套用純新增 SQL，再 generate／部署；禁止 reset、seed、覆寫或 accept-data-loss。回退須保留領獎表及額度相容邏輯，不能刪帳本。

Umami Cloud：Hobby 免費方案、美國區、網站 NOVA · ROLL ON（www.rollgrp.com）已建立，不購買付費方案、不錄製畫面。Production 與本機忽略的環境檔配置 `NEXT_PUBLIC_UMAMI_ENABLED=true`、`NEXT_PUBLIC_UMAMI_WEBSITE_ID`、`NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js`；缺設定或設 false 就不載入。官網方案 CTA 亦記錄 upgrade_start，無需登入即可驗證入口。只允許 www.rollgrp.com／rollgrp.com，排除本機、Preview、管理員、登入與退訂頁；尊重 Do Not Track。實際 Cloud SDK 的完整網址與相對路徑都可處理，外站網址拒絕；移除 query/hash、私人 URL ID、標題與外部 referrer，不傳 Email、會員 ID、聊天、訪談、ICP 內容或搜尋字詞。ICP 開啟記開始、僅正式儲存記成功，不把逐題作答當成完成。固定功能事件如 icp_start／success／error、chat_invite_*、chat_accept_*、interview_*、prospects_*、rewards_*、feedback_*、trial_incentive_*、upgrade_*，另有搜尋無結果、卡片開啟及有效停留摘要。僅累計可見／聚焦且最近 60 秒有操作的時間，離開操作區段彙整送出，無高頻 heartbeat；SDK 未就緒時最多暫存 20 個安全事件，ready 後送出；保留經清理的原始功能路徑，避免 SPA 轉場或快速完成操作漏記／錯歸類，仍由 SDK 尊重不追蹤設定。分析失敗不阻斷產品。事件是瀏覽器操作訊號，精準會員留存、金流、發獎仍以平台 DB 為準。

驗收：376 項測試全過、0 skip；TypeScript 通過，Lint 0 errors／14 既有 warnings，建置通過。真實隔離 DB 驗證公開搜尋與分頁、隱私、同期比較、No／Yes 同獎、重送／並行／回滾、撤銷及已付費、舊問卷領獎、刪問卷不重領、長期到期 AI 不重置與失敗退款。瀏覽器實測邀請→回覆→接受、單份 Saved ICP→編輯側欄、手機 No→原因→送出、國家搜尋與零訪客；390px 無水平溢位、搜尋控制至少 44px，三家上限保留，3 個本機測試帳號已精確清理。最後一輪測試先前受 UI fixture 卡片影響，清理 fixture 後完整重跑全過，沒有放寬測試斷言。

正式畫面另發現既有官網／Billing 的第三方案標題仍讀舊 ALLIANCE 翻譯，官網、Billing 及後台側欄均改讀共用 catalog 的 ROLL ON，避免舊 CMS 翻譯造成標題與內容不一致。

正式登入過早送出時發現既有表單的原生 GET 後備會把憑證放進 URL；僅 QA 帳號曾觸發，將精確清理。登入／註冊表單加上 POST 後備與 hydration 完成前提交防護，帳號安全表單同樣限定 POST，加入避免憑證進 URL 的回歸測試。

Next dev 自動更新既有 AGENTS.md 的框架說明區塊，保留並納入提交；未新增其他說明文件。

第一批程式 577b7cb 已正式 READY；22 項正式 API 驗收通過：並行延長只一次、AI 剩餘 1 次不增加、三家上限與第 4 家拒絕、ICP 手動儲存與版本衝突、未知國家與跨權限拒絕。Umami 即時分析已實際收到 /product、/dashboard/profile、upgrade_start、feature_time 與行動版瀏覽。實際驗收發現新版 SDK 送完整 URL，隱私過濾器已修正並加入回歸測試，沒有停用隱私過濾。僅建立兩個隱藏 QA 帳號，已通過正式瀏覽器 Yes／No、Saved ICP 與不重複發獎驗收並精確清理，原有 21 名會員保留、無 QA 待寄郵件。

正式已依序完成純新增 schema、環境變數、main 推送與 Production READY（功能版本 f1f141f）。Umami 已收到 feedback_start／success、icp_start／success、upgrade_start、feature_time；已儲存 60 分鐘視窗的 Product → Upgrade、Feedback → Submit、ICP → Save 三個漏斗。當前樣本含驗收流量，不視為真實會員轉換率；升級入口也不等同付款。沒有執行真實付費 AI 搜尋或金流；Omrade 等 API 文件另行串接，供應商 POC 免費及成本說明不視為已驗證。

## 管理員 Umami 數據整合（2026-11-04）

回歸測試涵蓋固定期間／功能、管理員授權、伺服器金鑰與私人路徑隔離、並行快取、上游錯誤安全顯示、重試與使用正式 React renderer 的基本介面載入狀態。

已透過 Vercel 官方受保護存取驗證實際 stats、pageviews、event metrics、漏斗及停留 API；Umami PostgreSQL 的 Decimal 停留數值實際回傳數字字串，邊界只轉換已驗證的非負數字字串，再驗證有限數值，兼容 Zod 4 的輸入／輸出型別並納入回歸，不將格式錯誤當成零。既有部署保護不變。

自建固定入口為 `https://analytics.rollon.com.tw`，使用現有網域子網域（不另買網域）；Vercel 保留原 `all_except_custom_domains` 部署保護，沒有放寬預覽／部署網址。Neon 運算範圍已限制為 0.25 CU，保留 5 分鐘閒置休眠；不新增背景資料庫輪詢。來源上傳另以 `.vercelignore` 明確排除所有 `.env*`、相依套件與建置產物，憑證只由 Vercel 伺服器環境設定提供。

唯讀金鑰所屬帳號同時採全域 `view-only`、獨立團隊 `team-view-only`，網站屬該團隊而非服務帳號本人（Umami 的個人網站所有者可修改網站，即使全域 view-only；不能只看角色名稱就宣稱唯讀）。初始化與所有團隊設定僅發生於本輪新建分析資料庫。

驗收：448 項隔離資料庫測試全過、0 skip；lint 0 errors／14 既有 warnings，正式建置與 TypeScript 通過。實際 Umami 未登入報表、服務金鑰新增網站及修改網站都回 401；讀取報表成功。GoDaddy 僅新增 `analytics CNAME e1ab839ef4d2e4e7.vercel-dns-016.com`，既有 DNS 不修改；權威 DNS、Vercel misconfigured=false、自動 HTTPS 憑證與公開 script.js 200 已確認。Umami Production `dpl_95hQ23gcqpuPLBf6usD3TErkuXsV` READY，最終部署來源檔樹確認沒有任何 `.env*`。本機隔離庫管理員頁成功讀取實際自建報表，呈現真實空資料與比較不足狀態；主資料庫未改 schema 或會員資料。

後台共用導覽於手機改為上方可橫向捲動的單列，桌面保留側欄，操作區至少 44px，避免固定 240px 側欄擠壓新報表；未更動其他後台頁的資料或操作。正式追蹤環境已成對設定自建網站 ID／script URL，報表金鑰使用 Production sensitive 變數；前端 77 個 JS bundle 已檢查沒有伺服器金鑰。

main 的功能與手機導覽版本 9787120／b51e630 已推送，NOVA Production `dpl_BbLSUc98yk6rDkMtWoZ8PxPj1exF` READY。正式瀏覽器走 `/product → Start for free → /signup`，沒有提交註冊或付款；實際收到 1 頁面瀏覽、1 去重訪客、1 次 `upgrade_start` 與 1 次 `feature_time`，NOVA 正式後台顯示漏斗開始 1／完成 0、平均有效停留 28 秒。這是驗收流量，不視為真實會員轉換。`upgrade` 統一標示「方案／註冊入口」，其事件包含免費註冊 CTA／方案流程，不能標成已訂閱或已完成註冊。單日樣本圖限制柱寬，避免唯一資料點填滿整張卡。Cloud 歷史資料未匯入新庫，僅保留原 Cloud 的登入入口。

自建原始碼僅調整 Vercel 的 pnpm 安裝／建置指令、Next.js framework／iad1 區域，以及 Biome 不依賴 CLI 上傳時被排除的 `.gitignore`；不修改 Umami 的應用程式／權限查詢。以官方 migrations 僅初始化已驗證為空的獨立庫；上線前停用預設 admin 密碼，報表使用獨立 view-only 帳號，網站不建立公開分享。

新增受管理員登入保護的 `/admin/analytics` 與 `GET /api/admin/analytics?days=7|30|90&feature=icp`，顯示去重訪客、頁面瀏覽、造訪次數、台北每日趨勢、熱門安全路徑、各功能開始／成功／失敗，以及所選功能 60 分鐘內依序完成的 Umami 漏斗與每段有效停留。以官方 Umami v3.4.1 API 格式驗證，不把事件次數當作精準會員轉換或付款；新資料不足兩個完整比較期間時明示比較資料不足。載入、零資料、權限、上游錯誤與重試分開顯示。瀏覽器僅請求本站 API，唯讀金鑰不進入公開環境變數、iframe 或公開分享連結；伺服器固定來源、限流、15 秒逾時、禁止重新導向、每實例快取五分鐘及防同時重複查詢。

自建 Umami 固定官方 v3.4.1（559e3c607c23d2c72d9bd4f6481bda428255323c），獨立原始碼目錄 `/Users/eric/Desktop/nova-umami`，獨立 Vercel 專案 `nova-umami` 與 Neon 免費專案 `long-term-34189878`（nova-umami，美東 Virginia）。Neon 本帳號確認 Free，每專案 100 CU-hours／1 GB；既有 Vercel Pro 共用用量額度，沒有增加固定方案或自動升級資料庫。自建不等於永久零成本；Vercel 超出團隊含用額度仍可能計費，不設定會連帶暫停 NOVA 的團隊總額硬停。NOVA 原資料庫與 schema 完全不變。部署後切換單一 tracker，不雙重送出；原 Umami Cloud Hobby 與歷史資料保留，管理員可登入原站查看，不捏造匯入或合併統計。

設定：Umami 專案僅使用自己的 `DATABASE_URL`／`DIRECT_DATABASE_URL`／`APP_SECRET`、關閉遙測，不啟用錄影／MCP。NOVA 伺服器設定 `UMAMI_REPORTS_ENABLED`、`UMAMI_API_KEY`（網站專用 view-only 使用者）及 `UMAMI_COLLECTION_STARTED_AT`；公開 tracker 沿用 `NEXT_PUBLIC_UMAMI_ENABLED`、`NEXT_PUBLIC_UMAMI_WEBSITE_ID`、`NEXT_PUBLIC_UMAMI_SCRIPT_URL`，只允許 Cloud 與該自建固定 HTTPS 網域。缺設定不影響產品，報表清楚提示未設定。上線與驗收結果完成後補記本節。

# ROLL ON. 企業官網

## 工作區統一使用 main（2026-10-27）

依使用者明確要求，將目前工作區所有已暫存與未提交的功能統整至 `main`、推送 `origin/main`，完成後此目錄停留在 main。既有分支上的未提交內容先建立保留提交，再與最新遠端 main 合併；不建立新分支、不強制推送、不重設或覆寫其他修改。既有 `AGENTS.md` 已記錄此工作方式，後續直接在 main 開發與提交。忽略的環境變數、私人憑證、建置產物不入版控。

整合範圍包含先前已發布的 Matchmaking／Mindset、rollon 會員、邀請獎勵與照片預覽修正，以及目前尚未上線的 ICP／客戶訪談逐題引導；保留遠端較新的 SEO、公開 Services／Insights、canonical 與 sitemap 變更。本次 schema 與遠端 main 無差異，不重跑任何正式 SQL、不回填既有會員。已在 main 解決 README 與訪談 schema 的合併衝突，保留正式資料驗證及暫存草稿各自的規則；翻譯內容經逐鍵比對與遠端完全一致，保留遠端格式，未覆蓋 SEO。整合版本完整隔離測試 347 項全數通過、0 skip；TypeScript、正式建置與 diff 檢查通過，Lint 0 errors／14 既有 warnings。沒有刪除已追蹤檔案，也未新增套件。測試只使用 loopback 隔離資料庫，正式資料庫沒有寫入或重跑 SQL。全部內容以 main 合併提交推送 origin/main，由既有 Git 整合發布；驗證紀錄為 `/private/tmp/roll-main-integration-{tests,tsc,lint,build}-20261027.log`，最終推送／發布狀態記錄於 `/private/tmp/roll-main-integration-result-20261027.json`。

## SEO P0／P1 修正（2026-10-25）

依使用者授權核對 PDF 後修正並驗證正式發布。使用從 origin/main 建立的獨立 worktree，未納入主工作區未提交的會員、推薦與付款修改。統一正式網址為 https://www.rollgrp.com，沿用既有網域方向；裸網域改永久 301 並保留各頁路徑與參數。首頁以 HomeV10.meta 獨立中英文 SEO 文案，避免舊 Metadata CMS 覆寫回 NOVA；NOVA AI 保留 /product。保留唯一品牌 H1，新增可見的市場進入／業務執行副標。新增雙語 Services、Insights 列表，直接使用既有 MDX 標題與摘要，Services 選單含六項服務及 ESG，頁尾指南標題連列表。

Sitemap 補齊雙語公開頁與 hreflang；MDX lastmod 採各語系 frontmatter.updatedAt，不再使用部署時間。首頁與新列表採本次實際內容更新日；缺乏可信頁別 CMS 時間的其他靜態頁省略選填 lastmod，避免捏造。Google 不採用 meta keywords，沿用既有欄位，不投入額外維護。未新增產業文章、遷移網域、修改資料庫或提交正式表單。驗收：`pnpm test` 240 項（228 通過、12 項隔離 DB 測試略過）、`pnpm exec tsc --noEmit`、`pnpm build`、`git diff --check` 通過；Lint 0 errors／14 個既有 warnings。新增 SEO 測試覆蓋 50 個 sitemap URL、雙語 hreflang、MDX 日期、首頁 metadata／OG 參數、列表內容與語系。50 項本機 HTTP 檢查確認頁面 200、canonical／hreflang 與 www 一致；主首頁及新列表唯一 H1、雙語 390／768／1440px 共 18 組無水平溢位，桌面 Enter／Escape 服務下拉、手機服務連結與 EN 切換均正常。既有 ESG 有兩個 H1、Product 視覺 Logo 無 H1，屬非本清單要求的既有語意改善，未擅自重排。

GSC 驗證 HTML 已存在，不能據此宣稱尚未串接；未取得 Search Console 帳戶報表權限。程式未找到 GA4 Measurement ID 或載入程式，未冒用 ID 或宣稱轉換事件已啟用；這兩項屬 PDF 的獨立數據追蹤設定，需帳戶資訊後驗收。P2 產業新文、網域遷移與排名追蹤不在本次 P0／P1 範圍。參考：[Google lastmod 準則](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)、[Google canonical 準則](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)、[Vercel 網域設定 API](https://vercel.com/docs/rest-api/projects/update-a-project-domain)。驗收證據 `/private/tmp/roll-seo-{tests,lint,build}.log`、`/private/tmp/roll-seo-local-smoke.json`；正式環境候選 `dpl_BLV4fL7tDNR5bAgiZfQJXifamFad`（程式 commit `51804e2`）通過 50 頁檢查後 promote 至正式網域；正式 50 頁亦全部 200 且 metadata／canonical／hreflang 驗證通過。Vercel domain 設定 `rollgrp.com → www.rollgrp.com` 明確為 301，實測首頁、服務深頁與繁中指南附參數均保留原路徑／查詢。回退部署 `dpl_8wxcc2AjRDM8k9abgNC1yUgGTEyv`；回退程式時應一併評估舊 canonical 與網域設定。正式證據 `/private/tmp/roll-seo-{candidate,production}-smoke.json`、`/private/tmp/roll-seo-redirect-check.json`；正式截圖 `rollon-seo-home-production-20261025.png` 位於本 README 所列視覺證據目錄。

## Matchmaking 換照預覽與本人卡片修正（2026-10-25）

修正照片選擇按鈕為 18px、檔名及標籤為 16px、至少 48px 點擊區；上傳中與圖片讀取中提供狀態，圖片失敗完整保留錯誤並可重試。照片上傳成功會刷新本人照片與媒合清單；匿名照片 URL 加上卡片版本，換照後重新抓取伺服器模糊圖，繼續走私人授權端點與 no-store。照片公開開關移到上傳區旁，未勾選會清楚解釋「No photo shared」；上傳不會擅自開啟公開照片或公開卡片。

本人區在未編輯時直接顯示已儲存卡片預覽，草稿／隱藏狀態明示僅本人可見；可見卡片清單納入本人，仍遵守分類、排序、分頁與公開欄位白名單，並標記「你的卡片」。不修改資料庫結構、不更動既有會員內容、不新增套件。完整隔離測試 339 項通過、0 skip，建置與 diff 通過，Lint 0 errors／14 既有 warnings；本人區亦明示未分享照片的原因。候選部署已通過六項唯讀 HTTP 檢查（雙語註冊頁及會員／照片／邀請權限），TypeScript 通過。


正式發布完成：功能提交 `93f0f1dd5349cc5f8ec6f8b76e88b6d94cd21146`，首次正式部署 `dpl_4LwmtojeNGTWwHQWgdr2xuHXfQuL` READY，`https://www.rollgrp.com/dashboard/matchmaking` 已上線。使用全新測試帳號與合成圖片完成 16 項正式流程驗收：JPEG／PNG／WebP、同次上傳重送、真實跨分頁 409、無效／過大／超像素圖片保留舊照、未勾選照片零公開、原圖與模糊圖分流、私人 Blob 直連拒絕、本人卡片與照片不重整刷新、讀圖失敗完整 HTTP／錯誤碼／追蹤碼與重試、隱藏撤回、登出再登入保留照片。390px／1440px 實測選檔按鈕 18px、標籤與檔名 16px、點擊高度 48px，雙語無水平溢位，瀏覽器執行錯誤 0。

第一輪瀏覽器腳本的請求攔截時序使讀圖重試案例未觸發，已先清理資料、調整腳本後重跑，沒有因此修改正式程式；第二輪全部通過。兩輪共建立並清除四個帳號紀錄、16 個私人 Blob，測試卡片／公司檔案殘留 0、登入憑證已清除，20 位既有會員與原有公司／卡片／反思內容指紋一致。沒有 migration、reset、既有會員回填或權限更動。證據：`/private/tmp/roll-photo-fix-production-result.json`、`roll-photo-fix-tests.log`、`roll-photo-fix-browser-final.log`；截圖為既有視覺證據目錄的 `photo-fix-editor-zh-390.png`、`photo-fix-editor-en-1440.png`、`photo-fix-owner-preview.png`、`photo-fix-viewer-mobile.png`。可回退前一正式部署 `dpl_4P7w1VwyhMXHoY57YP4RocsQ3pm1`，不需要資料庫回退。尚未使用實體 iPhone／Safari 驗收，原生選檔文字隨裝置瀏覽器語系顯示；後續只提交本段交付文件。

## 會員邀請與 AI 獎勵（2026-10-25）

正式發布完成：功能提交 `c857be63432880158fd14f0451b553f334848053` 已推送 main，首次正式部署 `dpl_21bBBs7McHMBnooKxnhYNAdy8Kz2` READY，`https://www.rollgrp.com/dashboard/rewards` 已上線；既有未提交工作完整保留，沒有新增套件、寄信、呼叫真實 AI 或建立正式扣款。Rewards 頁提供雙語邀請碼／連結、複製及手動複製替代、本月名額、待抵扣與匿名分頁紀錄；Email／Google 註冊須確認邀請碼，與 rollon 會員註冊碼分開，可同時使用。註冊及邀請綁定同一交易，既有會員不補綁，註冊後不能更換邀請者；不追蹤單純點擊。

固定規則：受邀新會員的首筆真實付款滿 14 天後，雙方各 5 次 AI 獎勵；所有原本有資格購買的付費項目（含 US$5 AI 加購、訂閱與創始年費）均計入，不因邀請而改變購買資格或方案權限。以權威付款時間及台北月份計算，每位邀請者當月最多 10 筆，待發放占名額，超額雙方均不獲獎且不順延，退款不釋放名額。同一受邀帳號／PayPal 付款身分僅一次；可核對的自我邀請拒絕，不因共用 IP 一律拒絕。獎勵進入既有 rewardBalance，不增加積分、不占現有每月 20 次積分兌換上限、不增加付費功能權限、不混入媒合 token；不過期、不提領、不折抵帳單，AI 消耗順序及失敗原路退回不變。

任何已完成部分退款、全額退款或付款撤銷均取消整筆邀請：未發放取消，已發放則先扣可用獎勵，不足只抵扣未來邀請獎勵，不扣付費加購次數、月配額或現金。撤回原本曾抵扣欠額的獎勵時，同步恢復欠額。邀請專用帳本保留 grant／revoke 唯一紀錄，序列交易、固定鎖順序與唯一約束防重送／並發重複入帳；重新核對以 grantedAt 保留發放墓碑，恢復正常不再次加值，核對中退款仍能撤回。刪帳取消未發放案件、會員關聯設空，保留去識別付款指紋與結算墓碑，仍可撤回存續會員的獎勵。

介面：`/api/referrals` GET 只讀本人摘要／分頁、POST 冪等建立碼；`/api/admin/referrals` GET 管理員清單／付款引用，PATCH 以版本及核對理由核准／拒絕；`/admin/referrals` 為實際管理頁。人工核准仍須最新權威交易、正確金額／歸屬／付款身分，不可改獎勵數字或繞過已知重複身分／月上限；拒絕不依賴供應商可用性。會員 DTO 不提供對方姓名、Email、付款引用、付款身分或核對筆記。所有會員寫入沿用登入、同源、限流及歸屬檢查，回應 `{data}`／`{error, code, requestId}`，不共用快取。付款來源查詢失敗顯示「待核對」、安全 HTTP 503／錯誤碼／追蹤碼與自動重試提示，避免誤說尚未付款或要求再次付款；錯誤保留輸入。

付款返回頁、驗章 webhook 與 `/api/cron/referrals` 共用結算服務。返回頁以本版 Next.js `after` 在付款回應後核對邀請，避免獎勵服務延遲讓成功購買看似失敗；webhook 失敗讓 PayPal 重送。Cron 使用 CRON_SECRET、每 15 分鐘執行，分配到期發放／退款重查／待核對／未付款名額，避免未付款註冊餓死已到期案件；只有權威 Capture 或訂閱實際收款交易可認列，ACTIVE／核准／免費授權不算付款。發放前重查狀態，不能核對便保留，不猜測成功。

上線需求：獨立敏感環境變數 `REFERRAL_PAYER_HMAC_KEY` 至少 32 bytes，付款身分以 HMAC 保存；啟用後不可任意更換此 key，未配置時帶碼註冊／新建邀請碼回明確 503，普通註冊維持原狀。先用明確指定目標連線的 SQL 客戶端核對 schema／資料，再一次套用 `prisma/referrals.sql`，之後 generate／配置環境再發布；不可因 shell 宣告 DATABASE_URL 就略過核對 Prisma config 的實際 datasource。該 SQL 僅建立 ReferralAccount／Referral／ReferralPayment／ReferralEntry 四張新表、索引與外鍵，不改寫原表，重跑必須停止，禁止 reset、seed、db push 或 accept-data-loss。PayPal webhook 訂閱須涵蓋 PAYMENT.SALE.COMPLETED／REFUNDED／REVERSED、PAYMENT.CAPTURE.COMPLETED／REFUNDED／REVERSED 與既有訂閱事件；正式環境已只新增敏感 `REFERRAL_PAYER_HMAC_KEY`，原有 35 個環境變數完整比對未變；私人 Blob 原設定保留。live webhook 原 8 種事件保留，補上 5 種收款／退款／撤銷事件，URL 與 webhook ID 不變；核對只在 Vercel 建置內使用既有金鑰，不下載或輸出。一次性建置操作與腳本已自發布原始碼移除。

驗證：新增邀請相關 19 項測試；完整套件以 `env -u ANTHROPIC_WORKSPACE_ID ROLL_REWARDS_TEST_DATABASE_URL=<loopback QA URL> pnpm exec tsx --test --test-concurrency=1 tests/*.test.ts` 執行，344/344 通過、0 skip，保留檔案內明確的併發測試。一般平行全套曾遇既有測驗 fixture 競態，另一次受終端 workspace 變數影響，沒有修改該功能。TypeScript、建置及 diff 檢查通過；Lint 0 errors／14 既有 warnings。真實隔離 PostgreSQL 覆蓋註冊／OAuth／rollon 共存、首筆付款／14 天／跨月／第十筆名額競態、付款身分去重、重送／亂序、部分／全額退款狀態、欠額恢復、AI 預扣與退款競態／失敗原路退回、人工核對、刪帳與跨會員隔離。最終 SQL 在另一個全新遷移隔離庫驗證：51 張原表指紋不變，只新增四張空表，schema diff 無差異，重跑失敗且交易回滾，測試會員 fixture 已清理。SQL SHA-256：`65bcdfa679074b08066da0aeb99d9f94ef9550ca2946a7de7d925e57575a70fc`。

瀏覽器驗收英文 1440px／繁中 390px、鍵盤建碼、無效邀請碼保留輸入、複製失敗替代、503 完整錯誤／重試、會員與管理員分頁；實際 QA 管理員登入後，無付款證據的核准回 409 並保留表單，拒絕可正常儲存。該管理員測試權限與視窗已關閉，額外一個核對帳號與 22 筆分頁 fixture 已精確清除。報告 `/private/tmp/roll-referrals-result.json`，測試／Lint／TypeScript／建置／遷移證據分別為 `/private/tmp/roll-referrals-all-tests-serial.log`、`roll-referrals-lint.log`、`roll-referrals-tsc.log`、`roll-referrals-build.log`、`roll-referrals-migration-result.json`。截圖在 `/Users/eric/.codex/visualizations/2026/10/24/01a16c9d-99d7-7d70-b04b-0325b07f748e/` 的 `referrals-en-1440.png`、`referrals-zh-tw-390.png`、`referrals-admin-review.png`、`referrals-history-page2.png`。

依使用者要求停止 Sandbox，改為正式部署；Sandbox 僅驗證 OAuth 與未核准訂單，未完成真實付款／退款，不能宣稱金流端到端通過。兩個本機測試帳號、一筆邀請、兩筆未付款本機訂單已精準清理，QA 伺服器與結帳視窗已關閉，外部未核准 Sandbox 訂單自然過期。沒有建立正式付款、呼叫真實 AI、替既有會員補綁或發獎。

正式發布以 `7511560` 建立獨立工作樹 `/private/tmp/roll-referrals-production-20261025`，不帶入其他未發布的逐題引導／ICP 修改。發布版本 339 項隔離測試全通過、0 skip（開發工作樹 344 項含另一批逐題引導），TypeScript／建置／diff 通過、Lint 0 errors／14 既有 warnings。候選 `dpl_6ef57zVf4ezLmCZQsDruv4dFVtFB` READY，17 項 HTTP／實際 DB 檢查通過：雙語、建碼冪等、GET 零建碼、Email 帶碼註冊、Google 授權前確認碼、匿名紀錄、未付款零發獎、同源／跨會員／管理員／排程限制。候選兩個新建獨立測試帳號及邀請已清理，沒有付款或獎勵帳本。正式庫交易內比對 51 張既有表內容與欄位指紋完全相同，只新增四張空表，SQL 已套用，禁止重跑。證據：`/private/tmp/roll-referrals-production-db-verification.json`、`roll-referrals-production-webhook.json`、`roll-referrals-candidate-smoke.json`、`roll-referrals-release-tests.log`。

正式驗收再通過 17 項 HTTP／DB 檢查，實際瀏覽器登入獨立測試帳號，中英文 Rewards 均可複製連結、顯示匿名待付款紀錄與 0 獎勵，分享連結確實帶入邀請碼。正式／候選各兩個測試帳號及其關聯均已清除，另清掉只屬測試會員的限流計數；最終四張邀請表皆為空，User／OnboardingProfile／AiAllowance／AiCreditPurchase／FounderOrder／Subscription 與發布前指紋完全一致，沒有替既有會員補綁或改寫付款、額度。全 schema diff 為空、原 35 項環境變數保留、邀請 cron 每 15 分鐘已啟用，apex 仍 307 轉 www；錯誤日誌初查 0 筆。後續僅交付文件提交不改執行邏輯。可回退 `dpl_8cfTpCWo7ka9GFpuMHn9JuR1g8sp`，保留新增表與既有資料，不執行 drop／reset。正式發布證據：`/private/tmp/roll-referrals-production-smoke.json`、`roll-referrals-final-verification.json`、`roll-referrals-production-release.json`；正式畫面截圖為上述目錄 `referrals-production-zh.png`／`referrals-production-en.png`。

剩餘限制：沒有執行正式扣款、真實退款或等待滿 14 天的入帳驗收；取消 Sandbox 後不能把這些列為已實測。應先以少量真實邀請觀察首筆結算與退款撤回，再擴大推廣；付款服務查詢失敗時保持待核對，不要求重複付款。

## rollon會員註冊碼（2026-10-25）

正式上線完成（2026-10-25）：`https://www.rollgrp.com/zh-tw/signup` 已提供 rollon會員驗證碼欄位，正式部署 `dpl_8cfTpCWo7ka9GFpuMHn9JuR1g8sp` 為 READY，提交 `75115605b82bc3e68a2ccae5a143dda2c8cc55ba` 已推送 `origin/main`。候選與正式網域各通過 13 項檢查，正確的既有碼已由 Production 後端接受、錯碼拒絕、跨站拒絕；檢查僅使用 Google 授權起始端點驗碼，不建立正式會員、不呼叫第三方 Google 授權或付款。兩輪驗收的合成 Email 均確認沒有帳號；會員與付款只在本機隔離環境做完整成功流程。正式手機註冊頁有欄位且無水平溢位，apex 保留 307 導向 www。候選與正式錯誤日誌初查各 0 筆。完整發布紀錄在 `/private/tmp/rollon-production-release.json`。

新增單組、可重複供新會員使用的註冊兌換碼；Email 與 Google 註冊均可選填，正確碼建立 `rollonMember=true`、`plan=pro` 的帳號，會員方案頁與管理後台註記「rollon會員」。這是永久 Pro 授權，不建立 PayPal 訂閱、不偽造 ACTIVE、不依賴試用期限；付費訂閱到期或關閉全站測試不會移除會員標記。享現有 Pro 功能與每月 NOVA 額度，不等於無限 AI。既有帳號不藉登入兌換。錯碼／非字串／配置缺失會顯示錯誤並拒絕建立帳號；空白不兌換、沿用既有註冊。

服務端環境變數 `ROLLON_SIGNUP_CODE_SHA256` 保存驗證碼去除頭尾空白、轉大寫後的 SHA-256 十六進位雜湊；原碼不可放進 README、Git、公開前端或 NEXT_PUBLIC 環境變數。Google 使用同源 POST 傳碼，僅存入 10 分鐘 HttpOnly OAuth cookie，callback 再驗碼，成功或失敗都清除該 cookie；不把碼放進 URL 或傳給 Google，且只授予新建帳號。兩種入口共用註冊 IP 限流。移除或替換環境雜湊可停用舊碼，已兌換資格保留。

已隨機產生一組碼，僅將其雜湊加入本機已忽略的 `.env.local`；原碼私下交付。使用者已授權正式發布：以線上 `f80e356` 為基底的獨立 `codex/rollon-production` 工作樹只帶入本功能，排除其他未發布變更；正式 DB 已完成交易內比對：51 張既有表內容與原欄位均未改變，只新增 `User.rollonMember BOOLEAN NOT NULL DEFAULT false`，既有帳號升級數為 0。34 個既有環境變數完整比對未變，只新增 Production Secret `ROLLON_SIGNUP_CODE_SHA256`。保護驗證紀錄為 `/private/tmp/rollon-prod-db-verification.json`；SQL SHA-256 `986f916c91713d9848b91f4aa404ce40dfdd4b6e793d94ce41efe4e1729d5c13`。純新增 SQL 已在 loopback 隔離庫 `roll_rewards_qa_matchmaking_20261024` 成功驗證。

正式 DB 已套用新增欄位腳本，請勿重跑。其他新環境上線前先在目標 DB 執行純新增欄位腳本 `pnpm exec prisma db execute --file prisma/rollon-member.sql`，再 `pnpm exec prisma generate`，配置雜湊後發布。腳本只新增 `User.rollonMember BOOLEAN NOT NULL DEFAULT false`，不更新／回填既有會員或訂閱，不執行 db push、reset、seed 或 accept-data-loss；重跑會停止。此碼可被轉傳，應私下發給指定對象；目前不包含單次使用、次數限制或後台碼管理。新增測試涵蓋驗碼、Email／Google 註冊、錯碼零寫入、既有帳號不升級、限流與永久權限，並補上管理後台標記、重複 Pro 訂閱拒絕、NOVA 額度及 Investor Portal 不誤升權測試。

驗證：本機隔離 PostgreSQL 完整測試 325 項全數通過，零跳過；執行時移除外部 `ANTHROPIC_WORKSPACE_ID`，避免既有 AI 測試的固定 options 斷言受主機環境影響。TypeScript、正式建置與差異檢查通過；Lint 零錯誤、14 個既有警告。瀏覽器驗證雙語註冊欄位、Email／Google 入口的錯碼顯示與保留輸入、正確碼註冊轉入 onboarding、隔離資料庫中的 Pro／會員標記且無訂閱或試用、會員方案頁的永久 Pro 與每月 150 次額度、390px 無水平溢位。成功建立的隔離測試帳號驗證後清理；開發驗證未使用真實會員或執行第三方付款；後續正式發布與純新增 DB 變更狀態以上方紀錄為準。

發布版本獨立驗證：320 項隔離測試全數通過、零略過，TypeScript 與 diff 檢查通過；數量少於開發工作樹的 325 項，因排除另一批逐題引導介面。候選 `dpl_2BANWhQpGijU7XdfUPknQrfvzyGq` 使用 Production 環境但先不切換正式網域，驗證後推送相同提交至 main，由 Git 整合建置正式版本；可回退前一正式部署 `dpl_AHMt5YQvxb9huGyVoHm5tzA6cTm8`，保留新增欄位。

## Matchmaking 與 Mindset（2026-10-25）

正式發布完成（2026-10-25）：`https://www.rollgrp.com` 已提供 Matchmaking／Mindset，`rollgrp.com` 保留導向 www。正式部署 `dpl_AHMt5YQvxb9huGyVoHm5tzA6cTm8`（`roll-b37u0d7r3`）為 READY，程式提交 `f80e3564e4ddb680908c98c92edc682256fbfae4` 已推送 `origin/main`。候選 `dpl_AXpTokfdMHk2EAurus4sNHe8UUJ6` 與正式網域各通過 19 項入口／登入／同源檢查；正式部署錯誤日誌初查 0 筆，綜合發布紀錄在 `/private/tmp/roll-matchmaking-production-release.json`。必要時可回退先前 `dpl_FLZQNXCZvZeEYYLSgyUXAGuTa5Td`，保留新增表，不執行破壞性 SQL。

正式 DB 新增 SQL 已套用：交易內以 SHARE lock 與前後內容指紋／欄位比對確認原有 49 張表未改變，僅新增兩張空表；Prisma schema 比對無差異。SQL SHA-256：`7dd413331e5bfacebe49e83461bfb40f02f94b0f48dbba2ea7656ed9b05231f2`。驗證紀錄在受保護的 `/private/tmp/roll-release-db-verification.json`，部署用暫存正式環境檔已清除。私人 Blob 真實寫入／授權讀取 200、匿名讀取 403，內容逐位元一致，僅刪除自行建立的驗收檔案。既有 33 個環境變數逐一比對未改變，只新增 Production 的媒合 Blob token。

發布範圍（2026-10-25）：已核對正式基底為 `16b2604`，發布工作樹獨立於目前未提交工作。只帶入 Matchmaking／Mindset 與訪談辨識相容修正，不夾帶前一批逐題引導介面；發布版本（不含未發布的逐題引導）的 313 項隔離測試全數通過、Lint 零錯誤／14 個既有警告。已建立新加坡 Private Blob `roll-matchmaking-photos`（`store_4shuuLOs6TK60mul`），只連結此專案 Production，環境變數為 `MATCHMAKING_BLOB_READ_WRITE_TOKEN`，未更換既有公開 CMS 或 Investor Blob。

Community 改為可使用的 Matchmaking，另新增所有登入會員可用的私人三題 Mindset 反思；側欄品牌文字為 NOVA AI。會員入口 `/dashboard/matchmaking`、`/dashboard/mindset`（繁中加 `/zh-tw`），管理員審核 `/admin/matchmaking`。首輪建立真實會員供給，不包含聊天、介紹請求、token、購買、AI 教練、代建會員或自動公開既有會員；不更動 Rewards、AI 額度或既有 Investor Portal。保留原有未提交的訪談／ICP 修改，沒有新增套件。

媒合開放創辦人、mentor、投資人、夥伴、買家，各會員一張卡片；分類為 For you、Mentorship、Collaboration、Investors、Partners、First customers。完整資料可先存私人草稿，必須預覽、選擇公開欄位並另外勾選同意才上線。創辦人公開前需三家不同公司的有效 discover／Prospect 訪談：使用既有 insight schema 與公司名稱正規化，跨工作區去重；其他角色需完整資料與本人同意。修改公開卡片會立即更新已公開內容，再公開時重新檢查門檻；隱藏立即拒絕他人卡片／照片讀取。

匿名 DTO 以白名單逐欄建構，不提供姓名、公司名稱、Email、LinkedIn、Blob 路徑、完整 deck、訪談原文或 Mindset。自行填寫的介紹／可提供／尋找協助在此編輯；已勾選的正式公司介紹、ICP、目標市場隨 Profile 更新，未勾選欄位始終隱藏。獨特介紹仍可能讓他人推知身分，不承諾完全匿名。平台紀錄與會員自述明確標示，付費客戶來自既有 first_sales 回報，不冒稱獨立驗證。投資人／買家驗證與 Roll On 推薦只由管理員設定；換角色清除原角色驗證，不自動發放 Nova Verified。

排序依媒合頁實際活躍時間，7／30 天分組，組內最近活躍優先、ID 穩定排序；同會員每 24 小時最多更新一次，不冒稱整站登入紀錄。不活躍卡片僅淡化照片區至 55%，文字保留可讀對比。推薦理由只用可公開欄位的正規化產業／市場完全相符，不做文字推測或顯示百分比。

Mindset 固定三題：目前卡點、可控制的事、下一個小行動。至少一題、每題最多 2,000 字，審閱後另按確認才儲存；可分頁回顧、修改、刪除。僅本人可存取，不進 AI、媒合、Investor Portal 或 roadmap。UUID／雜湊防止回應遺失後重試重複建立；版本衝突保留輸入、顯示最新內容，比對後仍需另按確認。刪除移除文字並保留最小重送墓碑；不把敏感草稿寫進 localStorage。

API：`/api/matchmaking` 分類／分頁、`/me` 草稿／公開／隱藏、`/activity` 活躍、`/members/[id]` 匿名詳情；`/api/mindset` 與 `/[id]` 提供本人反思 CRUD；`/api/admin/matchmaking` 提供管理員標章審核。各寫入 route 在入口直接檢查同源，再執行登入、歸屬、限流及驗證；回應不共用快取，前端保留完整可公開錯誤、HTTP 狀態與追蹤碼，不外洩堆疊或憑證。

照片需獨立 Private Blob store 的 `MATCHMAKING_BLOB_READ_WRITE_TOKEN`，不能使用公開 CMS 的 token；未配置會明示錯誤，仍可無照片上線。接受 JPEG／PNG／WebP，上限 3 MiB、2,000 萬像素，multipart 在解析前逐塊限量，無 Content-Length 也不能繞過。沿用 Sharp 旋轉、去除 metadata，先縮小再模糊；原圖僅本人可讀，其他會員僅能經授權端點讀取可見卡片已選擇公開的模糊圖。上傳失敗／版本衝突保留舊照片；失敗造成的未關聯檔案留在私人空間，不自動刪除其他資產。

資料庫新增 `MatchmakingProfile`／`MindsetEntry`，單次純新增腳本為 `prisma/matchmaking-mindset.sql`。上線先比對 schema 並在隔離 DB 驗證，再於指定環境執行 `pnpm exec prisma db execute --file prisma/matchmaking-mindset.sql`；腳本重跑應停止，不假設現有結構正確。禁止 reset、accept-data-loss、覆寫正式會員或自動 seed。已先在本機 loopback、`roll_rewards_qa` 開頭的隔離庫驗收，再以同一份 SQL 套用正式庫；請勿重跑新增表腳本。發布交易內確認原有 49 張表內容及欄位未變，新表起始皆為空，沒有 seed、回填或更動現有會員。

驗證：`tests/matchmaking-mindset.test.ts` 新增 15 項白名單、去重、同意、角色審核、照片、反思、分頁／排序及併發測試；完整測試 318 項全數通過、零略過。沿用 `ROLL_REWARDS_TEST_DATABASE_URL`，測試只清理自行建立帳號，不假設庫內沒有其他合成資料。純新增 SQL 已在原 schema 的另一個隔離庫成功套用，Prisma 比對完整 schema 無差異。TypeScript、建置與差異檢查通過；Lint 0 errors／14 個既有 warnings。

瀏覽器以實際產品與隔離帳號驗收雙語 × 390／1440px，無水平溢位或頁面執行錯誤；另驗證鍵盤預覽、確認前零寫入、502 已落庫但回應遺失後沿用 UUID 重試、409 比對後另按確認、公開／隱藏、匿名手機個人頁、跨會員反思隔離、未登入拒絕與管理員實際審核儲存。證據：`/private/tmp/roll-matchmaking-browser-results.json`；截圖位於 `/Users/eric/.codex/visualizations/2026/10/24/01a16c9d-99d7-7d70-b04b-0325b07f748e/`，包含 `matchmaking-en-1440.png`、`mindset-zh-tw-390.png`、`matchmaking-zh-detail-mobile.png`、`matchmaking-admin-review.png`。照片使用真實 Sharp 與私人 Blob 記憶體替身測試，本機測試未呼叫正式 Blob、AI 或寄信；發布時另完成私人 Blob 真實寫入／授權讀取 200／匿名拒絕 403／內容比對／驗收檔清理。以下追加正式會員介面的完整照片流程驗收，不使用既有會員帳號。

正式照片端到端驗收完成（2026-10-25）：在 `www.rollgrp.com` 以公開註冊介面建立獨立上傳者／瀏覽者帳號，使用無真人的合成圖片，真實完成草稿、JPEG／PNG／WebP 上傳與替換、桌面英文預覽及 390px 繁中匿名頁、照片欄位公開、隱藏、登出與重新登入。原圖去除 EXIF，只有本人可讀；模糊圖為伺服器產生的 480×480 衍生圖，並核對其他會員回應與衍生圖完全一致。未勾選照片時即使卡片公開仍回 404；隱藏立即使其他會員的卡片／照片回 404，未登入回 401、直接 Blob 網址回 403，授權照片回應為 `private, no-store`。偽造 PNG、SVG、超過 3 MiB、超過 2,000 萬像素皆回 400 且保留舊照片；真實跨分頁 409 需比對後再重試。成功上傳後僅在瀏覽器模擬 502 回應遺失，沿用相同 UUID／版本重送回 200，沒有新增重複檔案；不是正式伺服器發生 502。頁面執行錯誤與本次部署近 30 分鐘 error 日誌均為 0。

清理總核對：包含測試工具修正後重跑的四輪，共 8 個獨立測試帳號、14 個私人照片檔及 3 筆帳號專屬登入限流紀錄均已清除；卡片、Profile、Mindset 與照片殘留皆為 0，舊 session 已無權限，測試密碼與暫存正式環境檔已移除。既有 20 位會員及 `User`／`OnboardingProfile`／`MatchmakingProfile`／`MindsetEntry` 四表內容指紋前後一致，共用 IP 安全計數不動；沒有 schema 更新、重設、AI 呼叫、寄信或更動會員權益。完整去密驗收紀錄：`/private/tmp/roll-photo-e2e-result.json`；截圖為上述目錄的 `production-photo-e2e-owner-preview.png`、`production-photo-e2e-viewer-mobile.png`。本輪僅更新本文件，沒有重新部署。另確認現有一般刪帳號端點尚未自動清除媒合照片（包含替換後舊檔）；這次是在刪除自建帳號前，依精確卡片 ID 清除其整個私人照片前綴並核對為空，不能把測試清理當成產品已具備完整照片生命週期清理。

本機驗收完成後已停止 QA 伺服器，僅依 fixture 主鍵清理五個自行建立的瀏覽器合成帳號；保留隔離資料庫結構與截圖，不更動其他會員資料。測試／Lint／TypeScript／建置紀錄分別在 `/private/tmp/roll-matchmaking-all-tests.log`、`roll-matchmaking-lint.log`、`roll-matchmaking-tsc.log`、`roll-matchmaking-build.log`。

## 客戶訪談與 ICP 逐題引導（2026-10-24）

客戶訪談紀錄與 ICP 改為一次一題，已填資料不重問，可選「不知道／跳過」、查看摘要並逐項修改，最後確認才呼叫正式儲存 API。回答、目前題目與已跳過項目沿用會員本機草稿，重新開啟可續填；固定引導不呼叫 AI、不消耗分析額度。沿用原雙語、元件樣式、資料格式、AI 分析與儲存 API，不新增套件或資料庫結構。

訪談先收完整筆記；已有筆記就不再追問四項細節，已有結構化回答則只補缺少的項目。編輯已存紀錄直接顯示摘要，不要求重填。未知姓名可留白，以公司作為紀錄標題；仍須能以姓名或公司辨識紀錄，任務／探索工作區另須公司及實際回答或筆記才計算進度。選填分類、角色、價格、地區與任務關聯保留在摘要的展開區。草稿可恢復未填完的身分、價格與幣別，正式儲存仍通過原驗證，版本衝突及失敗保留輸入與同一新增請求識別碼。

ICP 帶入已存客戶、問題與現有解法，AI 建議也沿用公司檔案的產品介紹；保留客戶階段、市場與管道，不從公司所在地猜客戶市場。空白／跳過不清空已存欄位，未修改時保留原摘要；選擇起點不寫入工作區，AI 產生的方向需採用、審閱及確認才儲存。原 POLARIS 入口統一指向逐題引導，進階手動編輯保留。草稿記住原 Profile 版本，跨分頁變更須比較後再確認；Profile 更新不重新掛載引導，完整 HTTP 錯誤與追蹤碼不會被清除。儲存成功停留摘要，不立刻重啟問題。

驗證：`pnpm exec tsc --noEmit`、最新 `pnpm build`、`git diff --check` 通過；`pnpm lint` 為 0 errors／14 個既有 warnings。完整測試 226 項：216 通過、10 項隔離資料庫測試因未提供專用資料庫而略過。首次一般 `pnpm test` 有一項既有 Action Plan 測試假設未設定 Anthropic workspace，與執行環境變數衝突；以 `env -u ANTHROPIC_WORKSPACE_ID pnpm test` 隔離該變數後全數通過，未更改正式環境設定。新增回歸測試涵蓋雙語逐題／跳過／修改／最後確認、草稿型別與未完成價格恢復、空白證據拒絕、ICP 空白欄位保留、會員產品資料隔離與元件生命週期。

瀏覽器以實際元件、實際建置 CSS 及記憶體 API 替身驗證：已有公司／回答不重問、未知姓名跳過、完整筆記直達摘要、確認前零寫入、重整續填、502 完整錯誤與重試沿用請求識別碼、ICP 已存欄位及產品介紹帶入、409 保留錯誤／追蹤碼與草稿、比較後仍需另按確認，成功停留摘要。雙語及 390px 手機／1440px 桌面無水平溢位，檢查期間瀏覽器無警告或執行錯誤。證據：`/Users/eric/.codex/visualizations/2026/10/24/01a16c04-d9c3-7422-9659-99d8601b83c5/icp-guided-mobile.png`、同目錄 `interview-guided-review.png`；測試、Lint、建置紀錄在 `/private/tmp/roll-guided-*-final.log`。未呼叫真實 AI 或連線寫入會員資料，未執行 migration／seed／資料回填，未 push 或部署；不將替身驗收宣稱為正式資料庫端到端驗收。

## NOVA AI 入口與聯絡資訊調整（2026-10-21）

五頁官網桌面／手機導覽及頁尾的 NOVA 入口改為「NOVA AI」。公開聯絡區移除手機，新版與既有頁尾都不渲染號碼；既有頁尾也不再將 CMS 手機欄位傳給瀏覽器。同步移除共用 LocalBusiness／FAQ 結構化資料及 `llms.txt` 的手機號碼，保留 CMS 原始資料，不寫入資料庫。預約聯絡區新增使用者提供的「Free 30-min call — see if Asia is the right market for you.」，繁中同步翻譯，使用 13px、`#8a7a7c`、上距 12px；文案沿用 HomeV10 CMS 編輯。提供的 HTML 僅有說明文字，未包含預約日曆或網址，繼續使用現有聯絡表單。沿用正式發布授權更新正式站。

驗收：`pnpm test` 204 項（195 通過、9 項隔離資料庫測試略過）、`pnpm exec tsc --noEmit`、`pnpm build` 與 `git diff --check` 通過；Lint 0 errors／14 個既有 warnings。共用頁尾測試加入 CMS 有手機資料仍不輸出、NOVA AI 與雙語通話說明驗證。瀏覽器確認雙語 390／1024／1440px 無水平溢位，說明文字實際為 13px／`#8a7a7c`／上距 12px，手機選單 NOVA AI 保留語系。17 項本機 HTTP 檢查涵蓋五頁雙語、產品、ESG、指南與 llms.txt，完整回應（包含結構化資料及傳給瀏覽器的資料）無手機號碼。未提交正式聯絡表單，未接入預約日曆，也未修改 CMS 原始資料或 SaaS 會員品牌文案。

## 導覽名稱調整（2026-10-20）

五頁共用導覽的 `HomeV10.nav.taiwan` 改為英文「Why Taiwan」、繁中「為何選擇台灣」，桌面與手機選單共用同一翻譯，維持既有 CMS 編輯機制。路由 `/taiwan`、`/zh-tw/taiwan` 保留，避免既有連結與搜尋網址變動。不修改資料庫。`pnpm build` 與 `git diff --check` 通過；瀏覽器確認英文桌面 1024／1440px 無水平溢位，點擊 Why Taiwan 到 `/taiwan`，繁中手機選單顯示「為何選擇台灣」並連到 `/zh-tw/taiwan`。沿用既有正式發布授權推送部署；此次僅改兩個翻譯值，未新增程式邏輯、測試或套件，未重跑完整測試套件。

## 頁尾入口補回（2026-10-18）

五頁雙語共用頁尾補回 Instagram、LinkedIn 與三篇既有深度指南。社群網址讀取 CMS `contactInfo.instagram`／`linkedin`，缺值沿用既有品牌網址；明確清空則隱藏，非 HTTP(S) 網址不渲染。三篇文章沿用原網址與語系，新增頁尾標籤可由 HomeV10 翻譯編輯。不改文章、資料庫或 NOVA 既有頁尾；此次依使用者正式發布授權更新正式站。

驗收：`pnpm test` 203 項（194 通過、9 項隔離 DB 測試略過）、`pnpm exec tsc --noEmit`、`pnpm build`、`git diff --check` 通過；Lint 0 errors／14 個既有 warnings。新增替身測試涵蓋雙語文章／NOVA／語言連結、CMS 社群覆寫、清空與非法協定。瀏覽器檢查雙語 390／768／1440px 無水平溢位，確認社群網址、手機排版、可見鍵盤焦點與指南實際開啟。未提交正式 CMS 或表單資料，未重新稽核文章內容與搜尋排名。

## 正式發布（2026-10-18）

使用者已授權將本次五頁雙語官網、NOVA 入口與新版 CMS 全部推送正式版；先前「僅本機、不 push、不部署」為前期驗收限制，本次授權已取代。發布前合併最新 origin/main 的 NOVA 會員功能，執行完整測試、Lint 與建置；以正式環境候選部署驗證後切換網域。此改版不執行資料庫 migration、seed、重設或既有資料覆寫。正式已發布：Vercel `dpl_47Sb5HoeoF5zLS3b4RaFyXdeoKJg`（`roll-bj9nq7taw`），程式 commit `33a7127`；先以 `--prod --skip-domain` 建立 Production 候選，驗證通過後 promote 至 `https://www.rollgrp.com` 與 `https://rollgrp.com`。先前可回退版本為 `dpl_54KaVGgsjyc1EDNSoidLKXEKtANX`。

發布前 `pnpm test`：202 項／193 通過／9 項隔離資料庫測試略過；`pnpm lint`：0 errors／14 個既有 warnings；本機與 Vercel Production 建置成功（376 靜態頁）。候選及正式網域各完成 15 項路由檢查：五頁雙語有新版標記、唯一 H1、NOVA 連結與正式 canonical；兩個 NOVA 產品頁正常；CMS 頁面未登入導向登入頁、設定 API 回 401；sitemap 含新版頁面。43 張去重圖片全部 200，公開頁面無 CMS 錯誤提示。正式首頁 1440px 無水平溢位，瀏覽器確認為新版。執行錯誤日誌初查未發現 error。

正式 CMS 管理入口：`https://www.rollgrp.com/admin/website`；保留原管理員登入。未操作正式 CMS 上傳／儲存及聯絡表單送出，相關寫入流程沿用替身測試結果，不宣稱已完成正式寫入驗收。發布證據：`/private/tmp/rollon-{candidate,production}-smoke.json`、`/private/tmp/rollon-release-{tests,lint,build}.log`；截圖 `rollon-production-20261018.png` 位於本 README 下方所列視覺證據目錄。

## 五頁 PDF v10 改版（2026-10-15）

範圍更新：依使用者最新確認，完整實作 PDF 的 Home、Approach、Case studies、Taiwan、About 五個獨立頁面，中英文同步。路由 `/`、`/approach`、`/cases`、`/taiwan`、`/about`，繁中加 `/zh-tw`。新版共用 Inter、導覽、CMS 聯絡資料與表單；語言切換保留所在頁面。首頁三步驟改連新 Approach/Taiwan 頁，完整案例改連 `/cases#medix`，避免導向既有草稿。既有 ESG、NOVA 產品與會員內容保留；後續補上 NOVA 導覽入口與新版官網 CMS 管理。只沿用素材或取出 PDF 原始圖片，不生成替代照片，不修改資料庫、不 push、不部署。

新增 36 張 PDF 原圖於 `public/rollon-v10/`（約 6.27 MB），涵蓋案例、活動、合作夥伴、社群與團隊；原有 Medix 展會照與 NOVA Logo 繼續使用。新增 `ApproachV10`、`CasesV10`、`TaiwanV10`、`AboutV10` 翻譯 namespace，沿用 CMS 編輯；獨立 metadata、canonical、中英文 alternates、一小時 ISR 與 sitemap 已補齊。

PDF 中的 Taiwan SPCA／StrayKind 外部連結原樣保留；NOVA 入口維持目前語系。所有 Book a call 與 Plan a similar launch 連當頁聯絡表單；首頁 See our work 連 `/cases`。五頁主內容的 351 個中英文翻譯鍵一致，四個新 namespace 的所有可見文案已逐項核對渲染內容；英文原文完整保留，繁中逐段翻譯。

### NOVA 入口與新版 CMS 補齊（2026-10-16）

NOVA 既有 `/product` 頁持續使用；五頁桌面導覽、手機選單、頁尾新增可見入口並保留語系。新版照片／Logo 改用各頁 `rollonV10.*` 設定與 PDF 預設素材，未設定時不需寫入資料庫。新增 `/admin/website`：分頁選取五頁、替換照片／Logo、編輯各頁中英文、連結 NOVA 文案與產品預覽；聯絡資訊及收件箱保留原入口。沿用 Setting JSON、登入驗證、上傳與快取失效，不新增 schema 或自動寫入資料。圖片設定限制為各位置預設素材或合法 Blob 圖片；上傳不刪除舊圖，送出期間避免重複儲存。管理表單保留完整公開錯誤、HTTP 狀態及追蹤碼。新增案例數字的翻譯欄位，五頁共 351 個文案鍵。NOVA 產品頁的 Events 舊首頁錨點改連 `/cases#ecosystem`。驗證完成：`pnpm exec tsc --noEmit`、`pnpm lint`（0 error／14 個既有 warning）、`pnpm test`（197 項，190 通過、7 個資料庫測試略過）、`pnpm build`（367 靜態頁，新增管理頁正常編譯）及 `git diff --check` 通過。

瀏覽器驗證五頁中英文的導覽／頁尾 NOVA 連結、首頁 390／768／1024／1280／1440px 無溢位，實際點擊英文桌面與繁中手機入口均到既有產品頁。`/admin/website` 未登入時正確導向管理員登入。`tests/rollon-cms.test.ts` 使用替身驗證五頁管理頁資料、44 個圖片位置、非法圖片輸入、登入保護、儲存與快取失效、防重送、上傳期間禁止儲存、錯誤保留與重試；沒有連線寫入資料庫或上傳 Blob。**尚未登入正式 CMS 執行真實上傳／存檔端到端驗收**，不可將替身測試當成正式儲存測試。

本機入口：`http://localhost:3002/`；NOVA：`http://localhost:3002/product`（繁中 `/zh-tw/product`）；新版 CMS：`http://localhost:3002/admin/website`。新版五頁圖文請由「新版官網」管理；原有服務／活動／客戶／案例清單保留供既有內容使用，不控制 PDF 五頁版面。NOVA 原有 Product 文案、會員、方案與帳戶功能保留。新增導覽證據：`/Users/eric/.codex/visualizations/2026/10/15/01a13fba-5559-7d73-9294-4c8e75250e85/rollon-nova-navigation.png`。未部署、未 push、未修改 schema 或既有資料。

### 五頁最終驗收

- 設計來源：`/Users/eric/Downloads/ROLL_ON_Website_v10_5pages.pdf` 五頁。原稿依序為 1440×4823、1440×5285、1440×6264、1440×3699、1440×5870px。實作全頁依序約 1440×4834、1440×5295、1440×6278、1440×3711、1440×5881px。截圖 CSS viewport 為 1440×6500、密度 1，裁去頁尾後空白；Display P3 截圖轉 sRGB 後與來源並排，空表單、選單關閉、圖片完整載入。
- 五個必要面向皆已核對：Inter 字重／字級／換行、1200px 內容寬／留白／段落節奏、PDF 色票、原始圖片／裁切與清晰度、完整英文及繁中文案。Home 與 About 的主要段落邊界與來源一致；Approach／Taiwan 約 1px、Cases 約 2px 的累積差異屬 P3 像素取整差異。五頁額外頁尾高度來自語言切換。保留 PDF 內容與數字，未另行改寫商業主張。
- 比較歷史：第一輪修正內頁 Hero 間距、Approach 卡片換行與方案間距；第二輪修正 Medix 圖庫列距、活動照片裁切、Taiwan 內文字級與 About ESG 卡片位置；第三輪修正繁中手機 Hero 孤字換行、英文平板強制斷行與手機活動照片單欄。修正後重新擷取、並排核對全頁和首屏／服務／價格表／圖庫／社群／ESG／團隊等局部。
- 視覺證據目錄：`/Users/eric/.codex/visualizations/2026/10/15/01a13fba-5559-7d73-9294-4c8e75250e85`。五頁總覽 `rollon-five-pages-overview.png`；每頁完整截圖 `rollon-{home,approach,cases,taiwan,about}-five-page-final.png`；每頁 PDF 左／網站右對照 `rollon-{home,approach,cases,taiwan,about}-pdf-comparison.png`。局部與手機證據在 `/private/tmp/rollon-*-final-detail-*.png`、`/private/tmp/rollon-zh-approach-mobile-final.jpg`、`/private/tmp/rollon-tablet-table-final.jpg`。
- 五頁 × 中英文 × 390／768／1440px，共 30 組：無頁面水平溢位、缺失翻譯、損壞圖片或重複 H1。四個內頁另驗收 1024／1280／1920px，內容寬依序為 853.33／1066.66／1200px，桌面同步縮放正常。PDF 未提供手機／繁中視覺稿，這兩者採相同設計系統與可讀性重排，不強制維持英文桌面換行。
- 實測桌面五頁導覽、See our work、手機選單、Escape 關閉及焦點返回、繁中案例切英文後仍停在 `/cases`、聯絡錨點與空表單必填驗證。比較表在窄螢幕獨立水平捲動，具標籤及鍵盤焦點，ArrowRight 可操作；無整頁溢位。所有預覽 console 無 error；Product 保有 NOVA 主題、ESG 不掛新版樣式。
- `pnpm exec tsc --noEmit`、本次檔案 ESLint、`git diff --check` 通過。全域 `pnpm lint` 通過（0 errors、14 個既有 warnings，位於 Auth／Dashboard／舊 Navbar／TaiwanMap）；本次新元件無 warning。`pnpm test` 共 191 項，184 通過、7 項隔離 DB 整合測試跳過。表單 8 項 fake-fetch／元件測試涵蓋成功、400、429、500 追蹤碼、網路／非 JSON 失敗、保留輸入及重複送出；未提交正式聯絡資料。最後 `pnpm build` 成功產生 367 個靜態頁面。
- 本機啟動：`pnpm dev --hostname localhost --port 3002`。五頁均由頂端導覽進入，語言切換位於頁尾與手機選單。未修改 schema、seed 或既有資料，未 Git push 或部署；唯一文件仍為 README。

final result: passed（五頁已無待修 P0／P1／P2；P3 為文字渲染／圖片壓縮及 1–2px 取整差異。既有 `/cases/medix` 草稿保留，但新版導覽與案例入口使用已完成的 `/cases#medix`。）

下列為第一階段只做首頁時的歷史紀錄；五頁現況以上述最終驗收為準。

### 第一階段首頁紀錄

只還原 `ROLL_ON_Website_v10_5pages.pdf` 第 1 頁；英文 `/` 與繁中 `/zh-tw` 同步改版。首頁改用專用 `HomeV10` 元件與 CSS module：酒紅雙欄 Hero、四個客戶 Logo、品牌／銷售雙卡、Think／Execute／Land、Medix 案例、核心理念、聯絡表單及頁尾。桌面以原稿 1440px（內容 1200px、左右 120px）為基準，Inter 字型僅作用於新版首頁；共用 Navbar／Footer 與 NOVA 產品、會員、後台頁面不改版。

素材沿用既有 `Medix.png`、`Max.png`、`inspo.png`、`Teotihuacan.png`、`IMG_0418.JPG`；`public/home-v10/taipei-101.jpg` 直接取自提供的 PDF 原始內嵌照片，未生成替代圖片。新版文案放在中英文 `HomeV10` namespace，沿用 CMS 翻譯覆寫及失效機制，不覆寫舊翻譯或資料表。保留 metadata、canonical 與一小時 ISR；首屏使用唯一可見 H1，移除無對應可見 FAQ 的首頁 FAQ JSON-LD。

導覽 Home／Approach／Case studies／Taiwan 連首頁對應區塊；About 連既有頁面。所有 Book a call 連 `#contact`，Medix 連既有案例頁，三步驟連既有市場進入／通路開發／台灣指南，維持語系。低於 1024px 收合導覽，低於 768px 單欄；語言切換放頁尾與手機選單。

聯絡資訊仍讀 CMS `contactInfo`，表單沿用 `POST /api/contact`、honeypot 與既有驗證。前端顯示完整 API 回傳錯誤、HTTP 狀態與追蹤碼；失敗保留輸入、送出中阻擋重複請求。非預期後端錯誤沿用安全訊息與追蹤碼，不把連線憑證或內部堆疊回傳瀏覽器。驗收使用 fake fetch，不寫入正式聯絡訊息。此改版不修改資料庫、不執行 seed／migration、不推送或部署。

本機預覽使用 `pnpm dev --hostname localhost --port 3002`，網址 `http://localhost:3002/`、`http://localhost:3002/zh-tw`。這版 Next.js 會把 loopback URL 正規化為 localhost；若用 `--hostname 127.0.0.1` 啟動，default locale 的 `/ → /en` 可能被當成跨 origin rewrite，繼而 `/en → /` 循環，因此啟動參數與預覽網址都使用 localhost，無須修改 proxy 或 localePrefix。

2026-10-15 長版比例修正：使用者指出本機與 PDF 比例不同，重新檢查發現舊版只在 1440px 對齊；1280px 時內容仍寬 1200px、照片仍寬 498px，但主標題已縮小，導致左右留白、圖片／文字比例與整頁長度不一致。桌面 1024–1439px 現改用 `--home-unit: min(1px, calc(100vw / 1440))` 統一計算欄寬、字級、留白、卡片、圖片與圓角；不使用 CSS zoom／transform 縮小整個網頁。1440px 以上保留 1200px 最大內容寬，1023px 以下沿用平板／手機重排。原平板樣式上限同步由 1199px 調為 1023px，避免覆蓋桌面縮放規則。本次仍只包含 PDF 第 1 頁完整長版，未合併其他四頁，未部署或寫入資料庫；修正後另驗收 1024／1280／1440／1920px。

比例修正驗收：1024px 內容寬 853.33／左距 85.34／照片寬 354.13／頁尾起點 2929.63；1280px 為 1066.66／106.66／442.67／3662.19；1440px 為 1200／120／498／4120；1920px 為 1200／360／498／4120。各桌面寬度無橫向溢位，繁中 390／768／1280px 複驗亦無溢位，console 無 error，`pnpm build` 與 `git diff --check` 通過。1280px 的完整原稿／修正版並排圖在上述視覺證據目錄 `rollon-home-long-comparison.png`（左 PDF、右網站，兩側相同寬度）；完整網站為 `rollon-home-long-1280.png`。此輪修正 CSS 比例，未更動表單邏輯，未重跑無關的資料庫整合測試。

### 首頁設計與功能驗收

- 設計來源：`/Users/eric/Downloads/ROLL_ON_Website_v10_5pages.pdf` 第 1 頁，1080×3617.04pt，由 1440px 原始版面縮製；來源比對圖為 1440×4823px。英文瀏覽器 CSS viewport 1440×4823、密度 1，全頁截圖 1440×4834；額外高度來自已確認的頁尾語言切換。所有圖片與字型已載入，空表單、選單關閉狀態。
- 最終全頁與原稿並排證據：`/Users/eric/.codex/visualizations/2026/10/15/01a13fba-5559-7d73-9294-4c8e75250e85/rollon-home-comparison.png`；實作全頁同目錄 `rollon-home-full.png`，首屏 `rollon-home-desktop.png`，繁中手機首屏 `rollon-home-mobile.png`。內建瀏覽器 JPEG 的 Display P3 色彩已轉 sRGB 再並排；色票另以 DOM computed styles 核對，未為截圖改動網站色彩。
- 比較歷史：第一輪修正 Hero 內文寬度、章節標題間距、留言框高度；第二輪修正雙卡標題／數字對齊、Logo 尺寸與按鈕字重；最後一輪檢查 Hero、雙卡、三步驟、案例、理念與頁尾局部，調整繁中自然斷句與平板字級。1440px 的主要章節邊界依序為 815／1077／2028／2712／3536／4120，與原稿一致。
- 字型與排版、留白與比例、色票、圖片／裁切、文案五個面向已核對。英文逐字依稿；繁中、手機與平板採已確認的適配，頁尾與手機選單多出語言切換。殘餘 P3 為 PDF／瀏覽器字型抗鋸齒、截圖壓縮差異，以及本機 Next.js 開發工具與既有游標；沒有待修的首頁 P0／P1／P2 視覺問題。
- 瀏覽器檢查中英文 390×844、768×1024、1440×1000：無橫向溢位；首頁／案例／台灣錨點、語言切換、Medix 詳頁導覽、手機選單與 Escape 焦點返回正常。空表單阻擋提交並聚焦必填欄位。首頁只有一個可見 H1，無舊 FAQPage 標記，console 無 error。另確認 About 仍使用 Hero New、Product 仍有 NOVA 主題，兩者皆不掛新版首頁樣式根節點。
- `pnpm test`：191 項中 184 通過、7 項隔離環境整合測試跳過；新增表單 8 項 fake-fetch／元件測試涵蓋成功、400 多行錯誤、429、500 追蹤碼、網路失敗、非 JSON、重送與成功重試清空。`pnpm exec tsc --noEmit`、首頁異動檔 ESLint、`pnpm build`、`git diff --check` 通過。建置有既有 Edge Runtime deprecation 提醒，非本次首頁失敗；沒有寄信或新增正式聯絡訊息。
- 既有內容限制：中英文 `/cases/medix` 路由可進入，但內文仍包含 TODO／待確認草稿。依本次「只改首頁」範圍保留，正式發布前應另補齊，不能把首頁視覺完成當成案例全文已完成。

final result: passed（驗收範圍為本次首頁；唯一文檔仍為 README，未新增 design-qa.md。）

## Neon 成本調整（2026-10-06）

公開 CMS 與首頁 ISR 的兜底從 60 秒延長為 3600 秒；所有 CMS 後台 mutation 仍以 tag 與 layout 失效，tag 改用 `{ expire: 0 }`，編輯後下一次讀取取得新內容。直接 SQL 修改不走失效，需要後台存檔或等兜底重新載入。

提醒 cron 保留每 15 分鐘執行，先用 Next Data Cache 讀取「最早 enabled reminder / pending、processing outbox 工作時間」，未到期就不查資料庫；只快取時間、不快取收件人。設定／退訂成功，以及到期執行完成或失敗後立即失效；一小時 TTL 作外部改資料的兜底。既有 outbox、lease、重試、冪等寄送仍由原服務處理。Rewards 摘要保留首次載入、切回頁面、操作後更新及台北跨日刷新，移除同一天的每分鐘 API 輪詢。

正式日誌已確認 `/api/cron/reward-reminders` 每 15 分鐘回 200；此調整減少無到期工作的 Neon 喚醒，實際節省需部署後新增 CU-hours 比較。沒有資料庫 migration 或會員資料變更。

`tests/rewards-route.test.ts` 驗證多次空跑共用一次排程讀取、設定與退訂立即失效、到期 outbox 重試不被未到期 reminder 擋住、失敗後失效及停用寄信時不查資料庫；不寄送測試郵件或寫入正式 DB。

驗證：`pnpm test` 154 通過、3 個隔離 DB 測試因未提供本機 QA DB 跳過；`pnpm exec tsc --noEmit`、異動檔案 ESLint 與 `git diff --check` 通過。Cron 日誌僅記錄 idle／run、下一工作時間及處理計數，不記錄收件人或憑證。

## Home This week（2026-10-03）

新增週一到週日的安排，日期以 Asia/Taipei 計算。個人事項與 Action Plan 的安排獨立於任務完成／獎勵；排程本身不領分、不消耗 AI。GET /api/week-plan?weekStart=YYYY-MM-DD 只回本人資料，POST 接受 add／schedule／edit／remove，回應沿用 {data}／{error, code}。寫入驗證同源、登入、歸屬、日期、版本及每分鐘 40 次限制；Action Plan 排程沿用方案與前置任務／里程碑權限。個人事項支援備註與完成狀態；Action Plan 完成仍走 Next steps。每項任務只有一個安排，併發使用會員安排鎖與 revision，重送不建立重複事項，移除安排不移除任務或積分紀錄。

WeekCalendarItem 為純新增表；任務刪除只解除關聯並保留 action 來源，免費會員不讀取付費任務內容。Schema 上線前先檢查差異、在隔離資料庫驗收，再只執行新增表 SQL；禁止重設資料庫及 accept-data-loss。無新增環境變數。

介面新增七欄含今日白框、事項小點、空日 + Add、前後週切換及 Plan my week 手動面板。底部顯示真實前 3 項未完成任務：Ready 白色膠囊含數量進度，未解鎖灰框顯示前置編號或里程碑原因。桌面可拖到日期，手機點膠囊選日期；原 Next 3 moves 保留。原生 dialog 支援鍵盤與 Escape；錯誤顯示並可重試，衝突保留輸入、載入新版本後提示審閱再提交。

協助外商進入台灣與亞洲市場的顧問公司官網。

## 部署環境檢查

2026-10-04 郵件主 LOGO：每日提醒改用 `https://www.rollgrp.com/nova/logo-metal.png` 的金屬 NOVA，顯示寬度 240px、維持原比例並放在白色內容區。已從使用者提供的 [Google Drive 原圖 nova logo-03.png](https://drive.google.com/file/d/1ztS8AnKQknj7PSTQAR--VGsMLtn0L9IG/view) 下載檢查，既有金屬資產與原圖 1443×278 的標誌區域逐像素一致，沿用既有檔案，不重新繪製或更動網站其他 LOGO。中英文模板仍保留原行動、積分、返回平台及退訂連結；既有發送佇列的 payload 保持不變以維持 Resend 冪等，後續新產生的提醒才使用新 LOGO。

信件內容 LOGO 與收件匣寄件者頭像是不同機制。`rollgrp.com` 的公開 DMARC 為 `p=reject`，目前沒有 `default._bimi.rollgrp.com` 記錄；Gmail BIMI 尚需要符合 SVG Tiny-PS 的向量原稿及由 CA 核發的 VMC／CMC 與公開 HTTPS PEM 憑證。提供的 PNG 不等同 BIMI 向量原稿，不能用嵌入 PNG 的假 SVG 或不存在的 PEM 設定冒充驗證；沒有憑證前不發布不完整的 BIMI DNS，也不修改既有 DMARC、SPF 或 DKIM。收件匣頭像未完成，待提供向量檔與憑證／核准正式申請後才能設定及驗收。要求參見 [Google Set up BIMI](https://knowledge.workspace.google.com/admin/security/set-up-bimi)。

主 LOGO 驗收結果：程式 commit `58d6724` 的 Production 已 READY；7 項 Rewards 路由／模板測試及變更檔案 ESLint 通過，公開 PNG 回應 200。瀏覽器確認中英文 LOGO 顯示 240×46.23px；390px 手機頁面寬度亦為 390px，無橫向溢位。Production 的 RESEND_API_KEY 為 Sensitive，無法拉到本機；原本的本機測試寄送在送信前即停止，暫存環境檔已清除，未新增金鑰。改用已登入的 Resend 樣板 UI 建立獨立未發布 Draft「NOVA Main Logo QA 2026-10-04」（`4dadf144-7e9e-4521-bd31-868bcaabfc85`），只寄一封 `[TEST] 【NOVA AI】主 LOGO 更新驗收` 到已授權的 `Vivian.lee@roll-grp.com`。Resend 郵件 `01a104b6-9f27-7618-977f-d69d8153754d` 於 2026-10-04 10:20 Asia/Taipei 顯示 Delivered，HTML 預覽含指定金屬 LOGO；這是收信服務接受送達的紀錄，不代表收件人已閱讀，也不等於 BIMI 頭像完成。驗收信不含積分領取或失效退訂 token，不新增訂閱、不更動會員資料／積分。樣板只供查看，不被正式程式引用，沒有發布或建立廣播。

2026-10-04：`codex/layout-refinement`／`286d53b` 的 Preview 因未配置 `DATABASE_URL` 而被設定檢查拒絕；同一 commit 的 main Production 為 READY。依「目前只維持正式站」的決定，已透過 Vercel 官方專案更新 API 將 roll 的 `previewDeploymentsDisabled` 設為 `true`，並再次讀取確認；正式分支仍為 `main`，正式部署 ID 與 READY 狀態在設定變更前後相同。採用專案層級設定，舊分支也受控，不需要逐一回補分支的 vercel.json。既有 Preview 的 ERROR 歷史紀錄會保留，關閉設定不會將失敗部署改成成功。

本次僅調整自動預覽部署政策與本 README；沒有修改應用程式、DATABASE_URL 檢查、環境變數或資料庫。公開正式首頁回應 200；未登入的 `/api/week-plan` 回應 401，權限限制正常。由於沒有程式碼變更，未重跑完整程式測試。未來需要 Preview 時，先配置隔離的測試資料庫、AUTH_SECRET、站台網址與必要資料表，再將 `previewDeploymentsDisabled` 改回 `false`；不要將正式資料庫或寄信設定複製到 Preview。API 設定與復原方式參見 [Vercel Update an existing project](https://vercel.com/docs/rest-api/projects/update-an-existing-project)。

Production、Preview 的環境變數各自設定；非 main 分支的自動 Preview 不會自動繼承 Production。2026-10-03 的 codex/weekly-checkins／8eb1c50 預覽建置失敗原因為 Preview 缺 DATABASE_URL，同一 commit 的 Production 已 READY。預覽應配置獨立測試資料庫的 DATABASE_URL、獨立 AUTH_SECRET 與預覽 NEXT_PUBLIC_APP_URL，完成資料表及其他需驗收功能的設定後重新部署；不要為了建置通過直接共用正式會員 DB／金流／寄信設定。

next build 在編譯前驗證 DATABASE_URL 的存在與 PostgreSQL 格式；Prisma runtime 也做同一檢查。缺失會立即顯示環境名稱，不再隱性使用 localhost 等待多次 60 秒逾時。錯誤不含連線字串或憑證；prisma generate 保留不需要連線的原行为。依使用者選擇，本次只補設定檢查，保留現有正式部署與既有 MDX 追蹤行為；Turbopack NFT 警告不是本次 Preview 失敗原因，未藉由延長逾時或關閉檢查掩蓋。這批修正不更動資料庫或 Vercel 機密，不部署或配置 Preview。 獨立工作樹以正式 origin/main（8eb1c50）為基準驗收：105 項測試通過，pnpm lint 無錯誤（兩項既有警告），pnpm build 成功。缺 DATABASE_URL 的 Next build 約 0.3 秒即失敗並明示 Preview；不依賴本機 .env 冒充 Preview 設定。

## 技術棧

- **Next.js 16** (App Router)
- **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Motion** (framer-motion) — 頁面動畫
- **GSAP + ScrollTrigger** — 滾動驅動動畫
- **next-intl** — 雙語 i18n（`en` 預設、`zh-tw`）
- **next-mdx-remote** — 內容頁 MDX 渲染
- **Prisma 7 + Neon Postgres** — CMS 內容資料庫（`@prisma/adapter-neon` serverless 驅動）
- **Vercel Blob** — CMS 圖片儲存（`@vercel/blob`）
- **jose** — 後台單一管理員認證（簽章 cookie + proxy 保護，未用 NextAuth）
- **字型**：**Hero New** (Adobe Fonts / Typekit) + Noto Sans TC（中文 fallback）+ **Archivo Black**（About 頁 wordmark 展示字型，next/font/google）
- **zod** — MDX frontmatter + CMS 輸入驗證（錯誤完整顯示）
- **pnpm** — 套件管理（禁止 npm / yarn）

## 開發

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # Node test runner + tsx 回歸測試
pnpm build      # 生產建置（含 prisma generate）
pnpm lint       # ESLint

# 資料庫（Neon Postgres）
pnpm db:push    # 推送 schema 到 Neon（禁用 --accept-data-loss）
pnpm db:seed    # 灌入初始內容（count-guard，不覆蓋既有資料）
pnpm db:super   # 建立/重置後台超級帳號（pro，見下方「超級帳號」）
pnpm db:studio  # Prisma Studio 檢視資料
```

## 客戶端超級帳號（Super Account）

會員後台入口 `/login`，登入後進 `/dashboard`。要一個「本來就是 pro、直接進後台」的帳號時跑：

```bash
pnpm db:super
# 預設 super@rollgrp.com / RollOn2026!Super，可覆蓋：
SUPER_EMAIL=you@x.com SUPER_PASSWORD='你的密碼' pnpm db:super
SUPER_PLAN=business SUPER_TRIAL_DAYS=30 pnpm db:super
SUPER_PLAN=enterprise pnpm db:super   # 站方管理的 Enterprise
```

腳本 `scripts/create-super-user.ts` 以 `upsert` 建號並重設密碼；Pro／Business 只建立 1–365 天的正式 trial（預設 30 天），不再偽造 PayPal `ACTIVE` 或 2099 到期日，重跑也不覆寫既有 PayPal 付款歷史。`SUPER_PLAN=enterprise` 才是站方人工管理權限。帳號同時設為完成 onboarding／quiz，登入後直達 Dashboard。

2026-09-24：依使用者要求，正式站既有 `super@rollgrp.com` 客戶端超級帳號由 Pro 升為 Business；只更新該會員的 `plan` 與異動時間，保留密碼、會員資料、AI 使用紀錄及既有到期日（DB 原值 `2099-12-31 00:00:00`），未建立 PayPal 訂閱或扣款。此帳號沿用歷史人工 ACTIVE 授權且無 PayPal subscription ID；未來啟用 `BILLING_REQUIRE_EXPLICIT_ENTITLEMENT=true` 前須先遷移人工權限，否則會降回 Free。Business 包含每月 150 次 AI 額度；Investor 逐欄位／逐筆隱藏仍需 Enterprise。前台 `/login` 與 CMS 管理員 `/admin/login` 使用不同帳號系統。

2026-09-29：經使用者確認，已將同一超級帳號重置為初次使用狀態。正式 DB 以單一 Serializable 交易，僅針對固定 user ID／Email 操作：清除公司資料、4 份 Action Plan（連帶 93 筆 action、126 筆 dependency）、31 位 CRM 聯絡人、8 筆商機、6 份筆記、1 筆創辦人測驗、2 筆知識問答、1 筆 AI 使用紀錄；清空 checklist／milestone／閱讀設定，設 `completed=false`、`quizCompleted=false`、`onboardingStep=2`，並將註冊起算日重設為當次時間，避免新填需求後沿用舊日期產生逾期提醒。AI 基本用量歸零，保留加購餘額、登入憑證、Business、原計費／試用欄位、付款紀錄與其他帳號。沒有更動程式、schema 或部署。

重置前完整範圍備份保存在本機 `/Users/eric/.codex/backups/roll/super-reset-2026-09-29T04-18-01-721Z.json`（檔案權限 0600、不在 Git 內；含帳號與關聯資料，勿公開）。SHA-256：`d6dd4af77c5de65f97a63c48b906793a43a7f9eb2760a1a05598028de4072e87`。已先寫入、fsync 並讀回比對備份，再執行清除；交易內斷言確認內容清空及保留欄位／付款紀錄未變。恢復時須以這份備份限定該 user ID，先比對重置後新增內容，避免覆蓋新的正式資料。

重置後驗收通過：原帳密登入 200、回傳未完成 onboarding／step 2；Chrome 實際導向 `/onboarding/company` 且公司欄位空白。正式 agenda 不再包含舊模板任務或測試 Action Plan，Business 仍顯示；AI 用量 API 回傳 used 0／remaining 150／bonusRemaining 0，原額度週期保留。驗收截圖存於同一備份目錄的 `super-reset-2026-09-29.png`。

2026-10-01：登入故障排查確認正式 DB 中 `super@rollgrp.com` 與原 user ID `cmr7nynsy0000xs8o4lf9ic8p` 均已不存在，因此登入回 401。正式站在 9/30 23:35、10/1 10:08 與 10:10（台北時間）有三筆成功的 `POST /api/account/delete`；現有日誌沒有會員 ID，不能把任一請求確定歸因到此帳號。刪帳號端點會 cascade 刪除會員資料，不能拿來代替「清空資料重填」。

使用者明確要求「恢復帳號、保留資料、不要清空」後，已使用上述 **9/29 清空前** 的完整備份恢復原帳號，而非重跑 `db:super`。先核對備份 SHA-256、原密碼雜湊、每筆資料歸屬、正式 DB 欄位與主鍵／Email 衝突，再以單一 Serializable 交易 **只 INSERT 缺失資料**：User、公司資料、創辦人測驗各 1 筆、知識問答 2 筆、CRM 31 筆、商機 8 筆、筆記 6 筆、Action Plan 4 份／Action 93 筆／dependency 126 筆、AI allowance 與 usage 各 1 筆。保留備份中的原憑證、Business、歷史人工 ACTIVE 授權／2099 到期日、註冊日、onboarding 完成狀態、清單／里程碑／閱讀設定與 AI 週期；沒有建立 PayPal 訂閱或扣款。交易內逐欄比對恢復結果與備份，並對每個涉及資料表的其他資料比對筆數與內容指紋，全部通過；不 UPDATE／DELETE 現有資料，不修改 schema，也未部署程式。

**恢復範圍只到 9/29 04:18 UTC 備份**，不代表已找回 9/29 清空後重新填寫、又隨帳號刪除的內容；那些資料需要另有備份或 Neon 歷史還原。操作與驗證記錄：`/Users/eric/.codex/backups/roll/super-restore-2026-10-01T02-30-46-574Z.json`；唯讀預檢脚本：`/Users/eric/.codex/backups/roll/restore-super-2026-10-01.ts`，需先在隔離目錄取得 Production env，再執行 `ROLL_RESTORE_ENV_FILE=/path/to/production.env env -u DATABASE_URL pnpm exec tsx /Users/eric/.codex/backups/roll/restore-super-2026-10-01.ts`（原帳號已恢復後會因衝突而停止，防止重複寫入）。記錄／脚本均在 Git 外、權限 0600；排查用的暫存 Production env 驗收後刪除。

恢復後已用原帳密在正式站實際登入並進入 `/dashboard`，原公司／Action Plan 內容可見；驗收截圖：`/Users/eric/.codex/backups/roll/super-restore-2026-10-01.jpg`。這次只恢復指定帳號的備份與更新本 README，既有其他程式修改未更動。

### 環境變數

Vercel CLI 部署由 `.vercelignore` 明確排除所有 `.env*`；正式憑證只設定在 Vercel Environment Variables，不隨原始碼上傳。

`.env`（Prisma CLI 與 runtime 共用）：

```bash
DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require&channel_binding=require"
```

`.env.local`（僅 Next.js 讀取，後台密鑰）：

```bash
AUTH_SECRET="..."                # jose 簽章密鑰（openssl rand -base64 32）— 後台 admin 與公開用戶 session 共用
ADMIN_EMAIL="admin@roll-grp.com"
ADMIN_PASSWORD_HASH="\$2b\$..."  # bcrypt hash，$ 必須跳脫為 \$（見下方）
BLOB_READ_WRITE_TOKEN="..."      # Vercel 連結 Blob store 後複製
INVESTOR_BLOB_READ_WRITE_TOKEN="..." # Investor Business Plan 專用的獨立 Private Blob store；不得與公開 store 相同

# 公開用戶 Google 登入（缺少時 Email 註冊/登入仍可用，Google 按鈕會在前端顯示設定錯誤）
GOOGLE_CLIENT_ID="...apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="..."
GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/google/callback"  # 上線改成 https://<網域>/api/auth/google/callback

# 訂閱金流（PayPal）— 只接受精確的 sandbox / live；Vercel Production 強制 live
PAYPAL_ENV=sandbox
PAYPAL_CLIENT_ID="..."           # PayPal Developer Dashboard 建立 app 取得
PAYPAL_CLIENT_SECRET="..."
PAYPAL_WEBHOOK_ID="..."           # 註冊 webhook（www 正式網域）後取得，供簽章驗證
PAYPAL_PRODUCT_ID="PROD-..."      # NOVA 共用 Product；setup 腳本會建立或重用同名 Product
PAYPAL_PLAN_ID_PRO_MONTHLY_USD="P-..."
PAYPAL_PLAN_ID_PRO_YEARLY_USD="P-..."
PAYPAL_PLAN_ID_BUSINESS_MONTHLY_USD="P-..."
PAYPAL_PLAN_ID_BUSINESS_YEARLY_USD="P-..."
PAYPAL_PLAN_ID_PRO="P-..."        # 舊 TWD plan：只供歷史對帳，不再 checkout
PAYPAL_PLAN_ID_BUSINESS="P-..."   # 舊 TWD plan：只供歷史對帳
BILLING_REQUIRE_EXPLICIT_ENTITLEMENT=false # 兩個舊人工帳號設好 trial 後，Production 才切 true
NEXT_PUBLIC_APP_URL="http://localhost:3000"  # 組 PayPal return/cancel URL；上線填正式網域（不要結尾斜線）

# Investor Portal 邀請信（原生 fetch 呼叫 Resend，不新增套件）
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="NOVA <investor@your-verified-domain.example>"
CRON_SECRET="replace-with-a-random-secret"
REWARD_EMAIL_ENABLED="false"

# 會員 AI Copilot（付費額度或免費獎勵對話）— 上游錯誤完整記錄於 server log，串流不依錯誤內容、只回傳雙語通用訊息
ANTHROPIC_API_KEY="sk-ant-..."   # Claude API 金鑰（platform.claude.com）
ANTHROPIC_MODEL="claude-sonnet-5" # 可選，預設 claude-sonnet-5；成本敏感可改 claude-haiku-4-5
```

> `.env*` 已 `.gitignore`。產生密碼 hash：
> `node -e "console.log(require('bcryptjs').hashSync('你的密碼',12))"`
> ⚠️ **bcrypt hash 內的每個 `$` 在 `.env.local` 必須跳脫為 `\$`**，否則 Next 的 env 載入器（dotenv-expand）會把 `$2b`、`$12` 當成變數展開而破壞 hash，導致登入永遠失敗。
> ⚠️ **shell 已匯出的環境變數會壓過 `.env.local`**：Next.js（與 `node --env-file` / `process.loadEnvFile`）遵循「不覆蓋 process.env 既有值」原則。若你的終端機 profile（或 Claude Code CLI）已 export `ANTHROPIC_API_KEY`，本機 `pnpm dev` 會用那把、忽略 `.env.local` 的值，導致 AI 用到錯的 key。本機要驗 copilot 時用 `env -u ANTHROPIC_API_KEY pnpm dev` 起服務。**Vercel CLI 50.37.3 的 `vercel env run` 會讓本機 `.env*` 與 shell env 覆蓋下載的 Production 值，僅 unset shell 不足以隔離。** 正式複驗須在不含 `.env*`、只放同專案 `.vercel/project.json` 的暫存目錄執行，並移除 shell 同名值。**Sensitive 變數無法下載，CLI 取得空值不代表部署缺少或持有無效金鑰**；呼叫供應商前先確認實際取得非空憑證，否則只能記為未驗證，不能把 401 判定為正式金鑰失效。
> ⚠️ **Vercel Environment Variables UI 只填值本身**：`PAYPAL_ENV` 填 `live`，不可貼入引號、行尾註解或整行 `.env` 範例。Production 遇到非精確值或 `sandbox` 會 fail-closed，不會再靜默切回 sandbox。
> 預設帳號 `admin@roll-grp.com` / 密碼 `rollon-admin-2026`（上線前務必更換）。

### 效能 / 圖片工具

```bash
# 圖片優化（一次性、原檔自動備份到 public/_originals/，已 git ignored）
node scripts/optimize-images.mjs

# Bundle 分析（開啟 .next/diagnostics/analyze/index.html 查看 treemap）
ANALYZE=true pnpm build
```

## 專案結構

```
src/
├── app/
│   ├── [locale]/              # i18n 路由
│   │   ├── layout.tsx         # HTML 骨架 + JSON-LD @graph
│   │   ├── page.tsx           # 首頁（所有 section 組合）
│   │   ├── not-found.tsx      # 404
│   │   ├── og/route.tsx       # 動態 OG image (next/og)
│   │   ├── insights/[slug]/   # Pillar guides（搜尋意圖對齊）
│   │   ├── cases/[slug]/      # 案例研究
│   │   ├── services/[slug]/   # 服務子頁（6 項）
│   │   ├── from/[country]/    # 國別指南（6 國）Programmatic SEO
│   │   ├── about/             # About Us 品牌哲學頁（靜態）
│   │   ├── esg/               # ESG 品牌敘事頁（靜態）
│   │   └── product/           # 產品著陸頁 /product（SaaS 產品行銷頁，文案走翻譯覆蓋）
│   ├── sitemap.ts             # 動態 sitemap（含 hreflang）
│   ├── robots.ts              # 含 AI bot 白名單
│   └── layout.tsx             # Root metadata
│
├── components/
│   ├── layout/                # Navbar (client), Footer (client)
│   ├── sections/              # RollMap, TaiwanMap, Work, Events 為 client；Services, Clients, GoldenTicket 為 server (RSC) + ScrollReveal client child；InsightsTeaser 目前未掛在首頁
│   │   ├── about/             # About 頁 sections — 全為 client（Hero / Philosophy / RollUpSpirit (GSAP + 打字機循環) / CoreEquation / Principles / ClosingCTA）
│   │   ├── esg/               # ESG 頁 sections — 全為 client（直接用 motion variants）
│   │   └── product/           # 產品著陸頁 sections — 全為 client（ProductNav / ProductHero / HowItWorks / Pricing / ProductCTA）
│   ├── content/               # ContentPage, FaqList, JsonLd（內容頁共用）
│   └── ui/                    # ScrollReveal, CounterAnimation, LanguageSwitch（皆為 client）
│
├── lib/
│   ├── routes.ts              # 所有 slug 集中管理（sitemap / 內部連結共用 source of truth）
│   ├── schema.ts              # JSON-LD 產生器（breadcrumb / article / service / faq / localBusiness）
│   ├── mdx.ts                 # MDX 讀取 + zod frontmatter 驗證
│   ├── content-metadata.ts    # 內容頁 generateMetadata helper
│   ├── render-mdx.tsx         # MDXRemote 包裝（含 remark/rehype 設定）
│   └── gsap-register.ts       # GSAP 註冊
│
├── i18n/
│   ├── routing.ts             # locales, defaultLocale=en, Locale type
│   ├── navigation.ts          # next-intl createNavigation wrapper
│   └── request.ts             # messages loader
│
messages/                       # i18n 翻譯 (en.json, zh-tw.json)
content/                        # MDX 內容（可由非工程師 PR 編輯）
├── insights/                   # {slug}.{locale}.mdx
├── cases/
├── services/
└── from/
public/
├── llms.txt                    # LLM 索引（GEO）
├── google79de9d399ac35a4f.html # Google Search Console 驗證
└── ...                         # logos, case images, social icons
```

## 首頁 Sections（由 `src/app/[locale]/page.tsx` 組合）

首頁目前由 `HomeV10` 組合，依序為：**HomeNavigation + Hero → Trusted by → Brand / Sales → Think / Execute / Land → Medix → Core belief → Contact + Footer**。英文忠於 PDF 第 1 頁，繁中使用相同設計與對應翻譯；桌面基準、互動與驗收見本 README 頂端的「五頁 PDF v10 改版」。

首頁文字由後台「文案翻譯 → HomeV10」編輯，聯絡資訊仍由 `contactInfo` 設定管理。為維持圖稿的指定四品牌、順序與照片裁切，首頁 Logo 與 Medix 照以既有素材為預設，現在可從「新版官網」替換，位置及裁切保留 PDF 規格，不再使用舊首頁清單排序。舊 RollMap、TaiwanMap、Services、Work、Events、Clients、GoldenTicket、InsightsTeaser 與首頁 NOVA 價值卡已從首頁移除；元件與 CMS 資料保留，其他使用者與頁面不受影響。Approach／Cases／Taiwan／About 現與首頁共用新版導覽及聯絡頁尾；ESG 與其他既有內容頁保留原共用 Navbar／Footer，NOVA 產品頁保留自身品牌與共用價值卡。

## 產品著陸頁 `/product`（由 `src/app/[locale]/product/page.tsx` 組合）

**NOVA by ROLL ON**（Pro / Business / Enterprise + 專屬 Dashboard）的獨立行銷著陸頁。公開定價不主推 Free；Free 是未訂閱狀態且不能使用 Action Plan。NOVA 採獨立黑白銀品牌系統：Black `#000000`、White `#FAFAFA`、Silver `#BCBDC6`，Motion 維持 `[0.22,1,0.36,1]` 進場；色票以 `.nova-theme[data-brand="nova"]` 局部覆寫，不影響 ROLL ON 官網的暗紅／暖金 token。

1. **ProductNav** — 著陸頁專屬頂部列（非全站漢堡）：NOVA 平面黑 logo → `/product`，`by ROLL ON` → 企業官網，右側 `Login` / `Sign Up` + 語言切換；捲動加玻璃背景
2. **ProductHero / NovaValuePillars** — 金屬 NOVA logo 與四張定位卡片（software、guidance、execution、access，文案沿用翻譯與 CMS 設定）。2026-09-29 移除最右側 Founder ecosystem 卡片，桌機由五欄改為四欄平分原有寬度，每張約加寬 25%；平板兩欄、手機單欄。首頁與產品頁共用同一區塊，兩邊同步生效。下方 Podcast、活動與聯絡入口保留；「六個月內取得亞洲第一張訂單」明示為共同執行目標，不是成交保證。本次僅調整顯示，不修改資料庫。
3. **HowItWorks** — 「如何開始」三步驟（01 註冊 → 02 客製化 Dashboard → 03 媒合夥伴）
4. **Pricing** — 月／年切換的三張公開方案卡：Pro USD 49/月或 USD 468/年一次收取；Business USD 149/月或 USD 1,668/年一次收取並含 Investor Portal；Enterprise 只顯示聯絡報價，不公開內部參考價。沒有虛構原價或限時優惠。
5. **ProductCTA** — 底部黑色 NOVA CTA（`免費開始使用` → `#contact`）
6. **Footer** — 共用 Footer 的 `brand="nova"` 變體：NOVA 白 logo + `by ROLL ON`，保留既有聯絡表單與 ROLL ON 聯絡／版權資訊

### NOVA 品牌邊界與資產

- NOVA 路由範圍：`/[locale]/product`、`login`、`signup`、`onboarding/*`、`quiz/*`、`dashboard/**`
- ROLL ON 保持原樣：首頁、About、ESG、服務、案例、Insights、公司情報、全域 Organization schema、PayPal 商戶識別、CMS `/admin`
- Logo 資產：`public/nova/logo-black.png`、`logo-white.png`、`logo-metal.png`；皆由正式設計檔裁切／壓縮，功能介面用平面版，只有產品 Hero 使用金屬版
- 動態技術：`ogl@1.0.11` 僅由 `/product` 的 client-only 液態金屬元件載入；Hero 使用單一 WebGL context，其他 NOVA 畫面沿用既有 Motion 微動效
- Hero 液態金屬：唯一的 OGL canvas 鋪滿完整 Hero 背景，以高對比黑銀波紋、週期性移動高光與游標光點形成可見的液態金屬流場；速度 `0.5`、游標幅度 `0.18`，再以雙層黑色漸層保護 Logo、標題、CTA 與卡片可讀性。金屬 `logo-metal.png` 保持清楚並只疊加 CSS 掃光。DPR 上限 1.5、粗略指標 30fps、離開 viewport／背景分頁時暫停，reduced-motion、save-data、低記憶體或 WebGL 失敗時不啟動 canvas，Hero 直接降級成純黑靜態背景
- Product 動態語言：Hero 功能卡最多 6px 指標視差、How it works 使用銀色捲動進度軌、Pricing 僅在 hover 執行一次反光與輕抬升、Header 使用金屬訊號線、CTA 反射帶由原生捲動驅動；不做 scroll-jacking
- 功能介面微動效：Auth 品牌欄 Logo 僅首次載入掃光一次；Quiz 題目切換使用 220ms 淡入位移、選取按壓為 180ms；Dashboard 頁面 260ms 進場、active navigation 以 spring 滑動，首頁卡片只在精準指標 hover 時抬升 2px，沒有持續 WebGL
- 共用元件以品牌參數或最近的 `data-brand` 判斷樣式：Footer、LanguageSwitch、RedDotCursor 不會把 NOVA 黑白銀色系回灌到 ROLL ON
- CMS 翻譯仍可編輯 SaaS 文案，但 i18n 合併後會在 `Product`、`Auth`、`Quiz`、`Dashboard` namespace 將獨立品牌字 `Nova` 正規化為正式全大寫 `NOVA`；不改寫資料庫覆寫值
- 語意色不品牌化：錯誤／刪除維持紅、成功維持綠、Google 登入圖示維持官方色
- NOVA 社群預覽使用 `/[locale]/og?brand=nova`；未帶 `brand` 時仍輸出 ROLL ON 暗紅版本
- 視覺 QA（2026-07-24）：production 以 390px／768px／1440px 驗證英文與繁中產品、登入、註冊、NOVA Footer 與 NOVA／ROLL ON 兩種 1200×630 OG；確認黑 `#000000`／霧白 `#FAFAFA`／銀灰 `#BCBDC6` token、三套 logo 深淺背景使用、無 `/horizontal.png`、無橫向溢位。未登入狀態的 onboarding、quiz、quiz result、Dashboard 中英文路由皆正確導向 NOVA login，完整登入錯誤訊息仍以前端 `whitespace-pre-wrap` 顯示。因未建立或污染正式會員資料，本輪未進入需登入的 Dashboard／Quiz 內容狀態；其品牌範圍由共用 `.nova-theme` shell、production build 與硬編碼色票掃描驗證。ROLL ON 首頁、About、CMS login 維持暗紅 `#7B1A2C` 與原 logo，預設 OG 仍為暗紅版本。首輪發現的黑 Hero 導覽對比、金屬 logo 明度、Footer 手機動畫溢位、OG 圖片尺寸型別與 CMS `Nova` 大小寫已修正。
- 動態視覺 QA（2026-07-24）：以 production build 重新檢查 `/product` 英文 1440×1000、繁中 768×1024 與手機 390×844；Hero 在 WebGL 可用時只有一個 canvas，連續影格可觀察到遮罩內銀色紋理緩慢位移，Logo 外框、CTA 與文字不受 canvas 攔截，三種尺寸均無 layout shift、Logo 裁切或 NOVA 頁面水平溢位。桌機捲動後 Header 玻璃背景、How it works 進度軌、Pricing 單次反光與 CTA 銀色反射帶皆維持黑白銀；登入頁只有一次 CSS 掃光且 canvas 數為 0，未登入 Dashboard／Quiz 導回同一 NOVA login 且不載入 WebGL。程式分支另確認 reduced-motion、save-data、低記憶體、粗略指標、離開 viewport 與背景分頁降級；瀏覽器 console 無錯誤。ROLL ON 首頁、About 與 CMS login 的 canvas 數皆為 0，品牌 token、logo 與既有動畫路徑未被 NOVA shader 引入。
- 可見度修正（2026-07-24）：首次版本雖有 WebGL 影格更新，但 canvas 只存在 Logo 遮罩內，固定金屬 PNG 又以 70% 不透明度長駐，且 1.5 秒內 Logo 區域平均色差僅約 `3.6/255`，肉眼近似靜態。修正後將 shader 改為鋪滿整個 Hero 的液態黑銀背景，Logo 回歸清晰金屬識別；Hero 卡片、銀線、步驟數字與 CTA Logo 也加入不需 hover 就能辨識的黑白銀環境動態，Pricing 進入 viewport 時各自掃光一次。reduced-motion 仍完整關閉所有持續動畫並保留清楚的靜態版本。
- 背景動態複驗（2026-07-24）：production 1440px Hero 相隔 1.5 秒的完整畫面平均色差提升至約 `14.68/255`，約 `72.1%` 色彩通道變化超過 4 階，並排影格可直接辨識大面積波紋與高光位置改變；390×844 手機版維持單一 canvas、無水平溢位且 Logo／CTA／三張卡片皆清楚。Pricing 進場掃光、ROLL ON 首頁 canvas 數為 0、瀏覽器 console 無錯誤也已重新確認。

> **文案管理**：整頁文字（含 NT$ 定價）放在 `messages/*.json` 的 `Product` namespace，自動出現在後台「文案翻譯 → Product」分組可即時編輯（沿用 Home / ESG 的翻譯覆蓋機制，**無新增資料表**）。**價格分工**：顯示文案只信 i18n；gating / 驗證邏輯只信 `src/lib/billing/plans.ts`（避免雙重事實來源）。**會員系統與專屬 Dashboard 已實作**，見下方「會員專屬後台 + 訂閱金流」。

## CMS 後台

`/admin` 提供業主自助編輯前台所有內容，資料存 Neon Postgres、圖片存 Vercel Blob。後台位於 `[locale]` 之外，不走 i18n、不被搜尋引擎索引。

### 登入與保護

- 登入頁 `/admin/login`，以 `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH`（bcrypt）驗證
- 通過後簽發 jose JWT 存 httpOnly cookie（`admin_session`，7 天）
- `src/proxy.ts`（Next 16 取代 `middleware`）攔截 `/admin/*` 與 `/api/admin/*`：未登入 → 導向登入 / 回 401；前台其餘路徑交給 next-intl。proxy 跑在 Edge，僅用 jose（不 import prisma）

### 後台頁面

| 路由 | 功能 |
|---|---|
| `/admin` | 儀表板（各內容筆數、未讀訊息數、**待處理問題回報數**、註冊帳戶數） |
| `/admin/services`、`/events`、`/clients`、`/work`、`/videos`、`/insights` | 清單型內容 CRUD（共用泛型表單與列表） |
| `/admin/translations` | 文案翻譯編輯器（依 namespace 分組、en/zh-tw 並排，涵蓋 About / ESG / 全站 UI 文字） |
| `/admin/settings` | 頁尾聯絡資訊、社群連結、Golden Ticket 頻道 |
| `/admin/messages` | 聯絡表單收件匣（標記已讀 / 刪除） |
| `/admin/feedback` | **會員問題回報收件匣（2026-08）** — 列出 `FeedbackReport` 全部回報，含回報者 email／姓名／**方案**（付費會員的功能故障與免費帳號的體驗建議優先級不同，故一併撈 `User`）、分類（Bug／建議／其他）、重現資訊摺疊區（頁面 URL／語系／User-Agent）。可改處理狀態（待處理／處理中／已解決／不處理）、寫**會員看得到的回覆**、刪除。上方為狀態篩選 chip（預設「待處理」，各附筆數）。 |
| `/admin/users` | **註冊帳戶與限時試用管理** — 列出會員、完整 email、登入方式、付款快取與 onboarding 狀態；可設定／延長／撤銷 Pro 或 Business trial，並明確標出沒有 PayPal subscription id 的舊假 ACTIVE。仍不提供刪除會員或直接修改 PayPal 付款狀態。此頁含明碼個資，只能由 admin session 存取，Server select 不讀 `passwordHash`。 |

### 雙語內容模型

- 清單型內容（`Service` / `Event` / `Client` / `WorkCase` / `Video` / `InsightTeaser`）的文字欄位以 Json `{ en, "zh-tw" }` 儲存；非文字欄位（slug / 圖片 URL / 連結 / 排序）為普通 column
- zod `LocalizedString` 在 API 層驗證；前台以 `pick(value, locale)` 取值（fallback：指定語系 → en → 空字串）
- 泛型 CRUD：`src/lib/cms/resources.ts`（server registry：prisma delegate + schema + tag）+ `src/lib/cms/resource-fields.ts`（client 欄位設定）驅動單一 `[resource]` 路由與 `ResourceForm` / `ResourceList`

### 翻譯覆蓋層（核心機制）

讓現有所有 `t()` 呼叫**零改動**即可被 CMS 編輯：

- `src/i18n/request.ts` 載入靜態 `messages/*.json`（base / fallback）後，deep-merge DB 覆蓋值（`Setting` blob `messages.en` / `messages.zh-tw`，只存被改過的鍵）
- 翻譯編輯器清空欄位 = 回退至預設值（deep-merge 視空字串為未覆蓋）

### 圖片上傳（Vercel Blob，client 直傳）

- 採 **client-side 直傳**（`@vercel/blob/client` 的 `upload()`）：瀏覽器直接把檔案送到 Blob，**繞過 Serverless Function 4.5MB body 上限**（否則大圖會被平台層回 `413 FUNCTION_PAYLOAD_TOO_LARGE`）
- `POST /api/admin/upload` 改為 `handleUpload` 的 **token 簽發端點**（不經手檔案位元組），兩階段：
  1. `blob.generate-client-token`（瀏覽器發起、帶 admin cookie）→ 在 `onBeforeGenerateToken` 內以 `getAdminSession()` 驗證管理員
  2. `blob.upload-completed`（Blob 伺服器回呼、無 cookie，由簽章驗證）→ `onUploadCompleted` 清理被取代的舊圖（本機 localhost 不觸發，僅正式環境）
- 因回呼無 cookie，`proxy.ts` 讓 `/api/admin/upload` **略過 cookie 攔截**，授權改在 route 內把關
- 限制：型別 JPG/PNG/GIF/WebP（不含 SVG，避免儲存型 XSS）、≤ 20 MB（前後端一致）
- `next.config.ts` `images.remotePatterns` 已允許 `*.public.blob.vercel-storage.com`
- seed 的初始圖片仍指向 `/public/*.png`；業主在後台上傳後即改為 Blob URL

### 快取與即時更新

未啟用 `cacheComponents`，走 Previous Model：

- 前台 getter（`src/lib/cms/content.ts`）用 `unstable_cache` + tag + `revalidate: 3600`
- mutation 後 `src/lib/cms/revalidate.ts` 的 `revalidateContent()` 呼叫 `revalidateTag(tag, { expire: 0 })` + `revalidatePath("/", "layout")`
- 首頁另設 `export const revalidate = 3600` 作兜底；後台編輯後下一次讀取阻塞更新，不受一小時 TTL 限制

### Build 期間 DB 讀取重試（`src/lib/prisma.ts`）

Prisma client 以 extension 包裝：所有**讀取**操作走 `withReadRetry`（4 次、指數退避 + jitter），**寫入不重試**（避免非冪等重複寫入）。
原因：靜態生成上百頁時，多 worker 在 `unstable_cache` 冷啟同時對 Neon 發大量 WebSocket 查詢，偶發連線抖動會丟 `prisma:error undefined` 使單頁 prerender 失敗、整個部署掛掉（非程式碼問題）。讀取重試讓暫時性錯誤自癒，避免新增頁面時 build 隨機失敗。

### 初始化流程

```bash
pnpm db:push && pnpm db:seed   # 建表 + 灌入現有內容（與切換前顯示一致）
pnpm dev                        # /admin/login 登入後即可編輯
```

> seed 使用 count-guard：每個表僅在為空時寫入，重跑不覆蓋業主編輯（符合「不亂覆蓋資料庫資料」規則）。

## 公開用戶系統（註冊 / 登入 / Onboarding）

與後台 admin 完全獨立的公開平台帳號系統，雙語、含 Email + Google 兩種註冊登入方式，以及 3 步驟 onboarding。設計對齊 `Sass design-01/02`。

### 與 admin auth 的隔離

沿用同一套 jose（`AUTH_SECRET`）+ bcrypt，但**獨立 cookie 與角色**，互不干擾：

| | cookie | 角色 | 簽發 / 驗證 |
| --- | --- | --- | --- |
| 後台 admin | `admin_session` | `admin` | `createSession` / `verifySession` |
| 公開用戶 | `user_session` | `user` | `createUserSession` / `verifyUserSession`（見 `src/lib/auth/session.ts`） |

兩個 `verify*` 都會檢查 `payload.role`，admin token 不可冒用為 user，反之亦然。`getUserSession()` 在 `src/lib/auth/guard.ts`。

### 路由

| 路徑 | 說明 |
| --- | --- |
| `/[locale]/signup` | 註冊頁（STEP 1）。Email 分頁＝姓名/Email/密碼；Google 分頁＝Google 登入。 |
| `/[locale]/login` | 登入頁（Email + 密碼，或 Google）。 |
| `/[locale]/onboarding/[step]` | `step` = `company`(Step 2) / `requirements`(Step 3)。**proxy 守衛**：未登入導向 `/login`。 |
| `/api/auth/signup\|login\|logout` | Email 流程（POST，回 `{data}` / `{error,code}`）。 |
| `/api/auth/onboarding` | PATCH，`getUserSession` 把關，寫入 `OnboardingProfile` 並推進 `onboardingStep`。 |
| `/api/auth/google/authorize\|callback` | 手寫 Google OAuth 2.0（locale 無關）。 |

UI 元件全在 `src/components/auth/`（`AuthShell` 雙欄版型、`Stepper`、`SignupForm`、`LoginForm`、`Onboarding*Form` 等）。ProductNav 的 Login/Sign Up 已接到 `/login`、`/signup`。

### 資料模型（`prisma/schema.prisma`）

- `User`：`email`(unique)、`passwordHash`(Google 用戶為 null)、`googleId`(unique)、姓名/頭像、`onboardingStep`(1/2/3/4)、`completed`；**計費快取**：`plan`、`subscriptionStatus`、`paypalSubscriptionId`、`currentPeriodEnd`、`planUpdatedAt`；**人工試用**：`trialPlan`、`trialStartsAt`、`trialEndsAt`。有效權限取真實 PayPal entitlement 與未到期 trial 的較高方案。
- `OnboardingProfile`(1:1)：Step 2 公司/產業/規模/網站/母國；Step 3 `timeline`（語意已改為**公司成立年限**，slug `lt1y/1-3y/3-5y/gt5y`）、`budgetRange`（前端顯示為 **Seed money**，沿用 US$ 級距）、`needs[]`（服務需求）、`notes`、`targetMarkets[]`。
  - **表單欄位調整（2026-06）**：onboarding Step 3 只收「成立年限 / Seed money / 備註」；`targetMarkets` 已自所有表單移除、`needs` 僅保留在後台帳號頁（`/dashboard/account`，供 Tools 個人化）。兩欄仍存在於 DB schema、API 停止覆寫 → **既有資料零遺失、無 migration**。
- `Subscription`：PayPal 訂閱歷史（含 `checkoutRequestId`、月／年、幣別、實收最小貨幣單位與 replacement relation），對帳/審計用；舊 TWD 欄位保留且不回填假資料。
- `AiAllowance` / `AiUsage` / `AiCreditPurchase`：每月 150 次 NOVA、併發 reservation、永久加購餘額與 PayPal Orders/capture 冪等紀錄。Action Plan diagnose/generate 不計入 150 次。
- `InvestorPortal` / `InvestorKpi` / `InvestorMilestone` / `InvestorUpdate` / `InvestorInvitation`：Business/Enterprise 公司共用分享設定、唯讀投資人內容、一次性邀請與 Private Blob PDF metadata；所有分享開關預設關閉。
- `WebhookEvent`：PayPal webhook 事件審計（event id 當主鍵，天然去重）。

### Google OAuth 設定（前置）

1. Google Cloud Console 建 OAuth Web client，同意畫面 scope `openid email profile`。
2. 授權 redirect URI 加 dev + prod 兩組（須與 `GOOGLE_REDIRECT_URI` 完全一致，路徑為 `/api/auth/google/callback`）。
3. 將 client id/secret + redirect uri 填入 `.env.local`（見上方環境變數）。未設定時 Email 流程仍可用，Google 按鈕會在前端顯示設定錯誤。

> Terms / Privacy 連結目前為 `#` placeholder，待有正式條款頁再接。

### NOVA 成長診斷（onboarding 之後）

完成 onboarding（requirements）後 → `/[locale]/quiz`（3 題、每題 A–D 四選一）→ `/[locale]/quiz/result`（回顧瓶頸、成長方式、12 個月目標）→ `/dashboard`。`User.onboardingStep` 的 4 代表 quiz；測驗提交後 `quizCompleted` / `completed` 才設 true。`/quiz/*` 由 proxy 以 `user_session` 守衛。

- **新題目**：依序為 `growth-bottleneck`、`growth-style`、`growth-milestone`。提交 API 從 DB 重新核對已發布的三題、每題一個有效選項，將當次答案的雙語文字快照存入 `QuizSubmission.scores`（`kind: growth-v1`）；結果頁和 NOVA AI 讀取這份快照，不再把新答案算成創辦人風格分數。行動計畫診斷也會收到同一份 context；填完測驗本身不會自動產生完整 12 個月路線圖。
- **保留舊資料**：舊版創辦人配對程式、題目與既有提交均保留供歷史查閱；管理員提交清單可顯示新舊紀錄及 A–D 全部選項。`prisma/seed.ts` 是舊版初始化程式（僅空資料庫才執行），不可用於切換正式題目。
- **正式題目切換**：先部署支援兩種結果格式的程式，再以現有正式資料庫連線執行 `pnpm exec tsx scripts/publish-growth-quiz.ts`。腳本在單一 serializable 交易中建立三題固定 ID 的新題、將已核對的三題舊題設為未發布；如現況不符便中止且不改資料。重跑會安全跳過。無需 schema migration、`db:push`、reset 或資料清除。
- **驗證**：`pnpm test` 包含新舊結果辨識與三題順序檢查；正式切換後應核對三題已發布、舊題未發布、歷史提交筆數不變。

### 後台測驗管理（`/admin`，自動受保護）

- `/admin/quiz-submissions` — 清單（用戶 / 作答 / 新診斷或舊版創辦人配對與分數 / 時間 + 刪除）。
- `/admin/quiz-questions`、`/admin/founders` — 以 JSON 編輯器增刪改（含雙語、timeline、businessDetails 等巢狀結構）；API 在 `/api/admin/{quiz-questions,founders,quiz-submissions}`，皆 `requireAdmin` 把關。

## NOVA 會員專屬後台 + 訂閱金流（PayPal）

2026-10-01 Next steps 建檔修正：正式 runtime log 確認診斷會產生瓶頸 group/code 不一致的 Zod 錯誤。AI 現在只選 bottleneck code，分類由既有 taxonomy 推導；追問以逐輪 Q&A 傳入，伺服器拒絕重複題目、第三題後強制完成診斷，無效回覆最多修復一次，仍失敗以 422 回傳完整驗證原因。診斷 route 的時間上限改為 120 秒以容納修復；每日上限由 10 次 API 呼叫改為 40 次（約十輪完整診斷），避免每題作答都計次、錯誤重試後無法使用。前端只在診斷成功後累積答案，失敗保留原題與草稿，避免重試造成重複作答／超過三題；起始失敗可直接重試。確認後生成的每批任務也會收到三題作答；新 API 欄位預設空陣列相容既有客戶端。測試涵蓋分類推導、重問拒絕、三題上限、五項生成及前端失敗重試。不改 schema 或既有會員資料。44 項測試、TypeScript、lint（僅兩項既有 warnings）及 production build 通過。

2026-10-01 正式生成驗收：從 Home 的 POLARIS「Build action plan」實際作答，第一題問產品／付費客戶，第二題問推薦外的獲客管道，第二次作答後進入 Your diagnosis，沒有要求固定三題。獨立臨時 QA 帳號透過正式登入、diagnose、generate API 成功建立 5 項（201）；Next steps 連續兩次重新讀取均包含同一已儲存計畫，同 requestId 重送回 200／原計畫且 DB 仍只有一份。測試後僅移除此次建立的 QA 帳號及其資料、rate counters；原會員計畫不更動。另實測發現 POLARIS 卡片 hover transform 會限制巢狀 fixed 診斷視窗，現改用 React createPortal 顯示在 document.body，讓所有建檔入口共用正常的全頁視窗，並在 portal 根節點保留 NOVA theme；前端回歸測試核對 portal 目標與失敗重試。沒有 schema 變更。

2026-09-30 客戶驗收調整：Action Plan 新生成固定 5 項（約需 1 分鐘），診斷改為「Your diagnosis」並先確認／修正；卡片只顯示標題、預期成果、預估天數、Why now，八維詳細資料折疊於 Details。優先分數保留作內部排名，對會員顯示 Critical（≥200）／High（≥100）／Medium（≥40）／Low（<40）；移除可見的 Confidence 與 Server-ranked priorities 文案。NOVA 對話新增每會員 CopilotTurn 紀錄，問題先存、回答完成後補上，跨頁載入最近 100 輪（送給 AI 的僅最近 14 輪完整對話）；舊版未曾持久化的對話無法回復。Meeting Notes 增加會議類型選項（客戶／投資人／夥伴／內部／其他）與一般日期輸入，原有標題、內容及會議紀錄保留；新日期以 UTC 日期顯示避免跨時區偏移，舊紀錄維持原本本地時間顯示，編輯舊紀錄但未變更日期時不改寫原時間。

資料庫部署前以 `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` 確認差異僅為 `MeetingNote.meetingType` nullable 欄位與 `CopilotTurn` 新表、索引、外鍵，再執行 `pnpm db:push`；未使用 `--accept-data-loss`，部署後 diff 為空。對話僅會員本人、Pro 以上可讀寫，GET 回應禁止快取。回歸測試名稱也改為對應目前 5 項生成。

Golden Ticket 使用提供的 EP.3 封面 `public/golden-ticket-call-center.jpg`。程式部署後以 `pnpm exec tsx scripts/publish-golden-ticket.ts` 新增排序第 0 的影片，連到已核對的 `https://www.youtube.com/watch?v=CAZhCUssgn0`；舊影片保留、不覆寫。新資料固定 ID，重跑會跳過，views 留空避免捏造觀看數；執行後關閉資料庫連線。正式站視覺檢查後將預告卡改為獨立短卡，不再被影片高度撐滿，也不讓標題和候補按鈕擠在同一行。

2026-09-30 導覽整併：左側只顯示 Home、Profile、Next steps、Customer insights、Share with investors、Account and plan、Feedback；頁面主標題也改為相應名稱。台灣百大企業及募資測驗暫時隱藏入口，舊資料和舊 URL 保留。Profile 新增可編輯的 ICP 欄位，儲存在 `OnboardingProfile.icp`，並提供給 NOVA 個人化上下文；此 schema 變更只新增 nullable 欄位，不改舊會員資料。
ICP 前後端皆限制 2000 字元，過長回明確 400 錯誤，會員仍可保留既有公司檔案欄位。
ICP 編輯欄位放在 Account and plan 的公司資訊區，Profile 頁顯示已儲存內容。
正式站驗收修正：英文與繁中 ICP 欄位使用 `Dashboard.account` 翻譯，避免顯示原始翻譯鍵。
正式資料庫更新前 `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` 僅顯示 `ALTER TABLE "OnboardingProfile" ADD COLUMN "icp" TEXT`，再用 `pnpm db:push` 套用；未使用 `--accept-data-loss`，舊會員資料不受影響。
Customer insights 新頁面 `/dashboard/insights` 並列既有 CRM 聯絡人清單與會議／對話筆記，沿用原 API 與資料；Sales pipeline 從主導覽隱藏，但原有交易資料與舊 URL 保留，不做資料轉移或刪除。
Account and plan 在 `/dashboard/account` 同頁顯示公司檔案、現有 BillingPanel 與帳戶安全設定；既有 `/dashboard/billing` 與付款回跳 URL 保留以維持相容，主導覽只留一個入口。
站內方案升級、付款完成返回與額度返回入口改連到 `/dashboard/account#plan`；原 Billing URL 仍可使用。
Next steps 在 `/dashboard/agenda` 直接包含可編輯的里程碑清單與其完成進度，沿用原 `checklistState`／`milestoneConfig`，不複製或搬移資料；舊 `/dashboard/tools` 導向頁內里程碑區。
舊版落地任務與里程碑共用的系統勾選狀態更新後，`ChecklistTool` 會按新的 server groups 重新載入，避免同頁進度顯示舊值。
Action 排序維持「可執行且高優先級先顯示」，凡有未完成的前置 Action 一律鎖定；API 拒絕提前勾選被阻擋的任務，也拒絕把已完成後續任務的前置項目改回未完成。Next steps 同時顯示 Action 完成進度，勾選成功後由回傳的計畫立即重算。
2026-09-30 依賴驗收：新生成的五項 Action 使用固定 `task_1`–`task_5` 識別碼，AI 必須先列前置任務，再以 `dependsOnKeys` 指向已生成的 ID；server 拒絕缺失或重複的依賴 ID、循環、重複標題、沒有連結 ID 的依賴，以及超過一項 Critical impact，失敗時要求 AI 修正一次。Home 與 Next steps 均使用 `rankActions` 的 Ready／Blocked 結果；舊計畫若只有依賴等級而沒有關聯 ID，顯示為 Blocked，需人工編輯連結，不自動猜測或改寫既有資料。
Action 完成進度以當前 active plan 的 `done` 數量即時計算，與里程碑原有的完成率分別標示。
排序回歸測試以非 Required（level 1）依賴驗證同樣會鎖定，直到前置項目完成。
Share with investors 仍由 Business 以上方案控管；Business 月費從 `PLAN_CONFIG` 讀取 USD 149 顯示在升級提示，不另造價格常數。

登入會員的自助 Dashboard，與 onboarding/quiz 共用 `user_session`。proxy 已把 `/dashboard`（及 `/company` 台灣企業智庫）納入保護（`^/(zh-tw/)?(onboarding|quiz|dashboard|company)`）；proxy 只樂觀驗 session，方案 gating 由各頁面 / API 的 DAL 即時查 DB（不在 proxy 查庫）。

### 路由

| 路徑 | 說明 |
| --- | --- |
| `/[locale]/dashboard` | **NOVA 決策總覽（2026-08）**：首屏固定依序顯示 Today’s priority、Company stage／Current bottleneck／Subscription、伺服器排名的 Next 3 moves 與 Product／Sales／Fundraising／Expansion 四類完成率，再顯示 Investor DD & Global Founder Hub 預告與 Golden Ticket Podcast。Priority 的 precedence 為：非 Pro 升級 → active plan 第 1 Action → Required 依賴阻擋 → 全部完成；沒有 active plan 才回到 onboarding → quiz → Build Action Plan。四類進度只由 active Action 的 `outcomeCategory` 與 `done` 即時計算，`custom` 排除、無適用 Action 顯示 `—`，不產生假百分比。Free 會員看診斷空狀態與升級入口，不洩漏降級前保留的 Pro plan 內容。原每日 Alerts row 移除；Key Metrics 列已於 2026-09-29 移除，下方為 POLARIS、標竿企業發展路線與 NOVA AI Event。所有卡片維持 NOVA 品牌設計、雙語與 44px 操作區。 |
| `/[locale]/dashboard/profile` | **Profile / 公司檔案**（2026-07；英文介面於 2026-08 簡化名稱）：唯讀展示會員 `OnboardingProfile`（公司/需求兩區，slug 經 `Auth.options.*` 轉 label），附「編輯」→ `/dashboard/account`；未填顯示引導卡。 |
| `/[locale]/dashboard/companies` | **Taiwan top 100 / 台灣百大企業**（2026-07；英文介面於 2026-08 統一更名）：`getCompanyList()`（`content/companies/*.json`，現 103 家）→ `DashboardCompanyList`（前台品牌紅版，含搜尋），每張卡連 `/company/[slug]`。公開目錄列表頁 `/company` 已移除，此後台頁為公司清單的唯一入口。 |
| `/[locale]/dashboard/playbooks`（+`[slug]`） | **Fundraising / 知識手冊（2026-07；2026-08 從側欄移除但保留頁面與教材）**：ROLL ON 募資／成長方法論指南，登入即可看。一份＝一個 `content/playbooks/<slug>.json`（`pnpm ingest:playbook` 把 PDF 經 Claude 轉雙語 JSON）。**每個紅色標題＝一個 segment**；詳情頁 `PlaybookReader` 分段渲染 + 每段「標為已讀」+「全部／未讀／已讀」filter（狀態存 `User.playbookReads`），列表頁顯示各份已讀進度。**雙用**：同內容餵 Nova AI（`get_playbook`）並供 Fundraising quiz 出題。 |
| `/[locale]/dashboard/quiz` | **Fundraising quiz / 募資測驗**（2026-07；2026-08 由 Founder quiz 更名，與 `/quiz` 的創辦人決策風格測驗明確區隔）：每兩週一批選擇題，題庫來自 playbook 各段（ingest 時每段產 2 題）。以會員註冊日為錨**即時算第幾個雙週**（`src/lib/playbook/quiz.ts`，無 cron），全部題庫循環出題；`PlaybookQuizClient` 作答 → server 端重算分數＋對錯＋解析，每期一筆存 `PlaybookQuizAttempt`。**不寄 email、不排程**、**不**綁 onboarding。 |
| `/[locale]/dashboard/crm\|pipeline\|notes` | **真 CRUD（2026-07，Pro 方案限定）**：各對應新 Prisma 表（`Contact` / `Deal` / `MeetingNote`，`userId` scope + `onDelete: Cascade`）。`requirePlan("pro")`→null 顯示付費牆（`PlanPaywall`），否則查該會員資料傳給 client 元件（`CrmManager` / `PipelineBoard` / `NotesManager`），新增/編輯/刪除後 `router.refresh()`。CRM `Contact.category` 是底層欄位，UI 顯示為可選的自由文字 `Project`，新增與編輯皆會保存，清單以專案標籤顯示，舊資料維持相容。Pipeline 為 stage 分欄看板（MVP 用下拉改階段，不做拖拉）。Deal 可選連 CRM `Contact`（`SetNull`）。 |
| `/[locale]/dashboard/account` | 帳號 / 個人資料：顯示 + 編輯 `OnboardingProfile`（**不**推進 onboardingStep）+ 變更/設定密碼 + 刪除帳號（危險區，需輸入確認字）。 |
| `/[locale]/dashboard/billing` | **BILLING**：目前付費／trial 狀態、Pro / Business 月年繳、Enterprise 洽詢、每月 150 次 NOVA 額度／重置日與 USD 5 加購 10 次。年繳同時顯示等效月費及實際一次收取總額。SUSPENDED 在 1 天寬限期內顯示更新 PayPal 付款方式；取消後仍保留到已付款週期結束，不自動退款。 |
| `/[locale]/dashboard/billing/return` | PayPal 核准後返回頁，呼叫 confirm 即時對帳。 |
| `/[locale]/dashboard/investors` | **Business / Enterprise Investor Portal**：全公司單一分享設定；Profile、stage/bottleneck、Action Plan、KPI、Milestone、Update、Business Plan 全部預設關閉。Enterprise 另有逐欄位隱藏與逐筆隱藏（Business 唯讀、既有設定持續生效）；KPI 可維護時間序列數值供投資人端走勢圖。KPI/Milestone/Update 完整 CRUD；PDF 由瀏覽器直傳，限 10 MB 且同時驗 MIME、副檔名、`%PDF-` 檔頭，驗證失敗會刪除該 Private Blob。Email 邀請 7 天、token 只存 hash、同 Email 登入後才能接受；撤銷或降級立即失效，資料保留。Pro 顯示升級入口。 |
| `/[locale]/investor`、`/investor/[portalId]`、`/investor/invite/[token]` | 投資人獨立唯讀入口；公司頁含完整公司檔案（產業／規模／國家／官網／目標市場／公司年資／種子資金／服務需求／補充說明）、階段與瓶頸、Action Plan（Next 3＋完成進度＋完整動作清單）、KPI（有時間序列就畫走勢圖）、里程碑、公司更新、Business Plan。被隱藏的欄位與項目完全不進 RSC payload，不留佔位。同一 User 可同時是創辦人與多家公司的投資人。邀請登入／註冊會安全返回原邀請；跨公司或已撤銷權限回 404。PDF 每次下載重新驗 owner 或 accepted membership，回 `private, no-store` + `nosniff`，不暴露 Blob URL。 |
| `/[locale]/dashboard/tools` | **MILESTONES / 里程碑**（Pro+）——依 `OnboardingProfile.needs` 顯示既有進入市場清單，並固定加入「每週 / Weekly」與「每月 / Monthly」群組。頁面可新增自訂里程碑，**系統預設項目與自訂項目一律可編輯文字與刪除**，所有群組（含 Market entry）皆可改名；系統清單完成狀態繼續存 `User.checklistState`，群組改名、自訂項目與系統項目覆寫另存 `User.milestoneConfig` JSON，兩者互不覆寫。系統項目採覆寫層而非改寫模板：改名寫入 `systemTitles`、刪除只記 key 到 `hiddenSystemKeys`（軟刪），因此 item key 永遠穩定、勾選狀態不會變孤兒，群組標題旁的「還原預設 / Restore defaults」可一鍵還原該群組所有預設項目（只在該群組有覆寫時出現）。系統 item key 一律用 `ALL_CHECKLIST_KEYS` 白名單驗證。沒有 needs 仍可使用每週／每月群組；方案不足顯示升級牆。所有操作區至少 44px，進度條含 ARIA 數值，API 錯誤在前端完整換行顯示。 |
| `/[locale]/dashboard/agenda` | **NOVA ACTION PLAN（Pro+，2026-08）**：首頁 NOVA 的 `Build action plan` 或本頁 `Regenerate with NOVA` 啟動診斷；每次只問一題、固定三題全部回答後，使用者才可確認／修改 7 階段與「群組＋具體問題」瓶頸，確認後才生成 5 個 Actions（約需 1 分鐘）。每項含 Impact、Urgency、Dependency、Difficulty+Action time、Company stage+Stage fit、Bottleneck+Bottleneck fit、Expected outcome+Estimated time 八維資料。Action time 以 15 分鐘精度輸入、AI 生成與排序；`ActionItem.actionTimeMinMinutes/MaxMinutes` 為 nullable 新欄位，舊資料回退到 hours × 60，新寫入同時以 floor／ceil 保存舊 hours 欄位相容。`src/lib/action-plan/ranking.ts` 依 `Impact × Urgency × Stage fit × Bottleneck fit ÷ Difficulty` 即時計分（不存 score/rank/blocked），排除完成與 Required 未解除依賴後，依分數→緊急度→影響力→較短分鐘數→建立時間得出 Next 3。完整清單可搜尋、篩 Ready/Blocked/Done、新增、編輯、完成與刪除；修改哪一個 Fit 都必填理由、只清空該 Fit 的 AI confidence，並以獨立 flag 標示該欄為使用者調整；被其他 Action 依賴者禁止刪除並回 409。重新生成以 transaction 封存舊版、建立新版，任何失敗都回滾。原 `LandingTask`、`User.checklistState` 與既有期限計算完全不遷移、不覆寫，移至頁面下方 **Legacy landing tasks** 獨立保留。 |
| `/[locale]/dashboard/feedback` | **REPORT AN ISSUE / 問題回報（2026-08）**：會員回報產品 bug 或提建議，並看得到自己每則回報的處理狀態與我們的回覆。**刻意不套 `requirePlan`**——其他會員工具是 Pro 限定，但 bug／建議是我們想要更多、不是更少的訊號，把免費會員擋在付費牆後面等於自斷回饋來源；濫用護欄改由 rate limit 承擔（見下方 API）。左欄表單（分類／摘要／描述／選填「發生在哪個頁面」），右欄自己的回報清單（狀態徽章 + 管理員回覆區塊）。送出後**不開放會員自行修改／刪除**：回報是重現問題的事證，且管理員可能已據此回覆，事後被改寫會讓後台處理紀錄失去意義——要補充就再送一則。元件 `FeedbackManager`。**狀態語氣刻意兩套**：後台 `wontfix` 標「不處理」（分流用、要短），會員端同一狀態顯示「已評估，暫不處理 / Reviewed — not planned」——資訊不隱藏（會員不會傻等），但不用「不予處理」這種對願意花時間回報的人偏冷的字眼；徽章配色也走中性灰而非紅色。 |
| `/api/account/profile` | PATCH 更新 profile（自守衛 `getUserSession`）。 |
| `/api/account/password` | POST 變更/設定密碼（有密碼者需驗舊密碼；Google-only 免舊密碼直接設定）。 |
| `/api/account/delete` | POST 刪帳號（best-effort 取消 PayPal；若有私密 Business Plan，Blob 必須先成功刪除，否則整個刪帳失敗；之後 DB cascade + 清 session）。 |
| `/api/tools/checklist` | PATCH 更新落地清單勾選（`requirePlan("pro")` 守衛，merge 進 `User.checklistState`）。 |
| `/api/tools/milestones` | PATCH 執行 Milestones 群組改名、自訂項目的新增／編輯／完成／刪除，以及系統預設項目的改名（`updateSystemItem`）、軟刪（`deleteSystemItem`）與整組還原（`restoreSystemItems`）；`requirePlan("pro")`、Zod 白名單、每戶最多 100 筆，自動以登入 userId scope 寫入 `User.milestoneConfig`。 |
| `/api/{crm\|pipeline\|notes}` + `/[id]` | **會員 CRUD（2026-07）**：POST 建立 / PATCH 更新 / DELETE 刪除。自守衛 `getUserSession`（401）+ `requirePlan("pro")`（403），每筆以 `session.uid` scope（`updateMany`/`deleteMany` count 檢查，或 findFirst 驗擁有權），zod 驗證於 `src/lib/dashboard/schemas.ts`。**不重用** admin generic CRUD（那是 admin-only 且無 userId 過濾）。 |
| `/api/feedback` | **問題回報送出（2026-08）**：POST，僅 `getUserSession` 守衛（**無 `requirePlan`**）＋ **每會員每日 10 則 rate limit**（`feedback:<userId>`，取代付費牆的成本／濫用護欄）。zod 驗證（描述至少 10 字——一句「壞掉了」無法重現）；`userAgent` 由 server 從 header 取並截斷 500 字，**不信 client 傳入**。 |
| `/api/admin/feedback/[id]` | **後台處理回報（2026-08）**：PATCH 改 `status` / 寫 `adminReply`（會員看得到）、DELETE 刪除。會員填寫的內容一律唯讀（保留原始事證）。`resolvedAt` 於**首次進入終局狀態**（`resolved`/`wontfix`）時蓋章，被重新打開就清掉，讓處理時長永遠對應目前這一輪。 |
| `/api/copilot` | **AI Copilot 串流**：Pro / Business / Enterprise 與有效 trial 每個 entitlement 月含 150 次成功回答，按訂閱／trial 開始日每月重置（年繳仍按月）。DB reservation 防多分頁超發；只有 Anthropic 串流完整成功才確認消耗，失敗立即釋放。基本額度用完再使用永久 bonus；全部用完回 429 並引導 Billing。 |
| `/api/action-plans/*` | **結構化 NOVA Action Plan API（2026-08）**：`diagnose` 每會員每日 40 次請求（約十輪完整診斷），系統逐題詢問固定三題、三份回答後才呼叫 AI；`generate` 拒絕不足三份回答。讀取最多 30 則當前 client 對話，NOVA 對話由 CopilotTurn 持久化；`generate` 最近 24 小時最多 3 份成功計畫（失敗不占成功次數），另有每日 10 次請求保護；生成期間比對啟用計畫版本，衝突回 409；`requestId` 冪等，Anthropic strict tool schema 對新請求固定生成 5 項（舊計畫仍可保留 20–100 項），route 最長執行時間為 300 秒。生成採每批最多 2 項逐批累積，後批會收到既有 key/title 並只能依賴先前或同批較早的 Action；每批使用動態 `action1…actionN` 必填欄位，而非 strict schema 無法限制長度的陣列，因此供應商不能再只回 1～2 項。兩項上限依 Anthropic 官方「schema 過於複雜時拆成多次請求」原則與正式 grammar 探針決定；Action tool 使用單層欄位，已確認的 stage／bottleneck 由伺服器注入，避免重複的巢狀 schema 與大型 enum 超過內部 grammar 限制，DTO、Zod 與 DB 仍保留全部八維資料。這同時避開不支援 `minItems` 的限制並天然阻止跨批循環。AI 輸出層以 `0`／空字串表示 nullable 值並在 Zod 信任邊界還原，避免 union 欄位超過供應商 16 個上限。數值範圍寫入欄位說明並由原有 Zod 契約再次驗證，避免 `minimum`／`maximum`／`minItems`／`maxItems`／過量 `anyOf` 回 400；回歸測試會阻止這些關鍵字重新進入 tool schema。AI 的 Immediate／Urgent `urgencyDays` 會標準化為 `null`；Scheduled 缺天數仍由 Zod 拒絕。每次完整生成至多允許一次無效批次 repair；湊滿指定數量後再由 Zod 驗證 enum/時間/Fit/clientKey/同計畫依賴與循環，仍失敗零寫入。`actions` POST 與 `actions/[id]` PATCH/DELETE 完整 userId+active plan scope，每計畫上限 100。Builder 先讀取原始 response text 再解析 JSON，Vercel timeout 等非 JSON 回應會完整顯示 HTTP status 與原文，不再退化成瀏覽器的 pattern 例外。所有路由沿用 session、Pro gate、`{data}`/`{error}`；4xx 業務錯誤完整回傳，非預期 500 僅回安全錯誤碼並保留 server log。Active plan 的診斷與 Next 3 同步加入後續 `/api/copilot` system context。 |
| `/api/billing/subscribe\|confirm\|cancel` | `plan + interval + requestId` 建立／變更／確認／取消 USD 訂閱。同 Product USD 方案走 PayPal revise 並要求會員重新同意；舊 TWD 轉換用舊週期結束日作 future start，新方案核准後才取消舊方案。 |
| `/api/billing/credits/*`、`/api/ai-usage` | PayPal Orders v2 建立/capture USD 5 額度包；order id、requestId、capture id unique，return 與 webhook 重送只入帳一次。`GET /api/ai-usage` 回 included/used/remaining/bonus/reset。 |
| `/api/investor-portal/*`、`/api/investor/invitations/accept` | Business owner-scoped CRUD、私密 PDF、Resend 邀請／撤銷與投資人接受。CRUD 跨公司回 404；每天每公司 20 封、同 Email 5 次；寄信錯誤完整顯示可重試，憑證與內部堆疊不下送。 |
| `/api/admin/users/[id]/trial` | admin session 才能建立、延長或撤銷 Pro / Business 限時試用；後台明確標出沒有 PayPal subscription id 的舊假 ACTIVE。 |
| `/api/billing/webhook` | PayPal 簽章驗證、事件審計與訂閱對帳；另處理 `PAYMENT.CAPTURE.COMPLETED` 額度入帳。重送安全，非預期錯誤只回安全 code、完整細節留 server log。 |

2026-09-29 Meeting notes 編輯版面：桌面採左側筆記摘要清單、右側約 2/3 寬的大編輯區；點標題或 Edit 載入全文，新增按鈕切換空白表單。內容框至少 18 行且可垂直拉高；手機版上下排列、清單限制高度。保留原有新增／更新／刪除 API 與完整錯誤顯示；切換筆記、新增或取消前會確認是否放棄未儲存內容，請求進行中停用編輯／切換，避免覆蓋草稿。不需修改資料庫。`pnpm exec tsx --test tests/notes-editor.test.ts` 驗證拒絕放棄時保留草稿、確認後切換及取消、重選同筆不覆蓋。新增／更新／錯誤保留草稿以本機模擬 API 操作驗收，390px 手機版無橫向溢出；35 項測試、型別檢查與正式建置通過。正式部署 `roll-k0ge1j78s-erics-projects-57e51613.vercel.app` 已生效至 `www.rollgrp.com`，登入實測左側 354px／右側 708px、0 筆記錄與 Business 權限維持。

2026-09-29 會員首頁標註調整：移除 Key Metrics 列與其統計計算，創辦人配對區改為 Investor DD & Global Founder Hub 預告；影片改標 Golden Ticket Podcast，AI 區改標 POLARIS 並移除創辦人配對／探索企業捷徑，保留里程碑、公司檔案及原有對話與行動計畫。企業區標 TOP COMPANIES ROADMAPS／Reference templates & benchmarks，活動區標 NOVA AI Event／Virtual & in-person events for founders。新顯示名稱使用對應語意翻譯鍵，避免舊 CMS 標題覆蓋新標註；未改寫 CMS 資料。候補 CTA 經既有 `/api/contact` 將會員姓名、Email 與固定候補訊息存入 `ContactMessage`，在 `/admin/messages` 查看；回到首頁會依登入會員 Email 與該候補訊息確認已登記，前端完整顯示錯誤並允許重試。僅為候補登記，不改會員方案、不自動寄信、不需 schema 更新。`tests/hub-waitlist.test.ts` 以模擬回應驗證送出契約、完整錯誤、重試與避免重送，不寫入正式候補資料。

UI 元件在 `src/components/dashboard/`（含 `ActionPlanBuilder`、`ActionPlanManager`、Dashboard `ActionPlanOverview` 與保留 legacy 區的 `AgendaBoard`）。Action Plan 的分類、Zod 契約、排名、Dashboard priority/progress 純函式、分鐘格式、AI strict tools 與 persistence service 集中在 `src/lib/action-plan/`；`tests/action-plan.test.ts` 覆蓋權重、公式、分鐘相容與格式、Dashboard precedence/progress、完成排除、Required gate、依賴解除、循環與 5/20/24/100 邊界。i18n 的 `Dashboard.actionPlan` 與 `Dashboard.home.actionSummary` 在 en/zh-tw 保持平行。新資料表 `ActionPlan` / `ActionItem` / `ActionDependency` 與分鐘欄位皆為純新增，`ActionPlan.activeKey` nullable unique 保證每位會員最多一份 active plan，`[userId, requestId]` 保證生成冪等；舊 `LandingTask` / `checklistState` 不回填。連同既有新資料表與欄位一律使用 `pnpm db:push`，禁止 `--accept-data-loss`。其餘 Dashboard 元件、CRM、Billing、Playbook、Feedback 與安全架構維持既有契約。

**入口接通**：登入 / onboarding / 測驗完成後由 `destinationFor`（`src/lib/auth/onboarding.ts`，`completed → /dashboard`）導向後台；全站 Navbar 有「會員中心」入口（靜態連結 → `/dashboard`，未登入由 proxy 導 `/login`）。

### 方案與 gating

- 方案與真實收款單一事實來源：`src/lib/billing/plans.ts`。Pro = USD 49/月、USD 468/年；Business = USD 149/月、USD 1,668/年；Enterprise 只聯絡報價。公開 Pricing 與 Billing 都由相同 amountMinor 產生，不顯示虛構原價。Free 是未訂閱狀態，不能使用 Action Plan。
- gating：`src/lib/billing/gate.ts` 的 `getEffectivePlan` / `getUserPlan` / `requirePlan`。**兩種寬限期，起算點刻意不同**：
  - **ACTIVE / CANCELLED** → 需 `currentPeriodEnd > now`。已取消者付到本期末才降級；即使 PayPal 漏送 CANCELLED，到期也會自動降級。
  - **SUSPENDED（扣款失敗）** → 走 `SUSPENDED_GRACE_MS`（**1 天**），以 `planUpdatedAt` 起算，**刻意不看 `currentPeriodEnd`**。因為扣款失敗的時間點正是本期到期日，SUSPENDED 時 `currentPeriodEnd` 必然已過期，且 PayPal 轉 SUSPENDED 前會先重試扣款數天 — 若用 `currentPeriodEnd` 當起點，寬限期會在 SUSPENDED 事件送達前就過完＝完全沒有寬限。設計意圖：最常見的扣款失敗原因是信用卡到期，給 1 天讓客戶更新付款方式，避免長期客戶在收到通知前就先失去存取。UI 用 `suspendedGraceEndsAt` / `suspendedGraceActive`（時間比較收在 gate 內，server component render body 直接呼叫 `Date.now()` 會違反 `react-hooks/purity`）。
  - **前提**：`reconcile` 只在 plan/status **真的變化**時才更新 `planUpdatedAt`。若每次對帳都無條件刷新，PayPal 的重送／重複投遞會不斷延長寬限期，讓扣款失敗的帳號無限期保有付費存取。
  - `BILLING_REQUIRE_EXPLICIT_ENTITLEMENT=true` 後，Pro／Business 必須有 PayPal subscription id 或未到期 trial；舊 `plan=pro + ACTIVE` 假資料不再授權。切換前需先在 `/admin/users` 逐戶設定 trial。有效付費與 trial 同時存在時取較高方案；`enterprise` 由站方人工管理。
- **Investor Portal 的兩層隱藏（Business vs Enterprise）**：
  - **Business 以上** — `InvestorPortal.share*` 七個 section 開關（Profile / stage-bottleneck / Action Plan / KPI / Milestone / Update / Business Plan），以及 KPI 時間序列數值（`InvestorKpiPoint`）的維護。
  - **Enterprise** — 逐欄位隱藏（`InvestorPortal.hiddenFields`，白名單見 `src/lib/investor/fields.ts`）與逐筆隱藏（`InvestorKpi/Milestone/Update.hidden`）。
  - **關鍵規則：受方案限制的是「修改」，不是「生效」。** `getInvestorView()` 一律無條件套用 `hiddenFields` 與 `hidden`，與擁有者當下方案無關。若把套用也綁在 Enterprise 判斷後面，Enterprise 降級成 Business 的瞬間，刻意藏起來的種子資金／營收會突然對所有已接受邀請的投資人曝光——那是資料外洩，不是降級。降級後 owner 端該區塊轉為唯讀並標示「仍生效」。
  - API 只在請求**真的帶了** `hiddenFields` / `hidden` 時才做 Enterprise 檢查，否則 Business 連 section 開關與一般內容編輯都會被 403 擋下。對應地，前端存檔必須逐欄位組 payload，不可 spread 整個 item state。
  - 投資人頁不會看到 NOVA 的內部評分：`InvestorActionView` 是明確白名單（`id` / `rank` / `title` / `outcomeText` / `outcomeCategory` / `done`），刻意不 spread `ActionPlanActionDto`。
- DAL：`src/lib/auth/account.ts` 的 `getCurrentAccount()`（React `cache()` 包裝、回安全 DTO，不含 passwordHash；含 `hasPassword` 布林、`checklistState`、`milestoneConfig`，以及 `planUpdatedAt`——SUSPENDED 寬限期的起算點，gate 需要它才能算寬限期）。

### PayPal 訂閱流程

1. **一次性設定**：`node --env-file=.env.local scripts/paypal-setup.mjs` 預設只 dry-run；加 `--apply` 才在同一 NOVA Product 建立缺少的四個 USD plans。腳本會按既有 env id / Product 內同名 plan 重用，遇到 id 漂移直接停止，不重複建立。舊 TWD plan id 保留歷史對帳，停止新 checkout。
2. **訂閱**：Billing 月／年切換 → `POST /api/billing/subscribe` → PayPal 核准 → return confirm。USD 互換走 revise，未重新同意時舊方案照常；舊 TWD 若存在則 future-start，新 USD 核准成功後才取消舊訂閱。
3. **對帳權威來源**：`/api/billing/webhook`（驗章 → `WebhookEvent` 審計 → `reconcileById` 以 PayPal 為準更新 `User` + `Subscription`）。`reconcile` 為 idempotent，故 webhook 失敗回 500 讓 PayPal 重送是安全的。
4. PayPal 直打 REST（無 SDK／新套件）；subscription checkout 與 USD 5 credit order 都有 idempotency key。`scripts/paypal-reconcile.mjs` 預設唯讀輸出差異，只有 `--apply` 才補建缺少的 Subscription 稽核紀錄，永不刪除或降級 User。

> **schema 演進零資料遺失**：計費欄位 / 表全為 nullable 或有 default 的純疊加；用 `prisma db push`，**禁止 `--accept-data-loss`**（若 push 要求該旗標代表改成破壞性了，需退回改正）。
>
> **台灣電子發票（上線阻擋條件）**：本 Epic 不做自動開票；新 USD 正式收款公開前，必須指定人工電子發票責任人與處理流程。PayPal 收據不能當成台灣電子發票。

### Production 上線（Vercel）

正式站 canonical = **`https://www.rollgrp.com`**（apex `rollgrp.com` 會 307 導向 www）。⚠️ **webhook 與 `NEXT_PUBLIC_APP_URL` 一律用 `www`**，避免 PayPal POST 經過重新導向。Vercel Functions 固定 `sin1`，與 Neon `ap-southeast-1` 同區；region 設定見 `vercel.json`。

Production 直接使用 PayPal Live；帳號持有人須在 Vercel UI 安全輸入 secrets，不經聊天、shell history 或 Git：

1. 先以 additive Prisma diff 確認沒有 drop／rename／重建，再執行 `pnpm db:push`；禁止 `--accept-data-loss`。部署 trial 後台，為舊人工 Pro 帳號設定真實期限，最後才把 `BILLING_REQUIRE_EXPLICIT_ENTITLEMENT` 切為 `true`。
2. Sandbox 以 `scripts/paypal-setup.mjs --apply` 建四個 USD plans，測月／年、revise、future-start 與 USD 5 capture；webhook 必須包含訂閱事件、`PAYMENT.SALE.COMPLETED` 與 `PAYMENT.CAPTURE.COMPLETED`。
3. 設定獨立 Private Blob token、Resend key/from，完成寄件網域 SPF／DKIM；不得沿用公開圖片 Blob store。
4. Live 建四個 plans，更新 Vercel Production env，並以唯讀 API 驗證 Anthropic、PayPal OAuth、四個 plan ACTIVE、webhook 事件與 Resend／Blob 設定；再跑 `pnpm test`、`pnpm lint`、`pnpm build`。
5. 從乾淨隔離 worktree 執行 Production deploy，避免把其他未提交修改一起上線；`NEXT_PUBLIC_APP_URL` 是 build-time 設定，必須先完成環境更新。
6. 只用已授權正式測試帳號完成 USD 訂閱、150 次週期、額度加購、Investor 邀請／撤銷／私密 PDF；不得自行建立、升級或刪除其他會員。驗收取消不自動退款，保留已付期間權限。
7. 驗收時檢查 webhook response 的 `x-vercel-id` 含 `sin1`，並監看 Vercel server log。使用者只會看到通用錯誤，完整上游錯誤只留後端。

既有 orphan `APPROVAL_PENDING` 不刪除、不覆寫；它保留作為跨 PayPal app 設定漂移的審計證據。webhook 腳本重跑也只補事件、不改任何訂閱資料。任何 schema 操作都禁止 `--accept-data-loss`。

### 2026-09-11 正式版檢查與更新

檢查對象：`www.rollgrp.com` → deployment `dpl_A1ZcsaAK4P493mLfkxmJQTPVwke3`，Git commit `11946921ef435c650b919a606e3435129403b94e`，狀態 Ready。首次檢查後，經使用者授權已套用純新增 DB 結構，並建立、連接獨立 Private Blob。未修改會員或既有訂閱，未寄信、建立測試帳號或實際扣款；原有 Anthropic／PayPal Sensitive 金鑰保持不變。

| 優先序 | 已確認問題 | 影響與必要處理 |
| --- | --- | --- |
| 已完成 | 正式 DB 已同步 | 已新增 `InvestorKpiPoint`、`InvestorPortal.hiddenFields`、`InvestorKpi.hidden/unit`、`InvestorMilestone.hidden`、`InvestorUpdate.hidden` 及相關索引／外鍵；使用隔離正式連線執行 `prisma db push`，未使用資料遺失旗標，更新後 diff 為 `No difference detected`。 |
| 待正式 runtime 驗證 | 更正 Anthropic 金鑰檢查 | 前次 CLI 呼叫 `/v1/models` 的 401 是因 Sensitive 金鑰下載為空值，**不是正式金鑰失效的證據**。本機專案金鑰可取得模型清單，但不能據此推論正式金鑰狀態；未替換正式金鑰，也未做付費生成測試。PayPal Sensitive 憑證亦不可用 CLI 下載值驗證。 |
| 已設定並部署（2026-09-14） | 四個 USD PayPal Plan ID | 已依使用者提供的方案名稱與 ID 設定 Production，對照見下表；隔離本機 env 後四個值均驗證一致。舊 `PAYPAL_PLAN_ID_PRO/BUSINESS` 與 Sensitive 憑證保持原樣。PayPal 實際金額、週期及付款流程仍待驗收。 |
| P1 | Production 缺 `RESEND_API_KEY`／`RESEND_FROM_EMAIL` | Investor 邀請無法寄送；需設定已驗證寄件網域與金鑰，再重新部署。未實際寄信。 |
| 已完成 | Investor Private Blob | 已建立 `roll-investor-business-plans`（`store_TDpORmqOaIHYsR0y`，`sin1`，Private），僅連接本專案 Production，自訂 prefix `INVESTOR_BLOB` 產生 `INVESTOR_BLOB_READ_WRITE_TOKEN`；保留原公開圖片 store 與 token。已重新部署使設定生效。 |

更新前正式 DB → `prisma/schema.prisma` 的完整 diff 只有上述新增欄位、新表、兩個索引及外鍵，沒有 DROP、rename、重建或資料回填；Action Plan／AI allowance／trial 等較早變更已無 schema 差異。正式 DB 更新前仍須重新 diff，確認期間沒有其他變更；只針對確認的正式連線操作，禁止 `--accept-data-loss`，不需重跑 seed。`pnpm build` 的 `prisma generate` **只產生 client，不會更新 DB**，因此 Vercel Ready 並不能證明 schema 已同步。

驗證：`pnpm test` 34/34 通過、`pnpm lint` 0 errors／2 個既有 warnings、`pnpm build` 通過（另有既有 NFT tracing warning）。正式首頁、英／中產品頁、登入頁 HTTP 200；未登入 Investor／Dashboard 正常導向登入，受保護 API 回 401。正式 `PAYPAL_ENV=live` 與 `NEXT_PUBLIC_APP_URL=https://www.rollgrp.com` 正確。未完成登入後互動、付款、邀請、PDF 與 AI 生成端到端驗收，不能以公開頁面 200 推論這些功能正常。

更新驗收：同一 commit 已重新部署為 `dpl_3AoVKRcT4dkQQ5tu2KXg2PfjQvpn`（`https://roll-75p0q0pkc-erics-projects-57e51613.vercel.app`），Ready 並已接上 `www.rollgrp.com`。正式 Prisma 可讀取 Portal 與 KPI points 等關聯；獨立 Private Blob token 可正常執行唯讀 list。部署後首頁、英／中產品頁 HTTP 200；Dashboard 未登入導向登入；PDF 上傳 token 入口對未登入請求回 401，已通過原先會阻擋的私密儲存設定檢查。未實際上傳會員文件。

2026-09-14 PayPal Production 設定（ID 由使用者提供；金額是網站預期值，尚未從 PayPal 後台獨立核實）：

| 使用者方案名稱 | Production 變數 | Plan ID | 網站預期收費 |
| --- | --- | --- | --- |
| NOVA AI PRO | `PAYPAL_PLAN_ID_PRO_MONTHLY_USD` | `P-4N9467757S0676023NKTIQVY` | USD 49／月 |
| NOVA AI PRO 12 months | `PAYPAL_PLAN_ID_PRO_YEARLY_USD` | `P-1M717124B4455531ENKTJKVQ` | USD 468／年 |
| NOVA Business | `PAYPAL_PLAN_ID_BUSINESS_MONTHLY_USD` | `P-33E98130HA1920135NKTJQZY` | USD 149／月 |
| NOVA Business (12 months) | `PAYPAL_PLAN_ID_BUSINESS_YEARLY_USD` | `P-0DX10850JY725084FNKTJX5I` | USD 1,668／年 |

沿用既有後端 checkout／webhook 流程，沒有嵌入使用者貼上的 PayPal 按鈕程式。公開 PayPal 方案入口導向登入／訪客 Email 頁，未取得收費摘要；未輸入付款資料或完成訂閱。Sensitive Client ID／Secret 無法透過 CLI 讀回，不能據此聲稱已核實商家帳號相容性或付款成功。

部署驗收：以當時正式 commit `a90654d6bf2c0bf6c235c7946d611060775c70d8` 重新部署，產生 `dpl_B1YeWJymMFxygipRfzduxFPXQHvD`（`https://roll-gou153y9m-erics-projects-57e51613.vercel.app`）並接上 `www.rollgrp.com`。Build 通過；英／中產品頁 HTTP 200、未登入 Billing 導向登入、訂閱 API 拒絕未登入請求（401）。本次沒有資料庫結構或資料異動。

仍待補齊：Resend 金鑰及已驗證寄件地址；已請使用者透過 Vercel Production 安全設定，不在聊天貼憑證。設定完成後需再次部署並使用已授權測試帳號驗收。往後發布需把 schema 差異與必要環境變數檢查納入上線條件，Sensitive 值則在實際部署環境驗證。

2026-09-14 補充非扣款驗證（使用者回報先前 Sandbox 付款與訂閱啟用已測試，本次未重跑）：

- `pnpm test` 34/34 通過；`pnpm lint` 無錯誤，保留 Navbar hook dependency、TaiwanMap unused import 兩項既有 warnings。
- 正式 DB 唯讀 `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` 回報 `No difference detected`；不需再次更新結構，未修改會員或訂閱資料。
- 正式 API 共 17 項未登入／無簽章／格式錯誤檢查符合預期：Investor、邀請接受、AI 生成／診斷／Copilot、Billing、額度、試用管理等拒絕未登入請求（401），不支援的 milestones POST 回 405；webhook 無簽章回 401、無效 JSON 回 400。這不代表已驗證合法 webhook 簽章或登入後操作。
- 使用獨立 Private Blob token 上傳合成測試位元組、授權讀回逐 byte 比對成功；匿名讀取回 403。測試物件已刪除，prefix list 確認無殘留。這是儲存層驗證，未驗收完整 PDF 格式、應用程式上傳介面或會員文件權限流程。
- 對實際 `billing/gate.ts` 原始碼做一次性純函式檢查，僅隔離 server-only／帳號讀取依賴：24 項通過，涵蓋到期當刻、取消後已付期間、pending／expired、24 小時 SUSPENDED 寬限期邊界、嚴格訂閱 ID 要求、試用起迄、較高方案優先及人工 Enterprise。未讀寫會員資料；不是正式帳號端到端驗收。
- 可查的近 3 日 Vercel error logs 無結果；正式 DB 近 3 日 AiUsage、ActionPlan、WebhookEvent 查無紀錄。訂閱狀態彙總只有 2 筆 `APPROVAL_PENDING`，InvestorPortal 為 0 筆。因此沒有近期正式成功使用的紀錄可供佐證，不能據此宣稱 AI、付款啟用或 Investor 完整流程已通過。

確定待補項仍為 Production 的 `RESEND_API_KEY`／`RESEND_FROM_EMAIL`；正式 AI 生成、PayPal Live 實際金額／週期及付款啟用、邀請信與登入後 PDF 操作仍未驗收。本次僅新增驗證紀錄，沒有應用程式碼變更或新部署。

2026-09-14 Resend 設定進度：已依使用者授權進入 Resend，建立 `rollgrp.com` 的網域設定流程（ID `606a0cbe-602a-466c-af81-6820099f617c`，Tokyo）。權威 DNS 為 GoDaddy；自動設定目前停在 GoDaddy 登入頁，等待使用者完成登入／兩步驟驗證。所需紀錄為 `resend._domainkey` TXT、`send` TXT（`v=spf1 include:amazonses.com ~all`）、`send` MX（`feedback-smtp.ap-northeast-1.amazonses.com`，priority 10）；Receiving 保持關閉。尚未修改 DNS、建立寄信金鑰、寫入 Vercel env 或寄出郵件；既有其他專案網域與金鑰保持原樣。網域完成後再建立僅供此網域使用的 Sending access 金鑰並部署。

2026-10-03 13:50（Asia/Taipei）Resend 寄件網域驗證完成：使用者授權新增三筆 DNS 並親自完成 GoDaddy 簡訊驗證；GoDaddy 顯示成功，權威名稱伺服器查詢確認 `resend._domainkey` TXT、`send` TXT 與 priority 10 的 `send` MX 內容正確。Resend 的 `rollgrp.com` 網域及三筆紀錄皆為 Verified。此次僅新增三筆 DNS，保留既有 Vercel A／CNAME、DMARC 與其他紀錄，Receiving 保持關閉。尚未建立／讀出 API 金鑰、寫入 Vercel 環境變數、部署 Rewards 或寄出測試郵件；每日提醒仍未啟用。後續需設定限定此網域的 Sending access 金鑰與寄件地址，完成測試帳號的收信及退訂驗收後再啟用提醒；Verified 不代表實際郵件送達。

## 內容頁（SEO / GEO 主引擎）

總計 16 主題 × 2 語系 = **32 個可索引 URL**。每個主題綁一個搜尋意圖：

| 路由 | 主搜尋意圖 |
|---|---|
| `/about` | ROLL ON. brand philosophy（Roll On + Roll Up + Impact） |
| `/insights/taiwan-market-entry-guide` | Taiwan market entry consultant |
| `/insights/foreign-company-setup-taiwan` | how to set up a company in Taiwan foreign |
| `/insights/asia-expansion-from-taiwan` | Asia expansion from Taiwan bridge |
| `/cases/medix` | Medix Taiwan case study |
| `/services/{fundraising,market-entry,marketing,legal,sales-channel,investor-access}` | 各服務對應關鍵字 |
| `/from/{japan,korea,china,singapore,vietnam,thailand}` | "{國} company enter Taiwan" |

新增 / 編輯步驟：
1. 在 `src/lib/routes.ts` 新增 slug（會自動進 sitemap、generateStaticParams）
2. 在 `content/{type}/{slug}.{locale}.mdx` 撰寫內容，frontmatter 必填 `title, description, slug, targetQuery, publishedAt, updatedAt, type`，選填 `faqs, heroImage`
3. `pnpm dev` 驗證；frontmatter 錯誤會以完整 zod 錯誤訊息在前端丟出（符合專案規則）

## 公司分析頁（Company Profiles，FinMind 驅動）

英文版台股上市公司深度分析頁，風格對標 startups.rip。**詳情** `/company/[slug]`（**會員限定**，未登入由 `proxy.ts` 導 `/login`）。公開目錄列表頁 `/company` 已移除，改由**後台** `/[locale]/dashboard/companies` 呈現清單（每張卡仍連 `/company/[slug]`）。

- **資料**：純檔案 JSON，每家一檔於 `content/companies/<slug>.json`，build 時由 `src/lib/company/content.ts` 以 `fs` 讀取（無 DB；Vercel FS 唯讀也能用）。
- **事實來源**：FinMind 開放 API（月營收、損益、資產負債、現金流、股利、估值、股價）→ 由外部 ingest 管線 `tw-industry-report/ingest/pipeline.py <ticker> --no-generate` 正規化後寫入。**所有數字必為 FinMind 來源**。
- **英文分析**：10 段（overview / founding-story / timeline / financing / thesis / business-model / industry / swot / risks / outlook），由 Claude Code 親手撰寫並逐一**查證**（交叉比對維基/官方財報/新聞），不捏造、最高級用語需來源、虧損/循環/槓桿誠實兩面講。
- **渲染韌性**：缺指標自動略過（如金控無毛利率/ROE；92% 負債比為存款＋保險準備金的正常結構，非危機）。
- **狀態**：**會員限定（台灣企業智庫）** — `/company/**` 已納入 `proxy.ts` 登入保護，未登入一律導 `/login`；`noindex`、未上公開導覽列，清單入口為後台 `/[locale]/dashboard/companies`。

| Ticker | Slug | 公司 | 產業 |
|---|---|---|---|
| 1216 | `uni-president` | Uni-President Enterprises | Food & Beverage |
| 2330 | `tsmc` | TSMC | Semiconductors |
| 2317 | `hon-hai` | Hon Hai (Foxconn) | Electronics Manufacturing |
| 2412 | `chunghwa-telecom` | Chunghwa Telecom | Communications & Networking |
| 1476 | `eclat-textile` | Eclat Textile | Textiles & Apparel |
| 9921 | `giant` | Giant Manufacturing | Bicycles |
| 6472 | `bora` | Bora Pharmaceuticals | Pharmaceuticals (CDMO) |
| 2727 | `wowprime` | Wowprime | Restaurants |
| 2603 | `evergreen-marine` | Evergreen Marine | Shipping |
| 2881 | `fubon-financial` | Fubon Financial Holding | Financials |
| 3034 | `novatek` | Novatek Microelectronics | Semiconductors (fabless) |
| 2548 | `huaku` | Huaku Development | Real Estate & Construction |
| 4147 | `taimed` | TaiMed Biologics（TPEx 上櫃） | Biotech & Healthcare |
| 1304 | `usi` | USI Corporation 台聚 | Plastics（commodity petrochemical） |
| 3293 | `igs` | International Games System 鈊象（TPEx 上櫃） | Gaming & Digital Entertainment |
| 2618 | `eva-air` | EVA Air 長榮航空 | Airlines |
| 9904 | `pou-chen` | Pou Chen 寶成工業 | Footwear Manufacturing |
| 2015 | `feng-hsin` | Feng Hsin Steel 豐興鋼鐵 | Steel |
| 2731 | `lion-travel` | Lion Travel 雄獅旅遊 | Travel Services |
| 6469 | `great-tree` | Great Tree Pharmacy 大樹醫藥（TPEx 上櫃） | Pharmacy Retail |
| 2327 | `yageo` | Yageo 國巨 | Electronic Components |
| 9908 | `great-taipei-gas` | Great Taipei Gas 大台北瓦斯 | Gas Utility |
| 2408 | `nanya-tech` | Nanya Technology 南亞科 | Semiconductors（DRAM） |
| 2308 | `delta-electronics` | Delta Electronics 台達電子 | Power Electronics |
| 3711 | `ase` | ASE Technology 日月光投控 | Semiconductors（OSAT） |
| 1101 | `taiwan-cement` | Taiwan Cement 台灣水泥 | Cement |
| 2454 | `mediatek` | MediaTek 聯發科 | Semiconductors（fabless SoC） |
| 2303 | `umc` | United Microelectronics (UMC) 聯電 | Semiconductors（mature-node foundry） |
| 2207 | `hotai-motor` | Hotai Motor 和泰汽車 | Automotive |
| 3008 | `largan` | Largan Precision 大立光 | Optoelectronics |
| 5871 | `chailease` | Chailease Holding 中租控股（中租-KY） | Leasing & Finance |
| 2912 | `president-chain-store` | President Chain Store 統一超商（7-ELEVEN） | Convenience Retail |
| 2395 | `advantech` | Advantech 研華科技 | Industrial Computing & IoT |
| 1722 | `taiwan-fertilizer` | Taiwan Fertilizer 台灣肥料 | Chemicals（land-asset / NAV play） |
| 2382 | `quanta` | Quanta Computer 廣達電腦 | Computer & Server ODM |
| 1210 | `dachan` | Dachan Great Wall 大成長城 | Agribusiness & Food |
| 2707 | `formosa-hotels` | Formosa Int'l Hotels 晶華國際酒店（Regent） | Hotels & Hospitality |
| 5274 | `aspeed` | Aspeed Technology 信驊科技（TPEx 上櫃） | Semiconductors（BMC monopoly） |
| 2409 | `auo` | AUO Corporation 友達光電 | Display Panels（commodity TFT-LCD / 雙軸轉型） |
| 2634 | `aidc` | AIDC 漢翔航空工業 | Aerospace & Defense（國機國造 / F-16 MRO；薄利） |
| 9933 | `ctci` | CTCI 中鼎工程 | Engineering & Construction（EPC 統包；BKRF 踩雷） |
| 2105 | `maxxis` | Cheng Shin Rubber 正新橡膠（Maxxis） | Tires & Rubber（全球品牌；高息價值股） |
| 1319 | `tong-yang` | Tong Yang Industry 東陽實業（TYG） | Auto Parts（AM 碰撞件全球第一；業外撐獲利） |
| 3702 | `wpg` | WPG Holdings 大聯大控股 | Electronics Distribution（亞洲最大半導體通路；薄利/成長吞現金） |
| 1907 | `yfy` | YFY 永豐餘投控（Yuen Foong Yu） | Paper & Materials（百年紙業控股；本業虧/靠 E Ink；0.57× 淨值） |
| 2345 | `accton` | Accton 智邦科技 | Networking Hardware（白牌交換器全球龍頭；AI 網通成長贏家／估值貴） |
| 2885 | `yuanta-financial` | Yuanta Financial 元大金控 | Financials（證券/ETF 為主金控；0050·0056；ETF 狂潮順風／經紀循環） |
| 2903 | `feds` | Far Eastern Department Stores 遠東百貨 | Department Stores（最大百貨集團+SOGO；高息近淨值；58% 毛利為抽成假象） |
| 3037 | `unimicron` | Unimicron 欣興電子 | PCB & IC Substrates（全球最大載板廠／ABF 近寡占；深度循環；估值已 price 滿） |
| 1301 | `formosa-plastics` | Formosa Plastics 台塑 | Petrochemicals（台塑集團旗艦；史上首虧／靠轉投資撐／跌破淨值；中國產能過剩） |
| 2201 | `yulon` | Yulon Motor 裕隆汽車 | Automotive（汽車先驅；自有品牌夢碎→2025 賣 Luxgen 給鴻海；0.47× 淨值深度價值） |
| 1565 | `st-shine` | St. Shine Optical 精華光學（TPEx 上櫃） | Contact Lenses（全球最大隱形眼鏡 ODM；昔日暴利→結構性褪色；無負債高息／跌破淨值） |
| 1707 | `grape-king` | Grape King Bio 葡萄王生技 | Health Supplements（靈芝樟芝 >50% 市佔；70% 毛利／15% ROE／6.6% 高息；近期溫和退溫） |
| 2049 | `hiwin` | Hiwin Technologies 上銀科技 | Motion Control & Automation（滾珠螺桿/線性滑軌世界 #2-#3；深度循環復甦；人形機器人題材／估值貴） |
| 9911 | `sakura` | Taiwan Sakura 台灣櫻花 | Home Appliances（廚衛家電第一品牌；安裝基礎服務護城河；22% ROE 穩定複利／6% 高息成長） |
| 8454 | `momo` | Fubon Multimedia 富邦媒體科技（momo） | E-Commerce（最大 B2C 電商／衛星倉物流；1P 薄利高週轉；蝦皮酷澎夾殺、EPS 3 年 −30%） |
| 9917 | `taiwan-secom` | Taiwan Secom 中興保全科技 | Security & Smart Services（台灣首家保全／契約經常性收入；21% ROE、5.6% 高息；轉型智慧城市） |
| 6409 | `voltronic` | Voltronic 旭隼科技 | UPS & Solar Inverters（新興市場離網電力隱形冠軍；30% ROE／千金股；銀銅匯率紅海關稅多重擠壓） |
| 8422 | `cleanaway` | Cleanaway 可寧衛 | Waste Management & Environmental（有害廢棄物龍頭／許可證護城河；1拆10 與 BOT 認列兩大數據陷阱已釐清） |
| 3661 | `alchip` | Alchip 世芯-KY | ASIC Design Services（雲端巨頭 AI 晶片 turnkey；營收腰斬但毛利破 50%＝組合假象，非變強） |
| 2891 | `ctbc-financial` | CTBC Financial 中國信託金融控股 | Financials（銀行引擎金控；FY2025 淨利 806 億／ROE 16.9% 業界之冠；2.25× 淨值溢價） |
| 2633 | `thsrc` | Taiwan High Speed Rail 台灣高鐵 | Rail Transport（特許獨占至 2068；營益率 43% 但淨利率 15%＝利息吃掉；BOT 失敗→國有民營） |
| 6488 | `globalwafers` | GlobalWafers 環球晶圓（TPEx 上櫃） | Silicon Wafers（全球前三大矽晶圓；EPS 自峰 −66%、股利 25→7.7；CHIPS 補助＋美光 10 年約） |
| 3529 | `ememory` | eMemory 力旺電子 | Semiconductor IP（純 IP 授權；毛利 100%＝模式產物，營益率 60% 才是真；ROE 46%／P/B 41×） |
| 1519 | `fortune-electric` | Fortune Electric 華城電機 | Heavy Electrical Equipment（AI 電網瓶頸；Stargate 變壓器單、在手 300 億到 2028；P/B 27.9× 且月營收轉負） |
| 5904 | `poya` | Poya 寶雅國際（TPEx 上櫃） | Beauty & Lifestyle Retail（美妝生活雜貨約 9 成市佔；45% 毛利／46% ROE；FinMind P/E 196× 為錯誤，實為 ~20×） |
| 2002 | `china-steel` | China Steel 中國鋼鐵 | Steel（132 萬股東的國民股；FY2025 轉虧 EPS −0.29、股利 3.1→0.15；中國產能過剩） |
| 6669 | `wiwynn` | Wiwynn 緯穎科技 | Cloud & AI Server ODM（全球前三大 AI 伺服器 ODM／CSP-only；EPS 81→275；但毛利僅 7.5%、OCF −162 億） |
| 6214 | `systex` | Systex 精誠資訊 | IT Services（最大系統整合；AI 剛需帶動 Q1 獲利 +164%、6 月營收 +77%；營益率僅 4.9%） |
| 2646 | `starlux` | STARLUX 星宇航空 | Airlines（2020 開航即遇疫情；營收 +40%、機隊拚 43 架；獲利仍微薄、P/E 240× 為近零獲利假象） |
| 2059 | `king-slide` | King Slide 川湖科技 | Precision Mechanical Components（伺服器滑軌全球約 3 成／毛利 77.7%；6 月營收 +220%；P/B 25× 且 2025Q2 有未解一次性） |
| 8299 | `phison` | Phison 群聯電子（TPEx 上櫃） | NAND Flash Controllers（NAND 控制晶片＋模組；2026Q1 單季 EPS 68.8 超越全年；庫存 722 億是雙面刃） |
| 2723 | `gourmet-master` | Gourmet Master 美食-KY（85°C） | Restaurants & Bakery（中國關 180 店、認列逾 10 億減損轉虧；美國雙位數成長、台灣連 4 季正成長） |
| 2383 | `emc` | Elite Material 台光電 | Copper-Clad Laminates（高速 CCL 全球市佔第一／M7 以上逾 6 成；月營收 +120%，但毛利平穩＝純量增，P/B 33×） |
| 2449 | `kyec` | King Yuan Electronics 京元電子 | Semiconductor Testing（純測試代工龍頭；毛利 33.5%→39.7%；出清中國子公司獲利 38.3 億＝FY2025 EPS 含 3.13 一次性） |
| 6592 | `hotai-finance` | Hotai Finance 和潤企業 | Auto Finance（和泰集團車貸；中古車放款壞帳致 EPS 7.04→4.53，主動砍量 30-40%；P/B 1.17×／5.5% 息） |
| 2208 | `csbc` | CSBC 台灣國際造船 | Shipbuilding & Naval Defense（海鯤號潛艦主承包商／訂單排到 2031；十年虧九年、2026Q1 營業現金流 −38 億對現金 16 億） |
| 1736 | `johnson-health-tech` | Johnson Health Tech 喬山 | Fitness Equipment（代工轉品牌成功／毛利 51%；Q4 扛全年 EPS 5.65 vs Q1 0.08；4,000 萬美元關稅退稅含 3,000 萬列業外） |
| 5876 | `scsb` | SCSB 上海商業儲蓄銀行 | Commercial Banking（1915 上海創立／唯一遷台復業民營銀行；持香港上銀 57.6%、權益佔資產 11.3%；EPS 四年原地踏步） |
| 2851 | `central-re` | Central Re 中央再保險 | Reinsurance（台灣唯一本土專業再保／長榮國際持股 27.32%；ROE 17.6%、6.4% 息；2022 防疫險虧到停配息） |
| 2606 | `u-ming` | U-Ming 裕民航運 | Dry Bulk Shipping（遠東集團散裝 36 艘／淡水河谷 25 年約；與長榮貨櫃是不同循環；股利曾自 8.5 元崩到 0.75 元） |
| 1605 | `walsin-lihwa` | Walsin Lihwa 華新麗華 | Wire & Cable / Stainless / Nickel（印尼鎳礦→不鏽鋼垂直整合；2026Q1 EPS 0.81 假象：營益率僅 1.33%、業外撐起，另有 56 億未實現損失） |
| 1802 | `taiwan-glass` | Taiwan Glass 台灣玻璃 | Glass & Fiberglass（中國房市拖累連 6 季虧損／2021 後未配息；靠 AI 用低介電玻纖布翻身，位於台光電上游；P/E 370× 為真實低獲利） |
| 5306 | `kmc` | KMC 桂盟國際 | Bicycle & Industrial Chains（全球自行車鏈條約 7 成市佔／毛利 42-45%；2022 泡沫頂點上市，隔年 EPS 崩 61%；汽車正時系統佔 17%） |
| 1590 | `airtac` | Airtac 亞德客-KY | Pneumatic Components（1988 創立、堅持自有品牌連虧 8 年；中國氣動元件市佔 27% 次於 SMC；毛利 48%／負債比 17.8%，但全押中國設備投資） |
| 2393 | `everlight` | Everlight 億光電子 | LED & Optoelectronics（靠不可見光 40%／車用 16% 逃離 LED 紅海；7.1% 高息但配發率約 98%，毛利已從 30.4% 降到 24.7%） |
| 1563 | `superalloy` | Superalloy 巧新科技 | Forged Aluminium Wheels（Porsche/BMW/賓士/JLR 鍛造鋁圈；季度損益被匯率主宰雙向失真，只能看營益率；FY2025 配息 2.0 元 > EPS 1.38 元） |
| 6443 | `tsec` | TSEC 元晶太陽能 | Solar Cells & Modules（台灣太陽能崩盤縮影：營收年減 59.6%、EPS −6.24、現金僅 3.95 億；2025Q4 巨額損失組成無法查證，已據實標明） |
| 9958 | `century-iron-steel` | Century Iron & Steel 世紀鋼 | Offshore Wind Foundations（台北港製 90 公尺／2,000 噸水下基礎；在手訂單逾 500 億至 2029；專案認列使單季 EPS 2.66↔0.40 劇烈跳動） |
| 1504 | `teco` | TECO 東元電機 | Electric Motors & Power（1956 老牌馬達廠轉攻 AI 資料中心電力；電力事業群 +30%、董座稱訂單翻倍——但 EPS 連三年下滑且本益比 28×） |
| 4904 | `fareastone` | FarEasTone 遠傳電信 | Telecommunications（2023/12 併亞太電信，FY2025 營收獲利 EPS 三創新高；但用戶反減 18 萬、仍居第三 30.4%，配發率近 100%、P/B 3.99×） |
| 1215 | `charoen-pokphand-taiwan` | CP Taiwan 卜蜂企業 | Poultry & Animal Feed（飼料→養殖→屠宰→品牌食品垂直整合／ROE 24.9%；FY2025 EPS 10.40 創高，2026Q1 營收 +7.1% 但淨利 −47.1%） |
| 2027 | `ta-chen` | Ta Chen 大成鋼 | Metals Distribution US（逾九成營收在美、全美最大鋁捲板通路；美國 25% 鋼鋁關稅推升毛利 19.3%→27.3%，但那是價格效果非本業改善） |
| 6005 | `capital-securities` | Capital Securities 群益金鼎證券 | Securities Brokerage（非金控純券商／本集合循環性最強：FY2022 全年 EPS 0.39 vs 2026Q1 單季 1.34；殖利率欄位查證錯誤已剔除） |
| 4137 | `chlitina` | Chlitina 麗豐-KY | Beauty Franchise（克麗緹娜／中國最大美容連鎖加盟，毛利 80%；配息 10 元 = 盈餘 7 元＋資本公積 3 元；店數自約 5,033 家縮至 4,096 家） |
| 6605 | `depo-auto-lamp` | Depo 帝寶工業 | Automotive Lighting AM（全球最大售後車燈廠／毛利 33.5%；賓士設計專利案二審敗訴約 1,812 萬、最高法院已發回更審；股價僅約 1.05× 淨值） |
| 1904 | `cheng-loong` | Cheng Loong 正隆 | Containerboard & Packaging（工業用紙龍頭／再生紙原料；營益率自十年低點回升，2026Q1 單季賺贏去年全年七成五且為本業貢獻；P/B 0.80） |
| 3023 | `sinbon` | Sinbon 信邦電子 | Connectors & Cable Assemblies（客製化線束佔 76.95%／五大終端市場分散；ROE 19.3%、股利十年自 2.75 元增至 10 元；綠能與通訊兩塊正在衰退） |
| 1503 | `shihlin-electric` | Shihlin Electric 士林電機 | Heavy Electrical & Green Energy（重電佔營收 66%；台電 94 億標案入列＋與三菱電機合作切入美國 AIDC；ROE 僅 9.4% 卻 28× 本益比，且創高季營業現金流為負） |
| 3045 | `taiwan-mobile` | Taiwan Mobile 台灣大哥大 | Telecommunications & E-Commerce（2023/12 併台灣之星／5G 3.5GHz 100MHz 最大頻寬；ROE 16.6% 優於遠傳，但毛利 21.6% 是併入 momo 所致，不可直接與同業比） |
| 3653 | `jentech` | Jentech 健策精密 | Thermal Solutions（LED 導線架轉型 AI 均熱片／美系 GPU 主供應商；毛利 41.8%、ROE 25%；但 2026Q1 EPS 持平於營收 +58%，且 93× 本益比、23× 淨值） |
| 2474 | `catcher` | Catcher 可成科技 | Metal Casings & Diversification（營益率 6.45% vs 淨利率 40.69%＝獲利幾乎全來自利息與投資；營收年減 55%；P/B 0.73 並執行庫藏股） |
| 2337 | `macronix` | Macronix 旺宏電子 | NOR Flash & Memory（連虧 10 季後 2026Q1 轉盈、Q2 毛利率衝 64.4%／EPS 3.91；三星停產 MLC、Kioxia EOL 讓出市場，但定價權來自對手退出、且已編 158 億資本支出） |

新增一家：ingest 端加 seed → `pipeline.py <ticker> --no-generate` → 查證 → 撰寫 10 段寫回 JSON → `pnpm build` → push `main`。

## SEO / GEO 基礎設施

### Metadata
- **Google 搜尋顯示的網站名稱**：`ROLL ON Taiwan`（site name），由 `og:site_name` + WebSite schema `name` 決定；`alternateName: "ROLL ON."` 標註舊名稱以利平滑過渡。法人名稱 `ROLL ON. LTD` 仍保留在 `Organization` schema，不受影響
- `src/app/layout.tsx` — 全站 fallback metadata（OG / Twitter / canonical / keywords）
- `src/app/[locale]/layout.tsx` — locale-specific metadata + **完整 JSON-LD `@graph`**：Organization / ProfessionalService / WebSite / FAQPage（11 題，雙語） / LocalBusiness（地址、geo、營業時間、社群）
- `src/app/[locale]/page.tsx` — 首頁 `generateMetadata`，獨立針對 "Taiwan & Asia market entry / expansion partner" 搜尋意圖
  - ⚠️ 首頁 `Metadata.title` / `description` 由 `t()` 讀翻譯，**可被後台「文案翻譯」的 DB override（`Setting.messages.<locale>` → `Metadata.title`）覆蓋且 override 優先於 `messages/*.json`**。改正式站標題要同步改這筆 override（後台 `/admin/translations` 或直接更新該列），只改 json 不會生效
- 每個內容頁 — `generateMetadata` 讀 MDX frontmatter，產 title / description / canonical / hreflang / og:image（動態）
- 每個內容頁 — `BreadcrumbList` + `Article`/`Service` + `FAQPage` schema

### Sitemap & Robots
- `src/app/sitemap.ts` — 動態列出所有路由 × 2 語系 × hreflang alternates（含 `/about`、`/esg`）
- `src/app/robots.ts` — 允許所有爬蟲 + 明確白名單 AI bots：GPTBot / Google-Extended / PerplexityBot / ChatGPT-User / Applebot-Extended / anthropic-ai / CCBot

### GEO（LLM 爬取）
- `public/llms.txt` — 符合 llmstxt.org 規範的 LLM 可引用事實索引
- 所有關鍵事實 SSR 進 DOM（RollMap 數據有 `sr-only` 純文字版本）
- FAQ 使用 `<details>/<summary>` 原生元素，無 JS 也能展開
- 內部連結密度：每個內容頁最少 2-3 個指向其他頁的 contextual link

### OG Image
- `src/app/[locale]/og/route.tsx`（Edge runtime）— 動態產生 1200×630 OG 圖，支援 `?title=&subtitle=&eyebrow=`

## 動畫

- **GSAP + ScrollTrigger**：從 `src/lib/gsap-register.ts`（`"use client"`）統一註冊；所有使用 GSAP 的元件**從此檔 import**（避免重複註冊與 plugin 漏載）
- **Motion (framer-motion)**：非滾動驅動的進場動畫；統一使用 `motion/react` import（已 tree-shake 友善）
- **ScrollReveal pattern**：`src/components/ui/ScrollReveal.tsx` 是無狀態 client wrapper，作為「server parent → client child」的 RSC 模式入口；只用它做 fade/slide 進場的 section 都是 server component（Services / Clients / GoldenTicket）
- **打字機循環（About / RollUpSpirit）**：三排疊字以 `setTimeout` 鏈 + phase machine（`hold → delete → type`）在 `ROLL ON.` ⇄ `ROLL UP.` 之間反覆，第二、三排以 `lineDelayMs` 接力做出殘影瀑布；遵守 `prefers-reduced-motion`（停在 `ROLL ON.` 不動），並用 `aria-hidden` + `sr-only` wordmark 確保螢幕閱讀器不被字元變化干擾。時序常數標 `TODO[USER-TUNE]` 集中在元件頂端方便調味

## 圖片資產與效能

- 所有 `public/` 圖片必須是 **被引用的、合理尺寸（< 2000px 寬）、壓縮過**。任何透過 `<Image>` 載入的圖在 Next.js 自動再轉 AVIF/WebP（次世代格式由 `next.config.ts` 開啟）
- 新增大圖（特別是攝影 / 設計稿）後，跑 `node scripts/optimize-images.mjs`：
  - 原檔自動備份到 `public/_originals/`（已 git-ignore）
  - 大於 2000px 的圖會被縮到 2000px
  - PNG 用 sharp + palette 壓縮、JPG 用 mozjpeg quality 82
  - 已優化的圖再跑一次 idempotent（buf 比原檔小才覆蓋）
- 已知不該載入的「未引用素材」會被腳本印 warning，請手動移到 `public/_originals/unused/`
- 圖片元件統一用 `next/image`，禁止再用原生 `<img>`（除非有特殊 reason，例如非常小的 SVG inline）
- 字型：Typekit 在 `<body>` 用 `<link rel="preload" as="style">` 加速首屏字型解析（React 19 hoist 到 head）；Noto Sans TC + Archivo Black 用 `next/font/google` 自動子集化
- 設計 token（`src/app/globals.css` `@theme`）：
  - 顏色：`--color-primary` `#7B1A2C`、`--color-primary-light/dark`、`--color-accent` 暖金、`--color-cream` `#F4EFE7`（About 頁暖米白底）、`--color-dark` `--color-light`
  - NOVA 局部 token：`.nova-theme` 內把 `primary/dark/black` 映射到 `#000000`、`light/cream/white` 映射到 `#FAFAFA`、`accent/primary-light` 映射到 `#BCBDC6`；全域 ROLL ON token 不變
  - 字型：`--font-heading`（Hero New）、`--font-body`、`--font-chinese`、`--font-display`（Archivo Black，僅 About 頁 wordmark 使用）

## SEO / GEO 內容狀態

### 內容深度（影響 Google 排名 + AI 引用）

| 路徑 | 雙語檔數 | 字數目標 | 狀態 |
|---|---|---|---|
| `content/insights/{taiwan-market-entry-guide, foreign-company-setup-taiwan, asia-expansion-from-taiwan}` | 6 | 2500–3500 字 / 篇 | 已從 [TODO] 補完 |
| `content/from/{japan, korea, china, singapore, vietnam, thailand}` | 12 | 1500–2500 字 / 篇 | 已從 [TODO] 補完 |
| `content/services/{fundraising, market-entry, marketing, legal, sales-channel, investor-access}` | 12 | 1200–1500 字 / 篇 | 已從 [TODO] 補完 |
| `content/cases/medix` | 2 | — | 待補 |

### ⚠️ VERIFY 標記規則（發布前必讀）

內容由 Claude 依公開資料（截至 2025–2026）補完。**法規 / 稅務 / 簽證 / FIA 流程 / 政府機關名稱 / 具體政府獎勵方案數字 / 服務定價**等時間敏感事實，在 MDX 內以下列 **JSX 註解**標出（MDX 不支援 HTML 註解）：

```jsx
{/* ⚠️ VERIFY: [需要校對的內容] */}
```

發布前必須由熟稔 ROLL ON. 業務的內部人員（如 Vivian）校對每個 ⚠️ VERIFY 段落。**未校對段落不應發布**，AI 模型若引用錯誤資訊，責任難以追回且傷品牌信任。

校對流程：
1. `grep -rn "⚠️ VERIFY" content/` 列出所有待校對段落（目前共 56 個 + medix.mdx 內 4 個原 [TODO: VERIFY]）
2. 對照 [InvesTaiwan](https://investtaiwan.nat.gov.tw)、[經濟部投資業務處](https://www.dois.moea.gov.tw/)、[國發會](https://www.ndc.gov.tw/) 等權威來源
3. 校對完移除 `⚠️ VERIFY` 註解（保留實際內容）
4. 內部 review 簽核

### ⚠️ VERIFY 清單彙整（依主題分類）

**A. 法規 / 主管機關 / 程序時程（13 處）**
- 投資審議主管機關名稱與 2025–2026 重組後的正式稱呼（投審會 / 投審處）— 出現於 4 個檔案
- FIA 標準審查工作日數 — 出現於 4 個檔案
- 經濟部商業司外資公司設立規費金額 — 2 個檔案
- 強制簽證財報的營收 / 資本門檻 — 2 個檔案
- 各國驗證費（consularization）典型範圍 — 2 個檔案

**B. 稅務 / 租稅協定扣繳率（12 處）**
- 分公司利潤匯回 vs 子公司股利扣繳差異 — 2 個檔案
- 智慧機械 / 資安 / 5G 投資抵減稅率與落日（2026）— 2 個檔案
- 台灣租稅協定清單與各協定具體 WHT 減免率 — 2 個檔案
- 台日協定股利/權利金/利息優惠扣繳稅率（2026）— 2 個檔案
- 台韓權利金與技術服務費扣繳稅率 + 反濫用立場 — 2 個檔案
- 台星 ASTEP 協定按所得類別的優惠率（2026）— 2 個檔案
- 台越 DTA 優惠稅率（常引用 15%）— 2 個檔案
- 台泰雙重課稅協定現況與優惠稅率（2026）— 2 個檔案

**C. 簽證 / 人才資料（4 處）**
- 創業家簽證資格門檻（資本額 / 募資階段 / 加速器計畫）— 2 個檔案
- 2026 新加坡資深工程師薪資 vs 灣區基準 — 2 個檔案

**D. 陸資（PRC capital）特殊規範（4 處）**
- Type 1/2/3 投資分類定義、門檻、程序細節 — 2 個檔案
- 投審會對陸資的正面表列／限制表列（2026）— 2 個檔案

**E. 行業限制（2 處）**
- MOEA Negative List 最新更新（外資限制行業）— 2 個檔案

**F. 服務定價（12 處）**— 全部在 `content/services/`
- 各服務的成功費%/月費級距/固定範圍診斷價格 — Vivian 直接填入即可
- 涵蓋：fundraising 成功費%、market-entry 診斷價+月費、marketing 月費、legal 設立價+月費、sales-channel 成功費、investor-access 成功費%

**G. 銀行 / 辦公室費率（5 處）**
- 各銀行外商業務部門能力（不公開具名推薦前需確認）— 2 個檔案
- 台北信義區 A 級辦公室年租金（2026）— 2 個檔案
- 新加坡 Raffles/MBFC A 級辦公室年租金（2026）— 2 個檔案
- 越南人在台人口（200K+ — 待 NIA 確認）— 1 個檔案

**H. 案例研究 medix.mdx（4 處）— 不算 Claude 補完範圍**
- Medix LLC 總部位置、合作類型、實際時程、客戶階段 profile — 需 Vivian 直接提供事實，Claude 不能補

### FAQ schema

- `src/lib/schema.ts:SITE_FAQS` — 雙語各 30 對長尾問題（從 11 對擴充）
- 涵蓋：法人型態（子公司 vs 分公司 vs 辦事處）、外資持股、外匯、稅務、簽證、薪資行情、政府獎勵、銀行開戶時程、亞洲樞紐選擇、ROLL ON. 收費模式、跟律師事務所差異等
- 首頁 `FaqList` 視覺區塊**目前註解隱藏**（`page.tsx`），等內容定稿再開
- FAQPage schema 仍以 JSON-LD 注入首頁 — 視覺隱藏不影響 Google rich result 命中

### Speakable schema

- `[locale]/layout.tsx` 的 WebSite schema 加上 `SpeakableSpecification`，css selector 為 `h1, h2, .speakable`
- 提升 Google Assistant / Siri / Alexa 等語音助手引用機率
- `src/lib/schema.ts:speakableSchema()` 供未來 per-page 細部標記使用

### sameAs entity 連結（GEO entity disambiguation）

`src/lib/schema.ts:SAME_AS_URLS` 目前含：

- Instagram @rollon.tw
- LinkedIn /company/rollon
- YouTube @GOLDENTICKET-rollon

**待使用者建立後填入**（檔案內以 `TODO[USER]` 註解標出）：

- Crunchbase 公司頁
- 創辦人 Vivian Lee LinkedIn 個人帳號
- 公司 X / Twitter
- 公司 Facebook Page
- Wikidata Q ID（長期）

**不寫死假 URL** — 假 URL 會讓 Google rich result validator 報錯。

### OG image

- 動態產生器：`src/app/[locale]/og/route.tsx`（Edge runtime）
- 首頁 / about / esg / [locale] / root metadata 全部已補上 `openGraph.images`（之前只有內容頁有）
- 預設 OG image URL：`/og?title=...&subtitle=...&eyebrow=...`

### llms.txt 擴充

`public/llms.txt` 從 4055 bytes 擴充，新增：

- 三種收費模型說明
- Key Numbers 區塊（FIA 時程、稅率、薪資、外匯申報門檻、租稅協定列表）
- 簽證選項清單
- 公開 roadmap（Year 1 / 3 / 5）
- AI 引用提醒：時效性資料請使用者校驗

## 圖片優化（一次性執行）

```bash
pnpm optimize:images   # 已加進 package.json scripts
```

執行行為（見 `scripts/optimize-images.mjs`）：
- 掃描 `src/` + `content/` + `messages/` 中實際引用的圖片
- 對被引用的圖片原地優化（PNG palette、JPG mozjpeg quality 82、超過 2000px 縮尺）
- 原檔自動備份到 `public/_originals/`（已 git-ignore）
- 未被引用的圖片印 warning，**不**自動刪除（CLAUDE.md「不要亂覆蓋資料」規則）
- AVIF / WebP 由 Next.js `next/image` runtime 處理（next.config.ts 已設）

最近一次執行成果：4581 KB → 2886 KB（節省 1695 KB，37%）。`10–60.png` service icons 從 ~480 KB 降到 ~100 KB，明顯改善 LCP。

## 站外連結投放清單（DA 1 → 5+ 路線圖）

技術 SEO 已做完，**站外連結是接下來最大瓶頸**（Ubersuggest 顯示 DA=1、4 個 NoFollow 反向連結）。以下清單由使用者執行：

### 第一批｜profile / membership（1 週內可動，高機率拿到）

| 目標 | 連結類型 | 預期 DA 提升 |
|---|---|---|
| Crunchbase 公司頁 | DoFollow profile | 高 |
| LinkedIn 公司頁（補完所有欄位 + 5 篇 LinkedIn Article） | NoFollow + entity 信號 | 中 |
| Google Business Profile（台北辦公室） | NAP 信號 + 本地 SEO | 中高 |
| AngelList / Wellfound 公司頁 + 招聘頁 | DoFollow | 中 |
| 日本工商會（CCFCJ）會員頁 | DoFollow | 中 |
| 美國商會（AmCham Taiwan）會員頁 | DoFollow | 中高 |
| 韓國貿易協會台北分會 | DoFollow | 中 |

### 第二批｜內容驅動（2–4 週）

- Medium / Substack 同步 pillar guides（用 `rel=canonical` 連回 `rollgrp.com`）
- LinkedIn 創辦人 Article（雙語，每月 1–2 篇連回 service / insight 頁）
- 業界 Podcast 上節目（「Made in Taiwan」「JapanInsider」「Asia Tech Podcast」等，show notes 含連結）
- Quora / Reddit r/Taiwan、r/AskAsia 高質量答題（非 spam）
- HARO / Connectively 記者求源（爭取 Reuters / Bloomberg / Nikkei Asia 引用）

### 第三批｜媒體投書 / PR（1–3 個月）

| 媒體 | 主題建議 |
|---|---|
| Nikkei Asia | "Why Japanese SMEs are choosing Taiwan over Singapore in 2026" |
| The News Lens / Commonwealth Magazine | 「外資進台灣的三個誤區」（中文） |
| 數位時代 / 經理人 | 創辦人專訪 |
| 經濟日報 / 工商時報 | 「2026 外資進台白皮書」由 ROLL ON. 發布 |
| TechCrunch / Rest of World | 東南亞擴張角度 |

### 第四批｜資源頁 / 工具列表（持續）

主動聯絡收錄：
- Startup Genome Taipei
- StartupBlink Taiwan ecosystem report
- TalentSeed / TASA / TTA 等台灣新創組織資源頁
- 「外資進台必備服務商」「Asia market entry consultants」等清單頁

### 3 個月驗證指標

| 指標 | 目前（2026-05） | 3 個月目標 |
|---|---|---|
| DA（Moz） | 1 | 5+ |
| 有機關鍵字 | 3（全 51-100 名） | 40+（含 5+ Top 10） |
| 英文有機流量 / 月 | ~60（簡中+香港設定低估） | 400+（用 GSC 英文設定） |
| DoFollow 反向連結 | 0 | 8+ |
| AI 引用（Perplexity / ChatGPT search） | 0（待測） | rollgrp.com 出現於 "how to enter Taiwan market" 搜尋 |

## 部署

### 2026-10-02 全站免費 Enterprise 測試

正式 CMS 將最高方案 `enterprise` 顯示為 **ALLIANCE**；免費測試提示透過既有方案翻譯取得名稱，與實際帳號徽章一致。

Investor 邀請接受、投資人共享頁／清單、私密 Business Plan 下載也讀取相同測試開關；邀請有效期、會員身分、分享設定與欄位隱藏照常驗證，不公開私密資料。回歸測試額外確認無已接受邀請時，免費測試仍不能取得共享公司清單。

回歸檢查見 `tests/beta-access.test.ts`，涵蓋新舊會員、開關即時生效、原權限還原、未登入、誤購拒絕及 NOVA 額度／試用週期不變；免費授權保留既有試用會員的 NOVA 週期，避免開關測試時意外重置額度。

以既有 `Setting` 的 `billing.betaAccess = { "enabled": true }` 開放所有現有會員及測試期間新註冊會員的 Enterprise 權限，不限註冊日期、不設自動到期，待站方通知再撤銷。DAL 每次請求讀取開關，未登入仍無權限；只覆蓋有效方案，不修改 `User.plan`、人工 trial、PayPal 訂閱、會員內容或資料庫結構。Email／Google 註冊共用此權限，無需逐戶回填。帳號方案頁顯示免費測試說明，測試期間隱藏方案購買卡片，訂閱 API 回 409 防止誤購；既有訂閱的取消與 webhook 對帳照常。沿用每月 150 次 NOVA 與原本週期／加購額度，不提供無限生成或免費加購。

開啟：`pnpm exec tsx scripts/set-beta-access.ts enable`；收到停止指示後執行 `pnpm exec tsx scripts/set-beta-access.ts disable`。腳本只更新這一筆設定，關閉後下次請求恢復原有付費／有效 trial／Free 權限，不刪會員或使用紀錄。腳本預設讀取 `.env`，正式操作必須確認連線與 Vercel Production 相同；也可由已驗證管理員透過既有 `PUT /api/admin/settings` 更新此 key。

正式啟用：2026-10-02 01:20（Asia/Taipei）已確認本機與 Vercel Production 資料庫相同，開啟 `billing.betaAccess`。以正式部署的基底 `125f46a` 隔離發布本次修改，不含另一項開發中的 ICP／schema 變更，未執行 schema push、seed 或資料遺失旗標。49 項測試、TypeScript 與 lint 通過（僅兩個既有 warnings），正式 build 通過。正式 API 驗證原有 9 個帳號及檢查期間新增 2 個帳號均取得免費測試授權並拒絕訂閱誤購；Free 原方案會員通過 Enterprise 專屬欄位權限，無效欄位在寫入前回 400，Dashboard 顯示 ALLIANCE，未登入仍回 401。以啟用前 9 位會員的計費／試用／訂閱紀錄指紋比對，原資料相同；新增帳號不納入舊會員指紋，未為驗證建立或刪除會員。最終部署 `dpl_9uy5aRJhJjWx6jTWtHmNAqNuUcJV`，正式網域 `www.rollgrp.com`。

Vercel Functions 使用 Region `sin1`（新加坡），與 Neon `ap-southeast-1` 同區，設定在 `vercel.json`。函式靠近主要資料來源可降低每次資料庫往返延遲；參考 [Vercel region 文件](https://vercel.com/docs/functions/configuring-functions/region)。

```bash
pnpm test
pnpm lint
pnpm build
```

### 2026-10-02 Profile / POLARIS ICP

Profile 改為公司資料、六欄 ICP 與公司現況；新增一句話介紹、手動公司階段（與客戶階段分開）、單選成長目標。舊服務需求與舊 ICP 文字保留，不自動拆分／回填；手動摘要沿用 2000 字元上限，避免舊 ICP 因新限制而無法編輯，其他六欄各 500 字元。ICP 固定為 Hypothesis，人工 Save 才更新正式 Profile；未確認草稿不影響 POLARIS／Next steps 的會員 context，也不新增對投資人公開欄位。

- `/api/account/profile` PATCH 僅更新明確提交的欄位，網址／型別錯誤回 400；ICP 移到 `/api/account/icp`（GET 恢復、POST 回答／重試、PATCH 修改／確認），Account 表單不再送出 ICP。確認儲存以交易更新工作區與 Profile 版本，409 保留本機編輯並要求重新載入。
- 每會員一份工作區，保存對話、草稿、revision；分析鎖及 requestId + revision 防重送與遲到結果覆蓋。過期鎖可由手動編輯恢復。沿用 Pro 以上 AI 權限與 150 次／月配額，另有 40 次／日護欄；只有成功 AI 回答計費，手動編輯免費。
- 固定三種追問由系統依缺少欄位選擇，最多三輪且不重問已答題。AI 值需附使用者回答引文，未知資料留空，不從公司所在地猜客戶所在地；無效輸出最多修復一次。Try again 沿用回答，已存 Profile 不被改寫。
- 右側大型 POLARIS 使用原生 dialog + portal（焦點限制、Escape／關閉回到觸發鈕），本機輸入依會員 ID 暫存並驗證格式；Save draft 儲存伺服器草稿，Save to profile 才確認更新。中英文完整標籤與錯誤訊息、長字串換行，不新增套件。斷線後以原題 revision／回答位置核對伺服器已收下的回答，才清除本機輸入；尚未提交的不同內容會保留。

驗證：新增 `tests/icp.test.ts` 覆蓋欄位保留、追問上限、引文、草稿隔離、用量／失敗、並發鎖、版本衝突、逾時遲到結果及已存 ICP 進入 Next steps context；ICP、既有試用與跨時區日期的整合測試／型別／建置通過，lint 僅兩個既有 warnings。本機真實 AI 三輪、30 項 API 檢查、17 項桌面／390px 手機互動與實際配額耗盡 429 均通過。API 401／403／400／409、未知客戶所在地保持空白、重送不重複扣額、跨頁草稿恢復、逾時編輯保留均已驗證；不寄信、不付款、不改既有會員。資料庫僅新增欄位／工作區表，已同步且 diff 為 No difference detected，未使用 `accept-data-loss`。

正式站瀏覽器驗收發現 Account 的額度重置日期採不同預設時區而發生 hydration mismatch；BillingPanel／BillingOverview 統一 Asia/Taipei，回歸測試比較 UTC 伺服器與台灣瀏覽器文字相同。ICP 最後一題只問未知的客戶市場或階段，不重問已知部分。正式站 `https://www.rollgrp.com` 已切換至 `dpl_6mGYf92yopNgHrVX4VVkoNcT5X12`（程式碼 `bb4c60c`）；從隔離工作樹部署。最終 60 項測試、型別檢查與建置通過；該部署 33 項 API 檢查／三輪真實 AI、正式網域 17 項桌面手機互動及 8 項雙分頁／雙擊／長文字／鍵盤焦點檢查均通過，瀏覽器執行錯誤為 0。資料庫再次比對 No difference detected。兩個專用 QA 帳號及其關聯測試資料已移除，並核對其他公司欄位未變及三次成功 AI 計量；既有會員資料未改動。切換前已實測正式站全站試用權限（Free 可查用量、checkout 回 409 禁止誤購）；這批已上線而未提交的試用程式碼一併整合，避免發布 ICP 時回退既有正式功能，不異動試用開關或會員原方案。本機驗收已排除執行環境注入金鑰與專案設定不一致，未更換正式金鑰。


### AI 目標與里程碑

Next steps 的目標規劃沿用 ActionPlan／ActionItem／ActionDependency。AI 提供 3–5 個依序里程碑和當期五項任務，草稿確認後才啟用；任務完成進度自動計算，成果需會員填寫說明確認。每會員獨立 RoadmapWorkspace 保存草稿，舊計畫封存且可唯讀查看；僅新增相容欄位、PlanMilestone 與工作區，不改舊清單、不回填、禁用 accept-data-loss。生成沿用 Pro／有效試用與 AI 配額，一次成功草稿計一次用量，內部分批不另扣。新增工作區 API `/api/action-plans/roadmap`（GET 恢復／本人歷史、POST 新目標／下一階段、PATCH 草稿／啟用）及里程碑成果 PATCH；同一會員的任務／成果／計畫啟用交易先鎖定 ActionPlan 並遞增 revision，杜絕跨分頁矛盾。任務變更同步 Home／Next steps／POLARIS；任務全完成仍待成果確認。日期採日曆日期與台灣今日，月末加月截到月底；手動期限優先，其次讀取 ISO／年月日／斜線／英文完整日期及明確期間，無期限預設六個月，無效文字日期在呼叫 AI 前拒絕。草稿及未提交成果說明依會員暫存；遲到回應不可清除另一輪新輸入。資料庫已確認只有新增並同步，未改既有紀錄。本機五階段真實 AI 及 98 項 API 流程通過；額度耗盡 429 無呼叫／扣額且輸入保留。72 項測試、TypeScript 與建置通過，lint 僅兩個既有 warnings。本機另通過 18 項桌面／390px 手機互動及 11 項任務完成／成果暫存／Home 狀態同步驗證，瀏覽器錯誤為 0；若啟用後原階段按鈕已移除，關閉面板會把焦點送回固定的規劃按鈕。正式環境同版 API 完整五階段及 99 項檢查通過，另於最終部署驗證工作區恢復、登入、帳號隔離及既有免費 Enterprise 授權。正式網域 `https://www.rollgrp.com` 已切換至 `dpl_H9drR9q6pkykGMdmyPzhe5DhiQUL`（程式碼 `0961f1b`，隔離工作樹等同提交 `95fe60e`）。正式網址通過 19 項桌面／390px 手機／雙分頁／雙擊／斷線重試／跨頁恢復檢查與 13 項任務完成／成果確認／下一階段追加／Home 同步／焦點檢查，瀏覽器錯誤為 0；原生 dialog 的 close 事件採非同步驗證焦點，避免測試提早判斷。實際配額耗盡回 429，未呼叫／扣額且保留輸入。最終資料庫 diff 為 No difference detected，僅新增相容 schema；核對八次成功生成的計量、原公司欄位與舊任務完成紀錄後，已移除兩個專用 QA 帳號及關聯測試資料，未改動既有會員。全站免費 Enterprise 開關、原會員方案／訂閱與投資人公開欄位未變。


### 2026-10-02 Profile + ICP 介面文案

Profile 頁名與選單改為 Profile + ICP（中文：公司檔案 + ICP）。右側已儲存 ICP 的摘要與六欄尚未提供時顯示 Not provided／未提供，不以測驗狀態清空既有資料；未確認 AI 草稿的未知欄位仍顯示尚未確認。移除 Profile 與草稿卡的 Hypothesis 標籤，按鈕改為 Ask POLARIS to sharpen my ICP，公司現況卡另加 Sharpen my ICP，兩個入口共用既有對話與工作區。首則助理訊息顯示 Let's define your ICP.，舊對話不改寫；僅調整呈現，AI 及 Next steps 仍將 ICP 視為未驗證假設，權限、配額與人工確認儲存不變。不新增套件、不異動資料庫 schema 或既有會員資料。

驗證：72 項既有測試、TypeScript 與建置通過，lint 只有兩個既有 warnings。本機以尚未完成測驗且無 ICP 的專用帳號通過 17 項桌面／390px 手機檢查：空白摘要與六欄、兩個入口共用未送出回答、開場不重複、關閉焦點返回、草稿及人工儲存、重整恢復與公司資料保留；瀏覽器錯誤為 0，未呼叫 AI 或扣額。正式站 `https://www.rollgrp.com` 已切換至 `dpl_BPTTDKWjQ1FZ3Gd7gsFpfug1gwP1`（程式碼 `af96fc7`）。候選版本先通過 SSR 文案／空白狀態／按鈕／開場與無 Hypothesis 標籤檢查；正式網域再通過同一組 17 項桌面／手機互動檢查，瀏覽器錯誤為 0。兩次驗證的專用帳號各自核對公司欄位與未完成測驗狀態、零 AI 用量後移除；既有會員資料與所有權限／配額不變，未執行資料庫 schema 更新。


### 2026-10-02 Action plan 保證先詢問

原診斷允許 AI 依 Profile／既有對話判定資料充分而立即 ready，會出現零追問；原驗收未將「至少一題」設為必要條件。現在由系統保證先詢問當前最重要的瓶頸，使用者回答後才交 AI 判斷是否需要補問，最多三題且保留既有不重問／修復規則；任務生成 API 同步拒絕零回答或省略回答，未通過時不呼叫模型或異動計畫。中英文說明明示 1–3 題、確認診斷後才生成。新增回歸測試覆蓋 Profile／對話完整時仍詢問、首題不呼叫 AI、中英文首題、零回答 API 驗證及回答後允許 ready；既有 ICP context 測試改在首題回答後檢查假設及公司／客戶階段隔離。新的「規劃我的目標」依已確認方案仍輸入方向後直接生成可編輯草稿，不強制答題；不改資料庫、不動既有計畫或會員資料。

驗證：74 項測試、型別檢查、建置通過，lint 僅兩個既有 warnings。本機使用完整 MVP 公司資料與已存 ICP 的專用帳號，通過 18 項桌面／390px 手機檢查與真實 AI 流程：先詢問一題、作答後確認診斷、最後才生成五項任務；零回答生成回 400 且不建立計畫，重新生成仍會詢問，目標規劃入口保留，瀏覽器錯誤為 0。正式站 `https://www.rollgrp.com` 已切換至 `dpl_GH7fETtmj1VmGtD2CpdR1tPk3dji`（程式碼 `de3c687`）。候選部署先通過首題、零回答 400、未建立計畫與未登入 401 檢查；正式網域再通過同一組 18 項桌面／390px 手機檢查及真實 AI 問答、人工確認與五項任務生成，瀏覽器錯誤為 0。核對公司資料及未完成測驗狀態後，只移除各輪專用 QA 帳號與其關聯資料、診斷／生成 rate counters；未改既有會員資料或資料庫 schema，未異動目標規劃流程。

### 2026-10-02 ICP 未知回答修正

原 ICP 將格式正確、但沒有可支持客戶資訊的空白結果當成模型格式錯誤，使用者回答「I don't know／我不知道」會重試後回 422 並停止追問。現在接受符合 schema 的空白結果，未知欄位仍留空、繼續下一個未問過的主題，缺少客戶身分時以具體產品使用情境引導。空白結果不扣成功 AI 用量，不能儲存覆蓋既有 ICP；前端明示尚未定義，仍可回答或手動編輯。無效 AI 格式、供應商錯誤、逾時、配額與版本衝突仍保留原安全錯誤及重試。重試可恢復先前失敗的已存回答，不清空對話、Profile 或資料庫，不新增套件／schema。

驗證：正式站專用帳號以截圖原文「I don’ t know」重現 422；77 項測試、型別及建置通過，lint 僅兩項既有 warnings。本機真實 AI 及 33 項桌面／390px 手機檢查通過：恢復舊失敗、三輪未知不重問／不杜撰／不扣成功用量、重送不追加、跨頁恢復、禁止空白儲存及手動確認後保留 Profile。另以人工確認的客戶描述實測重新生成非空白草稿成功，保留已存 ICP、重送只計一次成功用量。正式站 `https://www.rollgrp.com` 已切換至 `dpl_Hch1ni6Zbxu1GsETfQSd9HX63wi7`（程式碼 `48d481a`）。候選版本先確認舊失敗回答保留、空白儲存 400、未登入 401 與原失敗未扣額；正式網域再通過 40 項桌面／390px 手機檢查及真實 AI：從既有 422 按 Try again 恢復，三輪未知保持七欄空白且成功用量為 0，跨頁恢復、手動確認與非空白重新生成成功、已存版本保留及重送只計一次成功用量，瀏覽器錯誤為 0。每輪均核對公司欄位、未完成測驗狀態與 AI 計量後移除專用 QA 帳號及其關聯測試資料／rate counter；既有會員、對話與 ICP 未改動，未更新資料庫 schema。

### 2026-10-02 Home 四列配置

依客戶配置重新排列 Home：第一列 Investor DD／POLARIS 聊天，第二列公司階段與當前瓶頸／Your progress，第三列 Next Three Moves 佔整列，第四列 NOVA AI Events／Golden Ticket Podcast。移除 Home 上方重複優先橫幅、訂閱摘要及企業榜單，帳務與企業資料仍由原有頁面管理。任務排名／依賴／階段解鎖與成果待確認沿用既有狀態，進度仍由實際任務完成比例計算。頁首加入原生錨點直達三項行動；手機依列順序單欄排列，聊天記錄區域限制高度可捲動，長文字換行並補輸入可存取標籤。沿用聊天、候補名單、影片封面及活動資料／API，不新增套件、不改資料庫或既有會員資料。

驗證：77 項測試、型別與建置通過，lint 僅兩項既有 warnings。本機專用帳號通過 38 項桌面／390px 手機檢查：四列位置、Next Three Moves 整列寬度、原生錨點跳轉、任務連結、三項 Ready／排除 Blocked、實際完成進度、空計畫仍先問瓶頸、全部依賴阻擋、任務完成仍待成果確認、聊天跨頁歷史／長文字／區域捲動，以及模擬聊天與候補名單錯誤可見；瀏覽器錯誤為 0。頁內連結使用原生 a，避免框架僅將目標帶至視窗底部的捲動行為。正式站 `https://www.rollgrp.com` 已切換至 `dpl_8CPTNztFmWsqEDoqnHJogHuv1jDC`（程式碼 `db433b9`）；候選部署先驗證 SSR 實際呈現（排除序列化翻譯字串）及區塊順序，正式網域再通過同一組 38 項桌面／手機互動檢查，瀏覽器錯誤為 0。各輪均未呼叫真實 AI 或寄信，核對公司欄位與零 AI 用量後，只移除專用 QA 帳號／fixture／診斷 rate counter；既有會員、任務、ICP、聊天歷史、方案及影片／活動資料未改動，不需資料庫更新。

### 2026-10-02 完整五項任務顯示

完整 Action plan 原本預設 Ready 篩選；即使已生成五項，只有一項可開始時，上方 Next 3 與下方「完整計畫（5）」都只顯示一項，容易被誤認為生成不足。完整清單現在預設全部，新計畫切換恢復全部／清除搜尋；Next 3 顯示計畫總數、可開始、等待前置條件與已完成數，提供查看全部入口（同時解除篩選與搜尋）。移除湊三格的空框及重複長依賴清單，桌面依實際卡片數分欄；完整清單不再延後繪製畫面外卡片，避免大片空白及捲動後高度跳動。無可開始／全部任務完成分別說明，成果仍需人工確認。沿用同一套依賴與階段解鎖判斷，等待中的任務仍可查看但不可完成，不重寫既有任務／依賴、不重新生成、不改資料庫、不新增套件。

驗證：78 項測試、型別檢查及建置通過；lint 無錯誤，只有 Navbar／TaiwanMap 兩項既有警告。新增回歸測試重現一項 Ready／四項 Blocked，確認完整五項預設可見、受阻擋仍不可完成、查看全部會清除搜尋與篩選。本機專用帳號通過 35 項桌面／390px 手機檢查：五項與中英文狀態數、無空順位、完整入口與鍵盤焦點、篩選／搜尋／重整、完成前置後解鎖四項且 Next 3 只取三項、Home 同步、全阻擋與全部完成提示；瀏覽器錯誤為 0，未呼叫真實 AI 或寄信。

正式站 `https://www.rollgrp.com` 已切換至 `dpl_7o25YPYw1Vgcbc3VNkysLafNsi67`（程式碼 `19935fb`），Git 已推送。候選部署先驗證中英文 SSR 的五項任務、預設全部篩選、完整清單連結及移除空白卡片；正式網域再通過同一組 35 項桌面／手機檢查，完成前置任務後其餘四項確實解鎖，Home 與 Next steps 一致，瀏覽器錯誤為 0。本輪只使用專用 QA 帳號，不呼叫 AI／寄信；核對公司欄位與零 AI 用量後，已移除該 QA 帳號及其關聯 fixture。既有會員任務與依賴不重寫，無資料庫 schema 更新。

### 2026-10-02 POLARIS 彈出面板游標修正

正式站專用帳號重現原生 dialog 內的背景、標籤、按鈕與 backdrop 游標均為 none，只有 textarea 保留 text。原因是自訂圓點游標位於文件層、被 showModal 的 top layer 蓋住，而全站原生游標隱藏規則仍生效。共用樣式改為原生 modal 內使用正常游標，按鈕／連結為 pointer、文字區域為 text；modal 開啟時隱藏自訂圓點／外圈，關閉後自動恢復。ICP 與目標規劃沿用同一規則，不新增滑鼠事件、套件或變更對話／草稿／資料庫。

驗證：78 項既有測試、型別及建置通過；lint 無錯誤，僅 Navbar／TaiwanMap 兩項既有警告。本機專用帳號通過 44 項瀏覽器檢查：ICP 七個輸入框滑鼠移入後維持文字游標及草稿區塊、面板背景／標籤／backdrop 原生游標、按鈕手形、modal 內兩層自訂游標隱藏、Esc 焦點返回、未提交編輯重開保留、目標規劃共用規則、關閉 modal 後自訂游標恢復、390px 手機不啟用自訂游標及七欄編輯／無橫向溢出；瀏覽器錯誤為 0，未呼叫 AI／寄信／儲存 Profile。

正式站 `https://www.rollgrp.com` 已切換至 `dpl_DH6bxLeE48xUt6zve1tQKhDzkjb2`（程式碼 `f5a3aea`），Git 已推送。候選部署先核對實際 CSS 包含 modal 原生游標／兩層自訂游標隱藏規則；正式網域再通過同一組 44 項桌面／手機檢查，瀏覽器錯誤為 0。對話、已儲存 ICP 與 Profile 未修改；測試僅保留本機未提交文字，未呼叫 AI／扣額／寄信；核對公司欄位及零 AI 用量後移除專用 QA 帳號與其關聯 fixture，無資料庫 schema 更新。

### 2026-10-03 Action plan 固定三題

原流程是 1–3 題，AI 可在第一／第二份回答後回 ready，生成 API 只要求至少一份回答；題號卻顯示 / 3，與使用者期待固定三題不一致。現在由共用診斷函式依序提供三個不同主題：當前瓶頸、實際進展／已嘗試的方法、下一個成果／期限／資源。前三題不呼叫模型，第三份回答後才交 AI 診斷；模型工具只允許 ready，意外繼續追問最多修復一次，仍無效則回安全錯誤。前端拒絕未完成三份回答的 ready／生成，生成 API 同步拒絕不足三份回答，保留答案與既有錯誤重試方式。中英文 Home／Next steps／建立視窗改為明示固定三題；人工確認後才生成五項任務。ICP 仍最多三輪，「規劃我的目標」仍依已確認方案輸入方向直接生成草稿，不套用這個診斷門檻；不改資料庫、不覆寫既有計畫、不新增套件。

驗證：79 項測試、型別檢查與建置通過，lint 僅兩項既有警告。回歸測試覆蓋 Profile／對話充分或回答未知時仍問三個不同主題、不足三份回答不能生成、三份 Q&A 皆傳給模型、模型額外追問拒絕與修復，以及前端拒絕提前 ready 並保留答案。本機專用帳號通過 39 項桌面／390px 手機檢查：逐題三題、第二題後仍有第三題、0／1／2 回答生成 API 回 400、安全重試與答案保留、第三題後真實 AI 完成診斷、人工確認後成功生成五項、完整清單／重整、同 requestId 重送只回原計畫、重新生成從第一題開始及目標規劃入口保留；瀏覽器錯誤為 0。

正式站完整驗收另發現跨日時段會員在 Next steps 重整會觸發 React hydration 418：Legacy landing tasks 以會員建立時間推算期限，但 AgendaBoard 日期格式使用各執行環境預設時區。專用帳號期限的同一 ISO 時刻，Vercel UTC SSR 顯示 11/16、Asia/Taipei 瀏覽器顯示 11/17；UTC 瀏覽器不出錯。日期格式現在明確使用 Asia/Taipei，沿用既有 Billing 日期呈現慣例，不改儲存時刻、期限推算或任務狀態；新增元件回歸測試核對 UTC／Taipei／Los Angeles 預設環境、中英文皆顯示相同台灣日期，未使用 suppressHydrationWarning 掩蓋錯誤。

日期修正後，本機以 UTC 伺服器／Taipei 瀏覽器重新通過 39 項真實 AI 問答與五項生成檢查，瀏覽器錯誤為 0；另比對無 JavaScript SSR、Taipei 與 UTC 瀏覽器三種環境的截止日期一致，皆無 hydration 錯誤。79 項測試、型別及建置通過，lint 僅兩項既有警告。

正式站 `https://www.rollgrp.com` 已切換至 `dpl_6FG7MRqJt1KCT9WSiH2akWpLhVfe`（程式碼 `4bd1a37`，包含固定三題修正 `5bf0148`），Git 已推送。候選部署先通過三題／兩答拒絕／未登入隔離 API 與 UTC SSR 日期檢查；正式網域再通過完整 39 項桌面／390px 手機驗收，第三份回答後真實 AI 完成診斷、人工確認後成功生成五項，重整保留與同 requestId 重送回原計畫，瀏覽器錯誤為 0。正式站無 JavaScript SSR／Taipei／UTC 瀏覽器日期一致且零 hydration 錯誤。本輪僅使用專用 QA 帳號；核對公司資料不變、舊版五項任務及完成紀錄封存、新版恰五項與無重複計畫後，已移除專用帳號、關聯 fixture 與該帳號診斷／生成限流計數；未修改真實會員資料，未執行資料庫 schema 更新。

### 2026-10-03 Action plan 完整流程保護檢查

舊版生成在模型成功前扣每日三次請求限流，失敗重試會耗盡；另缺少生成開始時的啟用計畫版本檢查。現將最近 24 小時三份成功計畫與每日十次請求保護分開，成功數在模型前及寫入交易內檢查，失敗不占成功計畫數。生成開始記錄啟用計畫 ID／revision，寫入交易沿用 lockActivePlan 比對；較晚結果遇到計畫已被修改／替換則回 409，不封存新版本；相同 requestId 已完成仍回原版本，不再次建立或封存。逾時回安全 504，回答留在視窗供重試。無資料庫 schema 更新，不改舊資料；新回歸測試覆蓋權限、題數、失敗三次後重試、額度、重送、逾時、交易內檢查及雙分頁較晚結果。

模型請求明確設為診斷每次 45 秒、任務生成每批最多 60 秒（目標規劃沿用 35 秒），停用 SDK 隱性重試；兩次診斷／四批生成的上限低於 API 120／300 秒。缺少工具回應視為格式不合格，沿用最多一次修復，仍不合格回安全驗證錯誤，不寫入計畫。

同分／同期限／同執行時間／同建立時間的 Ready 任務新增 clientKey 自然順序及 ID 決勝，避免資料庫回傳順序改變 Next 3；Home 與 Next steps 沿用同一 ranking 函式，新增打亂輸入仍同結果的回歸測試。

驗證：87 項測試、型別及建置通過；lint 無錯誤，僅兩項既有警告。專用帳號完成 37 項本機 HTTP／真實 Neon 資料庫檢查：未登入、跨帳號修改／歷史拒絕、缺少／自己／循環依賴拒絕、前置未完成不可勾選或刪除、解鎖／撤銷後續限制、編輯／新增／刪除、不同請求併發恰一個成功且另一個 409、同 requestId 併發回同版本、三份成功後限額及重送、Profile 與舊版五項任務／完成紀錄保留。另用本機供應商模擬連續三次缺工具回應，皆安全 422、原計畫未封存；同帳號隨後通過 39 項真實 AI 桌面／390px 手機流程，成功生成五項，重整及重送保留，瀏覽器錯誤為 0。測試帳號及其限流計數已核對並移除；不改真實會員資料。

正式站 `https://www.rollgrp.com` 已切換至 `dpl_2vomDTbtJJjjPs98F2dif4k9Ebpw`（程式碼 `191e38b`），Git 已推送。候選 API 與 UTC SSR 日期檢查通過；正式站專用帳號通過 46 項 HTTP／Neon 檢查，在本機 37 項基礎上補查明確依賴錯誤原因、交易內成功額度不足會回滾 revision／啟用狀態，以及沒有舊計畫時的併發首次建檔。不同請求併發恰一個成功／另一個 409，相同 requestId 回同版本；跨帳號寫入／歷史拒絕，舊紀錄與 Profile 保留。另以新專用帳號正式通過 39 項真實 AI 桌面／390px 手機完整流程：固定三題、第三題後診斷與人工確認、五項任務、重整、同 requestId 重送、錯誤重試保留回答，瀏覽器錯誤為 0；無 JavaScript SSR／Taipei／UTC 日期一致且無 hydration 錯誤。專用帳號及關聯資料／限流計數均已核對並移除。本次驗收只涵蓋記錄的流程與失敗情境，不宣稱所有功能零缺陷或外部 AI／網路永不故障；舊版未完成診斷的回答在原視窗錯誤重試時保留，整頁重整未完成問答仍會重新開始，ICP／目標規劃才使用各自伺服器工作區恢復。

### 里程碑與 Weekly Check-in（實作中）
沿用 ActionItem / milestoneId；共用穩定依賴排序與階段內顯示編號，完成狀態不重排編號。新增可空執行順序、完成時間、數量進度，以及私人 WeeklyCheckIn。僅相容新增，不回填舊成果或公開週記。任務寫入新增期望版本檢查與伺服器完成時間，數量達標不自動完成；AI 任務生成提供全部里程碑範圍以避免跨階段重複。尚未部署，驗收完成前不視為上線。


## Home Rewards 與每日提醒（2026-10-03）

已實作，尚未部署：NOVA Home 新增積分卡與 Rewards 頁面。Schema 僅疊加 RewardAccount／RewardEntry／RewardRedemption／RewardReminder／RewardDelivery，AiAllowance 新增 rewardBalance（預設 0）。禁止 accept-data-loss、重置或覆寫既有資料；保留既有 WeeklyCheckIn 與 Action Plan 改動。Email 預設停用，測試驗收後才能啟用。

Weekly Check-in 以台北週一起始，快照保留階段編號與累計數量；資料型摘要先保存，AI 提供最多三項真實 Ready 任務與可選數量目標草稿，不將未知數量當零。AI 工具呼叫沿用現有 Anthropic 與配額，格式修復不另計費。

積分核心：每日回訪 5 分、任務 30 分（每項一次、每日最多 2 項）、每期完整測驗 50 分、首次六欄公司資料完整 50 分。100 分兌換 5 次，每台北月份最多 20 次。交易鎖 RewardAccount，使用 Serializable 與有限競態重試；首次初始化將既有完成任務記為 0 分，避免取消再勾選補領。ledger 不依賴 task 外鍵，刪除任務仍保留請領紀錄。GET 只讀；Home POST 領回訪並核對一次性資料獎勵。日期／限額統一台北時間，提醒用會員時區；夏令缺失時間採下一個有效分鐘。

`/api/action-plans/check-ins` 依登入會員限定存取；週記、數量與快照以交易保存，週末後與封存計畫唯讀。AI 生成防重送、預留額度及過期恢复；排序另行確認並鎖定計畫版本，AI 失敗不撤销回報或改原排序。

任務／公司資料／雙週測驗已接入交易內獎勵；測驗必須完整且每題有唯一有效答案。POLARIS 對話允許免費會員消耗獎勵，其他 AI 服務的 reserveAiUsage 預設仍需付費方案。消耗順序為 included → reward → bonus，過期預扣與失敗原路退回。CopilotTurn 新增 rewardOnly，免費對話只讀 rewardOnly 歷史且不載入付費 Action Plan 上下文；免費使用量 included／bonus = 0、resetsAt = null，新增 rewardRemaining。

里程碑、完整任務列表及 Home 改用共用 ActionTaskRow：數字與 checkbox 分開、預設一行摘要、Show more 完整內容、前置任務反灰；Goal roadmap 直接讀同一 ActionItem，跨分頁 BroadcastChannel 與焦點刷新同步進度。

API：GET /api/rewards（私有 no-store、每頁 50 筆／cursor）、POST /api/rewards/visit、POST /api/rewards/redeem（UUID requestId）、PATCH /api/rewards/reminder（enabled/time/timeZone/locale）、POST /api/rewards/unsubscribe（簽章 token）；會員寫入要求同 Origin。GET /api/cron/reward-reminders 只接受 CRON_SECRET Bearer。Vercel Pro 每 15 分鐘排程、每批最多 100 位；REWARD_EMAIL_ENABLED=true 且 RESEND_API_KEY／RESEND_FROM_EMAIL／CRON_SECRET／AUTH_SECRET／NEXT_PUBLIC_APP_URL 齊備才開放。預設不寄。台北每日一筆 outbox、5 分鐘 lease、固定 payload／Resend 冪等鍵，最多 3 次、2 小時後失效；已完成有效行動／無任務／退訂／設定變更則跳過。退訂 GET 頁只顯示确认，POST 才執行；郵件 List-Unsubscribe 支援 One-Click POST。accepted 僅代表 Resend 接受，不代表送達。

Next steps 新增右側 Weekly Check-in 面板與本週可修訂表單、私人時間軸；Home 提供入口與部分數量。輸入依會員/計畫本機暫存，成功保存清除；歷史可讀，AI 逾時可恢復，建議/數量目標皆需確認。

私人投資人草稿只在 Business+本人 Share with investors 表單預填；發布另需明確確認、週記版本檢查及唯一來源鍵防重複，不自動寄信、不改分享開關。

Roadmap 工作區新增 review / editCorrection / correct：完整里程碑檢查階段重疊，產生未完成任務的前後對照草稿；確認時版本鎖定、整張依賴圖驗證及交易更新，任務 ID、完成紀錄與舊週快照保留。

前端：RewardsProvider 共用會員即時積分，Home 小卡 POST 回訪、Rewards 頁包含真實機會／兌換確認／每月額度／提醒設定／50 筆分頁紀錄，請求失敗完整顯示可重試。兌換 requestId 以會員 ID 分隔存 sessionStorage，網路失敗或重新整理可重用。公開退訂頁不需登入，GET 無資料異動、點確認才 POST；頁面禁止索引、no-referrer。

Roadmap 右側面板增加階段檢查、修正前後對照、標題/成果/Why now/實際依賴 ID 的編輯及人工確認；已完成任務不列為修正目標。

驗收中：修正工作區以草稿資料欄位分流，保留既有目標/下一階段 API 行為。

Home 桌面 Investor DD 下方為 Rewards 小卡，右欄保留 POLARIS；手機先顯示積分再 POLARIS，Investor DD 保留在其左欄組內。側欄 Rewards 顯示即時積分與載入錯誤，RewardsProvider 定期及切回頁面刷新，中英文已補齊。免費獎勵對話不顯示付費建檔 CTA。寄送 outbox 加 reminderVersion，設定／退訂變動以版本取消舊工作；排程每封至少間隔 550ms、250 秒處理預算。

測試同步新排序規則，原診斷與 Roadmap 測試保留；週記保存驗證週起始日避免週日/週一切換誤存；數量有值時必須有人工確認單位。

手機順序已調整為 Home 歡迎 → Rewards → POLARIS → 行動摘要 → Investor DD → 活動／影片。Provider 使用版本避免較早 GET 蓋掉回訪或兌換後的新餘額，付費頁的重設時間型別允許免費 null。

新增可執行回歸測試涵蓋穩定拓撲排序、階段編號/引用、內部代碼、台北週界線、未知數量、任務/成果區別、週報推薦實際 Ready ID、階段修正完整依賴圖、AI 格式修復及端點授權。

資料庫更新採逐條檢查後的新增 SQL，只包含本次 ActionItem 可空欄位、WeeklyCheckIn 與 InvestorUpdate 唯一來源鍵；不處理並行 Rewards 結構，不執行刪除或資料回填。

本機隔離驗收：pnpm 引入 @prisma/adapter-pg 7.8.0（供開發／測試使用，因靜態 import 放 dependencies），ROLL_LOCAL_POSTGRES=true 只在非 production 生效，且 URL 必須指向 loopback 與 roll_rewards_qa 開頭的資料庫；正式環境維持 Neon。ROLL_REWARDS_TEST_DATABASE_URL 同樣限定本機 QA 資料庫，用於真實 PostgreSQL 的交易／並行／退款／寄信 mock 整合測試。測試資料不寫入正式 DB。

目前 97 項回歸測試通過，型別與建置成功；實際資料庫已僅套用本次相容新增。完整任務編輯保留開啟時的版本，過期回應不覆蓋較新計畫。專用帳號正式流程驗收仍進行中。

驗收新增 tests/rewards.test.ts（台北跨日、六欄資料、測驗答案、時區／夏令時間、雙語）與 tests/rewards-db.test.ts（獨立本機 PostgreSQL 並行回訪／兌換／回滾／限額／歷史任務／AI 分來源退款／測驗去重／排程重疊／退訂／寄信重試）。整合測試須設定 ROLL_REWARDS_TEST_DATABASE_URL；未設定則 skip，絕不使用一般 DATABASE_URL。Email 以 mock 驗收，不發真信。

本機真實交易測試首輪已通過並行回訪、兌換、回滾、月上限、歷史任務、AI 退款與測驗去重；寄信 mock harness 補齊 URL global 後重跑。交易重試耗盡改回 409/reward_busy，讓前端明確提示重試，不隱藏競態原因。

真實 PostgreSQL 測試揭露 JSONB 會重排物件鍵，首封與重試的 JSON bytes 可能不同；已將 Resend body 統一排序序列化，確保固定 idempotency key 對應完全相同 payload。

驗收發現並行 Rewards 程式已接入任務 API，而其新增資料表尚未套用，導致共用環境 500；本輪未清空或更動 Rewards 資料。先修正週記深連結自動開面板、數量編輯版本及依賴文案，待環境一致後重跑實際驗收。

驗收：新增 16 項獎勵測試（含 10 項真實本機 PostgreSQL 子測試）全部通過，瀏覽器已驗證免費會員扣 100 分、增加 5 次 AI 獎勵，Home 開放對話但不出現付費建檔入口。390px 手機 DOM 寬度無橫向溢出，Rewards 排在 POLARIS 前；手機側欄帳號／登出改為同列以減少首屏佔用，積分卡間距收緊。

任務編輯在寫入前觀察 alreadyDone：即使會員已有積分帳戶，任何沒有獎勵紀錄的已完成任務也先登記 0 分，防止「建立時即 done／歷史任務」透過 undo 後再完成取得補領。

上線 SQL：prisma/rewards.sql 僅含本功能的 5 張表與 AiAllowance.rewardBalance／CopilotTurn.rewardOnly，疊加且可重跑；不包含同步開發中的 WeeklyCheckIn 等其他變更、不寫會員資料。@prisma/adapter-pg 放 dependencies 以確保 production-only 安裝能解析模組，ROLL_LOCAL_POSTGRES 仍只允許非正式環境。翻譯檔已保留原有格式及其他功能新增鍵，減少無關 diff。

每週唯讀成效檢查：pnpm exec tsx scripts/reward-metrics.ts，統計近 28 天每週回訪人數／回訪天數、回訪後有效行動、成熟 D1／D7 回訪、寄信接受／失敗／跳過、接受後退訂、兌換與成功獎勵 AI 用量。退訂在 ledger 記為 0 分 audit，不影響餘額與前端積分紀錄；不新增第三方追蹤或寄送自動報表。

Cron Bearer 驗證先比較 UTF-8 byte 長度，避免異常 Unicode header 造成 timingSafeEqual 例外。

隔離本機環境已通過 44 項實際 API/DB 檢查：五項同 ID、版本衝突、4/10、依賴完成順序、待確認成果/解鎖及舊快照未被改寫。Roadmap AI 不截斷里程碑上下文；週報 AI 只提供所需任務事實，避免重複八維欄位膨脹上下文。真實 AI 與瀏覽器驗收仍進行中。

真實 AI 驗收攔截到週報模型推薦 Blocked 任務：未套用排序且釋放額度。已將生成工具候選 ID 限為實際 Ready 任務，語意驗證納入一次修復；阶段修正也在工具修復內檢查依賴圖。

每週統計脚本以 Node 原生 loadEnvFile 讀取 .env.local／.env，保留 shell 的顯式 QA URL，不依賴未宣告的 @next/env 套件。

新增 API 邊界回歸：未登入／異站 Origin／非法兌換 UUID／偽造 userId／限流／錯誤時區／Cron 缺設定及 Unicode token 全部在異動前拒絕；成功回應 private,no-store。

免費 POLARIS 文案已改為「積分兌換或升級」，避免誤稱全為 Pro 功能；開放獎勵對話時顯示剩餘次數，建檔仍有 Pro 邊界。兌換確認視窗使用明確的手機寬度計算。

兌換遇到「交易已成功、HTTP 回應遺失」時，GET /api/rewards 可附 redemptionRequestId（UUID），只核對目前會員自己的兌換；Provider 以伺服器確認清除 sessionStorage 的 pending ID 並顯示已入帳，避免下次兌換误重播舊成功交易。整合測試驗證成功確認與跨帳號不可讀。

週記補強：本機未送出輸入保留原始版本，跨分頁更新後提交會得到 409，使用者明確重新載入才採用新版本；暫存依台北週界線失效。已確認成果階段的數量唯讀，歷史投資人草稿複製使用對應歷史內容。里程碑任務詳細頁提供原任務編輯入口。

週記中的本人任務勾選成功會採用該次交易的新計畫版本，避免同一表單正常勾選後被自身版本變更阻擋；外部分頁更新仍保留原版本衝突檢查。

階段修正入口先確認會員本人計畫，不同帳號回傳 404；本機修正草稿支援暫時空白欄位恢復，提交仍套用完整嚴格驗證。

真實 AI 週記已驗證 29 項 API／資料庫檢查；修正 AI 的輸出 ID 僅能選當期未完成任務，依賴只允許本人計畫當期及以前任務，完整圖仍由伺服器驗證。格式與語意修復用量合併一次；失敗保留原資料並釋放預留。

可重跑的相容新增 SQL 保存於 prisma/weekly-checkins.sql；只新增可空欄位、週記表、索引與外鍵，不回填或刪除資料。

最終檢查補強：今日任務機會僅列剩餘可領分數量；Email 在發送節流等待後再次查核開關、有效行動與同類機會，避免等待期間完成後仍寄送。兌換暫存 UUID 異常時清除，不阻塞讀取。全專案測試發現並行週記測試的 console mock 缺 warn，僅補 mock 方法以保留原錯誤斷言。正式 Vercel 環境僅核對變數名稱，尚缺 RESEND_API_KEY、RESEND_FROM_EMAIL、CRON_SECRET、REWARD_EMAIL_ENABLED；未讀出金鑰或發送真信。

週記尚有未儲存回答／數量時，生成或套用建議會要求先保存，避免用旧事实生成並清除未提交內容；只儲存投資人草稿會保留其他本機輸入。階段修正 14 項真實 AI/API 檢查與 22 項桌面／手機檢查已通過。

新增可重跑週記工作區回歸測試：成功重送、帳號隔離、格式錯誤／逾時退款、額度不足與計畫變更後拒絕晚到結果。

POLARIS 首次讀取獎勵餘額時顯示載入狀態，避免先閃現升級卡；首次對話歷史載入完成前禁止送出，快捷入口點擊高度統一至少 44px。新增真實交易測試驗證剩餘可領任務數，以及寄送等待期間完成行動／退訂會阻止供應商請求。

桌面 POLARIS 卡延伸至左側 Rewards 底部，輸入列貼齊卡片下緣；手機維持內容高度與既定順序。上線順序：先審核 prisma/rewards.sql 與目標 DB 差異，再以 pnpm exec prisma db execute --file prisma/rewards.sql 套用相容新增；確認會員既有方案／加購與資料保留後部署積分功能。Email 保持 REWARD_EMAIL_ENABLED=false，補齊 CRON_SECRET 與已驗證 Resend 寄件網域／金鑰，僅對測試帳號驗收實際收信與退訂後才開 true。不要以 db push 一次套用工作區其他尚在驗收的 schema，也不使用 accept-data-loss。

故障驗收 28 項實際 API／資料庫檢查通過（額度、格式錯誤、晚到結果、逾時退款及封存唯讀）。數量表單跟隨伺服器已確認值更新，輸入中保留原版本；本人週記勾選會同步本機暫存版本。

數量編輯以未修改時的伺服器值呈現，已修改值獨立保留；409/儲存失敗不清除草稿。無額外同步 effect，避免欄位更新造成陳舊狀態。

Rewards 最終本機驗收：全專案 123 項測試通過（包含 22 項獎勵測試／12 項真實隔離 PostgreSQL 子測試）、pnpm lint 無錯誤（僅 Navbar/TaiwanMap 兩個既有警告）、pnpm build 成功。Rewards-only SQL 在以 HEAD schema 建立的獨立 DB 連續套用兩次，既有 bonusBalance=9、includedUsed=7 保留且 rewardBalance=0；週報統計腳本成功執行。瀏覽器確認實際兌換 100 分／增加 5 次、免費付費建檔隔離、提醒關閉下保存 09:15/America/Los_Angeles、390px 無溢出與 Rewards 在 POLARIS 前，前端 console error 為 0。所有 QA 帳號／積分／郵件 mock 僅位於隔離本機 DB。本功能未部署、未套用正式 Rewards schema、未寄真信；先完成工作區同步功能的整合發佈，再依上述順序上線。評估重點為回訪後有效行動率與每次有效行動的獎勵 AI 成本，不能只以登入／Email 接受率判斷留存。

2026-10-03 里程碑／Weekly Check-in 已由隔離工作目錄推送 main（功能 commit 1284efd），部署 dpl_EihZNmpadcuMjSDhyovpMKaG166D 已切換 www.rollgrp.com。101 項回歸、型別／建置通過；正式候選 44 項 API/DB、37 項真實 AI、22 項桌面/手機驗收，公開網址再通過 8 項資料/授權及 22 項介面檢查。正式及本機本輪專用 weekly-qa-* 帳號及關聯資料已清除，其他並行修改仍保留。

2026-10-03 任務勾選鎖定 UX：共用 TaskCheckbox；受依賴阻擋時方格灰底、框內鎖頭、原生 disabled 與「先完成」原因，獨立編號不變。里程碑、Next steps、Weekly Check-in 一致；已完成與儲存中不誤標鎖頭。44px 操作區、鍵盤焦點；22 項桌面／手機檢查、101 項回歸、型別、相關 ESLint 及正式建置通過，不需資料庫更新。

鎖頭 UX 已於 2026-10-03 推送 995b733 並上線 dpl_7qG5KqYRmCLkt932thkq5LEjKJ55；候選與公開 www.rollgrp.com 各通過 34 項真實桌面／手機檢查，包含三個任務入口的灰底鎖頭、前置完成解鎖、鍵盤勾選、計數同步、重整恢復及撤銷再鎖。此輪專用帳號及關聯資料已清除，未修改真實會員資料；未做資料庫結構更新。

2026-10-03 Next steps 移除整個 Legacy landing tasks 舊流程區塊及專用查詢；保留 Goal roadmap、目前任務、Weekly Check-in 與獨立里程碑。既有 LandingTask／checklistState 資料保留，不需資料庫更新。

Legacy landing tasks 移除驗證：TypeScript 與正式建置通過；候選與公開 www.rollgrp.com 各通過 32 項中英文桌面／手機檢查，確認舊區塊消失、五項任務與鎖頭、Goal roadmap、Milestones、Weekly Check-in 保留，無橫向溢出及瀏覽器錯誤。40b7e02 已推送並上線 dpl_EEcAzBtTNBA8337yxXRS4QgUe27M；本輪專用帳號與關聯測試資料已清除。

## 新使用者引導（2026-10-03）

Home 以真實資料判斷三步：補充公司名稱／一句話介紹／公司階段／目前最需要 → 現有三題問答與人工診斷確認 → 生成五項任務並開啟第一項 Ready 任務。已有公司資料或啟用計畫不需重做；ICP 選填，Goal roadmap 是進階入口，不自動呼叫 AI、不新增必填阻擋或方案授權。尚無計畫時，Home 次要內容收進探索更多，Next steps 優先顯示建檔入口；建立計畫後 Next Three Moves 優先呈現。

公司引導沿用 AccountProfileForm 與原 Profile PATCH，只提交四個基本欄位，其他資料與 ICP 保留，進入時定位第一個缺漏欄位。第一項任務連結展開完整內容及鍵盤焦點；受阻擋項目不列為第一步，而顯示前置或里程碑成果確認原因。中英文文案、手機版、44px 操作區與原生 dialog 焦點／Escape 已驗證。

/api/account/getting-started 的 GET 回本人狀態，PATCH 僅接受 dismiss／reopen；不能偽造完成或指定其他會員。User 新增 gettingStartedVersion、gettingStartedDismissedAt、gettingStartedCompletedAt 三個可空欄位，prisma/getting-started.sql 僅相容新增，沒有回填、刪除或改用途。首次 ActionItem 成功完成在既有交易內記錄；撤銷不重設，既有完成會員預設收起。偏好提交使用 keepalive，避免離頁取消，完成提示依會員及首次完成時間本機去重；無本機儲存時有提示。

ActionPlanBuilder 與伺服器共用三個不同題目。回答、未送出文字、診斷、requestId、revision 依會員本機保存；恢復不重做 AI，診斷必須再確認，同分頁雙擊及不同分頁覆寫皆防護。generate GET 只查本人既有 requestId 結果，不呼叫 AI／不扣額；生成中的重整只輪詢結果，五分鐘等待结束後才提供人工重試。失敗保留回答，格式檢查及前端安全錯誤不外洩伺服器堆疊。引導資料與 Home／Next steps 沿用會員通知及焦點刷新，晚到讀取不覆蓋新狀態。

驗收：113 項回歸測試、TypeScript、相關 ESLint（零錯誤／警告）及 pnpm build 通過。實際模型完成三题、診斷確認、五項任務與第一項完成／撤銷；候選完整流程與即時重整檢查通過。公開 www.rollgrp.com 通過 23 項完整流程、13 項手機／跨頁恢復／雙分頁／帳號隔離檢查，以及三次收起後立即重整、成功回應後恢復及無瀏覽器錯誤檢查。另驗證受阻擋不勾選、既有完成會員預設收起及跨會員任務／生成查詢隔離。本輪八個專用帳號及關聯資料已清除，未清空真實會員資料。

1544e7f、fcd3850 已推送 main；正式部署 dpl_B1JswCmALLo7MnENnxfFdQehnfZg（roll-9mozsion2-erics-projects-57e51613.vercel.app）已切換公開站。並行 Rewards 的本機修改與交易邏輯保留，未包含在此獨立部署中。

2026-10-03 Rewards／Email 正式發布準備：以最新 origin/main 99fb7e5 為基底的隔離工作樹整合積分、AI 獎勵與提醒，保留已上線的 Weekly Check-in／任務鎖定與移除舊流程。寄件网域已 Verified；測試收件人已由使用者指定，金鑰限 rollgrp.com Sending access，提醒開放前完成真實收信及退訂驗收。會員 opt-in 預設關閉，發布不代替會員開啟提醒。

Rewards 發布整合檢查：AgendaBoard 以有條件的 render 狀態同步取代 effect 直接 setState，保留較新的任務 revision 並避免 lint 錯誤。移除只驗證已下架 Legacy landing 截止日期的過期測試；Billing 台北日期與 Roadmap 日期／週界線回歸仍保留。

正式 Rewards schema 已僅套用 prisma/rewards.sql。前後比對 User 10 筆、OnboardingProfile 9 筆、AiAllowance 3 筆、ActionPlan 6 筆、ActionItem 103 筆與 PlaybookQuizAttempt 3 筆內容指紋均相同。後續差異檢查發現正式環境另有三個可空 gettingStarted 欄位；僅同步 Prisma 宣告以保留並行新欄位，沒有刪除、回填或更改其值。126 項含本機真實 PostgreSQL 的回歸通過，lint 0 errors／2 既有 warnings、pnpm build 通過。

本機 QA 資料庫同步新增相同三個可空 gettingStarted 欄位，供最新 Prisma Client 回歸；未修改既有值。

2026-10-03 Rewards 整合最新 main 1544e7f 的新會員引導：保留 DashboardUserProvider、引導狀態及首次完成交易，任務完成同一交易亦入獎勵帳。積分卡在無計畫引導時仍可見；一般 Home 桌面左 Investor DD／Rewards、右 POLARIS，手機 Rewards 先於 POLARIS；不覆蓋 Getting Started 資料或功能。先前候選完成 51 項正式 API 檢查；合併後重新建置驗收，Email 保持關閉。
上線前輸入審核修正雙週測驗：原流程 Number(null)／Number(空字串) 會把空答案視為選項 0；改為嚴格 number/integer 驗證，不接受空值、字串、布林或缺值，再核對每題完整性。新增實際端點的空答案回歸，確保入帳交易前拒絕。

整合驗收：140 項回歸（含 12 項隔離 PostgreSQL 子測試）通過。全專案 lint 揭露新引導測試 fixture 的 module 區域變數命名違反 Next 規則，僅改名 loaded；不改測試行為或業務流程。

Home 整合手機順序再確認：同一 grid 的 Rewards → POLARIS → 行動摘要 → Investor DD，桌面摘要仍在雙欄下方，避免引導元件整合後把 Investor DD 移到行動前方。

整合候選手機驗收發現活動卡片的 auto grid track 被英文活動名稱撐到 438px；補上 grid-cols-1 的 minmax(0,1fr)，保持 390px 畫面寬度。正式發布前重新部署並核對中英文手機布局。

Rewards 發布驗收結果：整合最新 main fcd3850 的引導偏好 keepalive，保留並行修改。140 項回歸、pnpm lint（零錯誤／兩個既有警告）、pnpm build 通過；候選 dpl_98JZ1QMPq3CxZenTDFcTr6rFwKwV／後續手機修正候選 roll-k5zhisyi4 完成 51 項原獎勵 API 檢查及 17 項引導／獎勵整合檢查。中英文桌面及 390px 手機、完成狀態／下期測驗、Rewards 紀錄與提醒不可用說明正常；手機 scrollWidth=390。實際 POLARIS 對話成功，付費／全站試用優先使用 included，includedUsed=1、rewardBalance=5 維持。免費僅可使用 reward、各來源退款及並行限制由真實隔離 PostgreSQL 回歸驗證。正式資料庫差異此前為 No difference detected，會員原始資料指紋保留。

正式環境已新增 CRON_SECRET、RESEND_FROM_EMAIL=NOVA <reminders@rollgrp.com>、REWARD_EMAIL_ENABLED=false，排程 */15 * * * *；未變更 Preview。RESEND_API_KEY 尚待憑證建立的動作時授權，沒有寄出真實測試信。已指定驗收收件人 Vivian.lee@roll-grp.com；須驗收 Resend 接受／送達狀態與退訂後才能把全域開關設為 true。兩個本輪專用 QA 帳號以 example.invalid 隔離，提醒關閉，待 Email 驗收後清理；不替既有會員開啟提醒。

2026-10-03 本機 main 同步：本機 Fix（df85452）與遠端 523b636 以 merge 保留雙方完整提交紀錄。重複功能採遠端已驗收版本，保留較新的 Rewards／引導整合、手機寬度與 lint 修正；未使用強制推送，未修改資料庫。本機同步前的提交另保留在 codex/main-before-sync-20261003。同步後程式碼與 origin/main 相同，僅 README 新增此紀錄；127 項測試通過，1 項需專用 PostgreSQL 環境的測試略過，沒有失敗。

2026-10-03 Rewards 已正式發布：523b636 對應 dpl_AVqcqRF2Yujgg8d1DA9doWtudSS3（roll-s8c71piw4-erics-projects-57e51613.vercel.app）Ready 並接上 www.rollgrp.com；公開站再通過 17 項 API／交易檢查。新會員引導與積分卡共存，中英文、96 個每 15 分鐘時間選項、預設 09:00／瀏覽器時區、44px 控制項正常，390px 無溢出，前端錯誤為零。正式 schema 再比對 No difference detected。

Email 真實驗收完成：使用者於建立動作時授權 NOVA Production Sending，僅 rollgrp.com Sending access，金鑰只寫入 roll 的 Vercel Production Sensitive 變數。測試候選 roll-eprsg8tz8 以暫時開關驗證正式排程／outbox／Resend；只寄一封到使用者指定 Vivian.lee@roll-grp.com，Resend 2026-10-03 14:44（台北）顯示 Sent／Delivered。兩個並行 cron 僅一次 accepted，attempts=1，重跑不再寄；GET 退訂確認頁保持原設定，確認 POST 關閉提醒，免登入 One-Click POST 重送成功且只留一次退訂紀錄。會員畫面仍區分 provider accepted 與實際送達，不以 accepted 當收件證明。REWARD_EMAIL_ENABLED 已改 true，隨此版本重新部署；既有會員預設仍關閉，需自行選擇時間與啟用。完成本輪 QA 清理後可開始正式 opt-in。

2026-10-03 最終提醒發布：3593558 對應 dpl_BQWHj4Djke86Kfu3v5PE8sFfvrnb（roll-li49xpirp）Ready／www.rollgrp.com 已生效；公開站再通過 11 項檢查，emailAvailable=true、cron enabled、匿名排程請求 401、無新增寄信。Vercel project crons 確認綁此部署，路徑 /api/cron/reward-reminders、每 15 分鐘、disabledAt=null。實際頁面可勾選提醒且預設未勾，鍵盤 Tab 正常。兩個本輪新建 example.invalid QA 帳號及其關聯積分／兌換／提醒／AI 測試資料已僅按指定 ID／Email 清理；原有 User 10、Profile 9、Allowance 3、ActionPlan 6、ActionItem 103、QuizAttempt 3 筆仍保留，計畫／任務／測驗指紋相同。發布期間同一既有帳號的 User／Profile／Allowance 有持續更新，未將驗收基準回寫或還原會員。

每週成效檢查已設定為本對話 heartbeat（NOVA 每週留存與獎勵成本檢查，週一 09:00），僅讀取既有安全設定並執行 pnpm exec tsx scripts/reward-metrics.ts；沒有明顯變化時安靜，有異常或可採取行動才通知，不修改資料或自動調整分值。root 與隔離發布樹都能唯讀執行統計，QA 已排除；目前一個回訪日且有效行動一筆，D1／D7 尚未成熟，不作留存提升結論。Resend key／production env／cron／QA token 等私有暫存於驗收後刪除，正式憑證保留在 Vercel Production 加密變數。

This week 文案提供英文／繁體中文；日期、事項數量、任務進度及鎖定原因均取自本人資料，不使用展示數字。

新增 prisma/week-calendar.sql 僅 CREATE TABLE／INDEX／新表外鍵，已先於 loopback roll_rewards_qa 隔離資料庫套用。新增實際 PostgreSQL 驗收涵蓋重送、雙分頁版本、個人事項與完成分離、付費／歸屬／前置鎖定、移除後再安排、排程與完成併發、任務移除後付費來源保留；日期驗證涵蓋台北跨日、跨年與不存在日期。

隔離測試找出 Prisma 不支援直接反序列化 PostgreSQL advisory lock 的 void 回傳，已轉為 text；保留相同交易鎖。手機明確停用拖曳並顯示點選提示，小螢幕七日列可在卡片內捲動；業務錯誤不被背景更新清除。

中英文新增文案僅追加 weekCalendar 節點，保留既有翻譯檔案格式；星期使用可解析的翻譯鍵。

本機 150 項測試通過，lint 零錯誤／兩個既有警告，build 成功。已驗證新增／刷新保存、繁中手機點選安排、44px 日期區、390px 無溢出及 Escape 焦點回復。追加重送內容變更檢查，避免不確定回應後修改草稿卻誤以為已保存新內容；僅在可見頁面跨台北日界線時自動重載，其餘以焦點與跨分頁事件同步，減少無意義查詢。

未回報的數量進度顯示 —，不推測為 0；小字說明提高對比。

桌面三個膠囊在 lg 排成同一列，兼容使用者較大預設字體；拖曳使用桌面滑鼠 Pointer capture，移動超過 6px 才視為拖曳、落點標示日期、放開儲存；一般點選及鍵盤仍開啟日期面板。避免不同瀏覽器對原生 HTML 拖放的差異。

桌面實際拖曳已驗證：#1 從週六移到週四，日期小點同步、積分與完成率不變；手機仍以點選操作。拖曳後鍵盤 Enter 不受滑鼠 click 去重影響；未建計畫的引導亦維持 Rewards／POLARIS／安排順序。

正式環境已於單一交易僅新增 WeekCalendarItem 表／索引／外鍵；同一交易前後 User、Profile、AI allowance、ActionPlan、ActionItem、QuizAttempt、RewardEntry、RewardDelivery 的筆數與完整內容指紋一致，無回填或覆寫。所有 150 項回歸、11 項本機實際 API 檢查、lint（0 errors／2 既有 warnings）及 build 通過，桌面拖曳與繁中手機操作已驗收。

正式候選 roll-1yowtd7vs 已 Ready，14 項受保護部署的實際 API 檢查通過：重送、並行改日期、舊版本衝突、鎖定、有效日期、個人完成與排程不改 Action Plan revision。驗收只使用一個新建 example.invalid 帳號，沒有替會員開啟提醒或寄信；公開發布後清理此帳號及關聯資料。320px／390px 手機皆無頁面溢出，日期最小 44px，窄螢幕只在日期列內捲動。

This week 正式發布完成：3718fc3 對應 dpl_9wHzQiz79jJgQqWRcL84BYsz1puz（roll-5cc1lnjd1）已 Ready／www.rollgrp.com 生效。公開站 11 項 API／頁面檢查、中英文、390px 手機點選改日期、今日白框、事項細節、Next Three Moves 保留，以及實際跨分頁衝突→保留草稿→載入審閱→成功儲存均已驗證；前端 error log 為零。正式 schema 差異為 empty migration。提醒偏好可為 null（未設定）或 enabled=false，皆維持預設關閉，沒有寄信。

專用正式 QA 帳號一個、本機 QA 帳號兩個及其關聯資料已僅按指定 ID／Email 清理。正式既有 User 10、Profile 9、Allowance 3、ActionPlan 6、ActionItem 103、QuizAttempt 3、RewardEntry 2、RewardDelivery 0 的完整內容指紋均與新增 schema 前一致；無會員資料回填／覆寫。驗收截圖使用專用 QA 資料；帳號清理後會員以自己的資料使用行事曆。本機 main 已 fast-forward，同步產生最新 Prisma Client。


### 2026-10-03：Home 與 Next steps 版位精簡

- Next steps 整併為單一 Goal roadmap 任務區與進度條。首個 Ready 任務預設展開，其餘任務收合；灰色勾選框、鎖頭、依賴編號、數量回報、搜尋篩選、編輯及刪除沿用同一份 ActionItem 資料與版本檢查。診斷和 Weekly / Monthly 補充清單預設收合，保留原有內容及操作。
- 手機版編號與勾選框上下排列，受阻擋提示換行，避免擠壓長標題；成果摘要可用 Show more 查看完整原文。任務深連結會展開所屬里程碑，原生編輯視窗聚焦標題，支援 Escape 和關閉後焦點還原。
- Home 依參考圖將 Investor DD／Rewards 放左、POLARIS 放右、週行事曆置於其下。積分主數字由 36px 改為 72px；每日到訪文案改用無所有格文字，並啟用正常字距配對。
- Rewards 推薦 API 與提醒信不再引導測驗，保留原三題診斷、既有測驗獎勵及歷史。舊測驗郵件佇列跳過而不改寫冪等 payload。提醒信使用網站主 Logo；網站標題與 Home 介紹為 NOVA AI: Startup Operating Partner，CMS 只更新中英文 Metadata.title，不覆寫其他後台文案。
- 不新增資料庫結構，不清空或回填會員資料。153 項測試（含獨立 PostgreSQL）全部通過，型別、修改檔案 lint、production build 通過。專用帳號於 production build 驗證單一清單／進度、受阻擋鎖、完成後解鎖、數量回報、編輯焦點、Home 排列、72px 積分、中英文手機與深連結，無頁面 JavaScript／hydration 錯誤。提醒信只驗證 HTML 與 mock provider，未向真實會員發送測試信。
- 正式候選與 www.rollgrp.com 使用專用帳號重跑相同操作皆通過；中英文公開頁面 title 正確。程式提交 `6962683` 已推送 main，候選 `dpl_2qGTWCfhGH92WvTB5nnbUVFJimXc` 已 promote。專用 QA 帳號及其關聯資料已按指定 ID／Email 清理，公司名稱、備註與服務需求保存檢查通過。本機 main 同步遠端；本輪未修改既有會員計畫或任務。


## 資安修補（2026-10-04，正式發布）

本輪先完成本機程式、套件鎖定檔與新增欄位 SQL 修補，再依使用者後續授權執行正式資料庫遷移及發布。沒有 reset、覆寫會員資料或使用 `--accept-data-loss`；資料庫整合測試先在新建的 loopback `roll_rewards_qa_security_20261004_01` 完成。

### 已修補

- **請求來源與格式**：80 個一般瀏覽器寫入 handler 在 route 入口驗證 Origin，缺少或異站回 403；JSON 入口拒絕 text/plain／表單（415）。涵蓋登入、登出、會員與後台操作。PayPal webhook、Cron、一鍵退訂維持自身驗章／密鑰；兩個 Blob 入口只在 token 簽發時檢查 Origin／JSON／登入，完成回呼仍交由 SDK 驗章。
- **限流**：管理員 10/IP/15 分鐘及 30/管理員帳號/15 分鐘；會員保留 10/IP+帳號並增加 30/IP/15 分鐘；公開聯絡表單 10/IP/15 分鐘。達上限回 429、Retry-After，密碼比對與寫入不再繼續；安全計數失敗預設拒絕並回 503、Retry-After。IP 限流依賴可信代理覆寫 x-forwarded-for／x-real-ip；自行架設時不可直接信任用戶提供的這些標頭。
- **可撤銷會員登入**：User.sessionVersion 預設 0，新 JWT 攜帶版本；每次伺服器授權確認帳號存在與 DB 版本。改密碼使用版本＋舊 hash 的 compare-and-swap，原子增加版本並只為目前瀏覽器重發 cookie；避免併發覆蓋新密碼。會員／管理員 JWT 驗證角色、必要欄位與有效期。新設密碼最多 72 UTF-8 bytes，避免 bcrypt 靜默截斷；既有密碼登入仍相容。
- **資料存取**：公司頁、metadata、會員內容頁及所有後台 dashboard 頁面在資料讀取前驗證登入，避免只依賴 proxy/layout。公司與 Playbook slug／realpath 檢查阻擋 traversal 與 symlink 外讀。MDX 限制 slug、語系與 content 讀取範圍，同時消除新版 Turbopack 全專案檔案追蹤警告。
- **安全錯誤**：API 非預期錯誤保留 error/code，增加 requestId，訊息也包含追蹤碼供現有 UI 完整顯示；Google redirect 不再帶未知原文。Blob、邀請寄信與其他 runtime catch 使用共用處理。伺服器日誌只保留事件、追蹤碼、例外類型／代碼／狀態，不序列化原始 message、stack、SDK payload；停用 Prisma 自動原文錯誤輸出。因此排查以安全元資料為準，沒有將原始秘密藏到另一份日誌。
- **回應標頭**：DENY、frame-ancestors 'none'、nosniff、strict-origin-when-cross-origin，並限制 base-uri/object-src；未新增阻擋付款、字型、Blob 的 script/connect 白名單。

### 依賴稽核與相容性

使用 pnpm 更新 Next.js／工具至 16.3.8、next-intl 4.14.9、sharp 0.35.5（包含計畫指定 0.35.4 之後修補），其餘相容間接依賴同步更新。Prisma client／adapters／CLI 對齊 7.10.0；CLI 的 mysql2 使用 scoped override 3.24.5、@prisma/config 的 deepmerge-ts 使用 scoped override 8.0.0。專案 config 只合併一般物件，未依賴 deepmerge Map 舊語意，已驗證 generate／schema／build。

| 範圍 | 最終結果 | 可達條件及處理 |
| --- | --- | --- |
| `pnpm audit --prod` | 495 個依賴，0 告警 | 已更新正式依賴；不等同全站零漏洞 |
| `pnpm audit` | 863 個依賴，1 high，其餘 0 | braces 3.0.3，eslint-config-next → eslint-plugin-next → fast-glob → micromatch 的 lint 工具鏈；不在正式依賴樹 |
| 上述 braces 告警 | 本機 patch 已驗證，上游版本告警仍保留 | [GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm)：深層 brace／parenthesis 模式造成遞迴堆疊耗盡。目前 audit 沒有上游修正版；`patches/braces@3.0.3.patch` 限制 parser／AST walker 深度並拒絕循環 AST，經 pnpm patchedDependencies 與 lockfile 固定。測試包含正常展開、深層輸入與循環 AST，沒有 audit ignore；待上游修正版發布後應移除 patch 並重驗 |

Next Node.js OG RCE 的必要條件在目前 Edge OG route 不成立；仍完成整體 Next 安全升級。[官方安全公告](https://nextjs.org/blog/september-2026-security-release)。建置仍提醒 Edge runtime 已棄用，後續遷移需重新驗證 OG 路由，不在本輪改 runtime。

### 如何驗證

- `ROLL_REWARDS_TEST_DATABASE_URL=<隔離測試庫> pnpm test`：**171 項通過，0 失敗、0 略過**。未提供此變數時資料庫測試會略過，因此不能把一般 `pnpm test` 當成 DB 驗收。測試強制 loopback 與 `roll_rewards_qa` 名稱前綴。
- 新增 `tests/security.test.ts`／`tests/security-db.test.ts`：CSRF、限流短路／503、角色錯置、固定七天截止、版本撤銷／刪帳號、併發改密碼、安全錯誤與 OAuth redirect、檔案 traversal／symlink、偽造 webhook、Blob token 來源與權限。隔離 PostgreSQL 驗證筆記／CRM／邀請／PDF 越權與撤銷、PayPal 入帳重送、原子限流與密碼 CAS；既有資料庫測試亦涵蓋任務／行事曆跨帳號與重複兌換。
- 以修改前 schema 建立測試庫，插入合成會員後連續套用 `prisma/security-session.sql` 兩次；交易內比對原欄位完整指紋一致、新欄位為 0，確認 SQL 可重跑且保留原資料。
- 本機 production-mode 服務完成 **78 項 HTTP 檢查**：異站登入 403 且不發 cookie、JSON 格式、註冊／登入 cookie、改密碼立即撤銷、刪帳號失效、公司 RSC／metadata 保護、管理員與會員總量限流、聯絡表單限制、錯誤追蹤碼與安全標頭。合成帳號與聯絡表單資料已清理，未寄信或建立真實付款。
- `pnpm exec tsc --noEmit` 與隔離 DB 下的 `pnpm build` 通過。`pnpm lint`：**0 errors／14 warnings**，含 2 個既有 warning，以及新版 Next 啟用的 12 個既有 effect 效能警告。僅在 9 個既有 UI 檔案將 set-state-in-effect 設為可見 warning；沒有關閉資安規則。付款導向改用 location.assign 保留行為。
- 瀏覽器確認中英文登入頁、錯誤顯示、字型 loaded，初始 console 無錯誤。外部 Google／Blob／PayPal／郵件在自動測試中使用替身，不將此宣稱為第三方實際端到端驗收。

### 發布前必要步驟與尚未完成

1. 在正式環境**先**套用 `prisma/security-session.sql` 的新增欄位，再部署新程式；正式 SQL 已依後續授權完成，45 張表原欄位指紋保留。舊程式仍能使用新增欄位後的 schema。
2. 設定 `AUTH_LEGACY_SESSION_ACCEPT_UNTIL` 為切換部署時間加七天的固定 UTC ISO 值（`YYYY-MM-DDTHH:mm:ssZ`），記錄該值，重啟／重新部署不得順延。缺值或格式錯誤會拒絕舊 JWT；只有 DB 版本仍為 0、且尚未到 cutoff 的舊 JWT 才接受。改密碼立即撤銷舊 JWT，不自動升級延命。
3. 在受保護的 Vercel 候選驗證實際網域 Origin、Google OAuth、付款導向、真實 Blob 回呼與寄信，再發布。正式環境不要啟用 `ROLL_LOCAL_POSTGRES`。本機正式模式驗收可明確設定此旗標（仍強制 loopback／QA DB，pool max=2 避免建置 workers 用盡本機連線），並用 `pnpm start --hostname localhost --port 3187`。
4. 本機綁 `127.0.0.1` 時曾重現 locale rewrite 的主機名稱不一致造成重導循環，綁 `localhost` 後通過；與 [Next issue #94342](https://github.com/vercel/next.js/issues/94342) 描述一致，這不是正式 Vercel 已驗證的結論。

已追加下述正式環境安全驗收，但未執行全站動態滲透測試、真實付款扣款、Google 帳號授權完成或寄信；套件版本掃描及測試通過不能證明全站沒有漏洞。

2026-10-04 使用者已授權正式部署與新增欄位。發布前補上滾動切換相容性：舊實例在建置期間簽發的有效 JWT 也接受至同一固定 cutoff，仍由 jwtVerify 驗證原到期時間且 DB 版本必須為 0；不延長 JWT 本身壽命。正進行正式 schema 指紋驗證與 production 候選部署，維持 Preview 關閉。

正式遷移結果：單一 Repeatable Read 交易只新增 User.sessionVersion INTEGER NOT NULL DEFAULT 0；45 張資料表的原欄位完整指紋與筆數相同，User 保留 10 筆。遷移前差異只有此欄位，遷移後為 empty migration。驗證記錄（僅表名、筆數、指紋，無會員原文）保存於 `/Users/eric/.codex/backups/roll/security-schema-2026-10-04.json`。Production 過渡截止已固定 `AUTH_LEGACY_SESSION_ACCEPT_UNTIL=2026-10-10T18:32:55Z`（台北 2026-10-11 02:32:55），後續重啟／部署不得延長。

正式發布紀錄：安全修補 commit `0480d68` 的 Production 候選 `dpl_HV52sSdVpkAgwLtEJSLhgokjWDT6`（roll-izf5i45l8）Ready，31 項候選安全檢查通過後已 promote 至 `https://www.rollgrp.com`；公開站另通過 32 項檢查。涵蓋真實網域 Origin／JSON、signup／login、固定舊 JWT 過渡、改密碼立即撤銷、刪帳號失效、公司／後台 RSC、付款訂單歸屬、偽造 PayPal webhook、Blob token 來源與登入、Google redirect 設定及錯誤安全化。測試僅用本輪新建 example.invalid 帳號，現已確認刪除；沒有操作既有會員憑證、真實扣款、上傳文件或寄信。

正式中英文登入頁與字型 loaded，瀏覽器無錯誤；runtime error scan 只找到刻意注入壞 JSON 的一筆 api.unexpected／SyntaxError，requestId 與測試記錄一致，原始假密鑰／SQL 未出現在回應、URL 或日誌。Vercel 專案再次確認 previewDeploymentsDisabled=true、productionBranch=main、既有部署保護仍啟用、ROLL_LOCAL_POSTGRES 未設定，固定過渡截止已配置。Git 同步可能另觸發只有發布紀錄差異的 Production 建置，程式修補與固定截止時間不變。

### Customer discovery UX（2026-10-04）

- 依 2026-10-04 參考調整 Home：週行事曆置頂，Investor DD／Rewards 左側、POLARIS 右側，再接公司現況與 Next Three Moves。新手引導保留。
- 側欄採 Inter／Noto Sans TC、240px、14px 選單、40px 桌面列高；手機維持 44px 操作區，Rewards 前加入分隔。
- 數量進度不自動完成任務；只有明確設定門檻的依賴可按數量解鎖，其他仍需前置完成；階段建議不代表已完成成果；使用者確認新增 +50 規則後，以本人確認的成果及證據快照發放。
- 任務數量增加可讀進度條與「+ Log progress」累計回報面板，沿用任務 API／計畫版本檢查；Home 可直接記錄與開啟行事曆排程。未知數量不當作零，未完成依賴不開放回報按鈕。
- Customer Insights 以既有 MeetingNote 相容新增 insight JSON 欄位保存分階段訪談；ICP 工作區新增 discovery JSON。部署前套用 prisma/customer-discovery.sql，不刪除或回填舊資料。對話新增請求以 requestId 防止重送重複建檔。
- Customer Insights 新增 Discover／MVP／First sales／Angel round 四種訪談表單、會員隔離本機草稿及真實對話紀錄。切換階段將未送出的欄位保留在原始筆記，不變更公司階段；聯絡人與既有筆記仍可展開查看。
- ICP 候選／聚焦／訪談彙整沿用同一工作區的版本、防重送、AI 權限與配額；AI 草稿不直接更新 Profile。訪談彙整只讀本人客戶對話，至少五筆含內容，每個歸納模式要求至少兩筆不同對話的原文引證。
- Profile + ICP 提供「有初步想法／不確定適合誰／還沒有想法」入口，四句灰色 placeholder 不預填資料。候選與訪談彙整先編輯、人工儲存；保留原六欄與對話編輯器。情境不寫入公司階段或客戶階段。
- 依使用者確認新增 ActionDependency.minimumCurrent：可選數量門檻，空值仍要求前置任务完成；所有 DTO、行事曆、Home、週記排序共用判定。數量降低若使已完成後續任務失去前提則回 409；保留里程碑成果確認閘門。
- 任務 Details 可設定每條現有依賴的數量門檻。修改一般任務／AI 階段修正時保留未移除依賴的門檻，避免重新編輯後靜默退回只看完成勾選。
- 依使用者新確認，四階段改為真實達標獎勵：Discover 至少 10 位潛在客戶且確認 3 位同問題；MVP 至少 5 位週活躍、3 位願預付；First sales 至少 3 位付費客戶；Angel round 至少 20 位投資人對話。只計有內容的相應類型紀錄，同姓名＋公司去重；成果由本人確認、保留證據快照。每會員每階段一次 +50，與錢包同一交易，不修改其他獎勵規則。
- 達標卡顯示真實對象數；MVP／First sales 的使用或付款數需本人填寫，未確認時不預填。領取需成果說明及確認框，累計達標不會自動變更公司階段。
- Home 依新圖顯示可執行任務與灰色等待預覽卡（最多三張）；等待卡明確標示阻擋且不可 Log／排程，不加入後端 Ready／Next 3 集合。Header + Log 開啟第一個可執行任務的進度面板。

- 門檻防護涵蓋任務 + Log 與 Weekly Check-in：降低累計值不能使已完成後續任務失去前提；存在門檻時不可直接換單位。週記快照在同一交易使用更新後依賴狀態。Log／門檻面板直接呈現完整安全錯誤，409 保留輸入。

- 新分階段對話可重新編輯，依 updatedAt 比對防止雙分頁覆蓋；會員本機暫存同時保留編輯對象。原階段獎勵證據快照不隨後續筆記編輯改寫。
- 回歸測試新增週記不可降低已完成後續任務所需門檻、Ready 與里程碑閘門共用判斷，以及非整數／零門檻拒絕。

- Home 等待預覽卡加入與任務清單一致的灰色鎖頭；摘要保留三行並可展開完整文字。

- 桌面實測 Home + Log 把 4/10 改為 5/10，Ready 由 1 增為 2、完成仍為 0；等待清單收合避免重複占版面，數量條統一黑色。

- 舊 Notes 更新端點拒絕覆寫新的結構化訪談，避免摘要與分欄紀錄不一致。

- 本輪驗收：180 項測試（含隔離 PostgreSQL）全部通過，TypeScript、production build 通過；lint 0 errors、14 個既有效能／依賴警告。真實 API 驗證數量門檻、週記降低數量保護、更換單位保護、雙分頁 409、帳號隔離與並行領獎僅一次 +50。
- 真實 Anthropic 驗證候選、聚焦、訪談彙整；未確認草稿不覆蓋已儲存 ICP。桌面 1600px／手機 390px 驗證 Home + Log、門檻編輯、繁中階段表單保存／編輯、ICP 恢復、完整文字展開，無水平溢出或瀏覽器錯誤。測試資料均屬本輪專用帳號。
- 正式相容遷移已套用 `prisma/customer-discovery.sql`，Repeatable Read 交易比對 45 張既有表的原欄位指紋與筆數不變；僅新增三個可空欄位及 CustomerStageOutcome。證明保存於 `/Users/eric/.codex/backups/roll/customer-discovery-schema-2026-10-04.json`。候選已通過驗收並切換正式網域，發布紀錄如下。

- + Log 發生 409 時可在面板內載入最新版本並保留輸入；顯示最新已保存累計值，供使用者比對後再儲存。

- 後端另拒絕在前置條件未達成時增加被阻擋任務的累計值，週記一次儲存多項數量時以整批新值驗證；避免繞過灰色 Log 按鈕。目標與單位仍可預先設定。

#### 本輪正式發布與視覺验收

- 正式程式版本 `4becc36`（包含 `bc6158d` 功能與 main 最新郵件紀錄），候選 `dpl_CsWrucEUc2ztvkhXSNBr59rKQXkc` / `roll-30a12znfe` 建置成功；受保護候選經 API 驗收後已 promote 至 `https://www.rollgrp.com`。
- 候選驗證：數量解鎖但不自動完成、受阻擋不能直接增加進度、已完成後續的數量撤銷保護、同 requestId 防重建、並行領獎只有一次 50 分、未登入／不同帳號隔離、真實 AI 及成功重送。公開站另通過 18 項進度／衝突／ICP 恢復／獎勵重送檢查。
- 正式瀏覽器使用本輪 example.invalid 帳號驗證登入、Home + Log、四階段與已領獎狀態；繁中手機 ICP 四欄 value 皆空白，範例只存在 placeholder，390px 無水平溢出。最後 30 分鐘候選 runtime error 查詢為 0 筆；Vercel 登入保護頁的 Google FedCM 錯誤不屬於 NOVA 頁面。
- 依參考圖檢查區塊順序、側欄字級、進度條、鎖頭、灰色提示、桌面／手機及鍵盤焦點；發現的原生綠色 progress、重複展開的阻擋清單與面板 409 無重試入口均已修正。非強制首頁導覽與既有 Podcast／Events 仍依真實資料顯示。
- 截圖保存於 `/Users/eric/.codex/backups/roll/customer-discovery-qa/`：`home-production.jpg`、`insights-production.jpg`、`icp-mobile-production.jpg`、`next-steps-desktop.jpg`。本機另實測面板衝突後保留累計值 6、載入伺服器值 5、人工再次儲存成功。
- 兩個正式與兩個本機專用帳號及關聯測試資料已依具名 ID／email／公司資料檢查後清除；既有會員未變更。Preview 仍關閉，沒有啟用正式資料庫的 Preview 建置。外部 AI 仍可能逾時或回傳不合格內容，系統保留草稿／安全錯誤與重試；不宣稱永無故障。
# Next Steps 同頁訪談工作區（2026-10-08）

驗收使用全新 loopback PostgreSQL `roll_rewards_qa_interviews_20261008`；`ROLL_REWARDS_TEST_DATABASE_URL` 可啟用 `tests/interviews.test.ts` 的真實交易測試，拒絕非本機或不以 roll_rewards_qa 開頭的資料庫。測試只建立／清理自己的合成帳戶，正式資料不參與測試。

訪談工作區提供公司目標確認、空的 YouTube／Spotify 資源位置及同頁表格。Insights 使用本人儲存紀錄，支援鍵盤 dialog、載入／錯誤／重試及關閉後焦點恢復；本版不呼叫 AI，也不新增媒體管理後台。

訪談統計以公司名稱 NFKC、整理空白及忽略大小寫後去重；同公司最新儲存的有效訪談決定主要挑戰。前三名只計市場／聚焦／生存，分母包含其他及未分類，零資料不產生百分比。任務完成會由伺服器重新計數；紀錄寫入共用計畫鎖，減少證據不得破壞已完成任務或後續依賴。

新增 nullable `ActionPlan.diagnosticAnswers`、`ActionItem.recordingMode`，保存計畫建立時的三題回答及明確啟用的訪談模式。既有計畫不補造回答。Customer Insights JSON 新增可選 `actionId`、`challenge`；舊紀錄仍相容，任務訪談必須有公司及實際內容。完成驗證、原子統計與頁面改版已完成。正式 schema 已於 2026-10-08 新增下列兩欄，部署驗收結果見本節最後。

訪談 API：`GET /api/customer-insights?actionId=...` 回傳本人任務紀錄與統計；POST／PATCH 延用原介面，linked 紀錄同交易更新公司數並回傳更新計畫。任務 PATCH 可用 `{recordingMode:"interview",metricTarget,revision}` 啟用／調整目標，完成時重驗證證據；人工數量與 Weekly Check-in 不得覆寫訪談累計。Notes 刪除亦使用同一計畫鎖與依賴保護。

UI：Customer Discovery 同一元件支援任務範圍、草稿分隔、主要挑戰分類與受保護刪除；公司與內容驗證仍由伺服器執行。非訪談數量表單以 inline 模式沿用既有驗證及版本恢復；Home 維持原入口。Your Response 只顯示計畫自己的三題快照。

Next Steps 現已移除計畫規劃入口、整體進度條、Weekly／Monthly 與 Weekly Check-in；任務列僅此頁隱藏 Ready／Critical 標籤並突出目前優先任務。保留 #action-、#action-plan-list、#goal-roadmap 錨點、里程碑成果確認、下一階段任務生成與歷史讀取。完成訪談成功後才開啟 Insights，Home Next Three Moves 未套用這些樣式改動。

測試更新：既有 Next Steps 回歸改驗無進度條、單一突出任務且原依賴鎖仍生效；計畫持久化驗證原始回答快照，不修改歷史回答。

Schema 預檢已確認只增加 `ActionItem.recordingMode TEXT NULL` 與 `ActionPlan.diagnosticAnswers JSONB NULL`，沒有刪表、欄位移除或資料轉換。

相容修正：Customer Insights 編輯任務訪談時保留 actionId／分類與本機草稿；Home 頂部 Log 入口對訪談任務連到對應 Next Steps 表格，非訪談仍沿用原數量輸入。

測試相依更新：週曆持久化載入回答驗證 schema；既有跨會員 Notes 測試加上「不得觸及訪談鎖或統計」斷言，訪談實際寫入由獨立 PostgreSQL 測試覆盖。

相容與衝突驗收：移除 Home 已失效的 Weekly Check-in 連結，POLARIS／舊 tools 入口改到保留的 #goal-roadmap；訪談公司數只顯示一次，任務更多內容至少 44px。訪談編輯 409 保留草稿並讀取新資料，先展示最新紀錄供比較，使用者確認後才更新版本並重試，避免靜默覆蓋其他分頁。

完整驗收：189 項測試全部通過，包含真實 PostgreSQL 原子回滾、重送、同公司去重與越權。新增測試 loader 避免使用 Next 保留的 module 變數名；`pnpm build`、`pnpm exec tsc --noEmit` 通過；`pnpm lint` 為 0 errors、14 個既有 warnings。

2026-10-08 正式 schema 已核對 Vercel Production 與專案設定為同一資料庫，只以交易新增兩個 nullable 欄位；交易內驗證 118 項任務、9 個計畫的既有完整內容指紋與數量不變。沒有重設、資料轉換或更新會員資料。二次 schema diff 為空。中英文桌面／390px 手機驗收包含同頁儲存、達標前拒絕、完成後 Insights 50%／50%、Escape 關閉、下一項突出、三題原始回答與 Customer Insights 共用資料；只使用隔離本機合成帳號，沒有寄信或消耗真實 AI。現有計畫缺少原始回答仍明示未保存，資源連結待提供。

刪除版本保護：Customer Insights DELETE /api/notes/:id 帶 updatedAt 查詢參數；結構化訪談缺版本或版本已變更回 409，錯誤保留輸入並重載可比較的新紀錄；一般非結構化 Notes 維持相容。實際 DB 測試驗證撤銷完成後舊版本仍不可刪除、缺版本拒絕、最新版本才可刪除，避免舊分頁刪掉剛儲存的訪談。

發布驗收：main 的 Vercel Production 已 READY，www.rollgrp.com 已使用新版 Next Steps；公開首頁回 200，未登入工作區回 307 導向登入，Customer Insights 與計畫 API 回 401。實際雙分頁訪談編輯回 409、保留輸入、顯示最新紀錄並確認比較後成功重試；舊計畫缺回答提示正常。隔離本機 QA 帳號已清理，私有 Production 環境暫存已移除；無新增套件／環境變數，沒有真實 AI 或郵件操作。

## 訪談完成至 ICP 的 UX（2026-10-09）

Next Steps 已完成訪談與 Insights 統計視窗提供「建立或更新 ICP」連結，前往既有 Profile #icp-start；明示完成任務只更新完成與積分，ICP 草稿仍由使用者確認並儲存。Profile 把已儲存 ICP 摘要與六欄移到預設可見的區塊，提供已儲存／尚未儲存狀態；只有詳細編輯工具收合。草稿區明確標示未儲存，主要按鈕改為「確認並儲存 ICP」。

顯示選擇使用較新的 Profile 版本，避免 router.refresh 後舊工作區遮住最新已儲存內容；保存版本更新後恢復探索元件的伺服器狀態及既有本機草稿。沿用現有 ICP 儲存、版次、人工確認、AI 權限與配額，不自動分析、扣額或改寫會員 ICP；沒有 schema、套件或環境變數變更。

UX 回歸測試：已儲存／尚未儲存／待確認草稿／舊版 ICP 顯示、較新 Profile 與剛儲存工作區的版本選擇；Insights 中英文連結、44px 點擊區及零紀錄不提示 ICP 後續行動。

驗收：隔離 PostgreSQL 的 191 項測試全數通過；`pnpm lint` 0 errors、14 個既有 warnings，`pnpm exec tsc --noEmit` 與建置通過。合成帳號實際驗證訪談入口、草稿未儲存提示、確認保存、重載持久化、詳細編輯後立即更新、中英文與 390px 手機無水平溢出，以及主要按鈕 44px／鍵盤操作。測試帳號已清理，本機伺服器已停止；沒有真實 AI／郵件操作或正式會員資料修改。發布沿用 main 的 Production 自動部署，無新增 schema 或設定。

## Next Steps 新調整（2026-10-10）

最新需求取代先前移除進度條的指示：恢復 + Goal Roadmap 建立入口、目標／日期與新草稿的確認流程，沿用既有版次、額度與人工確認，不自動覆蓋計畫。Next Steps 頂部進度由每項任務等權計算，未完成的數量任務按 current/target 計入小步驟（上限 99%）；所有任務手動確認後才達 100%。有效訪談仍按不同公司去重，單純填空表、同公司重訪或 AI 分析不增加數量。

試用 Feedback 沿用 FeedbackReport，schema 僅新增 nullable surveyAnswers JSON、nullable unique trialKey，既有回報不轉換或覆寫。問卷以 trialStartsAt 滿 7×24 小時觸發（3 天試用到期仍可第 7 天回來填寫），每段試用只儲存一次；五題結構化欄位為目標／動機、起手行動、繼續意願與原因／用法、痛點、不可取代條件。部署前先核對 schema diff 並只新增欄位／唯一索引，禁止 reset 或 accept-data-loss。

GET /api/feedback 回傳登入會員自身的試用期限、是否滿七天與是否已填寫；POST /api/feedback 的 action=trialSurvey 驗證完整回答及當前試用開始時間，鎖定會員列並以 trialKey 防止多分頁／重送重複存檔。原 bug／建議表單仍相容，兩者沿用每日限流與同源檢查，過期會員仍能送出到期問卷。管理員的 3／7 天快捷只改表單期限，仍按設定才儲存；不自動把任何會員改成試用。Community 僅側欄未啟用占位，不提供假連結。

試用倒數在 Next Steps 最上方，仅有效試用顯示；每分鐘重新確認。滿七天自動開啟五題逐題視窗，上一頁可修改、Yes 要填原因與用法、No 只填原因。稍後填寫保留本機草稿，同瀏覽器 session 不反覆彈窗，頁面保留重新開啟入口；Submit 成功後才清除草稿。過期頁面保留 Feedback，付費計畫工作區授權不放寬。

計畫建立流程改為 Where You Are Now／Your Stage／Your Bottleneck，Build my Plan 直接依使用者確認的目前回答建立計畫；Edit my answers 編輯三題原始回答並重新分析，而不是只改階段下拉。回答仍依現有草稿版次與多分頁衝突保護保存，原 API 授權、生成冪等與扣額不變。

管理員 Feedback 沿用既有收件匣，可閱讀逐題回答並匯出試用問卷 CSV（含會員 Email、提交時間及穩定欄位名，防 CSV 公式注入）；需既有管理員登入，未提供公開匯出。正式開啟問卷前需新增資料欄位，既有一般回報保持不變。

回歸範圍：小步驟進度、數量上限、空計畫、試用跨日及精確滿七天、Yes／No 條件欄位、CSV 跳脫，以及隔離 PostgreSQL 下的試用資格、登入／同源／限流、不同會員、設定變更、多分頁重送與交易回滾。沒有計畫時也恢復既有可選 Goal Roadmap。

回答開始修改即清除舊診斷，重新開頁也不能用舊分析建立計畫；依原本 4,000 字上限保留回答。試用視窗延後初始化，配合 Strict Mode 清理定時器避免重複開啟。

本機計畫草稿允許編輯中暫時清空已回答題目，避免重載遺失其餘回答；有診斷的草稿仍要求三題非空，伺服器正式診斷／生成的驗證不放寬。回歸測試驗證修改使舊診斷失效、空答案可恢复但不能繼續、重新分析不會生成計畫、Build my Plan 才會提交最新三題。

實際 UI 驗收：同頁有效訪談儲存後進度 0%→25%，中英文倒數與 Roadmap 表單可見；問卷空答案拒絕、上一頁改答保留、Yes 缺用法拒絕、Yes／No 切換、完整提交後不再彈出。390px 手機問卷不溢出，Escape／稍後填寫後同 session 重載不反覆開啟；過期試用仍可回饋但計畫功能保持付費牆，非試用會員沒有倒數。管理員 3／7 天快捷測試確認只改表單，按設定才儲存。

正式 schema 已核對為 Vercel Production 同一資料庫，交易新增兩個 nullable 欄位及唯一索引，既有 FeedbackReport 內容指紋與數量不變；無會員方案／試用修改，也沒有 AI 或郵件操作。

驗收完成：隔離 PostgreSQL 全部 201 項測試通過（無略過），`pnpm lint` 無 errors、14 個既有 warnings，`pnpm exec tsc --noEmit` 與 `pnpm build` 通過；正式 schema 二次 diff 為空。四個本機合成 QA 帳號已清理，本機伺服器停止，Production 私有環境暫存移除。發布沿用 main 自動 Production 部署；不啟用 Preview、無新增套件或環境變數。

## Goal Roadmap 任務工作區（2026-10-10）

依第二張設計圖更新 Next Steps 的任務卡：任務類型對應 ICP 候選、訪談、付費試用、定位句、評分卡及名單分級，資源在說明下方、輸入上方；圖中編號／刪除註記／右側開發說明不進產品。保留 Home、既有完成與依賴限制，不改會員 ICP。儲存表單與確認完成分開；AI Finding 使用現有 AI 額度，失敗可重試且不撤銷任務或積分。

Schema 僅新增 ActionItem.taskWorkspace／taskFinding 兩個 nullable JSON 欄位；歷史資料不回填。部署前檢查差異並只新增欄位，禁止 reset、資料覆寫及 accept-data-loss。

表單沿用任務 PATCH 與計畫版次鎖；六種工作區依已存類型或既有任務標題識別，無法识別的其他任務保留原完成方式。ICP 候選最多五項、至少一項完整才可完成；付費試用須至少一位實際名單同意；定位句要有實測數量與回饋；評分卡的條件及符合說明需完整；名單分數依使用者勾選的條件與權重加總，未知不猜測。所有假設留在任務中，不覆寫已儲存 ICP。

新增 POST /api/action-plans/actions/:id 分析已完成任務，沿用同源、登入、Pro、歸屬、計畫版次、每日 20 次及 AI 預扣／退款。資料庫 pending 鎖防重複分析；成功結果重送直接讀取，不重扣，逾時可重試；分析期間內容改變不套用結果。每張卡須引用已存原文，未知不捏造，可人工編輯三項結果及 Why。分析與任務完成／入帳分開，失敗不撤銷成果。新增 scope=plan 的 Customer Insights GET 僅回傳同會員同計畫的可用潛客及已儲存評分卡。

訪談工作區移除手動總數與啟用入口：首次儲存對話時，在同一交易內以既有目標（或明確任務標題的訪談數）啟用並重算；無目標不猜測，提示編輯任務名稱加入明確數量。歷史手動完成不補造訪談，新完成一律重新驗證真實訪談數；依賴條件仍由伺服器強制，Next Steps 不重複顯示 Requires 標籤。

介面修改限定 Next Steps：訪談隱藏階段切換／對話類型的重複控制，兩欄呈現姓名、公司、角色、ICP fit／分類與四項真實回答，提供具體佔位提示，列表一筆一列可展開編輯刪除。Customer Insights 保留原有完整階段功能及舊紀錄欄位。

My Goal 小卡在任務上方顯示實際保存的目標，未設定則明示並保留 + Goal Roadmap；不假造目標、不強制把 AI 生成的任務改成固定六項。已知六種類型隱藏重複手動數量控制、依賴標籤與通用表單，其他任務仍可手動回報。任務勾選成功後才分析；三項結果可查看引用原文、人工修改，失敗顯示重試入口。任務表單草稿按會員／任務隔離並保留原版次，衝突時必須比較最新已存內容再重試，避免覆蓋另一分頁。

回歸測試相依同步：既有訪談 API 測試載入共用工作區驗證，合成任務複製時不把讀取的 nullable JSON 直接當寫入值。新工作區單元測試覆蓋題型、目標解析、完成條件、去重名單、權重計分及 AI 引用依據；隔離 DB 驗證保存、版本衝突、越權、完成回滾與自動訪談設定。

測試使用隔離 localhost PostgreSQL 與替代 AI 回應，驗證真實保存及錯誤退款，不呼叫真實 AI。完成確認要求任務紀錄，不接受填滿手動數字代替訪談。

付費試用進度按已同意人數／表單潛客數顯示（通常三位），至少一位同意才可手動完成，不把未同意者算成果。名單分級使用本計畫最近一張完整評分卡；完成前有未儲存表單時提醒只使用已存紀錄，避免把草稿當成果。

舊訪談手動總數不再誤顯為有效訪談進度：尚未保存訪談的任務 DTO 顯示 0／實際目標、公司單位，原 DB 欄位保持原樣；首次保存再原子切換，Home 亦不再顯示錯誤的「10/10 1」。

同頁多表單版本同步：未開始編輯的表單跟隨目前計畫版次及已存資料；第一次輸入才鎖定草稿版次，避免保存另一任務後每張未改表單都誤報衝突。已有草稿仍保留舊版次，以防真正的多分頁覆寫。

390px 手機版任務正文改為跨滿整張卡片，編號／完成框只占標題列，移除手機里程碑多餘內框與內距，避免兩層卡片把表單擠成窄欄；桌面保留里程碑框與兩欄表單。

其他任務也保留學習資源占位與原本完成方式，不冒充六種表單；不會從任務名稱捏造 AI 分析。三項 Finding 的人工修改有獨立本機草稿與版次，儲存／取消後清除；衝突可比較最新分析後保留輸入重試。

AI 人工修改草稿允許暫時清空欄位以保留其他輸入，正式保存仍要求三項標題／內容及 Why 完整。新增並行分析驗證：第一請求持有處理鎖時第二請求被拒，僅一次 AI 預扣與一次成功結算。

最後回歸同步：週行事曆以有效訪談資料顯示公司數，歷史手動欄位保留不覆寫，既有排程／依賴／去重測試保持通過。表單欄位改為 React 元件邊界，草稿版次的 ref 只在事件中使用；並行 AI 測試限制等待時間，失敗不會無限卡住。

已使用工作區的任務不接受另一入口手動改總數，避免數量和已存表單脫節；Home 保留 Next Three Moves 與原卡片樣式，這些任務透過既有連結回 Next Steps 編輯紀錄，其他任務的手動進度維持。測試確認直接提交假總數遭拒且原數量不變。

驗收：隔離 PostgreSQL 全部 212 項測試通過（無略過），`pnpm lint` 無 errors、14 個既有 warnings，`pnpm exec tsc --noEmit` 與 `pnpm build` 通過。合成帳號完成六種表單保存／重載、分數依勾選權重 3/15、完成後 AI 失敗仍保留成果、Customer Insights 共用同筆紀錄、中英文與 390px 手機無溢出；測試帳號已清理，本機伺服器停止。學習資源尚待正式連結；AI 品質使用替代回應驗證流程，未呼叫真實 AI／寄送郵件。

正式 schema 已核對 Vercel roll Production 同一資料庫，只交易新增兩個 nullable JSON 欄位；123 筆既有任務原欄位指紋及數量不變，二次 schema diff 為空。沿用 main 自動 Production 部署，不啟用 Preview、無新增套件或環境變數。

## Community 側欄字級微調（2026-10-10）

Community／社群縮為 12px，Coming soon／即將推出維持 10px 提示字級；整列及膠囊強制單行，膠囊不被 flex 壓縮，避免 Coming soon 換行。只調整停用占位的樣式，無資料庫、方案或功能變更。

字級使用明確 px 而非 rem，避免站台基準字級放大後 Community 超出預期；Coming soon 保留單行、不壓縮與原本停用狀態。

瀏覽器驗收確認實際 Community 12px／Coming soon 10px，整列 nowrap、膠囊 flex-shrink: 0；英文桌面及 390px 手機、中文手機保持單行。合成 QA 帳號清理、本機伺服器停止；此為局部 CSS 調整，不重跑全套功能測試。

本次 `pnpm exec eslint src/components/dashboard/DashboardSidebar.tsx` 與 `pnpm build` 通過，沿用 main 的正式站自動發布。

## Feedback 試用問卷入口與版面（2026-10-10）

最新需求取代固定第七天才可填寫的規則：Feedback 側欄是同頁試用回饋 pop-up，試用開始後可主動填寫；未填者在實際 trialEndsAt 到期時自動彈出，三天／七天皆適用。問卷由 Dashboard shell 共用一個實例，Next Steps 最上方顯示白底黑框倒數卡、試用時間進度與 Give feedback；整體計畫進度維持真實數量計算並放大顯示。問題回報頁保留且明示「回報問題或建議」，與試用問卷入口區分。

沿用既有 /api/feedback、FeedbackReport 結構化回答與 trialKey 防重複，不新增 schema、不改會員試用期限或方案。填完問卷後可查看既有方案選擇，沒有自動延長試用或授予付費權限。Yes／No 原因草稿分開保存，未選分支停用；送出只採目前選擇的原因，No 的 usage 仍清空，歷史回答保持不變。

問卷沿用可關閉原生 dialog 的鍵盤焦點限制／Escape，主動點側欄後不跳頁；到期自動提醒整個 Dashboard 一次，每個 session 關閉後不反覆彈。未試用／尚未開始／已送出／載入失敗均有明確狀態與重試。五題一次一題，第三題兩欄顯示 If yes／If no，僅啟用所選分支；Submit 成功後在原視窗顯示已儲存與方案入口，沒有默默跳頁或關閉。

回歸測試涵蓋試用開始前拒絕、開始後主動提交、3／7 天到期精確邊界、真實天數與進度、舊草稿相容、未選分支不進正式回答、多分頁冪等、設定變更及交易回滾；送出前後核對會員方案及試用期限不變。一般問題回報清單不混入問卷紀錄，管理員仍可讀取問卷並沿用 CSV 匯出。

倒數卡的提交狀態採可選資料保護，API 載入前不假設已取得狀態，避免空狀態的型別及渲染錯誤。

試用 Day X 以已經過的完整 24 小時顯示（開始時至少第 1 天），倒數向上取整、時間進度按 UTC 時間差計算，避免剩 3 天卻顯示 Day 5 of 7 的混淆；不寫入或調整任何真實會員期限。

問卷上一頁／下一頁採視窗內固定於底部的操作列，長內容與手機單欄仍可操作；修改輸入會清除舊驗證提示，送出時重新完整驗證。

側欄入口直接開啟 shell 既有原生 dialog，避免重載後自訂事件在問卷 effect 尚未掛上時遺失第一次點擊；dialog toggle 同步顯示狀態，關閉後依原生機制還原鍵盤焦點。

瀏覽器驗收：七天試用剩三天／Day 4 倒數正確，試用中主動填答成功；三天到期會自動彈出，關閉及重載後不重複打擾，可由側欄重開。Yes／No 切換保留各自草稿，空答案阻擋、返回修改及重載恢復正常；送出後顯示收件確認，到期會員仍受既有 Pro 權限限制。英文桌面與 390px 手機、繁中手機無橫向溢出，長內容下操作列可見；無試用會員顯示說明並可正常進入獨立問題回報頁。兩筆問卷各只存一次，會員方案與 3／7 天期限不變；三個合成本機 QA 帳號已清理，伺服器已停止，沒有操作正式會員、付款、AI 或郵件。

最終檢查：隔離 PostgreSQL 的 `pnpm test` 全部 212 項通過、無略過；`pnpm lint` 無 errors、14 個既有 warnings；`pnpm exec tsc --noEmit`、`pnpm build` 與 `git diff --check` 通過。沿用 main 自動 Production 發布；無 schema、套件或環境變數異動，無須資料庫遷移。

## Goal Roadmap 草稿任務明細簡化（2026-10-10）

移除圖片所示「Next-stage tasks／下一階段任務」草稿清單，包含各項 Title、Expected outcome、Estimated date、Why now 與 Prerequisites。草稿保留目標、期限、假設與里程碑，保存／啟用／加入下一階段的原有操作及驗證不變。內部草稿任務仍隨既有交易啟用，啟用後在 Next Steps 查看與編輯，不再於草稿重複展開；已存任務、歷史紀錄、Home Next Three Moves、階段修正及資料庫皆不變。

本機合成帳號驗收英文桌面及 390px 繁中手機：草稿不顯示任務明細，里程碑直接銜接保存／啟用，手機無橫向溢出。儲存後核對五項內部草稿任務及六項既有執行任務完整保留；測試帳號已清理、伺服器停止，未呼叫真實 AI 或寫入正式資料。

驗證：`pnpm exec tsx --test tests/action-plan.test.ts tests/roadmap.test.ts` 39 項全通過；RoadmapPanel 的 ESLint 無 errors、兩個既有 effect warnings；`pnpm build`、`git diff --check` 通過。本次僅刪除草稿 JSX 區塊與同步 README，不新增測試或重跑無關全套測試；沿用 main 自動 Production 發布，不需 schema 遷移。

## 帳號頁獎勵回答額度顯示修正（2026-10-11）

Account／Billing 的 answers remaining 改為基本剩餘＋獎勵剩餘＋加購剩餘，明列各來源；免費會員也顯示獎勵回答卡，無每月額度與重置日期、不提供付費加購入口，計畫生成與 ICP 授權不放寬。獎勵來源沿用 Dashboard 的 RewardsProvider，兌換後返回已快取的帳號頁或多分頁回到前景時同步最新餘額，初始載入使用伺服器額度。修正僅呈現既有已入帳額度，不補發次數或修改會員資料；無 schema、套件、API 或環境變數異動。

回歸測試涵蓋免費會員 10 次獎勵、付費會員三種來源總數、即時兌換更新、獎勵歸零及免費會員伺服器摘要不可被隱藏；既有台北重置日期測試補上獎勵 fixture。

本機合成會員驗收：免費帳號先顯示 10 次，兌換後返回原快取帳號頁立即顯示 15 次；付費帳號 150 次基本＋10 次獎勵＋7 次加購共 167 次，三種來源明細一致。繁中 390px 手機無橫向溢出、前端無 console errors，兌換只存一次且扣分／加額正確；測試帳號已清理、伺服器停止，未消耗真實 AI 或修改正式會員餘額。

驗證：隔離 PostgreSQL 的 `pnpm test` 全部 214 項通過、無略過；`pnpm lint` 無 errors、14 個既有 warnings；`pnpm exec tsc --noEmit`、`pnpm build` 通過。沿用 main 自動 Production 發布，無須資料庫遷移。

## Home 訪談與每日排程改版（2026-10-11）

依新稿將 Home 重心移至每週日曆、當日事項及同頁訪談紀錄；保留週一到週日與下方 Next Three Moves。WeekCalendarItem 僅新增 nullable startsAt／endsAt UTC 欄位，舊全天資料不補造時間；部署前核對差異並套用 `prisma/week-calendar-times.sql`，禁止 reset、覆寫資料或 accept-data-loss。既有 `/api/week-plan` add／edit／schedule 可選提供一對 ISO 開始／結束時間，開始須在所選台北日期、結束較晚且最多 24 小時，支援跨午夜；未提供時間的舊客戶端保留原時段並隨日期平移。排程、時間變更、匯出及記錄訪談都不完成任務或發分。

GET `/api/week-plan` 回傳時段、訪談事項標記及目前可執行訪談任務的真實公司數／目標。付費承諾採目前計畫已存的 paid pilot 工作區：有有效訪談名單、報價內容、agreed 回應及原因的不同公司，去重後計算；不是已收款數。Free 仍只能取得自己的個人事項。Google Calendar 逐項開啟預填事件供會員確認，Apple Calendar 下載本週可用事項的 `.ics`；時段以 UTC、全天以 DATE 匯出，使用穩定 UID、跳脫文字並按 75 UTF-8 octets 摺行。不建立公開行事曆網址、不要求 OAuth、不做外部日曆同步或自動邀請。

Home 右上統一為 Log interview，開啟既有 InterviewWorkspace／CustomerDiscovery 的同頁 dialog，仍由 `/api/customer-insights` 驗證 Pro、資料歸屬與有效公司，與 Customer Insights 共用紀錄；無目標時先確認公司數。日曆 Log it 共用此入口，不發分或自動完成。Weekly check-in 提示重用既有問答、版次與人工套用流程，只在有可見計畫時提供；每會員／台北週保存關閉狀態，下週重新提示，關閉後保留細小的重開入口。與到期試用 Feedback 問卷互相獨立。

- Home 行事曆改為選日後顯示事項卡；只有已設定結束時間且已結束的可用訪談顯示「How did it go? / Log it」。個人事項可勾選完成，任務仍須在 Next Steps 驗證完成。保留 Plan my week、收合的可拖曳任務膠囊、中英文錯誤與日期／時間驗證。Google 選單逐項開啟草稿，Apple 下載目前週的可用事項。

- Home 的 POLARIS 縮為輸入框與兩個 Pro 快捷入口；歷史對話保留於同頁視窗，傳送後開啟視窗，錯誤保留輸入供重試。Rewards 保留每日回訪 POST 與兌換頁入口，Investor DD 保留候補加入與錯誤回報。既有會員的操作指引移到主要內容後；新會員仍保留首次設定流程，Home 下方 Next Three Moves 不移除。

- POLARIS 的原有歷史載入、串流及獎勵額度刷新完整沿用；收合版面僅改呈現位置，保留 AbortController 清理與失敗時的重試草稿。

- 新增時間配對／台北日期／跨午夜／Log it 邊界、Google 預填、ICS 全天結束與 UTF-8 摺行測試；隔離資料庫測試覆蓋原有日期移動保留時段、重送衝突、清除時間、會員隔離，以及不同公司訪談／付費承諾去重。

- 訪談底部進度直接從該任務的有效紀錄即時計算，不以歷史手填總數代替。測試匯出注入內容只按獨立 VEVENT 行判斷，跳脫後的文字不會變成事件。

時間與匯出專項測試 15 項通過；準備合成本機會員驗收，僅使用 loopback 的 roll_rewards_qa 資料庫，不呼叫 AI、付款或郵件。

- 候補名單回歸測試依新小字狀態列更新：已加入會員不再顯示加入按鈕，未加入者仍有失敗重試與防重送。桌面事項卡採可換列的彈性欄寬，新增入口縮小；英文付費承諾使用單複數。

本機流程確認：Log it 同頁新增訪談後 3/10→4/10，不完成任務、不發分；舊 POLARIS 對話仍可查看；個人事項完成統計分母一致。週回報沿用原服務儲存成功，Apple 匯出已下載並核對 CRLF 與實際時段。載入狀態不顯示假的 Today；空日 + Add 直接開啟新增表單。

- 原生時間欄位使用 input 事件即時更新，確保時間選擇器與鍵盤輸入皆進入同一份表單值，再由共用 schema 驗證。

本機中英文 390px 首頁與訪談視窗沒有橫向頁面溢出，Escape 可關閉並返回原操作；同一筆 Home 訪談已在 Customer Insights 出現。時間／日期選擇器即時取值，無效時段保留表單；新操作不沿用前次成功或驗證通知。

本機資料核對：4 筆訪談、任務未完成、任務積分 0、1 筆週回報；免費會員自己的 13:00–14:00 時段保存正確，沒有建檔／里程碑快捷入口。兩個合成帳號已清理，瀏覽器 console errors 為 0，測試分頁與伺服器已關閉。

- API 的無效 ISO 時間會回傳輸入驗證錯誤；跨欄位檢查先排除無法解析的時間，避免日期格式化拋例外。補上無效開始／結束時間回歸案例。

驗收：隔離 PostgreSQL `pnpm test` 全部 219 項通過、無略過；`pnpm lint` 無 errors、14 個既有 warnings；`pnpm exec tsc --noEmit`、`pnpm build` 與 `git diff --check` 通過。正式站核對 Vercel roll Production 同一資料庫，交易只新增 startsAt／endsAt 兩個 nullable 欄位；3 筆既有行事曆紀錄原欄位指紋與數量不變，二次 schema diff 為空。沿用 main 自動 Production 發布，維持 Preview 不配置，無新增套件或環境變數。Google／Apple 僅驗證預填網址與實際下載內容，未寫入外部帳戶行事曆，也未呼叫真實 AI、付款或寄信。

## 客戶洞察串聯與任務提醒（2026-10-13）

Customer Insights 新增 Next Steps 訪談任務選擇，只有一項可執行訪談時預選；未關聯的歷史紀錄可由會員確認後補上。沿用同一筆 MeetingNote.insight 與交易重算、Pro／歸屬／版本檢查；已關聯紀錄不可移除或轉移，歷史資料不批次歸類、不複製、不自動完成或發分。

Next Steps 在目前優先任務上方保留已完成任務的已存 Insights；訪談摘要沿用不同公司／最新分類統計與完整名單，其他已完成任務使用已保存的 finding，不自動呼叫 AI。較早參考成果可收合，載入錯誤顯示並可重試。

任務提醒採會員逐筆選擇、預設關閉、開始前 30 分鐘；需開始時間在未來 30 分鐘以上。WeekCalendarItem 僅新增 nullable durationMinutes／alertAt／alertVersion／alertLocale，新增 CalendarTaskAlert 保存每次安排的發送狀態、處理鎖、固定 payload 與冪等鍵。改時間、取消、完成自訂任務會取消舊待寄紀錄，保留已存紀錄；只改名稱／備註不重複寄。既有時段與紀錄不回填提醒。

任務提醒沿用既有每 15 分鐘 cron、CRON_SECRET、REWARD_EMAIL_ENABLED 與 Resend 寄件設定，另存任務提醒紀錄；排程／啟用與建立 outbox 在同一交易。寄送前重新確認任務仍存在、未完成、未取消、方案及依賴仍符合；最多三次嘗試、兩小時或任務開始後停止，固定 payload 與 Resend 冪等鍵防重送。信件只含開始日期／時間及回平台入口，不含公司名稱、任務內容或訪談筆記。Resend accepted 只表示服務接受，不代表送達。

新增 `/tasks/unsubscribe` 確認頁與 `POST /api/week-plan/alerts/unsubscribe`，免登入簽章驗證；GET 不更動資料，確認或郵件一鍵退訂才取消目前的任務提醒，既有每日回訪設定不變。修改排程與退訂會清除 cron 的下一次工作時間快取。

Home 的 Add Item 改名為 New Task，保留既有自訂任務及 Pro 計畫任務的權限與完成方式。開始時間＋Duration（每半小時至 24 小時）取代手填結束時間，仍保存實際 UTC 時段；沒有開始時間的任務也可保存預估時間，但不能啟用 Email。舊非標準時長可保留，不批次改寫。Calendar 預設選今天、依開始時間排序當日任務，仍可切日期；任務卡顯示預計時間與郵件接受／失敗／跳過狀態。

共用 cron 對任務及每日回訪發送合計限制處理預算，避免新增提醒後超過 Vercel 300 秒執行限制；原每日提醒規則不變。

資料安全補強：新增／關聯訪談在取得計畫鎖後重新讀取任務狀態，已完成、尚未解鎖或已確認成果的任務不接受新關聯；失敗整筆回滾。既有連結編輯與減少證據仍沿用後續依賴保護。schema 遷移檔 `prisma/calendar-task-alerts.sql` 只新增四個可空欄位與一張提醒表，需先核對 diff，再以交易套用；禁止 reset、資料覆寫與 accept-data-loss。

Next Steps／Home 的訪談表格隨計畫版次重新載入，確保另一頁修改訪談內容（即使公司數不變）也同步更新表格與統計，不清除尚未儲存的輸入。安全測試將任務一鍵退訂與每日退訂同樣視為「簽章 token 授權」端點，保留其餘會員 API 的 origin 邊界驗證。

回歸測試新增未關聯歷史訪談的明確關聯、跨會員／空證據／舊版本／已完成任務拒絕；任務提醒測試使用替代 Resend 回應，驗證原子排程、並行排程鎖、相同冪等 payload 重試、完成／過期／失去方案跳過、敏感內容排除及退訂與每日偏好分離，不寄真實信件。

沒有儲存預估時間的舊全天任務只顯示不限時間，不顯示預設的一小時；預設值只用於會員審閱的新任務／編輯表單，保存前不寫入歷史資料。

提醒測試另覆蓋 outbox 寫入失敗時行事曆同步回滾，以及改日期後舊紀錄保留／取消、以新版本建立提醒。

本機畫面驗收確認全域新增／明確關聯歷史訪談同步至任務且不重複存檔，完成時 +30 分一次並於下一項任務上方顯示完整公司統計；AI 不可用時仍顯示安全錯誤與已保存統計。日曆英文 Duration 正確區分 1 hour／多小時，日期無障礙說明同步使用 New task，新增卡避免重複的加號。

2026-10-13 驗收：`pnpm test` 最終 229 項全數通過、TypeScript／`pnpm build`／diff check 通過、lint 無錯誤（14 項既有警告）。隔離本機資料庫透過實際瀏覽器確認桌面／390px 手機、中英文、當天與空日期、半小時／1.5 小時、過期提醒錯誤保留輸入、完成後取消提醒、GET 退訂不異動且確認後僅停用任務提醒（每日偏好保留）、免費個人任務／Pro 任務權限。測試會員已清除，沒有實寄信或呼叫真實 AI；寄信回應與退款／冪等分支以測試替代回應驗證。

領取寄信處理鎖時也再次檢查重試時間，避免重疊排程持有舊清單而提前重試。測試另確認三次嘗試上限／兩小時補寄期限即使任務仍未開始也會停止。

正式 schema 已核對並以單一交易套用 `prisma/calendar-task-alerts.sql`；5 筆既有行事曆紀錄數量與原欄位指紋完全相同，新增 4 欄皆 nullable／歷史值皆空，新提醒表零紀錄，套用後 schema diff 為空。沿用 roll Production 原有寄送開關、金鑰與 15 分鐘 cron；`RESEND_API_KEY`／`CRON_SECRET` 為 Vercel sensitive 變數，本機 pull 留空並不代表正式執行環境缺少設定，不重建或替換金鑰。Preview 繼續不配置，無新增套件。

發布驗收：功能 commit `58f5a4924ec1ee5cf514587d17d5f4dc8bab9c11` 已推至 main。Git 推送未建立新部署，這次以已連結 roll 專案的 `pnpm exec vercel deploy --prod --yes --archive=tgz` 發布同一份乾淨程式；部署 `dpl_EU9CjHQSNzSYB8234KZARUGYhyEw` 為 READY，`www.rollgrp.com` 與該部署 ID 完全相同。首頁、英／中退訂確認頁 HTTP 200，未登入 Dashboard 307、會員 API 與未授權 cron 401。既有正式 cron 最近一小時有四次正常 idle 紀錄，寄送啟用設定可於執行環境使用；未手動觸發正式寄信。唯讀差異檢查與暫存 Production env 已清除，正式資料保留；部署期間沒有修改方案、積分餘額或會員提醒偏好。

### 任務提醒實寄與正式退訂驗收（2026-10-13）

使用者另行授權後，僅對指定驗收信箱實寄一封 `[TEST] NOVA：你的任務即將開始`。沿用正式站的既有排程與 Resend sensitive 金鑰，沒有讀出、重建或替換寄信金鑰，也沒有臨時新增寄信端點。台北時間 13:00 正式 cron 紀錄為 `taskAlerts: {accepted: 1, skipped: 0, failed: 0}`；DB 在 13:00:28 記錄 accepted、attempts = 1，Resend 同一訊息 `01a133a2-2a60-7901-ba59-02be83a7240f` 顯示 sent／delivered。實際 Delivered 已確認；未代替收件者查看信箱或判定已閱讀。

先用獨立測試帳號驗證正式退訂確認頁 GET 不異動、確認 POST 取消目前任務提醒、每日提醒仍啟用；一鍵退訂 POST 200、重複 POST 200、偽造簽章 400。再從實寄信預覽取得真實退訂連結，確認收件會員只有驗收任務開啟提醒，GET 仍不異動，確認後才關閉該驗收任務。原有任務、每日提醒偏好、積分帳戶及 AI allowance 在測試前後的指紋相同；僅刪除本次建立且 ID／requestId／驗收標記皆核對的暫時任務與測試帳號。稽核結果留於工作區外受限備份，暫存 env／簽章 token 已清除。本次沒有應用程式或 schema 變更，故不重跑先前已通過的 229 項完整測試。

### 任務學習影片（2026-10-13）

Learning Resources 依既有工作區種類對應使用者提供的影片：訪談使用 [YouTube 訪談影片](https://www.youtube.com/watch?v=z1iF1c8w5Lg)，付費試用使用 [YouTube 付費試用影片](https://www.youtube.com/watch?v=w7g08dVTwaE)，定位句使用 [Simon Sinek 的 TED 演講](https://www.ted.com/talks/simon_sinek_how_great_leaders_inspire_action)。第三個來源正確標示 TED。連結以新分頁開啟，保留鍵盤焦點、至少 44px 點擊區及中英文觀看文字；Spotify 與尚未提供影片的其他工作區保留純文字待補狀態。Next Steps 與 Home 同頁訪談共用此元件，不以英文完整任務標題／固定訪談數量綁定連結。沒有新增套件、API、schema 或會員資料異動，觀看不會儲存紀錄、完成任務、發分或扣 AI 次數。

通用任務卡的後備學習區也傳入既有工作區分類；未辨識種類保持待補狀態，舊任務未啟用記錄時亦可使用已對應影片。

驗收：229 項測試、TypeScript、build 與 diff check 通過；lint 無錯誤（14 項既有警告）。隔離會員的 Next Steps 桌面／390px 手機、中英文均核對三個 href、TED／YouTube 來源標示與 66px 點擊區；以鍵盤 Enter 實際開啟付費試用影片、點擊開啟 TED，新分頁網址正確且原填寫頁保留。已核對影片頁可開啟，未完整觀看影片。測試沒有完成任務、呼叫 AI 或寄信，本機驗收會員已清除。

正式發布：功能 commit `b5308e30d590162b10f577052bae39dd325a7cf1` 已推至 main，自動 Production 發布成功；另一次同版本 CLI 發布亦成功。最後核對 `www.rollgrp.com` 指向 READY 部署 `dpl_8sXVcVgQ7W3CUJSBjQXLuEBchUVq`，其來源 SHA 與功能 commit 相同。首頁 HTTP 200、未登入 Next Steps 307、會員 API 401。無 schema、環境變數或正式會員資料異動；會員重新整理頁面即可載入新版影片入口。

### 試用回饋 LinkedIn 自願分享（2026-10-15）

選擇繼續使用 Yes 的會員，在第三題之後看到額外的選填分享步驟；No 維持原有五題。分享意願與可編輯草稿沿用 FeedbackReport.surveyAnswers JSON 儲存，版本 2 不變更 schema、不覆寫歷史回饋，管理員回報內文與 CSV 一併呈現。分享意願不代表已公開發布，也不授予自動代發權限；不分享仍可送出五題回饋，試用／付費權限維持現有規則。

草稿僅引用第三題的原因與預定用法，不帶入私人痛點、訪談或公司資料，不生成未經證實的成果；長回答縮成可編輯摘錄，以免超過 3,000 字。會員複製後自行開啟 LinkedIn 貼上、在 @ 選單確認官方公司頁並決定發布。純文字 @Nova AI 不是已建立的 LinkedIn mention；不把回答放入外部網址，也不宣稱已發布。舊草稿／已提交問卷可照常解析，No 或略過分享時不儲存公開草稿。沒有新增套件、環境變數或正式會員資料異動。

介面明示五題問卷加一個選填分享步驟，支援略過／暫時不要／上一頁修改，草稿本機暫存沿用會員與試用起始時間隔離。複製失敗時選取原文並顯示手動操作訊息，問卷與輸入保留；外部 LinkedIn 連結只開啟 feed，不傳遞私人回答。願意分享也必須由會員自行貼文、選取真正的公司 mention 並按發布，系統只記錄分享意願而非發布或授權狀態。

回歸測試覆蓋舊問卷相容、略過／否定分支清除草稿、分享草稿空白與長度驗證、僅引用指定回答、CSV 新欄位與公式注入防護，以及並行提交仍僅保存首份回饋與草稿。

使用者提供的 `https://www.rollgrp.com/product` 是產品頁，加入預填草稿供讀者查看，並非 LinkedIn 公司頁識別碼，不能據此自動建立帳號標記。返回第三題修改答案後，可明確確認重新產生草稿，保護已有的手動編輯。Contacts Insights 的第二張圖缺少具體改動需求，經使用者確認暫不修改，待對方補充。

CSV 驗收使用伺服器實際正規化後的答案，確認 trim 後以公式符號起始的內容仍加上安全前綴。

切換步驟時焦點移到新題目，讓鍵盤／讀屏與手機長表單都能立即辨識目前問題，避免沿用上一題底部的捲動位置。

隔離本機驗收：桌面與 390px 手機、中英文、鍵盤 Enter、44px 操作區、返回修改、No 保留五題／不顯示分享、暫時不要仍可繼續、舊草稿恢復、手動編輯保留及明確重新產生均通過。實際複製核對剪貼簿文字，LinkedIn 以新分頁開啟且未帶回答參數，未代發貼文。實際提交兩個測試會員，確認 Yes 保存手改草稿、No 清除舊分享資料且各一份回報；測試會員與資料已清除，未動正式會員，無 AI 呼叫或寄信。

發布前驗證：`pnpm test` 231 項全數通過（含隔離 PostgreSQL）、TypeScript、`pnpm build` 與 diff check 通過；`pnpm lint` 無錯誤，14 項既有警告。剪貼簿拒絕時的手動複製分支已實作，未實際強制瀏覽器拒絕權限；未驗證真正公開貼文或公司 mention，官方 LinkedIn 公司頁仍待提供。

正式發布：功能 commit `9ec745a5247af1e42d84a72093bf08fc824d0785` 已推 main，Git 自動 Production 部署 `dpl_B1vMx251at9CowBYPzA8JBHzbqEz` 為 READY，`www.rollgrp.com` 核對為相同部署 ID。產品頁 HTTP 200、未登入 Next Steps 307、問卷 API 401；沒有手動重複部署、schema／環境變數修改或正式帳號測試發文。

### Conversation notes 列表與側邊編輯（2026-10-15）

依使用者確認的 IMG_1699.JPG 改版既有 NotesManager：筆記以標題／類型表格呈現，搜尋標題、內容與本地化類型；點選開啟右側抽屜，提供依搜尋結果的上一筆／下一筆、位置、放大／還原、日期、類型、長文編輯，以及固定底部的未儲存狀態、刪除、取消、儲存。手機使用全寬編輯器，桌面預設約 58% 畫面寬度。沿用 NOVA 黑白字體／色票與既有 notes API，不變更 schema、不寫入截圖範例或覆寫會員資料。

切換／新增／關閉／Escape／取消皆保護未儲存修改，重新整理或離開分頁提示未儲存狀態；寫入中禁止切換與重複提交，儲存或刪除錯誤完整顯示並保留表單。日期未修改時沿用既有時間不重寫。圖示使用 pnpm 安裝的 Heroicons outline，沒有生成圖片或新增獨立文件；圖片對照 QA 統一記在本 README。結構化訪談仍沿用 Customer Discovery 與 Next Steps 的原有關聯和交易，不透過一般筆記編輯覆蓋。

獨立 `/dashboard/notes` 入口與 Customer Insights 使用同一個新版筆記元件，也只顯示非結構化筆記，避免把訪談交給一般文字 API 而得到 409 或誤改資料。回歸測試涵蓋 Unicode 搜尋、內容／類型搜尋、依搜尋結果導航及邊界、放大切換、未儲存保護、儲存失敗保留輸入與重複提交防護。

第一輪畫面對照修正：圖示按鈕使用獨立的 44px 內距，避免文字按鈕 padding 壓縮箭頭／放大／刪除圖示；既有筆記開啟時採用原生 dialog 焦點管理，新增筆記才將焦點放在標題，保留鍵盤焦點提示。

手機驗收修正：手機抽屜已全寬，隱藏沒有實際效果的放大按鈕；日期與類型自動折行，底部狀態與操作分列，390px 寬無水平溢出。Escape 未儲存保護另加入回歸測試。

圖片對照 QA：來源 `/Users/eric/Downloads/IMG_1699.JPG` 為 2302×1776，按 2x 密度正規化為 1151×888；桌面以 1151×888 CSS px、1x 擷取，同為第二筆筆記的編輯狀態。工作區外的 `conversation-notes-comparison-20261015.png` 並排全圖與 `conversation-notes-drawer-comparison-20261015.png` 並排抽屜特寫，均與 `conversation-notes-desktop-20261015.png`／`conversation-notes-mobile-20261015.png` 位於 `/Users/eric/.codex/visualizations/2026/10/03/01a0ffe2-2cd0-7dc3-978f-68e2da119755/`。來源是筆記區裁圖，實作保留原 Dashboard 側欄、上方訪談與聯絡人區，故只對筆記區與抽屜判斷版型，不把其他原有內容誤判成差異。

QA 比對結果：字體沿用 Hero New／Noto Sans TC，編輯標題 24px、內文 18px／32px 行高，符合來源的層級與閱讀密度；抽屜 58vw、白色背景／黑字／灰邊、固定頭尾與可捲動正文均符合參考。Heroicons 保持清晰，未以圖片或符號假冒可操作 UI；範例長文僅存在隔離 QA 會員，會員實際內容與原有欄位完整保留。第一輪 P2 圖示壓縮已修正，第二輪 P2 手機多餘放大鈕已修正並重新截圖；手機 390×844 無水平溢出，全部可見操作至少 44px。保留的 P3 差異為筆記數放在工具列與新增入口、原生日期選擇器的瀏覽器樣式。最終沒有尚待修正的 P0／P1／P2，final result: passed。

實際瀏覽器已驗證英文／中文、搜尋內容與無結果、篩選後筆數、第二筆／邊界導航、桌面放大至全寬、手機 Enter 開啟／Escape 關閉／焦點返回，以及一般筆記新增與修改後搜尋。DB 核對儲存文字及原日期不變、三筆結構化訪談仍保留；未強制真實網路錯誤，錯誤保留與重送防護以元件測試驗證。無真實 AI 呼叫或寄信。

儲存／刪除錯誤顯示於固定底部操作區，長訊息可捲動，不會藏在長筆記底下；表單保留供重試。獨立筆記頁也核對僅顯示相同的四筆一般筆記，不混入三筆結構化訪談。瀏覽器無錯誤，只有原有的全域 smooth-scroll 標記警告，未擴大修改無關全域樣式。

232 項完整測試全數通過（含隔離 PostgreSQL），最後的編輯器兩項回歸與 TypeScript 通過；lint 無錯誤，14 項既有警告。本次兩個隔離會員與其範例筆記已依 ID／專屬 Email 尾碼核對後清除，正式會員、筆記與訪談資料沒有異動。

最終 `pnpm build` 與 diff check 通過，僅新增 Heroicons 套件及前端／中英文文案變更；無 API、schema、環境變數、寄信或 AI 用量變更。

正式發布：功能 commit `0d175846aed401d7bec61aea4a2b2e028fd67878` 已推 main，Git 自動部署 `dpl_5SMXpCBAp6swbDPyEiH7vBrBDpnZ` 為 Production READY，核對 `www.rollgrp.com` 為同一部署 ID。產品頁 HTTP 200，未登入 Customer Insights 與 notes 頁 307；notes API 既有 GET 為 405（僅接受寫入方法）。正式站未登入會員、未執行筆記資料寫入。

### 新會員 14 天／3 次訪談試用與創始年費（2026-10-16）

完整付費功能試用例外（2026-10-21）：使用者明確授權特定會員於原期限內試用所有付費功能，因此採最高級 Enterprise，含 Business、Pro、ICP、計畫、投資人欄位隱私設定與每月 150 次 AI。新制註冊仍以 trialPlan=pro 表示三次訪談試用，不改動預設分群；只有管理員明確設定 Business／Enterprise，既有有效日期窗口才授予該級完整權限。管理員 trial PATCH／選單支援 Enterprise，仍須管理員登入，不能由會員自助升權。訪談完整權益沿用同一個 getEffectivePlan，解除三次上限為十次並開放完整報告；到期立即撤回，沒有新增永久授權、偽造 PayPal ACTIVE、扣款或重設期限。帳務頁將 APPROVAL_PENDING 說明為 PayPal 尚未核准且不影響有效試用；後台不再把完整試用另標為三次訪談限制。只沿用現有欄位與管理員 API，不修改 schema。

隔離驗收以與個案相同的新制分群及 APPROVAL_PENDING 建立專用測試帳號，再明確授予原期限內的 Business 試用。瀏覽器登入後核對 Business／150 次回答，實際啟動十次訪談工作區、儲存一筆訪談並看到 1/10；回歸測試包含試用尚未開始、精確到期撤權與原始三次試用不變。此測試不修改正式會員的內容，也不把未付款訂單標記為付款成功。

最終 Enterprise 隔離帳號重新整理後，側欄與帳務頁同時顯示 Enterprise／150 次回答；ICP 編輯器、計畫生成入口與投資人私人頁面（含欄位隱私控制）皆可開啟。沒有開啟任何對外分享、寄送邀請或執行付款。

完整回歸 270 項通過（隔離 PostgreSQL、無略過），含未登入不得授予 Enterprise 試用、有效期間／到期邊界、舊試用及標準三次試用；pnpm lint 0 errors／14 項既有 warnings，pnpm build 通過。正式授予前須再次核對指定會員、原起訖與分群，只更新 trialPlan，不更動付款狀態或既有內容。

正式站已部署 `97959eef12ac3c6269a6095733854356f15152f7`（Production `dpl_4ZxfSErVyVUaoK9Gapg1tMRnCfAS`，READY）。指定個案已授予 Enterprise 試用，前台品牌名稱 ALLIANCE；原期限維持 2026-11-01 23:29 Asia/Taipei，原分群及 PayPal 未核准紀錄保留。直接以共用授權／額度服務核對本人 Enterprise、150 次尚未使用、到期轉回 Free；沒有使用個案的 AI 額度或代登入。正式專用 QA 經一般登入取得 ICP、計畫與投資人 API 的成功回應，實際儲存十間訪談、取得 POLARIS 真實回答並生成十次完整分析報告；只扣 QA 的兩次 AI，瀏覽器顯示 ALLIANCE、148 次與已用兩次一致。正式與本機 QA 帳號及其資料均已清理，沒有寄信、對外分享或付款。

投資人閱讀權限同步讀取 owner 的 trialPolicy，避免新制完整試用到期後被舊 beta 誤判為永久可讀。兩個投資人讀取入口共用同一份 owner 欄位；回歸覆蓋有效完整試用、到期撤權、舊測試授權及邀請必要條件，並驗證查詢確實包含 trialPolicy。原創始會員 Pro 與私人 Investor Portal 至少 Business 的規則皆未變更。

管理員會員列表方案顯示修正（2026-10-20）：原列表僅讀取 User.plan，導致保留 Free 的舊測試會員被誤認為沒有權限。新增「目前功能權限／授權來源」，在 requireAdminPage 驗證後讀取同一個即時 beta 開關，沿用 getEffectivePlan／hasActiveTrial 計算；同時保留原始方案與 PayPal 狀態。區分免費測試授權（非付費）、舊 Pro／Business 試用、三次訪談試用、創始年費、有效訂閱與基本免費功能，訪談試用到期／撤銷也明示；APPROVAL_PENDING 標為「PayPal 待付款人核准」。沒有調整授權邏輯、API、環境變數或 schema，不修改會員資料或全站授權開關。回歸測試先確認舊頁缺少 effectivePlan 而失敗，再驗證新頁各授權情境與實際表格 HTML 標籤、未登入不得讀會員資料；不將密碼、Google ID 或 PayPal 訂閱 ID 傳入列表。

此顯示修正驗收：使用隔離 PostgreSQL 執行 pnpm test，269 項全數通過、無略過；pnpm lint 0 errors／14 項既有 warnings，TypeScript 與 pnpm build 通過。正式資料只做唯讀核對，未改動會員方案、試用、付款、獎勵或設定；正式站管理員瀏覽器驗收需沿用有效登入。

授權來源只有存在 PayPal 訂閱識別碼且既有 gate 仍授權時才標為 PayPal；無 provider 訂閱的手動權益另列「管理員方案授權」，Enterprise 手動授權也單獨標示，避免將可用功能誤算為收款。

新註冊會員採 `interviews-3-v1` 政策：14 天內先完成三間不同公司的有效訪談，第 3 間保存後自動產生一份免費初步訊號，新增訪談停在這個里程碑；升級後沿用原紀錄繼續到十間。既有會員的方案、試用、全站 beta 與歷史資料皆保留，不回填新政策。Email／Google 只有建立新帳號時才套用；回來登入不會重設試用。試用到期仍可閱讀原紀錄，未達三間可查看一般付費方案。

公司名稱須填寫，並至少有一項回答或原始筆記；Unicode／空白／大小寫正規化後去重，同公司採最近儲存紀錄。試用三間、付費十間限制在同一交易的工作區列鎖內檢查，編輯後再驗證公司總數，避免用改名繞過上限。保留原紀錄、版本衝突與冪等提交，不複製資料。新增、編輯、刪除會使舊分析失效；跨會員操作與工作區轉移遭拒絕。

Home 訪談入口、Next Steps 與 Customer Insights 開啟同一份工作區。前台提供中英文、14 天倒數、不同公司進度、現有學習資源及訪談表格。達標後收起空白新增表單，仍可展開、編輯既有紀錄；錯誤保留輸入並可重試。原試用回饋問卷保留選填入口，新流程不重複顯示舊試用轉換卡，付費創始會員不因舊試用到期自動跳出購買問卷。

初步訊號最多一項，必須有至少兩間公司的原文引用；沒有共同證據就明示尚未形成一致訊號，不固定寫成 2/3。再七次訪談可增加證據，不宣稱必然證明市場需求。付費且完成十間後，可明確確認使用一個 AI 次數，產生最多三大痛點、比例、引用與下一步建議；相同來源版本重試使用快取，不再扣次數。原子分析租約防並行，分析途中來源或權限變動拒絕保存；AI 失敗、逾時或版本衝突退回原使用來源。每會員每天 preview／full 各最多三次嘗試。依 [Claude 官方 schema 限制](https://platform.claude.com/docs/en/build-with-claude/structured-outputs#json-schema-limitations)，送出 strict tool 不使用 maxItems，回應的項數、字數與引用仍在伺服器以 Zod 驗證。

完整報告只允許本人有效付費且完成十間時存取，可列印／另存 PDF，附原文引用、分母與樣本限制；不預設公開受訪者姓名、公司名，也不代表投資人背書或 PMF 證明，對外分享前應移除不宜公開引用。後續計畫生成會結合本人現有分析與原三題回答；試用工作區不開放一般 Pro API、Action Plan 上下文或完整報告。

創始會員限定前十個付款席位：**一次收 US$348、使用 12 個月、不自動續扣**，US$29／月僅是本次年費的換算。付款解鎖 Pro 工具、150 次／月 AI 額度、十次完整分析／報告及後續行動計畫；AI 月週期以實際付款日為基準。年費期間阻擋再建立一般訂閱，帳務頁顯示一次付款與到期日。一般方案價格、舊訂閱、獎勵及加購餘額皆不變。

PayPal 使用一次性 Orders，沒有建立自動續訂。會員確認一次性年費且已記錄三間公司後才建立訂單；DB advisory lock、唯一 seat／requestId／provider order／capture ID 防多分頁與第十一席。暫留 20 分鐘，未付款過期釋放；付款不明狀態保留席位並使用穩定冪等鍵核對。取消結帳或返回頁遺失可恢復原訂單，最後一位不會被自己的暫留席位擋住。僅核實 USD348、本人本地訂單與單一 completed capture 後，才在同一交易入帳十二個月權益；重送不延長期限，權益寫入失敗整筆回滾。

退款／撤回沿用已驗章 webhook，查詢固定走 PayPal 網域，不跟隨外部連結。全額退款只撤回該次創始權益；其他方案不動，已付款席位不因退款、到期或刪除帳號重新出售，刪除會員後付費歷史匿名保留。`scripts/paypal-create-webhook.mjs` 已加入 PAYMENT.CAPTURE.REFUNDED／REVERSED；商家 webhook 應包含完成、退款與撤回事件。排程每日再次核對完整退款，補足 webhook 漏送；尚未進行真實收費／退款／撤回驗收。

API 沿用登入、安全錯誤與原有訪談接口：

- `GET /api/discovery` 只讀本人進度；`POST /api/discovery` 明確開始工作區。
- `POST /api/discovery/analyse` 接受 preview／full 與語系；免費不回傳完整分析。
- `/api/customer-insights` POST／PATCH 與 `/api/notes/[id]` DELETE 支援 MeetingNote.insight 可選 journeyId，與 actionId 互斥；保留原 Pro 任務流程及後續依賴保護。
- `/api/billing/founder/orders` GET 回實際可用名額及本人未完成訂單，POST 驗證一次性年費確認與請求識別碼；`/capture` 只確認本人原訂單。
- `/dashboard/discovery-report` 為登入、資料歸屬及有效付費保護的列印頁，不提供公開分享連結。
- `/api/cron/founder-payments` 每 15 分鐘處理最多五筆逾時確認，另分批核對已付款退款狀態；獨立於 Email 啟用開關，使用既有 CRON_SECRET，失敗保留席位並留下安全統計。

環境變數僅新增 Production 的 `DISCOVERY_TRIAL_ENABLED=true`（只決定新註冊分群）與 `FOUNDER_OFFER_ENABLED=true`（創始結帳）。沿用既有 PayPal Live、AI 與 CRON_SECRET，沒有重建或讀出敏感金鑰。關閉新註冊開關不會撤銷既有新政策會員或付款權益；關閉結帳仍保留已發起付款的核對與恢復流程。環境值修改後須重新部署才生效。

Schema 只新增 User 的 nullable trialPolicy／founderStartedAt／founderEndsAt 及 DiscoveryJourney、FounderOrder 表；`prisma/discovery-growth.sql` 沒有 DROP、既有欄位型別變更或會員 UPDATE。正式套用於單一交易前後，47 張既有表的筆數與完整內容指紋一致，17 位原會員均維持原分群。沒有 reset、覆寫資料或 accept-data-loss。隔離驗收使用新建 `roll_rewards_qa_discovery_20261016`，不使用其他工作的測試庫。

驗收結果：253 項完整回歸全數通過（含真實隔離 PostgreSQL）、TypeScript／build／diff check 通過；lint 0 errors、14 個既有 warnings。覆蓋並行三次限制、重複公司／編輯繞過、歸屬、冪等、版本衝突、舊會員授權、AI 租約／引用／快取／失敗退款、十一位搶十席、訂單逾時、交易回滾、重複 webhook、不延長一年、退款及刪帳號匿名留席。桌面／繁中 390px 手機實際保存第 3 間、自動顯示有引用的 2／3 訊號、跨頁共用資料、第四間停用、付費報告與帳務到期日已驗收；手機 scrollWidth=390。三個本機專用帳號與範例紀錄已清理。

功能 commit `403e0281bcf90d8baddd5e2105e15c14b1dbcd1f` 的 Production `dpl_FQLj5vDXCm2rmBB7xcuD12q5Wysp` 已 READY，正式網域指向同一版本。以一個新建專用 QA 帳號實際驗證 14 天／3 次、三筆訪談寫入、真實 AI 原文分析（兩間公司共同提及開發合格潛在客戶困難）、第 4 次與免費完整分析回 402，並成功建立 **PayPal Live** 年費訂單；未核准、未擷取、未扣款。測試帳號、其訪談與未付款暫留席位已清除，沒有寄信或變更既有會員。Production 新註冊開關在這些驗收完成後才開啟，隨本次發布生效。

## 訪談到付款驗證流程（2026-10-21）

Next Steps 串成「訪談 → 選公司 → 聯絡 → 付款／付費合約 → 下一階段」。Customer Insights 與 Next Steps 共用 MeetingNote.insight；Journey 必須由會員明確確認後才引用到計畫，不複製訪談、不改成 actionId/journeyId 雙重關聯。已連結計畫的兩頁共用同一份跟進工作區，Agenda 不重複整份流程。

### 規則與權限

- 公司名稱採 NFKC、空白整理及大小寫正規化去重，同公司採最近有效訪談。價格、幣別、明確付費意願、熱度、原話與聯絡人皆為選填商業欄位，原四題及舊 JSON 保持相容；未知不阻擋有效訪談。
- 3／6／10 家最多產生 1／2／3 個有原文引用且至少兩家公司支持的痛點；證據不足少列或不列。痛點限問題、成本或障礙，付費意願是購買訊號，不算另一個痛點；語義重複應合併。10 家可列印完整證據報告，仍須人工審閱，不代表 PMF 或市場需求獨立驗證。
- 從受訪公司、已關聯聯絡人及本人確認加入的公司選最多五位主要聯絡人，依明確付費意願、熱度、實際回覆／訪談日期排序，不補假名單、不外部搜尋。只改紀錄不算收到新回覆，最新拒絕降低排序。
- 七段雙語標準話術可編輯、儲存、複製及自行發送；只帶入已知資訊，缺項保留待填位置，不編造案例、承諾或急迫性。記錄已聯絡、待回覆、報價、考慮、拒絕、簽約與收款及歷史、下一個動作。
- 有效承諾僅限正數金額、幣別、日期、私密證明及本人確認的實收款／已簽付費合約。口頭 Yes、興趣、免費試點、LOI、NDA 不計。**使用者提交確認，並非金流或電子簽章服務自動驗證**。同公司先簽約再付款只計一家；實收與合約金額、不同幣別分開顯示，金額以整數分彙計。
- 儲存證據自動更新數量，依既有目標、沒有時至少 1 家；明確按「確認成果並繼續」後才在原交易完成任務與發分。退款／作廢／撤銷保留歷史、完成態與積分，停止計數並要求重新確認；補證後仍須明確重新確認，不重發分。新步驟與里程碑入口重新查核整條前置鏈。
- 成交任務模式保存在 nullable 確認資料，改標題、修正草稿或切換成訪談模式不能繞過。任務、Home 與 Weekly check-in 不准手填成交數量；訪談／成交任務完成不自動呼叫舊 AI 分析。舊 won／完成紀錄標示歷史未驗證，不補算新成交，既有階段與積分不倒退。
- 一般新試用維持 14 天／3 家及初步訊號；聯絡、話術、成交工作區和 6／10 家分析需升級。付費與有效完整試用可用全流程，Jamie 既有 Enterprise 完整試用及期限不變。原試用 Feedback 問卷不變。

### API、快取與私密附件

| 端點 | 用途 |
| --- | --- |
| GET /api/pipeline?planId=… 或 journeyId=… | 本人的共用驗證工作區、推薦名單、進度、歷史及分析快取 |
| POST /api/pipeline | 帶 scope、requestId、version 儲存跟進、報價、證據、撤銷與雙語話術；保留舊建立商機格式 |
| PATCH /api/discovery | planId、journeyId、revision、confirmed=true 確認引用自己的訪談來源 |
| POST /api/discovery/analyse | scope + milestone:3/6/10，或 scope + dealId 產生拒絕分析；locale 為 en / zh-tw |
| POST /api/pipeline/evidence/upload | Pro／完整試用取得 Private Blob 上傳授權 |
| GET /api/pipeline/evidence?dealId=…&proofId=… | 僅本人登入可下載，不開放投資人或公開網址 |
| PATCH /api/action-plans/actions/[id] | 沿用版本、依賴、完成與積分交易；重新驗證成交證據 |
| /dashboard/discovery-report?planId=… 或 journeyId=… | 本人且具權限、來源仍有效的 10 家可列印報告 |

3 家初步訊號免費，標準話術／計數／排序不扣 AI；6／10 家及拒絕分析按鈕各明示使用 1 次，可直接產生 10 家報告、不強迫先跑 6 家。來源指紋快取、120 秒處理鎖、產生前後方案與來源重查；失敗由現有 allowance 退回原來源。拒絕分析先要求原話與原因，沒有理由先補問；結果須引用原話，原因為待確認推測。相同來源重試快取不另扣。

Deal 以會員／工作區／正規化公司產生固定 ID；交易鎖、requestId + payload hash、version 防重送及多分頁覆寫。相同 requestId 不同內容回 409。輸入保留，重載後需比較新版再儲存；已上傳附件保留路徑供儲存重試。舊通用 Deal PATCH/DELETE 不可繞過證據與歷史規則。

沿用獨立 **INVESTOR_BLOB_READ_WRITE_TOKEN**，必須不同於公開圖片的 BLOB_READ_WRITE_TOKEN，無新增環境變數或金鑰。私密路徑 commercial-evidence/<userId>/，不可覆寫，限 PDF/JPEG/PNG、每檔 10 MB；儲存時重新檢查本人路徑、實際大小、MIME 與檔頭。證據 ID／檔案不可重複計入別家公司，附件不自動加入投資人分享。所有會員端點驗證登入、方案、資料歸屬與輸入，前端顯示安全完整錯誤、不含憑證。

### Schema 與驗收上線

僅新增 5 個 nullable 欄位：ActionPlan.sourceJourneyId / validationAnalysis、DiscoveryJourney.validationAnalysis、Deal.validation、ActionItem.commercialValidation。先以 prisma migrate diff 核對再套用 SQL；禁止 reset、資料覆寫與 accept-data-loss。正式 DDL 已在交易內完成，原會員／訪談／商機／計畫／任務筆數未變，Jamie 試用方案及起訖未變。套件與測試只用 pnpm，Git main 由既有 Vercel Production 管線部署。

- 隔離 PostgreSQL 執行 pnpm test：284/284 通過、無 skip；pnpm lint：0 錯誤、14 個既有警告；pnpm build 通過。
- 新 commercial-validation 測試涵蓋公司去重、幣別、舊欄位、零元與附件、試用／到期／跨會員權限、重送與並行、任務改名與 Weekly check-in 不繞過、簽約後付款、退款／撤銷、里程碑與重新確認、積分回滾、來源引用、AI 快取／並行／來源變動／失敗退款及拒絕分析。
- 獨立 QA 正常登入走完儲存訪談、確認引用、報價、真實 Private Blob PDF 上傳、確認成果、下一任務解鎖；手機 390px、桌面、中英文皆驗收。成交之前的報價不計數，合約金額不列入實收。
- 正式真實 AI 驗收含 3／6／10 家、拒絕分析及重試。校正分群後，同一組只有共同報表痛點的 6／10 家資料各只產生 1 個痛點，未拿付費意願湊數。合計只消耗獨立 QA 帳號 4 次 included 額度；免費初步訊號、快取重試不另扣，未用任何會員額度、未寄信。
- 測試帳號、資料及測試私密附件於驗收後清除；不保留可登入的 QA 權限。正式回滾僅回程式版本，新增 nullable 欄位保留，不反向刪除資料。

不包含外部找名單、自動開發信、代收客戶款項或電子簽章串接。AI 引用可核對，但報告的語義與對外陳述仍需本人審閱。


### 台灣新潛在公司名單（2026-10-22）

- Next Steps 的 6／10 家新名單入口明示「尋找最多 6／10 家新公司」，改為可自行 outreach 的新潛在公司名單；原 3／6／10 家訪談痛點分析保留，並明確區分「新公司」、「訪談分析」與「已記錄公司跟進」。6／10 為請求名單數，證據不足會少列，不拿舊公司或虛構資料補數。
- 依已儲存產品介紹與 ICP 的客群、客戶階段及所在地尋找潛在買方（本功能市場仍固定台灣），避免把使用者產品功能當成買方產業來搜尋競品；以即時搜尋及官方 About／Contact 頁面或台灣政府具名公司資料的公開業務、台灣據點證據推薦，附官網、推薦理由與短引文。推薦為待驗證的適配假設，不代表對方有需求或願意付款。只供自行聯絡；選擇公司會在同頁捲動並聚焦跟進表單，不寫入商機；儲存聯絡紀錄後才寫入，不自動寄信。
- 排除本人所有已存訪談（含其他工作區／舊格式 JSON）、聯絡人、商機、自己的公司與官網；統一 Unicode、大小寫、空白、標點、常見公司後綴，檢查候選別名及同網域。舊資料不刪除、不修改。官網只保留 origin，不向 AI 傳遞路徑、查詢參數或帳密；可查新發現公司的公開名稱，禁止把排除名單、私密訪談原文及聯絡資料放入搜尋查詢。
- API：POST /api/discovery/analyse 接受 {scope, prospectCount: 6|10, locale}；GET /api/pipeline 回傳 prospects。沿用登入、資料歸屬、完整 Pro／有效完整試用權限及 AI 預扣退款，每次新名單 1 次 AI；同來源與語言快取不重扣。ICP 客群／客戶階段／所在地／產品及全帳號公司紀錄變更會失效，讀取時再次移除已記錄公司。名單數與訪談數門檻分開。
- 沿用 validationAnalysis JSON，與訪談報告互不覆寫。每日新搜尋最多 10 次，交易鎖防並行重扣。僅使用既有 Anthropic 金鑰與 SDK 的 web_search_20250305／web_fetch_20250910，初步與具名定向搜尋各最多 3 次（共 6 次），HTML 讀取最多 3 次，HTML 每頁最多 1,500 tokens，跳過明確 .pdf URL 與要求模型不讀下載端點（供應商 PDF 不受文字限額約束）；若下載型端點日後常見，再加安全 MIME 預檢。供應商須允許工具，搜尋成本由平台負擔；無新套件、環境變數或 schema。
- 搜尋階段僅收集候選與公開網址，不因摘要尚缺地址就丟棄；再以獨立讀取步驟明確提供搜尋結果中的原始網址，禁止 AI 拼接 About／Contact 路徑或改寫參數；避免供應商 url_not_in_prior_context 阻擋。初步搜尋／具名定向搜尋加讀取各最多 80 秒、整理最多 45 秒、端點與處理鎖 240 秒；前端提示約 1–4 分鐘。供應商分段回應已有真實來源時，仍可交由獨立整理驗證；具名定向搜尋／頁面讀取是補強步驟，單獨失敗會記錄階段並使用已取得來源繼續，最終仍須通過公司、台灣與引用核對；無來源、供應商失敗、逾時或版本變動均保留資料並退款，錯誤直接顯示在名單按鈕下方，可按同一按鈕重試。伺服器只記錄停止原因與數量，沒有憑證或會員原文。
- 新測試涵蓋公司別名／Unicode／後綴／網域排除、公共 HTTPS（拒絕帳密、localhost 尾點變體及 IP）、官方子網域、台灣各縣市、官方引文（使用供應商原生引用網址與公開搜尋標題，允許追蹤參數與正規網址不同；政府來源須具名，另以公司具名官網結果核對網站，不能編造網域）、跨工作區／會員、舊 JSON、快取與分析並存、新紀錄後移除、並行、來源變更及失敗退款，也涵蓋網頁讀取的 pause_turn 分段結果、獨立讀取階段收到的原始網址及標題白名單，以及定向搜尋新取得的引用會納入核對。
- 驗收：獨立本機 PostgreSQL 的 pnpm test 287/287 通過（0 skip）；pnpm lint 0 errors、14 個既有 warnings；pnpm build 通過。無 Prisma schema 差異、未執行資料遷移。
- 正式真實 AI：6 家英文請求實得 1 家 Prinsur；另一組較廣 ICP 的 10 家繁中請求約 64 秒找到 1 家 GoSky AI，逐筆附官方依據並明示數量不足，不補假名單。GoSky AI 官網原文另已核對；推薦不代表已確認需求或採購意願。已排除 QA 記錄內的 CircleWe、EV Rapid Force、Prinsur。
- 正式快取重試約 1 秒，V2 帳號仍只有 1 筆 succeeded、includedUsed=1；第一組失敗請求均已退回原額度。重疊請求顯示進行中、不重扣。新增紀錄後該公司立即從新名單移除，保留於既有公司跟進；訪談、付款、合約與任務完成數未被新公司或聯絡紀錄虛增。選擇公司後同頁聚焦表單，Tab 可進入欄位。
- 390px 手機無水平溢出，新生成按鈕高 72px；桌面／繁中與英文、來源展開及錯誤提示均已驗收。兩組自建 QA 帳號及其資料已移除；第二組清理後與其開始前一致：User 20、MeetingNote 33、Deal 9、ActionPlan 11、ActionItem 128。第一組期間另有 1 位非本輪 QA 帳號新增，未刪改其他會員或既有權益。未寄送開發信、未使用真實會員 AI 額度。
- Production 已透過 main 既有 Vercel 管線發布至 www.rollgrp.com；不另配置 Preview。

### 新公司與既有公司名單辨識（2026-10-23）

- Next Steps 將兩份名單相鄰呈現：「新的台灣潛在公司」使用黑底標題與「新推薦・平台內無紀錄」標籤；「已訪談／已加入的公司」使用灰底區塊與既有紀錄說明，避免把推薦數量當成訪談進度。中英文同步，保留手機換行、鍵盤操作與至少 44px 操作區。
- 既有公司依現有有效訪談來源顯示「已有訪談紀錄」，只有聯絡／商機紀錄則顯示「已加入跟進」，不把手動加入的公司誤稱為已訪談。保留優先排序、最多五家公司及同頁編輯。
- 新公司明示平台外是否曾接觸仍由使用者確認；儲存後仍沿用原排除規則移出新推薦。僅調整前端呈現與相應驗收，沒有 schema、資料、權限或 AI 收費變更。
- 呈現回歸測試同時驗證中英文、新名單不混入 CircleWe、既有名單不混入新公司、訪談與僅加入跟進標籤不同；不使用會員或 AI 額度。
- 本輪驗收：隔離 PostgreSQL 的 pnpm test 288/288 通過（0 skip），pnpm lint 0 errors／14 個既有 warnings，pnpm build 與 TypeScript 通過。以真實元件及本次 build CSS 的唯讀範例頁檢視 1280px 桌面、390px 手機與中英文；無水平溢出，所有可見連結／按鈕至少 44px。未重新執行收費 AI 搜尋或建立正式會員測試資料。

### 可聯絡的新公司推薦（2026-10-24，來源版本 v5）

- Next Steps 的 6／10 家新名單提供適合自行 outreach 的新公司，每筆必須有公開 HTTPS 官網、台灣營運依據、產業適配來源，以及可點擊的官方聯絡頁或原文公開信箱。仍排除會員所有已存訪談、聯絡人、商機、自己的公司與官網，統一名稱／別名／法律後綴並對推薦網域去重；新公司儲存聯絡紀錄後移出新推薦。
- 台灣營運只接受同公司官方來源或政府具名資料；產業適配可引用明確具名的公開公司介紹，顯示「查看來源」。官方子頁可支持公司官網網域。適配是根據公開業務的假設，不要求對方公開痛點／預算，未知規模或階段明示未知，不宣稱已確認需求、購買意願或市場驗證。
- 聯絡入口必須有同公司官方來源：聯絡頁 URL 直接取來源原址，不信任模型另抄的網址；首頁及只有 Business／Sales／合作等介紹文字不算聯絡頁。公開信箱須精確出現在官方原文，拒絕猜測、其他公司的信箱，以及法律／隱私／徵才等專用信箱與頁面。前端提供聯絡方式與來源，明示沒有測試寄達、表單送出或對方回覆，不自動寄信。
- 伺服器從同公司官方來源重新配對台灣原文、聯絡頁與公開信箱，再套用相同的嚴格核對；不因 AI 選錯索引就丟掉已有合格來源的公司，也不借其他公司的資料。逐筆驗證會剔除無效候選，保留合格公司，證據不足就少列，不拿舊公司或假名單湊數。
- 一次操作最多兩輪研究；第一輪不足時，第二輪排除本輪已找到的名稱、別名與網域，合併後再次去重。6／10 家請求每輪最多核對 9／12 個公司候選，每家公司各自最多兩次搜尋、兩次 HTML fetch，另有每輪最多四次初始搜尋。每次核對只帶該公司的資料及搜尋回傳原始網址，不複製全部搜尋歷史；尚未找到官網的公司可按名稱搜尋，模型未經搜尋的網址不傳入 fetch，名錄標題不當公司。跳過明確 PDF／下載連結，HTML 每頁最多 1,500 tokens。來源先後各掃描 120 行，優先保留地址與公開聯絡資訊，每網址最多六段、每段最多 1,000 字元。
- 研究共用 200 秒截止時間，搜尋最多 60 秒、並行核對最多 80 秒、整理最多 40 秒，依剩餘時間縮短；不足 50 秒不啟動補找。端點與處理鎖仍 240 秒。單輪失敗可保留另一輪合格結果。來源去重、每網址最多六段短引文、每段最多 1,000 字元，關閉延伸思考以保留研究輸出預算。
- 兩輪總共只預扣 1 次會員 AI 額度、每日最多 10 次新搜尋；同資料／語言／名單數快取重試不再扣次數。ICP 或公司紀錄變更會失效。零合格、整次失敗、權限或來源版本變動均保留原資料並退回原額度；並行請求不重複預扣。補找失敗但已有合格公司時，回傳實際名單並只計一次成功。
- 沿用 `POST /api/discovery/analyse` 的 `{scope, prospectCount: 6|10, locale}` 與 `GET /api/pipeline` 的 `prospects`，每家公司新增可選 `contact: {kind: page|email, value, source: {url, quote}}`。儲存在原 `validationAnalysis` JSON；舊 JSON 可讀、不覆寫訪談報告。無聯絡入口的舊名單不展示為可聯絡推薦，v5 來源版本可重產。快取亦拒絕不安全網址或無效信箱。
- 供應商低額度或模型／研究工具設定問題回傳安全的 **平台 503** 說明，區分會員次數不足，會員預扣退回並停止盲試。日誌只保留停止原因、數量、拒絕原因與白名單欄位路徑，不記錄 API 原始錯誤、憑證或會員原文。沒有 schema、新套件或新環境變數；未修改方案、金鑰或正式提醒設定。
- 自動驗收涵蓋名稱／別名／網域排除、已知公司 Contact 標題繞過、官方與具名來源、聯絡頁／信箱與來源重新配對、跨公司或假信箱拒絕、舊 JSON、快取與訪談報告並存、並行、版本變動、兩輪一次預扣、補找失敗保留合格資料、零結果退款、供應商平台故障安全訊息。既有提醒重試測試改用台北中午，避免真實深夜時鐘加 47 分鐘跨日；沒有更改正式寄信邏輯。
- 介面以真實元件與 build CSS 的唯讀範例頁檢視中英文、390px 手機與 1280px 桌面，無水平溢出，聯絡頁／信箱按鈕至少 44px；新推薦與既有公司分區保留。
- 正式真實 AI 曾在 68 秒產生 GoSky AI、KDAN 兩家，附官方聯絡入口；另以公開頁面獨立核對兩者確有洽詢入口。儲存 GoSky 的 QA 聯絡紀錄後，新名單 2→1；同請求重送只有 1 筆商機、1 筆歷史、0 家有效商業承諾，沒有虛增訪談、完成或成交。沒有寄送開發信或提交外部表單。
- 2026-10-24 初期正式 API 曾回供應商額度不足，失敗會員次數均退回。後續已唯讀確認新舊金鑰屬於不同組織，依管理員指示同步正式／本地金鑰與必要 workspace 設定；真實文字生成及公司搜尋均已回 200。目前仍需驗收一次產生 5–10 家的名單數量。發票付款與帳面餘額未經 Console 登入核對，沒有自動儲值、啟用自動扣款或改動付款設定，不再把新搜尋失敗誤認為需再次儲值。
- 正式 QA 帳號及其資料已清除；清理前後基準一致：User 20、MeetingNote 33、Deal 9、ActionPlan 11、ActionItem 128。沒有改動其他會員資料、使用其 AI 額度或寄送郵件。Production 經 main 既有 Vercel 管線發布，不另配置 Preview。
- 最新檢查：隔離 PostgreSQL 的 pnpm test 294/294 通過、0 skip；pnpm lint 0 errors／14 個既有 warnings；pnpm build 與 TypeScript 通過。

### 正式站 AI 組織核對（2026-10-24）

- 新增僅限現有管理員登入的唯讀 `GET /api/admin/ai-provider`：以目前部署的原有 Anthropic 金鑰呼叫官方 `GET /v1/organizations/me`，只回組織 ID、名稱與部署 ID，私有且不快取。10 秒逾時、不自動重試，不產生 AI 內容、不扣會員次數，不讀回或顯示金鑰。錯誤僅回安全的驗證／權限／服務失敗說明，不回傳供應商原文或憑證。
- 用途是把正式執行環境的組織與 Console 儲值組織核對；帳單 Email 或發票本身不能證明同組織或已入帳。Production 的 `ANTHROPIC_API_KEY` 為 Sensitive，目前沒有 AI Gateway／自訂 Anthropic base URL 設定。未修改金鑰、付款、方案、會員資料或 schema；付款與餘額仍待 Console 登入核對。
- 驗收：隔離 PostgreSQL 的 pnpm test 292/292 通過（0 skip），pnpm lint 0 errors／14 個既有 warnings，pnpm build 通過。新增核對測試涵蓋未登入不發外部請求、只使用唯讀組織端點、忽略回傳的額外欄位、禁止快取，以及供應商錯誤不洩漏原文與憑證。
- 正式網域經 main 既有管線發布後，以原伺服器管理員簽章機制建立僅存記憶體、5 分鐘有效的核對請求；正式唯讀端點回 200 並取得金鑰所屬組織，部署 ID 與正式網域一致；未登入的獨立請求回 401、不含組織識別。組織識別不寫入公開文件、金鑰不讀回，不產生會員或商機測試資料。Console 仍未登入，故尚不能確認發票付款狀態、可用餘額或儲值組織相同；不把帳單 Email 當成組織證明，也不重複執行收費搜尋。
- 依管理員後續明確指示，已先以新金鑰驗證組織，再更新 Production 原有 Sensitive `ANTHROPIC_API_KEY` 與被 Git 忽略的本地 `.env.local`；新舊金鑰查回不同組織，但文件不保存金鑰或組織識別。CLI `env update` 因 Sensitive 名稱不可修改遭拒，改用官方 PATCH 只更新原變數的 value，保留名稱、Production 範圍與 Sensitive 類型，不刪除變數。本地使用原子替換及 0600 權限，保留其他環境設定；透過 main 發布新部署後再核對實際執行組織。未更改付款、提醒或會員權益。聊天中曾提供的金鑰應視為暴露並後續輪替；文件與 Git 不保存該金鑰。
- 本機 `.zshrc` 另有同名金鑰匯出，實際會優先於 `.env.local`；已按「本地也切換」指示同步該金鑰與對應的 `ANTHROPIC_WORKSPACE_ID` 匯出，原子替換並保留其他 shell 設定，權限 0600。既有終端／程序仍可能繼承舊值，需重開終端或重啟程序；本輪本地核對明確移除繼承的舊變數，再由 Next 環境載入器讀取 `.env.local`，不更改專案啟動腳本或無關環境變數。本機未設定 Anthropic base URL／auth token 覆蓋。
- 新金鑰為未綁定 workspace 的個人金鑰，正式模型請求與本地免費 token-count 查詢均確認缺少 `anthropic-workspace-id` 會回 400。已唯讀查得新組織唯一、未封存的 Default workspace，新增可選伺服器設定 `ANTHROPIC_WORKSPACE_ID`；`anthropicOptions` 統一將其加入所有模型客戶端，包含 POLARIS、ICP、計畫／roadmap、check-in、訪談／拒絕分析、公司搜尋及管理員回覆草稿。保留各功能原本 timeout、重試、工具與會員扣次／退款規則，不設定此欄位時維持原 workspace 金鑰行為；無效格式安全拒絕。組織唯讀核對端點不需 workspace header。沒有新增套件、資料表或變更會員資料。
- Production 與 `.env.local` 已設定新組織的 Default workspace；本地透過實際 SDK 的免費 token-count 查詢成功。共用設定僅接收現有呼叫端使用的 timeout／maxRetries，測試以攔截 SDK fetch 驗證真正送出的 workspace header，沒有連接外部模型；正式使用原金鑰但缺 workspace 的首次 QA 請求失敗已退回次數。
- 工作區相容性修改驗收：隔離 PostgreSQL 的 pnpm test 293/293 通過（0 skip），pnpm lint 0 errors／14 個既有 warnings，pnpm build 通過；無 schema 或套件差異。
- 新組織的真實最小文字生成已回 200（輸入 11／輸出 1 token），確認金鑰、工作區及模型可使用。公司搜尋在約 100 秒失敗：完整 Runtime Logs 顯示第一輪整理回應失敗，第二輪 429；QA 兩筆失敗均退回預扣。已將第一輪錯誤日誌補入安全的停止原因與 Zod 欄位路徑，回應格式驗證失敗不再重跑整輪收費搜尋。CLI 日誌須加 `--no-branch`，避免誤套本地分支篩選；逐筆完整事件可在 Vercel Runtime Logs 核對。名單數量尚未完成真實驗收，不誤報為儲值不足。
- 搜尋供應商 HTTP 429 明確回平台速率限制與退款說明（503），停止整輪補找；回歸測試在更新來源使快取失效後，確認供應商限流與不完整整理回應均只做一輪研究、預扣退回，錯誤不包含供應商原文或金鑰。
- 新金鑰第二次完整搜尋於 126 秒成功產生 1 家可聯絡公司；相同來源的快取重試 1 秒回相同 generatedAt，會員 includedUsed 維持 1、includedReserved=0（另有 2 筆失敗已退回）。第一輪研究 12 家／112 個來源，只有 3 個聯絡來源、0 家通過核對，瓶頸為官方聯絡證據不足；v4 改成每批依實際搜尋回傳的公司網域產生最多 3 個明確 contact／聯絡我們查詢，優先讀取官方聯絡頁，已有台灣／業務來源不重複消耗查詢。仍逐筆驗證官方來源、精確公開信箱與排除規則，不降低標準湊數；來源版本更新使舊推薦可重產，保留原訪談與快取資料。測試確認查詢只用已搜尋的公開網域，不含已訪談公司或私密網址參數。
- v5 修正來源遺漏及重複上下文：依 [官方 URL 驗證規則](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool#url-validation)，每批用 user 訊息明文列出已搜尋的原始公開網址，不再重複整份搜尋 assistant 歷史或不必要的 client tool；保留同公司批次、搜尋／fetch 上限與網址排除。既有實測每批累計輸入約 9–22 萬 tokens，是重複上下文的成本與限流風險。來源同時檢視 fetched text 的前後各 120 行，每網址仍最多六段、每段最多 1,000 字元：保留第一段原始摘要，另優先保留台灣地址、公開信箱及聯絡片段，避免導覽列擠掉頁尾證據。不擴大官方／引文標準，不猜信箱或放入未搜尋的網址；先用專用 QA 已取得的公開來源離線重播驗證，臨時追蹤檔僅限該 QA、0600、不含請求憑證。
- v5 回歸測試驗證 150 行導覽後的地址／公開信箱仍保留、每頁六段及原始引文限制不變，並驗證每批只有一則 user 訊息、原始允許網址明文存在，不重送完整搜尋歷史或懸空工具回覆。
- 已取得的真實追蹤另證實：舊流程丟掉尚未搜尋到官網的候選公司，改把名錄／工作網站／公司報導頁的標題當成公司來核對。v5 保留候選「名稱」繼續查證，但未搜尋的模型網址一律不傳入 fetch；沒有官網來源時只用候選名稱查找。每家公司獨立使用最多兩次搜尋與兩次 HTML fetch，避免某家公司耗盡同批其餘公司的配額，不再以目錄標題補候選。未完成 shortlist 時安全停止，不把目錄本身當買家。最終仍須有真實官網、官方台灣與聯絡證據才顯示為新公司。
- 候選即使換名稱、提供尚未搜尋的網址，也先檢查是否為已知公司網域，避免以空網址待查的形式重新查詢已記錄公司。離線重播沿用已取得的公司、原文與公開來源，仍只通過兩家公司，其他缺少官方台灣／聯絡依據者繼續拒絕；未為達到數量放寬驗證。
- 既有研究品質日誌增加每輪成功呼叫的 input／output token 合計，僅記數字，用於核對重複上下文的改善；不記錄提示內容、供應商錯誤原文或憑證，不改會員扣次，也不把失敗呼叫的未知供應商用量當成零成本。
- v5 最終程式驗收：隔離 PostgreSQL 的 pnpm test 294/294 通過（0 skip），pnpm lint 0 errors／14 個既有 warnings，pnpm build 通過。每輪最多核對 9／12 家，每家各自最多兩次搜尋與兩次 HTML fetch，另有原本最多四次初始搜尋；200 秒總期限及會員一次預扣規則不變。減少的是重複模型上下文，不承諾固定降低每次搜尋工具用量。

- 最後正式驗收：v5 的 6 家／英文模式在 102 秒回 200、4 家通過官方來源核對（不是 6 家，也未通過「一次 5–10 家」數量驗收）；4 個聯絡來源另行開頁確認有表單、電話／WhatsApp 或已公開信箱，沒有送出表單、寄信或驗證收件／回覆。剛存入的 GoSky 未再出現。快取重試 2 秒、相同 generatedAt，QA includedUsed 維持 4、includedReserved=0（合計 4 筆成功、2 筆失敗已退回，包含同 QA 的本地真實研究）。存入新公司後 4→3，同請求重送只有 1 筆商機與 1 筆歷史，0 家有效商業承諾。
- 最後清理：專用 QA 帳號及其資料、該帳號專屬的搜尋／登入限流紀錄已清除，共用 IP 安全計數不動；清理前後會員資料基準一致：User 20、MeetingNote 33、Deal 9、ActionPlan 11、ActionItem 128。該 QA 臨時追蹤及離線重播資料已移除，沒有留下帳號密碼、管理員 session 或模型請求憑證。正式／本地金鑰與 workspace 已切換並驗證，既有終端／程序需重啟以清掉繼承舊值。未改現有會員方案、積分、偏好或寄送郵件。

- v6 繼續修正名單不足：整理階段保留每一候選的研究摘要與來源索引，避免在混合名錄中引用錯公司的敘述。優先選擇公司自己的業務來源、獨立品牌／法人別名及台灣聯絡入口。若業務引文因未指明公司被拒，只允許對同一公司、同一批已取得來源做一次文字校正，仍重新套用官方來源／原文／已知公司排除，不重跑付費網頁研究、不放寬規則。維持原 200 秒、兩輪研究上限；會員每個操作仍只預扣一次，沒有新增 schema 或改動會員權益。數量驗收尚待實測。
- v6 回歸測試新增：同一候選來源索引不混用、錯誤的未具名外部業務引文僅用原始官方資料校正一次、兩輪仍只預扣一次；既有來源不足、造假引文、退款、跨會員與快取檢查保留。
- 校正名單只含尚未記錄、且確實因業務引文未具名而被拒的公司；不把原本已訪談／聯絡或其他缺證據的公司放進校正請求。
- 修正已記錄公司換名字再推薦的缺口：從推薦卡存入公司時，伺服器從本人該工作區的既有核對結果保留品牌、別名與官網到 Deal.validation 的可選 prospect JSON。客戶端不能自行提交這些核對資料；後續修改保留、不回填覆寫舊紀錄。跨工作區搜尋以這些名稱與網域排除，包含同一官網的子網域，不誤排相似字串網域。未新增資料表或 Prisma 欄位。
- 真實研究第一輪通過 7 家，第二輪另有候選，但模型將 companies 序列化為一層 JSON 字串，造成整批被捨棄。v7 只解碼這個有大小上限的格式差異，仍逐欄驗證、核對原始來源，無效 JSON／多餘欄位不接受，也不重跑網頁搜尋。另收緊聯絡入口：文章頁尾的「Contact us」導覽文字不再當文章本身是聯絡頁，非明確聯絡網址須有表單／留言依據；公開信箱網域須與公司官網一致，避免把協會／名錄頁誤當公司的官網。舊快取保留並標過期，正式數量與聯絡品質仍待新版驗收。
- v7 測試涵蓋單層工具 JSON 編碼、無效／過大／額外欄位拒絕、文章導覽不是聯絡頁、真實表單仍可用、名錄的異網域信箱不冒充官網；存入商機後即使舊推薦快取被新搜尋取代，已知官網仍跨工作區排除。尚未執行新版完整驗收。
- 先用同一批專用 QA 的真實公開來源離線重驗，v7 保留 8 家，另剔除文章導覽與協會異網域信箱，未新增網頁呼叫或修改會員資料。文字校正沒有適用候選就跳過；校正若遇供應商額度／限流／設定錯誤即停止後續研究，保留已核對結果，完全沒有結果時沿用原來源退款。
- 補測文字校正的 429：立即停止、不啟動第二輪付費搜尋，零結果的會員預扣退回；別名保存與官網子網域排除亦納入回歸。
- 真實追蹤顯示 shortlist 有些網址是 Medium／公司名錄，不能拿第一個網址當官網限制搜尋。v7 以公開候選名稱查官方聯絡與台灣來源；聯絡頁已提供台灣依據時重用、不要求第二次搜尋。仍只 fetch 實際搜尋到的網址，不增加搜尋／讀頁上限。
- v7 上線前檢查：隔離 PostgreSQL 的 pnpm test 295/295 通過、0 skip；pnpm lint 0 errors／14 個既有 warnings；pnpm build 通過。未新增套件、schema 或修改既有會員資料；下一步以正式 HTTP API 專用 QA 驗收新版，結果另記。
- v7 正式 API 回 200／136 秒／7 家、快取 1 秒不再扣次，存入及同請求重送 7→6、只有一筆商機／歷史，品牌別名與官網有保存。專用 QA 已清理，前後基準 User 20、MeetingNote 33、Deal 9、ActionPlan 11、ActionItem 128。不把此 7 家視為最終通過：逐筆開頁發現 Eslitec 的舊 about 頁已是 403 AccessDenied，供應商 web_fetch 的 retrieved_at 卻是 2025-09-21。91APP 則是搜尋工具限流，但正常 HTTP 回 200，不能僅憑工具錯誤判斷公司不存在。
- v8 增加生成後即時核對：以原始官方聯絡來源做 HTTPS GET，只讀狀態／標頭立即停止內文下載；只接受可連線的 2xx HTML、同公司 HTTPS 轉址最多兩次、每來源共七秒。403／404／逾時等不加入名單；全數失敗安全顯示錯誤並退回會員次數。DNS 只允許公開 IPv4 且固定到 TLS 連線，拒絕本機、內網、metadata、保留網段及跨公司／HTTP 轉址，避免新增 SSRF 入口。IPv6-only 與阻擋自動核對的來源保守不列入；公開資料不等於寄達或回覆保證。快取改為 24 小時，舊快取保留並標過期，過期重搜沿用一次 AI 預扣。正式驗收尚待執行。
- v8 前端中英文同步明示 24 小時快取與到期重搜扣次；過期提示涵蓋核對期限。回歸涵蓋過期快取重新研究、來源全數無法連線退款、快取不重做網路核對。未改版面、付費權限或提醒設定。
- HTTPS 核對測試涵蓋公開 DNS 固定連線、各類內網／雲端 metadata／保留網段／IPv6 拒絕、相同七秒總期限、不送 Cookie／憑證、403／404／限流／網路失敗／非 HTML 拒絕、合法同站轉址及跨公司／HTTP／內網／過量轉址阻擋。測試使用 mock 傳輸，不連線至實際內網。
- 隔離 DB 的研究流程測試使用對應的相對模組 mock 核對 HTTP 結果，不觸發真實外部／內網連線；實際傳輸與 DNS 固定另有獨立測試。
- 即時核對在每輪研究完成時執行，計入可用數量後才決定是否補查，避免先截到上限、再刪掉無法連線來源而漏用後續合格公司。使用相同 200 秒研究期限、最多兩輪；每輪安全 HTTP 檢查最多七秒，沒有額外 AI 呼叫。用正式 API 原本七家做獨立真實傳輸驗證，五家可核對，Eslitec 舊頁與當時逾時的 91APP 保守排除，未以快照或假聯絡資訊湊數。
- 新結果記錄伺服器 contactChecked 標記。未做即時核對的歷史快取及超過 24 小時的名單保留在 DB，但不再顯示為已核對新公司，需按原按鈕重新搜尋；不混用舊快照。當日已核對名單新增一筆公司紀錄時，仍可保留其餘未記錄公司並即時移除已加入者，不刪整份歷史。
- 介面對隱藏的舊／過期名單顯示「待重新核對」，不誤報為搜尋零家或資料不足；保留重新搜尋入口與完整雙語錯誤。
- 新增商機的品牌／網域身分只從 24 小時內、已即時核對的伺服器名單取得；既有已記錄的身分仍保留，避免舊快照在手動新增時被誤標成新核對資料。
- v8 上線前：隔離 PostgreSQL pnpm test 298/298 通過、0 skip；pnpm lint 0 errors／14 個既有 warnings；pnpm build 通過。正式網路與實際生成結果尚待下列驗收，不將 v7 的七家或本地探測數字當新版正式結果。
- v8 正式驗收未通過：第一輪僅一家通過來源驗證且連線失敗；第二輪模型又將 companies 回傳為無效 JSON 字串，122 秒回安全 502，QA includedUsed=0、includedReserved=0、失敗已退款，未存入新結果。保留嚴格驗證，不以未查證公司代填。
- 整理工具改用 [Anthropic strict tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) 與已安裝 SDK 的 zodOutputFormat 轉換後 schema，約束輸出為真正陣列／物件。SDK 將供應商不支援的長度／數值限制移至描述，伺服器仍以原 Zod schema 驗證所有限制；不放寬原文、官方網域、聯絡與新公司排除規則，不新增套件。新格式與正式結果仍待驗收。
- 整合測試亦核對整理與校正共用 strict 工具定義；原本格式錯誤、引文造假、限流、退款與 TTL 測試保留。
- 正式金鑰以完整工具 schema 做最小真實請求，strict schema 已接受，回傳實際空陣列且原 Zod 驗證通過（輸入 1,153／輸出 34 token）。移除臨時 JSON 字串解碼，只接受真正陣列；歷史名單與既有會員資料格式不受影響。每候選的選取規則改置於可信系統提示，公開研究內容仍僅視為不可信資料。
- 修正候選數被錯誤縮減的根因：多家真實具名公司可能共用同一名錄頁，不能以尚未核對的名錄 host 合併成一家，也不能把已知公司的名錄 host 當成其官網封鎖其他公司。候選階段只用名稱去重及已知可信網域排除；官網去重仍在最終官方證據驗證後執行。沒有已搜尋官網時允許空網址、只按公開名稱查證，不造網址、不取用名錄標題當公司。維持每輪 9／12 家的原上限，新增回歸覆蓋三家共用名錄與空網址候選。
- 搜尋提示同步要求候選採主要公開品牌名，沒有官網網址時保留空陣列供下一步核對；避免複合名稱與假定的名錄網域干擾官方聯絡搜尋。
- 嚴格工具與名錄候選修正後：pnpm test 298/298、0 skip，pnpm lint 0 errors／14 個既有 warnings，pnpm build 通過；相同正式金鑰的 strict schema 最小真實請求已通過。仍需正式站全流程數量驗收。
- 最新正式嚴格格式已通過，但第二輪因供應商額度不足中斷：75 秒回 200／2 家即時可連線公司（iCHEF、Bytelingo），不是 5–10 家驗收通過。第一輪用量 487,482 input／16,887 output token，12 個候選、9 個整理結果、2 家通過全部條件；未以舊頁或無官方聯絡來源補數。另以最小真實請求確認當前金鑰 HTTP 400／creditInsufficient=true；已停止付費驗收並請使用者補足 ROLL ON 組織額度，不再重試搜尋或更改金鑰。
- v9 修正部分結果掩蓋中斷原因：回傳／儲存安全 warning enum，區分供應商額度、速率、設定及一般中斷，不含原始錯誤或憑證。零結果仍全額退回原 AI 來源；已有已核對結果仍依原規則只使用一次，前端清楚說明。中斷名單不當成已完成快取，補足設定後可重搜，重搜將使用一次；正常完成名單維持 24 小時免費快取。增加實際 web_search 次數到既有數值品質日誌，後續驗收比較真正 token／搜尋用量，不先承諾節省比例。
- 降低重複研究用量：核對批次傳入已搜尋的原始公開引文（每網址原上限六段），先重用引文與讀已知官方頁，只補搜缺少的事實；不再要求每家先做一次 web_search。允許跟進 fetched page 裡真實出現的官方聯絡連結，依[官方 URL 規則](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool#url-validation)，不猜路徑。搜尋／讀頁／時間上限不增加，仍保留每家公司完整官方證據及即時 HTTP 核對。用量降幅須待補足額度後測量，尚未聲稱降低成本。
- 前端依 warning 顯示完整且安全的中斷原因與扣次規則：已核對部分結果的生成與重搜各使用一次；正常完整名單 24 小時內重載不重複扣次。
- 新回歸：部分合格名單遇供應商缺額度時顯示 provider_credits 且僅扣一次、不誤說退款；補足後同條件能重新搜尋，正常快取仍免費。中英文皆顯示原因與重搜扣次。不足才做引文校正，已有足夠公司不再付費校正。已重用來源的片段保持原網址與 1,000 字上限，不把完整搜尋歷史重送進每批。
- 沒有任何尚待核對的新候選時，該輪搜尋即結束，不額外呼叫模型整理全為已知公司的來源；避免不必要扣供應商用量及誤報中斷。測試允許這個正常的空擴充輪次，仍驗證已核對名單的免費快取。
- v9 完整本地驗收：隔離 PostgreSQL pnpm test 298/298、0 skip；pnpm lint 0 errors／14 個既有 warnings；pnpm build 通過。供應商不足期間沒有再重試付費搜尋，實際節省幅度及 5–10 家正式數量尚待補額度後驗收。
- 最新專用 QA 的已核對兩家名單存入一家公司並同請求重送，2→1、只一筆商機／歷史、0 家付費承諾，已保存 iCHEF 的別名／官網。之後清除 QA 帳號及專屬限流紀錄；前後基準均 User 20、MeetingNote 33、Deal 9、ActionPlan 11、ActionItem 128，共用 IP 安全計數保留。既有會員資料、方案、積分與 Email 偏好未變，沒有寄信或送出聯絡表單。
- 2026-10-24 降低公司研究 token：改用支援動態內容過濾的 web_search_20260209／web_fetch_20260309（保留原始結果與 citations 供伺服器驗證），每家公司最多補搜一次、最多兩個模型查證請求同時執行；不重送模型摘要，只送候選相關的原始來源及索引。保持 Sonnet 5、官方／原文／新公司排除／即時 HTTPS 查證，不降低證據門檻，不新增套件或 schema。
- 單次生成累積使用量：研究階段在 16 次請求、150,000 input（含 cache）或 24,000 output token 門檻後不再追加；已取得來源的整理階段保留空間，20 次請求、200,000 input 或 30,000 output 後停止。這是回應後用量保護，原生工具與最多兩個在途請求可能超出門檻，不是美元硬上限。失敗回應用量標為 unknown，停止追加研究而非當零成本；每個操作 finally 記數值用量，不含憑證／訪談內容。零合格結果退回會員次數，部分結果沿用一次扣次並顯示 budget_limit 雙語原因，不以舊資料補滿。尚未呼叫付費 API 驗收，也不承諾節省百分比。
- 離線回歸新增：研究門檻只允許整理已有證據、不再逐家查證／擴充；總門檻連整理也停止並退款；過程所有請求皆計數。整理來源保留候選網址及真正引用／讀取過的原文，移除未引用且無候選關聯的搜尋標題，不複製模型摘要；原有錯引文校正與官方證據驗證維持。
- 10 家搜尋的同語言、同 ICP／排除來源、24 小時內已核對正常結果，已有至少 6 家時可直接滿足 6 家按鈕，不重搜、不再預扣會員次數；不反向用不足的 6 家結果滿足 10 家，也不跨語言共用或接受中斷快取。回歸涵蓋跨數量重用、input／output／cache token 門檻與雙語用量提示，僅在隔離測試帳號資料驗證。
- 過濾工具的 allowed_callers／dynamic filtering 不相容視為供應商設定錯誤：安全顯示、不自動退回昂貴舊工具重搜、不洩漏原始憑證。6 家按鈕優先使用合格的完整大名單，不被較舊的少量 6 家快取遮蔽。
- 第一輪離線全套 298/298、0 skip，lint 0 errors／14 既有 warnings，build 通過；續補 mock 多候選的實際在途上限兩個、未知失敗用量不擴充搜尋、較大快取優先重用後再次驗證。沒有執行供應商付費請求、改動正式資料／會員權益／金鑰或要求再次儲值。
- 跨數量重用同交易保存 6 家快取投影，讓前端 POST 後的 pipeline GET 能顯示相同結果，保留原 10 家及其他報告。排程每批查證前保留至少 35 秒整理時間，不在截止前繼續啟動注定逾時的付費研究；時間中斷仍明示，保留可核對結果。
- 本批最終驗證：pnpm test 298/298、0 skip，pnpm lint 0 errors／14 個既有 warnings，pnpm build 通過。Prisma generate 與測試不能同時執行，避免讀到產生中的 client package.json；最後已在 build 結束後獨立重跑全套通過。免費 GET Models API 確認既有 Sonnet 5 支援搜尋與 code execution；沒有新增付費推論／搜尋，動態過濾的實際 token 降幅與真實 5–10 家數量仍未驗收。


## 2026-10-28：三方案、會員網絡與投資人觀察

官網與 Billing 共用 `src/lib/billing/catalog.ts`，中英文內容一致，NOVA 標示最受歡迎。金額沿用原 PayPal 方案識別碼：SPARK US$49／月、US$468／年；NOVA US$149／月、US$1,668／年；ROLL ON 客製洽 Roll On Taiwan。SPARK 包含三個優先下一步、ICP／POLARIS、訪談與洞察、路線圖／里程碑、行事曆匯出及教學；NOVA 加上新公司名單、主動會員網絡、Portal／DD 及商業計畫書 PDF；ROLL ON 加上顧問與市場進入服務。行事曆沿用原有建立／匯出能力，沒有雙向同步或背景 AI 研究。

### 權益與相容性

- 保留內部 pro／business／enterprise、既有訂閱、AI 月配額、獎勵及加購。既有合法付費、創始年費與完整試用的網絡／公司名單功能，以 `LegacyFeatureGrant` 綁原來源，來源到期即失效；不改會員顯示方案、不建立永久補授權。
- 新購或改購在 PayPal ACTIVE 確認後才標記 nullable `User.featurePolicy=2`，未核准結帳與舊訂閱續期不提前移除權益；改購後採新制。已驗證投資人可免費主動拓展，自選 investor 角色不代表已驗證。
- 停止新的 US$348 創始訂單與舊優惠推廣；第三次試用訪談後改連結三方案比較，原付款確認、履約、退款與對帳保留。
- 商業計畫書使用本人已存公司、ICP、目標、里程碑與去重驗證統計，缺資料標示待補，列印／另存 PDF 不帶導覽、原始訪談或成交附件，也不自動分享或扣 AI。

### 卡片、聊天與分享

- Email／Google 新註冊自動建卡，既有缺卡回填。自動卡片直接連結公司資料，具公司名稱、產業、國家才公開；必要資料清空即回待補，補齊後自動公開。既有手填內容／欄位選擇／隱藏狀態保留，手填卡片維持原必填驗證。
- 帳號提供隱藏與預覽，公司填寫步驟可先選擇隱藏。nullable `hiddenByUserAt` 區分本人隱藏與待補，不因補資料／照片／角色編輯意外重開。公開只限有權限的登入會員，回應不帶私人 stats、訪談或證明。
- 新制創辦人主動瀏覽／邀請需 NOVA／ROLL ON 或適用舊權益；全部會員可管理本人卡片、被邀請、接受與回覆。配對唯一、反向邀請不自動接受，每人每日最多 20 邀請，拒絕後七天才能重邀。限流與建立邀請使用同一交易連線。
- 文字聊天上限 4,000 字，UUID 防重送、游標分頁、未讀數；開啟且頁面可見時每 15 秒更新。保留每個對話草稿與錯誤輸入，沒有附件、WebSocket 或逐則 Email。
- 私人原圖僅本人與已接受、未封鎖的連結可讀，其餘使用真正模糊衍生圖；Private Blob 路徑不回傳前端。
- 公司私人分享需已接受連結、新創仍具 NOVA 分享權、對方為管理員驗證投資人及逐對明確同意。觀察訊號與 Portal 區塊分開勾選、預設空白；原始訪談／成交附件不自動開放。撤銷或封鎖即阻止後續讀取與待寄通知。
- 既有已接受有效分享保留；舊的尚未接受 Email 邀請補 `networkPolicy=2`，接受後導向聊天等新創同意。新制停用時不能退回舊入口繞過同意；PDF、原圖與 Portal 都由伺服器授權。

### 訪客、觀察與通知

- 只在使用者實際開啟可讀詳情／摘要／Portal 後以客戶端 POST 記錄；不計 SSR、預取、清單、匿名與自看。訪客＋新創＋台北週一的唯一鍵跨入口去重，角色由伺服器判定，會員只取得投資人／創辦人／其他人數，不取得訪客身分。
- 每週一台北 09:00 後產生上週非零站內摘要及 Email；事件與完成標記防重複，零人不寄。全站有通知入口、未讀數及獨立 Email 偏好。
- 固定五個條件：同工作區 5 家／10 家有效訪談、完整訪談階段確認、第一家有效實收客戶、本人明確開放募資。沿用有效公司去重、實收證據及既有任務確認；簽約不算實收、三家試用不當作完整階段。
- 啟用需新創同意觀察訊號並確認工作區。訪談新增／編輯／刪除、成交證據、任務確認與募資設定，在原交易重新檢查並建立唯一通知事件。更換／失效工作區暫停觀察，重新確認後才建立新工作區條件；同工作區重新啟用不重寄。
- Next Steps 顯示真實關注人數、最近門檻、待同意／暫停／待寄／已通知。寄送前重新驗證來源、達標、方案、同意及偏好；撤銷證據會取消未寄通知，已寄歷史保留。
- 獨立 cron `/api/cron/member-notifications` 每 15 分鐘執行，使用 `CRON_SECRET`、Resend outbox、5 分鐘租約、固定 payload 與冪等鍵，最多三次、事件建立後 24 小時停止補寄。accepted 是服務接受，不代表實際送達。
- 週報／觀察 Email 分類退訂；GET 只顯示確認頁，POST 才變更，支援 List-Unsubscribe 一鍵退訂。站內紀錄及分享授權不因 Email 退訂消失；通知錯誤只回安全資訊並保留輸入。

### API 與開關

- `/api/network/features`；連結／訊息／分享：`connections`、`connections/:id/messages`、`connections/:id/sharing`；匿名彙總：`views`、`visitors`；通知／偏好：`notifications`、`unread`、`preferences`；觀察：`progress`、`watches/:id`。沿用登入、Origin、會員限流、歸屬、輸入驗證、版本與冪等檢查，使用 `{data}`／`{error, code}`。
- `/[locale]/dashboard/messages`、`notifications`、`business-plan`；免登入確認頁 `/[locale]/network/unsubscribe`，簽章退訂端點 `/api/notifications/unsubscribe`。
- `MEMBER_NETWORK_ENABLED` 預設關閉；正式已設 true。`MEMBER_NETWORK_EMAIL_ENABLED` 預設 false，正式通過下列驗收後已設定 true，隨本次部署生效。既有 `RESEND_API_KEY`、`RESEND_FROM_EMAIL`、`AUTH_SECRET`、`NEXT_PUBLIC_APP_URL`、`CRON_SECRET` 沿用，不輸出憑證。
- Email 設為 `test` 時，必須同時設定 `MEMBER_NETWORK_EMAIL_TEST_USER_ID` 與 `MEMBER_NETWORK_EMAIL_TEST_TO`，只寄該 QA 帳號、主旨加 [NOVA TEST]；缺設定即停止，重試不改寫既存 payload。此次驗收後兩個測試限定值已清空。

### Schema、上線與驗收

1. 檢查 `prisma/member-network.sql`；正式來源差異已逐條比對一致，只有 nullable 欄位及九個新資料表，交易套用，沒有 reset／覆寫會員資料／accept-data-loss。
2. `pnpm exec tsx scripts/network-rollout.ts` 預設只輸出彙總；`--apply` 一次性快照合法權益並建立未公開缺卡、標記未接受舊邀請。相容程式部署後 `--apply --publish` 才依當下資料／隱藏選擇開放自動卡片；舊手填卡片不覆寫。
3. 正式 21 個原帳號保留、3 個有效權益來源快照、20 張缺卡已回填，其中 15 張資料完整自動卡片公開；沒有缺卡。兩個隱藏正式 QA 帳號及所屬資料已清理，沒有待寄 QA 郵件。
4. `pnpm test` 361/361、0 skip；`pnpm lint` 0 errors／14 個既有 warnings；型別與 `pnpm build` 通過。本機整合測試限隔離 PostgreSQL、各檔依序但檔內保留競態驗收；AI 呼叫被 mock 阻擋，沒有新增付費研究。
5. 已驗證角色／原權益效期、配對／訊息／分享重送、跨會員與照片權限、去重與交易回滾、簽約／實收／撤銷、匿名跨頁週訪客、時區、寄送租約／重試／分類退訂；手機 390px、桌面、中英文、空資料／載入／錯誤及鍵盤操作。
6. 正式隔離 HTTP 驗證完整試用、免費已驗證投資人、訊息重送唯一、撤銷立即停止私人進度、恢復分享不重發、未登入拒絕與 PDF 套版。實際週報與觀察測試信均寄至 Vivian.lee@roll-grp.com，Resend 皆顯示 Delivered：[週報](https://resend.com/emails/01a182b1-5cd7-7a2c-8106-9dee73c067b9)、[觀察通知](https://resend.com/emails/01a182b1-6107-78ff-81c5-ab52adf46e1e)。正式 GET 不退訂、確認頁、冪等／一鍵 POST、錯誤簽章及兩類獨立開關均通過；驗收完只清理本人建立的 QA 資料。

回退時可停用網絡／寄送開關，保留新增資料與既有權益；撤銷只能阻止後續存取，不能回收對方已下載或已收到的副本。正式既有 PayPal 未實際扣款測試，本輪用 mock 驗證，不重建訂閱或變更收費。

## 2026-10-31：NOVA AI 客戶端頁首簡化

- 移除 Next Steps（含權限受限畫面）、Insights、帳號、問卷、筆記、CRM、商機、公司名單、Playbooks 清單與詳情、回饋、投資人、Mindset 及方案頁的頁首灰色介紹；中英文共用相同調整。
- 直接刪除介紹元素及其間距，不使用全域 CSS 隱藏灰字；保留主標題、首頁卡片、欄位說明、操作／權限／付款提示、載入狀態及完整錯誤訊息。方案元件嵌入帳號頁時同步簡化介紹。
- 本批只修改前端呈現與 README，不變更 API 或資料庫；工作區其他既有修改保留。
- 驗證：14 個變更的 TSX 檔案 ESLint 通過；核對只移除 15 處介紹元素，主標題、提示／錯誤／載入節點與響應式樣式保留，中英文語系檔有效。尚未取得 NOVA 登入測試畫面，手機及桌面實際畫面未驗收。

## 2026-10-31：補清訪談與 ICP 問答灰色說明

- 前一批只清理頁首副標；本批補清共用問答元件的每題灰色提示、固定引導及摘要說明，包含「Task and discovery progress require a company and real interview content. Answers are never copied between companies.」與對應中文。訪談、ICP 手動填寫與產品問答同步生效。
- 刪除共用 hint 欄位及呼叫端文案，收掉題目前的多餘間距；保留題目、輸入、跳過／修改／確認按鈕、摘要欄位名稱、草稿、驗證及完整錯誤訊息。API、資料庫與首頁卡片不變。
- 驗證：三個變更元件 ESLint 通過；既有 guided-discovery 測試 4/4 通過，涵蓋中英文單題顯示、跳過／修改、摘要確認、草稿恢復及真實訪談內容驗證。未進行登入後實際畫面驗收。

## 2026-10-31：全面清理客戶端重複輔助說明

- 全面檢查 NOVA 會員後台與首頁卡片，合計移除 44 處問答以外的固定流程說明、資料帶入規則、計數解釋及重複介紹，涵蓋訪談／統計／探索進度、ICP、任務工作區、行動計畫、路線圖、公司資料引導、日曆、週回報及獎勵。中英文同步，直接移除文字元素與多餘間距。
- 保留實際資料與統計、欄位名稱、空白／載入狀態、必要填寫限制、前置條件、隱私與分享說明、付款／扣額及不可逆操作提示、完整錯誤訊息；AI Finding 說明縮為成功分析的扣額提示。未使用全域 CSS 隱藏灰字，未變更 API 或資料庫。
- 保留工作區其他功能的既有修改，僅提交本批文案清理差異。
- 同步移除清理後的空白說明摺疊區；既有 ICP 交接測試改核對中英文操作按鈕與連結，不再要求顯示已移除的流程說明。
- 驗證：80 項相關測試通過、2 項隔離資料庫測試因未設定測試環境略過；22 個元件 ESLint 零錯誤，7 個警告與清理前相同。逐一核對按鈕、輸入欄位、連結、進度及完整錯誤／狀態節點保留。未進行登入後的實際畫面驗收。

折扣 UI 本機隔離帳號驗收：無效碼顯示安全錯誤並禁用訂閱、套用月繳 19.60／59.60、切換年繳必須重套且顯示首年總額 187.20／667.20、續年原價及移除入口，390px 無水平溢位。一般本機 next start 的英文預設語系有既有重新導向循環，雙語正式畫面需於部署後確認，不修改來源防護。

## 2026-11-04：今日任務與客戶洞察文案

- 導覽使用「今日任務」「商機媒合」；商機媒合的分享頁籤改名「投資人社群」，分享同意與權限不變。NOVA 品牌標題改為 `NOVA AI | Be the bold ones`。
- 客戶探索依序詢問公司與職稱、姓名、問題、現況、損失、價格、購買決策及下一步，確認頁使用「確認本次客戶洞察／儲存洞察」；原確認元件的其他使用者維持原標題。沿用既有公司、職稱、原始筆記、四題回答及 commercial JSON；不搬移或覆寫歷史紀錄，不把報價自動視為付費意願。其他訪談階段仍保留各自問題。
- 三份洞察解鎖五家潛在公司的提示依真實不同公司數顯示剩餘；完整方案的十家訪談目標、有效訪談認定、搜尋額度及核驗條件不變。學習資源改稱「如何進行一場有效的客戶對話」，既有影片連結保留。
- 本批不新增套件、Schema 或會員資料變更；新增八題對應、舊資料與其他階段保留、報價不推定付費意願及共用確認標題隔離測試；同步更新訪談匯出題名的既有測試斷言；完整驗證結果於完成後補記；同步核對 CMS 覆蓋，只調整指定文案鍵，其他後台文案保留。

- 驗收：`pnpm test` 449/449、0 skip；`pnpm lint` 0 errors／14 個既有 warnings；`pnpm build` 通過。本機隔離帳號實際走完八題、確認摘要、儲存及重新載入；價格與原始四題／筆記完整保留。兩家不同公司帳號顯示還差一家；商機媒合「投資人社群」頁籤與學習資源題名確認。中英文元件測試通過，尚未完成實際手機窄螢幕畫面驗收。
- 正式 CMS 只更新中英文 `Product.metaTitle` 與 `Product.hero.tagline`；前後逐鍵比較確認其餘後台文案未變。會員、權限、試用、訪談及積分資料沒有更改；測試訪談僅存於本機隔離資料庫。

## 2026-11-07 資安再檢查與修補

以已提交的 main 及當前程式碼重新檢查登入、Origin、限流、JWT 撤銷、第三方錯誤、內容路徑與 webhook 邊界，未重現新的可利用原始碼漏洞。`pnpm audit --prod` 原有 2 critical、6 high、4 moderate、2 low 個依賴告警，其中 Next.js 16.3.8 受已公告問題影響；告警數並非本站可利用漏洞數。

已將 Next.js、@next/mdx、eslint-config-next、@next/bundle-analyzer 升至 16.4.5，zod 升至 4.6.7；用限於父套件的 pnpm override 將 @vercel/blob 的 undici 升至 6.29.1、ajv 的 fast-uri 升至 3.1.9、@vercel/cli-config 的 zod 升至 4.6.7。同步更新鎖定檔。這涵蓋 Next.js 圖片最佳化與 use cache 公告的修補版本；沒有用忽略清單壓掉正式執行告警。

驗收：`pnpm audit --prod` 0 告警；完整 `pnpm audit` 剩 1 個 moderate，為 ESLint／TypeScript 開發工具鏈的 minimatch 10.2.6 globparts DoS 公告，修補版 11.0.1 屬跨 major，尚未強制覆寫工具鏈。`pnpm test` 303 通過、0 失敗、23 項因未提供隔離資料庫連線而略過。使用只含已提交 main 與本次修補的暫存目錄，在既有本機隔離 QA PostgreSQL 進行 production build 通過；lint 0 errors、14 個既有 warnings。原工作區同期有未提交帳務草稿，當中 `src/lib/billing/commerce.ts` 型別錯誤及 `src/components/admin/CommerceSettings.tsx` lint 錯誤，使原工作區 build／lint 不能通過；那些檔案不屬本次提交。

本次沒有修改資料庫結構或既有資料，也沒有手動部署；未做新的全站動態滲透測試。前端應顯示安全的完整操作錯誤與 requestId；第三方原始例外若含 token、連線字串或個資，仍不可直接顯示。

## 2026-11-08：市場報告、預約與 NOVA 公開頁更新

- 新增首頁 `#report` 與中英文 `/taiwan-market-report` 共用報告表單；兩份 Q4 2026 PDF 原檔保留，報告語言可選，電子報預設不勾選。PDF 為公開免費資料，不是登入或付費下載牆。
- 新增 MarketReportRequest／MarketReportDelivery，`POST /api/reports/requests` 驗證固定報告、國家／產業、UUID 與輸入；真實公司與 website 防機器人欄位分開。管理員名單透過 `/api/admin/reports/requests` 分頁查詢。
- `REPORT_EMAIL_ENABLED=true` 且既有 Resend 設定完整才接受寄送。報告附件與 Vivian 通知獨立 outbox，立即嘗試並由既有會員通知 cron 每 15 分鐘補寄；租約／固定冪等鍵，最多三次、24 小時停止，accepted 不代表 delivered。報告只寄所選語言，Vivian 通知寄至 vivian.lee@roll-grp.com。
- 明確勾選才接入現有電子報確認／退訂；訂閱失敗不回滾報告。公開網站預約統一 Calendly；NOVA 案例素材移除展示、團隊重新排序、價格卡共用對齊軌道；原聯絡 API／候補用途、會員權益與計費資料保留。
- Schema 只新增兩表；上線前審核差異、隔離 DB 測試及指定信箱驗收，不使用 reset 或 accept-data-loss。實作與驗收結果持續補記於此。

- 報告版面採原封面與三項附期間數據；英文／繁中分享頁及首頁共用 ReportSection。後台聯絡訊息以 `?tab=reports` 顯示報告名單、兩封信狀態及訂閱結果；原聯絡名單與操作保留。公司與 Email 驗證失敗會保留輸入；訂閱失敗可只重試訂閱。

- 公開頁尾以 Calendly 取代聯絡表單並保留 `#contact`、Email／地址與社群；所有公開預約入口共用固定 URL 及中英文標籤。NOVA 撤下案例展示但不刪原素材，團隊依本次名單排序、專屬職稱不覆寫 About 原資料；Eric 暫無照片，近期新增的 pilot／社群活動資訊保留。Pricing 使用七列 subgrid，動態價格／優惠介面不變。

- 新版案例與團隊回歸測試核對案例照片／展示不再輸出、Vivian → Eric → Vincent → Iris、指定職稱與 Calendly。同步保留近期其他提交的 pilot／11 月活動及社群區。

- 新增隔離報告測試：個人 Email／公司與防機器人欄位、固定附件語言、PDF 雜湊不變、並行冪等、寫入回滾、兩收件者獨立重試、24 小時／三次限制、訂閱失敗不影響報告與後台權限。每個會員通知排程階段依剩餘時間分配報告預算，避免新工作把既有通知擠出函式上限。

- 後台訂閱顯示區分已在訂閱與新確認信排送，避免對既有訂閱者誤提示重新確認；報告寄信失敗資訊僅存安全狀態，不回傳供應商原始憑證／錯誤本文。

- 新增報告測試的附件型別核對，確保只有報告信帶 PDF、內部通知不帶附件；既有寄件地址僅改顯示名稱，未更換金鑰或擴大寄件網域。

- 表單明示由 Roll On 團隊處理申請、訂閱選填；原檔雜湊測試只讀版本庫 PDF，不依賴開發者 Downloads 路徑，其他環境可重跑。

- 桌面實際畫面檢查發現獨立報告頁需套用官網字型與 CSS 變數容器，已補齊酒紅導覽及品牌外框，避免共享導覽在獨立頁失去間距。

- 實際裝置驗收找到瀏覽器預設字級 20px 會讓 Tailwind rem 斷點延後，768px 仍只顯示一欄。價格卡斷點改用明確 640px／1280px：390px 單欄、768px 兩欄、1440px 四欄，同時維持字級放大與內容自然增高。

- 申請完成頁提供所選語言 PDF 備援下載；寄送 pending／accepted／failed 分開呈現，補寄停止時明示，不誤稱仍會補寄，安全錯誤完整顯示。

- 英文長版預約文案會使 ROLL ON 按鈕換行；已移除價格卡按鈕的 auto 上邊距，改為填滿共用列，讓不同文案長度的按鈕頂部與底部都對齊。

- 「只重試訂閱」沿用原報告請求與識別碼，讓後台訂閱狀態同步更新；已接受的兩封信不重寄，不產生第二筆申請。

- 次要公開 CTA 容器允許長版中英文預約文字換行，箭頭按鈕保留至少 44px，不以縮小字體或裁切文字處理。

驗收進度：隔離 PostgreSQL 全套 `pnpm test` 542/542、0 skip；`pnpm lint` 0 errors／14 個既有 warnings；`pnpm build` 通過。實測報告中英文、503 保留輸入與鍵盤送出、390px 無水平溢位、768px 價格兩欄／1440px 四欄，價格及按鈕共用列對齊；英文長按鈕同高。正式 schema 與差異逐項比對後交易套用，僅新增兩表／索引／外鍵，會員前後均 23 筆。Vercel Production 已設定 `REPORT_EMAIL_ENABLED=true`，待此提交部署生效後驗收實寄；Resend 金鑰及既有會員偏好未修改。Next.js 開發工具自動將 AGENTS 規則標題改為二級，保留產生內容。

- 正式已提交並部署 `0c336e7`（READY），中英文報告與兩封內部通知皆由 Resend 接受、各嘗試一次，附件語言正確；只有英文測試勾選電子報，確認信目前等待既有排程。後台結果讀取同步核對實際訂閱／退訂狀態，避免確認後仍停留在申請時的 queued 快照。Resend 與管理員畫面需使用者重新登入才可核對，尚不宣稱 Delivered。

- 補測後台實際訂閱狀態：確認／退訂後即時反映，同時保留原申請「曾勾選」紀錄，不改寫同意歷史。

- 補測實際表單控制流程：503 時表單不卸載、重試沿用 UUID，訂閱失敗後只重試原申請且保留真實公司欄位，不重建名單或改報告語言。

最終驗收更新：全套隔離測試 544/544、0 skip；報告專項 10/10，型別檢查通過。正式兩筆 QA 申請共四封信 accepted／attempts=1，兩份公開 PDF 下載雜湊與原檔相同；匿名後台 API=401、缺 Origin 提交=403。既有排程已接受測試訂閱確認信，實際確認 POST 變為 active；GET 退訂仍維持 active，確認 POST 後為 unsubscribed，測試地址不會留在每週寄送名單。此地址事前沒有電子報紀錄，沒有覆寫既有訂閱選擇。使用者登入後，已實際驗收正式後台報告分頁：兩筆申請、報告與內部通知各自的 accepted 狀態及「已退訂」均正確顯示。

2026-11-08 已在使用者登入的 Resend 寄送清單逐筆核對指定測試信箱 vivian.lee@roll-grp.com，五封均顯示 Delivered：[英文報告](https://resend.com/emails/01a1bb7a-1e83-72b4-b913-bfbd4d6987a3)、[繁中報告](https://resend.com/emails/01a1bb7a-68ba-767b-92ba-a653e48e5a9c)、[英文申請內部通知](https://resend.com/emails/01a1bb7a-1b23-78ca-87a8-76257fc74e6e)、[繁中申請內部通知](https://resend.com/emails/01a1bb7a-650b-745e-ba07-8b42486c6ea4)、[訂閱確認信](https://resend.com/emails/01a1bb83-78e3-7e81-a31a-e424c3a6d556)。僅讀取既有紀錄，沒有重寄；Delivered 代表收件郵件伺服器已接受，未檢查真人信箱分類或閱讀狀態。

## 2026-11-14：清理證據畫面的灰色說明

- 移除首頁與公司檔案共用證據元件的 9 處輔助文字：驗證框架小標、先驗證再建置標語、本週證據小標、假設連結說明、階段／里程碑規則、每週有效對話與匿名同儕平均列，以及對話佐證連結說明；有無目前假設及同儕樣本的分支皆同步清理，中英文一致。
- 保留階段名稱、統計名稱與數字、表單、重新核對／查看佐證按鈕及完整錯誤訊息；首頁統計名稱改為深色，收掉刪除小標後的標題留白。只改前端呈現，不變更 API 或資料庫。
- 驗證：變更元件 ESLint 通過；20 種實際元件 HTML 渲染情境涵蓋中英文、首頁／完整頁、是否選假設、是否有匿名平均與載入狀態，確認被刪文字消失且統計名稱／數值、控制項及完整錯誤保留。相關既有測試 13 項通過、1 項隔離資料庫測試因未設定測試環境略過；未執行登入後的瀏覽器驗收。
## 2026-11-14：UX 精簡與商機載入修正

本批依 UX 回饋調整首頁、公司檔案、今日任務及商機媒合，中英文同步；保留會員、方案、原步驟與完成紀錄，不新增資料表或遷移。導師入口集中圓桌分頁；核心表單展開、次要工具最多一層。身分複選與投資人權限另批處理。

首頁保留目前任務、本週證據與實際推薦；尚未選定假設時提供確認目標客戶入口。公司檔案直接顯示已儲存目標客戶、獨立假設與三個引導問題，移除重複階段圖。獎勵摘要使用現行設定，不變更原有贈額或權益。

今日任務以單頁表單、方法、關鍵發現、實際公司交付及底部行動地圖排列。新增表單預設留白；已儲存對話用精簡卡片選取編輯。只有伺服器確認儲存成功才返回空白表單，失敗／409／回應遺失保留輸入與原紀錄 ID；比較最新版本後重送不新增重複紀錄，儲存不自動完成任務。完成按鈕旁顯示真實缺項與未儲存修改。其他三種模板、舊計畫原門檻、成果與完成紀錄保留。

搜尋以「尋找 5 家公司」開啟對話框；開啟不送單、不扣點，關閉保留草稿並返回焦點。舊計畫合併重複搜尋，仍可將公司帶入原跟進／付款表單。國家／需求篩選在手機併為一列，會員與圓桌移除產業篩選控件，保留產業資料與推薦用途。導師入口集中圓桌分頁，首頁僅留小連結，深連結仍聚焦標題。語音、逐字稿與 AI 工具合為一層；收合或切換逐題模式時保留草稿、結果與重試識別碼，只停止收音。

商機權益、名單與首頁推薦讀取最多等待 20 秒，明確呈現錯誤／空資料／無權限與重試；切頁同時取消首次讀取與手動重試，忽略過期回應。HTTP、錯誤碼與追蹤碼保留；未收到 HTTP 回應的本機逾時不捏造狀態碼。已重現無回應、無效成功格式、503 與晚到回應的失敗路徑；原錄影缺少請求追蹤資料，因此未斷言其唯一供應商或正式後端根因。一般 AI、付款及公司搜尋不套用此逾時。

Email 偏好集中「帳號與方案 → 通知」，保留原同意、時區與版本比較；訊息與通知收件匣改提供設定連結。Token 餘額集中頁首，操作按鈕縮短，操作前仍顯示後台現行費率，詳細預扣／退款／分享規則可用鍵盤開啟。費率設定回歸在隔離資料庫改為交流 9／搜尋 25 Token，確認顯示、預扣及版本均跟隨設定，再由驗收清理還原；正式方案、費率與現金加購開關未變更。

驗收：隔離 PostgreSQL 完整 `pnpm test` **573 通過、0 失敗、0 略過**；lint **0 錯誤、14 個既有警告**，TypeScript 與正式 build 通過。12 組瀏覽器情境共 **1,132 項檢查通過**：UX 81、起步與權限 106、16 步／四模板 232、舊計畫 249、逐題引導 17、試用 67、付款證據 47、導師 65、圓桌 91、Token 62、通知／語音／報告 81、動態費率 34。各組 10 個合成帳號均已清理；無正式會員登入、正式資料寫入或真實 AI／付款／寄信／Omrade 送單。

中英文四頁及通知設定於 **390／768／1440px** 核對主要操作、焦點、44px 操作區與無水平溢位。四頁中英手機／桌面共 **16 張更新截圖**：[總覽](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-ux-release-20261114-final/index.html)、[下載 ZIP](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-ux-release-20261114-final/NOVA-UX-16-screenshots.zip)。ZIP 內含尺寸與 SHA-256 清單；手機採瀏覽器模擬，語音採瀏覽器事件模擬，不宣稱實機麥克風驗收。

發布直接推送 `main`，以正式網域 alias、Vercel Git SHA 與遠端 main 比對，間隔至少 15 秒核對兩次，並確認沒有較舊提交的待完成部署。正式環境僅做匿名入口、轉址、權限與 TLS 健康檢查；[發布核對結果](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-ux-production-20261114/result.json) 記錄實際提交與部署。身分複選、投資人認證規則仍另批；不建立示意會員、場次、影片或活動。


## 2026-11-14：跨頁清理 NOVA 客戶端輔助文案

- 逐一掃描會員後台 127 個頁面與元件，清理頁首／卡片／彈窗／表單中重複的流程介紹、資料沿用與完成規則、統計解釋、裝飾小標及宣傳句；涵蓋今日任務、個人化計畫、訪談、ICP、行動地圖、銷售流程、首頁、商機媒合、圓桌／導師申請、提醒及推薦。中英文同步，直接移除文字元素。
- 本批刪除 41 處說明、縮短 10 處含必要資訊的文案。保留實際資料、統計／日期／時區、必要填寫限制、前置條件、空白／載入／錯誤狀態、費用與扣額、隱私／分享及不可逆操作提醒；欄位規則改放在對應標籤或 placeholder，刪掉 Metrics 卡片未再使用的 hint 欄位。
- 沒有使用全域 CSS 隱藏灰字；沒有變更 API 或資料庫，工作區其他功能修改保留。
- 後續會員介面沿用此規則：不新增固定的流程／資料保留規則小字；必要條件放在對應欄位標籤、操作名稱或實際狀態中。
- 驗證：修改前後快照及預定提交的 33 個元件均通過 ESLint（零錯誤、8 個既有警告）；逐一核對按鈕、輸入、連結、進度及完整錯誤／狀態節點，只有解鎖門檻 placeholder 依本批規則簡化。工作區全套測試（含其他未提交改版）322 通過、26 略過、4 失敗；其中三項在套回本批修改前的元件後仍同樣失敗（既有測試文案與目前元件不符、測試沙箱缺 AbortController），另有 SEO 測試缺本機 SWC 原生依賴。未宣稱全套通過，未執行登入後逐頁瀏覽器驗收。


## 2026-11-14：今日任務十六步畫面與成果承接

依《NOVA_今日任務_每一步完整畫面_給Eric (1).pdf》（與前版內容相同）補齊既有四種模板，保留「優先行動 → 表單／方法 → 結果 → 適用公司名單 → 行動地圖」。新計畫維持五個里程碑、十六步；舊計畫只沿用版型，不轉換步驟、門檻或完成紀錄。手機單欄、桌面雙欄，核心表單展開、次要輸入最多一層；方法文字直接顯示，只有既有真實教學連結才顯示影片入口。

| 步驟 | 欄位與方法核對 | 結果、完成判定與下一步承接 |
| --- | --- | --- |
| 01-1 客戶對話 | 單頁對象／日期／關係／符合度／目前做法／痛點／意願，選填工具一層 | 精簡紀錄預設三筆，可查看全部；來源與佐證數直接呈現，十位有效不同對象由伺服器判定；保存後清空新增表單，不自動完成 |
| 01-2 一句話定位 | 四欄、預覽、原文編輯及受訪者選擇 | 完整確認訊息與專屬連結由會員自行傳送；產生或複製不表示寄出，五個有效回覆才通過，定位改變使舊連結失效 |
| 01-3 評分標準 | 四至六項條件、權重、佐證及確認狀態 | 權重合計一百；不足三份佐證為觀察、不計分；確認條件承接到分級 |
| 01-4 客戶分級 | 精簡分級表、單筆編輯及手動調整理由 | 所有對象已分級且 A 級至少三位；不足時本步補訪，每輪三位不同的有效對象才加入分級，可再開下一輪 |
| 02-1 付費試點 | A 級名單、直接展開單筆提案、聯絡狀態表 | 保留價格／範圍／期間與實際日期／管道，三位 A 級實際寄出才通過；寄送動作由會員執行 |
| 02-2 付款證明 | 上傳與審核狀態、先前提案跟進集中呈現 | 儲存紀錄與審核通過分開；至少一份對應提案的有效付款或付費合約，保留管理員審核 |
| 02-3 定價條件 | 價格、範圍、條件逐項確認 | 顯示既存提案與附加跟進回饋來源，確認三項後承接開發 |
| 03-1 四週開發 | 每週進度／缺額／有效對話，聯絡表分頁、單筆編輯 | 使用同一伺服器篩選規則，每週二十家、連續四週、十二次有效對話；同公司不重複計算 |
| 03-2 管道比較 | 回覆／對話／成交率排序表，勾選保留管道 | 比率從實際紀錄計算，確認兩個管道，承接手冊 |
| 03-3 開發手冊 | 四章完成狀態、選定一章編輯 | 四章核對、預覽與列印 PDF；歷史完成章節仍可切換閱讀 |
| 04-1 付費客戶 | 客戶聯絡表、付款證明與審核狀態 | 五家不同公司有效付款，合約不代替付款；原始證據仍私有 |
| 04-2 使用回顧 | 選擇已付款客戶，直接填留下原因／缺口／推薦對象 | 五家已付款公司回顧及精簡紀錄，承接客戶指標 |
| 04-3 客戶指標 | 幣別、到期客戶、實際現金行銷成本 | 顯示分子／分母；計畫搜尋 Token 淨結算與預扣分列，退款扣回；未記錄工時與歷史無歸屬用量不當零或換算現金 |
| 05-1 季度目標 | 季度目標、轉換假設與每週活動 | 確認反推值，完成時建立十三週待辦；重送不重複建立 |
| 05-2 第二市場 | 市場、公司對話、付款證據分區 | 不同市場十家公司對話及本步開啟後的有效付款，直接顯示缺項 |
| 05-3 驗證報告 | 四章狀態、單章編輯、預覽及 PDF | 完成後保留成果入口、可建立或撤銷分享；公開報告不帶原始對話與付款附件 |

資料與介面：補訪只新增既有工作區 JSON 的選填 `supplements`，跟進附加至 `taskFinding.followups`；沒有資料表／遷移。補訪與跟進沿用本人計畫、版本檢查與重送身分，完成補訪不可覆寫、原定位回覆／評分條件／完成快照保留。提醒掃描同一進行中有效計畫先前未回覆的提案，發信前再次核對回覆及付款／合約，保留偏好與去重。有尚未回覆的先前聯絡時，管道比較、文件與其他目前步驟也保留精簡跟進入口，避免收到提醒後無處更新。新搜尋的選填 `planId` 由伺服器核對本人有效計畫，再存進既有 Token 預扣 metadata；舊呼叫相容，不追補無法歸屬的歷史記錄，不調整費率、方案、AI 次數或積分。

驗收：隔離 PostgreSQL `roll_rewards_qa_guided_20261109_a1` 完整 `pnpm test` **577 通過、0 失敗、0 略過**；TypeScript、正式 build 通過，lint **0 錯誤、14 個既有警告**。九組瀏覽器情境共 **1,451 項通過**：十六步逐頁 539、新流程 252、舊計畫 249、UX 81、付款證據 47、Token 62、通知／語音／報告 81、動態費率 34、起步及權限 106。每組建立的十個合成會員均已清理；沒有正式會員資料寫入、正式收費、真實寄信或供應商公司搜尋送單。

覆蓋補訪重送、部分補訪不入分級、重複對象、完成補訪不可改寫、跨會員隔離、原完成快照保留、跨步驟提醒去重、跟進草稿重載／503 重試、版本衝突、定位失效、付款審核、報告分享／撤銷、十三週重送與 Token 淨結算／預扣／退款；比較與文件步驟仍可更新先前待回覆提案。新舊計畫、試用／付費／到期、受阻／全部完成由隔離情境驗證，全部完成後仍可開啟報告及 PDF，不再提供儲存／重複完成。

中英文十六步於 **390／768／1440px** 核對單一主標題、無水平溢位、44px 操作區與行動地圖鍵盤焦點；逐頁檢查瀏覽不改寫原紀錄。手機／桌面共 **64 張截圖**：[互動索引](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-task16-20261114-final/index.html)、[下載 ZIP](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-task16-64-screenshots-20261114.zip)、[驗收摘要](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-task16-20261114-final/validation.json)。ZIP 含原圖、索引及尺寸／SHA-256 清單。截圖等待延後載入的公司搜尋與名單資料就緒，不以 Loading 中間態作交付。連續自動重載曾觸發既有 HTTP 429；驗收調整拍攝間隔，正式限流不變。圖中的公司、金額、日期均為隔離驗收資料，不代表正式會員；保留實際欄位與門檻，因此不是把 PDF 示意內容逐字複製到正式站。

發布採直接提交及推送 `main`，以正式網域 alias、部署 Git SHA 與遠端 main 核對兩次（至少間隔十五秒），並確認沒有其他待完成部署覆蓋本版；[正式部署核對結果](/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-task16-production-20261114/result.json) 記錄實際提交、匿名入口／轉址／權限／TLS 檢查。無資料表或遷移。

限制沿用：不代寄定位確認、不新增付費語音或 LINE、不將 Token 換算現金。實機麥克風依先前決定免測；舊資料未保存的工時與計畫用量不能精確還原。新補訪沿用既有最多 250 位來源的工作區容量（最多 80 輪，每輪 3 位），每步跟進最多 2,000 筆附加紀錄，達上限顯示錯誤並保留既有成果。

回退程式時，須保留對新增 `supplements`／`followups` 欄位的讀取支援；舊版嚴格解析器不識別補訪欄位，不能刪除已保存資料來配合回退。

## 2026-11-14：移除計畫頁首目標與完成步數摘要

- 移除 16 步任務頁、舊版計畫頁的「目標／期限」及「已完成步數」兩行摘要；行動地圖的重複完成步數／期限摘要同步移除，中英文一致。
- 保留進度條、修改目標與日期的入口、任務／里程碑內容及原始資料；歷史計畫的唯讀狀態改為獨立提示，刪除空白容器並將剩餘操作靠右。
- 同步調整既有版面測試與瀏覽器驗收腳本，改核對摘要消失、原始進度值及里程碑仍保留；沒有 API、資料庫或方案變更。
- 驗證：16 種中英文頁首實際 HTML 渲染涵蓋新版／舊版、歷史／目前計畫、零／全部完成，確認目標／期限及完成步數摘要消失，進度與修改入口保留。

## 2026-11-14：精簡選填標示與統一箭頭位置

- 十六步表單的「其他資料與輸入工具」標題統一為「Other details and input tools (optional)／其他資料與輸入工具（選填）」，一般表單補充區內不再逐欄重複標示 optional；逐題模式的獨立選填欄位仍保留必要標示。
- 全站一般單行 select 統一箭頭與右側預留空間，長選項不擠壓箭頭，保留 multiple／多列選單的原生呈現與高對比模式。一般 summary 統一右側展開箭頭、開啟時轉向，保留原生鍵盤操作。
- 已有自訂圖示的行動地圖、Token 帳本、任務列、個人化計畫與 FAQ 使用單一圖示；修正箭頭縮排／縮放，避免重複標記及貼邊。
- 驗證：全站靜態掃描 69 個 select、95 個 summary；使用正式共用 CSS 的獨立控制項頁，在 Chromium／WebKit 的 390、768、1440px 與 Chromium 高對比模式共 7 組檢查通過，含長字串、RTL、停用、多選／多列、鍵盤開關及點擊箭頭。已檢視手機截圖；4 組中英文完整／逐題表單實際渲染確認選填標示與資料保留。
- 相關既有測試 14 項通過、1 項隔離資料庫測試因未設定測試環境略過；範圍 ESLint 零錯誤、2 個既有警告，CSS 編譯與驗收腳本語法檢查通過。未執行全站逐頁登入及完整資料庫／瀏覽器回歸腳本。


## 2026-11-14：公司檔案空欄位新增入口

公司名稱、產品簡介、產業、公司階段、規模、網站與國家未填寫時，改顯示「新增＋／Add +」，可原地展開輸入、儲存或取消。下拉選項與雙語沿用既有設定，僅 PATCH 本次欄位，不送出其他空值；保存成功才顯示結果並更新摘要，失敗保留輸入並完整呈現 HTTP／安全錯誤／代碼／追蹤碼。取消保留本頁草稿並返回新增按鈕焦點，沒有新增資料表或調整方案／任務。

驗收：新增元件的中英互動測試通過；隔離 PostgreSQL 實際登入後於中英 390／768／1440px 共 55 項瀏覽器檢查通過，涵蓋七欄新增、單欄 PATCH、503 完整錯誤與輸入保留、取消焦點、重新整理持久化及其他資料不變。十個合成帳號已清理。TypeScript、範圍 ESLint 與正式 build 通過；未執行本批以外的完整功能回歸。截圖及驗收結果：`/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-profile-add-20261114/`。保留工作區其他尚未提交的修改，本次只提交公司檔案新增入口與對應測試／README 段落。


## 2026-11-14：移除公司檔案與首頁重複區塊

依四張截圖移除公司檔案的「已儲存目標客戶」整張卡片、「依目前假設進入今日任務」及固定「重新核對」按鈕；首頁五階段的編號／名稱／狀態整列移除，保留目前階段摘要。本次也移除證據面板與任務 AI 草稿工具的 Uses 1 AI request 及對應繁中文字串。保留假設表單、證據整理、錯誤重試與原有額度判定，沒有刪除已儲存資料或變更後端 API／資料庫。調整既有瀏覽器核對，改驗證畫面移除且核心表單仍可用。

驗收：21 項相關測試通過；隔離資料庫的 UX 85 項與證據／報告／語音 81 項瀏覽器檢查，共 166 項全部通過，兩組共 20 個合成帳號均已清理。中英文 390／768／1440px 確認區塊已移除、表單仍可填寫且無水平溢位；TypeScript、範圍 ESLint、正式 build 與 diff 檢查通過。結果與更新截圖存於 `nova-profile-cleanup-ux-20261114`、`nova-profile-cleanup-pdf-20261114`（位於既有本機驗收輸出目錄）。本批未重跑整站完整測試；沒有正式資料寫入。


## 2026-11-14：任務介面與全站共用控制項精簡

移除新版任務頁重複的五階段／16 步展開清單、完成標準說明（含首頁新版今日任務卡的同段重複文字）、計畫歷史／回到目前計畫入口，以及行動地圖的新計畫按鈕；舊版任務頁與目標編輯視窗的計畫歷史入口也移除。保留五個里程碑的名稱、日期和進度，總覽直接顯示，包含 04／05，不改寫或補造歷史資料。新增「上一步」，沿用完成步驟的唯讀檢視與目前步驟的草稿恢復，不撤銷完成紀錄或解鎖後續任務。公司搜尋移除月份配額列及預扣費用短說明，完整計費／退款規則、送出檢查及完整錯誤仍保留。

全站國家欄位統一單一原生選單，移除額外搜尋輸入；無法辨識的既有值顯示選國家提示，保留原資料直到使用者明確重選。新舊任務沒有可呈現的關鍵發現時不顯示空區塊，讀取錯誤與重試仍顯示。移除自訂紅點／外圈游標及隱藏系統游標的 CSS，恢復系統箭頭、連結與文字輸入游標。僅介面調整，不涉及 API、資料庫、積分或完成門檻。切換步驟前若草稿暫存失敗，留在原步驟並完整顯示錯誤，避免遺失未儲存輸入。

驗收：31 項相關測試通過，1 項需隔離 PostgreSQL 的既有整合測試未執行。Chromium／WebKit × 中英文 × 390／768／1440px 共 12 組實際元件與共用 CSS 的瀏覽器檢查通過，涵蓋上一步鍵盤操作、完成成果唯讀、草稿返回恢復、暫存拒絕時不切換、五個里程碑日期、單一國家選單、未知值不自動覆寫、配額／短說明移除、費用規則可展開、同意與送出檢查、系統游標及無水平溢位。元件瀏覽器資料由測試替身提供，未登入正式會員；沒有執行實際下單或完整資料庫流程。TypeScript、正式 build、範圍 ESLint（零錯誤、2 個既有 warnings）與 script 語法檢查通過。


## 2026-11-14：精簡通知設定與站內訊息接收

通知設定縮為「接受站內訊息與交流邀請」及短版 Email 選項，匿名統計同意／時區移至單層進階設定；頁首新增通知鈴鐺，使用本人通知記錄的真實未讀數，點擊進入收件匣，標為已讀後更新。背景分頁停止輪詢並取消讀取，錯誤完整顯示且可重試。中英文同步，操作區至少 44px。

接收偏好存於既有證據工作區 JSON 的選填 `acceptMessages`：舊會員缺欄位維持接受，舊客戶端未帶欄位時保留已儲存選擇。伺服器在新增邀請、接受待處理邀請及送出訊息前檢查接收者，與設定儲存共用會員列鎖；關閉時不新增預扣、不結算被阻擋的接受，也不寫入新訊息。既有紀錄、讀取、拒絕、撤回與原退款規則保留；既有成功送單的重送只回傳原結果，不重複交付。站內接收與 Email 提醒各自獨立，沒有新增通知服務、資料表或遷移。

驗收：以主分支與本批差異建立隔離快照，完整 `pnpm test` **590 通過、0 失敗、0 略過**；後續主分支訪客分頁差異再跑相關 10 項測試通過。TypeScript、範圍 ESLint 與正式 build 通過。UX 125、證據／報告／語音 83，以及最新整合版本通知專項 45 項瀏覽器檢查通過；中英 390／768／1440px 無水平溢位，驗證關閉／開啟、真實訊息與邀請阻擋、Token 不預扣、失敗保留、重新整理、未讀更新、錯誤重試及時區保存，每組十個合成帳號均清理。曾因共用測試會員高頻讀取觸發 429，改用獨立驗收會員，正式限流未修改。工作區其他進行中修改保留、未混入本批提交。沒有正式會員資料寫入、真實寄信或供應商送單。

截圖及驗收結果位於 `/Users/eric/.codex/visualizations/2026/11/05/01a1a9ee-d85e-7252-a844-f6e02e974427/nova-notifications-final-20261114/`，包含中英文三種尺寸的通知設定截圖與 `result.json`；正式部署核對另記於 `nova-notifications-production-20261114/result.json`。回退程式必須保留接收偏好欄位解析與伺服器阻擋，不能用忽略已停用選擇的舊版覆蓋。

## Business matching 誰看過我（2026-11-14）

新增「誰看過我」分頁（`?tab=visitors`），直接顯示本週自願公開身份的訪客、最近瀏覽時間及公開卡片連結，沿用既有分頁與封鎖／撤回同意檢查。補齊其他會員訪客數與零人／載入狀態，避免只有導師、買家或合作夥伴來訪時整區消失；提供重新整理與瀏覽身份設定。原有可見停留兩秒、每會員每週去重、排除本人與預取的記錄方式保留。歷史匿名瀏覽不揭露身份，未公開卡片的訪客只計入匿名統計。這次沒有正式資料庫結構或套件變更，不修改既有會員資料。

驗收：50／50 項相關測試通過、零略過，含真實隔離 PostgreSQL 的同意／撤回、封鎖排除及週去重；TypeScript、範圍 ESLint 與正式 build 通過。Chromium 真實隔離帳號 13 項檢查全過，涵蓋匿名記錄、同意後實際重訪、撤回身份、本人排除、匿名 API 拒絕、完整錯誤與重試，以及中英文 390／768／1440px 的公開卡片連結、時間、五分頁及無水平溢位。兩個合成帳號已清理。初次擴大測試因隔離庫缺少既有表失敗，核對純新增 SQL 補齊後重跑全過，未更改正式資料。截圖與結果保存於既有視覺輸出目錄的 business-viewers；未執行正式會員寫入或全站回歸。


## 2026-11-14：交流與圓桌介面說明精簡

會員清單移除搜尋會員／國家／需求整排控制項及其本機篩選狀態，保留角色切換、分頁、載入與完整錯誤／重試。圓桌移除語言篩選、場次名額更新按鈕、自動配組入口及獨立瀏覽器時區列，「篩選步驟」縮為「任務／Task」。空場次只顯示沒有符合場次，不再建議調整篩選。實際會議語言、時間與主持資格判定保留；回到分頁時沿用既有讀取核對最新場次與名額，隱藏分頁、停用面板及送出中不刷新，已有錯誤不自動清除，仍可明確重試。

導師申請移除頁首介紹及審核／隱私補充長文，佐證網址、專業經驗、專業簡介改用短標籤，必填、字數、網址、安全同意、409 比較及完整錯誤維持原驗證。會員端導師標題、卡片與狀態不再使用 certified 字樣，不改動認證資料或主持權限。移除卡片顯示與瀏覽身份開關旁指定的兩段長說明，保留隱藏卡片／具名瀏覽開關、既有隱私預設與權限。中英文同步，不新增套件、不變更資料庫或 API。驗收：23 項相關測試通過，2 項既有隔離資料庫整合測試未執行。自動更新回歸涵蓋停用、隱藏頁面、回到頁面及離開後移除監聽。Chromium／WebKit × 中英文 × 390／768／1440px 共 12 組實際元件瀏覽器檢查通過，驗證指定文字與控制項消失、任務與角色篩選仍可用、不同語言場次皆可看見、未核准主持場次不開放、導師表單原驗證／同意與輸入保留、自動讀取在送出中與出錯後不介入、錯誤可明確重試，以及隱藏卡片／具名瀏覽開關仍送出原操作。TypeScript、範圍 ESLint 與 script 語法檢查通過。瀏覽器使用資料替身，未送出正式申請或寫入正式資料庫。


## 任務操作區詳細說明移除（2026-11-14）

依兩張截圖移除共用任務操作區的「顯示更多／收起」與其內重複的預期成果、預估時間、為何現在做、階段適合度及前置任務說明；右側方法指引不再重複呈現原因段落。保留解鎖條件設定、編輯／刪除、前往任務、完成檢查、表單、學習資源與完整錯誤；頁首完成標準及實際前置條件鎖定照常。只調整顯示，不改寫既有任務或資料庫。驗收：10／10 項相關測試通過，中英文版面核對詳細與原因文字消失、編輯／刪除與完成檢查保留、任務資料不變；TypeScript、範圍 ESLint 及 diff 檢查通過。本批未執行登入後瀏覽器實測或全站回歸。


## 圓桌相關任務步驟精簡（2026-11-14）

圓桌建立／編輯表單的 16 個完整任務選項改為原生收合區，預設只顯示「相關步驟」、已選編號與「選擇步驟」入口；展開後保留全部名稱與複選。沿用原草稿、已選值、提交格式與驗證，不修改資料庫或其他欄位。中英文同步，未新增套件。驗收：18／18 項既有圓桌測試通過（含隔離 PostgreSQL 流程）、零略過；TypeScript、範圍 ESLint 與 diff 檢查通過。本批未執行登入後瀏覽器實測或全站回歸。


## 圓桌步驟短名稱（2026-11-14）

相關步驟的收合摘要與展開選項統一顯示「編號＋短名稱」，例如「01-1 客戶訪談」「02-2 付款證據」，不再只顯示編號或整句任務說明。16 個步驟皆提供中英文短名稱；只調整圓桌表單標籤，主流程的完整任務、既有步驟 ID、勾選、草稿與提交資料保留。未新增套件或變更資料庫。驗收：21／21 項圓桌測試通過、零略過（含隔離 PostgreSQL）。新增表單渲染與提交檢查，核對摘要與 16 個選項的中英文短名稱、選取狀態及原 ID 提交不變；TypeScript、範圍 ESLint 與 diff 檢查通過。本批未執行登入後瀏覽器實測或全站回歸。


## 2026-11-14：時區自動帶入與精簡隱私文案

首次通知設定自動帶入本機時區；既有設定保留，提供原生可搜尋時區清單，並把「使用本機」放在輸入欄旁。無效時區顯示錯誤且不可儲存。移除匿名統計勾選與指定的公開卡片／照片／瀏覽身份長段說明，分享與照片權限、上傳限制、原有偏好資料保持原規則。國家欄位核對為單一原生選單，不再有分離搜尋框或 Existing value 提示；未知舊值不作新選項自動儲存，既有資料保留。

驗收：隔離資料庫的繁中／英文瀏覽器檢查 63 項通過，涵蓋首次本機時區、已存時區保留、改選儲存與重載、無效值阻擋、503 錯誤完整呈現與重試、國家修正及原公司資料保留；390／768／1440px 核對無水平溢位，時區欄與本機按鈕同行且至少 44px。3 項相關元件測試、範圍 ESLint、TypeScript、正式 build 通過。合成測試會員 10 位全部清除；未改正式會員資料、不新增遷移，未重跑全套非相關測試或實際寄信。截圖與結果：`nova-timezone-copy-20261114`（本機驗收產物目錄）。

## 全站 16 步驟名稱統一（2026-11-14）

將圓桌的中英文短名稱與舊名稱對應合併到共用常數，步驟目錄沿用同一份資料；任務頁、工作流程、行動地圖、首頁、建立計畫、圓桌與篩選、前置任務及報告預設標題共用同一套名稱。已存新版計畫的舊長名稱於讀取／顯示時對應短名，不執行資料回填；已快取的翻譯不得恢復長名。原步驟 ID、排序、完成條件、操作指引與證據保留，自訂任務名稱不強行截斷。圓桌場次詳情也補上短名稱，無法辨識的歷史步驟保留原編號；同步調整瀏覽器腳本的固定名稱定位；驗收：85／85 項相關測試通過、零略過，含隔離 PostgreSQL 的完整步驟流程、報告及圓桌；涵蓋中英文全 16 步、舊長名、翻譯快取優先順序、前置任務與引用、指標保留及自訂名稱。TypeScript、範圍 ESLint、正式 build 與腳本語法檢查通過。Chromium 隔離帳號 23 項實測通過：首頁／任務／圓桌於中英文 390／768／1440px 均使用短名且無水平溢位，兩種語言報告標題一致，讀取全部 16 個歷史長名均回短名；比對原始任務全部欄位未變、瀏覽器執行錯誤 0 件、合成帳號已清理。截圖與結果位於既有視覺輸出目錄 global-step-names。未操作正式會員資料或重跑全站回歸。


## 2026-11-14：移除導師輸入框的重複標籤

導師申請的佐證網址、專業經驗、專業簡介移除可見欄位標籤，中英文同步；三個輸入框及各自上方標題保留。TextField 新增選填 hideLabel 屬性，僅這三處啟用，aria-label、欄位值、字數／網址驗證及完整錯誤訊息維持原狀。其他欄位仍顯示標籤，不變更 API 或資料庫。驗收：中英文共 6 個欄位的實際元件渲染確認可見標籤消失，三個上方標題、輸入框、既有值、aria-label 及其他欄位標籤保留。10 項既有導師申請／表單測試通過，1 項需隔離資料庫的整合測試未執行；範圍 ESLint 通過。未送出正式導師申請。


## 2026-11-15：今日優先行動頁首對齊

頁面主標題原本在伺服器頁面層，完成率與修改目標位於下方工作區，造成寬螢幕仍分成兩行。改將原主標題傳入新舊計畫共用的頁首位置，與進度／修改目標左右置中對齊，移除中間多餘的上方間距；窄螢幕保留自然換行，縮短手機進度條並保持文字與按鈕完整，避免水平溢位。無計畫、載入與讀取失敗時仍保留唯一頁面主標題，免費會員頁面維持原呈現。原進度計算、修改目標與儲存流程不變，不更動 API 或資料庫。驗收：新舊計畫、無計畫、免費頁面、載入／失敗及 0%／100% 的中英實際元件渲染確認頁面主標題唯一且位置正確。Chromium／WebKit × 中英文 × 320／390／768／1440px 共 16 組、64 個頁首檢查通過，涵蓋桌面同列置中、窄螢幕自然換行、無水平溢位、進度值維持與修改目標按鈕 44px／鍵盤焦點。10 項既有相關測試通過，1 項需隔離資料庫的整合測試未執行；TypeScript 與範圍 ESLint 通過（零錯誤、2 個既有 warnings）。本次以元件資料替身驗證排版，未操作正式會員或寫入目標。
# 2026-11-16：01-2／01-3 依指定畫面重排

今日任務的定位與評分步驟依 IMG_2951／IMG_2952 重排：黑色優先行動、左側單筆表單、右側方法指引、下方回覆／評分表及行動地圖。進度、公司、佐證與日期只讀取實際紀錄；歷史完成成果、權限與依賴門檻保留。評分 JSON 僅新增選填判斷方式、聯絡前查證與依據，不遷移或覆寫會員資料。既有確認連結 API 增加最多 25 位本人計畫受訪者的批次建立，交易內驗證全部歸屬及版本；只建立私密連結，由會員複製自行傳送，不代寄訊息。受訪者可留下選填回饋，回覆表只呈現目前定位版本的真實回覆。確認訊息暫存在目前頁面記憶體，切回分頁更新回覆時保留；變更定位版本或離開步驟才清除，不寫入瀏覽器永久儲存。評分表一次編輯一項，按儲存即明確確認該條件與權重；查證及佐證細節收合保留。唯讀評分表仍可切換條件查看。同時修正會員工具列的用量／通知元件使用相同 React key，避免重複 key 干擾頁面更新。另修正方法影片卡片的最小高度與長寬比造成手機橫向溢位，維持滿寬與至少 44px 操作區。驗收：以 main 的 72b28f3 加本批檔案建立獨立發布副本，隔離 PostgreSQL 全套 `pnpm test` 666／666 通過、零略過；`pnpm lint` 零錯誤（14 個既有 warnings）、`pnpm build` 通過。瀏覽器實測定位 3→5 份確認回覆後才解鎖評分、選取名單及新增商業欄位儲存／重載、儲存單一條件即確認、表格鍵盤編輯及行動地圖鎖定；中英文 390／768／1440px 檢查，手機影片橫向溢位已修正後重驗，按鈕至少 44px。比對原圖及實作截圖存於本機視覺輸出 nova-task-layout-20261116。使用合成帳號與預載顯示譯文，停用真實 AI、Omrade、Email 及付款；未改正式會員資料。評分教學影片待提供，維持待補狀態。工作區尚未發布的 Credits 檔案與其 README 段落均保留，不納入此發布。

# 點數／Credits 本機實作與轉換試算（2026-11-16，未發布）

本批僅於本機實作統一錢包，不執行正式資料轉換、不推送或部署。工作區其他進行中的任務介面修改保留。`ROLL_UNIFIED_CREDITS_LOCAL=true` 必須同時搭配 `ROLL_LOCAL_POSTGRES=true`、loopback 的 `roll_rewards_qa*` 資料庫，且不可為 production／Vercel；不符合就拒絕啟用。預設維持原帳務。

轉換基準：1 Token＝1 點、原扣 1 次的 AI 操作＝1 點、100 舊獎勵積分＝5 點，精確保留 0.25／1.5 等零頭。只轉尚未兌換積分與各來源剩餘量，已兌換紀錄不重發。舊 Token、加購、已兌換獎勵、推薦獎勵不新增期限；AI 當期餘額保留原週期。原方案 AI 150 次與 Token 月贈分別保留，既有可累積 Token 不改月底清零；新方案月贈到期政策可由來源批次表達，尚未自動套用於任何會員。新每日免費額度、新售價及成就門檻不在本批擅自啟用。

本機錢包使用百分之一點整數，依最早到期來源扣點、購買點最後扣，預扣保留逐來源配置；結算、退款及獎勵發放有請求去重。歷史預扣與已結算可退款訂單保留原數量，不套新價。確認的系統／供應商失敗跨到期日才補回不過期點數；主動取消、拒絕與七日未接受仍退回原來源及期限，原點數已過期就不轉成永久點，避免預扣跨月洗點。普通到期不影響累積成就。累積成就由有效歷史獎勵重建，月贈、購點、退款、轉換不重複計入；推薦撤回不足只抵扣未來推薦獎勵，不扣購買點。

前一階段原型（已由下方正式帳本取代）沿用既有 Setting 保存每會員來源批次、預扣及追加收據，不改 schema、既有餘額或會員方案；正式上線前須將批次及收據正規化、完成逐會員對帳與價格／權益核准，不能直接把本機旗標當正式開關。同一個已轉換的 QA 帳號不可關閉旗標後繼續消費舊帳；舊餘額僅保留作轉換對照，正式切換必須另做不可重複消費的切換管制。

已接入：共用 AI 預扣／完成（POLARIS、ICP、計畫、證據分析等）、交流／公司搜尋預扣與退款、任務獎勵、已付款加購入帳、推薦發放／撤回／欠額抵扣。會員錢包、帳號用量、獎勵頁、首頁、導覽與操作價格依本機模式顯示點數／Credits，載入狀態亦沿用同一名稱；舊兌換入口停止重複兌換。新獎勵、AI 與搜尋完成後會更新錢包。實際付款訂單入口於本機模式明確阻擋；刪除 QA 帳號時一併清理其本機錢包。

舊方案月贈數量於轉換時記錄，後續仍可累積，不因後台新月贈設定縮水；AI 額度保留原週期，沒有強制把兩個不同發放日合成同一天。補測先轉換免費帳號、之後才升級的情境，仍會收到 AI 與原錢包兩份額度。比對原餘額及完整會員欄位不變；帳本合計或預扣無法核對時回完整錯誤、停止轉換，不自行修正舊資料。

試算工具不載入 `.env.local`，不支援 `--apply`。純合成範例：

```sh
pnpm exec tsx scripts/credits-trial.ts --fixture tests/fixtures/credits-legacy.json
```

唯讀掃描本次專用本機測試庫（使用 PostgreSQL READ ONLY／RepeatableRead 交易，已轉換帳號標示 already_converted，不重算重發）：

```sh
ROLL_UNIFIED_CREDITS_LOCAL=true ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_20261116 pnpm exec tsx scripts/credits-trial.ts --local-db
```

| 合成案例 | 可用點數 | 預扣 | 不過期 | 保留原期限 |
| --- | ---: | ---: | ---: | ---: |
| 舊會員：230 Token＋40 次當期 AI＋10 次加購＋5 次獎勵＋30 未兌換積分 | 286.5 | 20 | 246.5 | 40 |
| 免費會員保留舊錢包、加購與獎勵，另有 5 未兌換積分 | 165.25 | 0 | 165.25 | 0 |

驗收（2026-11-17）：專用 loopback PostgreSQL 完整回歸 **682 通過、0 失敗、0 略過**；另有轉換、扣點順序、跨到期退款、歷史已結算訂單退款、累積成就、推薦撤回與購買點保護、重送、並行預扣、交易回滾及本機／正式環境隔離檢查。最新點數專項及載入狀態共 14 項通過，含主動取消不延長期限、供應商失敗補償的隔離驗證。TypeScript 與範圍 ESLint 通過。隔離程式快照以 Webpack 完成正式模式建置，資料庫仍為本機 QA、統一錢包開關關閉；Turbopack 不接受快照外的套件連結，未因此修改正式建置設定。Chromium／WebKit × 中英文 × 320／390／768／1440px 共 16 組實際錢包元件檢查通過，核對餘額、期限、完整錯誤、44px 操作與無水平溢位；使用合成元件資料，未測手機實機。試算輸出及畫面在本機 `/tmp/nova-credits-conversion-trial-20261117.json`、`/tmp/roll-credits-ui-results-20261116.json`、`/tmp/nova-credits-*.png`。沒有正式資料讀寫、正式會員登入、真實 AI／付款／寄信或部署，也未新增套件及其他說明文件。

# 2026-11-17：定位與評分步驟唯讀預覽

新版今日任務允許透過本人任務的 `#action-<id>` 連結預覽 01-2 定位與 01-3 評分畫面。尚未解鎖時明示「唯讀預覽」，停用編輯、儲存、產生確認訊息及完成操作；既有任務進度、依賴與積分保持不變。其他未解鎖步驟與不屬於本計畫的連結仍回到目前一步，不開放提前上傳證據。預覽頁不把未完成步驟標示為歷史完成；唯讀與零筆對話時，不顯示可編輯或已依對話整理的提示。沒有新增 API、schema、示範訪談或正式會員資料寫入；保留工作區未發布的 Credits 改動。驗收：32 項相關測試通過、零略過，涵蓋中英文唯讀預覽、不寫入、焦點重載維持預覽、陌生任務 ID 與其他未解鎖步驟回到目前一步，以及原有版本、交易、依賴與完成防重規則；範圍 ESLint 與正式 build 通過。正式帳號僅讀取第一步及對應第二步 ID，沒有新增訪談或變更完成狀態。
# 正式會員唯讀對帳與 Credits 試算（2026-11-17，未遷移）

依本輪授權，只讀正式會員的帳務與權益，不發點、退款、清理預扣、修改方案或部署。原本 `credits-trial.ts --local-db` 的本機限制保留，另以 `scripts/credits-production-audit.ts --production-readonly` 識別工作區所連 Vercel 專案的 READY 正式部署與 production 資料庫設定；只取資料庫及必要權限旗標，連線字串不顯示、不寫入報告。正式資料庫以 `REPEATABLE READ READ ONLY` 交易取得一致快照，驗證唯讀狀態、交易寫入數及帳務／權益資料表指紋，最後固定 ROLLBACK；不呼叫應用程式查帳 API，避免查帳自動發放月額度。沒有 `--apply`。

逐會員核對餘額與帳本、預扣與原單、兌換收據、加購／推薦來源、AI 使用、期限及原方案來源；採原始會員欄位保留授權，不將全站 beta／試用誤算為付費會員。本期尚未入帳月贈與逾期 AI 預扣可退額另列，不混入既有餘額。不一致會員標記暫停轉換，完整異常留在本機私有 HTML／CSV／JSON；公開 README 僅記錄彙總，會員個資不入版控。

權益基準取自當下正式部署 `17ac6537ce3a4db64e576cb268d447727aeba143` 的 Git 原始碼，在本機唯讀資料副本上與候選版比對有效方案、來源、網絡／投資人／搜尋資格、AI 週期與剩餘量、月贈／搜尋／邀請限額、扣點費率及舊積分兌換價值；不只是將候選版函式重跑兩次。本機封存原始碼僅加匯出以呼叫原私有 AI 週期函式，沒有修改其規則。報告完成前再次確認正式部署未切換，正式資料來源與本機 `.env` 的資料庫設定一致；沒有下載其餘正式機密。

最終快照：**2026-11-17 01:13:19 Asia/Taipei**（UTC `2026-11-16T17:13:19.768Z`）。正式庫 **29 位會員全部納入，29 位通過、0 位需核對、0 位暫停轉換**，未發現帳務差異、購買力減少、期限提前或功能權益下降。剩餘積分與已兌換 AI 分別核對，不重發歷史兌換。

| 來源 | 正式庫快照 | 試算點數與期限 |
| --- | ---: | --- |
| 可用 Token | 2,990 | 2,990 點，不新增到期日 |
| 未兌換積分 | 575 | 28.75 點，不過期 |
| 已兌換獎勵 AI | 10 次 | 10 點，不過期 |
| 已付款加購 AI 剩餘 | 0 次 | 0 點 |
| 當期 AI 剩餘 | 2,849 次 | 2,849 點，逐會員保留原週期 |
| 預扣 | 5 Token | 另列 5 點，保留原單／原數量，不再扣一次 |
| 合計可用 | 各來源依原比例折算 | **5,877.75 點**，其中 **3,028.75 點不過期** |

正式有效權限為 19 位 Enterprise、10 位 Free；授權來源已另外列示，不能把 Enterprise 人數當成付費會員人數。原月贈及 AI 週期額度仍分開保留，沒有改成只發一份 150 點，也沒有把 beta／試用換成永久付費授權。本快照沒有尚待發放的本月贈額，也沒有需要清理的逾期 AI 預扣；本次仍未執行任何發放、退款、清理或轉換。

逐人報告存於本機私有目錄 `/tmp/nova-credits-production-audit-2026-11-17-Zoyiq5/`：`audit.html` 可搜尋／篩選全部會員與異常、`audit.csv` 可開表格、`audit.json` 包含來源證明、每會員權益、原期限、換算及唯讀證據。目錄為 0700、三份報告為 0600，會員個資及完整正式資料不寫入版控；HTML 跳脫文字、CSV 防止會員姓名被當作公式。資料庫確認 `transaction_read_only=on`、`repeatable read`、本交易寫入 **0**、20 張帳務／權益資料表快照指紋一致，最後 ROLLBACK。這是同一快照的證明，沒有鎖住或宣稱其他正式流量停止變動。

工具驗證：5 項專項測試及相關回歸共 69 項通過；涵蓋故意製造帳差、正式版／候選版降權與費率差異、逾期 AI 預扣只模擬不寫回、來源副本不變、資料庫唯讀及回滾、HTML／CSV 安全。TypeScript、範圍 ESLint 與報告 29 列／私有權限檢查通過。沒有推送、部署、修改正式設定、會員或 schema；未向 PayPal 另行核驗或同步金流。實際遷移前須重新取得快照，不能把這份結果當作之後不變的餘額。

重跑指令（只讀正式庫，沒有套用模式）：`pnpm exec tsx scripts/credits-production-audit.ts --production-readonly`。

# 正式 Credits 帳本、切換與回滾（2026-11-17，隔離驗證，本輪不執行正式切換）

本批只建置及驗證程式與 SQL，在四個新建 loopback QA 資料庫使用合成會員演練。沒有再次讀取正式會員、連線正式資料庫、執行正式 SQL、推送或部署；上一節 29 位正式會員的唯讀報告是當時快照，不能替代日後切換前的新對帳。

`prisma/credits.sql` 為純新增結構，與 Prisma schema 同步：每會員帳戶、持續生效的切換歸屬、來源批次、預扣、逐來源配置、追加式收據、切換操作收據及全站切換狀態。金額為百分之一點整數。資料庫禁止修改／刪除收據、刪除批次、修改原來源／期限／預扣金額、TRUNCATE；延後至交易提交的約束逐一核對可用、預扣、累積成就、推薦欠額與連續收據序號，不平就整筆取消。不能用 `prisma db push` 取代這份 SQL，因為 Prisma schema 不包含這些函式與觸發器。尚未新增任何套件。

切換是顯式操作，不再靠本機旗標或第一次查看餘額自動匯入舊會員。準備時重新核對餘額／帳本、AI 成功與預扣、付款加購、兌換、推薦欠額及原訂單收據，保存來源與權益指紋；不一致就停止，不補平或覆寫舊帳。準備與啟用分開：啟用時重新取得同一會員來源，指紋不同要求重做準備。全體切換核對完整會員清單，鎖定切換與註冊競爭；任何一位失敗，整批原子回滾。請求鍵、內容、操作人與原因綁定，相同請求重跑不重發、相同鍵但不同內容拒絕。資料庫在全站切換後對新註冊建立標記，再自動開新帳；不使用 createdAt 推測，避免註冊交易跨越切換時漏接。遺漏的舊會員拒絕走帳，不能誤當新會員重發。

| 項目 | 正式帳本規則 |
| --- | --- |
| 舊可用 Token、已付加購、已兌換 AI、未兌換積分 | 保留原轉換比例及零頭，不新增到期日，不重發已兌換積分 |
| 原當期 AI 與舊預扣 | 原 AI 週期、來源、預扣金額及已結算可退訂單保留 |
| 原兩份月額度 | 原可累積月贈與原 AI 150 次分別發放；同月只發一次，後續較高新額度從新月份生效 |
| 既有購買力與額度 | 搜尋／邀請費取原費率與現價較低者；月贈／公司限額／每日邀請取原權益與現值較高者 |
| 累積成就 | 只累積有效獎勵；花點、到期、購點及退款不扣減或灌高成就 |
| 後續走帳 | AI、交流、搜尋、任務獎勵、加購與推薦走同一新帳本；原餘額封存。既有業務收據保留供防重與流程使用，不得把其名目增減重新加到封存餘額 |

會員路由直接讀持續生效的帳本歸屬，關掉 `ROLL_UNIFIED_CREDITS_LOCAL` 不會恢復舊餘額。資料庫另擋下舊程式對封存 Token／AI／獎勵／推薦餘額的寫入及不相容的帳務操作。非金錢的零分退訂紀錄仍可保存。已知帳本保護錯誤以完整中英文原因與錯誤碼回前端，SQL／連線字串不外洩。刪帳號前與提交時檢查未完成預扣；不能帶著預扣刪帳。刪除會員關聯後保留不含姓名／Email 的帳務收據及來源指紋；來源快照不保存完整會員或付款資料。歷史收據鍵仍可能含內部 ID，不宣稱為不可重新識別的匿名資料。

**回滾不是還原舊餘額快照。**

| 切換後狀態 | 回滾行為 |
| --- | --- |
| 沒有任何新收據，且原來源與權益指紋仍一致 | 帳戶標記 rolled_back，原帳重新生效；新帳開帳收據封存保留，不刪除；重做切換需新請求及新快照 |
| 已有花點、預扣、領點、到期、退款，或原來源／權益變動 | 帳戶標記 compatible，新帳持續生效，保留所有新餘額、預扣及期限；僅能回滾到保留帳本適配器的相容程式 |
| 全體回滾後 | 逐會員採上述安全路徑；新註冊仍使用新帳本。不可直接部署切換前任意舊版或停用／移除保護觸發器 |

日後正式切換前，必須先保留已驗證的相容版本與資料庫備份、重新唯讀對帳並核准清單，再另行授權正式安裝／切換。備份用於復原演練，不可把舊資產表覆蓋到仍有新交易的帳本。此輪執行器刻意只接受 loopback `roll_rewards_qa*`，拒絕 production／Vercel／遠端／URL 參數，沒有正式庫執行開關，也不讀 `.env`；本機原型 Setting 已存在時拒絕重複匯入，請用新的隔離資料庫演練。

隔離操作（每一行均須明確帶本機連線，不沿用正式 `.env`；不加 `--commit` 一律在交易內演練後 ROLLBACK）：

```sh
# 已有原系統 schema 的全新空 QA 庫；僅安裝新結構，逐表確認原資料指紋未變。
ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_rehearsal_20261117 pnpm exec tsx scripts/credits-ledger.ts install --commit --request install-v1 --actor qa --reason isolated-rehearsal
# 重新核對全部會員，保存準備紀錄與 0600 權限的待審清單（目標檔必須不存在）。
ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_rehearsal_20261117 pnpm exec tsx scripts/credits-ledger.ts prepare --commit --request prepare-v1 --actor qa --reason isolated-rehearsal --out /tmp/credits-manifest-v1.json
# 先演練；核對成功後加 --commit --request activate-v1 --actor qa --reason isolated-rehearsal。
ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_rehearsal_20261117 pnpm exec tsx scripts/credits-ledger.ts activate --manifest /tmp/credits-manifest-v1.json
# 唯讀對帳，不清理到期、不發月贈、不產生退款；包含封存帳的狀態，不能把封存餘額當可花總額。
ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_rehearsal_20261117 pnpm exec tsx scripts/credits-ledger.ts verify
# 先演練回滾；核對後加 --commit --request rollback-v1 --actor qa --reason isolated-rehearsal。
ROLL_LOCAL_POSTGRES=true DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_rehearsal_20261117 pnpm exec tsx scripts/credits-ledger.ts rollback
```

實際 CLI 演練：安裝前／後 **82 張原資料表指紋一致**；安裝與啟用的預設演練確實不保留新表／入帳，啟用後兩個合成會員分別保留 17／25 點；回滾演練後仍 active，正式執行本機回滾後 rolled_back，42 點原餘額原封不動。操作輸出、私有清單及回滾前後唯讀核對位於 `/tmp/nova-credit-final-*.json`，SQL 檔 SHA-256：`085f4d1e7104280e1d92452c062671b8c7530785e9fcf5be73912a66a195d921`。

驗收：固定的本批交付快照 `/tmp/roll-credit-ledger-build-20261117` 完整隔離回歸 **700 項通過、0 失敗、0 略過**，包含同週期價格調整不重發／不鎖住錢包、下一月份取得較高新贈額及獨立 AI 額度。涵蓋來源變動與部分失敗整批取消、舊程式封存保護、旗標關閉仍走新帳、早期／有交易回滾、並行預扣與付款一次入帳、交易取消、跨月退款、推薦欠額、累積成就與保留會員全部原始欄位。TypeScript、Prisma schema 驗證、範圍 ESLint 通過；隔離程式副本以 Webpack 完成正式模式建置。未重新測手機實機或真實 AI／PayPal／寄信；沒有正式資料／設定讀寫、推送或部署。

快照驗證紀錄與逐檔 SHA-256 在 `/tmp/nova-credit-ledger-verification.json`，測試／建置輸出在 `/tmp/roll-credit-ledger-fixed-snapshot-test.log`、`/tmp/roll-credit-ledger-release-build.log`。本批財務程式、SQL 與測試已逐檔確認和快照相同。共享工作區同時另有舊任務流程改動；最近一次現場全套在其 legacy-sequence／legacy-organize 測試載入處有 7 項失敗（`/tmp/roll-credit-ledger-release-check.log`），該結果不屬於固定快照的 700 項通過，不宣稱現場所有進行中的修改已完成整合驗收。本輪保留該批工作，沒有回退其他人的修改。 上述為前輪歷史結果；這 7 項已於下方「舊流程載入修正與整個工作區完整回歸」重新驗證通過。

目前採逐會員鎖與完整收據核對確保正確性；尚未做大規模點數流量壓測。收據量成長後須先量測，再將相同交易約束下的核對改為增量讀取，不能為效能移除帳本平衡與防重檢查。
# 舊計畫今日任務相容修正（2026-11-17）

- 共用服務辨識原系統五項客戶驗證範本，以讀取投影改為訪談、定位、評分、分級、付費試點；原任務 ID、資料、完成、積分及資料庫依賴原檔保留，不逐位會員改資料。自訂任務或自訂依賴不擅自重排。
- 舊計畫的定位及評分工作區共用新版畫面；新增整理內容與確認回覆另外保存，原有訪談及舊工作區不覆寫。後端與前端使用同一順序，保留完成確認、版本衝突與原子積分。
- 原五項範本仍保留五項，付費試點移到分級之後，不刪除或冒充為定位任務。定位回覆使用既有安全確認連結；評分以確認權重及本人訪談佐證儲存，完成後供後續分級使用，舊的 1–5 權重原文仍可查看。新舊計畫共用實際表單元件，不僅展示唯讀預覽。
- 受訪者回覆會按目前定位版本重新計算進度；舊表單或舊分析入口不得覆寫新增整理／連結資料。沒有發出 Email、追加搜尋或背景 AI 呼叫；原始付款證據與其限制不變。
- 回歸覆蓋 100 個不同帳號的原始五項計畫投影，以及隔離資料庫中真正的第二步儲存、確認連結、五份回覆、版本衝突、跨會員拒絕、積分回滾及進入第三步；不再僅驗新版預覽。
- 舊訪談沿用原有效規則，不因新版客群符合度欄位缺失而被隱藏或要求補造答案。背景載入使用請求版本，過時回應不蓋掉目前草稿。
- 定位與評分的原始工作紀錄提供獨立保留檢視；撤銷完成沿用後續任務保護，已有後續完成時不能直接撤銷前一步。
- 舊定位尚未收到新確認時如實顯示 0／5；受訪者名單與回覆取自原訪談，不以舊手填人數代替回覆。中英文使用相同表單與安全錯誤流程。
- 驗證：隔離資料庫全套 `pnpm test` 700 通過、0 失敗、1 項因需專用空切換資料庫而略過（本次未變更點數切換）；相關回歸 56 項全通過。`pnpm lint` 0 錯誤，保留 14 項原有警告；`pnpm build` 與 TypeScript 通過。以正式資料唯讀確認 Vivian 原計畫套用共用順序，原五項任務與 revision 163 不變。無 schema 變更、無會員回填、無群發通知或付費研究。
- 實際操作發現評分只存一項會顯示 1／1，已把進度分母與完成規則統一為至少四項，避免未達標卻看似完成。新舊工作區均使用同一計算。
- 相依任務只回傳必要的識別、狀態與數量資料，不在 DTO 展開原始工作區或確認連結雜湊。
- 隔離 Chrome 實際操作完成四欄定位、草稿跨重新載入保留、準備五個確認連結、五份受訪者頁面回覆、確認完成及自動切至評分。評分可新增、儲存條件／判斷方式／權重；不足四項或權重不足時保持不可完成。390px 裝置模式實測文件寬等於 390px，桌面雙欄及手機堆疊畫面保存於本機既有視覺目錄 `legacy-workflow/`。這些是明確標示的本機 QA 資料，不冒充 Vivian 已完成回覆或實機驗收。

# 舊流程載入修正與整個工作區完整回歸（2026-11-17，本輪未部署）

本輪保留現有全部修改，直接對 `/Users/eric/Desktop/roll` 目前工作區執行完整測試，包含尚未提交的 Credits 帳本、註冊標記、唯讀核對與回滾修改，以及 `53f26d7` 的舊流程整合。原先 7 項載入失敗的修正已存在於目前 main：`legacy-sequence` 使用專案別名匯入，`legacy-organize` 在訪談及工作區整合測試中透過既有 loader 與相同資料庫／權限／獎勵替身載入，避免相對路徑解析到 tests 目錄或繞過 `server-only` 替身。本輪保留並驗證這些修正，不額外修改已通過的產品邏輯，也不以略過測試消除失敗。

原本失敗的計畫建立版本／額度／五選項生成、訪談交易、里程碑安全反轉、任務工作區及本週行事曆，逐一比對原失敗名稱後確認全部通過。相關 5 個檔案共 **51 項通過、0 失敗、0 略過**。整個現場工作區 `pnpm test` 共 **702 項通過、0 失敗、0 略過**，含專用空切換資料庫的全體啟用／回滾測試；取代前一輪僅固定帳本快照通過、現場另有 7 項載入失敗的限制。TypeScript 通過；全站 `pnpm lint` **0 錯誤、14 個既有警告**。完整工作區的建置通過：複製當下全部 1,063 個版控與未忽略檔案，不帶 `.env*`，使用本機 QA 與 Webpack 建置；財務程式、舊流程、測試與其他來源檔已用逐檔 SHA-256 確認測試期間未變，唯一新增交付修改為本 README 的本輪記錄。Webhook／AI／寄信依既有測試替身驗證，未呼叫真實服務。

完整回歸使用明確指定的本機資料庫，不讀正式環境檔、不連正式資料庫；僅建立與清除測試自己的合成會員與紀錄，不重設原庫、不執行資料覆寫或 `accept-data-loss`。本輪沒有推送或部署。

```sh
DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_ledger_20261117 ROLL_LOCAL_POSTGRES=true ROLL_REWARDS_TEST_DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_ledger_20261117 ROLL_CREDITS_CUTOVER_TEST_DATABASE_URL=postgresql://eric@localhost/roll_rewards_qa_credits_cutover_20261117 pnpm test
pnpm lint
pnpm exec tsc --noEmit --incremental false
```

可覆核輸出：`/tmp/roll-legacy-loaders-focused-20261117.log`、`/tmp/roll-workspace-regression-20261117.log`、`/tmp/roll-workspace-lint-20261117.log`、`/tmp/roll-workspace-typecheck-20261117.log`、`/tmp/roll-workspace-build-20261117.log`。原始碼指紋及驗證摘要為 `/tmp/roll-workspace-regression-source-20261117.json`、`/tmp/roll-workspace-regression-verification-20261117.json`（0600）；完整建置副本在 `/tmp/roll-workspace-regression-build-20261117`。未重做實機瀏覽器、真實金流或大規模壓測，本輪結果不代表正式切換已獲授權。

# 完整變更 Git 交付（2026-11-17）

依本輪「全部推送」要求，將現有 Credits 註冊標記、帳本歸屬保護、同週期贈額防重、一致唯讀核對、測試及 README 一併提交至 main。已先同步遠端並確認無分歧；所有程式／SQL／測試與 702 項完整回歸通過的來源指紋一致，無須因單純 Git 交付重跑相同測試。環境檔、私有會員報告及憑證不納入提交。

此專案的 Vercel Git 整合已啟用 main 自動正式部署；Git 推送與程式部署不能視為完全獨立。正式資料庫結構安裝、會員點數轉換及回滾不屬於這次推送範圍，仍須另行授權；建置僅產生 Prisma client，不執行 db push、資料遷移或會員換點。
