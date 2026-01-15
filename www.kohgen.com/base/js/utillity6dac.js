var Sys = jQuery.noConflict(true);

/**
 * ユーザーエージェント
 */
Sys.fn.userAgent = function(){
    return window.navigator.userAgent.toLowerCase();
};

Sys(document).ready(function()
{
    // 属性値のサポート確認
    var supportsInputAttribute = function (attr) {
        var input = document.createElement('input');
        return attr in input;
    };

    // placeholder 属性の処理
    if(supportsInputAttribute('placeholder')){
        Sys(".placeholder").hide();
    }

    Sys("form").submit(function(){
        // 二重投稿防止
        Sys(this).find("input[type=submit]").attr("disabled","disabled");
        window.addEventListener('pageshow', (event) => {
          if (event.persisted) {
            const submitButton = this.querySelector("input[type=submit]");
            if (submitButton) {
              submitButton.disabled = false;
            }
          }
        });
    });
});

// 機能パーツ「会員ログイン」のチェックボックスIDの連番を振り直す
(function () {
    function assignAutoLoginIds() {
        var containers = document.querySelectorAll('.sysFuncMemberLogin');
        containers.forEach(function (container, index) {
            var checkbox = container.querySelector('input[id^="is_use_auto_login"]');
            if (!checkbox) {
                return;
            }
            var newId = 'is_use_auto_login' + index;
            if (checkbox.id !== newId) {
                checkbox.id = newId;
            }
            container.querySelectorAll('label[for]').forEach(function (label) {
                var currentFor = label.getAttribute('for');
                if (!currentFor || !/^is_use_auto_login\d*$/.test(currentFor)) {
                    return;
                }
                if (currentFor !== newId) {
                    label.setAttribute('for', newId);
                }
            });
        });
    }

    function runAutoLoginIdAssignment() {
        assignAutoLoginIds();
    }

    window.ensureUniqueAutoLoginIds = function ensureUniqueAutoLoginIds() {
        runAutoLoginIdAssignment();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runAutoLoginIdAssignment);
    } else {
        runAutoLoginIdAssignment();
    }

    window.addEventListener('onSysAsyncElementLoaded', runAutoLoginIdAssignment);
})();

/**
 * アコーディオン
 */
Sys(document).ready(function()
{
    Sys(document).on('click', '.sysAccordion', function(){
        Sys(this).next().toggle();
        Sys(this).toggleClass('sysAccordionHide');
    });
});

/**
 * カルーセル
 */
Sys(document).ready(function()
{
    // 左右ナビ
    Sys(".sysCarrouselCtl div:first").click(function(){
        var parent_left      = Sys(".sysCarrousel").parent().offset().left;
        var parent_width     = Sys(".sysCarrousel").parent().width();
        var carrousel_left   = Sys(".sysCarrousel").offset().left;
        var carrousel_width  = Sys(".sysCarrousel").width();
        if(carrousel_left != parent_left){
            var offset = "-=" + parent_width + "px";
            Sys(".sysCarrousel").animate({right: offset});
        }
    });
    Sys(".sysCarrouselCtl div:last").click(function(){
        var parent_left      = Sys(".sysCarrousel").parent().offset().left;
        var parent_width     = Sys(".sysCarrousel").parent().width();
        var carrousel_left   = Sys(".sysCarrousel").offset().left;
        var carrousel_width  = Sys(".sysCarrousel").width();
        if(carrousel_left + carrousel_width != parent_width + parent_left){
            var offset = "+=" + parent_width + "px";
            Sys(".sysCarrousel").animate({right: offset});
        }
    });
    window.onresize = function() {
        Sys(".sysCarrousel").animate({right: "0px"});
    }

    // 中央ナビ
    Sys(".sysCarrousel div").each(function(){
        Sys(".sysCarrouselCtl div:nth-child(2)").append("●");
    });
});

/**
 * 商品一覧の表示方法切り替え
 */
Sys(function () {
    Sys(document).on('click', '.sysItemListDisp [name="view_type"]', function () {
        changeViewType(Sys(this).val());
        Sys.cookie('item_list_view_type', Sys(this).val(), {secure:true, sameSite: "lax"});
    });

    var cookieViewType = Sys.cookie('item_list_view_type');
    changeViewType(cookieViewType);
    Sys(".sysItemListDisp [name='view_type']").val([cookieViewType]);

    function changeViewType(viewType) {
        var target = Sys('.sysThumbnail, .sysList');
        target.removeClass('sysList');
        target.removeClass('sysThumbnail');
        target.addClass(viewType == '1' ? 'sysThumbnail' : 'sysList');
    }
});

/**
 * 住所検索
 */
Sys(function() {
    var Driver = new Array();
    Driver.searchAddress = function(Event) {
        var zipcode = Sys(Event.target).parents('form').find('input[name=zipcode]').val();
        if (zipcode.length == 7) {
            Sys.post('/api/front/getAddressFromZipcode', { zipcode:zipcode }, function(data) {
                var param = eval('('+data+')');
                if (param.pref_state_id == '' ) {
                    Sys('.SysInvalidZipcodeError').text('無効な郵便番号です。');
                }
                if (param.pref_state_id != '') {
                    Sys('[name=pref_state_id]').val(param.pref_state_id);
                    Sys('.SysInvalidZipcodeError').text('');
                }
                if (param.address1 != '') {
                    Sys('[name=address1]').val(param.address1);
                }
                if (param.address2 != '') {
                    Sys('[name=address2]').val(param.address2);
                }
            });
        }
        Event.stopPropagation();
        Event.preventDefault();
    };

    Sys('[name=searchAddress]').off('click');
    Sys('[name=searchAddress]').on('click', Driver.searchAddress);

    Sys('[name=zipcode]').off('keyup');
    Sys('[name=zipcode]').on('keyup', Driver.searchAddress);
    Sys('[name=zipcode]').on('input', Driver.searchAddress);
});

/**
 * フリーフォーム内住所検索
 */
Sys(function() {
    var Driver = new Array();
    Driver.getAddress = function(Event) {
        var zipcode = Sys('[name=getAddress]').siblings('input').val();
        if (zipcode.length == 7) {
            Sys.post('/api/front/getAddressFromZipcode', { zipcode:zipcode }, function(data) {
                var param = eval('('+data+')');
                if (param.pref_state_id != '') {
                    Sys('[name$="[item_type]"][value="pref"]').siblings('.sysFormField').children('select').val(param.pref_state_id);
                }
                if (param.address1 != '') {
                    Sys('[name$="[item_type]"][value="address1"]').siblings('.sysFormField').children('input').val(param.address1);
                }
                if (param.address2 != '') {
                    Sys('[name$="[item_type]"][value="address2"]').siblings('.sysFormField').children('input').val(param.address2);
                }
            });
        }
        Event.stopPropagation();
        Event.preventDefault();
    };

    Sys('[name=getAddress]').off('click');
    Sys('[name=getAddress]').on('click', Driver.getAddress);

    Sys('[name=getAddress]').siblings('input').off('keyup');
    Sys('[name=getAddress]').siblings('input').on('keyup', Driver.getAddress);
    Sys('[name=getAddress]').siblings('input').on('input', Driver.getAddress);
});

/**
 * フリーフォーム内会社住所検索
 */
Sys(function() {
    var Driver = new Array();
    Driver.getCompanyAddress = function(Event) {
        var zipcode = Sys('[name=getCompanyAddress]').siblings('input').val();
        if (zipcode.length == 7) {
            Sys.post('/api/front/getAddressFromZipcode', { zipcode:zipcode }, function(data) {
                var param = eval('('+data+')');
                if (param.pref_state_id != '') {
                    Sys('[name$="[item_type]"][value="company_pref"]').siblings('.sysFormField').children('select').val(param.pref_state_id);
                }
                if (param.address1 != '') {
                    Sys('[name$="[item_type]"][value="company_address1"]').siblings('.sysFormField').children('input').val(param.address1);
                }
                if (param.address2 != '') {
                    Sys('[name$="[item_type]"][value="company_address2"]').siblings('.sysFormField').children('input').val(param.address2);
                }
            });
        }
        Event.stopPropagation();
        Event.preventDefault();
    };

    Sys('[name=getCompanyAddress]').off('click');
    Sys('[name=getCompanyAddress]').on('click', Driver.getCompanyAddress);

    Sys('[name=getCompanyAddress]').siblings('input').off('keyup');
    Sys('[name=getCompanyAddress]').siblings('input').on('keyup', Driver.getCompanyAddress);
    Sys('[name=getCompanyAddress]').siblings('input').on('input', Driver.getCompanyAddress);
});

/**
 * ログイン状況
 *
 * Sys().isMemberLogin()
 */
Sys.fn.isMemberLogin = function(){
    if (Sys("body").is("[data-member-login='true']")) {
        return true;
    } else {
        return false;
    }
};

/**
 * 商品詳細ページ、商品画像（サムネイル）
 */
(function () {
    const ItemImageList = {
        init() {
            document.querySelectorAll('.sysImageList').forEach(list => {
                const firstImg = list.querySelector('img');
                if (firstImg) {
                ItemImageList.updateMain(firstImg);
                }
            });
        },

        updateMain(current) {
            if (!(current instanceof Element)) return;

            const parent = current.closest('.sysItemImages');
            if (!parent) return;

            parent.querySelectorAll('li.sysCurrent').forEach(li => li.classList.remove('sysCurrent'));
            const p = current.parentElement;
            if (p) p.classList.add('sysCurrent');

            const mainImg = document.createElement('img');
            const src   = current.getAttribute('src')   || '';
            const title = current.getAttribute('title') || '';
            const alt   = current.getAttribute('alt')   || '';

            if (src)   mainImg.setAttribute('src', src);
            if (title) mainImg.setAttribute('title', title);
            if (alt)   mainImg.setAttribute('alt', alt);

            const a = document.createElement('a');
            if (src) a.setAttribute('href', src);
            a.appendChild(mainImg);

            const mainWrap = parent.querySelector('.sysMainImage');
            if (mainWrap) {
                mainWrap.replaceChildren(a);
            }

            const desc = parent.querySelector('.sysImageDescription');
            if (desc) {
                desc.innerHTML = alt || '';
            }
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        ItemImageList.init();

        document.addEventListener('click', (e) => {
            const img = e.target.closest('.sysImageList img');
            if (!img) return;
            ItemImageList.updateMain(img);
        });
    });
})();

/**
 * 商品詳細ページ、商品画像（スライド）
 */
Sys.event.add(window, "load", function(){
    var ItemImagesSlide = {};
    ItemImagesSlide._size = 0;
    ItemImagesSlide._now = 1;
    ItemImagesSlide._slide_width = 0;
    ItemImagesSlide._updateImageDescription = function(){
        var eq = ItemImagesSlide._now -1;
        var description = Sys(".sysItemImagesSlideList li:eq(" + eq + ") img").attr("alt");
        Sys(".sysItemImagesSlideCtl + .sysImageDescription").html(description);
    };
    ItemImagesSlide._slide = function(way){
        var slide = {marginLeft:way + "=" + ItemImagesSlide._slide_width + "px"};
        Sys(".sysItemImagesSlideList").animate(slide,"normal");
    }
    ItemImagesSlide.init = function(){
        Sys(".sysItemImagesSlideList").each(function(){
            Sys(this).attr("data-size", Sys("li", this).length);
            ItemImagesSlide._size = Sys("li", this).length;
        });

        if (ItemImagesSlide._size == 0) {
            return null;
        }

        ItemImagesSlide._slide_width = Sys(".sysItemImagesSlide").width();
        Sys(".sysItemImagesSlideList").width(ItemImagesSlide._slide_width * ItemImagesSlide._size);
        var image_width = 100 / ItemImagesSlide._size;
        Sys(".sysItemImagesSlideList li").width(image_width + "%");

        var height = Sys(".sysItemImagesSlide").height();
        Sys(".sysItemImagesSlideList li").height(height);
        Sys(".sysItemImagesSlidePrev").height(height);
        Sys(".sysItemImagesSlidePrev").css({lineHeight: height + "px"});
        Sys(".sysItemImagesSlideNext").height(height);
        Sys(".sysItemImagesSlideNext").css({lineHeight: height + "px"});
        Sys(".sysItemImagesSlideList li").height(height);
        Sys(".sysItemImagesSlideList li").css({lineHeight: height + "px"});

        ItemImagesSlide._updateImageDescription();

        if (ItemImagesSlide._now <= 1) {
            Sys(".sysItemImagesSlidePrev span").addClass("sysItemImagesSlideNone");
        }
        if (ItemImagesSlide._size <= 1) {
            Sys(".sysItemImagesSlideNext span").addClass("sysItemImagesSlideNone");
        }
    };
    ItemImagesSlide.next = function(){
        if (Sys(this).is(".sysItemImagesSlideNone")) {
            return null;
        }
        ItemImagesSlide._now++;
        ItemImagesSlide._slide("-");
        ItemImagesSlide._updateImageDescription();
        if (ItemImagesSlide._now >= ItemImagesSlide._size) {
            Sys(this).addClass("sysItemImagesSlideNone");
        }
        if (ItemImagesSlide._now > 1) {
            Sys('.sysItemImagesSlidePrev span').removeClass("sysItemImagesSlideNone");
        }
    };
    ItemImagesSlide.prev = function(){
        if (Sys(this).is(".sysItemImagesSlideNone")) {
            return null;
        }
        ItemImagesSlide._now--;
        ItemImagesSlide._slide("+");
        ItemImagesSlide._updateImageDescription();
        if (ItemImagesSlide._now <= 1) {
            Sys(this).addClass("sysItemImagesSlideNone");
        }
        if (ItemImagesSlide._now < ItemImagesSlide._size) {
            Sys('.sysItemImagesSlideNext span').removeClass("sysItemImagesSlideNone");
        }
    };
    ItemImagesSlide.init();
    Sys(window).resize(ItemImagesSlide.init);
    Sys(document).on('click', '.sysItemImagesSlidePrev span', ItemImagesSlide.prev);
    Sys(document).on('click', '.sysItemImagesSlideNext span', ItemImagesSlide.next);
});

/**
 * セッションストレージに値をセット
 * @param {string} key セッションキー
 * @param {object} saveObject 保持したい内容
 */
function setSessionStorage(key, saveObject) {
    if (window.sessionStorage) {
        try {
            sessionStorage.setItem(key, JSON.stringify(saveObject));
        } catch (err) {
            // エラーが発生した場合は処理をスルーする
            // safariのプライベートブラウズがlocalStorageに対応していないため
            console.error(err);
        }
    }
}

/**
 * セッションストレージから値を取得
 * @param {string} key セッションキー
 * @return {string|boolean} 値、もしくはfalseを返す
 */
function getSessionStorage(key) {
    var savedObject = sessionStorage[key];
    if (savedObject === undefined) {
        return false;
    }
    savedObject = JSON.parse(savedObject);
    if (savedObject.expire === false || savedObject.expire > (new Date).getTime()) {
        return savedObject.value;
    } else {
        sessionStorage.removeItem(key);
        return false;
    }
}

/**
 * レンタル商品
 */
Sys(function() {
    //レンタルカレンダ関連の親classがなければレンタル画面とは見なさない
    if (Sys('.sysRentalSchedules').length === 0) {
        return;
    }

    var sysRentalSchedulesDays = [];

    // セッションから選択日付を取得
    var sessionSelectedDate = getSessionStorage("sessionSelectedDate");
    var selectedDate;
    if (sessionSelectedDate) {
        selectedDate = sessionSelectedDate;
    }

    // セッションから現在日付修正月数を取得（セッションから取得できなければdata-monthmodifyから取得）
    var sessionCurrentMonthModify = getSessionStorage("sessionCurrentMonthModify");
    var currentMonthModify = sessionCurrentMonthModify ? sessionCurrentMonthModify : Sys("[data-monthmodify]").attr("data-monthmodify");

    // セッションから選択日付を取得できた場合
    if (selectedDate) {

        // カレンダーを再取得
        getRentalCalendar();
        // レンタル開始日を取得してフォーム値にセット（<input type="hidden">の項目）
        Sys("[name='rental_start_date']").val(selectedDate);
        // 一旦カレンダー上から、レンタル開始日の属性を削除
        Sys(".sysRentalSchedulesCalendar td").removeAttr('data-rental-select-date');
        // クリックした日付にレンタル開始日の属性をセット
        Sys(this).attr('data-rental-select-date', 'selected');
        // 「発送日」等の項目を表示
        Sys(".sysRentalSendDay, .sysRentalReachDay, .sysRentalUseDays, .sysRentalReturnDay").show();
        // カレンダー上の日付に項目ごとのクラスのセットや、「発送日：2016年03月18日」等の日付を変更
        setRentalSchedules(selectedDate);
        updateRetailPrice();
    }

    Sys(".sysCalendarLoading").hide();

    // レンタル利用可能日をクリックした時
    Sys(document).on("click", ".sysRentalSchedulesValid:not(.reserved)", function() {
        // クリックした日付（レンタル開始日）を取得
        selectedDate = Sys(this).attr("data-rentalstartdate");
        var sessionExpire = 1800;
        var sessionUpperLimit = (new Date).getTime() + (sessionExpire * 1000);
        // レンタル開始日をセッションに保存
        var sessionSelectedDateObj = {
            expire: sessionUpperLimit,
            value:  selectedDate
        };
        setSessionStorage("sessionSelectedDate", sessionSelectedDateObj);
        // レンタル表示月 - 当月の値をセッションに保存
        var sessionCurrentMonthModifyObj = {
            expire: sessionUpperLimit,
            value: currentMonthModify
        };
        setSessionStorage("sessionCurrentMonthModify", sessionCurrentMonthModifyObj);
        // レンタル開始日を取得してフォーム値にセット（<input type="hidden">の項目）
        Sys("[name='rental_start_date']").val(selectedDate);
        // 一旦カレンダー上から、レンタル開始日の属性を削除
        Sys(".sysRentalSchedulesCalendar td").removeAttr('data-rental-select-date');
        // クリックした日付にレンタル開始日の属性をセット
        Sys(this).attr('data-rental-select-date', 'selected');
        // 「発送日」等の項目を表示
        Sys(".sysRentalSendDay, .sysRentalReachDay, .sysRentalUseDays, .sysRentalReturnDay").show();
        // カレンダー上の日付に項目ごとのクラスのセットや、「発送日：2016年03月18日」等の日付を変更
        setRentalSchedules(selectedDate);
        updateRetailPrice();
    });

    // 選択されているレンタル開始日をクリックされた場合、表示リセット
    Sys(document).on("click", "[data-rental-select-date='selected']", reset);

    // 延長日が変更された時
    Sys(document).on("change", "[name='rental_extend_date']", function(){
        // レンタル開始日を取得
        selectedDate = Sys("[name='rental_start_date']").val();
        // レンタル開始日を指定していれば、カレンダー上の日付の色変更や「発送日：2016年03月18日」等の日付を変更
        if (selectedDate) {
            setRentalSchedules(selectedDate);
        }
        updateRetailPrice();
    });

    /**
     * 次月ボタン押下イベント
     */
    Sys(document).on("click", ".sysNextCalendar", function(){
        currentMonthModify = parseInt(currentMonthModify) + 1;
        getRentalCalendar();
    });

    /**
     * 前月ボタン押下イベント
     */
    Sys(document).on("click", ".sysPrevCalendar", function(){
        currentMonthModify = parseInt(currentMonthModify) - 1;
        getRentalCalendar();
    });

    /**
     * レンタルカレンダーの年月プルダウン変更イベント
     */
    Sys(document).on("change", ".sysMonthSelect", function(){
        if (Sys(this).val()) {
            currentMonthModify = Sys(this).val();
            getRentalCalendar();
        }
    });

    function number_format(number) {
        number = new String(number).replace(/,/g, "");
        while (number != (number = number.replace(/^(-?\d+)(\d{3})/, "$1,$2")));
        return number;
    }

    /**
     * カレンダーを非同期で取得
     */
    function getRentalCalendar() {

        // カレンダーを隠してLoadingを表示
        Sys(".sysRentalSchedulesCalendars").hide();
        Sys(".sysCalendarLoading").fadeIn();

        // カレンダーを非同期で取得
        var url = "/api/front/item/getRentalScheduleCalendar";
        url += "?item_no=" + Sys(".sysRentalSchedules [data-itemno]").attr("data-itemno");
        url += "&month_modify=" + currentMonthModify;
        Sys.get(url, function(html){

            // Loadingを隠してカレンダーを表示
            Sys(".sysCalendarLoading").hide();
            Sys(".sysRentalSchedulesCalendars").fadeIn();

            // sysRentalSchedulesCalendars配下を一度削除して差し替える
            var parent = Sys(".sysRentalSchedulesCalendars").parent();
            Sys(parent).children('.sysRentalSchedulesCalendars').remove();
            Sys(parent).append(Sys(html));

            // レンタル開始日を取得
            selectedDate = Sys("[name='rental_start_date']").val();
            // レンタル開始日を指定していれば、カレンダー上の日付の色変更や「発送日：2016年03月18日」等の日付を変更
            if (selectedDate) {
                // カレンダーの日付にレンタル開始日の属性をセット
                Sys("[data-rentalstartdate='" + selectedDate + "']").attr('data-rental-select-date', 'selected');
                setRentalSchedules(selectedDate);
            }

            // プルダウンを選択
            Sys('.sysMonthSelect').val(currentMonthModify);
        });
    }

    /**
     * レンタルのスケジュールをブラウザにセットする
     * @param {string} selectedDate レンタル開始日（例：2016-03-17）
     */
    function setRentalSchedules(selectedDate) {
        // 一旦レンタル用のクラスを全て外す
        Sys(".sysRentalSchedulesCalendar td").removeClass('sysRentalSchedulesSend sysRentalSchedulesReach sysRentalSchedulesDays sysRentalSchedulesReturn sysRentalSchedulesExtend');

        // レンタル開始日のクラス名を取得
        var rentalStartDateClassName = Sys("[data-rentalstartdate='" + selectedDate + "']").attr("class");
        // レンタル開始日がレンタル不可日であればレンタルのスケジュールをブラウザからクリアする（セッションは残す）
        if (rentalStartDateClassName === "sysRentalSchedulesInvalid" || rentalStartDateClassName === "sysRentalSchedulesReserved") {
            reset();
        } else {
            /** レンタル開始日がレンタル可能日であればレンタルのスケジュールをブラウザにセットする */
            // 「○年○月○日」に変換
            var selectedDateAry = selectedDate.split("-");
            var selectedDateToString = selectedDateAry[0] + "年" + selectedDateAry[1] + "月" + selectedDateAry[2] + "日";

            /** 発送日 */
            // 設定を取得（例：3日前なら「-3」）
            var sendDay = parseInt(Sys("[data-rentalsendday]").attr("data-rentalsendday"), 10);
            // 発送日を設定している場合
            if (sendDay) {
                var sendDateObj = createDateObj(selectedDate, sendDay);
                // 「発送日：」に年月日をセット
                Sys(".sysRentalSendDay .sysRentalDate").html(toStringDate(sendDateObj));
                // クラスをセット
                var sendDate = sendDateObj.year + "-" + sendDateObj.month + "-" + sendDateObj.day;
                Sys("[data-rentalstartdate='" + sendDate + "']").addClass("sysRentalSchedulesSend");
            }

            /** お届け予定日 */
            // 設定を取得（例：1日前なら「-1」）
            var reachDay = parseInt(Sys("[data-rentalreachday]").attr("data-rentalreachday"), 10);
            // お届け予定日を設定している場合
            if (reachDay) {
                var reachDateObj = createDateObj(selectedDate, reachDay);
                // 「お届け予定日：」に年月日をセット
                Sys(".sysRentalReachDay .sysRentalDate").html(toStringDate(reachDateObj));
                // クラスをセット
                var reachDate = reachDateObj.year + "-" + reachDateObj.month + "-" + reachDateObj.day;
                Sys("[data-rentalstartdate='" + reachDate + "']").addClass("sysRentalSchedulesReach");
            }

            /** ご利用日 */
            var usePeriodToString;
            var useDate;
            // ご利用日の日数を取得（例：1日なら「1」）
            var useDayPeriod = parseInt(Sys("[data-rentalusedays]").attr('data-rentalusedays'), 10);
            // クラスをセット（レンタル開始日の日付だけ）
            Sys("[data-rentalstartdate='" + selectedDate + "']").addClass("sysRentalSchedulesDays");
            // レンタル不可日（商品個別）のクラス名を定義
            var rentalSchedulesReserved = "sysRentalSchedulesReserved sysRentalSchedulesDays";
            // レンタル不可日（選択不可日）のクラス名を定義
            var rentalSchedulesInvalid = "sysRentalSchedulesInvalid sysRentalSchedulesDays";
            // ご利用日が1日を超える場合
            if (useDayPeriod > 1) {
                // ご利用期間の最終日を取得
                var useEndDateObj = createDateObj(selectedDate, useDayPeriod - 1);
                // 「○年○月○日〜△年△月△日」にする
                usePeriodToString = selectedDateToString + "～" + toStringDate(useEndDateObj);
                var useDateObj;
                // クラスをセット
                for (i = 1; i < useDayPeriod; i++) {
                    useDateObj = createDateObj(selectedDate, i);
                    useDate = useDateObj.year + "-" + useDateObj.month + "-" + useDateObj.day;
                    Sys("[data-rentalstartdate='" + useDate + "']").addClass("sysRentalSchedulesDays");
                }
            }
            // ご利用日が1日だけならレンタル開始日のみご利用日とする
            usePeriodToString = usePeriodToString || selectedDateToString;
            // 1日の場合開始日、複数日の場合最終日を代入
            useDate = useDate || selectedDate;
            // ご利用日を「ご利用日：」にセット
            Sys(".sysRentalUseDays .sysRentalDate").html(usePeriodToString);

            // レンタル延長期間を取得（例：2日延長なら「2」）
            var rentalExtendPeriod = parseInt(Sys("[name='rental_extend_date']").val(), 10);
            // 延長する場合
            if (rentalExtendPeriod) {
                var extendDate;
                var extendDateObj;
                // クラスをセット
                for (i = 1; i <= rentalExtendPeriod; i++) {
                    extendDateObj = createDateObj(useDate, i);
                    extendDate = extendDateObj.year + "-" + extendDateObj.month + "-" + extendDateObj.day;
                    Sys("[data-rentalstartdate='" + extendDate + "']").addClass("sysRentalSchedulesExtend");
                }
            }

            /** 返却日 */
            // 設定を取得（例：3日後なら「3」）
            var returnDay = parseInt(Sys("[data-rentalreturnday]").attr('data-rentalreturnday'), 10);
            // 返却日を設定している場合
            if (returnDay) {
                var returnDateObj = createDateObj(selectedDate, rentalExtendPeriod + returnDay);
                // 「返却日：」に年月日をセット
                Sys(".sysRentalReturnDay .sysRentalDate").html(toStringDate(returnDateObj));
                // クラスをセット
                var returnDate = returnDateObj.year + "-" + returnDateObj.month + "-" + returnDateObj.day;
                Sys("[data-rentalstartdate='" + returnDate + "']").addClass("sysRentalSchedulesReturn");
            }
        }
    }

    /**
     * 受け取った日数で加減算した年月日をオブジェクトで返す
     * @param {string} selectedDay ご利用開始日（例：2016-03-28）
     * @param {int} addDay 加減算する日数（例：2日前なら「-2」、1日後なら「1」）
     * @return {{year: number, month: string, day: string}}
     */
    function createDateObj(selectedDay, addDay) {
        // ご利用開始日を['年', '月', '日']の配列にする
        var selectedDayArr = selectedDay.split("-");
        // 日付を加減算した後、Dateオブジェクトに変換
        var dateObj = modifyDate(parseInt(selectedDayArr[0], 10), parseInt(selectedDayArr[1], 10),
                        parseInt(selectedDayArr[2], 10), parseInt(addDay, 10));
        // Dateオブジェクトから年を4桁で取得
        var year  = dateObj.getFullYear();
        // Dateオブジェクトから月を2桁で取得（1月なら「01」）
        var month = ('00' + (dateObj.getMonth() + 1)).slice(-2);
        // Dateオブジェクトから日を2桁で取得（1日なら「01」）
        var day  = ('00' + dateObj.getDate()).slice(-2);

        return {year:year, month:month, day:day};
    }

    /**
     * 年月日のオブジェクトを「○年○月○日」に変換
     * @param {object} dayObj {{year: number, month: string, day: string}}
     * @returns {string}
     */
    function toStringDate(dayObj) {
        return dayObj.year + "年" + dayObj.month + "月" + dayObj.day + "日";
    }

    // @TODO parseInt()に基数を設定する
    function updateRetailPrice() {
        if (Sys(".sysRetailPriceValue").length == 0) {
            return null;
        }

        var new_price;
        var new_price_with_tax;
        var selectedDate = Sys("[data-rental-select-date='selected']");
        if (selectedDate.attr("data-rentalprice")) {
            new_price = parseInt(selectedDate.attr("data-rentalprice"));
            new_price_with_tax = parseInt(selectedDate.attr("data-rentalpricewithtax"));
        } else {
            new_price = parseInt(Sys("[data-originprice]").attr("data-originprice"));
            new_price_with_tax = parseInt(Sys("[data-originpricewithtax]").attr("data-originpricewithtax"));
        }

        // レンタル期間の延長料金
        var extend_price = parseInt(Sys("[name='rental_extend_date'] option:selected").attr("data-rentalextendfee"));
        var extend_price_with_tax = parseInt(Sys("[name='rental_extend_date'] option:selected").attr("data-rentalextendfeewithtax"));

        new_price = new_price + extend_price;
        new_price = number_format(new_price);

        new_price_with_tax = new_price_with_tax + extend_price_with_tax;
        new_price_with_tax = number_format(new_price_with_tax);

        Sys(".sysRetailPrice").each(function(){
            var target = Sys(this).find(".sysRetailPriceValue");
            var price_text = target.html();
            if (target.attr("data-taxincludednonincludeddisplaysetting") == 1) {
                // 税込時、税抜価格と税込価格の両方を表示
                target.html(price_text.replace(/[0-9,]+/, new_price));
                var price_with_tax_text = target.find(".sysRetailPriceTaxIncluded").html();
                target.find(".sysRetailPriceTaxIncluded").html(price_with_tax_text.replace(/[0-9,]+/, new_price_with_tax));
            } else if (target.attr("data-taxincludeddisplaysetting") == 1) {
                // 税抜
                target.html(price_text.replace(/[0-9,]+/, new_price));
            } else {
                // 税込
                target.html(price_text.replace(/[0-9,]+/, new_price_with_tax));
            }
        });
    }

    /**
     * 選択状態のレンタル開始日をリセット
     */
    function reset() {
        var rentalStartDateClassName = Sys("[data-rentalstartdate='" + selectedDate + "']").attr("class");
        // 選択した日付がレンタル可能な日だった場合はセッションから選択日・カレンダー表示月を削除
        if (rentalStartDateClassName === "sysRentalSchedulesValid sysRentalSchedulesDays") {
            sessionStorage.removeItem("sessionSelectedDate");
            sessionStorage.removeItem("sessionCurrentMonthModify");
        }
        // 「発送日」等の項目を非表示、日付も空にする
        Sys(".sysRentalSendDay, .sysRentalReachDay, .sysRentalUseDays, .sysRentalReturnDay").hide();
        Sys(".sysRentalScheduleInfo .sysRentalDate").text("");
        // レンタル開始日の属性を外す
        Sys(this).removeAttr('data-rental-select-date');
        // レンタルスケジュール関連のクラスを外す
        Sys(".sysRentalSchedulesCalendar td").removeClass("sysRentalSchedulesSend sysRentalSchedulesReach sysRentalSchedulesDays sysRentalSchedulesReturn sysRentalSchedulesExtend");
        Sys("[name='rental_start_date']").val("");
        Sys(".sysRetailPrice").each(function(){
            var origin_price = Sys("[data-originprice]").attr("data-originprice");
            origin_price = number_format(origin_price);
            var origin_price_with_tax = Sys("[data-originpricewithtax]").attr("data-originpricewithtax");
            origin_price_with_tax = number_format(origin_price_with_tax);
            var target = Sys(this).find(".sysRetailPriceValue");
            if (Sys(this).find(".sysRetailPriceValue").length > 0) {
                var price_text = target.html();
                if (target.attr("data-taxincludednonincludeddisplaysetting") == 1) {
                    target.html(price_text.replace(/[0-9,]+/, origin_price));
                    var price_with_tax_text = target.find(".sysRetailPriceTaxIncluded").html();
                    target.find(".sysRetailPriceTaxIncluded").html(price_with_tax_text.replace(/[0-9,]+/, origin_price_with_tax));
                } else if (target.attr("data-taxincludeddisplaysetting") == 1) {
                    target.html(price_text.replace(/[0-9,]+/, origin_price));
                } else {
                    target.html(price_text.replace(/[0-9,]+/, origin_price_with_tax));
                }
            }

        });
    }

    // month に1足す必要あり
    function modifyDate(year, month, day, add) {
        var dt = new Date(year, month - 1, day);
        var baseSec = dt.getTime();
        var addSec = add * 86400000;
        var targetSec = baseSec + addSec;
        dt.setTime(targetSec);
        return dt;
    }
});

/**
 * 商品バリエーション初期処理
*/
Sys(function () {
    addEventListener('onSysAsyncElementLoaded', () => {
      document.querySelectorAll(".sysCartInForm").forEach(function (variationForm) {
        variationForm.addEventListener("change", () => {
          const combineForm = variationForm.querySelector("#variation");
          if (combineForm !== null && !isNaN(combineForm.value) && combineForm.value !== undefined) {
            variationForm.dispatchEvent(new CustomEvent('variationUpdated', { detail: { variationNo: combineForm.value } }));
            return;
          }

          const tableForm = variationForm.querySelector("input[id='variationTable']:checked");
          if (tableForm !== null && !isNaN(tableForm.value) && tableForm.value !== undefined) {
            variationForm.dispatchEvent(new CustomEvent('variationUpdated', { detail: { variationNo: tableForm.value } }));
          }

          const option1 = variationForm.querySelector("#variation_select1");
          const option2 = variationForm.querySelector("#variation_select2");
          if (option1 !== null && !isNaN(option1.value) && option1.value !== undefined) {
            var option1Value = option1.value;
            var option2Value = null;
            if (option2 !== null && !isNaN(option2.value) && option2.value !== undefined) {
              var option2Value = option2.value;
            }
            variationForm.dispatchEvent(new CustomEvent('variationUpdated', {
              detail: {
                variationSelect1: option1Value,
                variationSelect2: option2Value,
              }
            }));
          }
        });

        variationForm.addEventListener('variationUpdated', (event) => {
          getVariationPrice(
            event.detail.variationNo,
            event.detail.variationSelect1,
            event.detail.variationSelect2,
          ).then((variationPrices) => {
            setVariationPriceIfSuccess(variationPrices);
            variationForm.dispatchEvent(new CustomEvent("variationPriceUpdated"));
          })
            .catch((error) => {
              console.error(error);
              setVariationPriceIfError();
            });
        });
      });
    })

  const getVariationPrice = async (variationNo, optionNo1, optionNo2) => {
    var payload = [];
    if (variationNo) {
      payload = {
        variation_no: variationNo,
      };
    } else if (optionNo2) {
      payload = {
        "option_no1": optionNo1,
        "option_no2": optionNo2,
      };
    } else {
      payload = {
        "option_no1": optionNo1,
      };
    }

    const endpoint = variationNo ? "/api/front/item/getVariationPriceByVariationNo" : "/api/front/item/getVariationPriceByOptionNo";
    const query = new URLSearchParams(payload);
    const uri = endpoint + "?" + query;
    const response = await fetch(
      uri,
      {
        method: "GET",
        headers: {
          "X-Requested-With": "XMLHttpRequest"
        },
      }
    ).then((response) => {
      if (!response.ok) return null;
      return response.json();
    });

    return {
      yamiPrice: response.yami_price,
      retailPrice: response.retail_price,
      taxIncludedYamiPrice: response.tax_included_yami_price,
      taxIncludedRetailPrice: response.tax_included_retail_price,
      isYamiCategory: response.is_yami_category,
      isUseVariationPrice: response.is_use_variation_price,
    };
  }

    /**
     * Ajax通信成功時にバリエーション価格をセットする
     * @param resp
     */
    function setVariationPriceIfSuccess(resp) {
        var yamiPrice = resp.yamiPrice;
        var retailPrice = resp.retailPrice;
        var taxIncludedYamiPrice = resp.taxIncludedYamiPrice;
        var taxIncludedRetailPrice = resp.taxIncludedRetailPrice;
        var isYamiCategory = resp.isYamiCategory;
        var isUseVariationPrice = resp.isUseVariationPrice;

        if (isUseVariationPrice === '0') {
            // バリエーション価格を使用しない場合は何もしない
            return false;
        }

        // 販売価格表示文言
        var retailPriceMsg = "";
        // 闇市価格表示文言
        var yamiPriceMsg = "";

        var $retailPriceElem = Sys(".sysRetailPriceValue");
        var taxation = Sys("[name='data-taxation']").val();

        if ($retailPriceElem.attr("data-taxincludednonincludeddisplaysetting") === "1") {
            // 税込時に税抜価格と税込価格の両方を表示する
            retailPriceMsg =
                formatNumber(retailPrice) + "円"
                + "<span class ='sysRetailPriceTaxIncluded'>（税込 " + formatNumber(taxIncludedRetailPrice + "円）</span>");
            yamiPriceMsg =
                formatNumber(yamiPrice) + "円"
                + "<span class ='sysRetailPriceTaxIncluded'>（税込 " + formatNumber(taxIncludedYamiPrice + "円）</span>");
        } else if ($retailPriceElem.attr("data-taxincludeddisplaysetting") === "1") {
            // 税抜表示する
            retailPriceMsg = formatNumber(retailPrice) + "円" + taxation;
            yamiPriceMsg = formatNumber(yamiPrice) + "円" + taxation;
        } else {
            // 税込表示する
            retailPriceMsg = formatNumber(taxIncludedRetailPrice) + "円" + taxation;
            yamiPriceMsg = formatNumber(taxIncludedYamiPrice) + "円" + taxation;
        }

        Sys(".sysVariationRetailPriceValue").html(retailPriceMsg);
        Sys(".sysVariationYamiPriceValue").html(yamiPriceMsg);

        if (isYamiCategory) {
            Sys("span[data-retail-price]").attr("data-retail-price", taxIncludedYamiPrice);
        } else {
            if (Sys("input[data-tax-after-discount]").attr("data-tax-after-discount") === "1") {
                // くれないカスタム設定
                Sys("span[data-retail-price]").attr("data-retail-price", retailPrice);
            } else {
                Sys("span[data-retail-price]").attr("data-retail-price", taxIncludedRetailPrice);
            }
        }
    }

    /**
     * Ajax通信失敗時にバリエーション価格をセットする
     */
    function setVariationPriceIfError() {
        Sys(".sysVariationRetailPriceValue").html("バリエーション価格の取得に失敗しました。");
        Sys(".sysVariationYamiPriceValue").html("バリエーション価格の取得に失敗しました。");
    }

    /**
     * 数値をカンマ区切りする
     * @param num
     * @return {string | *}
     */
    function formatNumber(num) {
        num = num.toString().replace(/,/g, "");
        while (num !== (num = num.replace(/^(-?\d+)(\d{3})/, "$1,$2")));
        return num;
    }
});

/**
 * 商品詳細ページ、価格まわりの諸々
 */
Sys(function() {
    addEventListener('onSysAsyncElementLoaded', () => {
        if (isVariationSelected() && Sys("input[data-use-variation-price]").attr("data-use-variation-price") === "1") {
            // 初期表示時にバリエーションが選択されている かつ バリエーション価格を使用する場合
            getDiscountPrice(1);
        }

        document.querySelectorAll(".sysCartInForm").forEach((cartInForm) => {
            if (cartInForm.querySelector(".sysSubtotalPrice") !== null) {
                subTotal(Sys(cartInForm));
            }
        });

        if (Sys('#sysItemDetail #sysGetPoint').length) {
            getPoint(this);
        }

        if (isVariationSelected() && Sys('.variation_stock_quantity').length) {
            // 選択状態の時だけ、在庫数を表示
            getVariationStock(this, '');
        }

        document.querySelectorAll(".sysCartInForm").forEach((cartInForm) => {
            Sys(cartInForm).change(function (e) {
                if (Sys(".sysDiscountedItemPrice").length || Sys(".sysDiscountPrice").length) {
                    getDiscountPrice(Sys("[name='num']", this).val());
                }

                if (cartInForm.querySelector(".sysSubtotalPrice") !== null) {
                    subTotal(this);
                }

                if (Sys('#sysItemDetail #sysGetPoint').length) {
                    getPoint(this);
                }

                if (Sys('.variation_stock_quantity').length) {
                    getVariationStock(this, e.target.id);
                }
            });
        });
    });


    /**
     * バリエーション選択肢が選択されているか
     * @return {*}
     */
    function isVariationSelected() {
        return Sys('#variation').val()
            || Sys('#variation_select1').val() || Sys('#variation_select2').val()
            || Sys("input[id='variationTable']:checked").val();
    }

    /**
     * 割引価格を取得
     */
    function getDiscountPrice(num) {
        Sys('.sysDiscountedItemPrice > span').html("Loading...");
        Sys('.sysDiscountPrice > span').html("Loading...");
        if (num === "undefined" || isNaN(num)) {
            num = Sys("[name='num']", this).val();
        }
        Sys.ajax({
            type: "GET",
            url: "/api/front/item/getDiscountItemPrice",
            data: {
                "itemNo": Sys("[name='itemNo']").val(),
                'num': num,
            },
            dataType: "json",
            success: function(resp) {
                var discountPriceText = resp.discount_price_text;
                var discountPrice = resp.discount_price;
                Sys(".sysCartInForm").each(function() {
                    Sys('.sysDiscountPrice > span').html(discountPriceText);
                    Sys('#sysDiscountPrice').attr('data-discount-price', discountPrice);
                });
                discountedPrice(num);
            },
            error: function() {
                Sys('#sysDiscountPrice').html("割引価格の取得に失敗しました。");
            }
        });
    }

    /**
     * 商品詳細ページ、割引後価格反映
     */
    function discountedPrice(num) {
      var retail_price = Sys("[data-retail-price]").attr("data-retail-price");
      var taxation = Sys('[name=data-taxation]').val();
      var price = retail_price;
      Sys("option:selected, input:checked", this).each(function(){
          var adjust = 0;
          var rate = Sys(this).attr("data-rate");
          var length_or_persent = Sys(this).attr("data-length-or-persent");
          var calculation_type = Sys(this).attr("data-calculation-type");
          var excluded_selects = Sys(this).attr("data-excluded-selects");
          if (length_or_persent == 1) {
              var other_option_price = 0;
              if(calculation_type == 1) {
                  Sys(this).parents(".sysCartInForm").find("option:selected, input:checked").each(function(){
                      var other_option_rate = Sys(this).attr("data-rate");
                      var other_option_length_or_persent = Sys(this).attr("data-length-or-persent");
                      var other_option_calculation_type = Sys(this).attr("data-calculation-type");
                      var other_option_select_no = Sys(this).attr("data-select-no");

                      if(other_option_calculation_type == 0) {
                          var flag = true;
                          if (excluded_selects){
                              var excluded_selects_obj = Sys.parseJSON(excluded_selects);
                              for(var i = 0; i < excluded_selects_obj.length; i++){
                                  if(excluded_selects_obj[i] == other_option_select_no){
                                      flag = false;
                                      break;
                                  }
                              }
                          }
                          if(flag) {
                              if (other_option_length_or_persent == 1) {
                                  other_option_price += parseInt(retail_price) * parseInt(other_option_rate) / 100;
                              } else {
                                  other_option_price += parseInt(other_option_rate);
                              }
                          }
                      }
                  });
              }
              adjust = Math.ceil((parseInt(retail_price) + parseInt(other_option_price)) * parseInt(rate) / 100);
          } else {
              adjust = rate;
          }
          if (typeof(adjust) != "undefined") {
              price = parseInt(price) + parseInt(adjust);
          }
      });
      var data_discount = document.getElementById("sysDiscountPrice")
      if (!data_discount) {
          data_discount = document.getElementById("sysHiddenDiscountPrice");
      }
      if (data_discount) {
          price = price * num;
          price = price - data_discount.getAttribute("data-discount-price");
          price = Math.floor(price / num);
      }

      price = addTaxAfterDiscount(data_discount, price, price, num);
      price = String(price).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1,');
      if (Sys(".sysRetailPrice").is(":contains('円')")) {
              Sys(".sysDiscountedItemPrice > span").html(price + "円" + taxation);
      } else {
              Sys(".sysDiscountedItemPrice > span").html( "&yen;" + price + taxation);
      }
    }


    function addTaxAfterDiscount(data_discount, price, single_item_price, num){
        if (Sys('[name=data-tax-after-discount]').val() == 1) {
            price = parseInt(price);
            var tax_percentage = Sys('[name=data-tax-percentage]').val()  / 100;
            if (data_discount) {
                var tax_price = Math.floor(price * tax_percentage);
            } else {
                var tax_price = Math.floor(single_item_price * tax_percentage);
                tax_price = tax_price * num;
            }
            price = price + tax_price;
        }
        return price;
    }

    /**
     * 獲得予定ポイントを算出
     */
    function getPoint(element) {
        var data = {
            'itemNo' : Sys("[name='itemNo']", element).val(),
            'num': Sys('[name=num]', element).val(),
            'options': getOptions(element),
            'variationViewType': Sys('[name=variation_view_type]', element).val(),
            'variations': getVariations(element),
        };
        Sys.ajax({
            'type': 'GET',
            'url': '/api/front/item/getPoint',
            'data': data,
        }).done(function (resp) {
            var point = resp.point;
            if (point > 0) {
                var message = resp.is_login
                    ? '獲得ポイント：<span class="get_point">' + point + '</span>'
                    : '<span class="message">会員登録して購入すると<span class="get_point">' + point + 'ポイント</span>獲得できます。</span>';
                Sys(element).find('#sysGetPoint').html(message);
            } else {
                Sys(element).find('#sysGetPoint').hide();
            }
        }).fail(function () {
            Sys(element).find('#sysGetPoint').html('<span class="get_point">獲得予定ポイントを表示できません</span>');
        });
    }

    /**
     * 商品詳細ページ、小計反映
     */
    if (Sys("#sysSubtotal").length) {
        Sys(".sysCartInForm").each(function() {
            var self = this;
            // フォームの変更を検知して、小計を再計算
            Sys(self).on('click', '.sysRentalSchedulesValid', function() {
                subTotal(self);
            });
        });
    }

    /**
     * 小計を算出
     */
    function subTotal(element) {
        Sys.ajax({
            type: 'GET',
            url: '/api/front/template/subtotal',
            contentType: 'application/json',
            data: {
                'itemNo': Sys("[name='itemNo']", element).val(),
                'num': Sys('[name=num]', element).val() || 0,
                'options': getOptions(element),
                'variationViewType': Sys('[name=variation_view_type]', element).val(),
                'variations': getVariations(element),
                'rentalStartDate': Sys("[data-rental-select-date='selected']").attr("data-rentalstartdate"),
                'rentalExtend': Sys("[name='rental_extend_date'] option:selected").val(),
            },
        }).done(function (resp) {
            var title = Sys(element).find("[data-subtotal-name]").attr("data-subtotal-name");
            Sys(element).find(".sysSubtotalPrice").html(title + resp['subTotal']);
        }).fail(function (resp) {
            Sys(element).find(".sysSubtotalPrice").html('小計の取得に失敗しました。');
        }).always(function (resp) {
            //
        });
    }

    /**
     * 選択中のバリエーション在庫数を取得
     */
    function getVariationStock(element, id) {
        // 初期表示時はイベント発火のid要素は空指定
        if ((id == '' && Sys("[name='variation_view_type']").val() !== '2')
        || (Sys("[name='variation_view_type']").val()=='0' && id=='variation')
        || (Sys("[name='variation_view_type']").val()=='1' && (id =='variation_select1' || id=='variation_select2'))
        || (Sys("[name='variation_view_type']").val()=='2' && id=='variationTable')
        ) {
            Sys('.sysStockQuantity > .variation_stock_quantity').html("Loading...");
        }

        var variationNoTable = Sys("input[id='variationTable']:checked").val();
        var data = {
            'item_no': Sys("[name='itemNo']", element).val(),
            'option_no1': Sys('#variation_select1').val(),
            'option_no2': Sys('#variation_select2').val(),
            'variation_no': Sys('#variation').val(),
            'variation_no_table': variationNoTable == undefined ? 0 : variationNoTable,
            'variation_view_type': Sys('[name=variation_view_type]', element).val(),
        };

        Sys.ajax({
            'type': 'GET',
            'url': '/api/front/item/getVariationStockQuantity',
            'data': data,
        }).done(function (resp) {
            var json = resp;
            if (json.length == 0) {
                Sys('.variation_stock_quantity').html("在庫の取得に失敗しました。");
            }
            if (json.variationStockQuantity <= json.stockDisplayQuantity) {
                if (json.variationStockQuantity === 0) {
                    Sys('.variation_stock_quantity').html("×");
                } else {
                    Sys('.variation_stock_quantity').html("△");
                }
            } else {
                if (json.stockDisplayMethod === 2) {
                    Sys('.variation_stock_quantity').html("○");
                } else if (json.stockDisplayMethod === 1) {
                    Sys('.variation_stock_quantity').html(json.variationStockQuantity);
                }
            }
        }).fail(function (resp) {
            Sys('.variation_stock_quantity').html("在庫の取得に失敗しました。");
        });
    }





    /**
     * 選択中のオプション選択肢を取得
     */
    function getOptions(element) {
        var options = [];
        Sys('#sysSelections option:selected, #sysSelections input:checked', element).each(function () {
            options.push(Sys(this).val());
        });
        return options;
    }

    /**
     * 選択中のバリエーション選択肢を取得
     */
    function getVariations(element) {
        var variationViewType = Sys('[name=variation_view_type]', element).val();
        var variations = [];
        // 各項目を掛け合わせて表示
        if (variationViewType == 0) {
            if (Sys('#variation', element).val()) {
                // カートに入れるボタン非表示
                variations.push(Sys('#variation', element).val());
            } else {
                // カートに入れるボタン表示
                variations.push(Sys('#sysVariation input[name="variation[value]"]', element).val());
            }
        }
        // 各項目を分けて表示
        if (variationViewType == 1) {
            Sys('#sysVariation option:selected', element).each(function () {
                variations.push(Sys(this).val());
            });
        }
        // 表組み(テーブル)表示
        if (variationViewType == 2) {
            if (Sys('#sysVariation input[name="variation[value]"]:checked', element).val() != null) {
                variations.push(Sys('#sysVariation input[name="variation[value]"]:checked', element).val());
            } else {
                variations.push(Sys('#sysVariation input[name="variation[value]"]', element).val());
            }
        }
        return variations;
    }

    /**
     * 商品詳細ページの対応
     * 定期購入・闇市を考慮していないので要注意
     */
    if (Sys("#sysSubtotal").length || Sys(".sysRetailPrice").length) {
        Sys(".sysCartInForm").change(addSetPrice);
    }

    function addSetPrice() {
        var item_no = Sys("[name='itemNo']").val();
        var num = Sys("[name='num']", this).val();
        var taxation = "（税込）";
        Sys.ajax({
            type: "GET",
            url: "/api/front/item/getItemSetPrice",
            data: {
                "item_no": item_no,
                "num": num,
            },
            dataType: "json",
            error: function() {
            },
            success: function(data) {
                if (data.length === 0) {return;}
                if (data.sub_item_price == 'current') {
                    if (Sys('.sysSetRetailPrice')[0] ||
                        Sys('.sysSetSubtotalPrice')[0]) {
                        Sys(".sysSetSubtotalPrice").remove();
                        Sys(".sysSetRetailPrice").remove();
                    }
                    return;
                }

                price = String(data.sub_total_price).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1,');
                item_price  = String(data.sub_item_price).replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1,');
                var set_price = "セット価格" + Sys("[data-subtotal-name]").attr("data-subtotal-name");
                var set_item_price = "セット単価";

                if (Sys(".sysRetailPrice").is(":contains('円')")) {
                        set_item_price += item_price + "円";
                        set_price += price + "円";
                } else {
                        set_item_price += "&yen;" + item_price;
                        set_price += "&yen;" + price;
                }

                set_item_price += taxation;
                set_price += taxation;

                if (Sys('.sysSetRetailPrice')[0] ||
                    Sys('.sysSetSubtotalPrice')[0]) {
                    Sys(".sysSetSubtotalPrice").html(set_price);
                    Sys(".sysSetRetailPrice").html(set_item_price);
                } else {
                    Sys(".sysSubtotalPrice").after("<span class='sysSetSubtotalPrice'>" + set_price + "</span>");
                    Sys(".sysRetailPriceValue").after("<span class='sysSetRetailPrice'>" + set_item_price + "</span>");
                }
            }
        });
    }
});

/**
 * 商品詳細ページの受取方法選択
 */
Sys(function () {
    addEventListener('onSysAsyncElementLoaded', () => {
        var receiveStoreDetails = window.receiveStoreDetails;
        var hasReceiveStoreGroup = window.hasReceiveStoreGroup;

        var receiveStoreGroupSelect = Sys("#receiveStoreGroup");
        var receiveStoreSelect = Sys("#receiveStoreSelect");
        var receiveDateSelect = Sys("#receiveDateSelect");
        var receiveTimeSelect = Sys("#receiveTimeSelect");
        var storeDescription = Sys("#storeDescription");

        var selectedReceiveStoreId = null;
        var sessionCartReceiveDate = '';
        var sessionCartReceiveTime = '';

        if (window.sessionCartReceiveConditions) {
            selectedReceiveStoreId = window.sessionCartReceiveConditions.selectedReceiveStoreId;
            sessionCartReceiveDate = window.sessionCartReceiveConditions.selectedReceiveDate;
            sessionCartReceiveTime = window.sessionCartReceiveConditions.selectedReceiveTime;
        }

        // セレクトボックスの初期表示
        var placeholderOption = '<option value="">--選択してください--</option>';

        onReceiveStoreGroupChange();
        onReceiveStoreChange();
        onReceiveDateChange();
        onReceiveTimeChange();

        if (selectedReceiveStoreId) {
            // カート内に店舗受取の商品がある場合
            displayMatchedReceiveStore();
            return;
        }

        if (hasReceiveStoreGroup) {
            initReceiveStoreGroupSelect();
        } else {
            initReceiveStoreSelect();
        }

        // カート内で店舗が選択済みの店舗を表示する
        function displayMatchedReceiveStore() {
            var matchedStore = null;

            receiveStoreDetails.some(function (group) {
                return group.receiveStores.some(function (store) {
                    if (store.id == selectedReceiveStoreId) {
                        matchedStore = store;
                        return true;
                    }
                    return false;
                });
            });

            var container = Sys('.selectedReceiveStore');
            container.empty();

            if (matchedStore) {
                // カートで選択済みの店舗で購入できる商品なら店舗名を表示
                var label = Sys('<div>').addClass('sysReceiveStoreLabel').text('店舗名：');
                var name = Sys('<span>').addClass('sysSelectedReceiveStoreName').text(matchedStore.name);
                var hiddenInput = Sys('<input type="hidden">').attr('name', 'receiveStoreId').val(matchedStore.id);

                container.append(label).append(name).append(hiddenInput);

                updateReceiveDateOptions(matchedStore, sessionCartReceiveDate);
                updateReceiveTimeOptions(matchedStore, sessionCartReceiveTime);
                updateStoreDescription(matchedStore);
            } else {
                var warning = Sys('<div>').html(
                    'カートで選択中の店舗では受け取れない商品です<br>変更したい場合はカート内の商品を削除してください'
                );
                container.append(warning);
            }
        }

        // 店舗グループのセレクトボックスを表示する
        function initReceiveStoreGroupSelect() {
            receiveStoreGroupSelect.html(placeholderOption);

            receiveStoreDetails.forEach(function (group, i) {
                var text = group.receiveStoreGroup || 'その他';
                receiveStoreGroupSelect.append(Sys('<option>').val(i).text(text));
            });

            // 選択肢が1件だけなら自動選択
            if (receiveStoreDetails.length === 1) {
                receiveStoreGroupSelect.val(0).trigger('change');
            }
        };

        // 店舗グループのセレクトボックスを表示しない
        function initReceiveStoreSelect() {
            var group = null;
            //店舗グループが未設定の店舗しかない場合
            if (Array.isArray(receiveStoreDetails)) {
                group = receiveStoreDetails.find(function (group) {
                    return group.receiveStoreGroup === "";
                });
            }
            //店舗グループの設定がない場合
            if (group && Array.isArray(group.receiveStores)) {
                group.receiveStores.forEach(function (store) {
                    var option = Sys("<option>").val(store.id).text(store.name);
                    receiveStoreSelect.append(option);
                });
                // 選択肢が1件だけなら自動選択
                if (group.receiveStores.length === 1) {
                    receiveStoreSelect.val(group.receiveStores[0].id);
                    receiveStoreSelect.trigger("change");
                }
            }
        };

        // 店舗グループの変更
        function onReceiveStoreGroupChange() {
            receiveStoreGroupSelect.on("change", function () {
                var selectedIndex = parseInt(Sys(this).val(), 10);
                receiveStoreSelect.html(placeholderOption);
                if (isNaN(selectedIndex) || !receiveStoreDetails[selectedIndex]) return;

                var stores = receiveStoreDetails[selectedIndex].receiveStores;

                stores.forEach(function (store) {
                    var option = Sys("<option>").val(store.id).text(store.name);
                    receiveStoreSelect.append(option);
                });

                // 選択肢が1つだけなら自動選択
                if (stores.length === 1) {
                    receiveStoreSelect.val(stores[0].id).trigger("change");
                }
            });
        }

        // 受取店舗の更新
        function onReceiveStoreChange() {
            receiveStoreSelect.on("change", function () {
                var currentReceiveStoreId = Sys(this).val();
                var selectedIndex = receiveStoreGroupSelect.val();

                var selectedGroup = null;
                if (hasReceiveStoreGroup) {
                    if (selectedIndex !== "" && receiveStoreDetails[selectedIndex]) {
                        selectedGroup = receiveStoreDetails[selectedIndex];
                    }
                } else {
                    // 店舗グループが存在しない場合
                    selectedGroup = receiveStoreDetails.find(function (group) {
                        return group.receiveStoreGroup === "";
                    });
                }

                var receiveStoreDetail = null;

                if (selectedGroup) {
                    receiveStoreDetail = selectedGroup.receiveStores.find(function (store) {
                        return store.id == currentReceiveStoreId;
                    });
                }

                updateReceiveDateOptions(receiveStoreDetail, sessionCartReceiveDate);
                updateReceiveTimeOptions(receiveStoreDetail, sessionCartReceiveTime);
                updateStoreDescription(receiveStoreDetail);
            });
        }

        // 受取日の更新
        function updateReceiveDateOptions(receiveStoreDetail, sessionCartReceiveDate) {
            receiveDateSelect.html(placeholderOption);
            if (receiveStoreDetail) {
                const receiveDates = Object.entries(receiveStoreDetail.receiveDates);
                receiveDates.forEach(function ([date, label]) {
                    var option = Sys('<option>').val(date).text(label);
                    if (date == sessionCartReceiveDate) {
                        option.prop('selected', true);
                    }
                    receiveDateSelect.append(option);
                });

                // 選択肢が1つだけなら自動選択
                if (receiveDates.length === 1) {
                    receiveDateSelect.val(receiveDates[0][0]).trigger("change");
                }
            }
        }

        // 受取時間の更新
        function updateReceiveTimeOptions(receiveStoreDetail, sessionCartReceiveTime) {
            receiveTimeSelect.html(placeholderOption);
            if (receiveStoreDetail) {
                receiveStoreDetail.receiveTimes.forEach(function (time) {
                    var option = Sys('<option>').val(time).text(time);
                    if (time == sessionCartReceiveTime) {
                        option.prop('selected', true);
                    }
                    receiveTimeSelect.append(option);
                });

                // 選択肢が1つだけなら自動選択
                if (receiveStoreDetail.receiveTimes.length === 1) {
                    receiveTimeSelect.val(receiveStoreDetail.receiveTimes[0]).trigger("change");
                }
            }
        }

        // 備考の更新
        function updateStoreDescription(receiveStoreDetail) {
            storeDescription.html('');
            if (receiveStoreDetail && receiveStoreDetail.description_for_site) {
                storeDescription.html(receiveStoreDetail.description_for_site);
            }
        }

        // 受取日の変更
        function onReceiveDateChange() {
            receiveDateSelect.on("change", function () {
                if (!sessionCartReceiveDate) return;
                validateReceiveDateSelection();
            });
        }

        //カート内の受取日と異なる受取日が選択された場合に注釈を表示
        function validateReceiveDateSelection() {
            var currentSelectedReceiveDate = receiveDateSelect.val();
            var receiveDateChangeMessage = receiveDateSelect.next(".receiveDateChangeMessage");

            if (currentSelectedReceiveDate != sessionCartReceiveDate){
                if (receiveDateChangeMessage.length == 0) {
                    var $errorMsg = Sys('<p class="receiveDateChangeMessage">').text("カート内の商品の受取日も同時に変更されます");
                    receiveDateSelect.after($errorMsg);
                }
            } else {
                if (receiveDateChangeMessage.length > 0) {
                    receiveDateChangeMessage.remove();
                }
            }
        }

        // 受取時間の変更
        function onReceiveTimeChange() {
            receiveTimeSelect.on("change", function () {
                if (!sessionCartReceiveDate) return;
                validateReceiveTimeSelection();
            });
        }

        //カート内の受取時間と異なる受取時間が選択された場合に注釈を表示
        function validateReceiveTimeSelection() {
            var currentSelectedReceiveTime = receiveTimeSelect.val();
            var receiveTimeChangeMessage = receiveTimeSelect.next(".receiveTimeChangeMessage");

            if (currentSelectedReceiveTime != sessionCartReceiveTime) {
                if (receiveTimeChangeMessage.length == 0) {
                    var $errorMsg = Sys('<p class="receiveTimeChangeMessage">').text("カート内の商品の受取時間も同時に変更されます");
                    receiveTimeSelect.after($errorMsg);
                }
            } else {
                if (receiveTimeChangeMessage.length > 0) {
                    receiveTimeChangeMessage.remove();
                }
            }
        }
    });
});

/**
 * 商品詳細ページの受取方法選択の表示切替
 */
Sys(function () {
    addEventListener('onSysAsyncElementLoaded', () => {
        function toggleContent() {
            var receiveAtStoreType = window.receiveAtStoreType;
            var receiveAtStoreContent = Sys('#receiveAtStoreContent');
            var isReceiveAtStore = Sys('#receiveAtStore').prop('checked');

            switch (receiveAtStoreType) {
                case 1:
                    if (isReceiveAtStore) {
                        receiveAtStoreContent.show();
                    } else {
                        receiveAtStoreContent.hide();
                    }
                    break;
                case 3:
                    receiveAtStoreContent.show();
                    break;
                default:
                    receiveAtStoreContent.hide();
                }
        }
        Sys('#receiveAtStore, #delivery').on('change', toggleContent);
        toggleContent();
    });
});

/**
 * 商品詳細ページの配送予定日
 */
Sys(function() {
    document.querySelectorAll(".sysDeliveryDateForm").forEach((deliveryDateForm) => {
        Sys(deliveryDateForm).change(function () {
            // 値が変更された時の処理
            deliveryDate(this);
        });
    });

    /**
     * 配送予定日を取得
     */
    function deliveryDate(element) {
        Sys.ajax({
            type: 'GET',
            url: '/api/front/template/deliveryDate',
            contentType: 'application/json',
            data: {
                'itemNo': Sys("[name='itemNo']", element).val(),
                'prefStateId': Sys("#prefStateId option:selected", element).val(),
            },
        }).done(function (resp) {
            var sysDeliveryDateString = Sys(element).find(".sysDeliveryDateString");
            var sysNoAvailableDatesMessage = Sys(element).find(".sysDeliveryDateNoAvailableDatesMessage");

            if (resp['deliveryDate'] != '') {
                Sys(element).find(".sysDeliveryDateEarliestDeliveryDate").text(resp['deliveryDate']);
                sysDeliveryDateString.show();
                sysNoAvailableDatesMessage.hide();
            } else {
                sysDeliveryDateString.hide();
                sysNoAvailableDatesMessage.show();
            }
        }).fail(function (resp) {
            Sys(element).find(".sysDeliveryDateString").hide();
            Sys(element).find(".sysDeliveryDateNoAvailableDatesMessage").hide();
            Sys(".sysDeliveryDateArea").html("配送予定日の取得に失敗しました");
        });
    }
});
/**
 * 商品の数量の＋－
 */
Sys(function(){
    Sys('[data-num-plus]').off('click');
    Sys('[data-num-minus]').off('click');
    Sys('[name=num]').off('change');

    Sys(document).on('click', '[data-num-plus]', function() {
        var mythis =  Sys(this).parents(".sysCartInForm");
        var num =  mythis.find('[name*=num]');
        if (num.children().last().val() != num.val()) {
            num.val(parseInt(num.val())+1);
            num.change();
        }
    });

    Sys(document).on('click', '[data-num-minus]', function() {
        var mythis =  Sys(this).parents(".sysCartInForm");
        var num =  mythis.find('[name*=num]');
        if (num.children().first().val() != num.val()) {
            num.val(parseInt(num.val())-1);
            num.change();
        }
    });

});

/**
 * カートに入れる非同期処理
 *
 * IE はクロスドメインの ajax できないので割愛
 * .sysSelectCartButton .sysCartInButton .sysAddGoCartButton .sysGoCartButton
 */
Sys(function(){
    Sys(document).on('click', '.sysSelectCartButton, .sysCartInButton', function(event){
        if (Sys().userAgent().indexOf('msie') != -1) { return null; }

        event.preventDefault();
        event.stopPropagation();
        var context = this;

        var loader = Sys("<div><img src='/base/img/ajax-loader-indicator.gif' style=\"width: 16px; height: 16px;\" /></div>");
        Sys(document).ajaxSend(function() {
            Sys(context).before(loader);
        });
        Sys(document).ajaxComplete(function() {
            loader.remove();
            Sys(document).off("ajaxSend");
        });
        if (Sys(context).is('.sysSelectCartButton')) {
            if (Sys(context).is('.sysItemSelection')) {
                Sys.ajax(clickSelectCartButtonWithItemSelection(context));
            }
            if (Sys(context).is(".sysStockTypeVariation")) {
                Sys.ajax(clickSelectCartButtonWithStockTypeVariation(context));
            }
        } else if (Sys(context).is(".sysCartInButton")) {
            Sys.ajax(clickCartInButton(context));
        }
    });

    // 個別商品オプション
    var clickSelectCartButtonWithItemSelection = function(context) {
        var isReorder = Sys(context).is('.sysReorderButton') ? 1 : 0;
        var itemNo = Sys(context).siblings('input[name="itemNo"]').val();
        var data = {
            url: '/api/front/template/formSelection',
            is_reorder: isReorder,
            item_no: itemNo,
            ajax_flag: 1
        };

        return {
            type: 'GET',
            url: data['url'],
            data: data,
            success: function(response) {
                // 闇市商品のため選択肢を取得できない場合はメッセージを出す
                var errorMessage = response.sysErrorMessage;
                if (!errorMessage) {
                    var toggleButton = Sys(context).parents('form').find('.sysItemSelection');
                    toggleButton.val('カートに入れる');
                    toggleButton.removeClass('sysSelectCartButton');
                    if (Sys(context).parents('form').find('[name=ajaxFlag]').val() != 0) {
                        toggleButton.addClass('sysCartInButton');
                    }
                    toggleButton.before('<div class="sysAddSelection">' + response + '</div>');
                    if (window.fromOpc) {
                        Sys(context).parents('form').append('<input name="fromOpc" value="true" type="hidden" />');
                        Sys(context).parents('form').append('<input name="skipToUpdateConsitencyKey" value="true" type="hidden"/>');
                    }
                } else {
                    // 闇市商品の場合はメッセージを出す
                    var message = Sys('<p class="sysCartInDone"><span>' + errorMessage + '</span></p>');
                    Sys(context).before(message);
                    setTimeout(function() {
                        message.fadeOut('slow', function() { message.remove(); });
                    }, 3000);
                }
            },
            error: function(response) {
                catchCartInDoneError(context, response);
            }
        };
    };

    // バリエーション在庫
    var clickSelectCartButtonWithStockTypeVariation = function(context) {
        var isReorder = Sys(context).is('.sysReorderButton') ? 1 : 0;
        var itemNo = Sys(context).siblings('input[name="itemNo"]').val();

        var data = {
            is_reorder: isReorder,
            item_no: itemNo,
            ajax_flag: 1
        };
        return {
            type: 'GET',
            url: '/api/front/template/formVariationViewType/0',
            data: data,
            success: function(response) {
                // 闇市商品のため選択肢を取得できない場合はメッセージを出す
                var errorMessage = response.sysErrorMessage;
                if (!errorMessage) {
                    var toggleButton = Sys(context).parents('form').find('.sysStockTypeVariation');
                    toggleButton.val('カートに入れる');
                    toggleButton.removeClass('sysSelectCartButton');
                    if (Sys(context).parents('form').find('[name=ajaxFlag]').val() != 0) {
                        toggleButton.addClass('sysCartInButton');
                    }

                    toggleButton.before('<div class="sysAddVariation">' + response + '</div>');

                    var $variation = Sys(context).closest("form").find("div.sysAddVariation > select#variation");
                    if ($variation.val()) {
                        updateVariationPriceByVariationNo($variation.val(), $variation);
                    }

                    $variation.on("change", function () {
                        if (Sys(this).val()) {
                            updateVariationPriceByVariationNo(Sys(this).val(), Sys(this));
                        }
                    });

                    if (window.fromOpc) {
                        Sys(context).parents('form').append('<input name="fromOpc" value="true" type="hidden" />');
                        Sys(context).parents('form').append('<input name="skipToUpdateConsitencyKey" value="true" type="hidden"/>');
                    }
                } else {
                    // 闇市商品の場合はメッセージを出す
                    var message = Sys('<p class="sysCartInDone"><span>' + errorMessage + '</span></p>');
                    Sys(context).before(message);
                    setTimeout(function() {
                        message.fadeOut('slow', function() { message.remove(); });
                    }, 3000);
                }
            },
            error: function(response) {
                catchCartInDoneError(context, response);
            }
        };
    }

    /**
     * カートに入れるボタンを押下
     */
    var clickCartInButton = function(context) {
        return {
            type: 'POST',
            url: '/api/front/cart/cartIn',
            data: Sys(context).parents('form').serialize(),
            success: function(response) {
                error_message = response;
                if (error_message == null || (Array.isArray(error_message) && error_message.length === 0)) {
                    var message = Sys("<p class='sysCartInDone'><span>カートに入りました。</span></p>");
                    // ボタンの切り替え
                    changeCartButton(Sys(context).parents("form"));
                    // 非同期の際カートに入れた時の商品オプション、バリエーション在庫項目とボタン文字
                    var boolVariation = Sys(context).is('.sysStockTypeVariation');
                    var boolSelection = Sys(context).is('.sysItemSelection');
                    var boolReorder = Sys(context).is('.sysReorderButton');
                    var ToggleButton = Sys(context).parents("form").find(".sysCartInButton");
                    if (boolReorder) {
                        ToggleButton.val("再注文する");
                        if (Sys(context).parents("form").find(".sysAddVariation").length) {
                            Sys(context).parents("form").find(".sysAddVariation").remove();
                        }
                        if (Sys(context).parents("form").find(".sysAddSelection").length) {
                            Sys(context).parents("form").find(".sysAddSelection").remove();
                        }
                        ToggleButton.removeClass("sysCartInButton").addClass("sysSelectCartButton");
                    } else if (boolVariation || boolSelection) {
                        if (Sys(context).parents("form").find(".sysAddVariation").length) {
                            Sys(context).parents("form").find(".sysAddVariation").remove();
                            ToggleButton.val("バリエーション選択");
                        }
                        if (Sys(context).parents("form").find(".sysAddSelection").length) {
                            Sys(context).parents("form").find(".sysAddSelection").remove();
                            ToggleButton.val("オプション選択");
                        }
                        ToggleButton.removeClass("sysCartInButton").addClass("sysSelectCartButton");
                    }

                    dispatchEvent(new CustomEvent('cartupdated'));
                    if (window.fromOpc) {
                        app.onCartin();
                    }
                } else {
                    var message = Sys("<p class='sysCartInDone'><span>" + error_message.join('<br>') + "</span></p>");
                }
                Sys(context).before(message);
                setTimeout(function(){
                    message.fadeOut('slow', function(){ message.remove(); });
                }, 3000);
            },
            error: function(response) {
                catchCartInDoneError(context, response);
            }
        };
    };

    var catchCartInDoneError = function(context, response) {
        resp = JSON.parse(response.responseText);
        let message = '';
        if (resp && resp.message) {
            message = Sys("<p class='sysCartInDone'><span>"+resp.message+"</span></p>");
        } else {
            message = Sys("<p class='sysCartInDone'><span>エラーが発生しました。</span></p>");
        }
        Sys(context).before(message);
        setTimeout(function(){
            message.fadeOut('slow', function(){ message.remove(); });
        }, 2000);
    };

    /**
     * ボタンを切り替える（カートに入れる → カートを見る）
     */
    function changeCartButton(element) {
        var cartInButton = element.find(".sysCartInButton");
        if (!cartInButton.is(".sysAddGoCartButton")) {
            cartInButton.hide();
        }
        if (element.find(".sysGoCartButton").length == 0) {
            var goCartButton = Sys('<input>', {
                type: 'submit',
                value: 'カートを見る',
                class: 'sysCartButton sysGoCartButton'
            });
            var wrappedButton = Sys('<div></div>').append(goCartButton);
            Sys(cartInButton).after(wrappedButton);
        }
    }

    /**
     * ボタンを切り替える（カートを見るボタン押下）
     */
    Sys(document).on('click', '.sysGoCartButton', function(e) {
        e.preventDefault();
        window.location.href = '/cart/basket.html';
    });

    /**
     * 数値をカンマ区切りする
     * @param num 数値
     * @return {string | *}
     */
    function formatNumber(num) {
        num = num.toString().replace(/,/g, "");
        while (num !== (num = num.replace(/^(-?\d+)(\d{3})/, "$1,$2")));
        return num;
    }

    /**
     * バリエーション価格を更新する
     * @param variationNo バリエーションNo
     */
    function updateVariationPriceByVariationNo(variationNo, variationSelect) {
        Sys.ajax({
            type: "GET",
            url: '/api/front/item/getVariationPriceByVariationNo',
            async: false,
            data: {
                "variation_no": variationNo
            }
        })
        .done(function (resp) {
          var taxIncludedRetailPrice = resp.tax_included_retail_price;
          var isUseVariationPrice = resp.is_use_variation_price;

          if (isUseVariationPrice === '0') {
              // バリエーション価格を使用しない場合は何もしない
              return false;
          }

          // 販売価格（税込）表示文言
          var taxation = variationSelect.closest("li").find("input[name='displayed_taxation']").val();
          // 価格表示文言
          var priceName = variationSelect.closest("li").find("input[name='price_name']").val();
          var retailPriceMsg = formatNumber(taxIncludedRetailPrice) + "円" + taxation;

          // 商品ブロック
          variationSelect.closest("li").find("div.sysItemPrice").html(
              '<span class="sysItemBlockVariationPrice">' + retailPriceMsg + '</span>'
          );

          // 検索。カテゴリ
          variationSelect.closest("li").find("div.sysRetailPrice").html(
              priceName + '<span class="sysItemBlockVariationPrice">' + retailPriceMsg + '</span>'
          );
      })
      .fail(function () {
          variationSelect.closest("li").find("div.sysItemPrice").html(
              '<span class="sysItemBlockVariationPrice">' + "バリエーション価格の取得に失敗しました。" + '</span>'
          );
      });
    }
});

/**
 * 商品画像モーダル表示
 *
 */
Sys(function(){

    var ItemImageList = {};
    ItemImageList.mainclick = function(event){
        event.preventDefault();
        event.stopPropagation();

        var contents = Sys("<div>").attr('class', 'sysModalItemImages');
        var main = Sys("<div>").attr('class', 'sysModalMainImage');
        var list = Sys("<ul>").attr('class', 'sysModalImageList');

        var parent = Sys(this).closest('.sysItemImages');
        Sys(parent).find("li").each(function(){
            var list_image = Sys(this).find("img").attr("src");
            var list_title = Sys(this).find("img").attr("title");
            var list_alt = Sys(this).find("img").attr("alt");
            list_image = "<li><img src='" + list_image + "' title='" + list_title + "' alt='" + list_alt + "'></li>";
            list.append(list_image);

        });
        contents.append(main);
        contents.append(list);
        ModalWindow.open(contents);
        var index = Sys(parent).find(".sysCurrent").index();
        ModalItemImageList.init(index);
        //location.hash = 'openItemImage';
    };

    var ModalItemImageList = {};
    ModalItemImageList.init = function(index){
        Sys('.sysModalImageList img').eq(index).trigger("click");
    };
    ModalItemImageList.click = function(){
        ModalItemImageList.updateMain(Sys(this));
    };
    ModalItemImageList.updateMain = function(current){
        var parent = current.closest('.sysModalItemImages');
        parent.find('li').removeClass('sysCurrent');
        current.parent().addClass('sysCurrent');
        var main_image = Sys('<img/>').attr({
            'src': current.attr('src'),
            'title':  current.attr('title'),
             'alt': current.attr('alt')
        });
        parent.find('.sysModalMainImage').html(main_image);
        //parent.find('.sysImageDescription').html(current.attr('alt'));
    };
    Sys(document).on('click', '.sysMainImageModal img', ItemImageList.mainclick);
    Sys(document).on('click', '.sysModalImageList img', ModalItemImageList.click);
});

/**
 * モーダル表示
 *
 */
Sys(function(){
    ModalWindow = new Array();

    ModalWindow.bind = function(){
        Sys(document).on('click', "a[href='#closeModalWindow']", function(){
            ModalWindow.close();
            return false;
        });
        Sys(document).on('click', "#sysModalWindow", function(event){
            if (Sys(event.target).is('#sysModalWindow')) {
                ModalWindow.close();
                return false;
            }
        });
        Sys(window).on('hashchange', function(){
            if (location.hash == '' ) {
                ModalWindow.close();
            }
        });
    };

    ModalWindow.isOpen = false;

    ModalWindow.open = function(html){
        var modalWindow = Sys("<div>").attr('id', 'sysModalWindow');
        var close_btn = Sys('<a>');
        close_btn.attr('href', '#closeModalWindow');
        close_btn.addClass('sysRemoveElement');
        var content = Sys("<div>").addClass('sysModalContent');
        content.append(close_btn);
        var body = Sys("<div>").addClass('sysModalBody').html(html);
        content.append(body);
        modalWindow.append(content);
        Sys('body').append(modalWindow);
        //Sys.disableMouseScroll();
        this.isOpen = true;
    };

    ModalWindow.close = function(){
        Sys('#sysModalWindow').remove();
        this.isOpen = false;
        Sys('body').trigger('modalClose');
    };

    ModalWindow.content = function(html){
        return Sys('#sysModalWindow .sysModalBody').html(html);
    };

    ModalWindow.bind();
});

/* MDL（OPCは別の専用JSファイルに記載）
 ------------------------------------------*/
Sys(function() {
    /* テキストボックス */
    Sys('input[type="text"].mdl_required').blur(function () {
        checkMdlRequiredInput(Sys(this));
    });

    /* セレクトボックスの場合は checkMdlRequiredSelect() を適宜呼び出してください（changeイベントがぶつかるため） */
});

/**
 * 必須チェック（入力系）
 * @param {jQuery} ele :チェック対象の要素（<input>や<select>など）
 */
function checkMdlRequiredInput(ele)
{
    if (ele.val() === '') {
        ele.parent().addClass('is-invalid');
        ele.parent().find('.mdl-textfield__error').text('入力してください。');
    }
}

/**
 * 必須チェック（選択系）
 * @param {jQuery} ele :チェック対象の要素（<input>や<select>など）
 * @param {jQuery} eleParent :.is-invalidを付けたい要素（eleとmdlErrorEleが入っている親要素）
 * @param {jQuery} mdlErrorEle :エラー内容を表示する要素
 */
function checkMdlRequiredSelect(ele, eleParent, mdlErrorEle)
{
    if (ele.val() === '') {
        eleParent.addClass('is-invalid');
        mdlErrorEle.text('選択してください。');
    }
}

/**
 * <input type="hidden">の要素を作成して追加
 * @param {string}        name :id属性、name属性に入れたい文字列
 * @param {string|number} val :値
 * @param {element}       addEle :<input>を入れたい要素
 *
 */
function setInputHiddenEle(name, val, addEle)
{
    var selector = 'input[name="' + name + '"]';
    var ele = document.querySelector(selector);
    if (ele === null) {
        // 要素がまだなければ作る（トークン取得2回目以降は既に作成されている）
        ele = document.createElement('input');
        ele.type = 'hidden';
        ele.name = name;
    }
    ele.value = val;

    // 確認画面では追加箇所が1ページ上で2箇所あるためjQueryで対応
    Sys(addEle).append(Sys(ele));
}

