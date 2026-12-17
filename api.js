function post(action, data = {}) {
  if(!window.XMLHttpRequest) {
    alert("無法連線，換一個瀏覽器試試");
    return;
  }
  data.action = action || "";
  let url = "https://script.google.com/macros/s/AKfycbxNMRO9ErFs9pNRUrijXWEJTnioenpBNbltIHSVrBfhSXcYhCdcpMJfwMKZ8qEXJTew/exec";
  return new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.responseType = "json";
    xhr.addEventListener("load", () => {
      if(xhr.status == 200) {
        resolve(xhr.response);
      }
      else {
        reject(xhr.status);
      }
    });
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    let content = JSON.stringify(data);
    xhr.send("content=" + encodeURIComponent(content.replace(/\&/g, "＆")));
  });
}
