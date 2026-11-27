// ============================================================
// APP LOGIC: DREAM CITY INTERACTIVE STORY & QUIZ
// ============================================================

const QUIZ_DATA = {
  chapters: [
    // CHAPTER 1
    {
      id: 1,
      name: "บทที่ 1 • ตื่นขึ้นในเมืองไร้สี",
      title: "บทที่ 1 ตื่นขึ้นในเมืองไร้สี",
      subtitle: "ทุกอย่างรอบตัวเธอเป็นสีเทา แต่มือของเธอยังขยับได้ และยังมีอะไรให้ทำอีกเยอะ",
      symbol: "🌌",
      art: "assets/seen1.gif",
      video: "assets/seen1.mp4", // used when this file exists (much lighter than the GIF)
      completeQuote: "ดูเหมือนคุณกำลังตื่นเต้นกับเส้นทางที่คุณเลือกนะ",
      rabbitQuote: "“การเดินทางของเรายังอีกยาวไกล อย่าพึ่งท้อแล้วไปกันต่อ!”",
      colorPercent: 20,
      scenes: [
        {
          id: "1-1",
          icon: "👁️",
          title: "“เธอลืมตาตื่นขึ้นมา”",
          context: "ดวงไฟลอยมาใกล้ ๆ แล้วกระซิบว่า \"เหลือเวลาถึงคืนนี้เท่านั้นนะ ช่วยเมืองนี้ด้วย\" สิ่งแรกที่เธอทำคือ...",
          options: [
            { text: "หยิบชอล์กขึ้นมาแล้วลงสีบนกำแพง", branch: "DGA" },
            { text: "เดินดูป้ายที่ตัวอักษรซีดจนอ่านไม่ออก แล้วลองจัดใหม่ให้อ่านง่ายขึ้น", branch: "DGD" },
            { text: "ถามดวงไฟว่าเมืองนี้มีกติกาอะไร แล้วจะผ่านด่านไปได้ยังไง", branch: "IGD" },
            { text: "ลองดันของรอบตัวเบา ๆ ว่าทำไมทุกอย่างถึงนิ่งสนิทแบบนี้", branch: "AFX" },
            { text: "ตะโกนเรียกคนในเมืองให้มารวมกันที่จัตุรัส", branch: "DEN" }
          ]
        },
        {
          id: "1-2",
          icon: "🎒",
          title: "“ของที่เธอเอาติดตัวมา”",
          context: "ดวงไฟบอกว่าพกไปได้แค่ชิ้นเดียว เธอเลือกหยิบ...",
          options: [
            { text: "สมุดสเก็ตช์ที่วาดได้ไม่มีวันหมดหน้า", branch: "DGA" },
            { text: "ชุดสีกับตัวอักษรวิเศษที่ทำให้อะไรก็ดูเข้าที่เข้าทาง", branch: "DGD" },
            { text: "ตลับเกมเก่า ๆ ที่ยังไม่มีใครรู้วิธีเล่น", branch: "IGD" },
            { text: "กล้องฟิล์มที่ถ่ายแล้วภาพเคลื่อนไหวได้", branch: "AFX" },
            { text: "ไมโครโฟนที่เสียงดังไปทั่วทั้งเมือง", branch: "DEN" }
          ]
        },
        {
          id: "1-3",
          icon: "🛤️",
          title: "“คุณถึงทางแยกห้าสาย”",
          context: "ปลายจัตุรัสมีถนนห้าสาย แต่ละสายมีกลิ่นกับเสียงไม่เหมือนกัน เธอเดินเข้าสายไหนก่อน",
          options: [
            { text: "สายที่ผนังทั้งสองข้างเต็มไปด้วยภาพวาด", branch: "DGA" },
            { text: "สายที่เต็มไปด้วยป้ายร้านและโลโก้", branch: "DGD" },
            { text: "สายที่มีเสียงเกมกับแสงไฟหลากสี", branch: "IGD" },
            { text: "สายที่มีเสียงเครื่องฉายหนังกับควันเอฟเฟกต์", branch: "AFX" },
            { text: "สายที่มีเสียงเพลงและผู้คนมายืนรวมกัน", branch: "DEN" }
          ]
        }
      ]
    },

    // CHAPTER 2
    {
      id: 2,
      name: "บทที่ 2 • ปัญหาของชาวเมือง",
      title: "บทที่ 2 ปัญหาของชาวเมือง",
      subtitle: "เดินไปได้ไม่กี่ก้าว เธอก็เจอคนที่ต้องการความช่วยเหลือทุกมุมถนน",
      symbol: "🏙️",
      art: "assets/seen2.gif",
      video: "assets/seen2.mp4", // used when this file exists (much lighter than the GIF)
      completeQuote: "ไม่ว่าใคร ๆ ก็มีปัญหากันทั้งนั้น คุณว่าไหม?",
      rabbitQuote: "“แต่ไม่เป็นไรนะ ทุกปัญหารล้วนมีทางออก ขอแค่ค้นพบให้เจอ”",
      colorPercent: 40,
      scenes: [
        {
          id: "2-1",
          icon: "🌉",
          title: "“สะพานที่พังครึ่งหนึ่ง”",
          context: "สะพานข้ามแม่น้ำพังไปครึ่งทาง ฝั่งโน้นมีคนรออยู่ เธอจะข้ามไปอย่างไร",
          options: [
            { text: "วาดสะพานขึ้นมาใหม่ด้วยเส้นและสีในแบบของเธอ", branch: "DGA" },
            { text: "ทำป้ายเตือนกับป้ายบอกทางอ้อม ให้ทุกคนเดินตามได้โดยไม่งง", branch: "DGD" },
            { text: "ไขกลไกของสะพานให้กลับมาทำงานอีกครั้ง", branch: "IGD" },
            { text: "ทำภาพสะพานที่ค่อย ๆ ประกอบตัวเองขึ้นมาให้ทุกคนเห็น", branch: "AFX" },
            { text: "ชวนชาวเมืองมาช่วยกันซ่อม แล้วจัดเป็นงานฉลองเล็ก ๆ", branch: "DEN" }
          ]
        },
        {
          id: "2-2",
          icon: "😢",
          title: "“เด็กน้อยร้องไห้”",
          context: "เด็กคนหนึ่งนั่งร้องไห้อยู่ข้างทาง เธอบอกว่าตัวการ์ตูนที่รักที่สุดหายไปจากเมืองแล้ว เธอจะช่วยปลอบหนูน้อยยังไง",
          options: [
            { text: "วาดตัวการ์ตูนตัวนั้นขึ้นมาใหม่ให้", branch: "DGA" },
            { text: "ทำสติกเกอร์ โปสเตอร์ และของที่ระลึกให้เธอเก็บไว้", branch: "DGD" },
            { text: "สร้างเกมเล็ก ๆ ให้เธอได้เล่นกับตัวการ์ตูนตัวนั้น", branch: "IGD" },
            { text: "ทำให้ตัวการ์ตูนมีชีวิตขึ้นมา เดินและพูดกับเธอได้", branch: "AFX" },
            { text: "ชวนเด็ก ๆ คนอื่นมานั่งล้อมวงฟังเรื่องของตัวการ์ตูนตัวนั้น", branch: "DEN" }
          ]
        },
        {
          id: "2-3",
          icon: "☕",
          title: "“ร้านเก่าแก่ที่ใกล้ปิด”",
          context: "เจ้าของร้านเก่าแก่เล่าว่า ไม่มีใครรู้จักร้านเขาแล้ว เธอจะตอบเขาว่า...",
          options: [
            { text: "“หนูจะวาดภาพให้ร้านนี้มีเอกลักษณ์ไม่เหมือนใคร”", branch: "DGA" },
            { text: "“หนูจะทำแบรนด์ใหม่ให้ ตั้งแต่โลโก้ไปจนถึงป้ายหน้าร้าน”", branch: "DGD" },
            { text: "“หนูจะทำให้การเดินเข้าร้านเป็นเหมือนเล่นเกมสนุก ๆ”", branch: "IGD" },
            { text: "“หนูจะทำคลิปแนะนำร้านที่ดูแล้วขนลุก”", branch: "AFX" },
            { text: "“หนูจะจัดงานแล้วช่วยโปรโมตให้คนแห่กันมา”", branch: "DEN" }
          ]
        }
      ]
    },

    // CHAPTER 3
    {
      id: 3,
      name: "บทที่ 3 • ย่านของเธอ",
      title: "บทที่ 3 ย่านของเธอ",
      subtitle: "ดวงไฟพาเธอเดินเข้าไปในย่านที่ใกล้ตัวเธอที่สุด เผยความถนัดและหัวใจที่แท้จริง",
      symbol: "🎨",
      art: "assets/seen3.gif",
      video: "assets/seen3.mp4", // used when this file exists (much lighter than the GIF)
      completeQuote: "ทุกการเดินทางล้วนเจอสิ่งที่ 'ชอบ' และ 'ไม่ชอบ' เพื่อให้เราเติบโต",
      rabbitQuote: "“อย่ายอมแพ้จนกว่าจะเจอ สีของความฝันละ!”",
      colorPercent: 60,
      scenes: [
        // District Scene dynamically matched, plus Stone Gate Trial
        {
          id: "3-1",
          icon: "🌈",
          title: "“ย่านแห่งความฝันของคุณ”",
          context: "ผู้คนในย่านนี้กำลังรอการมาถึงของคุณ ผู้ดูแลย่านเดินเข้ามาถามว่า...",
          options: [
            { text: "สร้างตัวละครและคอนเซ็ปต์อาร์ตที่ทุกคนจดจำไม่รู้ลืม", branch: "DGA" },
            { text: "ออกแบบภาพลักษณ์ แบรนด์ และระบบสื่อสารที่เฉียบคม", branch: "DGD" },
            { text: "คิดค้นระบบและเกมเพลย์สุดตื่นเต้นที่ผู้เล่นวางไม่ลง", branch: "IGD" },
            { text: "เนรมิตภาพเคลื่อนไหวและสเปเชียลเอฟเฟกต์สะกดสายตา", branch: "AFX" },
            { text: "สร้างสรรค์โชว์และเรื่องราวที่ส่งต่อรอยยิ้มสู่ผู้คนนับพัน", branch: "DEN" }
          ]
        },
        {
          id: "3-2",
          icon: "⛩️",
          title: "“ด่านทดสอบหน้าประตูหินผา”",
          context: "ไม่ว่าเธอจะเดินมาจากย่านไหน ทุกคนต้องเจอประตูหินบานใหญ่ก่อนไปต่อ ประตูถามว่า “เธอพร้อมฝึกอะไรทุกวัน”",
          options: [
            { text: "วาดรูป และสังเกตโลกรอบตัวให้ละเอียดขึ้น", branch: "DGA" },
            { text: "จัดองค์ประกอบ สี และตัวอักษรให้ลงตัว", branch: "DGD" },
            { text: "คิดเป็นระบบ เป็นขั้นเป็นตอน และแก้ปริศนา", branch: "IGD" },
            { text: "ทำให้ภาพเคลื่อนไหว และดูสมจริงมีชีวิต", branch: "AFX" },
            { text: "พูด เล่าเรื่อง และประสานคนให้ไปทางเดียวกัน", branch: "DEN" }
          ]
        }
      ]
    },

    // CHAPTER 4
    {
      id: 4,
      name: "บทที่ 4 • เพื่อนร่วมทาง",
      title: "บทที่ 4 เพื่อนร่วมทาง",
      subtitle: "ประตูหินเปิดออก และเธอไม่ได้เดินต่อคนเดียวอีกแล้ว",
      symbol: "🤝",
      art: "assets/seen4.gif",
      video: "assets/seen4.mp4", // used when this file exists (much lighter than the GIF)
      completeQuote: "ระหว่างทางเราอาจได้พบเจอมิตรภาพและความสัมพันธ์ที่แสนมีค่า",
      rabbitQuote: "“เราสามารถทำเรื่องที่ดูเหมือนฝันได้อย่างง่ายดาย หากเราทำไปด้วยกัน”",
      colorPercent: 80,
      scenes: [
        {
          id: "4-1",
          icon: "🤝",
          title: "“เจอเพื่อนสี่คน”",
          context: "ที่ลานน้ำพุ เธอเจอนักเดินทางอีกสี่คน แต่ละคนมีของที่ตัวเองยังทำไม่ได้ เธอเลือกเป็นคนที่...",
          options: [
            { text: "ช่วยวาดภาพให้ทุกคนเห็นภาพฝันตรงกัน", branch: "DGA" },
            { text: "ทำไกด์และจัดวางทุกอย่างให้ดูเป็นระเบียบ", branch: "DGD" },
            { text: "คิดวิธีและวางระบบให้ทุกคนทำงานด้วยกันแล้วสนุก", branch: "IGD" },
            { text: "ทำตัวอย่างแอนิเมชันสั้น ๆ ให้เห็นว่าผลงานจะออกมาหน้าตาแบบไหน", branch: "AFX" },
            { text: "เป็นคนกลางที่ทำให้ทุกคนมีพลังใจและอยากเดินต่อไปด้วยกัน", branch: "DEN" }
          ]
        },
        {
          id: "4-2",
          icon: "👥",
          title: "“เพื่อนเห็นไม่ตรงกัน”",
          context: "กลางทางมีสองแยก ทีมเถียงกันว่าจะไปทางไหน เธอทำอะไร?",
          options: [
            { text: "วาดแผนที่ให้เห็นภาพว่าแต่ละทางไปไหนบ้าง", branch: "DGA" },
            { text: "ทำตารางเปรียบเทียบข้อดีข้อเสียให้ตัดสินใจง่ายขึ้น", branch: "DGD" },
            { text: "เสนอให้ลองทดสอบเดินไปทั้งสองทางแล้วเก็บข้อมูล", branch: "IGD" },
            { text: "ทำภาพจำลองให้เห็นว่าปลายทางของแต่ละทางเป็นยังไง", branch: "AFX" },
            { text: "รับฟังทุกคนอย่างเข้าใจ แล้วหาจุดที่ทุกคนแฮปปี้ร่วมกัน", branch: "DEN" }
          ]
        }
      ]
    },

    // CHAPTER 5
    {
      id: 5,
      name: "บทที่ 5 • คืนเทศกาล",
      title: "บทที่ 5 คืนเทศกาล",
      subtitle: "ฟ้ามืดลงแล้ว ไฟทั่วเมืองเริ่มติด เหลือแค่เวทีใหญ่ที่ยังว่างอยู่",
      symbol: "✨",
      art: "assets/seen5.gif",
      video: "assets/seen5.mp4", // used when this file exists (much lighter than the GIF)
      completeQuote: "เมื่อค้นพบสิ่งที่ซ่อนอยู่ สีที่แท้จริงของคุณจะปรากฏ",
      rabbitQuote: "“แต่นี่ยังไม่ใช่จุดสิ้นสุดหรอกนะ.... คุณต้องไปรับบัตรผ่านนักผจญภัยก่อน!”",
      colorPercent: 90, // the last 10% comes back in the paint mini-game
      scenes: [
        {
          id: "5-1",
          icon: "🎪",
          title: "“ขึ้นเวทีใหญ่”",
          context: "เวทีว่างเปล่ากำลังรอเธออยู่ ไฮไลต์ที่เธออยากมอบให้ทั้งเมืองคือ...",
          options: [
            { text: "ภาพวาดและคอนเซ็ปต์อาร์ตขนาดยักษ์ที่คนทั้งเมืองเงยหน้ามองด้วยความทึ่ง", branch: "DGA" },
            { text: "ภาพลักษณ์ใหม่ของเมือง ที่ทำให้ทุกมุมดูมีสไตล์และเอกลักษณ์เดียวกัน", branch: "DGD" },
            { text: "เกมและระบบอินเทอร์แอคทีฟที่คนทั้งเมืองเข้ามาเล่นและแข่งขันพร้อมกัน", branch: "IGD" },
            { text: "โชว์ภาพเคลื่อนไหวและวิชวลเอฟเฟกต์ที่ทำให้ทั้งลานตะลึงตาค้าง", branch: "AFX" },
            { text: "การแสดงสด มินิคอนเสิร์ต และทอล์กโชว์ที่ทุกคนมีส่วนร่วมได้", branch: "DEN" }
          ]
        },
        {
          id: "5-2",
          icon: "🌟",
          title: "“สีกลับมาแล้ว”",
          context: "เมื่อสีค่อย ๆ กลับมาทั่วเมือง ผู้คนหันมามองเธอ เธออยากให้พวกเขาจำเธอว่าเป็นใคร",
          options: [
            { text: "ผู้ให้กำเนิดตัวละครและโลกแฟนตาซีที่ทุกคนหลงรัก", branch: "DGA" },
            { text: "ผู้ออกแบบและสร้างอัตลักษณ์ที่ทำให้เมืองนี้ดูดีและมีคุณค่า", branch: "DGD" },
            { text: "ผู้สร้างโลกและกติกาเกมที่ทำให้ทุกคนได้หัวเราะและท้าทาย", branch: "IGD" },
            { text: "ผู้เนรมิตสิ่งที่เป็นไปไม่ได้ให้มีชีวิตโลดแล่นบนผืนจอ", branch: "AFX" },
            { text: "ผู้เชื่อมโยงและจุดประกายรอยยิ้มให้ผู้คนมารวมใจกัน", branch: "DEN" }
          ]
        }
      ]
    }
  ]
};

// 5 ARCHETYPES METADATA & CONTENT
const ARCHETYPES = {
  DGA: {
    code: "DGA",
    name: "นักรังสรรค์จินตนาการ",
    quote: "“ภาพวาดของเธอคือสีแรกที่ย้อมเมืองให้กลับมามีชีวิต ทุกคนเงยหน้ามองแล้วพูดตรงกันว่า 'นี่แหละ โลกที่เราเคยฝันถึง'”",
    tags: ["CREATIVE", "CURIOUS", "EXPRESSIVE", "DREAMER"],
    description: "คุณคือผู้มีจินตนาการไร้ขอบเขต มองเห็นความเป็นไปได้ในสิ่งธรรมดา และเปลี่ยนแรงบันดาลใจรอบตัวให้กลายเป็นสิ่งสร้างสรรค์ที่ไม่เหมือนใคร คุณรักอิสระทางความคิด กล้าที่จะแตกต่าง และเชื่อว่าโลกใบนี้ยังมีเรื่องราวอีกมากมายที่รอให้คุณรังสรรค์ขึ้นมาบนผืนผ้าใบ",
    careers: "Illustrator, Concept Artist, Character Designer, Webtoon / Comic Artist, Storyboard Artist, Background Artist, Art Toy Designer, Sticker / LINE Creator, Children's Book Illustrator, Visual Development Artist",
    faculty: "สาขา Digital Arts",
    color: "#A855F7",
    accessory: "🎨",
    image: "cards/char_dga.webp",
    aura: "radial-gradient(circle, rgba(168, 85, 247, 0.55) 0%, rgba(216, 180, 254, 0.3) 60%, transparent 100%)"
  },

  DGD: {
    code: "DGD",
    name: "นักสร้างอัตลักษณ์แห่งธานี",
    quote: "“ภาพลักษณ์ใหม่ที่เธอออกแบบ ทำให้ทั้งเมืองมีหน้าตาเป็นของตัวเอง ไม่มีใครสับสนอีกแล้วว่าที่นี่คือที่ไหน”",
    tags: ["STRATEGIC", "AESTHETIC", "PRECISE", "INNOVATIVE"],
    description: "คุณคือผู้เชี่ยวชาญการจัดระบบความงาม แปลงโจทย์และความคิดให้เป็นรูปธรรมที่เฉียบคม มีเซนส์เรื่องสุนทรียศาสตร์และสัดส่วนที่ลงตัว เข้าใจอารมณ์ของผู้รับสาร และรู้วิธีทำให้แบรนด์มีตัวตนอันโดดเด่น",
    careers: "Graphic Designer, Brand Identity Designer, Art Director, UI Designer, Packaging Designer, Editorial Designer, Social Media Designer, Motion Graphic Designer, Key Visual Designer, Creative Director",
    faculty: "สาขา Digital Graphic Design",
    color: "#2563EB",
    accessory: "📐",
    image: "cards/char_dgd.webp",
    aura: "radial-gradient(circle, rgba(37, 99, 235, 0.5) 0%, rgba(147, 197, 253, 0.3) 60%, transparent 100%)"
  },

  IGD: {
    code: "IGD",
    name: "นักสร้างเป้าหมายแห่งเกม",
    quote: "“ทั้งเมืองกลายเป็นสนามเล่นของเธอ ทุกคนหัวเราะ ตื่นเต้น และไม่มีใครอยากให้เกมจบลง”",
    tags: ["LOGICAL", "CHALLENGER", "PLAYFUL", "VISIONARY"],
    description: "คุณคือผู้มองโลกเป็นเกมกระดานขนาดยักษ์ รักการคิดเป็นระบบ ไขปริศนากลไก และชอบความท้าทาย คุณมีความสุขเมื่อเห็นผู้คนสนุกสนาน ตื่นเต้น และดื่มด่ำไปกับโลกเสมือนจริงที่คุณสรรค์สร้างขึ้นมา",
    careers: "Game Designer, Level Designer, Game Artist, UI/UX Designer for Games, VR / AR Creator, Game Producer, Narrative Designer, Technical Artist, Playtest Designer, Esports Content Producer",
    faculty: "สาขา Interactive and Game Design",
    color: "#16A34A",
    accessory: "🎮",
    image: "cards/char_igd.webp",
    aura: "radial-gradient(circle, rgba(22, 163, 74, 0.5) 0%, rgba(134, 239, 172, 0.3) 60%, transparent 100%)"
  },

  AFX: {
    code: "AFX",
    name: "ผู้มอบชีวิตแด่ภาพ",
    quote: "“ภาพเคลื่อนไหวและเอฟเฟกต์ของเธอ สะกดทุกสายตาในเมืองให้หยุดนิ่งด้วยมนตร์เสน่ห์แห่งการเคลื่อนไหว”",
    tags: ["DYNAMIC", "IMAGINATIVE", "PATIENT", "MAGICIAN"],
    description: "คุณคือผู้มองเห็นจังหวะชีวิตในการเคลื่อนไหว มีความประณีต อดทน และมีสายตาที่เฉียบคมในการจัดแสงเงาและมิติภาพ คุณรักการเนรมิตสิ่งไม่มีชีวิตให้ขยับได้ และสร้างความตื่นตาตื่นใจผ่านเทคโนโลยีวิชวลระดับสากล",
    careers: "2D Animator, 3D Animator, 3D Modeler, Storyboard Artist, Compositor, Motion Capture Specialist, Lighting & Rendering Artist, Rigging Artist, VFX Artist, Technical Director",
    faculty: "สาขา Animation & Visual Effects",
    color: "#F97316",
    accessory: "🎬",
    image: "cards/char_afx.webp",
    aura: "radial-gradient(circle, rgba(249, 115, 22, 0.5) 0%, rgba(253, 186, 116, 0.3) 60%, transparent 100%)"
  },

  DEN: {
    code: "DEN",
    name: "ดวงอาทิตย์แห่งรอยยิ้ม",
    quote: "“เสียงและพลังงานของเธอ ปลุกเมืองที่หลับใหลให้กลับมาส่งเสียงหัวเราะและมีชีวิตชีวาอีกครั้ง”",
    tags: ["ENERGETIC", "CHARISMATIC", "STORYTELLER", "INSPIRING"],
    description: "คุณคือดวงอาทิตย์เคลื่อนที่ มีพลังงานบวกเหลือล้น เข้าใจจิตวิทยาของผู้ฟัง และมีพรสวรรค์ในการสื่อสาร คุณรู้วิธีเปลี่ยนบรรยากาศที่เงียบเหงาให้กลายเป็นเวทีแห่งความสุขที่ทุกคนจดจำ",
    careers: "Content Creator, Live Streamer / Influencer, Digital Media Producer, Creative Show Host, Sound Designer, Music Producer, Event Director, Entertainment Strategist",
    faculty: "สาขา Digital Entertainment",
    color: "#EC4899",
    accessory: "🎤",
    image: "cards/char_den.webp",
    aura: "radial-gradient(circle, rgba(236, 72, 153, 0.5) 0%, rgba(249, 168, 212, 0.3) 60%, transparent 100%)"
  }
};

// ============================================================
// MAIN APPLICATION STATE CONTROLLER
// ============================================================
class DreamCityApp {
  constructor() {
    this.scores = { DGA: 0, DGD: 0, IGD: 0, AFX: 0, DEN: 0 };
    this.currentChapterIndex = 0;
    this.currentSceneIndex = 0;
    this.colorProgress = 0; // 0 to 100

    // User Form Data
    // User Form Data (all optional, empty = not answered)
    this.userData = { nickname: "", grade: "", track: "", province: "", source: "" };

    this.init();
  }

  init() {
    this.bindGlobalNavigation();
    this.bindStoryIntroSteps();
    this.bindMiniGames();
    this.characterCard = (typeof CharacterCard !== 'undefined') ? new CharacterCard(this) : null;
    this.bindFormElements();
    this.bindResultCardActions();
    this.updateCityColorState(0);
    this.startLandingMascot();
  }

  // Keep the walking mascot GIF standing in its spot on the first screen.
  // The GIF lives outside .app-viewport (so its black background can be
  // screen-blended away), so we follow the placeholder box every frame.
  startLandingMascot() {
    const img = document.getElementById('landingMascot');
    const backdrop = document.getElementById('ccBackdrop');
    const glow = document.getElementById('ccMascotGlow');
    const machineImg = document.getElementById('ticketMachineImg');
    const slotHead = document.querySelector('#screenTicketPrint .slot-head');
    const card = document.querySelector('#screenChapterComplete .chapter-complete-card');
    if (!img) return;

    // GIF frame is 360 x 640.
    const FRAME_W = 360, FRAME_H = 640;

    // Screens that show the guide light, and where it stands on each
    // x = horizontal centre (0-1 of the spot), drop = px below the spot bottom
    // visible = how many frame rows fit in the spot (smaller = bigger mascot)
    // maxH = largest size in px; staying near the GIF's own 640px keeps it sharp
    const SPOTS = {
      screenLanding: { el: document.getElementById('landingMascotSpot'), x: 0.56, drop: 14, visible: 330, maxH: Infinity },
      screenChapterComplete: { el: document.getElementById('completeMascotSpot'), x: 0.5, drop: 0, visible: 470, maxH: FRAME_H * 0.85 }
    };

    const place = () => {
      const screen = document.body.dataset.screen;
      const conf = SPOTS[screen];
      const spot = conf && conf.el;
      // read every size first, then write styles (avoids forced re-layouts)
      const r = spot ? spot.getBoundingClientRect() : null;
      const cRect = (backdrop && card && screen === 'screenChapterComplete') ? card.getBoundingClientRect() : null;
      const sRect = (machineImg && slotHead && screen === 'screenTicketPrint') ? slotHead.getBoundingClientRect() : null;
      const vw = window.innerWidth, vh = window.innerHeight;
      if (spot) {
        if (r.height > 0) {
          const h = Math.min(r.height * FRAME_H / conf.visible, vh * 1.1, conf.maxH);
          const w = h * FRAME_W / FRAME_H;
          const left = r.left + r.width * conf.x - w / 2;
          const top = r.bottom + conf.drop - h;
          img.style.width = `${w}px`;
          img.style.height = `${h}px`;
          img.style.transform = `translate3d(${left}px, ${top}px, 0)`;
          img.classList.add('is-placed');
          // lets the speech bubble sit right above the bulb (top of the bulb is ~50% up the frame)
          spot.style.setProperty('--mascot-head', `${(h * 0.5 - conf.drop).toFixed(1)}px`);

          // end-of-chapter: halo behind the bulb that grows every chapter
          if (glow && screen === 'screenChapterComplete') {
            const size = w * (this.mascotGlowSize || 1);
            const gx = left + w / 2 - size / 2;
            const gy = top + h * 0.6 - size / 2;
            glow.style.width = `${size}px`;
            glow.style.height = `${size}px`;
            glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
            glow.classList.add('is-placed');
          }

          // The city gets its color back in a soft circle around the bulb
          // (about 60% down the frame); radius stays the size you liked
          if (window.dreamScene && screen === 'screenLanding') {
            const cx = left + w / 2;
            const cy = top + h * 0.67;
            window.dreamScene.setSpotlight(cx, cy, r.height * FRAME_W / 430 * 1.15);
          }
        }
      }

      // End-of-chapter: dim card framing the content (sits under the mascot)
      if (cRect) {
        const c = cRect;
        if (c.height > 0) {
          const bw = Math.min(c.width + 32, 560, vw - 16);
          const bl = c.left + c.width / 2 - bw / 2;
          const bt = Math.max(c.top - 18, 76); // start below the sound button / color meter
          const bh = c.bottom + 12 - bt;
          backdrop.style.width = `${bw}px`;
          backdrop.style.height = `${bh}px`;
          backdrop.style.transform = `translate3d(${bl}px, ${bt}px, 0)`;
          backdrop.classList.add('is-placed');
        }
      }

      // Traveler pass: line the machine picture's slot up with the ticket slot.
      // In bg/ticket_machine.webp (1672 x 941) the slot opening spans
      // x 505-1168 (centre 836) and its bottom edge is at about y 300.
      if (sRect) {
        const r = sRect;
        if (r.width > 0) {
          const s = (r.width * 1.06) / 663;
          const left = r.left + r.width / 2 - 836 * s;
          const top = r.bottom + 10 - 300 * s;
          machineImg.style.width = `${1672 * s}px`;
          machineImg.style.transform = `translate3d(${left}px, ${top}px, 0)`;
          machineImg.classList.add('is-placed');
        }
      }
    };

    // Run place() only when something can have moved: for a short burst of
    // frames after a screen change / resize / scroll (covers entrance
    // animations), instead of measuring the page on every frame forever.
    const PLACE_SCREENS = ['screenLanding', 'screenChapterComplete', 'screenTicketPrint'];
    let activeUntil = 0;
    let raf = 0;
    const loop = () => {
      raf = 0;
      if (!PLACE_SCREENS.includes(document.body.dataset.screen)) return;
      place();
      if (performance.now() < activeUntil) raf = requestAnimationFrame(loop);
    };
    this.kickMascot = (ms = 400) => {
      activeUntil = Math.max(activeUntil, performance.now() + ms);
      if (!raf) raf = requestAnimationFrame(loop);
    };

    window.addEventListener('resize', () => this.kickMascot(600), { passive: true });
    window.addEventListener('orientationchange', () => this.kickMascot(1200), { passive: true });
    window.addEventListener('load', () => this.kickMascot(800));
    // screens can scroll on short phones; the mascot is fixed, so follow along
    document.addEventListener('scroll', () => this.kickMascot(250), { capture: true, passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.kickMascot(600));
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => this.kickMascot(300));
      [SPOTS.screenLanding.el, SPOTS.screenChapterComplete.el, card, slotHead,
        document.querySelector('#screenLanding .landing-content'),
        document.querySelector('#screenTicketPrint .ticket-dispenser-wrapper')]
        .forEach((el) => { if (el) ro.observe(el); });
    }
    this.kickMascot(1500);
  }

  // The guide light gets its power back chapter by chapter:
  // chapter 1 = dim and nearly gray, chapter 5 = bright, colorful, big glow.
  // On each end-of-chapter screen it flickers from the old level up to the new one.
  powerUpMascot(level) {
    const MAX = QUIZ_DATA.chapters.length; // 5
    const lv = (n) => {
      const t = Math.max(0, Math.min(1, n / MAX)); // 0 -> 1
      return {
        bright: 0.4 + t * 0.75,        // 0.40 -> 1.15
        sat: 0.15 + t * 1.35,          // almost gray -> extra vivid
        glow: t * t * 0.9,             // no halo -> strong halo
        glowSize: 0.9 + t * 1.3        // halo size (x mascot width)
      };
    };
    const from = lv(level - 1);
    const to = lv(level);
    const s = document.body.style;
    s.setProperty('--mascot-b-from', from.bright.toFixed(2));
    s.setProperty('--mascot-s-from', from.sat.toFixed(2));
    s.setProperty('--mascot-b', to.bright.toFixed(2));
    s.setProperty('--mascot-s', to.sat.toFixed(2));
    s.setProperty('--mascot-glow', to.glow.toFixed(2));
    s.setProperty('--mascot-glow-from', from.glow.toFixed(2));
    this.mascotGlowSize = to.glowSize;

    // restart the power-up animation
    ['landingMascot', 'ccMascotGlow'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('power-up');
      void el.offsetWidth;
      el.classList.add('power-up');
    });
  }

  // Chapter picture: a small looping video (assets/seenN.mp4) when it exists,
  // otherwise the animated GIF (assets/seenN.gif). If one video fails to load
  // we stop trying videos and use the GIFs for the rest of the visit.
  showChapterArt(chapter) {
    const artImg = document.getElementById('chapterArtImg');
    const artVid = document.getElementById('chapterArtVideo');
    const artBox = document.getElementById('chapterArtBox');
    if (!artImg || !artBox) return;
    artBox.classList.toggle('has-art', !!chapter.art);
    if (!chapter.art) return;

    const setRatio = (w, h) => {
      if (w && h) artBox.style.setProperty('--ar', (w / h).toFixed(4));
    };
    const restartDrift = (el) => {
      // restart the slow camera move for every chapter
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
    };
    const showGif = () => {
      if (artVid) {
        artVid.hidden = true;
        artVid.pause();
        artVid.removeAttribute('src');
        artVid.load();
      }
      artImg.hidden = false;
      artImg.onload = () => setRatio(artImg.naturalWidth, artImg.naturalHeight);
      artImg.src = chapter.art;
      if (artImg.complete) setRatio(artImg.naturalWidth, artImg.naturalHeight);
      artImg.alt = chapter.title;
      restartDrift(artImg);
    };

    if (artVid && chapter.video && this.chapterVideoOk !== false) {
      artImg.hidden = true;
      artImg.removeAttribute('src'); // stop a GIF from decoding in the background
      artVid.hidden = false;
      artVid.onloadedmetadata = () => setRatio(artVid.videoWidth, artVid.videoHeight);
      artVid.onerror = () => { this.chapterVideoOk = false; showGif(); };
      artVid.setAttribute('aria-label', chapter.title);
      artVid.src = chapter.video;
      const p = artVid.play();
      if (p && p.catch) p.catch(() => { });
      restartDrift(artVid);
    } else {
      showGif();
    }
  }

  // Warm up the next chapter's picture while this chapter is being played
  preloadChapterArt(chapter) {
    if (!chapter || !chapter.art) return;
    clearTimeout(this.preloadTimer);
    this.preloadTimer = setTimeout(() => {
      if (chapter.video && this.chapterVideoOk !== false) {
        const v = document.createElement('video');
        v.preload = 'auto';
        v.muted = true;
        v.src = chapter.video;
        this.preloadedVideo = v; // keep a reference until the next one
        v.onerror = () => { this.chapterVideoOk = false; new Image().src = chapter.art; };
      } else {
        new Image().src = chapter.art;
      }
    }, 2500);
  }

  // Thai has no spaces between words, so browsers may break a line in the
  // middle of a phrase. Keep each space-separated phrase together and break
  // only at the spaces (a phrase wider than the screen can still wrap).
  setPhrases(el, text) {
    el.textContent = '';
    String(text).trim().split(/\s+/).forEach((part, i) => {
      if (i > 0) el.appendChild(document.createTextNode(' '));
      const span = document.createElement('span');
      span.textContent = part;
      span.className = 'thai-phrase';
      el.appendChild(span);
    });
  }

  // Switch between screens smoothly
  showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));

    const target = document.getElementById(screenId);
    document.body.dataset.screen = screenId;
    if (target) {
      target.classList.add('active');
      target.scrollTop = 0;
    }
    // re-place the guide light / ticket machine while the new screen settles
    if (this.kickMascot) this.kickMascot(1500);
  }

  // Update overall color restoration stage (0% to 100%)
  updateCityColorState(percent) {
    this.colorProgress = percent;
    const stage = Math.min(5, Math.floor(percent / 20));

    // Update body class for background filter
    document.body.className = `color-stage-${stage}`;

    // Update Top Navigation Meter
    const meterFill = document.getElementById('meterFill');
    const meterPercent = document.getElementById('meterPercent');
    if (meterFill) meterFill.style.width = `${percent}%`;
    if (meterPercent) meterPercent.textContent = `${percent}%`;
  }

  // ============================================================
  // SOUND / VOLUME PANEL
  // ============================================================
  bindSoundPanel() {
    const btn = document.getElementById('soundToggleBtn');
    const panel = document.getElementById('soundPanel');
    const music = document.getElementById('musicVolume');
    const sfx = document.getElementById('sfxVolume');
    const musicVal = document.getElementById('musicVolumeVal');
    const sfxVal = document.getElementById('sfxVolumeVal');
    const muteBtn = document.getElementById('soundMuteBtn');
    if (!btn) return;

    // no panel in the page -> keep the old one-tap mute
    if (!panel) {
      btn.addEventListener('click', () => sounds.toggleMute());
      sounds.updateIcon();
      return;
    }

    const paintSlider = (input, out, level) => {
      const pct = Math.round(level * 100);
      if (input) {
        input.value = String(pct);
        input.style.setProperty('--fill', `${pct}%`);
      }
      if (out) out.textContent = String(pct);
    };
    const refresh = () => {
      paintSlider(music, musicVal, sounds.musicLevel);
      paintSlider(sfx, sfxVal, sounds.sfxLevel);
      if (muteBtn) {
        muteBtn.textContent = sounds.muted ? '🔊 เปิดเสียง' : '🔇 ปิดเสียงทั้งหมด';
        muteBtn.setAttribute('aria-pressed', sounds.muted ? 'true' : 'false');
      }
      panel.classList.toggle('is-muted', sounds.muted);
      sounds.updateIcon();
    };

    const open = (on) => {
      panel.classList.toggle('is-open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      open(!panel.classList.contains('is-open'));
    });
    // tap anywhere else closes it
    document.addEventListener('pointerdown', (e) => {
      if (panel.classList.contains('is-open') && !e.target.closest('#soundControl')) open(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) { open(false); btn.focus(); }
    });

    if (music) music.addEventListener('input', () => { sounds.setMusicLevel(Number(music.value) / 100); refresh(); });
    let lastPreview = 0;
    if (sfx) sfx.addEventListener('input', () => {
      sounds.setSfxLevel(Number(sfx.value) / 100);
      refresh();
      // short preview so you can hear the new level
      const now = performance.now();
      if (now - lastPreview > 140) { lastPreview = now; sounds.playClick(); }
    });
    if (muteBtn) muteBtn.addEventListener('click', () => { sounds.toggleMute(); refresh(); });

    refresh();
  }

  // ============================================================
  // NAVIGATION & BUTTON BINDINGS
  // ============================================================
  bindGlobalNavigation() {
    // Sound Button -> volume panel (music / effects sliders + mute all)
    this.bindSoundPanel();

    // Landing Screen -> Start Adventure
    const startBtn = document.getElementById('btnStartAdventure');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        sounds.playClick();
        // background music starts here: phones only allow sound after a tap
        sounds.startMusic();
        this.showScreen('screenStoryIntro');
      });
    }

    // How to Play -> Start First Chapter
    const startJourneyBtn = document.getElementById('btnStartJourneyNow');
    const howToPlayScreen = document.getElementById('screenHowToPlay');
    if (startJourneyBtn) {
      startJourneyBtn.addEventListener('click', () => {
        sounds.playClick();
        this.startChapter(0);
      });
    }
    if (howToPlayScreen) {
      howToPlayScreen.addEventListener('click', (e) => {
        if (!e.target.closest('button')) {
          sounds.playClick();
          this.startChapter(0);
        }
      });
    }

    // Chapter Intro -> Next Scene
    const chapterIntroBtn = document.getElementById('btnNextFromChapterIntro');
    if (chapterIntroBtn) {
      chapterIntroBtn.addEventListener('click', () => {
        sounds.playClick();
        this.renderCurrentQuestion();
        this.showScreen('screenQuiz');
      });
    }

    // Chapter Completion Card -> Tap to advance
    const chapterCompleteScreen = document.getElementById('screenChapterComplete');
    if (chapterCompleteScreen) {
      chapterCompleteScreen.addEventListener('click', () => {
        sounds.playClick();
        this.advanceAfterChapterComplete();
      });
    }

    // Final Gate -> Open Pass Form
    const openPassBtn = document.getElementById('btnOpenPassForm');
    if (openPassBtn) {
      openPassBtn.addEventListener('click', () => {
        sounds.playDoorOpen();
        this.showScreen('screenPassForm');
      });
    }

    // View Final Result from Printed Receipt
    // Traveler pass: pull the ticket down to tear it off -> character card
    this.bindTicketPull();
  }

  // Work out the result, then reveal the character card first
  goToCharacterCard() {
    this.calculateAndRenderFinalResult();
    if (this.characterCard) this.characterCard.show(this.lastWinner);
    else {
      sounds.playVictory();
      this.showScreen('screenResult');
    }
  }

  // ============================================================
  // TICKET: drag it down out of the machine; past the line it tears off
  // ============================================================
  bindTicketPull() {
    const ticket = document.getElementById('animatedReceiptTicket');
    if (!ticket) return;
    const fill = document.getElementById('ticketPullFill');
    const text = document.getElementById('ticketPullText');
    const TEAR_AT = 150; // px to pull before it tears
    let startY = 0;
    let dy = 0;
    let dragging = false;

    const setPull = (d) => {
      dy = d;
      const p = Math.min(1, d / TEAR_AT);
      // a little resistance the further you pull
      ticket.style.transform = `translateY(${d * 0.85}px) rotate(${(p * 2.5).toFixed(2)}deg)`;
      if (fill) fill.style.width = `${p * 100}%`;
      if (text) {
        text.innerHTML = p >= 0.75
          ? '<span class="pull-arrow">⬇</span> อีกนิด! ดึงต่ออีก'
          : '<span class="pull-arrow">⬇</span> ดึงบัตรผ่านลงมาเพื่อฉีกรับบัตร';
      }
    };

    ticket.addEventListener('pointerdown', (e) => {
      if (this.ticketTorn) return;
      dragging = true;
      startY = e.clientY;
      ticket.classList.add('is-ready', 'is-dragging');
      ticket.classList.remove('is-nudging');
      try { ticket.setPointerCapture(e.pointerId); } catch (err) { }
    });

    ticket.addEventListener('pointermove', (e) => {
      if (!dragging || this.ticketTorn) return;
      const d = Math.max(0, e.clientY - startY);
      setPull(d);
      // paper "zip" sound every few steps
      if (Math.floor(d / 30) !== Math.floor((this.lastPullStep || 0) / 30)) sounds.playPaintScratch();
      this.lastPullStep = d;
      if (d >= TEAR_AT) {
        dragging = false;
        this.tearTicket();
      }
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      ticket.classList.remove('is-dragging');
      if (this.ticketTorn) return;
      // not far enough: spring back up
      setPull(0);
      ticket.style.transform = '';
    };
    ticket.addEventListener('pointerup', release);
    ticket.addEventListener('pointercancel', release);

    // keyboard: Enter / Space tears it too
    ticket.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.ticketTorn) {
        e.preventDefault();
        this.tearTicket();
      }
    });
  }

  // Put a fresh ticket in the machine (called whenever the ticket screen opens)
  resetTicket() {
    const ticket = document.getElementById('animatedReceiptTicket');
    const stub = document.getElementById('ticketStub');
    const fill = document.getElementById('ticketPullFill');
    const text = document.getElementById('ticketPullText');
    this.ticketTorn = false;
    clearTimeout(this.ticketNudgeTimer);
    if (ticket) {
      ticket.classList.remove('is-ready', 'is-dragging', 'is-torn', 'is-nudging');
      ticket.style.transform = '';
      // replay the roll-out animation
      ticket.style.animation = 'none';
      void ticket.offsetWidth;
      ticket.style.animation = '';
      // after it has printed, give it a little tug so people know to pull
      this.ticketNudgeTimer = setTimeout(() => {
        if (!this.ticketTorn) ticket.classList.add('is-ready', 'is-nudging');
      }, 1700);
    }
    if (stub) stub.classList.remove('show');
    const slotLight = document.getElementById('slotLight');
    if (slotLight) slotLight.classList.remove('is-bursting');
    if (fill) fill.style.width = '0%';
    if (text) text.innerHTML = '<span class="pull-arrow">⬇</span> ดึงบัตรผ่านลงมาเพื่อฉีกรับบัตร';
  }

  // beam + flash + rays + sparkles shooting out of the ticket slot
  burstSlotLight() {
    const light = document.getElementById('slotLight');
    const sparks = document.getElementById('slotSparks');
    if (!light) return;
    light.classList.remove('is-bursting');
    void light.offsetWidth;
    light.classList.add('is-bursting');
    setTimeout(() => sounds.playWindConvergence(), 120);

    if (sparks) {
      sparks.innerHTML = '';
      const colors = ['#fff6cf', '#ffd54f', '#ff7ebb', '#38bdf8', '#c084fc', '#ffffff'];
      for (let i = 0; i < 34; i++) {
        const s = document.createElement('span');
        s.className = 'slot-spark';
        s.textContent = ['✦', '✧', '★', '•'][i % 4];
        // mostly downward out of the slot, fanning left and right
        const a = Math.PI * (0.08 + Math.random() * 0.84);
        const d = 90 + Math.random() * 260;
        s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
        s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
        s.style.setProperty('--rot', `${Math.round(Math.random() * 360)}deg`);
        s.style.left = `${(Math.random() - 0.5) * 120}px`;
        s.style.color = colors[i % colors.length];
        s.style.fontSize = `${0.7 + Math.random() * 0.9}rem`;
        s.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        sparks.appendChild(s);
      }
      setTimeout(() => { sparks.innerHTML = ''; }, 1700);
    }
  }

  tearTicket() {
    if (this.ticketTorn) return;
    this.ticketTorn = true;
    clearTimeout(this.ticketNudgeTimer);
    const ticket = document.getElementById('animatedReceiptTicket');
    const stub = document.getElementById('ticketStub');
    const fill = document.getElementById('ticketPullFill');
    const text = document.getElementById('ticketPullText');
    if (fill) fill.style.width = '100%';
    if (text) text.innerHTML = '✨ ได้รับบัตรแล้ว!';
    if (stub) stub.classList.add('show');
    sounds.playDoorOpen();
    try {
      const active = !navigator.userActivation || navigator.userActivation.hasBeenActive;
      if (navigator.vibrate && active) navigator.vibrate([30, 40, 60]);
    } catch (e) { }

    // little paper scraps fly from the tear line
    if (ticket) {
      const r = ticket.getBoundingClientRect();
      for (let i = 0; i < 18; i++) {
        const s = document.createElement('span');
        s.className = 'ticket-scrap';
        s.style.left = `${r.left + Math.random() * r.width}px`;
        s.style.top = `${r.top + 4}px`;
        s.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`);
        s.style.setProperty('--dy', `${-20 - Math.random() * 70}px`);
        s.style.setProperty('--rot', `${Math.round(Math.random() * 540)}deg`);
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1000);
      }
      ticket.classList.add('is-ready', 'is-torn');
    }

    // light bursts out of the slot, then a soft aura blooms until the whole
    // screen glows, the card screen appears underneath and the aura fades away
    this.burstSlotLight();
    const aura = document.getElementById('auraFlash');
    const slotHead = document.querySelector('#screenTicketPrint .slot-head');
    if (aura) {
      if (slotHead) {
        const r = slotHead.getBoundingClientRect();
        aura.style.setProperty('--ax', `${r.left + r.width / 2}px`);
        aura.style.setProperty('--ay', `${r.bottom}px`);
      }
      aura.classList.remove('is-on', 'is-fading');
      void aura.offsetWidth;
      setTimeout(() => aura.classList.add('is-on'), 250);
      setTimeout(() => this.goToCharacterCard(), 1600);
      setTimeout(() => aura.classList.add('is-fading'), 1800);
      setTimeout(() => aura.classList.remove('is-on', 'is-fading'), 3000);
    } else {
      setTimeout(() => this.goToCharacterCard(), 1300);
    }
  }

  // ============================================================
  // STORY INTRO (TAP TO ADVANCE)
  // ============================================================
  bindStoryIntroSteps() {
    const introScreen = document.getElementById('screenStoryIntro');
    const steps = introScreen ? introScreen.querySelectorAll('.story-step') : [];
    const pills = introScreen ? introScreen.querySelectorAll('.step-pill') : [];
    let currentStep = 1;

    const advanceStep = () => {
      sounds.playClick();
      currentStep++;
      if (currentStep > steps.length) {
        this.showScreen('screenHowToPlay');
        return;
      }
      steps.forEach(s => s.classList.remove('active'));
      pills.forEach((p, idx) => {
        if (idx < currentStep) p.classList.add('active');
        else p.classList.remove('active');
      });
      const nextStepEl = introScreen.querySelector(`.story-step[data-step="${currentStep}"]`);
      if (nextStepEl) nextStepEl.classList.add('active');
    };

    if (introScreen) {
      introScreen.addEventListener('click', (e) => {
        // Step 3 has a button, don't double fire
        if (currentStep === 3 && !e.target.closest('#btnAcceptIntro')) return;
        advanceStep();
      });
    }
  }

  // ============================================================
  // QUIZ ENGINE & CHAPTER PROGRESSION
  // ============================================================
  startChapter(chapterIndex) {
    this.currentChapterIndex = chapterIndex;
    this.currentSceneIndex = 0;
    const chapter = QUIZ_DATA.chapters[chapterIndex];

    // Populate Chapter Intro Screen
    const pill = document.getElementById('chapterIntroPill');
    const title = document.getElementById('chapterIntroTitle');
    const subtitle = document.getElementById('chapterIntroSubtitle');
    const symbol = document.getElementById('chapterSymbol');

    if (pill) pill.textContent = `บทที่ ${chapter.id}`;
    if (title) this.setPhrases(title, chapter.title);
    if (subtitle) this.setPhrases(subtitle, chapter.subtitle);
    if (symbol) symbol.textContent = chapter.symbol;

    // chapter illustration; the emoji only shows if there is no picture
    this.showChapterArt(chapter);
    this.preloadChapterArt(QUIZ_DATA.chapters[chapterIndex + 1]);

    this.showScreen('screenChapterIntro');
  }

  renderCurrentQuestion() {
    const chapter = QUIZ_DATA.chapters[this.currentChapterIndex];
    const scene = chapter.scenes[this.currentSceneIndex];

    // Update Header Progress & Metadata
    const totalScenesInChapter = chapter.scenes.length;

    const pBar = document.getElementById('quizProgressBar');
    const chTag = document.getElementById('quizChapterTag');
    const countTag = document.getElementById('quizStepCount');

    // bar = share of ALL questions already answered (it runs forward on each answer)
    this.setQuizProgress(this.answeredSoFar());
    if (chTag) chTag.textContent = chapter.name;
    if (countTag) countTag.textContent = `${this.currentSceneIndex + 1}/${totalScenesInChapter}`;

    // Question Content
    const icon = document.getElementById('questionIcon');
    const qTitle = document.getElementById('questionTitle');
    const qContext = document.getElementById('questionContext');
    const container = document.getElementById('choicesContainer');

    if (icon) icon.textContent = scene.icon;
    if (qTitle) qTitle.textContent = scene.title;
    if (qContext) qContext.textContent = scene.context;

    // Shuffle options to prevent bias (as required in project PDF spec!)
    const shuffledOptions = [...scene.options].sort(() => Math.random() - 0.5);

    if (container) {
      container.innerHTML = '';
      shuffledOptions.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        btn.innerHTML = `
          <span class="choice-bullet"></span>
          <span class="choice-text">${opt.text}</span>
        `;
        btn.addEventListener('click', () => {
          this.handleChoiceSelect(opt.branch, btn);
        });
        container.appendChild(btn);
      });
    }
  }

  // number of questions answered before the current one (all chapters)
  answeredSoFar() {
    let n = 0;
    for (let i = 0; i < this.currentChapterIndex; i++) n += QUIZ_DATA.chapters[i].scenes.length;
    return n + this.currentSceneIndex;
  }

  totalQuestions() {
    return QUIZ_DATA.chapters.reduce((sum, ch) => sum + ch.scenes.length, 0);
  }

  // fill the top bar to answered / total, with a bright pop when it grows
  setQuizProgress(answered) {
    const pBar = document.getElementById('quizProgressBar');
    if (!pBar) return;
    const pct = (answered / this.totalQuestions()) * 100;
    const grew = pct > (this.lastQuizPct || 0);
    this.lastQuizPct = pct;
    pBar.style.width = `${pct}%`;
    if (grew) {
      pBar.classList.remove('is-growing');
      void pBar.offsetWidth;
      pBar.classList.add('is-growing');
      clearTimeout(this.quizPopTimer);
      this.quizPopTimer = setTimeout(() => pBar.classList.remove('is-growing'), 800);
    }
  }

  handleChoiceSelect(branch, buttonEl) {
    sounds.playSelect();
    buttonEl.classList.add('selected');

    // color runs forward on the top bar as soon as the answer is picked
    this.setQuizProgress(this.answeredSoFar() + 1);

    // Add score to chosen branch
    if (this.scores[branch] !== undefined) {
      this.scores[branch]++;
    }

    // Bring back the color & lights of one more house in the background
    if (window.dreamScene) window.dreamScene.lightNextHouse();

    // Disable sibling buttons
    const siblings = buttonEl.parentElement.querySelectorAll('.choice-btn');
    siblings.forEach(b => b.style.pointerEvents = 'none');

    // Wait slightly for smooth animated feedback
    setTimeout(() => {
      this.advanceScene();
    }, 380);
  }

  advanceScene() {
    const chapter = QUIZ_DATA.chapters[this.currentChapterIndex];
    this.currentSceneIndex++;

    if (this.currentSceneIndex < chapter.scenes.length) {
      // Next question in current chapter
      this.renderCurrentQuestion();
    } else {
      // Completed all questions in this chapter!
      this.showChapterCompletionCard();
    }
  }

  showChapterCompletionCard() {
    const chapter = QUIZ_DATA.chapters[this.currentChapterIndex];

    // Update Color Restoration progress
    this.updateCityColorState(chapter.colorPercent);

    // Chapter completion text
    const badge = document.getElementById('completeBadge');
    const headline = document.getElementById('completeHeadline');
    const rabbitQuote = document.getElementById('completeRabbitQuote');
    const percentEl = document.getElementById('completeColorPercent');

    if (badge) badge.textContent = `บทที่ ${chapter.id} - เสร็จสิ้น`;
    if (headline) this.setPhrases(headline, chapter.completeQuote);
    if (rabbitQuote) this.setPhrases(rabbitQuote, chapter.rabbitQuote);
    if (percentEl) percentEl.textContent = `${chapter.colorPercent}%`;

    this.powerUpMascot(chapter.id);

    sounds.playVictory();
    this.showScreen('screenChapterComplete');
  }

  advanceAfterChapterComplete() {
    const finishedChapter = this.currentChapterIndex + 1;
    const games = this.miniGames;

    // Chapter 1 -> rhythm door knock -> chapter 2
    if (finishedChapter === 1 && games) {
      games.startDoor(1);
      return;
    }

    // Chapter 2 -> catch the color drops -> chapter 3
    if (finishedChapter === 2 && games) {
      games.startCatch(2);
      return;
    }

    // Chapter 5 -> paint the city back -> final gate (traveler pass)
    if (finishedChapter === 5) {
      if (games) games.startPaint();
      else this.showScreen('screenPassForm');
      return;
    }

    // Otherwise proceed to next chapter
    this.startChapter(this.currentChapterIndex + 1);
  }

  // Mini-games live in minigames.js
  bindMiniGames() {
    this.miniGames = (typeof MiniGames !== 'undefined') ? new MiniGames(this) : null;
  }

// ============================================================
// FORM BINDINGS & TICKET PRINTING
// Every field is optional. Tap a chip again to unselect it.
// "ไม่สะดวกกรอกข้อมูล" skips the whole form.
// ============================================================
bindFormElements() {
  const chipGroups = [
    { group: '#gradeChipGroup', key: 'grade', input: 'inputGrade' },
    { group: '#trackChipGroup', key: 'track', input: 'inputTrack' },
    { group: '#sourceChipGroup', key: 'source', input: 'inputSource' }
  ];
  chipGroups.forEach(({ group, key, input }) => {
    const chips = document.querySelectorAll(`${group} .chip-btn`);
    chips.forEach(btn => {
      btn.addEventListener('click', () => {
        sounds.playClick();
        const wasActive = btn.classList.contains('active');
        chips.forEach(b => b.classList.remove('active'));
        const val = wasActive ? '' : btn.dataset.value;
        if (!wasActive) btn.classList.add('active');
        this.userData[key] = val;
        const hidden = document.getElementById(input);
        if (hidden) hidden.value = val;
      });
    });
  });

  // Issue the pass with whatever was filled in
  const submitBtn = document.getElementById('btnSubmitPass');
  if (submitBtn) submitBtn.addEventListener('click', () => this.issuePass(false));

  // Skip the form entirely
  const skipBtn = document.getElementById('btnSkipPass');
  if (skipBtn) skipBtn.addEventListener('click', () => this.issuePass(true));
}

// Clear every answer on the form
resetPassForm() {
  this.userData = { nickname: '', grade: '', track: '', province: '', source: '' };
  document.querySelectorAll('#travelerPassForm .chip-btn').forEach(b => b.classList.remove('active'));
  ['inputGrade', 'inputTrack', 'inputSource', 'inputNickname'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const province = document.getElementById('selectProvince');
  if (province) province.value = '';
}

// Text shown on the ticket / result card for empty answers
displayName() {
  return this.userData.nickname || 'นักเดินทาง';
}

displayValue(v) {
  return v || 'ไม่ระบุ';
}

// "ม.6 • กรุงเทพมหานคร", or a friendly line when nothing was given
displayInfoLine() {
  const parts = [this.userData.grade, this.userData.province].filter(Boolean);
  return parts.length ? parts.join(' • ') : 'นักเดินทางแห่ง Dream City';
}

issuePass(skipped) {
  if (skipped) {
    this.resetPassForm();
  } else {
    const nicknameInput = document.getElementById('inputNickname');
    const provinceSelect = document.getElementById('selectProvince');
    this.userData.nickname = nicknameInput ? nicknameInput.value.trim() : '';
    this.userData.province = provinceSelect ? provinceSelect.value : '';
  }

  sounds.playTicketPrint();

  // Populate Printed Receipt Ticket
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('receiptNickname', this.displayName());
  set('receiptGrade', this.displayValue(this.userData.grade));
  set('receiptTrack', this.displayValue(this.userData.track));
  set('receiptProvince', this.displayValue(this.userData.province));

  this.resetTicket();
  this.showScreen('screenTicketPrint');
}

// ============================================================
// RESULT CALCULATION, RADAR CHART & CARD GENERATOR
// ============================================================
calculateAndRenderFinalResult() {
  // 1. Determine Winning Archetype
  let maxScore = -1;
  let winningBranch = "DGA";
  const entries = Object.entries(this.scores);

  // Sort descending by score
  entries.sort((a, b) => b[1] - a[1]);
  winningBranch = entries[0][0];
  this.lastWinner = winningBranch;

  const archetype = ARCHETYPES[winningBranch] || ARCHETYPES.DGA;

  // 2. Populate Card UI
  const nameEl = document.getElementById('resultArchetypeName');
  const codeEl = document.getElementById('resultBranchCode');
  const quoteEl = document.getElementById('resultQuote');
  const descEl = document.getElementById('resultDescription');
  const careerEl = document.getElementById('resultCareerList');
  const facultyEl = document.getElementById('resultFacultyName');
  const accessoryEl = document.getElementById('charAccessory');
  const illustrationEl = document.getElementById('charIllustration');
  const tagListEl = document.getElementById('resultTagList');

  // tint the result card with the branch color (same colors as the character card)
  const resultCard = document.getElementById('exportableCard');
  if (resultCard) resultCard.style.setProperty('--arch', archetype.color);

  if (nameEl) nameEl.textContent = archetype.name;
  if (codeEl) codeEl.textContent = `[${archetype.code}]`;
  if (quoteEl) quoteEl.textContent = archetype.quote;
  if (descEl) descEl.textContent = archetype.description;
  if (careerEl) careerEl.textContent = archetype.careers;
  if (facultyEl) facultyEl.textContent = archetype.faculty;
  if (accessoryEl) accessoryEl.textContent = archetype.accessory;

  // Render Official Archetype Character with Ambient Animated Visual Effects
  if (illustrationEl) {
    const charImg = archetype.image || 'cards/char_dga.webp';
    const auraStyle = archetype.aura || 'radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, transparent 70%)';
    illustrationEl.innerHTML = `
      <div class="archetype-fx-stage theme-${archetype.code}">
        <div class="char-aura-pulse" style="background: ${auraStyle}"></div>
        <div class="char-radiant-ring"></div>
        <div class="char-floating-particles">
          <span class="char-spark-dot d1">✨</span>
          <span class="char-spark-dot d2">✦</span>
          <span class="char-spark-dot d3">✧</span>
          <span class="char-spark-dot d4">★</span>
        </div>
        <img src="${charImg}" alt="${archetype.name}" class="archetype-character-img motion-${archetype.code}" title="คลิกตัวฉันสิ! ✨" />
      </div>
    `;

    // Interactive sparkle chime & bounce reaction
    const charImgEl = illustrationEl.querySelector('.archetype-character-img');
    if (charImgEl) {
      charImgEl.addEventListener('click', () => {
        sounds.playSelect();
        charImgEl.style.transform = 'scale(1.18) translateY(-8px)';
        setTimeout(() => {
          charImgEl.style.transform = '';
        }, 350);
      });
    }
  }


  // Populate Personality Tags
  if (tagListEl) {
    tagListEl.innerHTML = '';
    const tagStyles = ['tag-purple', 'tag-dark', 'tag-pink', 'tag-blue'];
    archetype.tags.forEach((tag, idx) => {
      const span = document.createElement('span');
      span.className = `trait-tag ${tagStyles[idx % tagStyles.length]}`;
      span.textContent = tag;
      tagListEl.appendChild(span);
    });
  }

  // Stamp Info
  const stampName = document.getElementById('stampTravelerName');
  const stampGrade = document.getElementById('stampGradeTag');
  if (stampName) stampName.textContent = `คุณ${this.displayName()}`;
  if (stampGrade) stampGrade.textContent = this.displayInfoLine();

  // 3. Render 5-Dimension Radar Chart
  this.renderScoreRadar();

  // 4. Render Score Chips
  const scoreChipsRow = document.getElementById('scoreChipsRow');
  if (scoreChipsRow) {
    scoreChipsRow.innerHTML = '';
    entries.forEach(([branch, val], idx) => {
      const chip = document.createElement('span');
      chip.className = `score-chip ${idx === 0 ? 'top-score' : ''}`;
      chip.textContent = `${branch}: ${val} แต้ม`;
      scoreChipsRow.appendChild(chip);
    });
  }
}

// Draw 5-axis Radar Chart on Canvas
renderScoreRadar() {
  const canvas = document.getElementById('scoreRadarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const centerX = w / 2;
  const centerY = h / 2 + 5;
  const radius = 70;
  const branches = ['DGA', 'DGD', 'IGD', 'AFX', 'DEN'];
  const totalAxes = branches.length;

  // A. Draw Polygon Grid Levels (3 levels)
  for (let level = 1; level <= 3; level++) {
    const r = (radius / 3) * level;
    ctx.beginPath();
    for (let i = 0; i < totalAxes; i++) {
      const angle = (Math.PI * 2 / totalAxes) * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // B. Draw Axes & Labels
  ctx.font = 'bold 11px Prompt';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < totalAxes; i++) {
    const angle = (Math.PI * 2 / totalAxes) * i - Math.PI / 2;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;

    // Axis Line
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Label
    const labelDist = radius + 22;
    const lx = centerX + Math.cos(angle) * labelDist;
    const ly = centerY + Math.sin(angle) * labelDist;
    ctx.fillStyle = '#64748b';
    ctx.fillText(branches[i], lx, ly);
  }

  // C. Draw Player Score Filled Polygon
  const maxPossible = 6;
  ctx.beginPath();
  for (let i = 0; i < totalAxes; i++) {
    const branch = branches[i];
    const val = Math.max(1, this.scores[branch] || 1);
    const r = Math.min(radius, (val / maxPossible) * radius);
    const angle = (Math.PI * 2 / totalAxes) * i - Math.PI / 2;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
  ctx.fill();
  ctx.strokeStyle = '#9333ea';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // D. Score vertex dots
  for (let i = 0; i < totalAxes; i++) {
    const branch = branches[i];
    const val = Math.max(1, this.scores[branch] || 1);
    const r = Math.min(radius, (val / maxPossible) * radius);
    const angle = (Math.PI * 2 / totalAxes) * i - Math.PI / 2;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;

    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ff7ebb';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ============================================================
// CARD DOWNLOAD & ACTIONS
// ============================================================
bindResultCardActions() {
  // Restart Quiz
  const restartBtn = document.getElementById('btnRestartQuiz');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      sounds.playClick();
      this.scores = { DGA: 0, DGD: 0, IGD: 0, AFX: 0, DEN: 0 };
      this.resetPassForm();
      this.lastQuizPct = 0;
      this.updateCityColorState(0);
      if (window.dreamScene) window.dreamScene.resetHouses();
      this.showScreen('screenLanding');
      // re-run wind logo motion
      if (window.windEngine) {
        windEngine.startConvergenceAnimation();
      }
    });
  }

  // Show All Majors Modal
  const showMajorsBtn = document.getElementById('btnShowAllMajors');
  const closeMajorsBtn = document.getElementById('btnCloseMajorsModal');
  const modal = document.getElementById('allMajorsModal');

  if (showMajorsBtn && modal) {
    showMajorsBtn.addEventListener('click', () => {
      sounds.playClick();
      modal.classList.add('show');
    });
  }
  if (closeMajorsBtn && modal) {
    closeMajorsBtn.addEventListener('click', () => {
      sounds.playClick();
      modal.classList.remove('show');
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('show');
    });
  }

  // Download Card as PNG Image
  const downloadBtn = document.getElementById('btnDownloadCard');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      sounds.playClick();
      this.exportCardAsImage();
    });
  }
}

// Generate high-resolution ID card as downloadable PNG
exportCardAsImage() {
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 800;
  cardCanvas.height = 1100;
  const ctx = cardCanvas.getContext('2d');

  // Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, 800, 1100);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 800, 1100);

  // Decorative Borders
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 760, 1060);

  // Header Title & Tag
  ctx.font = 'bold 22px Prompt';
  ctx.fillStyle = '#7c3aed';
  ctx.textAlign = 'center';
  ctx.fillText('✦ DREAM CITY TRAVELER CERTIFICATE ✦', 400, 80);

  // Archetype Title
  const nameEl = document.getElementById('resultArchetypeName');
  const codeEl = document.getElementById('resultBranchCode');
  const quoteEl = document.getElementById('resultQuote');

  ctx.font = 'bold 44px Prompt';
  ctx.fillStyle = '#1e1b4b';
  ctx.fillText(nameEl ? nameEl.textContent : 'นักรังสรรค์จินตนาการ', 400, 150);

  ctx.font = 'bold 24px Prompt';
  ctx.fillStyle = '#ec4899';
  ctx.fillText(codeEl ? codeEl.textContent : '[DGA]', 400, 190);

  // Quote
  ctx.font = 'italic 18px Prompt';
  ctx.fillStyle = '#64748b';
  ctx.fillText(quoteEl ? quoteEl.textContent.slice(0, 55) : '', 400, 235);
  ctx.fillText(quoteEl ? quoteEl.textContent.slice(55, 110) : '', 400, 265);

  // User Info Row
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(50, 310, 700, 70);
  ctx.strokeStyle = '#cbd5e1';
  ctx.strokeRect(50, 310, 700, 70);

  ctx.font = 'bold 22px Prompt';
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'left';
  ctx.fillText(`นักเดินทาง: คุณ${this.displayName()}`, 80, 354);
  ctx.textAlign = 'right';
  ctx.fillText(this.displayInfoLine(), 720, 354);

  // Draw Radar Chart onto the Card
  const radar = document.getElementById('scoreRadarCanvas');
  if (radar) {
    ctx.drawImage(radar, 250, 420, 300, 240);
  }

  // Career Paths
  const careerEl = document.getElementById('resultCareerList');
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Prompt';
  ctx.fillStyle = '#1e1b4b';
  ctx.fillText('💼 เส้นทางอาชีพที่สะท้อนตัวคุณ:', 400, 720);

  ctx.font = '16px Prompt';
  ctx.fillStyle = '#475569';
  const careers = careerEl ? careerEl.textContent : '';
  ctx.fillText(careers.slice(0, 60), 400, 760);
  ctx.fillText(careers.slice(60, 130), 400, 790);

  // Faculty & School
  ctx.fillStyle = '#ede9fe';
  ctx.fillRect(80, 840, 640, 90);
  ctx.font = 'bold 26px Prompt';
  ctx.fillStyle = '#2563eb';
  const facultyEl = document.getElementById('resultFacultyName');
  ctx.fillText(`🎓 ${facultyEl ? facultyEl.textContent : 'สาขา Digital Arts'}`, 400, 880);
  ctx.font = '18px Prompt';
  ctx.fillStyle = '#64748b';
  ctx.fillText('School of Digital Media (SDM)', 400, 912);

  // Footer Seal
  ctx.font = '14px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('CODE: SDM-2026-FINAL-PROJECT • VIBE CODING', 400, 1020);

  // Save (share sheet on phones, download on computers)
  const filename = `DreamCity_Traveler_${this.displayName()}.png`;
  if (window.saveCanvasImage) {
    window.saveCanvasImage(cardCanvas, filename).catch(() => {
      const b = document.querySelector('#btnDownloadCard .btn-text');
      if (!b) return;
      const prev = b.textContent;
      b.textContent = window.saveFailedText ? window.saveFailedText() : '⚠️ บันทึกไม่สำเร็จ';
      setTimeout(() => { b.textContent = prev; }, 2200);
    });
  } else {
    const link = document.createElement('a');
    link.download = filename;
    link.href = cardCanvas.toDataURL('image/png');
    link.click();
  }
}
}

// Start Application on Load
let app = null;
window.addEventListener('DOMContentLoaded', () => {
  app = new DreamCityApp();
});
