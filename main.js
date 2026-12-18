/* ================================ */
/*  啟動時                          */
/* ================================ */
window.addEventListener("load", async () => {
  try {
    A廣場.style.setProperty("--縮放倍數", 縮放倍數);
    await 啟動時讀取_uuid();
    await 啟動時讀取_全部東西();
    讀取中.remove();
    A廣場_holder.scrollTop = A廣場_holder.scrollHeight - A廣場_holder.clientHeight;
    A廣場_holder.scrollLeft = (A廣場_holder.scrollWidth - A廣場_holder.clientWidth) / 2;
  }
  catch (err) {
    讀取中.innerText = "讀取失敗，嘗試重新整理或聯絡阿蝦\n錯誤：\n" + err.message;
  }
});

const 縮放倍數 = 2;

/* ================================ */
/*  啟動時讀取                      */
/* ================================ */
let myid = null, myname = "";
async function 啟動時讀取_uuid() {
  myid = localStorage.getItem("myid");
  if(!myid) {
    let 名字 = prompt("在這裡填寫你是誰\n送出的禮物都會是匿名的，但因為不使用帳號密碼的關係，這個名字是在你失去登入時找回自己用的\n找回的方式是直接去私訊阿蝦，不是阿蝦朋友不能使用找回功能");
    myname = (名字 || "未命名").trim().substr(0, 15);
    myid = crypto.randomUUID();
    localStorage.setItem("myid", myid);
    let res = await post("新的使用者", {
      uuid: myid, name: myname,
    });
    if(res.error) {
      alert(res.error);
      throw new Error("新增使用者失敗");
    }
  }
  else {
    let res = await post("舊的使用者", {uuid: myid});
    if(res.error) {
      console.error(res.error);
      localStorage.removeItem("myid");
      await 啟動時讀取_uuid();
    }
    else {
      myname = res.name;
    }
  }
}
async function 啟動時讀取_全部東西() {
  let res = await post("全部的樹和禮物", {uuid: myid});
  更新樹選項(res.樹s);
  A廣場.innerHTML = "";
  顯示全部樹(res.樹s);
  res.禮物s.forEach(禮物 => 在廣場顯示一個禮物(禮物));
  更新我的禮物列表(res.禮物s);
  console.log("樹和禮物載入完成");
}
function 更新樹選項(樹s) {
  新禮物要送給誰.innerHTML = "";
  let opt = document.createElement("option");
  opt.innerText = "-";
  opt.setAttribute("hidden", "");
  opt.value = "";
  新禮物要送給誰.append(opt);
  Object.entries(樹s).forEach(([樹ID, 樹]) => {
    let opt = document.createElement("option");
    opt.innerText = 樹.標題;
    opt.value = 樹ID;
    新禮物要送給誰.append(opt);
  });
}
function 顯示全部樹(樹s) {
  Object.entries(樹s).forEach(([樹ID, 樹]) => {
    // 樹本體
    let 樹el = document.createElement("div");
    樹el.classList.add("樹");
    樹el.setAttribute("樹ID", 樹ID);
    設定座標功能(樹el);
    樹el.x = 樹.x, 樹el.y = 樹.y;
    A廣場.append(樹el);

    // 樹標題
    let 標題el = document.createElement("div");
    標題el.classList.add("標題");
    標題el.innerText = 樹.標題;

    // 樹的圖
    let 樹的圖 = new Image();
    樹的圖.onload = () => {
      樹的圖.style.width = 樹的圖.width * 縮放倍數 + "px";
    };
    樹的圖.src = "./trees/" + 樹.圖檔路徑;

    // 樹的禮物區
    let 禮物區el = document.createElement("div");
    禮物區el.classList.add("禮物區");
    禮物區el.setAttribute("slughome", "");

    樹el.append(樹的圖, 標題el, 禮物區el);
  });
}
function 在廣場顯示一個禮物(禮物) {
  let 禮物區el = document.querySelector(`.樹[樹ID="${禮物.樹ID}"] .禮物區`);
  if(!禮物區el) return;

  // 禮物本體
  let 禮物el = document.createElement("div");
  禮物el.classList.add("禮物");
  禮物el.setAttribute("禮物ID", 禮物.禮物ID);
  設定座標功能(禮物el);
  禮物el.x = 禮物.x;
  禮物el.y = 禮物.y;
  if(禮物.可編輯) {
    禮物el.classList.add("可編輯");
    設定禮物拖曳事件(禮物.禮物ID, 禮物el);
  }
  禮物區el.append(禮物el);

  // 禮物的圖片
  let 禮物圖 = document.createElement("canvas");
  禮物圖.width = 48;
  禮物圖.height = 48;
  if(禮物.裝飾類型 == "樣式") {
    let 樣式json = typeof 禮物.樣式 == "string" ? JSON.parse(禮物.樣式) : 禮物.樣式;
    畫整個樣式裝飾(禮物圖, 樣式json);
  }
  else if(禮物.裝飾類型 == "繪製") {
    從base64還原(禮物圖, 禮物.base64_0, 禮物.base64_1, 禮物.base64_2);
  }
  else if(禮物.裝飾類型 == "網址") {
    用網址繪製裝飾(禮物圖, 禮物.圖片網址);
  }

  // 禮物的標題
  let 標題el = document.createElement("div");
  標題el.classList.add("標題");
  標題el.innerText = 禮物.標題;

  禮物el.append(禮物圖, 標題el);
  return 禮物el;
}
function 設定座標功能(el) {
  Object.defineProperty(el, "x", {
    get: () => Math.round(parseFloat(el.style.left) / 縮放倍數),
    set: v => el.style.left = Math.round(v * 縮放倍數) + "px",
  });
  Object.defineProperty(el, "y", {
    get: () => Math.round(parseFloat(el.style.top) / 縮放倍數),
    set: v => el.style.top = Math.round(v * 縮放倍數) + "px",
  });
}
function 設定禮物拖曳事件(禮物ID, 禮物el) {
  let save_x = 禮物el.x, save_y = 禮物el.y;
  禮物el.setAttribute("slug", "");
  禮物el.addEventListener("squirmstart", ({detail}) => {
    save_x = 禮物el.x, save_y = 禮物el.y;
  });
  禮物el.addEventListener("squirming", ({detail}) => {
    detail.auto_move({clamp: true});
  });
  禮物el.addEventListener("squirmed", ({detail}) => {
    if(confirm("確定要移動禮物嗎？")) {
      main.classList.add("資料送出中");
      post("移動禮物", {禮物ID, x: 禮物el.x, y: 禮物el.y}).then(res => {
        alert(res.error || res.ok);
        main.classList.remove("資料送出中");
      });
    }
    else {
      禮物el.x = save_x, 禮物el.y = save_y;
    }
  });
}

let 我的禮物s_data = [];
function 更新我的禮物列表(禮物s) {
  我的禮物列表.innerHTML = "";
  我的禮物s_data = [];
  禮物s.filter(禮物 => 禮物.可編輯)
  .forEach(禮物 => 在禮物列表顯示一個(禮物));
}
function 在禮物列表顯示一個(禮物) {
  我的禮物s_data.push(禮物);
  let 樹標題el = document.querySelector(`.樹[樹id="${禮物.樹ID}"] > .標題`);
  let 樹標題 = 樹標題el ? `[${樹標題el.innerText}] ` : "";
  let 禮物row = document.createElement("div");
  禮物row.classList.add("禮物");
  禮物row.setAttribute("禮物ID", 禮物.禮物ID);
  禮物row.innerText = 樹標題 + 禮物.標題;
  禮物row.addEventListener("click", () => {
    開始編輯禮物(禮物);
  });
  我的禮物列表.append(禮物row);
  return 禮物row;
}

/* ================================ */
/*  新禮物介面                      */
/* ================================ */
let 編輯中的禮物 = null;
function 開始做新禮物() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  編輯中的禮物 = null;
  P新禮物_入口.classList.add("open");
}
function 取消做新禮物() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
}
function 開始編輯禮物(禮物) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  新禮物要送給誰.value = 禮物.樹ID;
  新禮物預覽.width = 48;
  新禮物預覽.height = 48;
  新禮物預覽.type = 禮物.裝飾類型;
  禮物標題輸入.value = 禮物.標題;
  禮物內文輸入.value = 禮物.內文;
  編輯中的禮物 = 禮物;

  let 樣式json = 禮物.樣式;
  if(typeof 禮物.樣式 == "string") 樣式json = JSON.parse(禮物.樣式 || "{}");
  if(禮物.裝飾類型 == "樣式") {
    畫整個樣式裝飾(新禮物預覽, 樣式json);
  }
  else if(禮物.裝飾類型 == "繪製") {
    從base64還原(新禮物預覽, 禮物.base64_0, 禮物.base64_1, 禮物.base64_2);
  }
  else if(禮物.裝飾類型 == "網址") {
    用網址繪製裝飾(新禮物預覽, 禮物.圖片網址);
  }

  讀樣式到編輯區(樣式json);
  讀base64到繪製區(禮物.base64_0, 禮物.base64_1, 禮物.base64_2);
  新禮物預覽.圖片網址 = 禮物.圖片網址;

  P新禮物_入口.classList.add("open");
}
async function 用網址上傳裝飾_按鈕觸發() {
  let 網址 = prompt("在這裡貼上圖片網址，僅限噗浪表符");
  if(!網址) return;
  main.classList.add("資料送出中");
  try {
    await 用網址繪製裝飾(新禮物預覽, 網址);
    新禮物預覽.type = "網址";
    新禮物預覽.圖片網址 = 網址;
  }
  catch (err) {
    alert(err.message);
  }
  main.classList.remove("資料送出中");
}
function 用網址繪製裝飾(畫布, 網址) {
  if(!/^https\:\/\/emos.plurk.com\/.*/.test(網址)) {
    throw new Error("錯誤，這個網址不是噗浪表符");
  }
  return new Promise((resolve, reject) => {
    let img = new Image();
    img.addEventListener("load", () => {
      畫布.width = 48;
      畫布.height = 48;
      let ctx = 畫布.getContext("2d");
      let x = Math.round((48 - img.width) / 2);
      let y = Math.round((48 - img.height) / 2);
      ctx.drawImage(img, x, y);
      resolve(img);
    });
    img.addEventListener("error", (err) => {
      reject(err);
    });
    img.src = 網址;
  });
}

/* ================================ */
/*  完成新禮物                      */
/* ================================ */
function 完成新禮物的檢查() {
  let err = [];
  let 新禮物 = {
    禮物ID: Date.now(),
    樹ID: "",
    x: 0,
    y: 0,
    作者登入碼: "",
    標題: "",
    內文: "",
    裝飾類型: "",
    樣式: "",
    base64_0: "",
    base64_1: "",
    base64_2: "",
  };

  if(編輯中的禮物) {
    新禮物.禮物ID = 編輯中的禮物.禮物ID;
    新禮物.x = 編輯中的禮物.x;
    新禮物.y = 編輯中的禮物.y;
    新禮物.樣式 = 編輯中的禮物.樣式;
    新禮物.base64_0 = 編輯中的禮物.base64_0;
    新禮物.base64_1 = 編輯中的禮物.base64_1;
    新禮物.base64_2 = 編輯中的禮物.base64_2;
    新禮物.圖片網址 = 編輯中的禮物.圖片網址;
  }

  if(!新禮物要送給誰.value) err.push("要選禮物要放哪");
  else 新禮物.樹ID = 新禮物要送給誰.value;

  let 樹el = document.querySelector(`.樹[樹ID="${新禮物.樹ID}"] img`);
  if(!編輯中的禮物 && 樹el) {
    let 樹w = 樹el.width / 縮放倍數 + 96;
    let 樹h = 樹el.height / 縮放倍數 + 48;
    新禮物.x = 樹w / 2 - 24;
    新禮物.y = 樹h - 48;
  }

  新禮物.作者登入碼 = myid;

  新禮物.標題 = 禮物標題輸入.value.trim();
  if(!新禮物.標題) err.push("標題不能是空的");
  else if(新禮物.標題.length > 15) err.push("標題最多 15 個字");

  新禮物.內文 = 禮物內文輸入.value.trim();
  if(新禮物.內文.length > 360) err.push("內文不能超過 360 個字");

  新禮物.裝飾類型 = 新禮物預覽.type;
  if(新禮物.裝飾類型 == "樣式") {
    新禮物.樣式 = JSON.stringify(取得已選樣式資訊());
  }
  else if(新禮物.裝飾類型 == "繪製") {
    新禮物.base64_0 = 取得base64(繪製_圖層0);
    新禮物.base64_1 = 取得base64(繪製_圖層1);
    新禮物.base64_2 = 取得base64(繪製_圖層2);
    if(新禮物.base64_0 == "" && 新禮物.base64_1 == "" && 新禮物.base64_2 == "") {
      err.push("自己繪製的裝飾品不能是空白的");
    }
  }
  else if(新禮物.裝飾類型 == "網址") {
    新禮物.圖片網址 = 新禮物預覽.圖片網址;
  }
  else err.push("裝飾品不能是空的");

  if(err.length) throw new Error(err.join("\n"));
  return 新禮物;
}
async function 確定完成新禮物() {
  try {
    let 禮物資料 = 完成新禮物的檢查();
    main.classList.add("資料送出中");
    if(編輯中的禮物) {
      let res = await post("編輯禮物", {禮物資料});
      禮物資料.可編輯 = 1;
      let 舊禮物el = document.querySelector(`#A廣場 [禮物ID="${編輯中的禮物.禮物ID}"]`);
      let 舊禮物row = document.querySelector(`#我的禮物列表 [禮物ID="${編輯中的禮物.禮物ID}"]`);
      let 禮物el = 在廣場顯示一個禮物(禮物資料);
      let 禮物row = 在禮物列表顯示一個(禮物資料);
      if(舊禮物el) { 舊禮物el.after(禮物el); 舊禮物el.remove(); }
      if(舊禮物row) { 舊禮物row.after(禮物row); 舊禮物row.remove(); }
      alert(res.ok);
    }
    else {
      let res = await post("新的禮物", {禮物資料});
      禮物資料.可編輯 = 1;
      在廣場顯示一個禮物(禮物資料);
      在禮物列表顯示一個(禮物資料);
      alert(res.ok);
    }
    document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
    重置新禮物介面();
    main.classList.remove("資料送出中");
  }
  catch (err) {
    alert(err.message);
    main.classList.remove("資料送出中");
  }
}
function 重置新禮物介面() {
  新禮物要送給誰.value = "";
  新禮物預覽.width = 48;
  新禮物預覽.height = 48;
  新禮物預覽.type = null;
  禮物標題輸入.value = "";
  禮物內文輸入.value = "";
  編輯中的禮物 = null;
  繪製區初始化();
  樣式區初始化();
}
