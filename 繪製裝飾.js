/* ================================ */
/*  啟動時                          */
/* ================================ */
window.addEventListener("load", async () => {
  繪製區初始化();

  繪製L_圖層0.addEventListener("click", () => 選擇圖層(繪製L_圖層0, 繪製_圖層0));
  繪製L_圖層1.addEventListener("click", () => 選擇圖層(繪製L_圖層1, 繪製_圖層1));
  繪製L_圖層2.addEventListener("click", () => 選擇圖層(繪製L_圖層2, 繪製_圖層2));

  繪製T_上一步.addEventListener("click", 繪製紀錄.上一步);
  繪製T_下一步.addEventListener("click", 繪製紀錄.下一步);
  繪製T_筆.addEventListener("click", () => 繪製模式切換("繪製"));
  繪製T_筆顏色.addEventListener("change", 繪製紀錄.記一筆);
  繪製T_粗細.addEventListener("click", 繪製粗細切換);
  繪製T_橡皮擦.addEventListener("click", () => 繪製模式切換("擦除"));
  繪製T_清空.addEventListener("click", 清空目前圖層);

  繪製_觸控區.addEventListener("contextmenu", e => e.preventDefault());
  繪製_觸控區.addEventListener("mousemove", 更新繪製座標);
  繪製_觸控區.addEventListener("mousedown", 繪製_按下);
  window.addEventListener("mouseup", 繪製_放開);

  window.addEventListener("keydown", 繪製_快捷鍵設定);

  繪製_上傳圖片_input.addEventListener("change", upload_img);
});
function 繪製區初始化() {
  繪製紀錄.清除();
  繪製_圖層0.width = 48;
  繪製_圖層1.width = 48;
  繪製_圖層2.width = 48;
  繪製T_筆顏色.value = "#000000";
  選擇圖層(繪製L_圖層0, 繪製_圖層0);
  繪製紀錄.記一筆();
}
async function 讀base64到繪製區(base64_0, base64_1, base64_2) {
  繪製區初始化();
  let promise_arr = [
    {base: base64_0, cvs: 繪製_圖層0},
    {base: base64_1, cvs: 繪製_圖層1},
    {base: base64_2, cvs: 繪製_圖層2},
  ].map(({base, cvs}) => {
    return new Promise(resolve => {
      let img = new Image();
      img.onload = () => {
        cvs.getContext("2d").drawImage(img, 0, 0);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = 'data:image/png;base64,' + base;
    });
  });
  await Promise.all(promise_arr);
  繪製紀錄.記一筆();
}

/* ================================ */
/*  進入                            */
/* ================================ */
function 開始做繪製裝飾() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  P新禮物_繪製.classList.add("open");
}

/* ================================ */
/*  結束                            */
/* ================================ */
function 繪製取消() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  P新禮物_入口.classList.add("open");
}
function 繪製完成() {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("open"));
  新禮物預覽.width = 48;
  新禮物預覽.height = 48;
  let ctx = 新禮物預覽.getContext("2d");
  ctx.drawImage(繪製_圖層2, 0, 0);
  ctx.drawImage(繪製_圖層1, 0, 0);
  ctx.drawImage(繪製_圖層0, 0, 0);
  新禮物預覽.type = "繪製";
  P新禮物_入口.classList.add("open");
}

/* ================================ */
/*  工具操作                        */
/* ================================ */
let 目前繪製模式 = "繪製";
function 繪製模式切換(目標) {
  目前繪製模式 = 目標;
  繪製_工具列.setAttribute("mode", 目標);
}
function 清空目前圖層() {
  目前圖層.getContext("2d").clearRect(0, 0, 48, 48);
  繪製紀錄.記一筆();
}
function 繪製粗細切換() {
  let val = +繪製T_粗細.value;
  繪製T_粗細.value = (val + 1) % 3;
  繪製T_粗細.innerText = ["細", "中", "粗"][繪製T_粗細.value];
}
function 繪製_快捷鍵設定({code}) {
  if(!P新禮物_繪製.matches(".open")) return;
  switch(code) {
    case "KeyQ": 繪製T_上一步.click(); break;
    case "KeyW": 繪製T_下一步.click(); break;
    case "KeyA": 繪製T_筆.click(); break;
    case "KeyS": 繪製T_橡皮擦.click(); break;
    case "KeyD": 繪製T_粗細.click(); break;
  }
}

/* ================================ */
/*  游標處理                        */
/* ================================ */
let 繪製_座標x = 0;
let 繪製_座標y = 0;
let 滑鼠_繪製中 = false;
let 滑鼠_吸色中 = false;
function 更新繪製座標({offsetX, offsetY}) {
  let per_size = 繪製_觸控區.offsetWidth / 48;
  繪製_座標x = Math.min(Math.max(Math.floor(offsetX / per_size), 0), 47);
  繪製_座標y = Math.min(Math.max(Math.floor(offsetY / per_size), 0), 47);
  if(滑鼠_繪製中) {
    if(目前繪製模式 == "繪製") 繪製_畫上顏色(目前圖層, 繪製_座標x, 繪製_座標y);
    else if(目前繪製模式 == "擦除") 繪製_擦除顏色(目前圖層, 繪製_座標x, 繪製_座標y);
  }
  else if(滑鼠_吸色中) console.log(繪製_座標x, 繪製_座標y);
}
function 繪製_按下({button}) {
  if(滑鼠_繪製中 || 滑鼠_吸色中) return;
  if(button == 0) 滑鼠_繪製中 = true;
  else if(button == 2) 滑鼠_吸色中 = true;
}
function 繪製_放開({button}) {
  if(滑鼠_繪製中 && button == 0) {
    滑鼠_繪製中 = false;
    繪製紀錄.記一筆();
  }
  else if(滑鼠_吸色中 && button == 2) {
    繪製_吸取顏色(目前圖層, 繪製_座標x, 繪製_座標y);
    滑鼠_吸色中 = false;
    繪製紀錄.記一筆();
  }
}
function 繪製_畫上顏色(目標圖層, x, y) {
  let ctx = 目標圖層.getContext("2d");
  ctx.save();
  ctx.fillStyle = 繪製T_筆顏色.value;
  ctx.fillRect(x, y, 1, 1);
  if(繪製T_粗細.value >= 1) {
    ctx.fillRect(x + 1, y, 1, 1);
    ctx.fillRect(x, y + 1, 1, 1);
  }
  if(繪製T_粗細.value >= 2) {
    ctx.fillRect(x - 1, y, 1, 1);
    ctx.fillRect(x, y - 1, 1, 1);
  }
  ctx.restore();
}
function 繪製_擦除顏色(目標圖層, x, y) {
  let ctx = 目標圖層.getContext("2d");
  ctx.clearRect(x, y, 1, 1);
  if(繪製T_粗細.value >= 1) {
    ctx.clearRect(x + 1, y, 1, 1);
    ctx.clearRect(x, y + 1, 1, 1);
  }
  if(繪製T_粗細.value >= 2) {
    ctx.clearRect(x - 1, y, 1, 1);
    ctx.clearRect(x, y - 1, 1, 1);
  }
}
function 繪製_吸取顏色(目標圖層, x, y) {
  let [r, g, b] = 目標圖層.getContext("2d").getImageData(x, y, 1, 1).data;
  let color = "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
  繪製T_筆顏色.value = color;
}

/* ================================ */
/*  圖層控制                        */
/* ================================ */
let 目前圖層 = null;
function 選擇圖層(按紐, 圖層) {
  繪製_圖層區.querySelectorAll(".active").forEach(el => el.classList.remove("active"));
  按紐.classList.add("active");
  目前圖層 = 圖層;
}
const 空白base64 = "iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAAmUlEQVR4AeySwQ2EMBDETtd/0TSQz8gyCGGeaNcQO//fy58O8HTAClQAGugKQYF4vQJYIQRUAArE6xXACiGgAlAgXq8AVggBFYAC8fqXCmBZCqACitYBWoFBljJaAUXrAK3AIEsZrYCidYBWYJCljFZA0TpAKzDIUkYroGgdoBUYZCmjTgHlV8/QDnD2ct/bCtzn+vyl1xe4AAAA//84mcMzAAAABklEQVQDABHJAGH6DKeVAAAAAElFTkSuQmCC";
function 取得base64(目標圖層) {
  let base64 = 目標圖層.toDataURL("image/png").split(",")[1];
  if(base64 == 空白base64) return "";
  return base64;
}
async function 從base64還原(目標畫布, base64_0, base64_1, base64_2) {
  let promise_arr = [base64_2, base64_1, base64_0]
  .map(base64 => {
    return new Promise((resolve, reject) => {
      let img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve();
      img.src = 'data:image/png;base64,' + base64;
    });
  });
  let imgs = await Promise.all(promise_arr);
  let ctx = 目標畫布.getContext("2d");
  imgs.filter(v => v).forEach(img => ctx.drawImage(img, 0, 0));
}

/* ================================ */
/*  上傳下載                        */
/* ================================ */
function 用網址上傳到繪製區() {
  if(!confirm("網址上傳將會取代所有圖層內容，確定要上傳嗎？")) return;
  let 網址 = prompt("在這裡貼上圖片網址");
  main.classList.add("資料送出中");
  let img = new Image();
  img.addEventListener("load", () => {
    繪製_圖層0.width = 48;
    繪製_圖層1.width = 48;
    繪製_圖層2.width = 48;
    let ctx = 繪製_圖層0.getContext("2d");
    let x = Math.round((48 - img.width) / 2);
    let y = Math.round((48 - img.height) / 2);
    ctx.drawImage(img, x, y);
    main.classList.remove("資料送出中");
  });
  img.addEventListener("error", () => {
    alert("圖片上傳失敗");
    main.classList.remove("資料送出中");
  });
  img.src = 網址;
}
function 上傳圖檔到目前圖層() {
  if(!confirm("上傳圖檔將會取代目前選擇的圖層內容，確定要上傳嗎？")) return;
  繪製_上傳圖片_input.click();
}
async function upload_img() {
  let img = await createImageBitmap(繪製_上傳圖片_input.files[0]);
  let ctx = 目前圖層.getContext('2d');
  ctx.clearRect(0, 0, 48, 48);
  ctx.drawImage(img, 0, 0);
  繪製紀錄.記一筆();
}
function 下載目前圖層() {
  let a = document.createElement("a");
  a.href = 目前圖層.toDataURL("image/png");
  a.download = "圖層.png";
  a.click();
}

/* ================================ */
/*  步驟紀錄                        */
/* ================================ */
const 繪製紀錄 = (() => {
  const thiz = {};
  let 紀錄列 = [];
  let 目前記錄 = -1;

  Object.defineProperty(thiz, "清除", { writable: false, value: 清除 });
  Object.defineProperty(thiz, "記一筆", { writable: false, value: 記一筆 });
  Object.defineProperty(thiz, "上一步", { writable: false, value: 上一步 });
  Object.defineProperty(thiz, "下一步", { writable: false, value: 下一步 });

  function 產生新紀錄() {
    let save0 = document.createElement("canvas");
    let save1 = document.createElement("canvas");
    let save2 = document.createElement("canvas");
    save0.width = save1.width = save2.width = 48;
    save0.height = save1.height = save2.height = 48;
    save0.getContext("2d").drawImage(繪製_圖層0, 0, 0);
    save1.getContext("2d").drawImage(繪製_圖層1, 0, 0);
    save2.getContext("2d").drawImage(繪製_圖層2, 0, 0);
    let color = 繪製T_筆顏色.value;
    return {save0, save1, save2, color};
  }
  function 從記錄還原() {
    let 目標記錄 = 紀錄列[目前記錄];
    if(!目標記錄) return;
    let ctx0 = 繪製_圖層0.getContext("2d");
    let ctx1 = 繪製_圖層1.getContext("2d");
    let ctx2 = 繪製_圖層2.getContext("2d");
    ctx0.clearRect(0, 0, 48, 48);
    ctx1.clearRect(0, 0, 48, 48);
    ctx2.clearRect(0, 0, 48, 48);
    ctx0.drawImage(目標記錄.save0, 0, 0);
    ctx1.drawImage(目標記錄.save1, 0, 0);
    ctx2.drawImage(目標記錄.save2, 0, 0);
    繪製T_筆顏色.value = 目標記錄.color;
  }

  function 清除() {
    紀錄列 = [];
    目前記錄 = -1;
    更新按紐();
  }
  function 記一筆() {
    紀錄列 = 紀錄列.slice(0, 目前記錄 + 1);
    紀錄列.push(產生新紀錄());
    if(紀錄列.length > 30) 紀錄列 = 紀錄列.slice(紀錄列.length - 30);
    目前記錄 = 紀錄列.length - 1;
    更新按紐();
  }
  function 上一步() {
    if(目前記錄 <= 0) return;
    目前記錄--;
    從記錄還原();
    更新按紐();
  }
  function 下一步() {
    目前記錄 = Math.min(目前記錄 + 1, 紀錄列.length - 1);
    從記錄還原();
    更新按紐();
  }

  function 更新按紐() {
    if(目前記錄 <= 0) 繪製T_上一步.setAttribute("disabled", "");
    else 繪製T_上一步.removeAttribute("disabled");
    if(目前記錄 >= 紀錄列.length - 1) 繪製T_下一步.setAttribute("disabled", "");
    else 繪製T_下一步.removeAttribute("disabled");
  }

  return thiz;
})();


