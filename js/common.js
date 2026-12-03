$(function(){
  const $header = $("#header");
  const $gnb = $header.find(".gnb");
  const $desktopMenus = $header.find(".sub_menu, .header_bg");
  const $mediaMenu = $header.find(".media_menu");
  const $hamburger = $mediaMenu.find(".hamburger");
  const $mediaGnb = $mediaMenu.find(".media_gnb");
  const $mediaLinks = $mediaGnb.find("> li > a");
  const $mediaSubmenus = $mediaGnb.find(".media_submenu");
  const $mediaBackground = $header.find(".media_submenu_bg");
  const mobileHeader = window.matchMedia("(max-width: 834px)");
  let desktopMenuOpen = false;

  function showDesktopMenu(open) {
    if (open === desktopMenuOpen || (open && mobileHeader.matches)) return;
    desktopMenuOpen = open;
    if (!open) $gnb.find(".sub_menu.on").removeClass("on");
    $desktopMenus.stop(true, true)[open ? "slideDown" : "slideUp"](250);
  }

  $gnb.on("mouseenter", function(){
    showDesktopMenu(true);
  }).on("focusin", function(e){
    if (e.target.matches(":focus-visible")) showDesktopMenu(true);
  }).on("mouseleave", function(){
    if (!this.contains(document.activeElement) || !document.activeElement.matches(":focus-visible")) {
      showDesktopMenu(false);
    }
  }).on("focusout", function(e){
    if (!this.contains(e.relatedTarget)) showDesktopMenu(false);
  });

  $gnb.find(".sub_menu li").hover(function(){
    if (desktopMenuOpen) $(this).closest(".sub_menu").addClass("on");
  }, function(){
    $(this).closest(".sub_menu").removeClass("on");
  });

  function setMobileMenu(open) {
    $mediaMenu.add($mediaGnb).toggleClass("on", open);
    $hamburger.attr("aria-expanded", open);
    $mediaGnb.attr("inert", open ? null : "");
    $("body").toggleClass("menu_open", open);
    $mediaBackground.stop(true, true)[open ? "fadeIn" : "fadeOut"](200);
    if (!open) {
      $mediaLinks.attr("aria-expanded", "false");
      $mediaSubmenus.stop(true, true).slideUp(200);
    }
  }

  $hamburger.on("click", function(){
    setMobileMenu(!$mediaMenu.hasClass("on"));
  });

  $mediaLinks.attr("aria-expanded", "false").on("click", function(e){
    e.preventDefault();
    const open = $(this).attr("aria-expanded") === "false";
    const $submenu = $(this).next(".media_submenu");
    $mediaLinks.attr("aria-expanded", "false");
    $mediaSubmenus.not($submenu).stop(true, true).slideUp(200);
    $(this).attr("aria-expanded", open);
    $submenu.stop(true, true)[open ? "slideDown" : "slideUp"](200);
  });

  $mediaBackground.on("click", function(){
    setMobileMenu(false);
    $hamburger.trigger("focus");
  });

  mobileHeader.addEventListener("change", function(){
    setMobileMenu(false);
    $desktopMenus.stop(true, true).hide();
    $gnb.find(".sub_menu.on").removeClass("on");
    desktopMenuOpen = false;
  });

  $(window).on("scroll", function(){
    const scrolled = $(window).scrollTop() >= 200;
    $(".btn_top").stop(true, true)[scrolled ? "fadeIn" : "fadeOut"]();
    $header.toggleClass("fixed", scrolled);
  });

  const $popup = $(".calc_popup");
  let $calcTrigger;

  function closeCalculator() {
    $popup.hide();
    $("body").removeClass("calc_open");
    if ($calcTrigger) $calcTrigger.trigger("focus");
  }

  $(".calc_link a, #main .customer .calc").on("click", function(e){
    e.preventDefault();
    $calcTrigger = $(this);
    const $desktopTrigger = $calcTrigger.closest(".sub_menu").prev("a");
    if ($desktopTrigger.length) $calcTrigger = $desktopTrigger;
    if ($mediaMenu.hasClass("on")) $calcTrigger = $hamburger;
    if ($mediaMenu.hasClass("on")) setMobileMenu(false);
    showDesktopMenu(false);
    $popup.show();
    $("body").addClass("calc_open");
    $popup.find("#p1").trigger("focus");
  });

  $popup.on("click", function(e){
    if (e.target === this) closeCalculator();
  }).on("click", ".close, .mo_close", closeCalculator);

  $popup.on("input", "#p1, #m2", function(){
    this.setCustomValidity("");
    $(this).closest("tr").find("input[readonly]").val("");
  }).on("click", "#btn01, #btn02", function(){
    const $fields = $(this).closest("tr").find("input");
    const input = $fields[0];
    const factor = 400 / 121;
    const result = input.id === "p1" ? input.valueAsNumber * factor : input.valueAsNumber / factor;

    if (!input.reportValidity()) return;
    if (!Number.isFinite(result)) {
      input.setCustomValidity("변환할 수 있는 범위의 값을 입력해 주세요.");
      input.reportValidity();
      return;
    }

    $fields.eq(1).val(Number(result.toFixed(4)));
  }).on("keydown", "#p1, #m2", function(e){
    if (e.key === "Enter") {
      e.preventDefault();
      $(this).closest("tr").find("button").trigger("click");
    }
  });

  $popup.on("keydown", function(e){
    if (e.key !== "Tab") return;
    const $controls = $popup.find("button:visible, input:visible");
    const first = $controls[0];
    const last = $controls[$controls.length - 1];
    if (e.shiftKey && e.target === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && e.target === last) {
      e.preventDefault();
      first.focus();
    }
  });

  $(document).on("keydown", function(e){
    if (e.key !== "Escape") return;
    if ($popup.is(":visible")) {
      closeCalculator();
    } else if ($mediaMenu.hasClass("on")) {
      setMobileMenu(false);
      $hamburger.trigger("focus");
    } else if (desktopMenuOpen) {
      $(e.target).closest(".gnb .sub_menu").prev("a").trigger("focus");
      showDesktopMenu(false);
    }
  });
});
