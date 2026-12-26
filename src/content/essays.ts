import { localizeList } from "@/lib/localize";
import type { Locale } from "@/lib/types";

type Essay = { en: string[]; zh: string[] };

export const ESSAYS: Record<string, Essay> = {
  home: {
    en: [
      "WedBasket, 婚篮, is a price index for weddings in the Klang Valley. It starts with Chinese wedding banquets: hotel ballrooms and Chinese restaurant ballrooms that print a per-table or per-person figure on their own site or PDF. A number appears here only when that file contains it. If a hotel describes a package and leaves the price off the page, the venue stays listed and the price line reads Price not yet sourced.",
      "The useful comparison is rarely the headline ringgit. A nett figure already includes the tax the hotel chose to fold in. A plus or plus-plus figure does not. Pullman’s dinner sheets print a table price and then say an extra 8% service tax applies. EQ’s Conservatory menus are priced per person, with a minimum of 100 persons, while the same hotel’s Diamond Ballroom menus are priced per table of ten. Those are different units. WedBasket does not convert one into the other, and it does not invent a nett equivalent for a ++ price.",
      "Dates matter as much as the amount. Marriott’s Malaysia weddings showcase printed several from-prices beside a two-day event in April 2026. That event date has passed, so those showcase figures stay on the site and are marked as past the printed date. Le Méridien’s ROM package is a different line on the same showcase: a per-person solemnisation price with a printed end date in 2027. A dinner discount on that page is not turned into a dinner price, because the original dinner price is not printed.",
      "Bridal studios are a separate list. Sorot Studio, Ketvondee Studio and Unplanned Moments each print pre-wedding packages on their own pages. Destination work that the studio says is quoted separately stays unsourced. Church fees, tea-ceremony sets, guo da li gift baskets and wedding cars are real parts of a Malaysian wedding, and they have their own pages. Those pages explain common practice in ordinary language. They do not invent a parish donation, a tea-set hire fee, or a car rate.",
      "Every price on this site carries the source name, the link, and the date the page was read. When a venue changes its sheet, the price is checked again before it stays on the site. That is slower than copying a figure from a search snippet, and it is the point of WedBasket.",
    ],
    zh: [
      "婚篮 WedBasket 是巴生谷婚礼价格索引。第一批档案是中式婚宴：酒店宴会厅，以及一家印出每席价格的中餐厅。数字只在商家自己的网页或 PDF 里出现时才写上本站。如果酒店介绍了配套却没有印价格，场地仍列出，价格一行写「价格尚未找到出处」。",
      "真正能比较的，往往不是标题上的令吉。净价已经把酒店选择计入的税算进去。加号或双加号还没有。Pullman 的晚宴价目印了每席价格，并写明另加 8% 服务税。EQ 的 Conservatory 按位计价，最低 100 人；同一酒店的 Diamond 宴会厅按十人一席计价。这是两种单位。婚篮不做换算，也不会替 ++ 价格编一个净价。",
      "日期和金额一样重要。万豪马来西亚婚宴展示页把若干起价印在 2026 年 4 月一场两日活动旁边。活动日期已过，这些展示价仍留在站上，并标明已过印刷日期。同一页上 Le Méridien 的注册婚礼是另一行：每人价格，有效期印到 2027 年。晚宴折扣不会被写成晚宴价格，因为原价没有印出。",
      "婚纱摄影是另一份名单。Sorot Studio、Ketvondee Studio 与 Unplanned Moments 都在自己的页面印了婚纱配套。摄影室写明另行报价的外地拍摄，保持未找到出处。教堂费用、敬茶配套、过大礼礼篮和婚车都是马来西亚婚礼里真实的部分，各有自己的页面。这些页面用平常的话说明常见做法，不会编造堂区奉献、茶具租金或车资。",
      "本站每一个价格都带着出处名称、链接和读取日期。场地更新价目时，价格会重新核对，才继续留在网站上。这比从搜索摘要抄一个数字慢，而这正是婚篮要做的事。",
    ],
  },
  banquets: {
    en: [
      "A Chinese wedding banquet in the Klang Valley is usually sold as a table of ten, sometimes as a per-person Conservatory menu, and sometimes only as a conversation with the hotel. This list keeps those cases apart. Venues with a sourced figure show that figure in the hotel’s own tax language. Venues whose saved page has no package price stay on the list so a couple can still open the sheet and see what the hotel did print: a ballroom name, a capacity line, a set of perks.",
      "Hotel ballrooms and restaurant ballrooms sit in the same banquet file because couples compare them for the same dinner. Hao Xiang Chi at ICC Pudu is a restaurant, not a hotel. Its 2026 PDF prints four nett menus per table of ten and says the Sky Ballroom seats up to 40 tables. That is a different room from a hotel grand ballroom with a 30-table minimum, and the listing keeps the printed minimum or maximum beside the price.",
      "Filters on this page change the view. They do not change the stored price. A maximum price hides a venue whose sourced figure sits above that ceiling. It does not estimate a cheaper package the hotel did not print. Sorting by price uses the lowest current sourced figure at that venue. A showcase price past its printed date stays visible unless the freshness filter is on.",
      "To start from a place, open an area page: Kuala Lumpur, Petaling Jaya, Puchong, Putrajaya, Damansara Heights and Bandar Sunway each have at least one filed venue. To start from a budget, the price index groups venues by their lowest per-table figure, so you can see which rooms sit inside the number you have in mind.",
    ],
    zh: [
      "巴生谷的中式婚宴，通常按十人一席出售，有时按 Conservatory 的每位计价，有时只剩与酒店面谈。这份名单把这些情况分开。有出处的数字，就按酒店自己的税项写法列出。保存的页面没有配套价格的场地仍留在名单上，新人仍可打开价目，看酒店究竟印了什么：宴会厅名称、容量，或一组礼遇。",
      "酒店宴会厅和餐厅宴会厅放在同一份婚宴档案里，因为新人比较的是同一顿晚宴。ICC Pudu 的 Hao Xiang Chi 是餐厅，不是酒店。它的 2026 年 PDF 印了四款净价菜单，每席十人，并写天空宴会厅最多 40 席。这和最低 30 席的酒店大会堂不是同一种房间，名单会把印出的最低或最高席数写在价格旁边。",
      "这一页的筛选只改变眼前的列表，不改已存的价格。最高价格会藏起已有出处、但高于上限的场地。它不会估算酒店没有印出的更便宜配套。按价格排序，用的是该场地目前最低的已出处数字。已过印刷日期的展示价仍然可见，除非打开了日期筛选。",
      "想从地点开始，可以打开地区页：吉隆坡、八打灵再也、蒲种、布城、白沙罗高原和双威都至少有一家入档场地。想从预算开始，价格索引按每家场地最低的每席价格分组，方便看出哪些宴会厅落在你心里的数字之内。",
    ],
  },
  restaurants: {
    en: [
      "Most sourced banquet prices in this first file come from hotels. One restaurant is different enough to keep on its own page. Hao Xiang Chi Seafood at ICC Pudu published a 2026 wedding PDF for the Sky Ballroom. The sheet prints four menu names in Chinese, four nett prices per table of ten, and a room note: about 5,400 square feet, up to 40 tables, air-conditioning, a stage, and a list of inclusions that includes wedding cards, door gifts, a champagne-juice toast, and a dummy cake for photographs.",
      "A restaurant ballroom is still a banquet. Guests sit at round tables, the meal is a set Chinese dinner, and the printed minimum or maximum still decides whether the room fits the guest list. What changes is the building. There is no hotel bridal suite on that PDF, and the sheet does not print a room-night package. WedBasket does not add a hotel stay the restaurant did not sell.",
      "The four Hao Xiang Chi prices are RM1,988, RM2,488, RM2,788 and RM3,688, all marked nett, SST included, per table of ten. Those figures are copied from the restaurant’s own PDF, not from a directory listing. If a later file drops a menu or changes a price, the earlier approval no longer matches the file hash.",
      "Lai Ching Yuen, Grand Harbour and the Oriental Group restaurants now have their own published brochures on this page. Fifty-one further rows are price ranges from The Wedding Notebook. Those ranges are a secondary guide, not the restaurant’s own package sheet, and they are listed separately below.",
    ],
    zh: [
      "第一批已找到出处的婚宴价格，多数来自酒店。有一家餐厅差别够大，值得单独一页。ICC Pudu 的 Hao Xiang Chi Seafood 为天空宴会厅公布了 2026 年婚宴 PDF。价目印了四个中文菜单名、四个净价（每席十人），以及房间说明：约 5,400 平方英尺，最多 40 席，有冷气和舞台，并列出请柬、门礼、果汁香槟敬酒，以及拍摄用的模型蛋糕。",
      "餐厅宴会厅仍然是婚宴。宾客坐圆桌，吃的是中式套宴，印出的最低或最高席数仍然决定房间是否装得下宾客名单。变的是建筑。那份 PDF 没有酒店新娘套房，也没有印住宿配套。婚篮不会替餐厅加上它没有出售的住宿。",
      "Hao Xiang Chi 的四档价格是 RM1,988、RM2,488、RM2,788 和 RM3,688，全部标明净价、已含销售与服务税、每席十人。这些数字抄自餐厅自己的 PDF，不是名录网站。若日后文件删掉一款菜单或改了价格，原先的核对就不再符合文件哈希。",
      "Lai Ching Yuen、Grand Harbour 和 Oriental Group 旗下餐厅，现在也有自己公布的手册列在这一页。另外 51 行是《婚礼笔记》的价格区间。那些区间是二手指南，不是餐厅自己的配套价，因此单独列在下面。",
    ],
  },
  hotels: {
    en: [
      "Hotel ballrooms dominate the sourced banquet file because several Kuala Lumpur hotels publish a Chinese wedding PDF or a brand showcase with a from-price. InterContinental prints three ballroom menus and four Tao restaurant menus. Crowne Plaza KLCC prints three Merbau Ballroom prices. PARKROYAL COLLECTION prints three 2027 packages. Pullman KLCC prints a lunch and two dinners. EQ prints Conservatory per-person menus and Diamond Ballroom per-table menus.",
      "A hotel page on WedBasket is not a review of the rooms. It is a reading of the wedding sheet. Capacity notes appear only when the sheet prints them: Junior Ballroom minimum 15 tables, Grand Ballroom minimum 30, Merbau minimum 20, Pullman Ballroom 15 and Grand 25, EQ Diamond minimum 28 tables, Conservatory minimum 100 persons. If the sheet is silent, the capacity line stays empty.",
      "Several Marriott hotels appear on the Malaysia weddings showcase with perks and no package price. W Kuala Lumpur, The St. Regis, Sheraton Imperial, Aloft Sentral, Four Points, Petaling Jaya Marriott and Palm Garden Putrajaya are listed that way. Sofitel Damansara, Sunway Resort and Mandarin Oriental Kuala Lumpur have their own wedding pages with no package price on the saved copy. Those hotels stay visible. Their price line says Price not yet sourced. Renaissance and One World Hotel now have compiled brochure prices. The One World brochure year is 2025.",
      "Showcase from-prices that were tied to a past April 2026 event remain on the hotel page and carry a stale mark. A couple can still see what Marriott printed. The mark stops that figure from being treated as a current offer. WedBasket does not refresh a showcase price by guessing what the hotel might charge this month.",
    ],
    zh: [
      "酒店宴会厅占了已找到出处的婚宴档案的大部分，因为多家吉隆坡酒店公布了中式婚宴 PDF，或在品牌展示页印了起价。InterContinental 印了三款宴会厅菜单和四款 Tao 餐厅菜单。Crowne Plaza KLCC 印了 Merbau 宴会厅的三档价格。PARKROYAL COLLECTION 印了三款 2027 年配套。Pullman KLCC 印了午宴和两款晚宴。EQ 印了 Conservatory 的每位菜单，以及 Diamond 宴会厅的每席菜单。",
      "婚篮上的酒店页不是客房评论，而是对婚宴价目的阅读。容量说明只在价目印出时出现：小型宴会厅最低 15 席，大会堂最低 30 席，Merbau 最低 20 席，Pullman 宴会厅 15 席与大会堂 25 席，EQ Diamond 最低 28 席，Conservatory 最低 100 人。价目若没写，容量一行就空着。",
      "多家万豪酒店出现在马来西亚婚宴展示页上，有礼遇，没有配套价格。W Kuala Lumpur、圣瑞吉斯、Sheraton Imperial、Aloft Sentral、Four Points、八打灵再也万豪和布城 Palm Garden 就是这样列出。Damansara 的 Sofitel、Sunway Resort 和吉隆坡文华东方有自己的婚宴页，保存的副本没有配套价格。这些酒店仍然可见。价格一行写「价格尚未找到出处」。万丽和 One World Hotel 现在有入档的手册价格。One World 的手册年份是 2025。",
      "绑在已过去的 2026 年 4 月活动上的展示起价，仍留在酒店页，并带过期标记。新人仍能看见万豪印过什么。标记阻止这个数字被当成现行报价。婚篮不会靠猜测酒店这个月可能收多少来刷新展示价。",
    ],
  },
  bridal: {
    en: [
      "Pre-wedding photography in Kuala Lumpur is sold as a session package more often than as an hourly studio rate. The first three studios filed, Sorot Studio, Ketvondee Studio and Unplanned Moments, each publish a page with a starting price or a fixed package price. Sorot Studio prints a single-location from-price and a dual-location from-price, and says destination sessions are quoted separately. Ketvondee Studio prints an indoor from-price and an outdoor from-price. Unplanned Moments prints three 2026 packages and two Malaysia outstation fees.",
      "Those packages are not interchangeable. A from-price is a floor the studio printed, not a promise that every location, outfit count, or hour is included. Unplanned Moments names wardrobe arrangements, including packages that use gowns from That White Dress. That is a printed inclusion, not a separate gown-shop price. Standalone gown hire is filed only where a studio prints its own fee, as Mon Cheri Signature Bridal does.",
      "Photographers who work only through Instagram, or who publish a gallery without a price, are not on this list. WedBasket does not estimate a session fee from a portfolio. If a studio later prints a price, WedBasket can file that page. Until then the honest line is that the price is not yet sourced.",
      "The bridal list is also the photographer list. The photographers page only lifts the photography and video lines out of the same sheets. A couple looking for a photographer and a couple looking for a pre-wedding package are reading the same sourced sheets.",
      "Later entries include ME Studio, Stories, Mon Cheri Signature Bridal, Zest Studio and Amlicia Makeup Hair. Their prices are listed as each page prints them. Amlicia’s page prints no currency symbol, so the site does not rewrite those figures as ringgit. Zest Studio’s price page gives no location. Where an original price and a current price are both printed, both lines stay, and no discount is worked out from them.",
    ],
    zh: [
      "吉隆坡的婚纱摄影，更常按拍摄配套出售，而不是按摄影棚钟点。最早入档的三家摄影室 Sorot Studio、Ketvondee Studio 和 Unplanned Moments，都在自己的页面公布了起价或固定配套价。Sorot Studio 印了单场景起价和双场景起价，并写外地拍摄另行报价。Ketvondee Studio 印了室内起价和室外起价。Unplanned Moments 印了三款 2026 年配套，以及两项马来西亚境内的外地费用。",
      "这些配套不能互换。起价是摄影室印出的下限，不是保证每个场景、每套衣服或每个小时都包括在内。Unplanned Moments 写了服装安排，其中有使用 That White Dress 礼服的配套。那是印出的包含项目，不是独立礼服店的价格。单独租礼服的价格，只在摄影室自己印出时才入档，例如 Mon Cheri Signature Bridal。",
      "只在 Instagram 接洽、或只放作品集而不印价格的摄影师，不在这份名单上。婚篮不会从作品集估计拍摄费。若摄影室日后印出价格，婚篮可以收录该页。在那之前，老实的写法是价格尚未找到出处。",
      "婚纱名单也是摄影师名单。摄影师页只是把同一批价目里的摄影和录像条目单独列出。找摄影师的新人和找婚纱配套的新人，读的是同一批已找到出处的价目。",
      "后来入档的还有 ME Studio、Stories、Mon Cheri Signature Bridal、Zest Studio 和 Amlicia Makeup Hair。这些价格按各家页面原文列出。Amlicia 的页面没有印货币符号，因此本站不把那些数字改写成令吉。Zest Studio 的价目页没有写地点。原价和现价若同时印出，两行都保留，不把折扣自行算成另一个价格。",
    ],
  },
  church: {
    en: [
      "A church wedding in Malaysia is usually two arrangements that people often mix together: the religious ceremony, and the legal registration. The ceremony is set by the parish or the denomination. The registration is a civil act. Some couples complete both in the church building. Others hold the church rite on one day and the civil paperwork on another. WedBasket does not treat either path as a rule. It records that both paths are common, and that the fees sit with different offices.",
      "No Klang Valley church was found publishing its own wedding, solemnisation or hall fee. St Ignatius in Petaling Jaya prints procedures and a checklist, and those pages do not print a fee. Calculator ranges are estimates, so they are not filed. The church fee line therefore stays Price not yet sourced. What is filed below is the National Registration Department’s civil fees, which apply when a church wedding is registered through JPN. Those figures are copied as published, with the JPN URL and the date the page was read.",
      "Hotel solemnisation is a different product. Le Méridien Kuala Lumpur printed a ROM package at RM290+ per person, valid through 31 December 2027, on Marriott’s Malaysia showcase. That figure is a hotel package, not a church fee. It lives on the Le Méridien page and on the ROM note, with the showcase URL and the date the page was read.",
      "Christian couples in the Klang Valley also book banquet rooms, photographers and cars. Those costs stay on their own pages. This church page is here so the ceremony is not silently folded into a hotel dinner price. When a parish sheet is filed, the fee will appear with the same source line used for banquet prices.",
    ],
    zh: [
      "马来西亚的教堂婚礼，通常是两件常被混在一起的事：宗教仪式，以及法律注册。仪式由堂区或宗派安排。注册是民事行为。有的新人在教堂建筑里完成两者，有的把教堂礼仪和民事手续放在不同日子。婚篮不把任何一条路写成规定。这里只记录两条路都常见，而且费用属于不同的单位。",
      "巴生谷没有找到任何教堂公布自己的婚礼、证婚或礼堂费用。八打灵再也圣依纳爵堂的页面写了程序和清单，没有写费用。计算器网站上的区间是估计，因此不入档。教堂费用一行因此保持「价格尚未找到出处」。下面入档的是国家注册局的民事费用，适用于经注册局登记的教堂婚礼。数字按原文抄录，并附注册局网址和读取日期。",
      "酒店证婚是另一种产品。吉隆坡 Le Méridien 在万豪马来西亚展示页印了注册婚礼配套，每人 RM290+，有效期至 2027 年 12 月 31 日。那是酒店配套，不是教堂费用。它写在 Le Méridien 页和注册说明里，并附展示页网址和读取日期。",
      "巴生谷的基督徒新人也会订宴会厅、摄影师和婚车。那些费用留在各自的页面。这一页存在，是为了不让仪式被悄悄算进酒店晚宴价格。堂区价目入档之后，费用会带着与婚宴价格相同的出处行出现。",
      "注册局费用包括婚姻通知、结婚证书、在教堂由助理注册官主持的登记，以及若干执照费用。有的执照只在申请获批后才收费，页面原文这样写。这些是民事登记费用，不是教堂向新人收取的仪式费或礼堂费。酒店印出的注册婚礼配套也不是教堂费用。",
    ],
  },
  tea: {
    en: [
      "The tea ceremony is a common part of many Chinese weddings in Malaysia. On the wedding morning, or sometimes the evening before, the couple serves tea to elders. The order of serving, the titles used, and whether both families host a round are family practice. Some households keep a strict sequence. Others keep the tea and drop the rest. WedBasket describes this as common practice, not as a rule every family follows.",
      "Hotels sometimes fold a tea room into the banquet package. InterContinental’s 2026 Chinese wedding brochure, for example, includes one function room for the bride and groom as a tea ceremony, changing or crew room. That is a printed inclusion of a dinner package. It is not a separate tea-ceremony price. The prices listed below are published tea-ceremony sets and refreshment packages from TinyPockets and Flavour Premium Deals Shop. No published price was found for a tea-ceremony host or a dai kam jie in the Klang Valley, so that service stays Price not yet sourced.",
      "The photograph on this page shows teapots at a Chinese wedding. It is a Wikimedia Commons image by csss, used under CC BY-SA 2.0, and it is not a photograph of a Kuala Lumpur hotel. Atmosphere pictures on WedBasket are labelled that way so a stock photo is never read as a venue.",
      "Couples who want a tea ceremony inside a hotel usually ask whether the banquet package already includes a holding room, and whether the room is free at the hour the family needs. Those answers live with the hotel. This page only keeps the custom visible, and keeps the missing price honest.",
    ],
    zh: [
      "敬茶是马来西亚许多华人婚礼里常见的一部分。婚礼当天早上，或有时在前一晚，新人向长辈奉茶。奉茶次序、称呼，以及是否两边家庭各有一轮，属于家庭习惯。有的家庭次序很严，有的只保留奉茶、其余从简。婚篮把这写成常见做法，不是每个家庭都必须遵守的规定。",
      "酒店有时把茶叙房间算进婚宴配套。例如 InterContinental 的 2026 年中式婚宴手册，包含一间给新人作敬茶、更衣或工作人员使用的功能房。那是晚宴配套印出的包含项目，不是单独的敬茶价格。下面列出的是 TinyPockets 和 Flavour Premium Deals Shop 公布的敬茶配套与茶点价格。巴生谷没有找到敬茶主持或大妗姐的公开价格，因此该项仍写「价格尚未找到出处」。",
      "这一页的照片是一场华人婚礼上的茶壶。图片来自 Wikimedia Commons，作者 csss，以 CC BY-SA 2.0 使用，不是吉隆坡某家酒店的实拍。婚篮上的气氛照片都会这样标明，避免图库照片被读成场地。",
      "Flavour Premium Deals Shop 的页面同时印了原价和加购价。加购价按页面说明，是在订了糕点之后才适用。店址没有写明。婚篮两行都保留，不把加购价写成唯一的公开价格。TinyPockets 的敬茶配套按盒或按配套印价，最低订量若有印出，也按原文保留。",
      "想在酒店行敬茶的新人，通常会问婚宴配套是否已含准备室，以及家庭需要的时段房间是否空着。答案在酒店那边。这一页只让这项习俗保持可见，并让尚未找到的价格保持诚实。下面的配套价是茶点或茶具，不是主持费。",
    ],
  },
  guodali: {
    en: [
      "Guo da li, 过大礼, is the betrothal gift visit that many Chinese families in Malaysia still hold before the wedding. The groom’s side brings gift baskets to the bride’s family. The contents vary: food, fruit, wine, tea, and sometimes jewellery or cash gifts, depending on the two families. Some households keep a full tray count. Others send a shorter list. This page treats the visit as common practice. It is not a legal requirement, and it is not a price list.",
      "A practical checklist, drawn from what families commonly discuss, looks like this. Confirm the date with both households. Agree which gifts will be offered and which will be returned or shared. Decide who carries the trays. Ask whether the bride’s family will prepare a return gift. Plan transport, because baskets are bulky. None of those steps has a sourced hire fee in this archive. Gift-basket shops publish their own catalogues; those catalogues have not been filed yet.",
      "Guo da li is easy to confuse with the wedding banquet budget. The baskets are a family exchange. The dinner is a venue contract. Mixing the two produces a total that no sheet printed. WedBasket keeps the checklist here and the banquet prices on the venue pages.",
      "The prices below are published guo da li and hui li gift sets from Patisserie Rui, TinyPockets and Flavour Premium Deals Shop. Each line keeps the shop’s own wording, including a starting price or an original price when that is what the page printed. The checklist stays separate from those shop prices.",
    ],
    zh: [
      "过大礼是马来西亚许多华人家庭在婚礼前仍会进行的聘礼拜访。男方把礼篮送到女方家。内容因两家而异：食物、水果、酒、茶，有时还有首饰或礼金。有的家庭维持完整的抬数，有的只送较短的清单。这一页把这次拜访写成常见做法。它不是法律要求，也不是价目表。",
      "一份从家庭常讨论的事项整理出来的实用清单，大致如下。与两边家庭确认日期。约定哪些礼物送出、哪些回礼或分享。决定谁抬礼篮。询问女方是否准备回礼。安排交通，因为礼篮体积大。这些步骤在本档案里都还没有找到出处的租用费用。礼篮店有自己的目录；那些目录尚未入档。",
      "过大礼很容易和婚宴预算混在一起。礼篮是家庭之间的往来。晚宴是与场地的合约。把两者加在一起，会得到任何价目都没有印过的总数。婚篮把清单留在这里，把婚宴价格留在场地页。",
      "下面的价格是 Patisserie Rui、TinyPockets 和 Flavour Premium Deals Shop 公布的过大礼与回礼配套。每一行保留店家原文，包括页面只写起价或原价的情况。清单与这些店价分开。",
      "Patisserie Rui 写的是每盒起价，并写最低十八盒，价格随定制内容变化。TinyPockets 把迷你盒和普通盒分开标价。Flavour 的页面印了原价和加购价，店址没有写明。这些都不是聘金，也不是婚宴席价。家庭之间的礼金若没有公开价目，本页不补数字。回礼配套若印了价格，也按原文列出，并与过大礼礼盒分开，因为两家送出的方向不同。清单上的日期、抬礼和交通，仍然没有找到出处的服务费。店家页面读取于 2026 年 12 月 22 日。价格若日后更改，这一页要等新的公开页面入档后才会改。",
    ],
  },
  cars: {
    en: [
      "Wedding cars in the Klang Valley are usually hired for the morning movement: the groom’s party to the bride’s home, the couple to the tea ceremony or the church, and later to the banquet. Some families use one decorated car. Others use a small convoy. The decoration, the waiting time, and whether the driver stays through the portrait session are hire terms, not customs that every family shares.",
      "Grandpride in Petaling Jaya publishes wedding and family car rates on its own guide and rates page. Those figures are listed below as published, per hour or per day, with the URL and the date read. Other Klang Valley wedding-car firms appear to quote privately, so their prices stay Price not yet sourced. A draft guide marked not public was not used.",
      "A hotel banquet sheet sometimes mentions a parking space for the bridal car. InterContinental’s brochure includes one VIP parking space at the porte-cochère. That is a parking inclusion, not a car-hire price. The distinction matters when a couple adds a car quote to a dinner quote.",
      "This page exists so transport is not forgotten, and so a missing price is visible. When a hire sheet is filed, the rate will carry the operator’s name, the URL, and the date it was read, the same way banquet prices do.",
      "A hire conversation usually covers the hours the car is held, the number of stops, whether ribbons or flowers are included, and what happens if the morning runs late. Those terms belong on the operator’s own sheet. WedBasket will not turn a social-media caption into a rate. The banquet pages already show which hotels print a bridal-car parking space. Parking and hire are different lines.",
      "Until a sheet is filed, the useful comparison is the route itself: home, tea ceremony or church, portrait stop, banquet. A couple can write that route down and ask each operator to price the same route. The index can then file the replies only if the operator publishes them.",
    ],
    zh: [
      "巴生谷的婚车，通常租来应付早上的路程：男方队伍到女方家，新人去敬茶或教堂，之后再到宴会。有的家庭用一辆布置过的车，有的用小型车队。装饰、等候时间，以及司机是否留到拍摄结束，属于租用条款，不是每个家庭都相同的习俗。",
      "八打灵再也的 Grandpride 在自己的指南和价目页公布了婚车与家庭用车费率。下面按原文列出，按小时或按天，并附网址和读取日期。巴生谷其他婚车公司看来是私下报价，因此它们的价格仍写「价格尚未找到出处」。标为未公开的草稿指南没有采用。",
      "酒店婚宴价目有时会提到新娘车的停车位。InterContinental 的手册包含门廊处一个贵宾停车位。那是停车包含项目，不是租车价格。新人把车资加到晚宴报价上时，这个区别很重要。",
      "这一页存在，是为了不让交通被忘掉，也让缺失的价格看得见。租车价目入档之后，费率会带着业者名称、网址和读取日期，与婚宴价格同一写法。",
      "租车时通常要问清楚：车子保留几个小时、停几站、是否包含彩带或花饰，以及早上行程延误时怎么算。这些条款应写在业者自己的价目上。婚篮不会把社交帖子的说明写成费率。婚宴页已经写明哪些酒店印了新娘车停车位。停车和租车是两行不同的费用。",
      "价目入档之前，有用的比较是路线本身：家、敬茶或教堂、拍摄点、宴会。新人可以写下同一条路线，请各家业者按同一条路线报价。只有业者自己公布的答复，索引才会入档。",
    ],
  },
  budget: {
    en: [
      "A banquet budget that starts from a sourced per-table price is a multiplication, not a quote. If a hotel prints RM2,788 nett per table and a couple plans 25 tables, the dinner line is 25 times that printed figure, before any item the sheet lists as extra. Corkage, extra hours, and a change of menu sit outside that multiplication unless the sheet includes them.",
      "The cheat sheet on this page uses only current, sourced, per-table banquet prices. Stale showcase figures are left out of the bands. Per-person Conservatory prices are left out of the per-table bands, because multiplying a per-person price by tables would invent a table price the hotel did not print. Studio packages are a different unit again.",
      "Price bands used here are under RM2,500, RM2,500 to RM3,499, RM3,500 to RM4,499, and RM4,500 and above, all per table, in the tax language the venue printed. A nett price and a ++ price can sit in the same band and still not be the same kind of number. The band is a finding aid. The venue page is the sheet.",
      "A full wedding budget also has church or ROM costs, photography, cars, attire, and gifts. Those lines stay blank until a source is filed. Adding a guessed car fee to a sourced dinner price would make the total look complete and would make it false.",
    ],
    zh: [
      "从已找到出处的每席价格出发的婚宴预算，是乘法，不是报价。若酒店印了每席净价 RM2,788，新人计划 25 席，晚宴一行就是 25 乘以这个印出的数字，另加价目列为额外的项目。开瓶费、超时和换菜单，除非价目写明包含，否则不在这次乘法里。",
      "这一页的对照表只用现行、有出处、按席计价的婚宴价格。过期的展示数字不进入区间。Conservatory 的每位价格也不进入每席区间，因为用每位价格乘席数，会编出酒店没有印过的每席价格。摄影配套又是另一种单位。",
      "这里使用的价格区间是每席低于 RM2,500、RM2,500 至 RM3,499、RM3,500 至 RM4,499，以及 RM4,500 及以上，税项写法按场地原文。净价和 ++ 可以落在同一区间，仍然不是同一种数字。区间是查找工具。场地页才是价目。",
      "完整的婚礼预算还有教堂或注册费用、摄影、婚车、服装和礼品。这些行在有出处之前保持空白。把猜测的车资加到已找到出处的晚宴价格上，会让总数看起来完整，也会让它变成假的。",
    ],
  },
  faq: {
    en: [
      "WedBasket answers a narrow question: what did this venue or studio print, on which page, and on which date. It does not answer whether a hotel will honour that figure on a particular Saturday. A published sheet can change. The date beside the price is the date the file was read.",
      "Nett, plus, and plus-plus are kept as printed. A plus price is not rewritten as nett. A per-person price is not rewritten as a table price. If a page shows a discount and hides the original price, the discount is not turned into a price.",
      "Price not yet sourced means the saved page or PDF does not contain a package price. It does not mean the venue is free, and it does not mean the venue refused to quote. It means WedBasket does not have a public figure it can cite.",
      "An enquiry is saved for the WedBasket desk, which follows up with you about the venue you asked about. Your details are not posted on the site and are not sent to analytics. On the preview site, an enquiry is saved as a test and nobody follows it up.",
      "A couple comparing two hotels should open both venue pages and read the tax line before subtracting one price from the other. A restaurant nett price and a hotel plus price can look close and still settle differently once the bill is written. The price guide keeps medians inside one basis for that reason. Mixing bases into one average would invent a figure no sheet printed.",
      "Studios are compared on package price, not on banquet tables. A pre-wedding session priced as a package is not a per-table dinner. Outstation fees printed by Unplanned Moments are Malaysia fees on that studio’s page. An overseas country price is not printed there, so none is shown.",
      "Church, tea ceremony, guo da li and wedding-car pages are guides to common practice. They stay useful while the fee is unsourced. When a parish, a gift shop, or a car operator publishes a sheet, that sheet can be filed with a URL and a date. Until then the blank price is the accurate line.",
      "Chinese and English pages describe the same file. The Chinese name 婚篮 sits beside WedBasket in the wordmark and the title. Cultural notes on tea ceremony and guo da li describe common practice. Families differ, and the notes are not instructions.",
    ],
    zh: [
      "婚篮回答的是一个窄问题：这家场地或摄影室印了什么，印在哪一页，读取日期是哪一天。它不回答酒店会不会在某个星期六兑现这个数字。公布的价目可以更改。价格旁边的日期，是文件被读取的日期。",
      "净价、加号和双加号按原文保留。加号价格不会被改写成净价。每位价格不会被改写成每席价格。若页面只写折扣、不写原价，折扣不会被变成价格。",
      "「价格尚未找到出处」的意思是，保存的页面或 PDF 没有配套价格。它不表示场地免费，也不表示场地拒绝报价。它表示婚篮没有可以引用的公开数字。",
      "查询会保存给婚篮查询台，由查询台就你所问的场地跟进。你的资料不会出现在网站上，也不会送进分析工具。在预览站送出的查询只作测试保存，不会有人跟进。",
      "中文页和英文页描述同一份档案。中文名「婚篮」与 WedBasket 一起出现在字标和标题里。敬茶和过大礼的说明写的是常见做法。家庭各有不同，这些说明不是指示。",
      "比较两家酒店时，应先打开两页场地页，先读税项，再决定能不能相减。餐厅净价和酒店加号价格看起来接近，账单写出来仍可能不同。价格指南因此只在同一种计价方式里计算中位数。把不同口径混成一个平均数，会编出任何价目都没有印过的数字。",
      "摄影室按配套价格比较，不按婚宴席数比较。婚纱配套不是每席晚宴。Unplanned Moments 印出的外地费用是该页上的马来西亚费用。页面没有印某个海外国家的价格，因此本站也不写。",
      "教堂、敬茶、过大礼和婚车页是常见做法的说明。费用尚未找到出处时，这些页仍然有用。堂区、礼篮店或租车业者公布价目之后，可以带着网址和日期入档。在那之前，空白的价格行才是准确的写法。",
    ],
  },
};

export function essay(key: string, locale: Locale): string[] {
  const item = ESSAYS[key];
  if (!item) return [];
  return localizeList(locale, item);
}
