$(function(){
  const $lnb = $("#lnb");
  const $lnbLinks = $lnb.find("> li > a");
  const $depthMenus = $lnb.find(".depth2");
  const mobileDepth = window.matchMedia("(max-width: 1024px)");

  function closeDepthMenus() {
    $lnbLinks.attr("aria-expanded", "false");
    $depthMenus.stop(true, true).slideUp(250);
  }

  function openDepthMenu($link) {
    const $menu = $link.next(".depth2");
    $lnbLinks.attr("aria-expanded", "false");
    $depthMenus.not($menu).stop(true, true).slideUp(250);
    $link.attr("aria-expanded", "true");
    $menu.stop(true, true).slideDown(250);
  }

  $lnb.find("> li").on("mouseenter", function(){
    if (!mobileDepth.matches) openDepthMenu($(this).children("a"));
  }).on("mouseleave", function(){
    if (!mobileDepth.matches) closeDepthMenus();
  });

  $lnbLinks.attr("aria-expanded", "false").on("click", function(e){
    e.preventDefault();
    const $link = $(this);
    if (mobileDepth.matches && $link.attr("aria-expanded") === "true") {
      closeDepthMenus();
    } else {
      openDepthMenu($link);
    }
  });

  $lnb.on("focusout", function(e){
    if (e.relatedTarget && !this.contains(e.relatedTarget)) closeDepthMenus();
  });

  $(document).on("click", function(e){
    if (!$(e.target).closest("#lnb").length) closeDepthMenus();
  }).on("keydown", function(e){
    if (e.key === "Escape") closeDepthMenus();
  });

  mobileDepth.addEventListener("change", closeDepthMenus);

  $(".chart").each(function(){
    const $chart = $(this);
    const $section = $chart.closest(".color_chart");
    new Swiper(this, {
      slidesPerView: 2,
      spaceBetween: 20,
      rewind: true,
      navigation: {
        nextEl: $section.find(".swiper-button-next")[0],
        prevEl: $section.find(".swiper-button-prev")[0],
      },
      autoplay: {
        delay: 3000,
        disableOnInteraction: false,
      },
      breakpoints: {
        768: { slidesPerView: 3, spaceBetween: 15 },
        1024: { slidesPerView: 3, spaceBetween: 30 },
        1200: { slidesPerView: 4, spaceBetween: 20 },
      },
    });
  });

  $(".google_map").each(function(){
    const $tabs = $(this).find(".map_tabs button");
    const $maps = $(this).find(".map_container");

    $tabs.on("click", function(){
      const index = $tabs.index(this);
      $tabs.attr("aria-pressed", "false").eq(index).attr("aria-pressed", "true");
      $tabs.parent().removeClass("on").eq(index).addClass("on");
      $maps.prop("hidden", true).eq(index).prop("hidden", false);
    });
  });

  $(".search_wrap form").each(function(){
    const $form = $(this);
    const $board = $form.closest(".gallery_wrap, .bbs");
    const $entries = $board.find(".gallery > li, table > tbody > tr");
    const $paging = $board.find(".paging").empty();
    const $keyword = $form.find("[name='keyword']");
    const $field = $form.find("[name='search_list']");
    const params = new URLSearchParams(window.location.search);
    const keyword = (params.get("keyword") || "").trim();
    const field = params.get("search_list") || "title";
    const pageSize = $board.hasClass("bbs") ? 10 : 9;

    $keyword.val(keyword);
    $field.val(field);

    const $matches = $entries.filter(function(){
      const $entry = $(this);
      const title = $entry.find(".txt strong, td a").first().text();
      const details = $entry.find(".txt p, td").map(function(){
        return $(this).find("a").length ? "" : $(this).text();
      }).get().join(" ");
      const author = $entry.find("td").eq(2).text();
      const text = { title, details, all: title + " " + details, author };
      return (text[field] || title).toLowerCase().includes(keyword.toLowerCase());
    });

    const pages = Math.max(1, Math.ceil($matches.length / pageSize));
    let page = Math.min(Math.max(1, Number.parseInt(params.get("page"), 10) || 1), pages);
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      const index = $matches.index(target);
      if (index !== -1) page = Math.floor(index / pageSize) + 1;
    }

    $entries.prop("hidden", true);
    $matches.slice((page - 1) * pageSize, page * pageSize).prop("hidden", false);
    $board.find(".search_wrap > p").text("총 " + $matches.length + "건");
    $paging.prop("hidden", pages === 1);
    $board.find(".gallery, table").first().after(
      $("<p>", { class: "search_empty", text: "검색 결과가 없습니다.", hidden: $matches.length !== 0 })
    );

    function addPage(label, number, accessibleLabel) {
      const $item = $("<li>").appendTo($paging);
      if (number === page) $item.addClass("on");
      if (number < 1 || number > pages) {
        $("<span>", { text: label, "aria-hidden": "true" }).appendTo($item);
        return;
      }

      const url = new URL(window.location.href);
      url.hash = "";
      url.searchParams.set("page", number);
      $("<a>", { href: url.href, text: label, "aria-label": accessibleLabel })
        .attr("aria-current", number === page ? "page" : null)
        .appendTo($item);
    }

    if (pages > 1) {
      addPage("<", page - 1, "이전 페이지");
      for (let number = 1; number <= pages; number++) {
        addPage(String(number), number, number + " 페이지");
      }
      addPage(">", page + 1, "다음 페이지");
    }
  });

  const $detailLinks = $(".gallery a[data-photo], .bbs a[data-list-detail]");
  if ($detailLinks.length) {
    const $dialog = $("<dialog>", { class: "entry_dialog", "aria-labelledby": "entry-title" }).appendTo("#wrap");
    const $title = $("<h2>", { id: "entry-title" }).appendTo($dialog);
    const $body = $("<div>", { class: "entry_body" }).appendTo($dialog);
    const $close = $("<button>", { type: "button", text: "닫기" }).appendTo($dialog);

    $detailLinks.on("click", function(e){
      e.preventDefault();
      const $link = $(this);
      $body.empty();
      if ($link.is("[data-photo]")) {
        const title = $link.find("strong").text();
        $title.text(title);
        $("<img>", { src: this.href, alt: title }).appendTo($body);
        $("<p>").text($link.find(".txt p").text()).appendTo($body);
      } else {
        const $row = $link.closest("tr");
        const $headings = $row.closest("table").find("th");
        const $list = $("<dl>").appendTo($body);
        $title.text($link.text());
        $row.children("td").each(function(index){
          if (this.contains($link[0]) || !this.textContent.trim()) return;
          $("<dt>").text($headings.eq(index).text()).appendTo($list);
          $("<dd>").text(this.textContent.trim()).appendTo($list);
        });
        if ($row.closest("table").hasClass("customer")) {
          $("<p>").text("이 문의의 본문은 현재 확인할 수 없습니다.").appendTo($body);
        }
      }
      $dialog[0].showModal();
    });

    $close.on("click", function(){ $dialog[0].close(); });
  }

  $(".write_wrap form, .comment_write form, .password_wrap form").on("submit", function(e){
    e.preventDefault();
    $(this).find(".form_status").prop("hidden", false);
  });

  const $fragmentDetail = $(".bbs a[data-list-detail]").filter(function(){
    return window.location.hash && this.hash === window.location.hash;
  });
  if ($fragmentDetail.length) {
    $fragmentDetail.trigger("click");
  }

  AOS.init();
});
