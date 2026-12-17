/* ================================ */
/*  啟動時                          */
/* ================================ */
window.addEventListener("load", async () => {
  await 啟動時載入樣式裝飾圖片();
  樣式區初始化();
  選樣式_底圖顏色.addEventListener("input", 樣式裝飾_自動畫預覽);
  選樣式_底圖選項.addEventListener("change", () => {
    生成樣式選項_子選項();
    樣式裝飾_自動畫預覽();
  });
  樣式裝飾_自動畫預覽();
});
function 樣式區初始化() {
  生成樣式選項();
}
function 讀樣式到編輯區(繪製資訊) {
  樣式區初始化();
  let 底圖 = 繪製資訊.底圖;
  if(!底圖) return;
  選樣式_底圖選項.value = 底圖.名稱;
  選樣式_底圖顏色.value = 底圖.顏色;
  生成樣式選項_子選項();
  Object.entries(繪製資訊).forEach(([項目名, 項目內容]) => {
    if(項目名 == "底圖") return;
    let 項目名div = 樣式設定區.querySelector(`[name="${項目名}"]`);
    if(!項目名div) return;
    項目名div.select = 項目內容.名稱;
    項目名div.color = 項目內容.顏色;
  });
  樣式裝飾_自動畫預覽();
}

/* ================================ */
/*  進入                            */
/* ================================ */
function 開始做樣式裝飾() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  P新禮物_選樣式.classList.add("open");
}

/* ================================ */
/*  結束                            */
/* ================================ */
function 選樣式取消() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  P新禮物_入口.classList.add("open");
}
function 選樣式完成() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  新禮物預覽.width = 48;
  新禮物預覽.height = 48;
  畫整個樣式裝飾(新禮物預覽, 取得已選樣式資訊());
  新禮物預覽.type = "樣式";
  P新禮物_入口.classList.add("open");
}

/* ================================ */
/*  自動畫預覽                      */
/* ================================ */
function 樣式裝飾_自動畫預覽() {
  樣式裝飾預覽.width = 48;
  樣式裝飾預覽.height = 48;
  畫整個樣式裝飾(樣式裝飾預覽, 取得已選樣式資訊());
}

/* ================================ */
/*  取得繪製資訊                    */
/* ================================ */
function 取得已選樣式資訊() {
  let 繪製資訊 = {
    底圖: {
      名稱: 選樣式_底圖選項.value,
      顏色: 選樣式_底圖顏色.value,
    },
  };
  樣式設定區.querySelectorAll("div:not(.底圖)").forEach(項目名div => {
    let 項目名 = 項目名div.innerText;
    繪製資訊[項目名] = {
      名稱: 項目名div.select,
      顏色: 項目名div.color,
    };
  });
  return 繪製資訊;
}

/* ================================ */
/*  生成選項                        */
/* ================================ */
function 生成樣式選項() {
  選樣式_底圖選項.innerHTML = "";
  Object.keys(樣式裝飾庫)
  .filter(底圖名稱 => 圖組庫[底圖名稱])
  .forEach(底圖名稱 => {
    let opt = document.createElement("option");
    opt.innerText = 底圖名稱;
    opt.value = 底圖名稱;
    選樣式_底圖選項.append(opt);
  });
  生成樣式選項_子選項();
}
function 生成樣式選項_子選項() {
  [...樣式設定區.children].forEach(el => {
    if(!el.matches(".底圖")) el.remove();
  });
  let 目前選擇底圖 = 選樣式_底圖選項.value;
  if(!目前選擇底圖) return;
  let 可選項目們 = 樣式裝飾庫[目前選擇底圖].可選;
  let 推薦顏色們 = 樣式裝飾庫[目前選擇底圖].推薦顏色;
  if(推薦顏色們?.底圖) 選樣式_底圖顏色.value = 推薦顏色們?.底圖;
  Object.entries(可選項目們).forEach(([項目名, 項目內容]) => {
    let div = document.createElement("div");
    div.innerHTML = 項目名;
    div.setAttribute("name", 項目名);
    let 選色 = document.createElement("input");
    選色.type = "color";
    選色.value = 推薦顏色們?.[項目名] || "#ffffff";
    let 選項 = document.createElement("select");
    項目內容.forEach(選項opt => {
      let opt = document.createElement("option");
      opt.innerText = 選項opt;
      opt.value = 選項opt;
      選項.append(opt);
    });
    Object.defineProperty(div, "color", { get: () => 選色.value, set: v => 選色.value = v });
    Object.defineProperty(div, "select", { get: () => 選項.value, set: v => 選項.value = v });
    選色.addEventListener("input", 樣式裝飾_自動畫預覽);
    選項.addEventListener("input", 樣式裝飾_自動畫預覽);
    樣式設定區.append(div, 選色, 選項);
  });
}

/* ================================ */
/*  樣式庫                          */
/* ================================ */
const 樣式裝飾庫 = {
  聖誕球: {
    順序: ["底圖", "圖樣", "金屬", "點綴"],
    可選: {
      圖樣: ["雪花", "星星", "閃亮", "愛心", "笑臉", "無"],
      點綴: ["無", "槲寄生", "蝴蝶結", "綁繩"],
    },
    固定: {
      金屬: {名稱: "聖誕球_金屬", 顏色: "#cccc66"},
    },
    推薦顏色: {
      底圖: "#be5b5b",
      圖樣: "#ffe0e0",
      點綴: "#69cb67",
    },
  },
  禮物盒: {
    順序: ["底圖", "禮物盒蓋", "緞帶", "蝴蝶結"],
    可選: {
      禮物盒蓋: ["禮物盒蓋"],
      緞帶: ["緞帶"],
      蝴蝶結: ["蝴蝶結", "鈴鐺蝴蝶結"],
    },
    固定: {},
    推薦顏色: {
      底圖: "#51c851",
      禮物盒蓋: "#51c851",
      緞帶: "#fb7e7e",
      蝴蝶結: "#fb7e7e",
    },
  },
  聖誕襪: {
    順序: ["底圖", "腳跟", "襪口", "點綴"],
    可選: {
      腳跟: ["無", "腳跟"],
      襪口: ["襪口"],
      點綴: ["無", "蝴蝶結", "果實", "星星", "鈴鐺"],
    },
    推薦顏色: {
      底圖: "#be5b5b",
      腳跟: "#ee8c8c",
      襪口: "#ffffff",
    },
  },
};

/* ================================ */
/*  載入圖片                        */
/* ================================ */
const 圖組庫 = {
  聖誕球: [
    {path: "聖誕球_L.png", 調整: 0.7},
    {path: "聖誕球_F光.png", 調整: 1.6},
    {path: "聖誕球_F影深.png", 調整: 0.8},
    {path: "聖誕球_F影淺.png", 調整: 0.9},
    {path: "聖誕球_F.png", 調整: 1},
  ],
  聖誕球_金屬: [
    {path: "聖誕球_金屬.png", 固定顏色: true},
  ],
  聖誕球_槲寄生: [
    {path: "聖誕球_槲寄生.png", 固定顏色: true},
  ],
  聖誕球_蝴蝶結: [
    {path: "聖誕球_蝴蝶結_L.png", 調整: 0.8},
    {path: "聖誕球_蝴蝶結_F1.png", 調整: 0.9},
    {path: "聖誕球_蝴蝶結_F2.png", 調整: 1},
  ],
  聖誕球_綁繩: [
    {path: "聖誕球_綁繩.png", 調整: 1},
  ],
  聖誕球_笑臉: [ {path: "聖誕球_笑臉_F.png", 調整: 1} ],
  聖誕球_閃亮: [ {path: "聖誕球_閃亮_F.png", 調整: 1} ],
  聖誕球_愛心: [ {path: "聖誕球_愛心_F.png", 調整: 1} ],
  聖誕球_雪花: [ {path: "聖誕球_雪花_F.png", 調整: 1} ],
  聖誕球_星星: [ {path: "聖誕球_星星_F.png", 調整: 1} ],
  禮物盒: [
    {path: "禮物盒_L.png", 調整: 0.6},
    {path: "禮物盒_F影深.png", 調整: 0.7},
    {path: "禮物盒_F影淺.png", 調整: 0.85},
    {path: "禮物盒_F.png", 調整: 1},
  ],
  禮物盒_禮物盒蓋: [
    {path: "禮物盒_禮物盒蓋_L.png", 調整: 0.6},
    {path: "禮物盒_禮物盒蓋_F影深.png", 調整: 0.7},
    {path: "禮物盒_禮物盒蓋_F影淺.png", 調整: 0.85},
    {path: "禮物盒_禮物盒蓋_F.png", 調整: 1},
  ],
  禮物盒_緞帶: [
    {path: "禮物盒_緞帶_L.png", 調整: 0.6},
    {path: "禮物盒_緞帶_F影深.png", 調整: 0.7},
    {path: "禮物盒_緞帶_F影淺.png", 調整: 0.85},
    {path: "禮物盒_緞帶_F.png", 調整: 1},
  ],
  禮物盒_蝴蝶結: [
    {path: "禮物盒_蝴蝶結_L.png", 調整: 0.6},
    {path: "禮物盒_蝴蝶結_F影深.png", 調整: 0.7},
    {path: "禮物盒_蝴蝶結_F影淺.png", 調整: 0.85},
    {path: "禮物盒_蝴蝶結_F.png", 調整: 1},
  ],
  禮物盒_鈴鐺蝴蝶結: [
    {path: "禮物盒_鈴鐺蝴蝶結_鈴鐺.png", 固定顏色: true},
    {path: "禮物盒_鈴鐺蝴蝶結_L.png", 調整: 0.6},
    {path: "禮物盒_鈴鐺蝴蝶結_F影深.png", 調整: 0.7},
    {path: "禮物盒_鈴鐺蝴蝶結_F影淺.png", 調整: 0.85},
    {path: "禮物盒_鈴鐺蝴蝶結_F.png", 調整: 1},
  ],
  聖誕襪: [
    {path: "聖誕襪_L.png", 調整: 0.6},
    {path: "聖誕襪_F影深.png", 調整: 0.7},
    {path: "聖誕襪_F影淺.png", 調整: 0.85},
    {path: "聖誕襪_F.png", 調整: 1},
  ],
  聖誕襪_腳跟: [
    {path: "聖誕襪_腳跟_L.png", 調整: 0.78},
    {path: "聖誕襪_腳跟_F影.png", 調整: 0.85},
    {path: "聖誕襪_腳跟_F.png", 調整: 1},
  ],
  聖誕襪_襪口: [
    {path: "聖誕襪_襪口_L.png", 調整: 0.78},
    {path: "聖誕襪_襪口_F影深.png", 調整: 0.8},
    {path: "聖誕襪_襪口_F影淺.png", 調整: 0.9},
    {path: "聖誕襪_襪口_F.png", 調整: 1},
  ],
  聖誕襪_蝴蝶結: [
    {path: "聖誕襪_蝴蝶結_L.png", 調整: 0.7},
    {path: "聖誕襪_蝴蝶結_F影.png", 調整: 0.8},
    {path: "聖誕襪_蝴蝶結_F.png", 調整: 1},
  ],
  聖誕襪_果實: [
    {path: "聖誕襪_果實.png", 固定顏色: true},
  ],
  聖誕襪_星星: [
    {path: "聖誕襪_星星_L.png", 調整: 0.9},
    {path: "聖誕襪_星星_F光.png", 調整: 1.4},
    {path: "聖誕襪_星星_F.png", 調整: 1},
  ],
  聖誕襪_鈴鐺: [
    {path: "聖誕襪_鈴鐺_L.png", 調整: 0.85},
    {path: "聖誕襪_鈴鐺_F光.png", 調整: 1.4},
    {path: "聖誕襪_鈴鐺_F影.png", 調整: 0.95},
    {path: "聖誕襪_鈴鐺_F.png", 調整: 1},
  ],
};
async function 啟動時載入樣式裝飾圖片() {
  let promise_arr = Object.entries(圖組庫).map(async ([圖組ID, 圖組內容]) => {
    try {
      圖組庫[圖組ID] = await 取圖組(圖組內容);
    }
    catch (err) {
      delete 圖組庫[圖組ID];
    }
  });
  await Promise.all(promise_arr);
  console.log("圖片載入完成");
}
async function 取圖組(set_arr) {
  let promise_arr = set_arr.map(set => {
    return new Promise((resolve, reject) => {
      set.圖 = new Image();
      set.圖.onload = () => resolve(set);
      set.圖.onerror = () => resolve(null);
      set.圖.src = "./imgs/" + set.path;
    });
  });
  let imgs = await Promise.all(promise_arr);
  imgs = imgs.filter(v => v);
  if(imgs.length == 0) throw new Error("無圖片");
  return imgs;
}

/* ================================ */
/*  畫整個                          */
/* ================================ */
function 畫整個樣式裝飾(畫布, 繪製資訊) {
  畫布.getContext("2d").clearRect(0, 0, 畫布.width, 畫布.height);

  let 底圖名稱 = 繪製資訊.底圖?.名稱;
  let 樣式參考 = 樣式裝飾庫[底圖名稱];
  if(!底圖名稱 || !樣式參考) return;

  樣式參考.順序.forEach(繪製目標 => {
    let 圖組名稱 = "", 顏色 = "";
    if(繪製目標 == "底圖") {
      圖組名稱 = 繪製資訊.底圖?.名稱;
      顏色 = 繪製資訊.底圖?.顏色;
    }
    else if(樣式參考.固定?.[繪製目標]) {
      圖組名稱 = 樣式參考.固定[繪製目標].名稱;
      顏色 = 樣式參考.固定[繪製目標].顏色;
    }
    else if(繪製資訊[繪製目標]) {
      圖組名稱 = 底圖名稱 + "_" + 繪製資訊[繪製目標].名稱;
      顏色 = 繪製資訊[繪製目標].顏色;
    }
    else return;
    let 目標圖組 = 圖組庫[圖組名稱];
    if(!圖組名稱 || !目標圖組) return;
    let 目標顏色 = 顏色 || "#ffffff";
    繪製圖組(畫布, 目標圖組, 目標顏色);
  });
}

/* ================================ */
/*  繪製圖組                        */
/* ================================ */
function 繪製圖組(畫布, 圖組, 顏色) {
  let ctx = 畫布.getContext("2d");
  for(let i = 圖組.length; i--; ) {
    let {圖, 調整, 固定顏色} = 圖組[i];
    if(固定顏色) ctx.drawImage(圖, 0, 0);
    else {
      let 目標顏色 = 調亮度(顏色, 調整);
      疊色(畫布, 圖, 目標顏色);
    }
  }
}
function 調亮度(hex, ratio) {
  return "#" + [1,3,5].map(i => {
    let v = parseInt(hex.slice(i, i + 2),16) * ratio;
    return Math.round(Math.min(Math.max(v, 0), 255)).toString(16).padStart(2, "0")
  }).join("");
}
function 疊色(畫布, 遮色片, 顏色) {
  let temp = document.createElement('canvas');
  temp.width = 畫布.width;
  temp.height = 畫布.height;

  let ctx = temp.getContext("2d");
  ctx.drawImage(遮色片, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = 顏色;
  ctx.fillRect(0, 0, temp.width, temp.height);

  畫布.getContext("2d").drawImage(temp, 0, 0);
}

