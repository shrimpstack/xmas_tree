/* v 0.2.2 */

(function WindowDrag() {
  /* ================================ */
  /*  基礎初始                        */
  /* ================================ */
  window.addEventListener("load", function init() {
    let is_touch = false, is_start = false;
    window.addEventListener('mousedown', (e) => {
      if(is_touch) { is_touch = false; return; }
      base_start("mouse", e);
    });
    window.addEventListener('mousemove', (e) => {
      if(is_touch || !is_start) return;
      base_move("mouse", e);
    });
    window.addEventListener('mouseup', (e) => {
      if(is_touch || !is_start) return;
      base_end("mouse", e);
      is_start = null;
    });
    window.addEventListener('touchstart', (e) => {
      let touch = e.changedTouches[0];
      if(!touch) return;
      is_touch = true;
      base_start("touch", e, touch);
    });
    window.addEventListener('touchmove', (e) => {
      let touch = e.changedTouches[0];
      if(!touch || !is_start) return;
      base_move("touch", e, touch);
    }, { passive: false });
    window.addEventListener('touchend', (e) => {
      let touch = e.changedTouches[0];
      if(!touch || !is_start) return;
      base_end("touch", e, touch);
      is_start = null;
    });
    window.addEventListener("blur", () => {
      is_touch = false;
      is_start = false;
    });
    function base_start(type, raw_event, touch) {
      if(!type || is_scrollbar(raw_event)) return;
      is_start = true;
      let {target, pageX, pageY} = type == "touch" ? touch : raw_event;
      let event = new CustomEvent("wdragstart", { detail: {type, raw_event, target, pageX, pageY} });
      window.dispatchEvent(event);
    }
    function base_move(type, raw_event, touch) {
      if(!type) return;
      let {target, pageX, pageY} = type == "touch" ? touch : raw_event;
      let event = new CustomEvent("wdrag", { detail: {type, raw_event, target, pageX, pageY} });
      window.dispatchEvent(event);
    }
    function base_end(type, raw_event, touch) {
      if(!type) return;
      let {target, pageX, pageY} = type == "touch" ? touch : raw_event;
      let event = new CustomEvent("wdragend", { detail: {type, raw_event, target, pageX, pageY} });
      window.dispatchEvent(event);
    }
    function is_scrollbar({target, offsetX, offsetY}) {
      if(offsetX < 0 || offsetY < 0) return false;
      let style = getComputedStyle(target);
      let borderX = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
      let borderY = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      let scrollboxW = target.offsetWidth - borderX;
      let scrollboxH = target.offsetHeight - borderY;
      if(offsetX > scrollboxW || offsetY > scrollboxH) return false;
      return offsetX > target.clientWidth || offsetY > target.clientHeight;
    }
  });
})();

const Slug = (() => {
  /* ================================ */
  /*  事件                            */
  /* ================================ */
  let cur_objs = null, temp_objs = null;
  let start_check = {x: 0, y: 0, timeout: null};
  let start_detail = null;
  window.addEventListener("wdragstart", (e) => {
    temp_objs = get_start_objs(e.detail.target);
    if(!temp_objs) return;
    start_check = {x: e.detail.pageX, y: e.detail.pageY};
    start_detail = e.detail;
    start_check.timeout = setTimeout(() => true_slug_start(), 600);
  });
  window.addEventListener("wdrag", (e) => {
    if(temp_objs) {
      e.detail.raw_event.preventDefault();
      if(
        Math.abs(start_check.x - e.detail.pageX) >= 5 ||
        Math.abs(start_check.y - e.detail.pageY) >= 5
      ) true_slug_start();
    }
    if(!cur_objs) return;
    e.detail.raw_event.preventDefault();
    add_move_objs(e.detail.target, cur_objs);
    dispatch_move(cur_objs, e.detail);
  });
  window.addEventListener("wdragend", (e) => {
    clearTimeout(start_check.timeout);
    if(temp_objs) {
      dispatch_click(temp_objs, start_detail);
      temp_objs = null;
    }
    if(!cur_objs) return;
    dispatch_end(cur_objs, e.detail);
    cur_objs = null;
  });
  function true_slug_start() {
    if(!temp_objs) return;
    clearTimeout(start_check.timeout);
    cur_objs = temp_objs;
    temp_objs = null;
    dispatch_start(cur_objs, start_detail);
    window.getSelection()?.removeAllRanges();
  }

  /* ================================ */
  /*  觸發事件 - 檢查+位置            */
  /* ================================ */
  window.addEventListener("load", () => {
    let style = document.createElement("style");
    style.innerHTML = `:where([squirming]) { pointer-events: none; }`;
    document.head.append(style);
  });
  function dispatch_start(objs, detail) {
    get_all_start_param(objs, detail);
    objs.move_el?.setAttribute("squirming", "");
    objs.area?.setAttribute("sliding", "");
    start_dispatch_event(objs.area, "slugareaslidestart", objs, detail);
    start_dispatch_event(objs.starthome, "childsquirmstart", objs, detail);
    start_dispatch_event(objs.slime, "squirmstart", objs, detail);
  }
  function dispatch_move(objs, detail) {
    get_all_move_param(objs, detail);
    start_dispatch_event(objs.area, "slugareasliding", objs, detail);
    start_dispatch_event(objs.starthome, "childsquirming", objs, detail);
    if(objs.prevhome != objs.curhome) {
      start_dispatch_event(objs.prevhome, "slughomeleave", objs, detail);
      start_dispatch_event(objs.curhome, "slughomeenter", objs, detail);
    }
    else start_dispatch_event(objs.curhome, "slughomestay", objs, detail);
    start_dispatch_event(objs.slime, "squirming", objs, detail);
  }
  function dispatch_end(objs, detail) {
    get_all_move_param(objs, detail);
    objs.move_el?.removeAttribute("squirming");
    objs.area?.removeAttribute("sliding");
    start_dispatch_event(objs.area, "slugareaslidend", objs, detail);
    start_dispatch_event(objs.starthome, "childsquirmed", objs, detail);
    start_dispatch_event(objs.curhome, "sluglanded", objs, detail);
    start_dispatch_event(objs.slime, "squirmed", objs, detail);
  }
  function dispatch_click(objs, detail) {
    get_all_start_param(objs, detail);
    switch(objs.type) {
      case "area": start_dispatch_event(objs.area, "slugareaclick", objs, detail); break;
      case "magnethome": start_dispatch_event(objs.starthome, "magnethomeclick", objs, detail);
      default: {
        if(objs.starthome?.matches("magnethome")) {
          start_dispatch_event(objs.starthome, "magnethomeclick", objs, detail);
        }
        start_dispatch_event(objs.slime, "slugclick", objs, detail);
        break;
      }
    }
  }
  function start_dispatch_event(target, event_name, objs, detail) {
    if(!target) return;
    detail.raw_type = detail.type;
    let event_detail = {...detail, ...objs};
    if(is_slime_event(event_name)) add_event_func(event_detail);
    let event = new CustomEvent(event_name, { detail: event_detail });
    target.dispatchEvent(event);
  }

  /* ================================ */
  /*  事件方法                        */
  /* ================================ */
  function add_event_func(event_detail) {
    Object.defineProperty(event_detail, "update_parent_param", {
      writable: false, value: () => update_parent_param(event_detail),
    });
    Object.defineProperty(event_detail, "auto_move", {
      writable: false, value: (args) => event_detail_auto_move(event_detail, args),
    });
  }
  function update_parent_param(event_detail) {
    let parent_el = event_detail.move_el?.offsetParent;
    event_detail.parent_param = get_home_param(parent_el, event_detail, event_detail);
  }
  function event_detail_auto_move(event_detail, {clamp, follow_scroll} = {}) {
    let parent_param = event_detail.parent_param;
    let slime_param = event_detail.slime_param;
    let move_el = event_detail.move_el;
    if (!parent_param || !slime_param || !move_el) return;
    let x = clamp ? Math.max(parent_param.sideL, Math.min(parent_param.sideR, parent_param.cursorX)) : parent_param.cursorX;
    let y = clamp ? Math.max(parent_param.sideT, Math.min(parent_param.sideB, parent_param.cursorY)) : parent_param.cursorY;
    x += slime_param.l;
    y += slime_param.t;
    if(follow_scroll) {
      let parent_el = move_el.offsetParent;
      x += parent_el.scrollLeft;
      y += parent_el.scrollTop;
    }
    move_el.style.left = x + 'px';
    move_el.style.top = y + 'px';
  }

  /* ================================ */
  /*  找位置/大小                     */
  /* ================================ */
  /* start */
  function get_all_start_param(objs, detail) {
    objs.move_el = objs.shell || objs.slime;
    objs.slime_param = get_slime_param(objs, detail);
    objs.home_param = get_home_param(objs.starthome, objs, detail);
    objs.prevhome_param = {...objs.home_param};
    objs.curhome_param = {...objs.home_param};
    objs.doc_param = get_home_param(document.body.parentElement, objs, detail);
    objs.parent_param = get_home_param(objs.move_el?.offsetParent, objs, detail);
    objs.area_param = get_area_param(objs, detail);
  }
  /* move */
  function get_all_move_param(objs, detail) {
    calc_home_cursor(objs.home_param, detail);
    calc_area_cursor(objs.area_param, detail);
    calc_home_cursor(objs.doc_param, detail);
    objs.parent_param = get_home_param(objs.move_el?.offsetParent, objs, detail);
    objs.prevhome_param = get_home_param(objs.prevhome, objs, detail);
    objs.curhome_param = get_home_param(objs.curhome, objs, detail);
  }
  /* 通用 */
  function get_doc_rect(el) {
    let {x, y, width, height} = el.getBoundingClientRect();
    x += window.scrollX;
    y += window.scrollY;
    return {
      x, y, width, height,
      in_width: el.clientWidth,
      in_height: el.clientHeight,
    };
  }
  function get_slime_param(objs, detail) {
    if(!objs.move_el) return null;
    let rect = get_doc_rect(objs.move_el);
    let slime_param = {
      l: 0, t: 0, r: 0, b: 0,
      width: rect.width, height: rect.height
    };
    if(objs.type == "magnethome" || objs.slime.matches("[magnetslug], [magnetsnail]")) {
      slime_param.r = slime_param.width / 2;
      slime_param.b = slime_param.height / 2;
      slime_param.l = slime_param.r * -1;
      slime_param.t = slime_param.b * -1;
    }
    else {
      slime_param.l = rect.x - detail.pageX;
      slime_param.t = rect.y - detail.pageY;
      slime_param.r = slime_param.width + slime_param.l;
      slime_param.b = slime_param.height + slime_param.t;
    }
    return slime_param;
  }
  function get_home_param(home, objs, detail) {
    if(!home) return null;
    let {l = 0, t = 0, r = 0, b = 0} = objs.slime_param || {};
    let rect = get_doc_rect(home);
    let home_param = {
      sideL: l * -1,
      sideT: t * -1,
      sideR: rect.in_width - r,
      sideB: rect.in_height - b,
      rectX: rect.x,
      rectY: rect.y,
      width: rect.in_width,
      height: rect.in_height,
    };
    home_param.rangeW = home_param.sideR - home_param.sideL;
    home_param.rangeH = home_param.sideB - home_param.sideT;
    calc_home_cursor(home_param, detail);
    return home_param;
  }
  function calc_home_cursor(home_param, detail) {
    if(!home_param) return;
    home_param.cursorX = detail.pageX - home_param.rectX;
    home_param.cursorY = detail.pageY - home_param.rectY;
    home_param.rangeX = (home_param.cursorX - home_param.sideL) / home_param.rangeW;
    home_param.rangeY = (home_param.cursorY - home_param.sideT) / home_param.rangeH;
  }
  function get_area_param(objs, detail) {
    if(!objs.area) return null;
    let rect = get_doc_rect(objs.area);
    let area_param = {
      rectX: rect.x, rectY: rect.y,
      width: rect.in_width, height: rect.in_height,
    };
    calc_area_cursor(area_param, detail);
    return area_param;
  }
  function calc_area_cursor(area_param, detail) {
    if(!area_param) return;
    area_param.cursorX = detail.pageX - area_param.rectX;
    area_param.cursorY = detail.pageY - area_param.rectY;
    area_param.rangeX = area_param.cursorX / area_param.width;
    area_param.rangeY = area_param.cursorY / area_param.height;
    let in_area = true;
    if(area_param.cursorX < 0 || area_param.cursorX > area_param.width) in_area = false;
    if(area_param.cursorY < 0 || area_param.cursorY > area_param.height) in_area = false;
    area_param.in_area = in_area;
  }

  /* ================================ */
  /*  找物件 start                    */
  /* ================================ */
  function get_start_objs(target) {
    let get_str = [
      "[magnethome]",
      "[slugarea]",
      "[slug], [magnetslug]",
      "[snail], [magnetsnail]",
      "[noslug]",
    ].join(", ");
    let cur_target = target.closest(get_str);
    let objs = null;
    if(!cur_target) return null;
    else if(cur_target.matches("[noslug]")) return null;
    else if(cur_target.matches("[slugarea]")) objs = get_start_objs_area(cur_target);
    else if(cur_target.matches("[magnethome]")) objs = get_start_objs_magnet(cur_target);
    else if(cur_target.matches("[slug], [magnetslug]")) objs = get_start_objs_slug(cur_target);
    else if(cur_target.matches("[snail], [magnetsnail]")) objs = get_start_objs_snail(cur_target);
    if(objs?.starthome?.matches("[slughome]")) objs.prevhome = objs.curhome = objs.starthome;
    return objs;
  }
  function get_start_objs_area(target) {
    if(!target.matches("[slugarea]")) return null;
    if(target.matches("[disabled]")) return null;
    return {type: "area", area: target};
  }
  function get_start_objs_magnet(target) {
    if(!target.matches("[magnethome]")) return null;
    if(target.matches("[disabled]")) return null;
    let child = [...target.children].find(el => el.matches("[magnetslug], [snailshell]"));
    if(!child) return null;
    if(child.matches("[magnetslug]")) {
      return {type: "magnethome", starthome: target, slime: child};
    }
    else {
      let snail = child.querySelector("[magnetsnail]");
      let checkedshell = snail.closest("[snailshell]");
      if(checkedshell == child) return {type: "magnethome", starthome: target, slime: snail, shell: child};
      return null;
    }
    return null;
  }
  function get_start_objs_slug(target) {
    let slug = target.closest("[slug], [magnetslug]");
    if(!slug || slug.matches("[disabled]")) return null;
    let noslug = target.closest("[noslug], [slugarea], [magnethome]");
    if(noslug?.closest("[slug], [magnetslug]") == slug) return null;
    let obj = {type: "slug", slime: slug};
    if(slug.matches("[magnetslug]")) obj.type = "magnetslug";
    let starthome = slug.parentElement.closest("[slughome], [magnethome]");
    if(starthome) obj.starthome = starthome;
    if(starthome?.matches("[magnethome][disabled]")) return null;
    return obj;
  }
  function get_start_objs_snail(target) {
    let snail = target.closest("[snail], [magnetsnail]");
    if(!snail || snail.matches("[disabled]")) return null;
    let noslug = target.closest("[noslug], [slugarea], [magnethome]");
    if(noslug?.closest("[snail], [magnetsnail]") == snail) return null;
    let shell = snail.closest("[snailshell]");
    if(!shell) return null;
    if(snail == shell && target != snail) return null;
    let obj = {type: "snail", slime: snail, shell};
    if(snail.matches("[magnetsnail]")) obj.type = "magnetsnail";
    let starthome = shell.parentElement.closest("[slughome], [magnethome]");
    if(starthome) obj.starthome = starthome;
    if(starthome?.matches("[magnethome][disabled]")) return null;
    return obj;
  }

  /* ================================ */
  /*  找物件 move                     */
  /* ================================ */
  function is_slime_event(type) {
    return [
      "slugclick", "magnethomeclick",
      "squirmstart", "squirming", "squirmed",
      "childsquirmstart", "childsquirming", "childsquirmed",
      "sluglanded",
    ].includes(type);
  }
  function is_slime_move(type) {
    return [
      "magnethome",
      "slug", "magnetslug",
      "snail", "magnetsnail",
    ].includes(type);
  }
  function add_move_objs(target, objs) {
    if(is_slime_move(objs.type)) {
      objs.prevhome = objs.curhome || null;
      objs.curhome = target.closest("[slughome]") || null;
    }
  }
})();
