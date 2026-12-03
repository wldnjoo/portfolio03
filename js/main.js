$(function(){
  new Swiper(".main_visual", {
    loop: true,
    autoplay: {
      delay: 3500,
      disableOnInteraction: false,
    },
    navigation: {
      nextEl: ".visual_arrow .swiper-button-next",
      prevEl: ".visual_arrow .swiper-button-prev",
    },
    scrollbar: {
      el: ".visual_scroll .swiper-scrollbar",
      hide: false,
      draggable: true,
    },
    pagination: {
      el: ".visual_arrow .swiper-pagination",
      type: "fraction",
    },
  });

  const $productBoxes = $("#main .product .product_box");
  const $productArrows = $("#main .product .product_arrow");
  const $productTabs = $("#main .product .tabs button");
  const productSliders = [];

  function selectProduct(index) {
    $productTabs.attr("aria-pressed", "false").eq(index).attr("aria-pressed", "true");
    $productTabs.parent().removeClass("on").eq(index).addClass("on");
    $productBoxes.prop("hidden", true).eq(index).prop("hidden", false);
    $productArrows.prop("hidden", true).eq(index).prop("hidden", false);

    productSliders.forEach(function(slider, sliderIndex){
      if (sliderIndex !== index) slider.autoplay.stop();
    });

    if (productSliders[index]) {
      productSliders[index].update();
      productSliders[index].autoplay.start();
      return;
    }

    productSliders[index] = new Swiper($productBoxes[index], {
      slidesPerView: 2,
      spaceBetween: 10,
      loop: true,
      autoplay: {
        delay: 2500,
        disableOnInteraction: false,
      },
      navigation: {
        nextEl: $productArrows.eq(index).find(".swiper-button-next")[0],
        prevEl: $productArrows.eq(index).find(".swiper-button-prev")[0],
      },
      breakpoints: {
        835: { slidesPerView: 2.5, spaceBetween: 16 },
        1200: { slidesPerView: 4, spaceBetween: 16 },
      },
    });
  }

  selectProduct(0);
  $productTabs.on("click", function(){
    selectProduct($productTabs.index(this));
  });

  new Swiper(".ourmade_content", {
    loop: true,
    navigation: {
      nextEl: ".ourmade .swiper-button-next",
      prevEl: ".ourmade .swiper-button-prev",
    },
    on: {
      slideChange: function(){
        clearMadeTiles($(".ourmade_content"));
      },
    },
  });

  function clearMadeTiles($section) {
    $section.find(".made_infor").prop("hidden", true);
    $section.find(".add_btn").removeClass("on").attr("aria-expanded", "false");
    $section.find(".made_tile img").removeClass("on");
  }

  function fitMadeCard($card) {
    $card.css("margin-left", "");
    const card = $card[0].getBoundingClientRect();
    const slider = $card.closest(".ourmade_content")[0].getBoundingClientRect();
    const left = slider.left + 8;
    const right = slider.right - 8;
    $card.css("margin-left", Math.max(0, left - card.left) - Math.max(0, card.right - right));
  }

  function selectMadeTile($slide, index) {
    clearMadeTiles($slide);
    const $choice = $slide.find(".made_add > div").eq(index);
    $choice.find(".add_btn").addClass("on").attr("aria-expanded", "true");
    fitMadeCard($choice.find(".made_infor").prop("hidden", false));
    $slide.find(".made_tile img").eq(index).addClass("on");
  }

  $(".made_add .add_btn").on("click", function(){
    const $slide = $(this).closest(".swiper-slide");
    selectMadeTile($slide, $(this).parent().index());
  });

  $(".made_right .made_tile button").on("click", function(){
    const $slide = $(this).closest(".swiper-slide");
    selectMadeTile($slide, $(this).closest("li").index());
  });

  $(".made_infor .close").on("click", function(){
    const $slide = $(this).closest(".swiper-slide");
    const $choice = $(this).closest(".made_infor").parent();
    clearMadeTiles($slide);
    $choice.find(".add_btn").trigger("focus");
  });

  $(window).on("resize", function(){
    const $card = $(".ourmade_content .made_infor:visible");
    if ($card.length) fitMadeCard($card);
  });
});
